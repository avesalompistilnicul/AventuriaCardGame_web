// Game state, persistence and the effects engine.
// Everything lives in one object (AV.store) saved to localStorage after each change.
window.AV = window.AV || {};

(function () {
  var KEY = "aventuria-helper-v1";
  var UNDO_MAX = 40;
  var undoStack = [];

  function blankStore() {
    return { roster: {}, game: null, version: 1 };
  }

  function rosterHero(base) {
    var skills = {};
    var raises = {};
    AV.SKILLS.forEach(function (s, i) { skills[s] = base.skills ? base.skills[i] : null; raises[s] = 0; });
    return {
      id: base.id, name: base.name, title: base.title || "", art: base.art || "",
      custom: !!base.custom, skills: skills, raises: raises, xp: 0, rewards: [],
    };
  }

  AV.load = function () {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; }
    AV.store = s && s.roster ? s : blankStore();
    AV.CORE_HEROES.forEach(function (h) {
      var r = AV.store.roster[h.id];
      if (!r) { AV.store.roster[h.id] = rosterHero(h); return; }
      // fill skill values still missing from the Skill Card
      AV.SKILLS.forEach(function (s, i) { if ((r.skills[s] == null || r.skills[s] === "") && h.skills) r.skills[s] = h.skills[i]; });
    });
  };

  AV.save = function () {
    try { localStorage.setItem(KEY, JSON.stringify(AV.store)); } catch (e) { console.warn("save failed", e); }
  };

  // Call before changing the game so the change can be undone.
  AV.checkpoint = function () {
    if (!AV.store.game) return;
    undoStack.push(JSON.stringify(AV.store.game));
    if (undoStack.length > UNDO_MAX) undoStack.shift();
  };
  AV.canUndo = function () { return undoStack.length > 0; };
  AV.undo = function () {
    if (!undoStack.length) return false;
    AV.store.game = JSON.parse(undoStack.pop());
    AV.save();
    return true;
  };
  AV.clearUndo = function () { undoStack = []; };

  AV.addCustomHero = function (name) {
    var id = "custom-" + Date.now().toString(36);
    AV.store.roster[id] = rosterHero({ id: id, name: name, title: "Custom hero", custom: true });
    AV.save();
    return id;
  };

  AV.skillValue = function (heroId, skill) {
    var h = AV.store.roster[heroId];
    if (!h || h.skills[skill] == null || h.skills[skill] === "") return null;
    return Number(h.skills[skill]) + Number(h.raises[skill] || 0);
  };

  AV.heroName = function (id) {
    var h = AV.store.roster[id];
    return h ? h.name : id;
  };

  // ------------------------------------------------------------------ game lifecycle
  AV.newGame = function (opts) {
    var adv = AV.adventureById(opts.adventureId);
    var g = {
      adventureId: adv.id,
      difficulty: opts.difficulty,
      heroIds: opts.heroIds.slice(),
      startHero: opts.startHero || opts.heroIds[0],
      actIndex: opts.actIndex || 0,
      stepIndex: 0,
      party: { pool: 2 * opts.heroIds.length, removed: 0, timeMod: 0, goblins: 0, heir: opts.heir || null },
      heroes: {},
      rolls: {},
      choices: {},
      once: {},
      log: [],
      phase: "story",
      combat: null,
      startedAt: Date.now(),
      freeMother: false,
    };
    g.heroIds.forEach(function (id) {
      g.heroes[id] = { lp: AV.START_LP, fate: 0, draw: 0, tokens: 0, items: [], unconscious: false };
    });
    AV.clearUndo();
    AV.store.game = g;
    log(g, "Adventure started: " + adv.title + " (" + g.difficulty + "), heroes: " +
      g.heroIds.map(AV.heroName).join(", ") + ". " + g.party.pool + " fate points in the middle.", "setup");
    if (g.actIndex > 0) {
      log(g, "Starting at " + adv.acts[g.actIndex].title + " with 40 LP and no rewards from earlier acts.", "setup");
    }
    if (g.party.heir) log(g, AV.heroName(g.party.heir) + " is the heir.", "setup");
    g.snapshot = JSON.stringify(g);
    AV.save();
  };

  AV.game = function () { return AV.store.game; };
  AV.adventure = function () { var g = AV.game(); return g && AV.adventureById(g.adventureId); };
  AV.act = function () { var g = AV.game(); return g && AV.adventure().acts[g.actIndex]; };
  AV.step = function () { var g = AV.game(); return g && AV.act().steps[g.stepIndex]; };

  function log(g, text, kind) {
    g.log.push({ t: Date.now(), act: g.actIndex, text: text, kind: kind || "info" });
  }
  AV.log = function (text, kind) { log(AV.game(), text, kind); };

  // ------------------------------------------------------------------ skill tests
  AV.OUTCOMES = {
    cs: { label: "Critical Success", cls: "o-cs" },
    s: { label: "Success", cls: "o-s" },
    f: { label: "Failure", cls: "o-f" },
    cf: { label: "Critical Failure", cls: "o-cf" },
  };

  // D20 result against a skill value: 1 crit, 20 crit fail, <= value success.
  AV.classify = function (roll, value) {
    roll = Number(roll);
    if (!roll) return null;
    if (roll === 1) return "cs";
    if (roll === 20) return "cf";
    if (value == null) return null;
    return roll <= value ? "s" : "f";
  };

  AV.diceNeeded = function (outcome) {
    var fx = (outcome && outcome.fx) || [];
    var r = fx.find(function (e) { return e.lpRoll; });
    return r ? r.lpRoll : null;
  };

  // ------------------------------------------------------------------ effects
  function clampLp(h, v) { return Math.max(0, Math.min(AV.START_LP, v)); }

  // Apply one hero's effects. Returns log lines.
  AV.applyFx = function (g, heroId, fx, ctx) {
    var out = [];
    var hn = AV.heroName(heroId);
    var h = g.heroes[heroId];
    (fx || []).forEach(function (e) {
      var targets = e.party ? g.heroIds : [heroId];
      if (e.fate) {
        var n = Math.min(e.fate, g.party.pool);
        g.party.pool -= n; h.fate += n;
        out.push(hn + " takes " + n + " fate point" + (n === 1 ? "" : "s") + (n < e.fate ? " (the middle ran out)" : "") + ".");
      }
      if (e.loseFate) {
        if (h.fate > 0) { h.fate -= 1; g.party.pool += 1; out.push(hn + " discards 1 fate point to the middle."); }
        else if (g.party.pool > 0) { g.party.pool -= 1; g.party.removed += 1; out.push(hn + " has no fate point: 1 is removed from the middle for this act."); }
        else out.push(hn + " has no fate point and the middle is empty.");
      }
      if (e.removePool) {
        var r = Math.min(e.removePool, g.party.pool);
        g.party.pool -= r; g.party.removed += r;
        out.push(r + " fate point removed from the middle for this act (" + hn + ").");
      }
      if (e.lp) {
        h.lp = clampLp(h, h.lp + e.lp);
        out.push(hn + (e.lp < 0 ? " loses " + -e.lp : " heals " + e.lp) + " LP (now " + h.lp + ").");
      }
      if (e.lpRoll) {
        var d = Number(ctx && ctx.dmg) || 0;
        h.lp = clampLp(h, h.lp - d);
        out.push(hn + " loses " + e.lpRoll + " = " + d + " LP (now " + h.lp + ").");
      }
      if (e.othersLp) {
        g.heroIds.forEach(function (id) {
          if (id === heroId) return;
          g.heroes[id].lp = clampLp(g.heroes[id], g.heroes[id].lp + e.othersLp);
        });
        out.push("Every other hero loses " + -e.othersLp + " LP.");
      }
      if (e.draw) {
        targets.forEach(function (id) { g.heroes[id].draw += e.draw; });
        out.push((e.party ? "Each hero" : hn) + (e.draw > 0 ? " draws " + e.draw + " extra" : " draws " + -e.draw + " fewer") +
          " card" + (Math.abs(e.draw) === 1 ? "" : "s") + " at the start of the next combat.");
      }
      if (e.time) {
        if (e.once && g.once[e.once]) return;
        if (e.once) g.once[e.once] = true;
        g.party.timeMod += e.time;
        out.push((e.time > 0 ? "+" : "") + e.time + " Time Counter on the next combat's Time Scale.");
      }
      if (e.goblin) {
        g.party.goblins += e.goblin;
        out.push("A Cowardly Goblin will join the next combat (" + g.party.goblins + " in total).");
      }
      if (e.token) {
        h.tokens += e.token;
        out.push(hn + " takes " + e.token + " adventure token (now " + h.tokens + ").");
      }
      if (e.item) {
        h.items.push(e.item);
        out.push(hn + " gets \u201c" + e.item + "\u201d.");
      }
      if (e.note) out.push(hn + ": " + e.note);
    });
    g.heroIds.forEach(function (id) { g.heroes[id].unconscious = g.heroes[id].lp <= 0; });
    return out;
  };

  // Hooks for group conditions that look at everyone's results.
  AV.POST = {
    "wild3-survival": function (g, results) {
      var anySuccess = Object.keys(results).some(function (id) {
        return results[id].outcome === "s" || results[id].outcome === "cs";
      });
      if (!anySuccess && !g.once["wild3-cf"]) {
        g.once["wild3-cf"] = true;
        g.party.timeMod -= 1;
        return ["Nobody succeeded: the Critical Failure result applies, -1 Time Counter in the next combat."];
      }
      return [];
    },
  };

  // ------------------------------------------------------------------ combat helpers
  AV.threatTarget = function (g, step) {
    var n = g.heroIds.length;
    var t = n * step.threat.per;
    if (step.threat.plusTokens) t += AV.totalTokens(g);
    return t;
  };
  AV.totalTokens = function (g) {
    return g.heroIds.reduce(function (s, id) { return s + g.heroes[id].tokens; }, 0);
  };
  AV.activeHeroes = function (g) {
    return g.heroIds.filter(function (id) { return !g.heroes[id].unconscious; });
  };
  // Hero order for a round: from the starting hero clockwise (= the order heroes were picked).
  AV.turnOrder = function (g) {
    var i = g.heroIds.indexOf(g.startHero);
    var order = g.heroIds.slice(i).concat(g.heroIds.slice(0, i));
    return order.filter(function (id) { return !g.heroes[id].unconscious; });
  };
  AV.nextStartHero = function (g) {
    var n = g.heroIds.length;
    var i = g.heroIds.indexOf(g.startHero);
    for (var k = 1; k <= n; k++) {
      var id = g.heroIds[(i + k) % n];
      if (!g.heroes[id].unconscious) return id;
    }
    return g.startHero;
  };
})();
