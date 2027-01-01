// Small UI helpers shared by all views.
window.AV = window.AV || {};
AV.actions = AV.actions || {};

(function () {
  AV.esc = function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  };

  // Link to a rulebook page in the built-in manual viewer.
  AV.pageLink = function (book, page, label) {
    var b = AV.BOOKS[book];
    return '<a class="rl" href="#manual/' + book + "/" + page + '" title="' + AV.esc(b.title) + ", page " + page + '">' +
      '<span class="rl-ico" aria-hidden="true">&#128214;</span>' + AV.esc(label || b.short + " p." + page) + "</a>";
  };

  // Link to a rule from the rule index (shows the rule's page).
  AV.ruleLink = function (id, label) {
    var r = AV.ruleById(id);
    if (!r) return "";
    return AV.pageLink(r.book, r.page, label || (AV.BOOKS[r.book].short + " p." + r.page));
  };

  // A rule shown inline: title + summary + page link.
  AV.ruleTip = function (id) {
    var r = AV.ruleById(id);
    if (!r) return "";
    return '<div class="tip"><b>' + AV.esc(r.title) + ".</b> " + AV.cardText(r.text) + " " + AV.ruleLink(id) + "</div>";
  };

  AV.heroChip = function (id) {
    var h = AV.store.roster[id];
    var art = h && h.art ? '<img src="' + h.art + '" alt="">' : '<span class="chip-ini">' + AV.esc((h ? h.name : "?").slice(0, 1)) + "</span>";
    return '<span class="hero-chip">' + art + AV.esc(h ? h.name : id) + "</span>";
  };

  AV.roll = function (sides) {
    var a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return (a[0] % sides) + 1;
  };

  AV.toast = function (msg) {
    var t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(AV._toastTimer);
    AV._toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  };

  // Fill {heroes}, {heroes3}, {tokens}, {tokenList}, {playTokens} placeholders in combat setup lines.
  var PLAY_TOKENS = { easy: 7, normal: 7, difficult: 8, legendary: 10 };
  AV.fillText = function (s, g) {
    var n = g.heroIds.length;
    return s.replace(/\{playTokens\}/g, n * (PLAY_TOKENS[g.difficulty] || 7) + " (" + (PLAY_TOKENS[g.difficulty] || 7) + " per hero)")
      .replace(/\{heroes\}/g, n)
      .replace(/\{heroes3\}/g, n * 3)
      .replace(/\{tokens\}/g, AV.totalTokens(g))
      .replace(/\{tokenList\}/g, g.heroIds.map(function (id) {
        return AV.heroName(id) + " +" + g.heroes[id].tokens;
      }).join(", "));
  };

  // ------------------------------------------------------------------ pop-ups
  // AV.openModal(fn): fn returns the pop-up HTML; it is drawn again on every render so it
  // always shows the current state. Tapping the backdrop or a [data-act=closeModal] closes it.
  AV.openModal = function (fn, onDismiss) {
    AV._modalFn = fn;
    AV._modalOnClose = onDismiss || null;
    AV.drawModal();
  };
  AV.closeModal = function () {
    AV._modalFn = null;
    AV._modalOnClose = null;
    AV.drawModal();
  };
  // Closed by the person (backdrop, Escape, a Close button): run the pop-up's own close action if it has one.
  AV.dismissModal = function () {
    var f = AV._modalOnClose;
    if (f) f(); else AV.closeModal();
  };
  AV.drawModal = function () {
    var m = document.getElementById("modal");
    if (!m) return;
    if (!AV._modalFn) { m.hidden = true; m.innerHTML = ""; document.body.classList.remove("modal-open"); return; }
    var html = AV._modalFn();
    if (html == null) { AV._modalFn = null; AV._modalOnClose = null; m.hidden = true; m.innerHTML = ""; document.body.classList.remove("modal-open"); return; }
    var box = m.querySelector(".modal-box");
    var y = box ? box.scrollTop : 0;
    m.innerHTML = '<div class="modal-box" role="dialog" aria-modal="true">' + html + "</div>";
    m.hidden = false;
    document.body.classList.add("modal-open");
    if (box) m.querySelector(".modal-box").scrollTop = y;
  };
  AV.actions.closeModal = function () { AV.dismissModal(); };
  document.addEventListener("click", function (ev) {
    if (ev.target && ev.target.id === "modal") AV.dismissModal();
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && AV._modalFn) AV.dismissModal();
  });

  // A how-to pop-up from AV.HOWTO, or any {title, what, how, rules} object.
  AV.howtoHtml = function (h, extra) {
    return '<div class="modal-head"><h3>' + AV.esc(h.title) + '</h3><button class="btn small" data-act="closeModal" aria-label="Close">&times;</button></div>' +
      (h.what ? "<p>" + AV.cardText(h.what) + "</p>" : "") +
      (extra || "") +
      (h.how && h.how.length ? '<h4>How to do it</h4><ol class="howto">' + h.how.map(function (x) { return "<li>" + AV.cardText(x) + "</li>"; }).join("") + "</ol>" : "") +
      (h.cards ? '<p class="modal-links"><b>Cards guide:</b> ' + h.cards.map(function (k) { return AV.cardLink(k); }).join(" ") + "</p>" : "") +
      (h.rules && h.rules.length ? '<p class="modal-links">' + h.rules.map(function (id) {
        var r = AV.ruleById(id);
        return r ? AV.ruleLink(id, r.title + " (" + AV.BOOKS[r.book].short + " p." + r.page + ")") : "";
      }).join(" ") + "</p>" : "") +
      '<div class="btn-row modal-foot"><button class="btn primary" data-act="closeModal">Close</button></div>';
  };
  AV.actions.howto = function (el) {
    var h = AV.HOWTO[el.dataset.k];
    if (h) AV.openModal(function () { return AV.howtoHtml(h); });
  };
  // Links inside a pop-up (rulebook pages) close it before navigating.
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("#modal a[href^='#']");
    if (a) AV.closeModal();
  }, true);

  // ------------------------------------------------------------------ text size
  // A factor for every font size in css/app.css (--ts). Kept on this device, apart from the saved game.
  var TS_KEY = "aventuria-text-size";
  var TS = [0.9, 1, 1.15, 1.3, 1.5, 1.75];
  function textSize() {
    var v = null;
    try { v = Number(localStorage.getItem(TS_KEY)); } catch (e) { /* private mode */ }
    return TS.indexOf(AV._ts || v) >= 0 ? AV._ts || v : 1;
  }
  function applyTextSize() { document.documentElement.style.setProperty("--ts", textSize()); }
  applyTextSize();
  function textSizeHtml() {
    var cur = textSize(), i = TS.indexOf(cur);
    return '<div class="modal-head"><h3>Text size</h3><button class="btn small" data-act="closeModal" aria-label="Close">&times;</button></div>' +
      '<div class="ts-row"><button class="btn" data-act="setTextSize" data-v="' + TS[Math.max(0, i - 1)] + '"' + (i === 0 ? " disabled" : "") + ' aria-label="Smaller text">A&minus;</button>' +
      '<b aria-live="polite">' + Math.round(cur * 100) + '%</b>' +
      '<button class="btn" data-act="setTextSize" data-v="' + TS[Math.min(TS.length - 1, i + 1)] + '"' + (i === TS.length - 1 ? " disabled" : "") + ' aria-label="Larger text">A+</button></div>' +
      "<p>This is how the story and the rules will look.</p>" +
      '<p class="small muted">Saved on this device. Rulebook pages are pictures: use + and &minus; there to zoom.</p>' +
      '<div class="btn-row modal-foot"><button class="btn ghost" data-act="setTextSize" data-v="1">Reset</button><button class="btn primary" data-act="closeModal">Done</button></div>';
  }
  AV.actions.textSize = function () { AV.openModal(textSizeHtml); };
  AV.actions.setTextSize = function (el) {
    AV._ts = Number(el.dataset.v);
    try { localStorage.setItem(TS_KEY, AV._ts); } catch (e) { /* lasts until the page is closed */ }
    applyTextSize();
    AV.drawModal();
  };

  // How to pick a random hero with a physical die.
  AV.randomHeroDice = function (ids) {
    var n = ids.length;
    if (n <= 1) return ids.length ? AV.esc(AV.heroName(ids[0])) + " is the only one." : "";
    var die, per;
    if (6 % n === 0) { die = 6; per = 6 / n; }
    else if (20 % n === 0) { die = 20; per = 20 / n; }
    else { die = 6; per = 1; }
    var parts = ids.map(function (id, i) {
      var a = i * per + 1, b = (i + 1) * per;
      return "<b>" + (a === b ? a : a + "\u2013" + b) + "</b> " + AV.esc(AV.heroName(id));
    });
    var rest = n * per < die ? ", reroll " + (n * per + 1 === die ? die : (n * per + 1) + "\u2013" + die) : "";
    return "Roll a D" + die + ": " + parts.join(", ") + rest + ".";
  };
})();