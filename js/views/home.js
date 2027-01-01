// Home screen and new-adventure setup.
(function () {
  var esc = AV.esc;

  AV.views.home = function () {
    var g = AV.game();
    var cont = "";
    if (g) {
      var adv = AV.adventure();
      var act = AV.act();
      cont = '<div class="card continue">' +
        '<div class="small muted">Adventure in progress</div>' +
        '<h3>' + esc(adv.title) + "</h3>" +
        '<div class="muted">' + esc(act.title) + " &middot; " + esc(g.difficulty) + " &middot; " +
        g.heroIds.map(AV.heroName).map(esc).join(", ") + "</div>" +
        '<div class="btn-row"><a class="btn primary" href="#play">Continue</a>' +
        '<button class="btn ghost" data-act="abandon">Abandon</button></div></div>';
    }
    return '<section class="hero-banner"><img src="assets/art/cover.webp" alt="Aventuria cover art"></section>' +
      '<h1 class="title">Solo Adventure Helper</h1>' +
      '<p class="center muted">Story, skill tests, combat setup and a turn tracker for one player running one or more heroes.</p>' +
      cont +
      '<div class="btn-col"><a class="btn primary big" href="#setup">' + (g ? "Start a new adventure" : "Start an adventure") + "</a>" +
      '<a class="btn" href="#rules/forgotten">Easily forgotten rules</a>' +
      '<a class="btn" href="#rules/cards">Cards guide</a>' +
      '<a class="btn" href="#manual">Read the rulebooks</a>' +
      '<a class="btn" href="#heroes">Heroes &amp; Hero Documents</a></div>' +
      '<p class="center small muted foot">Rules and art from the Aventuria rulebooks by Ulisses Spiele, bundled for personal use.</p>';
  };

  AV.actions.abandon = function () {
    if (!confirm("Abandon the adventure in progress? Its progress and log are deleted.")) return;
    AV.store.game = null;
    AV.clearUndo();
    AV.refresh();
  };

  // ------------------------------------------------------------------ setup
  var S = null; // setup draft, kept in memory while on the setup screen

  function draft() {
    if (!S) {
      S = { adventureId: AV.ADVENTURES[0].id, n: 1, heroIds: ["arbosh"], difficulty: "easy", actIndex: 0, startHero: "arbosh", heir: null };
    }
    return S;
  }

  AV.views.setup = function () {
    var s = draft();
    var adv = AV.adventureById(s.adventureId);
    var roster = Object.keys(AV.store.roster).map(function (k) { return AV.store.roster[k]; });

    var advCards = AV.ADVENTURES.map(function (a) {
      return '<button class="adv-card ' + (a.id === s.adventureId ? "on" : "") + '" data-act="setAdv" data-id="' + a.id + '">' +
        '<img src="' + a.art + '" alt="">' +
        '<span class="adv-txt"><b>' + esc(a.title) + "</b><span class=\"small\">" + esc(a.kind) + " &middot; p." + a.pages[0] + (a.pages.length > 1 ? "-" + a.pages[a.pages.length - 1] : "") + "</span>" +
        '<span class="small muted">' + esc(a.blurb) + "</span></span></button>";
    }).join("");

    var heroPick = roster.map(function (h) {
      var idx = s.heroIds.indexOf(h.id);
      return '<button class="pick ' + (idx >= 0 ? "on" : "") + '" data-act="toggleHero" data-id="' + h.id + '">' +
        (h.art ? '<img src="' + h.art + '" alt="">' : '<span class="pick-ini">' + esc(h.name.slice(0, 1)) + "</span>") +
        "<b>" + esc(h.name) + "</b>" + (idx >= 0 ? '<span class="seat">' + (idx + 1) + "</span>" : "") + "</button>";
    }).join("");

    var actSel = "";
    if (adv.acts.length > 1) {
      actSel = '<label class="field">Start at<select data-change="setAct">' + adv.acts.map(function (a, i) {
        return '<option value="' + i + '"' + (i === s.actIndex ? " selected" : "") + ">" + esc(a.title) + "</option>";
      }).join("") + "</select></label>";
      if (s.actIndex > 0 && adv.acts[s.actIndex].standalone) {
        actSel += '<div class="instr">' + esc(adv.acts[s.actIndex].standalone) + "</div>";
        actSel += '<label class="field">Heir<select data-change="setHeir">' +
          '<option value="">-- pick --</option>' + s.heroIds.map(function (id) {
            return '<option value="' + id + '"' + (s.heir === id ? " selected" : "") + ">" + esc(AV.heroName(id)) + "</option>";
          }).join("") + '</select></label><button class="btn small" data-act="randomHeir">Pick at random</button>';
      }
    }

    var ready = s.heroIds.length === s.n && (!(s.actIndex > 0 && adv.id === "wildenstein") || s.heir);

    return '<h2>New adventure</h2>' +
      '<div class="card"><h3>1. Adventure</h3><div class="adv-list">' + advCards + "</div></div>" +
      '<div class="card"><h3>2. Adventurers</h3>' +
      '<div class="stepper"><button class="btn small" data-act="heroCount" data-d="-1">&minus;</button>' +
      '<span class="big-num">' + s.n + "</span>" +
      '<button class="btn small" data-act="heroCount" data-d="1">+</button>' +
      '<span class="muted">hero' + (s.n === 1 ? "" : "es") + " (" + (s.n === 1 ? "solo" : "multi-handed") + ")</span></div>" +
      '<p class="small muted">Tap heroes in seating order; play passes to the left in this order. ' + s.heroIds.length + " of " + s.n + " picked. " +
      AV.ruleLink("prepare-heroes") + "</p>" +
      '<div class="pick-grid">' + heroPick + "</div>" +
      '<div class="row"><input id="newHero" placeholder="Add your own hero (name)"><button class="btn small" data-act="addHero">Add</button></div>' +
      '<label class="field">Starting hero<select data-change="setStart">' + s.heroIds.map(function (id) {
        return '<option value="' + id + '"' + (s.startHero === id ? " selected" : "") + ">" + esc(AV.heroName(id)) + "</option>";
      }).join("") + "</select></label></div>" +
      '<div class="card"><h3>3. Difficulty ' + AV.ruleLink("difficulty") + '</h3><div class="seg">' +
      AV.DIFFICULTIES.map(function (d) {
        return '<button class="' + (s.difficulty === d ? "on" : "") + '" data-act="setDiff" data-d="' + d + '">' + d + "</button>";
      }).join("") + "</div>" + actSel + "</div>" +
      '<div class="btn-col"><button class="btn primary big" data-act="startGame"' + (ready ? "" : " disabled") + ">Begin the adventure</button></div>";
  };

  AV.actions.setAdv = function (el) { var s = draft(); s.adventureId = el.dataset.id; s.actIndex = 0; s.heir = null; AV.render(true); };
  AV.actions.setDiff = function (el) { draft().difficulty = el.dataset.d; AV.render(true); };
  AV.actions.setAct = function (el) { draft().actIndex = Number(el.value); AV.render(true); };
  AV.actions.setHeir = function (el) { draft().heir = el.value || null; AV.render(true); };
  AV.actions.setStart = function (el) { draft().startHero = el.value; };
  AV.actions.randomHeir = function () {
    var s = draft();
    if (!s.heroIds.length) return;
    s.heir = s.heroIds[AV.roll(s.heroIds.length) - 1];
    AV.toast(AV.heroName(s.heir) + " is the heir");
    AV.render(true);
  };
  AV.actions.heroCount = function (el) {
    var s = draft();
    s.n = Math.max(1, Math.min(AV.MAX_HEROES, s.n + Number(el.dataset.d)));
    var all = Object.keys(AV.store.roster);
    while (s.heroIds.length > s.n) s.heroIds.pop();
    for (var i = 0; s.heroIds.length < s.n && i < all.length; i++) {
      if (s.heroIds.indexOf(all[i]) < 0) s.heroIds.push(all[i]);
    }
    fixStart(s);
    AV.render(true);
  };
  AV.actions.toggleHero = function (el) {
    var s = draft();
    var id = el.dataset.id;
    var i = s.heroIds.indexOf(id);
    if (i >= 0) s.heroIds.splice(i, 1);
    else {
      if (s.heroIds.length >= s.n) s.n = Math.min(AV.MAX_HEROES, s.heroIds.length + 1);
      if (s.heroIds.length < s.n) s.heroIds.push(id);
    }
    fixStart(s);
    AV.render(true);
  };
  AV.actions.addHero = function () {
    var inp = document.getElementById("newHero");
    var name = (inp.value || "").trim();
    if (!name) return;
    var id = AV.addCustomHero(name);
    var s = draft();
    if (s.heroIds.length < s.n) s.heroIds.push(id);
    fixStart(s);
    AV.render(true);
  };
  function fixStart(s) {
    if (s.heroIds.indexOf(s.startHero) < 0) s.startHero = s.heroIds[0] || null;
    if (s.heroIds.indexOf(s.heir) < 0) s.heir = null;
  }

  AV.actions.startGame = function () {
    var s = draft();
    if (AV.game() && !confirm("This replaces the adventure in progress. Continue?")) return;
    AV.newGame(s);
    S = null;
    AV.go("play");
  };
})();
