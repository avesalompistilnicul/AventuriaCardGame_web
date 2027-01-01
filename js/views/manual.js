// Manuals tab: page-by-page viewer of both rulebooks (rendered page images, so it works the same
// on iPhone, iPad and laptop) with full-text search. Route: #manual/<book>/<page>
(function () {
  var esc = AV.esc;

  AV.views.manual = function (args) {
    var book = AV.BOOKS[args[0]] ? args[0] : (AV._manualBook || "adv");
    var b = AV.BOOKS[book];
    var page = Math.max(1, Math.min(b.pages, Number(args[1]) || AV._manualPage && AV._manualPage[book] || 1));
    AV._manualBook = book;
    AV._manualPage = AV._manualPage || {};
    AV._manualPage[book] = page;
    var zoom = AV._zoom || 100;

    var tabs = '<div class="seg">' + Object.keys(AV.BOOKS).map(function (k) {
      return '<a class="' + (k === book ? "on" : "") + '" href="#manual/' + k + "/" + ((AV._manualPage[k]) || 1) + '">' + esc(AV.BOOKS[k].title) + "</a>";
    }).join("") + "</div>";

    var opts = "";
    for (var i = 1; i <= b.pages; i++) opts += '<option value="' + i + '"' + (i === page ? " selected" : "") + ">Page " + i + "</option>";

    var nav = '<div class="mnav"><a class="btn small' + (page <= 1 ? " disabled" : "") + '" href="#manual/' + book + "/" + Math.max(1, page - 1) + '">&larr;</a>' +
      '<select data-change="manualPage" data-book="' + book + '">' + opts + "</select>" +
      '<a class="btn small' + (page >= b.pages ? " disabled" : "") + '" href="#manual/' + book + "/" + Math.min(b.pages, page + 1) + '">&rarr;</a>' +
      '<span class="zoom"><button class="btn tiny" data-act="zoom" data-d="-50">&minus;</button>' + zoom + '%<button class="btn tiny" data-act="zoom" data-d="50">+</button></span></div>';

    var results = "";
    var q = (AV._manualQuery || "").trim();
    if (q.length >= 3 && window.MANUAL_TEXT) {
      var hits = [];
      Object.keys(AV.BOOKS).forEach(function (k) {
        var pages = window.MANUAL_TEXT[AV.BOOKS[k].dir] || [];
        pages.forEach(function (t, i) {
          var at = t.toLowerCase().indexOf(q.toLowerCase());
          if (at >= 0) hits.push({ book: k, page: i + 1, snip: t.slice(Math.max(0, at - 60), at + q.length + 80), at: at });
        });
      });
      results = '<div class="hits">' + (hits.length ? hits.map(function (h) {
        var s = esc(h.snip).replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig"), function (m) { return "<mark>" + m + "</mark>"; });
        return '<a class="hit" href="#manual/' + h.book + "/" + h.page + '"><b>' + esc(AV.BOOKS[h.book].short) + " p." + h.page + "</b> &hellip;" + s + "&hellip;</a>";
      }).join("") : '<p class="muted small">No matches.</p>') + "</div>";
    }

    var src = "assets/manual/" + b.dir + "/p" + (page < 10 ? "0" : "") + page + ".jpg";
    var alt = esc(b.title) + " page " + page;

    // Full-screen reader: the page fills the whole screen, with a slim bar to turn pages and a big Close button.
    if (AV._mfull) {
      AV.afterRender = function () { document.body.classList.add("reading"); };
      var prev = '<a class="btn small' + (page <= 1 ? " disabled" : "") + '" href="#manual/' + book + "/" + Math.max(1, page - 1) + '" aria-label="Previous page">&larr;</a>';
      var next = '<a class="btn small' + (page >= b.pages ? " disabled" : "") + '" href="#manual/' + book + "/" + Math.min(b.pages, page + 1) + '" aria-label="Next page">&rarr;</a>';
      return '<div class="reader" role="dialog" aria-label="' + esc(b.title) + ' full screen">' +
        '<div class="reader-bar">' +
          '<button class="btn small reader-close" data-act="manualFull" data-on="0" aria-label="Exit full screen">&#10005; Close</button>' +
          prev + '<select data-change="manualPage" data-book="' + book + '">' + opts + "</select>" + next +
          '<button class="btn small" data-act="cards">Cards</button>' +
          '<span class="zoom"><button class="btn tiny" data-act="zoom" data-d="-50" aria-label="Zoom out">&minus;</button>' +
          '<button class="btn tiny" data-act="zoom" data-d="50" aria-label="Zoom in">+</button></span>' +
        "</div>" +
        '<div class="reader-page' + (zoom <= 100 ? " fit" : "") + '"><img class="page-img"' + (zoom > 100 ? ' style="width:' + zoom + '%"' : "") + ' src="' + src + '" alt="' + alt + '"></div>' +
      "</div>";
    }
    AV.afterRender = function () { document.body.classList.remove("reading"); };

    return "<h2>Manuals</h2>" + tabs +
      '<input class="search" type="search" placeholder="Search both rulebooks (3+ letters)" value="' + esc(AV._manualQuery || "") + '" data-change="manualQuery">' +
      results +
      '<button class="btn primary full-btn" data-act="manualFull" data-on="1">&#x26F6; Read full screen</button>' +
      nav +
      '<div class="page-wrap"><img class="page-img" style="width:' + zoom + '%" src="' + src + '" alt="' + alt + '" data-act="manualFull" data-on="1" title="Tap to read full screen"></div>' + nav +
      '<p class="small center"><a href="' + encodeURI(b.pdf) + '" target="_blank" rel="noopener">Open the original PDF</a></p>';
  };

  AV.actions.manualPage = function (el) { AV.go("manual/" + el.dataset.book + "/" + el.value); };
  AV.actions.manualQuery = function (el) { AV._manualQuery = el.value; AV.render(true); };
  AV.actions.zoom = function (el) {
    AV._zoom = Math.max(100, Math.min(300, (AV._zoom || 100) + Number(el.dataset.d)));
    AV.render(true);
  };

  // Enter or leave the full-screen reader. Where the browser allows it (iPad, Android, laptop)
  // we also ask for real full screen so the browser bars disappear; on iPhone the reader still
  // covers the whole page.
  function setFull(on) {
    AV._mfull = on;
    var d = document, el = d.documentElement;
    try {
      if (on && !(d.fullscreenElement || d.webkitFullscreenElement)) {
        var req = el.requestFullscreen || el.webkitRequestFullscreen;
        if (req) { var p = req.call(el); if (p && p.catch) p.catch(function () {}); }
      } else if (!on && (d.fullscreenElement || d.webkitFullscreenElement)) {
        var ex = d.exitFullscreen || d.webkitExitFullscreen;
        if (ex) { var q = ex.call(d); if (q && q.catch) q.catch(function () {}); }
      }
    } catch (e) {}
    if (!on) document.body.classList.remove("reading");
    AV.render();
    window.scrollTo(0, 0);
  }
  AV.actions.manualFull = function (el) { setFull(el.dataset.on === "1"); };

  // Leaving real full screen with the browser's own control (Esc, swipe) also closes the reader.
  function onFsChange() {
    if (AV._mfull && !(document.fullscreenElement || document.webkitFullscreenElement)) setFull(false);
  }
  document.addEventListener("fullscreenchange", onFsChange);
  document.addEventListener("webkitfullscreenchange", onFsChange);

  // Keyboard: Esc closes, arrow keys turn pages.
  document.addEventListener("keydown", function (ev) {
    if (!AV._mfull || AV.route().name !== "manual") return;
    if (ev.key === "Escape") { setFull(false); return; }
    if (ev.target && ev.target.tagName === "SELECT") return;
    if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") turn(ev.key === "ArrowRight" ? 1 : -1);
  });

  function turn(d) {
    var book = AV._manualBook || "adv", b = AV.BOOKS[book];
    var page = (AV._manualPage && AV._manualPage[book]) || 1, to = Math.max(1, Math.min(b.pages, page + d));
    if (to !== page) AV.go("manual/" + book + "/" + to);
  }

  // Swipe left or right on the page to turn it (only when not zoomed in, so panning still works).
  var sx = null, sy = 0;
  document.addEventListener("touchstart", function (ev) {
    sx = null;
    if (!AV._mfull || (AV._zoom || 100) > 100 || ev.touches.length !== 1 || !ev.target.closest(".reader-page")) return;
    sx = ev.touches[0].clientX; sy = ev.touches[0].clientY;
  }, { passive: true });
  document.addEventListener("touchend", function (ev) {
    if (sx === null) return;
    var t = ev.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) turn(dx < 0 ? 1 : -1);
  }, { passive: true });

  // Going to another tab (e.g. browser Back) closes the reader.
  window.addEventListener("hashchange", function () {
    if (AV._mfull && AV.route().name !== "manual") setFull(false);
  });
})();
