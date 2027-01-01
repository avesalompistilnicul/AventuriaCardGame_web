// Combat: the setup checklist (computed for the number of heroes, the difficulty and earlier
// results, using the card data in js/data/cards.js) and the round / phase tracker for solo or
// multi-handed play. Henchmen are not tracked: you keep them on the table; the app tells you
// what an opponent does for the D20 you rolled and how to resolve it.
(function () {
  var esc = AV.esc;

  var PHASES = [
    { name: "Preparation", rule: "phase-prep" },
    { name: "Hero turns", rule: "phase-heroes" },
    { name: "Opponent turns", rule: "phase-opponents" },
    { name: "Time effects", rule: "phase-time" },
    { name: "End of round", rule: "phase-end" },
  ];
  var KIND = { close: "Close combat attack", ranged: "Ranged attack", magic: "Magic attack" };

  function stepOf(g) {
    var act = AV.act();
    return act.steps.find(function (s) { return s.id === g.combat.stepId; });
  }
  function leadersOf(step) {
    return (step.leaders || []).map(function (k) { return AV.LEADERS[k] ? { key: k, card: AV.LEADERS[k] } : null; }).filter(Boolean);
  }

  AV.actions.toCombat = function () {
    var g = AV.game();
    var step = AV.step();
    AV.checkpoint();
    var ts = AV.timeScale(step.timeScale, g.difficulty);
    g.combat = {
      stepId: step.id, started: false, timeBase: ts ? ts.start : null, time: null, round: 1, phase: 0, heroTurn: 0,
      doom: 0, checks: {}, result: null, alert: null,
    };
    g.phase = "combat";
    AV.log("Combat setup: " + step.title + ".", "combat");
    AV.refresh();
    window.scrollTo(0, 0);
  };

  AV.renderCombat = function (g) {
    var c = g.combat;
    var step = stepOf(g);
    return c.started ? renderTracker(g, c, step) : renderSetup(g, c, step);
  };

  // ------------------------------------------------------------------ cards in pop-ups
  function statLine(card, n) {
    return '<div class="stats">' +
      (card.tp != null ? "<span><b>" + card.tp + "</b> threat</span>" : "") +
      "<span><b>" + esc(AV.statValue(card.lp, n)) + "</b> LP</span>" +
      "<span><b>" + esc(AV.statValue(card.dodge, n)) + "</b> dodge</span>" +
      "<span><b>" + esc(AV.statValue(card.armor, n)) + "</b> armor</span>" +
      "<span><b>" + esc(AV.statValue(card.actions, n)) + "</b> action" + (card.actions === 1 ? "" : "s") + "</span></div>";
  }
  function tableHtml(card, hit) {
    return '<table class="atable">' + card.table.map(function (r) {
      var range = r[0] === r[1] ? r[0] : r[0] + "\u2013" + r[1];
      return '<tr class="' + (hit === r ? "hit" : "") + '"><td class="rng">' + range + "</td><td><b>" + esc(r[2]) + (r[4] ? " (" + KIND[r[4]].toLowerCase() + ")" : "") +
        ":</b> " + AV.cardText(r[3]) + "</td></tr>";
    }).join("") + "</table>" +
      (card.time ? card.time.map(function (t) { return '<p class="small"><b>At ' + t[0].join(", ") + " Time Counters:</b> " + esc(t[1]) + "</p>"; }).join("") : "");
  }
  function cardHtml(card, n) {
    return "<div class=\"vcard\"><div class=\"tiny muted\">" + esc(Array.isArray(card.keywords) ? card.keywords.join(", ") : card.keywords) + "</div>" +
      statLine(card, n) + (card.special ? '<p class="small special">' + esc(card.special) + "</p>" : "") + tableHtml(card) +
      '<p class="modal-links">' + AV.cardLink("ana:henchman", "How to read this card") + "</p></div>";
  }
  function oppByKey(k) {
    if (k.indexOf("L:") === 0) return AV.LEADERS[k.slice(2)];
    return AV.henchmanByName(k.slice(2));
  }
  AV.actions.showOpp = function (el) {
    var card = oppByKey(el.dataset.k);
    var n = AV.game().heroIds.length;
    AV.openModal(function () {
      return '<div class="modal-head"><h3>' + esc(card.name) + '</h3><button class="btn small" data-act="closeModal" aria-label="Close">&times;</button></div>' +
        cardHtml(card, n) + '<div class="btn-row modal-foot"><button class="btn primary" data-act="closeModal">Close</button></div>';
    });
  };
  AV.actions.showHeroAction = function (el) {
    var name = el.dataset.k;
    var h = AV.HERO_ACTIONS[name] || {};
    var extra = '<div class="vcard">' + (h.limit ? '<p class="small"><b>Limit:</b> ' + esc(h.limit) + "</p>" : "") +
      (h.cost != null ? '<p class="small"><b>Cost:</b> ' + h.cost + " endurance</p>" : "") +
      (h.skill ? '<p class="small"><b>Roll:</b> ' + esc(h.skill) + "</p>" : "") +
      (h.text ? "<p>" + AV.cardText(h.text) + "</p>" : "") + "</div>";
    var base = AV.HOWTO["h-heroaction"];
    AV.openModal(function () {
      return AV.howtoHtml({ title: "Hero action: " + name, what: null, how: base.how, cards: base.cards, rules: base.rules }, extra);
    });
  };

  // ------------------------------------------------------------------ setup
  function check(c, key, label, extra) {
    return '<li class="' + (c.checks[key] ? "done" : "") + '"><label><input type="checkbox" data-change="cCheck" data-k="' + key + '"' +
      (c.checks[key] ? " checked" : "") + "> <span>" + label + "</span></label>" + (extra ? '<div class="sub">' + extra + "</div>" : "") + "</li>";
  }

  function heroActionButtons(step) {
    return step.heroActions.map(function (a) {
      return '<button class="btn small" data-act="showHeroAction" data-k="' + esc(a) + '">' + esc(a) + "</button>";
    }).join("");
  }

  function renderSetup(g, c, step) {
    var n = g.heroIds.length;
    var threat = AV.threatTarget(g, step);
    var mod = g.party.timeMod;
    var ts = AV.timeScale(step.timeScale, g.difficulty);
    var eff = c.timeBase != null ? Math.max(0, Number(c.timeBase) + mod) : null;

    var timeExtra = '<div class="row">Start with <input type="number" inputmode="numeric" class="w4" value="' + (c.timeBase == null ? "" : c.timeBase) +
      '" data-change="cTimeBase" placeholder="?">' +
      (ts && ts.bonus ? '<span class="mod">includes +' + ts.bonus + " from \u201cTaking Part in the Game\u201d</span>" : "") +
      (mod ? '<span class="mod">' + (mod > 0 ? "+" : "") + mod + " from the story</span>" : "") +
      (eff != null ? " &rarr; <b>" + eff + " Time Counters</b>" : "") + "</div>" +
      (ts ? '<ul class="plain tiny">' + ts.fx.map(function (e) { return "<li><b>" + e[0].join(", ") + ":</b> " + esc(e[1]) + "</li>"; }).join("") + "</ul>" : "");

    var items = [];
    items.push(check(c, "time", "<b>1) Time Scale Card</b>: &ldquo;" + esc(step.timeScale) + "&rdquo;" + (AV.TIME_SCALES[step.timeScale] && AV.TIME_SCALES[step.timeScale].all ? "" : ", " + esc(g.difficulty) + " side") + ". " + AV.ruleLink("time-scale") + " " + AV.cardLink("time"), timeExtra));
    step.place.forEach(function (p, i) {
      items.push(check(c, "place" + i, esc(AV.fillText(p, g)), i === 0 ? AV.ruleLink("leader-card", "Leaders") + " " + AV.ruleLink("story-cards", "Story cards") + " " + AV.cardLink("leader") + " " + AV.cardLink("story") : ""));
    });
    var leaders = leadersOf(step);
    if (leaders.length) {
      items.push(check(c, "leaders", "<b>2) Leader" + (leaders.length > 1 ? "s" : "") + "</b>: put life point tokens on " + (leaders.length > 1 ? "them" : "it"),
        '<ul class="plain">' + leaders.map(function (l) {
          var lp = l.card.lp ? AV.statValue(l.card.lp, n) + " LP" : l.card.lpLater ? "no LP tokens yet; once his name is guessed he has " + AV.statValue(l.card.lpLater, n) + " LP" : "no LP tokens";
          return '<li><a href="#" data-act="showOpp" data-k="L:' + l.key + '">' + esc(l.card.name) + "</a>: " + esc(lp) +
            (l.key === "irrhalk" ? ' <span class="muted">(comes into play later)</span>' : "") + "</li>";
        }).join("") + "</ul>"));
    }
    step.decks.forEach(function (d, i) {
      items.push(check(c, "deck" + i, "<b>4) " + esc(d.name) + "</b> draw pile: " + esc(d.keywords), AV.ruleLink("special-cards") + " " + AV.cardLink("special", d.name)));
    });
    var pool = AV.henchmenFor(step.henchmen.keywords);
    var hench = "<b>5) Henchmen</b>: " + esc(step.henchmen.text) + "<br>Threat value: " + n + " hero" + (n > 1 ? "es" : "") + " &times; " + step.threat.per +
      (step.threat.plusTokens ? " + " + AV.totalTokens(g) + " tokens" : "") + " = <b>" + threat + "</b>. Draw henchmen and place them in a row until their threat points reach " + threat + "." +
      (step.threat.note ? "<br>" + esc(step.threat.note) : "");
    if (step.goblins && g.party.goblins) {
      hench += "<br>Add <b>" + g.party.goblins + " Cowardly Goblin" + (g.party.goblins > 1 ? "s" : "") + "</b> at the end of the row.";
    }
    var henchList = '<details class="hl"><summary>Henchman cards that fit (' + pool.length + ")</summary><div class=\"chips\">" + pool.map(function (h) {
      return '<button class="btn tiny" data-act="showOpp" data-k="H:' + esc(h.name) + '">' + esc(h.name) + ' <span class="muted">TP ' + h.tp + "</span></button>";
    }).join("") + "</div></details>";
    items.push(check(c, "hench", hench, henchList + AV.ruleLink("henchmen") + " " + AV.ruleLink("henchmen-example", "Example") + " " + AV.cardLink("henchman")));
    items.push(check(c, "tokens", "<b>6) Tokens</b>: life point tokens on every villain, doom counters and adventure tokens nearby. " + AV.ruleLink("additional-prep")));

    var hands = g.heroIds.map(function (id) {
      var h = g.heroes[id];
      var heir = g.party.heir === id && (step.others || []).indexOf("heir") >= 0 ? 2 : 0;
      var extra = h.draw + (step.tokenDraw ? h.tokens : 0) + heir;
      return "<li>" + esc(AV.heroName(id)) + ": <b>" + (5 + extra) + " cards</b>" + (extra ? ' <span class="muted">(5 ' + (extra > 0 ? "+ " : "&minus; ") + Math.abs(extra) +
        (heir ? ", +2 of them from the Heir card" : "") + ")</span>" : "") +
        (h.items.length ? ' <span class="tag">' + esc(h.items.join(", ")) + "</span>" : "") + "</li>";
    }).join("");
    items.push(check(c, "hand", "<b>7) Starting hands</b> (mulligan once as usual) " + AV.ruleLink("mulligan") + " " + AV.cardLink("action", "Card anatomy"), '<ul class="plain">' + hands + "</ul>"));

    var others = (step.others || []).map(function (k) { return '<p class="small">' + AV.cardText(AV.OTHER_CARDS[k]) + "</p>"; }).join("");
    var rules = '<div class="card"><h3>This combat</h3>' +
      (step.heroActions.length ? "<p><b>Hero actions</b> (tap to read the card):</p><div class=\"chips\">" + heroActionButtons(step) + "</div>" : "") +
      (step.extraRules || []).map(function (r) { return "<p>" + AV.cardText(r) + "</p>"; }).join("") + others +
      '<p class="defeat"><b>Defeat:</b> ' + esc(step.defeat.text) + "</p>" +
      '<p class="victory"><b>Victory:</b> ' + esc(step.victoryText) + "</p>" +
      "<p><b>Reward:</b> " + AV.cardText(step.reward) + "</p>" + AV.pageLink("adv", step.page, "Instructions on Adv p." + step.page) + "</div>";

    return '<section class="step current"><h3>Combat setup: ' + esc(step.title) + "</h3>" +
      '<p class="small muted">Tick each item as you lay it out. ' + AV.ruleLink("combat-prep", "Preparation order") + "</p>" +
      '<ul class="checks">' + items.join("") + "</ul></section>" + rules +
      '<div class="card"><label class="field">Starting hero<select data-change="cStart">' + g.heroIds.map(function (id) {
        return '<option value="' + id + '"' + (g.startHero === id ? " selected" : "") + ">" + esc(AV.heroName(id)) + "</option>";
      }).join("") + "</select></label></div>" +
      '<div class="btn-col"><button class="btn primary big" data-act="cBegin"' + (eff == null ? " disabled" : "") + ">Begin combat</button>" +
      (eff == null ? '<p class="small muted center">Enter the Time Scale start value first.</p>' : "") +
      '<button class="btn ghost" data-act="cBackToStory">Back to the story</button></div>';
  }

  AV.actions.cCheck = function (el) { AV.game().combat.checks[el.dataset.k] = el.checked; AV.refresh(); };
  AV.actions.cTimeBase = function (el) { AV.game().combat.timeBase = el.value === "" ? null : Math.max(0, Number(el.value)); AV.refresh(); };
  AV.actions.cStart = function (el) { AV.game().startHero = el.value; AV.save(); };
  AV.actions.cBackToStory = function () { var g = AV.game(); g.phase = "story"; AV.refresh(); };

  AV.actions.cBegin = function () {
    var g = AV.game();
    var c = g.combat;
    AV.checkpoint();
    c.time = Math.max(0, Number(c.timeBase) + g.party.timeMod);
    c.started = true; c.round = 1; c.phase = 0; c.heroTurn = 0;
    AV.log("Combat begins with " + c.time + " Time Counters. Starting hero: " + AV.heroName(g.startHero) + ".", "combat");
    AV.refresh();
    window.scrollTo(0, 0);
  };

  // ------------------------------------------------------------------ tracker
  function renderTracker(g, c, step) {
    var n = g.heroIds.length;
    var head = '<div class="tracker-head">' +
      '<div class="th-box"><span class="tiny">Round</span><b>' + c.round + "</b></div>" +
      '<div class="th-box time"><span class="tiny">Time</span><b>' + c.time + "</b></div>" +
      (step.defeat.kind === "doom" ? '<div class="th-box doom"><span class="tiny">Doom</span><b>' + c.doom + "/" + n + '</b>' +
        '<span class="th-adj"><button class="btn tiny" data-act="cDoom" data-d="-1">&minus;</button><button class="btn tiny" data-act="cDoom" data-d="1">+</button></span></div>' : "") +
      '<div class="th-box start"><span class="tiny">Starting hero</span><b>' + esc(AV.heroName(g.startHero)) + "</b></div></div>";

    var alert = c.alert ? '<div class="alert">' + esc(c.alert) + ' <button class="btn tiny" data-act="cAlertOff">OK</button></div>' : "";

    var tabs = '<div class="phases">' + PHASES.map(function (p, i) {
      return '<button class="' + (c.phase === i ? "on" : i < c.phase ? "done" : "") + '" data-act="cPhase" data-i="' + i + '"><span>' + (i + 1) + "</span>" + p.name + "</button>";
    }).join("") + "</div>";

    var body = '<section class="card phase-body"><h3>' + (c.phase + 1) + ") " + PHASES[c.phase].name + " " + AV.ruleLink(PHASES[c.phase].rule) + "</h3>" +
      phaseBody(g, c, step) + "</section>";

    return head + alert + tabs + body + renderHeroes(g, c, step) +
      '<div class="card"><h3>End of combat</h3><p class="defeat small"><b>Defeat:</b> ' + esc(step.defeat.text) + '</p><p class="victory small"><b>Victory:</b> ' +
      esc(step.victoryText) + "</p>" +
      '<div class="btn-row"><button class="btn win" data-act="cEnd" data-r="victory">Victory</button><button class="btn lose" data-act="cEnd" data-r="defeat">Defeat</button></div></div>';
  }

  function actionBtn(k, label, sub) {
    return '<button class="act-btn" data-act="howto" data-k="' + k + '"><b>' + label + "</b>" + (sub ? '<span class="tiny">' + sub + "</span>" : "") + "</button>";
  }

  function phaseBody(g, c, step) {
    if (c.phase === 0) {
      return '<ul class="checks small">' +
        "<li>All heroes at the same time:</li>" +
        "<li>Resolve &ldquo;at the start of the turn&rdquo; effects.</li>" +
        "<li>Draw 2 cards each (empty draw pile: no reshuffle). " + AV.ruleLink("no-reshuffle") + "</li>" +
        "<li>Ready exhausted cards, also the adventure&rsquo;s.</li>" +
        "<li>Play up to 2 endurance cards each. " + AV.ruleLink("endurance") + " " + AV.cardLink("endurance") + "</li></ul>" +
        '<div class="btn-row"><button class="btn primary" data-act="cNextPhase">Heroes ready &rarr; Hero turns</button></div>';
    }
    if (c.phase === 1) return heroTurnBody(g, c, step);
    if (c.phase === 2) return opponentBody(g, c, step);
    if (c.phase === 3) return timeBody(g, c, step);
    var next = AV.nextStartHero(g);
    return "<p>" + esc(AV.heroName(g.startHero)) + " passes the Starting Hero Token to <b>" + esc(AV.heroName(next)) + "</b> (unconscious heroes are skipped).</p>" +
      '<div class="btn-row"><button class="btn primary" data-act="cNextRound">Pass the token, start round ' + (c.round + 1) + "</button></div>";
  }

  // ---------------------------------------------------------------- hero turns
  function heroTurnBody(g, c, step) {
    var order = AV.turnOrder(g);
    if (c.heroTurn >= order.length) c.heroTurn = Math.max(0, order.length - 1);
    var cur = order[c.heroTurn];
    var list = order.map(function (id, i) {
      return '<li class="' + (i === c.heroTurn ? "on" : i < c.heroTurn ? "done" : "") + '">' + esc(AV.heroName(id)) + (id === g.startHero ? ' <span class="tag">start</span>' : "") + "</li>";
    }).join("");
    var last = c.heroTurn >= order.length - 1;
    if (!cur) {
      return "<p>Everyone is unconscious.</p>" + '<div class="btn-row"><button class="btn primary" data-act="cNextPhase">Opponents&rsquo; turn &rarr;</button></div>';
    }
    var anyDown = g.heroIds.some(function (id) { return g.heroes[id].unconscious; });
    var startNote = (step.others || []).indexOf("riskProfit") >= 0
      ? '<div class="tip"><b>Start of the turn:</b> roll 1D6 for &ldquo;Risk and Profit&rdquo;: 1 draw an Event or Leader Action Card; 2 put 1 token on &ldquo;Taking Part in the Game&rdquo;; 3 suffer 5 damage; 4 heal up to 5 LP; 5 discard 1 token from &ldquo;Taking Part in the Game&rdquo;; 6 +1 endurance this turn.</div>' : "";
    var acts = actionBtn("h-play", "Play an action card", "pay endurance, resolve the card") +
      actionBtn("h-attack", "Attack an opponent", "one close, one ranged, one magic") +
      step.heroActions.map(function (a) {
        return '<button class="act-btn story" data-act="showHeroAction" data-k="' + esc(a) + '"><b>Hero action: ' + esc(a) + "</b>" +
          '<span class="tiny">' + esc((AV.HERO_ACTIONS[a] && AV.HERO_ACTIONS[a].skill) || "story card") + "</span></button>";
      }).join("") +
      actionBtn("h-fate", "Use fate points", "draw, endurance or reroll") +
      actionBtn("h-free", "Free actions / special ability", "also outside your turn") +
      (anyDown ? actionBtn("h-reanimate", "Reanimate a hero", "exhaust X endurance, D20 \u2264 X") : "") +
      actionBtn("h-end", "End the turn", "discard down to 7 cards");
    return '<ol class="turns">' + list + "</ol>" +
      '<p class="turn-title"><b>' + esc(AV.heroName(cur)) + "&rsquo;s turn.</b> What " + esc(AV.heroName(cur)) + " can do (tap for how):</p>" +
      '<p class="small">Which card can I play now? ' + AV.cardLink("oneoff", "One-off") + " " + AV.cardLink("permanent", "Permanent") + " " + AV.cardLink("free", "Free action") + "</p>" + startNote +
      '<div class="act-grid">' + acts + "</div>" +
      '<div class="btn-row">' + (c.heroTurn > 0 ? '<button class="btn" data-act="cHeroTurn" data-d="-1">&larr; Previous hero</button>' : "") +
      (last ? '<button class="btn primary" data-act="cNextPhase">Opponents&rsquo; turn &rarr;</button>' :
        '<button class="btn primary" data-act="cHeroTurn" data-d="1">Next hero &rarr;</button>') + "</div>";
  }

  // ---------------------------------------------------------------- opponent turns
  // A look-up: pick the opponent, enter the D20 you rolled, see what it does.
  // Henchman cards that can show up in this combat (plus the Cowardly Goblins from the story).
  function combatPool(step) {
    var pool = AV.henchmenFor(step.henchmen.keywords);
    if (step.goblins && pool.indexOf(AV.henchmanByName("Cowardly Goblin")) < 0) pool = pool.concat([AV.henchmanByName("Cowardly Goblin")]);
    if ((step.others || []).indexOf("graves") >= 0 && pool.indexOf(AV.henchmanByName("Grave Skeleton")) < 0) pool = pool.concat([AV.henchmanByName("Grave Skeleton")]);
    return pool;
  }
  function actionsText(card, n) {
    var a = card.actions;
    if (a === "perHero") return n + " action" + (n === 1 ? "" : "s") + " (1 per hero)";
    if (a === "swarm") return "1 action per swarm token";
    return a + " action" + (a === 1 ? "" : "s");
  }
  function lookupState() { return AV._lookup || (AV._lookup = { k: "", roll: "" }); }

  function opponentBody(g, c, step) {
    var n = g.heroIds.length;
    var leaders = leadersOf(step);
    var steps = '<ol class="how-steps">' +
      '<li><button class="link-btn" data-act="howto" data-k="o-order">The leader acts first, then each henchman from left to right.</button></li>' +
      '<li><button class="link-btn" data-act="howto" data-k="o-roll">Roll one D20 for each of its actions and look up the result on its card.</button></li>' +
      '<li><button class="link-btn" data-act="howto" data-k="o-target">Find the hero it targets.</button></li>' +
      '<li><button class="link-btn" data-act="howto" data-k="o-attack">Attacks always hit: the hero may dodge and use armor.</button></li>' +
      '<li><button class="link-btn" data-act="howto" data-k="o-other">Healing, leader actions, flight and the rest.</button></li></ol>' +
      '<p class="tiny muted">A 1 gives the opponent one more action; a 20 ends its turn at once.</p>' +
      '<p class="small">You can react with: ' + AV.cardLink("armor") + " " + AV.cardLink("free") + "</p>";

    var lead = leaders.length ? '<div class="opp-leaders">' + leaders.map(function (l) {
      return '<button class="act-btn" data-act="showOpp" data-k="L:' + l.key + '"><b>' + esc(l.card.name) + "</b>" +
        '<span class="tiny">' + esc(actionsText(l.card, n)) + (l.key === "irrhalk" ? ", once it is in play" : "") + " &middot; tap for the card</span></button>";
    }).join("") + "</div>" : '<p class="small muted">No leader card: the henchman with the highest threat value (leftmost on a tie) counts as the leader.</p>';

    // look-up of one action
    var L = lookupState();
    var pool = combatPool(step);
    var opts = '<option value="">Which opponent?</option>' +
      (leaders.length ? '<optgroup label="Leaders">' + leaders.map(function (l) {
        return '<option value="L:' + l.key + '"' + (L.k === "L:" + l.key ? " selected" : "") + ">" + esc(l.card.name) + "</option>";
      }).join("") + "</optgroup>" : "") +
      '<optgroup label="Henchmen for this combat">' + pool.map(function (h) {
        return '<option value="H:' + esc(h.name) + '"' + (L.k === "H:" + h.name ? " selected" : "") + ">" + esc(h.name) + "</option>";
      }).join("") + "</optgroup>" +
      '<optgroup label="Other henchmen">' + AV.HENCHMEN.filter(function (h) { return pool.indexOf(h) < 0; }).map(function (h) {
        return '<option value="H:' + esc(h.name) + '"' + (L.k === "H:" + h.name ? " selected" : "") + ">" + esc(h.name) + "</option>";
      }).join("") + "</optgroup>";
    var result = "";
    var card = L.k ? oppByKey(L.k) : null;
    var roll = Number(L.roll);
    if (card && roll >= 1 && roll <= 20) {
      var row = AV.tableRow(card.table, roll);
      if (row) {
        var isAttack = !!row[4];
        result = '<div class="opp-result">' +
          '<div class="tiny muted">' + esc(card.name) + " rolled " + roll + (roll === 1 ? " &middot; <b>it gets one more action</b>" : roll === 20 ? " &middot; <b>its turn ends after this</b>" : "") + "</div>" +
          "<p><b>" + esc(row[2]) + (isAttack ? " (" + KIND[row[4]].toLowerCase() + ")" : "") + ":</b> " + AV.cardText(row[3]) + "</p>" +
          '<div class="btn-row">' + (isAttack ? '<button class="btn small" data-act="howto" data-k="o-attack">How to resolve the attack</button>' :
            '<button class="btn small" data-act="howto" data-k="o-other">How to resolve it</button>') +
          (row[2] !== "Nothing" && /random|most|least|starting|chosen|Heir/i.test(row[3]) ? '<button class="btn small" data-act="howto" data-k="o-target">Which hero?</button>' : "") +
          '<button class="btn small ghost" data-act="showOpp" data-k="' + esc(L.k) + '">Whole card</button></div></div>';
      }
    } else if (card) {
      result = '<p class="small muted">' + esc(card.name) + " has " + esc(actionsText(card, n)) + ". Roll a D20 for each and enter it.</p>";
    }
    var lookup = '<div class="lookup"><h4>What does it do?</h4>' +
      '<div class="row wrap"><select data-change="lkOpp">' + opts + "</select>" +
      '<input type="number" inputmode="numeric" min="1" max="20" placeholder="D20" class="w4" value="' + (L.roll || "") + '" data-change="lkRoll" aria-label="Action die"></div>' +
      result + "</div>";

    var targets = AV.activeHeroes(g);
    var rand = targets.length > 1 ? '<p class="small"><b>Random hero:</b> ' + AV.randomHeroDice(targets) + "</p>" : "";

    return steps + "<h4>Leader" + (leaders.length > 1 ? "s" : "") + "</h4>" + lead + lookup + rand +
      '<div class="btn-row"><button class="btn primary big" data-act="cEndOpp">End the opponents&rsquo; turn &rarr;</button></div>';
  }

  AV.actions.lkOpp = function (el) { lookupState().k = el.value; AV.render(true); };
  AV.actions.lkRoll = function (el) {
    var v = Number(el.value) || "";
    if (v && (v < 1 || v > 20)) { AV.toast("A D20 shows 1 to 20"); v = ""; }
    lookupState().roll = v; AV.render(true);
  };
  AV.actions.cEndOpp = function () {
    var g = AV.game(); var c = g.combat;
    AV._lookup = null;
    AV.log("Round " + c.round + ": the opponents end their turn.", "combat");
    c.phase = 3;
    AV.refresh();
  };

  // ---------------------------------------------------------------- time phase
  function timeBody(g, c, step) {
    var removed = c.timeDoneRound === c.round;
    var leaders = leadersOf(step);
    var html = '<p class="big-time">' + c.time + "</p>";
    if (!removed) {
      html += "<p>Remove one Time Counter from the Time Scale Card, then resolve what the card says for the number left.</p>" +
        '<div class="btn-row"><button class="btn primary" data-act="cTime">Remove a Time Counter</button></div>';
      return html;
    }
    var fx = AV.timeEffect(step.timeScale, g.difficulty, c.time);
    html += '<div class="instr"><b>Time Scale at ' + c.time + ":</b> " + (fx ? AV.cardText(fx) : "nothing happens this round.") +
      (c.time === 0 ? '<div class="tiny">With no counters left, the 0 effect happens every round.</div>' : "") + "</div>";
    var more = [];
    leaders.forEach(function (l) {
      (l.card.time || []).forEach(function (t) { if (t[0].indexOf(c.time) >= 0) more.push("<b>" + esc(l.card.name) + ":</b> " + esc(t[1])); });
    });
    combatPool(step).forEach(function (h) {
      (h.time || []).forEach(function (t) { if (t[0].indexOf(c.time) >= 0) more.push("<b>" + esc(h.name) + "</b> (if in play): " + esc(t[1])); });
    });
    if (more.length) html += '<p class="small">Cards with a time effect now:</p><ul class="plain small">' + more.map(function (m) { return "<li>" + m + "</li>"; }).join("") + "</ul>";
    html += '<ul class="checks small"><li>Henchmen that enter now don&rsquo;t act this round. ' + AV.ruleLink("late-henchmen") + "</li></ul>" +
      '<div class="btn-row"><button class="btn primary" data-act="cNextPhase">End of round &rarr;</button></div>';
    return html;
  }

  function renderHeroes(g, c, step) {
    return '<div class="card"><h3>Heroes</h3><div class="hero-track">' + g.heroIds.map(function (id) {
      var h = g.heroes[id];
      var r = AV.store.roster[id];
      return '<div class="ht' + (h.unconscious ? " down" : "") + '">' +
        '<div class="ht-name">' + (r.art ? '<img src="' + r.art + '" alt="">' : "") + "<b>" + esc(r.name) + "</b>" +
        (g.party.heir === id ? ' <span class="tag">Heir</span>' : "") + (h.unconscious ? ' <span class="tag red">unconscious</span>' : "") + "</div>" +
        '<div class="ht-row"><span class="lp">' + h.lp + "</span>" +
        '<button class="btn tiny" data-act="hLp" data-hero="' + id + '" data-d="-5">&minus;5</button>' +
        '<button class="btn tiny" data-act="hLp" data-hero="' + id + '" data-d="-1">&minus;1</button>' +
        '<button class="btn tiny" data-act="hLp" data-hero="' + id + '" data-d="1">+1</button>' +
        '<button class="btn tiny" data-act="hLp" data-hero="' + id + '" data-d="5">+5</button></div>' +
        '<div class="ht-row"><span class="fp">' + h.fate + "</span>" +
        '<button class="btn tiny" data-act="hFate" data-hero="' + id + '" data-d="-1" title="Spend: back to the middle">spend</button>' +
        '<button class="btn tiny" data-act="hFate" data-hero="' + id + '" data-d="1" title="Take one from the middle, e.g. for a defeated opponent or a missed attack">take</button></div></div>';
    }).join("") + '</div><p class="tiny muted">Middle of the table: ' + g.party.pool + " fate point" + (g.party.pool === 1 ? "" : "s") + ". " +
      "Defeated an opponent or missed an attack? Tap &ldquo;take&rdquo;. " +
      AV.ruleLink("fate-others", "Fate for others") + " " + AV.ruleLink("unconscious", "Unconscious") + "</p></div>";
  }

  // ------------------------------------------------------------------ tracker actions
  AV.actions.cPhase = function (el) { var c = AV.game().combat; c.phase = Number(el.dataset.i); if (c.phase === 1) c.heroTurn = 0; AV.refresh(); };
  AV.actions.cNextPhase = function () {
    var c = AV.game().combat;
    c.phase = Math.min(4, c.phase + 1);
    if (c.phase === 1) c.heroTurn = 0;
    AV.refresh();
    window.scrollTo(0, 0);
  };
  AV.actions.cHeroTurn = function (el) { var c = AV.game().combat; c.heroTurn = Math.max(0, c.heroTurn + Number(el.dataset.d)); AV.refresh(); };
  AV.actions.cTime = function () {
    var g = AV.game(); var c = g.combat; var step = stepOf(g);
    AV.checkpoint();
    var wasLast = c.time === 1;
    if (c.time > 0) c.time -= 1;
    c.timeDoneRound = c.round;
    AV.log("Round " + c.round + ": a Time Counter is removed, " + c.time + " left.", "combat");
    if (step.defeat.kind === "time" && wasLast) c.alert = "The last Time Counter was removed: you lose this combat.";
    AV.refresh();
  };
  AV.actions.cNextRound = function () {
    var g = AV.game(); var c = g.combat;
    AV.checkpoint();
    var prev = g.startHero;
    g.startHero = AV.nextStartHero(g);
    c.round += 1; c.phase = 0; c.heroTurn = 0;
    AV.log("Round " + c.round + " begins. Starting hero: " + AV.heroName(g.startHero) + (prev === g.startHero ? "" : " (from " + AV.heroName(prev) + ")") + ".", "combat");
    AV.refresh();
    window.scrollTo(0, 0);
  };
  AV.actions.cDoom = function (el) { var c = AV.game().combat; c.doom = Math.max(0, c.doom + Number(el.dataset.d)); AV.refresh(); };
  AV.actions.cAlertOff = function () { AV.game().combat.alert = null; AV.refresh(); };

  AV.actions.hLp = function (el) {
    var g = AV.game(); var c = g.combat; var step = stepOf(g);
    var id = el.dataset.hero; var h = g.heroes[id];
    var was = h.unconscious;
    h.lp = Math.max(0, Math.min(AV.START_LP, h.lp + Number(el.dataset.d)));
    h.unconscious = h.lp <= 0;
    if (!was && h.unconscious) {
      AV.log(AV.heroName(id) + " is knocked unconscious.", "combat");
      if (step.defeat.kind === "doom") {
        c.doom += 1;
        AV.log("Doom counter " + c.doom + " of " + g.heroIds.length + ".", "combat");
        if (c.doom >= g.heroIds.length) c.alert = "You have as many doom counters as heroes: you lose this combat.";
        else c.alert = AV.heroName(id) + " is unconscious: doom counter " + c.doom + " of " + g.heroIds.length + ".";
      } else if (step.defeat.kind === "heir" && g.party.heir === id) {
        c.alert = "The heir fell unconscious: you lose this combat.";
      } else {
        c.alert = AV.heroName(id) + " is unconscious.";
      }
      if (g.startHero === id) g.startHero = AV.nextStartHero(g);
    }
    if (was && !h.unconscious) AV.log(AV.heroName(id) + " is back with " + h.lp + " LP (rejoins next round).", "combat");
    AV.refresh();
  };
  AV.actions.hFate = function (el) {
    var g = AV.game(); var h = g.heroes[el.dataset.hero];
    if (Number(el.dataset.d) > 0) {
      if (g.party.pool > 0) { g.party.pool -= 1; h.fate += 1; }
      else AV.toast("The middle is empty: take one from another hero");
    } else if (h.fate > 0) { h.fate -= 1; g.party.pool += 1; }
    AV.refresh();
  };

  AV.actions.cEnd = function (el) {
    var g = AV.game();
    var r = el.dataset.r;
    if (!confirm(r === "victory" ? "Record a victory?" : "Record a defeat?")) return;
    AV.checkpoint();
    g.combat.result = r;
    AV.log("Combat ends in " + r + " after " + g.combat.round + " round" + (g.combat.round === 1 ? "" : "s") + " with " + g.combat.time + " Time Counters left.", "combat");
    g.phase = "after";
    AV.refresh();
    window.scrollTo(0, 0);
  };
})();
