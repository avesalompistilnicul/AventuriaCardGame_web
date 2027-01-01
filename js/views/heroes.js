// Heroes tab: skill values (from each hero's Skill Card) and the Hero Document
// (raises bought with experience points, noted Reward Cards). See Adventure Rules p.24.
(function () {
  var esc = AV.esc;

  AV.views.heroes = function (args) {
    var ids = Object.keys(AV.store.roster);
    var open = args[0] || AV._heroOpen || ids[0];
    var tabs = '<div class="seg wrap">' + ids.map(function (id) {
      return '<button class="' + (id === open ? "on" : "") + '" data-act="heroTab" data-id="' + id + '">' + esc(AV.store.roster[id].name) + "</button>";
    }).join("") + "</div>";
    var h = AV.store.roster[open];
    if (!h) return "<h2>Heroes</h2>" + tabs;
    var rows = AV.SKILLS.map(function (s) {
      var start = h.skills[s];
      var cur = start == null || start === "" ? "&ndash;" : Number(start) + Number(h.raises[s] || 0);
      return '<tr><td>' + esc(s) + "</td>" +
        '<td><input type="number" inputmode="numeric" min="1" max="20" class="w4" value="' + (start == null ? "" : start) + '" data-change="skillStart" data-id="' + h.id + '" data-s="' + esc(s) + '"></td>' +
        '<td class="nowrap"><button class="btn tiny" data-act="raise" data-id="' + h.id + '" data-s="' + esc(s) + '" data-d="-1">&minus;</button> <b>' + (h.raises[s] || 0) +
        '</b> <button class="btn tiny" data-act="raise" data-id="' + h.id + '" data-s="' + esc(s) + '" data-d="1">+</button></td>' +
        '<td class="cur">' + cur + "</td></tr>";
    }).join("");
    var rewards = h.rewards.map(function (r, i) {
      return '<li>' + esc(r) + ' <button class="btn tiny ghost" data-act="rewardDel" data-id="' + h.id + '" data-i="' + i + '">&times;</button></li>';
    }).join("");
    return '<h2>Heroes &amp; Hero Documents</h2>' + tabs +
      '<div class="card hero-doc">' +
      (h.art ? '<img class="hd-art" src="' + h.art + '" alt="">' : "") +
      '<h3>' + esc(h.name) + ' <span class="small muted">' + esc(h.title) + "</span></h3>" +
      '<p class="small">' + (h.custom ? "Copy the skill values from the hero\u2019s Skill Card once." : "Start values are filled in from the hero\u2019s Skill Card; change them if yours differ.") +
        " The app uses them to work out the result of each skill test. " + AV.ruleLink("skill-test") + " " + AV.cardLink("skill") + "</p>" +
      '<table class="skills"><thead><tr><th>Skill</th><th>Start</th><th>Raise</th><th>Now</th></tr></thead><tbody>' + rows + "</tbody></table>" +
      '<div class="row xp">Experience points to spend: <button class="btn tiny" data-act="xp" data-id="' + h.id + '" data-d="-1">&minus;</button><b>' + h.xp +
      '</b><button class="btn tiny" data-act="xp" data-id="' + h.id + '" data-d="1">+</button></div>' +
      '<p class="tiny muted">Raising a skill spends 1 XP when you have some; a skill can rise at most +4 over its start value. ' + AV.ruleLink("victory-end") + "</p>" +
      '<h3>Reward Cards noted</h3><ul class="plain">' + (rewards || '<li class="muted small">None yet</li>') + "</ul>" +
      '<div class="row"><input id="rewardName" placeholder="Reward Card name"><button class="btn small" data-act="rewardAdd" data-id="' + h.id + '">Note (1 XP)</button></div>' +
      '<p class="tiny muted">Before each adventure you may add up to 3 noted Reward Cards to the deck, removing one card for each. ' + AV.ruleLink("campaign") + " " + AV.cardLink("reward") + "</p>" +
      (h.custom ? '<div class="btn-row"><button class="btn ghost small" data-act="heroDelete" data-id="' + h.id + '">Delete this hero</button></div>' : "") +
      "</div>" +
      '<div class="card"><h3>Add a hero</h3><div class="row"><input id="newHero2" placeholder="Name"><button class="btn small" data-act="addHero2">Add</button></div></div>';
  };

  AV.actions.heroTab = function (el) { AV._heroOpen = el.dataset.id; AV.go("heroes/" + el.dataset.id); };
  AV.actions.skillStart = function (el) {
    var h = AV.store.roster[el.dataset.id];
    h.skills[el.dataset.s] = el.value === "" ? null : Math.max(1, Math.min(20, Number(el.value)));
    AV.refresh();
  };
  AV.actions.raise = function (el) {
    var h = AV.store.roster[el.dataset.id];
    var s = el.dataset.s;
    var d = Number(el.dataset.d);
    var v = (h.raises[s] || 0) + d;
    if (v < 0 || v > 4) { if (v > 4) AV.toast("Max +4 over the start value"); return; }
    h.raises[s] = v;
    if (d > 0 && h.xp > 0) h.xp -= 1;
    if (d < 0) h.xp += 1;
    AV.refresh();
  };
  AV.actions.xp = function (el) {
    var h = AV.store.roster[el.dataset.id];
    h.xp = Math.max(0, h.xp + Number(el.dataset.d));
    AV.refresh();
  };
  AV.actions.rewardAdd = function (el) {
    var h = AV.store.roster[el.dataset.id];
    var name = document.getElementById("rewardName").value.trim();
    if (!name) return;
    h.rewards.push(name);
    if (h.xp > 0) h.xp -= 1;
    AV.refresh();
  };
  AV.actions.rewardDel = function (el) {
    var h = AV.store.roster[el.dataset.id];
    h.rewards.splice(Number(el.dataset.i), 1);
    AV.refresh();
  };
  AV.actions.addHero2 = function () {
    var name = document.getElementById("newHero2").value.trim();
    if (!name) return;
    var id = AV.addCustomHero(name);
    AV._heroOpen = id;
    AV.go("heroes/" + id);
  };
  AV.actions.heroDelete = function (el) {
    var id = el.dataset.id;
    var g = AV.game();
    if (g && g.heroIds.indexOf(id) >= 0) { AV.toast("This hero is in the adventure in progress"); return; }
    if (!confirm("Delete " + AV.store.roster[id].name + " and their Hero Document?")) return;
    delete AV.store.roster[id];
    AV._heroOpen = null;
    AV.save();
    AV.go("heroes");
  };
})();
