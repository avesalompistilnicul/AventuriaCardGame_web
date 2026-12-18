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
    return "<h2>Manuals</h2>" + tabs +
      '<input class="search" type="search" placeholder="Search both rulebooks (3+ letters)" value="' + esc(AV._manualQuery || "") + '" data-change="manualQuery">' +
      results + nav +
      '<div class="page-wrap"><img class="page-img" style="width:' + zoom + '%" src="' + src + '" alt="' + esc(b.title) + " page " + page + '"></div>' + nav +
      '<p class="small center"><a href="' + encodeURI(b.pdf) + '" target="_blank" rel="noopener">Open the original PDF</a></p>';
  };

  AV.actions.manualPage = function (el) { AV.go("manual/" + el.dataset.book + "/" + el.value); };
  AV.actions.manualQuery = function (el) { AV._manualQuery = el.value; AV.render(true); };
  AV.actions.zoom = function (el) {
    AV._zoom = Math.max(100, Math.min(300, (AV._zoom || 100) + Number(el.dataset.d)));
    AV.render(true);
  };
})();
