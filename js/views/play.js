// The adventure screen: story steps, skill tests, choices, and what happens after a combat
// (victory / defeat, brief respite, experience). The combat itself is in combat.js.
(function () {
  var esc = AV.esc;

  AV.views.play = function () {
    var g = AV.game();
    if (!g) {
      return '<h2>No adventure in progress</h2><div class="btn-col"><a class="btn primary big" href="#setup">Start an adventure</a></div>';
    }
    var body;
    if (g.phase === "combat") body = AV.renderCombat(g);
    else if (g.phase === "after") body = renderAfter(g);
    else if (g.phase === "respite") body = renderRespite(g);
    else if (g.phase === "end") body = renderEnd(g);
    else body = renderStory(g);
    return renderHeader(g) + body + renderLogDrawer(g);
  };

  // ------------------------------------------------------------------ header / party bar
  function renderHeader(g) {
    var adv = AV.adventure();
    var act = AV.act();
    var heroes = g.heroIds.map(function (id) {
      var h = g.heroes[id];
      var r = AV.store.roster[id] || {};
      var extra = [];
      if (h.draw) extra.push((h.draw > 0 ? "+" : "") + h.draw + " card" + (Math.abs(h.draw) > 1 ? "s" : ""));
      if (h.tokens) extra.push(h.tokens + " token" + (h.tokens > 1 ? "s" : ""));
      if (h.items.length) extra.push(h.items.join(", "));
      return '<div class="pb-hero' + (h.unconscious ? " down" : "") + (g.party.heir === id ? " heir" : "") + '">' +
        (r.art ? '<img src="' + r.art + '" alt="">' : '<span class="chip-ini">' + esc((r.name || "?").slice(0, 1)) + "</span>") +
        '<div><b>' + esc(r.name) + (g.party.heir === id ? ' <span class="tag">Heir</span>' : "") + "</b>" +
        '<div class="pb-stats"><span class="lp">' + h.lp + '</span><span class="fp">' + h.fate + "</span></div>" +
        (extra.length ? '<div class="tiny">' + esc(extra.join(" · ")) + "</div>" : "") + "</div></div>";
    }).join("");
    var mods = [];
    if (g.party.timeMod) mods.push((g.party.timeMod > 0 ? "+" : "") + g.party.timeMod + " time counter next combat");
    if (g.party.goblins) mods.push(g.party.goblins + " Cowardly Goblin" + (g.party.goblins > 1 ? "s" : ""));
    return '<div class="play-head">' +
      '<div class="ph-title"><div><div class="tiny muted">' + esc(adv.title) + " &middot; " + esc(g.difficulty) + "</div>" +
      "<h2>" + esc(act.title) + "</h2></div>" +
      '<div class="ph-btns"><button class="btn small ghost" data-act="toggleLog">Log</button>' +
      '<button class="btn small ghost" data-act="undo"' + (AV.canUndo() ? "" : " disabled") + ">Undo</button></div></div>" +
      '<div class="party-bar"><div class="pb-pool" title="Fate points in the middle of the table"><span class="fp">' + g.party.pool + "</span>" +
      '<div class="tiny">middle' + (g.party.removed ? "<br>" + g.party.removed + " removed" : "") + "</div></div>" + heroes + "</div>" +
      (mods.length ? '<div class="mods">' + mods.map(function (m) { return "<span>" + esc(m) + "</span>"; }).join("") + "</div>" : "") +
      "</div>";
  }

  function renderLogDrawer(g) {
    var items = g.log.slice().reverse().map(function (e) {
      var d = new Date(e.t);
      return '<li class="log-' + e.kind + '"><span class="tiny muted">' + d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) +
        "</span> " + esc(e.text) + "</li>";
    }).join("");
    return '<div id="logDrawer" class="drawer' + (AV._logOpen ? " open" : "") + '"><div class="drawer-head"><h3>Adventure log</h3>' +
      '<button class="btn small" data-act="toggleLog">Close</button></div><ul class="log">' + items + "</ul></div>";
  }
  AV.actions.toggleLog = function () { AV._logOpen = !AV._logOpen; AV.render(true); };

  // ------------------------------------------------------------------ story
  // The story is shown one step at a time. "Back" lets you reread earlier steps
  // (read-only); the current step is the only one you can act on.
  function renderStory(g) {
    var act = AV.act();
    var n = act.steps.length;
    var peek = AV._peek != null && AV._peek < g.stepIndex ? AV._peek : null;
    var i = peek != null ? peek : g.stepIndex;
    var step = act.steps[i];
    var out = '<div class="story-progress"><span class="tiny muted">Step ' + (i + 1) + " of " + n + "</span>" +
      '<div class="dots">' + act.steps.map(function (s, k) {
        return '<span class="' + (k === i ? "on" : k < g.stepIndex ? "done" : "") + '"></span>';
      }).join("") + "</div></div>";
    if (i === 0) out += '<div class="act-art"><img src="' + act.art + '" alt=""></div>';
    if (i === 0 && g.actIndex === 0 && g.stepIndex === 0 && g.log.length <= 3) {
      out += '<div class="instr"><b>Before you start:</b> each hero needs their Hero Deck (shuffled and set aside: it is not used in the narrative), ' +
        "40 life points and their Skill Card. The " + g.party.pool + " fate points are in the middle of the table. " +
        AV.ruleLink("prepare-heroes") + " " + AV.ruleLink("no-deck-in-narrative") + " " + AV.cardLink("skill") + "</div>";
    }
    if (peek != null) out += '<div class="peek-note tiny">You are rereading an earlier step.</div>';
    out += renderStep(g, step, i, peek == null);
    out += '<div class="story-nav">' +
      (i > 0 ? '<button class="btn ghost" data-act="stepBack">&larr; Back</button>' : "<span></span>") +
      (peek != null ? '<button class="btn primary" data-act="stepFwd">' + (peek + 1 === g.stepIndex ? "Return to the current step" : "Forward &rarr;") + "</button>" : "") +
      "</div>";
    return out;
  }
  AV.actions.stepBack = function () {
    var g = AV.game();
    var i = AV._peek != null && AV._peek < g.stepIndex ? AV._peek : g.stepIndex;
    AV._peek = Math.max(0, i - 1);
    AV.render(); window.scrollTo(0, 0);
  };
  AV.actions.stepFwd = function () {
    var g = AV.game();
    AV._peek = AV._peek + 1 >= g.stepIndex ? null : AV._peek + 1;
    AV.render(); window.scrollTo(0, 0);
  };

  function pageRef(step) { return step.page ? AV.pageLink("adv", step.page) : ""; }

  function renderStep(g, step, i, current) {
    var cls = "step step-" + step.type + (current ? " current" : " past");
    var inner = "";
    if (step.type === "narrative") {
      inner = AV.narrBar(step.text) + '<div class="narr' + (step.letter ? " letter" : "") + '">' + step.text.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" +
        '<div class="step-foot">' + pageRef(step) + (current ? '<button class="btn primary" data-act="next">Continue</button>' : "") + "</div>";
    } else if (step.type === "instruction") {
      inner = '<div class="instr">' + esc(step.text) + '</div><div class="step-foot">' + pageRef(step) +
        (current ? '<button class="btn primary" data-act="next">Done</button>' : "") + "</div>";
    } else if (step.type === "pickHero") {
      inner = renderPickHero(g, step, current);
    } else if (step.type === "choice") {
      inner = renderChoice(g, step, current);
    } else if (step.type === "roll") {
      inner = renderRoll(g, step, current);
    } else if (step.type === "combat") {
      inner = renderCombatIntro(g, step, current);
    }
    return '<section class="' + cls + '">' + inner + "</section>";
  }

  // pick the heir
  function renderPickHero(g, step, current) {
    var who = g.party[step.role];
    var html = '<div class="instr">' + esc(step.text) + "</div>";
    if (current) {
      html += '<p class="small muted">' + AV.randomHeroDice(g.heroIds) + " Then tap the hero.</p>";
      html += '<div class="row wrap">' + g.heroIds.map(function (id) {
        return '<button class="btn' + (who === id ? " primary" : "") + '" data-act="pickRole" data-role="' + step.role + '" data-id="' + id + '">' + esc(AV.heroName(id)) + "</button>";
      }).join("") + "</div>";
      html += '<div class="step-foot">' + pageRef(step) + '<button class="btn primary" data-act="next"' + (who ? "" : " disabled") + ">Continue</button></div>";
    } else {
      html += '<div class="result">' + esc(AV.heroName(who)) + " is the " + esc(step.role) + ".</div>";
    }
    return html;
  }
  AV.actions.pickRole = function (el) {
    var g = AV.game();
    AV.checkpoint();
    g.party[el.dataset.role] = el.dataset.id;
    AV.refresh();
  };

  // choices (stay / leave ...)
  function renderChoice(g, step, current) {
    var ch = g.choices[step.id] || {};
    var html = '<div class="instr">' + esc(step.text) + "</div>";
    if (current && !ch._done) {
      html += g.heroIds.map(function (id) {
        return '<div class="choice-row"><span class="who">' + esc(AV.heroName(id)) + '</span><div class="seg">' +
          step.options.map(function (o, k) {
            return '<button class="' + (ch[id] === k ? "on" : "") + '" data-act="choose" data-step="' + step.id + '" data-hero="' + id + '" data-k="' + k + '">' + esc(o.label) + "</button>";
          }).join("") + "</div></div>";
      }).join("");
      var all = g.heroIds.every(function (id) { return ch[id] != null; });
      html += '<div class="step-foot">' + pageRef(step) + '<button class="btn primary" data-act="confirmChoice"' + (all ? "" : " disabled") + ">Apply</button></div>";
    } else {
      html += '<div class="result">' + g.heroIds.map(function (id) {
        return esc(AV.heroName(id)) + ": " + esc(step.options[ch[id]] ? step.options[ch[id]].label : "-");
      }).join(" &middot; ") + "</div>";
    }
    return html;
  }
  AV.actions.choose = function (el) {
    var g = AV.game();
    var ch = g.choices[el.dataset.step] = g.choices[el.dataset.step] || {};
    ch[el.dataset.hero] = Number(el.dataset.k);
    AV.refresh();
  };
  AV.actions.confirmChoice = function () {
    var g = AV.game();
    var step = AV.step();
    AV.checkpoint();
    var ch = g.choices[step.id];
    g.heroIds.forEach(function (id) {
      var o = step.options[ch[id]];
      AV.applyFx(g, id, o.fx, {}).forEach(function (l) { AV.log(l, "fx"); });
      if (!o.fx.length) AV.log(AV.heroName(id) + ": " + o.label + ".", "info");
    });
    ch._done = true;
    advance(g);
  };

  // ------------------------------------------------------------------ skill tests
  // You enter the D20 you rolled; the app works out the result only after every roll is in,
  // and shows it in a pop-up for each hero who rolled.
  function rollState(g, step) {
    var r = g.rolls[step.id];
    if (!r) r = g.rolls[step.id] = { who: null, mod: 0, res: {}, done: false, revealed: false };
    return r;
  }
  function rollers(g, step, r) {
    if (step.who === "one") return r.who ? [r.who] : [];
    return g.heroIds.slice();
  }
  function testValue(id, step, r) {
    var base = AV.skillValue(id, step.skill);
    return base == null ? null : base + r.mod;
  }
  // No tokens on the Willpower test of The Non-Gambling Kind: automatic Critical Success.
  function autoCs(g, step, id) { return step.dice === "tokens" && !g.heroes[id].tokens; }

  function rollReady(g, step, r) {
    var ids = rollers(g, step, r);
    return ids.length > 0 && ids.every(function (id) {
      if (autoCs(g, step, id)) return true;
      var x = r.res[id] || {};
      return x.roll >= 1 && x.roll <= 20 && testValue(id, step, r) != null;
    });
  }

  function renderRoll(g, step, current) {
    var r = rollState(g, step);
    var skill = step.skill;
    var html = '<div class="instr"><b class="skill">' + esc(skill) + "</b> &middot; " + esc(step.text) +
      '<div class="instr-foot"><button class="btn small ghost" data-act="howto" data-k="skill-test">&#10067; How skill tests work</button></div></div>';

    if (current && !r.done) {
      if (step.who === "one") {
        if (!r.who) {
          html += '<h4 class="pick-title">Who makes the ' + esc(skill) + " test?</h4>" +
            '<div class="hero-pick">' + g.heroIds.map(function (id) {
              var v = AV.skillValue(id, skill);
              var ro = AV.store.roster[id] || {};
              return '<button class="hero-pick-btn" data-act="rollWho" data-id="' + id + '">' +
                (ro.art ? '<img src="' + ro.art + '" alt="">' : '<span class="chip-ini">' + esc((ro.name || "?").slice(0, 1)) + "</span>") +
                "<b>" + esc(AV.heroName(id)) + '</b><span class="tiny">' + esc(skill) + " " + (v != null ? v : "?") + "</span></button>";
            }).join("") + "</div>";
          return html + '<div class="step-foot">' + pageRef(step) + "</div>";
        }
        html += '<div class="row small"><span class="who-line">' + AV.heroChip(r.who) + "<span>makes the test.</span></span>" +
          '<button class="btn tiny ghost" data-act="rollWho" data-id="">Change</button></div>';
      }
      html += '<div class="row small"><span class="muted">Modifier (if the test has one)</span>' +
        '<button class="btn tiny" data-act="rollMod" data-d="-1">&minus;</button><b>' + (r.mod > 0 ? "+" : "") + r.mod + "</b>" +
        '<button class="btn tiny" data-act="rollMod" data-d="1">+</button></div>';
      html += '<p class="small muted">Roll your D20' + (rollers(g, step, r).length > 1 ? "s" : "") + " and enter what the die shows.</p>";
      html += rollers(g, step, r).map(function (id) { return renderRollRow(g, step, r, id); }).join("");
      html += '<div class="step-foot">' + pageRef(step) +
        '<button class="btn primary" data-act="revealRoll"' + (rollReady(g, step, r) ? "" : " disabled") + ">See the results</button></div>";
      if (r.revealed && !AV._modalFn) { AV._modalFn = rollModal; AV._modalOnClose = AV.actions.hideRoll; }
    } else {
      html += '<div class="result">' + rollers(g, step, r).map(function (id) {
        var x = r.res[id] || {};
        var o = AV.OUTCOMES[x.outcome] || {};
        return '<div><b>' + esc(AV.heroName(id)) + "</b>: " + (x.roll ? "rolled " + x.roll + " &rarr; " : "") +
          '<span class="pill ' + (o.cls || "") + '">' + esc(o.label || "-") + "</span>" +
          (x.dmg ? " (" + esc(x.dmg) + " damage)" : "") + "</div>";
      }).join("") + "</div>" + outcomeTable(step, r);
    }
    return html;
  }

  function renderRollRow(g, step, r, id) {
    var x = r.res[id] || {};
    var val = testValue(id, step, r);
    var h = g.heroes[id];
    var note = "";
    if (step.dice === "tokens") {
      note = h.tokens
        ? '<div class="tiny">Roll ' + h.tokens + " D20 and enter the worst (highest) result.</div>"
        : '<div class="tiny">No adventure tokens: automatic Critical Success, no roll needed.</div>';
    }
    var input = autoCs(g, step, id) ? "" :
      '<div class="rr-in"><input type="number" inputmode="numeric" min="1" max="20" placeholder="D20" value="' + (x.roll || "") +
      '" data-change="rollInput" data-hero="' + id + '" aria-label="D20 result for ' + esc(AV.heroName(id)) + '"></div>';
    return '<div class="roll-row">' +
      '<div class="rr-who"><b>' + esc(AV.heroName(id)) + "</b>" +
      '<span class="tiny muted">' + esc(step.skill) + " " + (val == null ? '<a href="#heroes" class="warn">set the value on the Heroes tab</a>' : val) + "</span>" + note + "</div>" +
      input + "</div>";
  }

  function outcomeTable(step, r) {
    var chosen = {};
    Object.keys(r.res).forEach(function (id) { if (r.res[id].outcome) chosen[r.res[id].outcome] = true; });
    return '<div class="outcomes compact">' + Object.keys(AV.OUTCOMES).map(function (k) {
      if (!chosen[k]) return "";
      return '<div class="oc ' + AV.OUTCOMES[k].cls + ' hit"><b>' + AV.OUTCOMES[k].label + ":</b> " + esc(step.outcomes[k].text) + "</div>";
    }).join("") + "</div>";
  }

  // who pays for a reroll: the hero if they have fate, else another hero (adv p.13)
  function fatePayer(g, id) {
    if (g.heroes[id].fate > 0) return id;
    return g.heroIds.find(function (o) { return g.heroes[o].fate > 0; }) || null;
  }

  // The results pop-up.
  function rollModal() {
    var g = AV.game();
    var step = AV.step();
    if (!g || g.phase !== "story" || !step || step.type !== "roll") return null;
    var r = rollState(g, step);
    if (!r.revealed || r.done) return null;
    var ids = rollers(g, step, r);
    var freeFrom = step.freeReroll && !r.freeUsed && ids.filter(function (id) { return r.res[id].outcome === "cs"; })[0];
    var cards = ids.map(function (id) {
      var x = r.res[id];
      var o = AV.OUTCOMES[x.outcome];
      var val = testValue(id, step, r);
      var need = AV.diceNeeded(step.outcomes[x.outcome]);
      var failed = x.outcome === "f" || x.outcome === "cf";
      var payer = failed ? fatePayer(g, id) : null;
      var rolled = x.roll ? "Rolled <b>" + x.roll + "</b> against " + esc(step.skill) + " " + val : "No roll needed";
      return '<div class="res-card ' + o.cls + '">' +
        '<div class="res-head">' + AV.heroChip(id) + '<span class="pill ' + o.cls + '">' + o.label + "</span></div>" +
        '<div class="tiny">' + rolled + "</div>" +
        "<p>" + esc(step.outcomes[x.outcome].text) + "</p>" + AV.narrBar([step.outcomes[x.outcome].text]) +
        (need ? '<label class="res-dmg">Roll ' + need + ' and enter the total: <input type="number" inputmode="numeric" min="0" placeholder="' + need + '" value="' +
          (x.dmg === "" || x.dmg == null ? "" : x.dmg) + '" data-change="rollDmg" data-hero="' + id + '"></label>' : "") +
        (payer ? '<button class="btn small" data-act="fateReroll" data-hero="' + id + '">Reroll with a fate point' +
          (payer !== id ? " from " + esc(AV.heroName(payer)) : "") + "</button>" : "") +
        (failed && freeFrom && freeFrom !== id ? '<button class="btn small" data-act="freeReroll" data-hero="' + id + '">Free reroll thanks to ' + esc(AV.heroName(freeFrom)) + "</button>" : "") +
        "</div>";
    }).join("");
    var ok = ids.every(function (id) {
      var x = r.res[id];
      return !AV.diceNeeded(step.outcomes[x.outcome]) || (x.dmg !== "" && x.dmg != null);
    });
    var group = step.post === "wild3-survival" ? '<p class="tip">If nobody got a Success or Critical Success, the Critical Failure result applies to the group (\u22121 Time Counter in the next combat). The app applies this for you.</p>' : "";
    return '<div class="modal-head"><h3>' + esc(step.skill) + " test results</h3>" +
      '<button class="btn small" data-act="hideRoll" aria-label="Close">&times;</button></div>' +
      cards + group +
      '<div class="btn-row modal-foot"><button class="btn ghost" data-act="hideRoll">Change a roll</button>' +
      '<button class="btn primary" data-act="confirmRoll"' + (ok ? "" : " disabled") + ">Apply and continue</button></div>";
  }

  AV.actions.rollWho = function (el) {
    var g = AV.game(); var step = AV.step(); var r = rollState(g, step);
    r.who = el.dataset.id || null; r.res = {}; AV.refresh();
  };
  AV.actions.rollMod = function (el) {
    var g = AV.game(); var step = AV.step(); var r = rollState(g, step);
    r.mod += Number(el.dataset.d);
    AV.refresh();
  };
  AV.actions.rollInput = function (el) {
    var g = AV.game(); var step = AV.step(); var r = rollState(g, step);
    var v = Number(el.value) || 0;
    if (v && (v < 1 || v > 20)) { AV.toast("A D20 shows 1 to 20"); v = 0; }
    var x = r.res[el.dataset.hero] = r.res[el.dataset.hero] || {};
    x.roll = v || null;
    AV.refresh();
  };
  AV.actions.revealRoll = function () {
    var g = AV.game(); var step = AV.step(); var r = rollState(g, step);
    if (!rollReady(g, step, r)) return;
    rollers(g, step, r).forEach(function (id) {
      var x = r.res[id] = r.res[id] || {};
      if (autoCs(g, step, id)) { x.roll = null; x.outcome = "cs"; }
      else x.outcome = AV.classify(x.roll, testValue(id, step, r));
    });
    r.revealed = true;
    AV.save();
    AV.openModal(rollModal, AV.actions.hideRoll);
  };
  AV.actions.hideRoll = function () {
    var g = AV.game(); var step = AV.step(); var r = rollState(g, step);
    r.revealed = false;
    AV.closeModal();
    AV.refresh();
  };
  AV.actions.rollDmg = function (el) {
    var g = AV.game(); var step = AV.step(); var r = rollState(g, step);
    r.res[el.dataset.hero].dmg = el.value === "" ? "" : Math.max(0, Number(el.value) || 0);
    AV.refresh();
  };
  function clearForReroll(g, step, r, id, why) {
    AV.log(why, "fate");
    r.res[id] = {};
    r.revealed = false;
    AV.closeModal();
    AV.toast("Roll again for " + AV.heroName(id));
    AV.refresh();
  }
  AV.actions.fateReroll = function (el) {
    var g = AV.game(); var step = AV.step(); var r = rollState(g, step);
    var id = el.dataset.hero;
    var payer = fatePayer(g, id);
    if (!payer) return;
    AV.checkpoint();
    g.heroes[payer].fate -= 1;
    g.party.pool += 1;
    clearForReroll(g, step, r, id, AV.heroName(payer) + " spends a fate point so " + AV.heroName(id) + " can reroll " + step.skill + " (was " + r.res[id].roll + ").");
  };
  AV.actions.freeReroll = function (el) {
    var g = AV.game(); var step = AV.step(); var r = rollState(g, step);
    var id = el.dataset.hero;
    AV.checkpoint();
    r.freeUsed = true;
    clearForReroll(g, step, r, id, AV.heroName(id) + " rerolls " + step.skill + " thanks to a companion\u2019s Critical Success (was " + r.res[id].roll + ").");
  };

  AV.actions.confirmRoll = function () {
    var g = AV.game(); var step = AV.step(); var r = rollState(g, step);
    AV.checkpoint();
    var ids = rollers(g, step, r);
    ids.forEach(function (id) {
      var x = r.res[id];
      AV.log(AV.heroName(id) + " \u2013 " + step.skill + (x.roll ? " roll " + x.roll : "") + ": " + AV.OUTCOMES[x.outcome].label + ".", "roll");
      AV.applyFx(g, id, step.outcomes[x.outcome].fx, { dmg: x.dmg }).forEach(function (l) { AV.log(l, "fx"); });
    });
    if (step.post && AV.POST[step.post]) {
      var res = {}; ids.forEach(function (id) { res[id] = r.res[id]; });
      AV.POST[step.post](g, res).forEach(function (l) { AV.log(l, "fx"); });
    }
    r.done = true;
    r.revealed = false;
    AV.closeModal();
    advance(g);
  };

  // ------------------------------------------------------------------ step navigation
  function advance(g) {
    var act = AV.act();
    if (g.stepIndex < act.steps.length - 1) g.stepIndex += 1;
    AV._peek = null;
    AV.refresh();
    window.scrollTo(0, 0);
  }
  AV.actions.next = function () {
    var g = AV.game();
    var step = AV.step();
    AV.checkpoint();
    if (step.type === "pickHero") AV.log(AV.heroName(g.party[step.role]) + " is the " + step.role + ".", "setup");
    advance(g);
  };

  function renderCombatIntro(g, step, current) {
    var html = '<div class="instr combat-start"><b>A combat begins: ' + esc(step.title) + ".</b> " +
      "Set up the combat plan with the steps on the next screen. " + AV.ruleLink("combat-prep") + "</div>";
    if (current) {
      html += '<div class="step-foot">' + pageRef(step) + '<button class="btn primary big" data-act="toCombat">Set up the combat</button></div>';
    }
    return html;
  }

  // ------------------------------------------------------------------ after combat
  function combatStep() {
    var act = AV.act();
    return act.steps[act.steps.length - 1];
  }

  function renderAfter(g) {
    var step = combatStep();
    var c = g.combat;
    var adv = AV.adventure();
    var lastAct = g.actIndex === adv.acts.length - 1;
    if (c.result === "defeat") {
      return '<section class="step current"><h3 class="defeat">After a defeat</h3>' + AV.narrBar(step.afterDefeat) + '<div class="narr">' +
        step.afterDefeat.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" +
        AV.ruleTip("defeat") +
        '<div class="btn-col"><button class="btn primary" data-act="retryAct">Retry this act from its start</button>' +
        '<button class="btn" data-act="abandonAfter">End the adventure</button></div></section>';
    }
    var html = '<section class="step current"><h3 class="victory">After a victory</h3>' + AV.narrBar(step.afterVictory) + '<div class="narr">' +
      step.afterVictory.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>";
    html += '<div class="instr"><b>Reward:</b> ' + esc(step.reward) + " " + AV.ruleLink("rewards") + " " + AV.cardLink("reward") + "</div>";
    if (!lastAct && step.next) {
      html += AV.ruleTip("victory-continue") +
        '<ul class="checks"><li>Heroes below 30 LP go up to 30 (not 40).</li><li>All fate points go back to the middle, including removed ones.</li>' +
        "<li>Shuffle all action cards back into each Hero Deck.</li><li>Flip used Hero Cards face up again.</li>" +
        "<li>Share out the Reward Cards. A hero who takes none gets +1 recovery point.</li></ul>" +
        '<div class="btn-col"><button class="btn primary" data-act="toRespite">Apply and go to the brief respite</button></div>';
    } else {
      html += '<div class="instr">' + esc(step.end ? step.end.text : "") + " " + AV.ruleLink("victory-end") + "</div>";
      if (step.freeMotherBonus) {
        html += '<label class="check"><input type="checkbox" data-change="freeMother"' + (g.freeMother ? " checked" : "") + "> We freed the heir\u2019s mother with \u201cFree Mother\u201d (+1 XP each)</label>";
      }
      html += '<div class="btn-col"><button class="btn primary" data-act="finishAdventure">Record experience and finish</button></div>';
    }
    return html + "</section>";
  }

  AV.actions.freeMother = function (el) { AV.game().freeMother = el.checked; AV.save(); };

  AV.actions.retryAct = function () {
    var g = AV.game();
    if (!confirm("Restart this act? Everything since its start is reset (rewards from this act are discarded).")) return;
    var snap = JSON.parse(g.snapshot);
    snap.log = g.log.concat([{ t: Date.now(), act: g.actIndex, text: "Defeat. Restarting " + AV.act().title + ".", kind: "setup" }]);
    snap.snapshot = g.snapshot;
    AV.store.game = snap;
    AV.clearUndo();
    AV.go("play");
  };
  AV.actions.abandonAfter = function () {
    if (!confirm("End this adventure?")) return;
    AV.store.game = null; AV.clearUndo(); AV.save(); AV.go("home");
  };

  AV.actions.toRespite = function () {
    var g = AV.game();
    AV.checkpoint();
    g.heroIds.forEach(function (id) {
      var h = g.heroes[id];
      if (h.lp < 30) { AV.log(AV.heroName(id) + " recovers to 30 LP (was " + h.lp + ").", "fx"); h.lp = 30; }
      h.unconscious = false;
      if (h.fate) { g.party.pool += h.fate; h.fate = 0; }
    });
    g.party.pool += g.party.removed;
    g.party.removed = 0;
    AV.log("All fate points return to the middle (" + g.party.pool + ").", "fx");
    g.respite = { time: Math.max(0, g.combat.time || 0), heroes: {} };
    g.heroIds.forEach(function (id) {
      g.respite.heroes[id] = { declined: false, rest: 0, pray: 0, prepare: false, practice: 0, train: 0 };
    });
    g.phase = "respite";
    AV.refresh();
    window.scrollTo(0, 0);
  };

  // ------------------------------------------------------------------ brief respite
  var RESPITE = [
    { k: "rest", label: "Rest", hint: "2 LP per RP (max 40)" },
    { k: "pray", label: "Pray to the Gods", hint: "1 fate point per 2 RP" },
    { k: "practice", label: "Practice", hint: "2 RP: Practice card with 5 tokens, +2 per extra RP" },
    { k: "train", label: "Train", hint: "2 RP: Training card with 4 tokens, +2 per extra RP" },
  ];
  function rpTotal(g, id) { return g.respite.time + 2 + (g.respite.heroes[id].declined ? 1 : 0); }
  function rpSpent(x) { return x.rest + x.pray * 2 + (x.prepare ? 4 : 0) + x.practice + x.train; }

  function renderRespite(g) {
    var html = '<section class="step current"><h3>Brief respite</h3>' + AV.ruleTip("respite") + "<p>" + AV.cardLink("training") + "</p>" +
      '<div class="row">Time Counters left after the combat: <button class="btn tiny" data-act="respTime" data-d="-1">&minus;</button><b>' +
      g.respite.time + '</b><button class="btn tiny" data-act="respTime" data-d="1">+</button></div>';
    html += g.heroIds.map(function (id) {
      var x = g.respite.heroes[id];
      var total = rpTotal(g, id);
      var left = total - rpSpent(x);
      var h = g.heroes[id];
      var rows = RESPITE.map(function (o) {
        var v = x[o.k];
        var shown = o.k === "pray" ? v + " fate" : o.k === "rest" ? v + " RP" : v ? v + " RP" : "-";
        return '<div class="resp-row"><span><b>' + o.label + '</b><span class="tiny muted"> ' + o.hint + "</span></span>" +
          '<span class="stepper"><button class="btn tiny" data-act="resp" data-hero="' + id + '" data-k="' + o.k + '" data-d="-1">&minus;</button>' +
          "<b>" + shown + '</b><button class="btn tiny" data-act="resp" data-hero="' + id + '" data-k="' + o.k + '" data-d="1">+</button></span></div>';
      }).join("");
      var extras = [];
      if (x.practice >= 2) extras.push("Practice card with " + (5 + 2 * (x.practice - 2)) + " tokens");
      if (x.train >= 2) extras.push("Training card with " + (4 + 2 * (x.train - 2)) + " tokens");
      return '<div class="card resp' + (left < 0 ? " over" : "") + '"><div class="row"><b>' + esc(AV.heroName(id)) + "</b>" +
        '<span class="muted">LP ' + h.lp + " &rarr; " + Math.min(40, h.lp + 2 * x.rest) + "</span>" +
        '<span class="rp">' + left + " / " + total + " RP left</span></div>" +
        '<label class="check"><input type="checkbox" data-change="respDecl" data-hero="' + id + '"' + (x.declined ? " checked" : "") + "> Took no Reward Card (+1 RP)</label>" +
        rows +
        '<label class="check"><input type="checkbox" data-change="respPrep" data-hero="' + id + '"' + (x.prepare ? " checked" : "") + "> <b>Prepare</b> (4 RP, once): search your deck for 1 card for your next starting hand</label>" +
        (extras.length ? '<div class="tiny">' + esc(extras.join(" · ")) + "</div>" : "") + "</div>";
    }).join("");
    var ok = g.heroIds.every(function (id) { return rpTotal(g, id) - rpSpent(g.respite.heroes[id]) >= 0; });
    var prayTotal = g.heroIds.reduce(function (s, id) { return s + g.respite.heroes[id].pray; }, 0);
    if (prayTotal > g.party.pool) ok = false;
    html += '<div class="btn-col"><button class="btn primary big" data-act="endRespite"' + (ok ? "" : " disabled") + ">Continue with " +
      esc(AV.adventure().acts[g.actIndex + 1].title) + "</button></div></section>";
    return html;
  }

  AV.actions.respTime = function (el) { var g = AV.game(); g.respite.time = Math.max(0, g.respite.time + Number(el.dataset.d)); AV.refresh(); };
  AV.actions.respDecl = function (el) { AV.game().respite.heroes[el.dataset.hero].declined = el.checked; AV.refresh(); };
  AV.actions.respPrep = function (el) { AV.game().respite.heroes[el.dataset.hero].prepare = el.checked; AV.refresh(); };
  AV.actions.resp = function (el) {
    var x = AV.game().respite.heroes[el.dataset.hero];
    var k = el.dataset.k, d = Number(el.dataset.d);
    var v = x[k] + d;
    if ((k === "practice" || k === "train") && v === 1) v = d > 0 ? 2 : 0;
    x[k] = Math.max(0, v);
    AV.refresh();
  };

  AV.actions.endRespite = function () {
    var g = AV.game();
    AV.checkpoint();
    g.heroIds.forEach(function (id) {
      var x = g.respite.heroes[id];
      var h = g.heroes[id];
      var notes = [];
      if (x.rest) { var before = h.lp; h.lp = Math.min(40, h.lp + 2 * x.rest); notes.push("rests (+" + (h.lp - before) + " LP, now " + h.lp + ")"); }
      if (x.pray) { var n = Math.min(x.pray, g.party.pool); g.party.pool -= n; h.fate += n; notes.push("prays (+" + n + " fate)"); }
      if (x.prepare) notes.push("prepares (search the deck for 1 extra starting card)");
      if (x.practice >= 2) notes.push("practices (Practice card, " + (5 + 2 * (x.practice - 2)) + " tokens)");
      if (x.train >= 2) notes.push("trains (Training card, " + (4 + 2 * (x.train - 2)) + " tokens)");
      AV.log(AV.heroName(id) + (notes.length ? " " + notes.join(", ") : " does nothing in the respite") + ".", "fx");
      h.draw = 0; h.tokens = 0;
    });
    g.party.timeMod = 0; g.party.goblins = 0;
    g.actIndex += 1; g.stepIndex = 0; g.phase = "story"; g.combat = null; g.respite = null;
    AV.log("Begin " + AV.act().title + ".", "setup");
    g.snapshot = JSON.stringify(g);
    AV.clearUndo();
    AV.refresh();
    window.scrollTo(0, 0);
  };

  // ------------------------------------------------------------------ end of adventure
  AV.actions.finishAdventure = function () {
    var g = AV.game();
    var step = combatStep();
    var xp = (step.end ? step.end.xp : 0) + (step.freeMotherBonus && g.freeMother ? 1 : 0);
    AV.checkpoint();
    g.heroIds.forEach(function (id) { AV.store.roster[id].xp += xp; });
    g.xpAwarded = xp;
    AV.log("Adventure complete. Each hero gains " + xp + " experience point" + (xp === 1 ? "" : "s") + ".", "setup");
    g.phase = "end";
    AV.refresh();
    window.scrollTo(0, 0);
  };

  function renderEnd(g) {
    return '<section class="step current"><h3 class="victory">Adventure complete!</h3>' +
      '<div class="act-art"><img src="assets/art/campfire.webp" alt=""></div>' +
      "<p>Each hero gained <b>" + g.xpAwarded + "</b> experience point" + (g.xpAwarded === 1 ? "" : "s") + ". Spend them on the Hero Documents: " +
      "note a Reward Card you won, or raise a skill by 1 (max +4 over its start value).</p>" + AV.ruleTip("victory-end") +
      '<div class="btn-col"><a class="btn primary" href="#heroes">Open the Hero Documents</a>' +
      '<button class="btn" data-act="closeAdventure">Close this adventure</button></div></section>';
  }
  AV.actions.closeAdventure = function () {
    AV.store.game = null; AV.clearUndo(); AV.save(); AV.go("home");
  };
})();
