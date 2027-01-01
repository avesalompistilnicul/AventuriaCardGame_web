// Rules tab: the "easily forgotten rules" menu, a searchable index of all rules and a glossary,
// each linking to its rulebook page. The small "!" button in the top bar opens the forgotten
// rules and the glossary as a pop-up from any screen.
(function () {
  var esc = AV.esc;

  function ruleCard(r) {
    return '<div class="rule"><div class="rule-h"><b>' + esc(r.title) + "</b>" + AV.ruleLink(r.id) + "</div>" +
      '<div class="small">' + AV.cardText(r.text) + "</div></div>";
  }
  AV.ruleCard = ruleCard;

  function forgottenList() {
    return AV.RULES.filter(function (r) { return r.forgotten; }).map(ruleCard).join("");
  }

  // Glossary entries; the filter box hides non-matching entries in place (no re-render, keeps focus).
  function glossaryList() {
    return '<input class="search" type="search" placeholder="Find a term" data-input="glossaryFilter" autocomplete="off">' +
      '<div class="gloss">' + AV.GLOSSARY.map(function (g) {
        var rel = g.rule && AV.ruleById(g.rule);
        return '<div class="rule gl" data-q="' + esc((g.term + " " + g.text).toLowerCase()) + '">' +
          '<div class="rule-h"><b>' + esc(g.term) + "</b>" + AV.pageLink(g.book, g.page) + "</div>" +
          '<div class="small">' + AV.cardText(g.text) +
          (rel ? ' <span class="muted">See also: ' + AV.ruleLink(g.rule, rel.title) + "</span>" : "") +
          "</div></div>";
      }).join("") + '<p class="muted gl-none" hidden>No term matches. Try the full-text search in the Manuals tab.</p></div>';
  }
  AV.actions.glossaryFilter = function (el) {
    var q = el.value.trim().toLowerCase();
    var box = el.parentNode.querySelector(".gloss");
    var shown = 0;
    box.querySelectorAll(".gl").forEach(function (n) {
      var hit = !q || n.dataset.q.indexOf(q) >= 0;
      n.hidden = !hit;
      if (hit) shown++;
    });
    box.querySelector(".gl-none").hidden = shown > 0;
  };

  AV.views.rules = function (args) {
    var tab = args[0] || "forgotten";
    var q = (AV._ruleQuery || "").toLowerCase();
    var tabs = '<div class="seg"><button class="' + (tab === "forgotten" ? "on" : "") + '" data-act="rulesTab" data-t="forgotten">Easily forgotten</button>' +
      '<button class="' + (tab === "all" ? "on" : "") + '" data-act="rulesTab" data-t="all">All rules</button>' +
      '<button class="' + (tab === "glossary" ? "on" : "") + '" data-act="rulesTab" data-t="glossary">Glossary</button>' +
      '<button class="' + (tab === "cards" ? "on" : "") + '" data-act="rulesTab" data-t="cards">Cards</button></div>';
    if (tab === "cards") return "<h2>Rules</h2>" + tabs + AV.cardsGuideHtml();
    var list;
    if (tab === "forgotten") {
      list = forgottenList();
    } else if (tab === "glossary") {
      list = glossaryList();
    } else {
      list = AV.RULE_GROUPS.map(function (grp) {
        var rs = AV.RULES.filter(function (r) {
          return r.group === grp && (!q || (r.title + " " + r.text).toLowerCase().indexOf(q) >= 0);
        });
        if (!rs.length) return "";
        return "<h3>" + esc(grp) + "</h3>" + rs.map(ruleCard).join("");
      }).join("") || '<p class="muted">No rule matches. Try the full-text search in the Manuals tab.</p>';
    }
    return "<h2>Rules</h2>" + tabs +
      (tab === "all" ? '<input class="search" type="search" placeholder="Filter rules" value="' + esc(AV._ruleQuery || "") + '" data-change="ruleQuery">' : "") +
      '<div class="rules">' + list + "</div>" +
      '<p class="small muted">Page links open the rulebook page. &ldquo;Adv&rdquo; is the Adventure Rules v1.3 (current); ' +
      "&ldquo;Rulebook&rdquo; is the core box Rulebook with the Duel Rules.</p>";
  };

  AV.actions.rulesTab = function (el) { AV.go("rules/" + el.dataset.t); };
  AV.actions.ruleQuery = function (el) { AV._ruleQuery = el.value; AV.render(true); };

  // ---- quick pop-up from the top bar, reachable from every screen
  function quickHtml() {
    var t = AV._quickTab || "forgotten";
    return '<div class="modal-head"><h3>' + (t === "glossary" ? "Glossary" : "Easily forgotten rules") + "</h3>" +
      '<button class="btn small" data-act="closeModal" aria-label="Close">&times;</button></div>' +
      '<div class="seg"><button class="' + (t === "forgotten" ? "on" : "") + '" data-act="quickTab" data-t="forgotten">Easily forgotten</button>' +
      '<button class="' + (t === "glossary" ? "on" : "") + '" data-act="quickTab" data-t="glossary">Glossary</button></div>' +
      '<div class="rules">' + (t === "glossary" ? glossaryList() : forgottenList()) + "</div>" +
      '<div class="btn-row modal-foot"><a class="btn small ghost" href="#rules/all">All rules</a>' +
      '<button class="btn primary" data-act="closeModal">Close</button></div>';
  }
  AV.actions.quickRules = function () { AV.openModal(quickHtml); };
  AV.actions.quickTab = function (el) {
    AV._quickTab = el.dataset.t;
    AV.drawModal();
    var box = document.querySelector("#modal .modal-box");
    if (box) box.scrollTop = 0;
  };
})();
