// Cards guide: anatomy, card types and when each is played (texts in js/data/cardguide.js).
// Opens as a pop-up from the "Cards" button in the top bar and from links inside other texts,
// and as a full page at #rules/cards. Opened on top of another pop-up, closing it goes back there.
(function () {
  var esc = AV.esc;
  var TABS = [["types", "Card types"], ["anatomy", "Anatomy"], ["when", "When to play"]];
  var st = { tab: "types", type: null, ana: "action" };

  function typeById(id) { return AV.CARD_TYPES.find(function (t) { return t.id === id; }); }
  function anaById(id) { return AV.CARD_ANATOMY.find(function (a) { return a.id === id; }); }

  // ------------------------------------------------------------------ links into the guide
  // key: a card type id, or "ana:<id>" for a drawing.
  AV.cardLink = function (key, label) {
    var t = typeById(key);
    return '<button type="button" class="rl cg-link" data-act="cards" data-k="' + esc(key) + '">' + esc(label || (t ? t.name : key === "ana:action" ? "Card anatomy" : key === "ana:henchman" ? "How to read an opponent card" : "Cards guide")) + "</button>";
  };

  var WORDS = new RegExp("\\b(?:" + AV.CARD_WORDS.map(function (w) { return "(" + w[0] + ")"; }).join("|") + ")\\b", "gi");
  // Escapes a text and turns the first mention of each card type in it into a link.
  // Don't use it inside a button or a link.
  AV.cardText = function (s) {
    var seen = {};
    return esc(s).replace(WORDS, function (m) {
      for (var i = 0; i < AV.CARD_WORDS.length; i++) if (arguments[i + 1]) break;
      var k = AV.CARD_WORDS[i][1];
      if (seen[k]) return m;
      seen[k] = true;
      return '<button type="button" class="cg-word" data-act="cards" data-k="' + k + '">' + m + "</button>";
    });
  };

  // ------------------------------------------------------------------ drawings
  function n(l) { return '<i class="cg-n">' + l + "</i>"; }
  var EX = '<span class="cg-ex" role="img" aria-label="exhaust">&#8635;</span>';
  var MOCK = {
    action: '<div class="mock m-black"><div class="m-pic">' + n("B") + '<span class="m-cost">4' + n("A") + '</span><span class="m-art">&#129683;</span></div>' +
      '<div class="m-name">' + n("C") + "<span>Battle-Axe</span><span>DB" + n("D") + "</span></div>" +
      '<div class="m-text"><p><span class="cg-c">1</span>, ' + EX + " : " + n("E") + "</p><p>Close attack: 1D6+4 damage " + n("F") + "</p>" +
      '<div class="m-foot"><span>&#128481; Weapon ' + n("G") + "</span><span>" + n("H") + ' <span class="cg-c">A</span></span></div></div></div>',
    hero: '<div class="mock m-blue"><div class="m-pic"><div class="m-vals"><span>8' + n("A") + "</span><span>12" + n("B") + "</span><span>9" + n("C") + '</span></div>' +
      '<img src="assets/art/hero-layariel.webp" alt=""><span class="m-dodge">6' + n("D") + "</span></div>" +
      '<div class="m-name"><span>Layariel Treelight</span><span>ES</span></div>' +
      '<div class="m-text"><p><b>Basic Equipment: Throwing Knife</b> ' + n("E") + '<br><span class="cg-c">1</span>, ' + EX + " : Ranged attack: 1D6 damage</p>" +
      "<p><b>Special Ability: Focus</b> " + n("F") + "<br>Once during the game, change your ranged attack die roll result into a 3.</p>" +
      '<div class="m-foot"><span>Hero</span><span class="cg-c">A</span></div></div></div>',
    henchman: '<div class="mock m-wide m-villain"><div class="m-text"><div class="m-name"><span>' + n("A") + " Loyal Bodyguard</span></div>" +
      "<p><em>Human, Guard</em> " + n("B") + '</p><p class="m-grey">The two opponents on either side of this card receive +1 armor. ' + n("C") + "</p>" +
      "<p>" + n("I") + " <b>1\u20134 = Attack:</b> \u2026<br><b>5\u201312 = Attack:</b> \u2026<br><b>13\u201317 = Nothing:</b> \u2026<br><b>18\u201320 = Flight:</b> \u2026</p>" +
      "<p>" + n("J") + ' <b>4 Time Counters:</b> <span class="muted">only on some cards</span></p></div>' +
      '<div class="m-side"><span>5' + n("D") + '</span><span class="big">15' + n("E") + "</span><span>\u2013" + n("F") + "</span><span>2" + n("G") + "</span><span>1" + n("H") + "</span></div></div>",
    story: '<div class="mock m-blue m-adv"><div class="m-text"><div class="m-name"><span>' + n("A") + " Hero Action: Free Mother</span></div>" +
      "<p><b>Open Coffer</b> " + n("B") + "</p><p>Any number of times " + n("C") + '</p><p><span class="cg-c">1</span>, <b class="skill">Craft</b> roll ' + n("D") + "</p>" +
      "<p>" + n("E") + " Place 1 token per hero on this card. For every successful roll remove 1. When all are removed, turn this card over.</p></div>" +
      '<div class="m-title">' + n("F") + " Wildenstein III</div></div>",
    time: '<div class="mock m-blue m-adv"><div class="m-text"><div class="m-name"><span>' + n("A") + " Time Scale (Easy)</span></div>" +
      "<p><b>Start with 8 Time Counters.</b> " + n("B") + "</p><p>" + n("C") + " <b>5, 3, 1:</b> Draw a new Henchman Card and place it to the right of the other opponents.</p>" +
      "<p><b>0:</b> This turn the Kobold has twice as many actions as usual.</p></div>" + '<div class="m-title">' + n("D") + " Saving Silvana</div></div>",
    special: '<div class="mock m-green"><div class="m-text"><div class="m-name"><span>' + n("A") + " Hypnotic Gaze</span></div>" +
      "<p><em>Supernatural</em> " + n("B") + '</p><p class="m-tale">' + n("C") + " \u201cLook into my eyes\u2026\u201d</p>" +
      "<p>" + n("D") + ' Every hero has to make a <b class="skill">Willpower</b> roll. If you fail, discard 1 card from your hand.</p></div></div>',
  };

  // ------------------------------------------------------------------ tabs
  function anatomyHtml() {
    var a = anaById(st.ana) || AV.CARD_ANATOMY[0];
    return '<div class="chips">' + AV.CARD_ANATOMY.map(function (x) {
      return '<button class="btn tiny' + (x === a ? " primary" : "") + '" data-act="cardAna" data-k="' + x.id + '">' + esc(x.name) + "</button>";
    }).join("") + "</div>" +
      "<h4>" + esc(a.name) + "</h4><p>" + esc(a.intro) + "</p>" +
      '<div class="cg-ana"><div class="cg-mock">' + MOCK[a.mock] + "</div><dl class=\"cg-parts\">" + a.parts.map(function (p) {
        return "<div><dt>" + n(p[0]) + " " + esc(p[1]) + "</dt><dd>" + esc(p[2]) + "</dd></div>";
      }).join("") + "</dl></div>" +
      (a.note ? '<div class="tip">' + esc(a.note) + "</div>" : "") +
      '<p class="modal-links">' + AV.cardLink(a.type === "action" ? "permanent" : a.type, a.type === "action" ? "How Action Cards are played" : "When it is played") +
      " " + AV.pageLink(a.page[0], a.page[1], "See the real card, " + AV.BOOKS[a.page[0]].short + " p." + a.page[1]) + " " + AV.ruleLink("summary", "All symbols, Adv p.24") + "</p>";
  }

  function typeHtml(t) {
    return '<details class="cg-type" data-t="' + t.id + '"' + (st.type === t.id ? " open" : "") + "><summary>" +
      '<span class="cg-sw ' + (t.swatch || t.group) + '" aria-hidden="true">' + (t.swatch && t.swatch !== "back" ? "<i>1</i>" : "") + "</span>" +
      "<span><b>" + esc(t.name) + '</b><span class="tiny muted">' + esc(t.sub) + "</span></span></summary>" +
      '<div class="cg-body"><p><b>Looks like:</b> ' + esc(t.look) + '</p><p class="cg-when"><b>When:</b> ' + esc(t.when) + "</p>" +
      "<p><b>How:</b></p><ol class=\"howto\">" + t.how.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>" +
      "<p><b>Afterwards:</b> " + esc(t.after) + "</p>" +
      '<p class="modal-links">' + (t.ana ? AV.cardLink("ana:" + t.ana, "Anatomy") + " " : "") + t.rules.map(function (id) {
        var r = AV.ruleById(id);
        return AV.ruleLink(id, r.title);
      }).join(" ") + "</p></div></details>";
  }
  function typesHtml() {
    return '<p class="small">Tap a card type to see when and how to play it.</p>' + AV.CARD_GROUPS.map(function (g) {
      return "<h4>" + esc(g.name) + "</h4>" + (g.hint ? '<p class="small muted">' + esc(g.hint) + "</p>" : "") +
        AV.CARD_TYPES.filter(function (t) { return t.group === g.id; }).map(typeHtml).join("");
    }).join("");
  }

  function whenHtml() {
    return '<p class="small">What you can use in each step. Tap a card type for the details.</p>' + AV.CARD_TIMING.map(function (s) {
      return '<div class="rule"><div class="rule-h"><b>' + esc(s.name) + "</b>" + AV.ruleLink(s.rule) + '</div><ul class="cg-steps">' + s.rows.map(function (r) {
        return "<li>" + (r[0] ? AV.cardLink(r[0]) + " " : "") + '<span class="small">' + esc(r[1]) + "</span></li>";
      }).join("") + "</ul></div>";
    }).join("");
  }

  function tabsHtml() {
    return '<div class="seg">' + TABS.map(function (t) {
      return '<button class="' + (st.tab === t[0] ? "on" : "") + '" data-act="cardsTab" data-t="' + t[0] + '">' + t[1] + "</button>";
    }).join("") + "</div>";
  }
  AV.cardsGuideHtml = function () {
    return '<div class="cg">' + tabsHtml() + (st.tab === "anatomy" ? anatomyHtml() : st.tab === "when" ? whenHtml() : typesHtml()) + "</div>";
  };

  // ------------------------------------------------------------------ pop-up
  var back = null; // the pop-up that was open before, to return to
  function guideModal() {
    return '<div class="modal-head"><h3>Cards guide</h3><button class="btn small" data-act="closeModal"' + (back ? ">&larr; Back" : ' aria-label="Close">&times;') + "</button></div>" +
      AV.cardsGuideHtml() +
      '<div class="btn-row modal-foot"><button class="btn primary" data-act="closeModal">' + (back ? "Back" : "Close") + "</button></div>";
  }
  function closeGuide() {
    var b = back;
    back = null;
    if (!b) { AV.closeModal(); return; }
    AV.openModal(b.fn, b.onClose);
    scrollBox(b.y);
  }
  function scrollBox(y) {
    var box = document.querySelector("#modal .modal-box");
    if (box) box.scrollTop = y;
  }
  function inModal(el) { return !!(el && el.closest("#modal")); }
  function show(key) {
    if (key && key.indexOf("ana:") === 0) { st.tab = "anatomy"; st.ana = key.slice(4); }
    else if (typeById(key)) { st.tab = "types"; st.type = key; }
    else if (anaById(key)) { st.tab = "anatomy"; st.ana = key; }
  }
  // After a change of tab: start at the top, or at the card type that was asked for.
  function settle(root) {
    var t = st.tab === "types" && st.type && root.querySelector('.cg-type[data-t="' + st.type + '"]');
    if (t) t.scrollIntoView({ block: "center" });
    else if (root.id === "modal") scrollBox(0);
  }

  AV.actions.cards = function (el) {
    var key = el.dataset.k;
    // on the full page, links move within the page
    if (!inModal(el) && el.closest(".cg")) { show(key); AV.render(true); settle(document.getElementById("main")); return; }
    if (AV._modalFn !== guideModal) {
      var box = document.querySelector("#modal .modal-box");
      back = AV._modalFn ? { fn: AV._modalFn, onClose: AV._modalOnClose, y: box ? box.scrollTop : 0 } : null;
    }
    if (key) show(key); else st.type = null;
    AV.openModal(guideModal, closeGuide);
    settle(document.getElementById("modal"));
  };
  function redraw(el) {
    if (inModal(el)) { AV.drawModal(); scrollBox(0); } else AV.render(true);
  }
  AV.actions.cardsTab = function (el) { st.tab = el.dataset.t; st.type = null; redraw(el); };
  AV.actions.cardAna = function (el) { st.ana = el.dataset.k; redraw(el); };
})();
