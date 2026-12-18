// App shell: hash router, bottom navigation and event dispatch.
// Views register themselves in AV.views (render functions returning HTML)
// and their buttons in AV.actions (called with the clicked element).
window.AV = window.AV || {};
AV.views = AV.views || {};
AV.actions = AV.actions || {};

(function () {
  var NAV = [
    { route: "home", label: "Home", ico: "&#9878;" },
    { route: "play", label: "Adventure", ico: "&#128220;" },
    { route: "heroes", label: "Heroes", ico: "&#128737;" },
    { route: "rules", label: "Rules", ico: "&#10067;" },
    { route: "manual", label: "Manuals", ico: "&#128214;" },
  ];

  AV.route = function () {
    var h = (location.hash || "#home").slice(1).split("/");
    return { name: h[0] || "home", args: h.slice(1) };
  };

  AV.go = function (hash) {
    if (location.hash === "#" + hash) AV.render();
    else location.hash = hash;
  };

  AV.render = function (keepScroll) {
    var r = AV.route();
    var view = AV.views[r.name] || AV.views.home;
    var main = document.getElementById("main");
    var y = window.scrollY;
    main.innerHTML = view(r.args);
    main.className = "view-" + r.name;
    renderNav(r.name);
    if (keepScroll) window.scrollTo(0, y);
    if (AV.afterRender) { var f = AV.afterRender; AV.afterRender = null; f(); }
    AV.drawModal();
  };

  function renderNav(active) {
    var nav = document.getElementById("nav");
    var navActive = active === "setup" ? "home" : active;
    nav.innerHTML = NAV.map(function (n) {
      return '<a href="#' + n.route + '" class="' + (navActive === n.route ? "on" : "") + '">' +
        '<span class="ico" aria-hidden="true">' + n.ico + "</span><span>" + n.label + "</span></a>";
    }).join("");
  }

  // Re-render in place after an action, keeping the scroll position.
  AV.refresh = function () { AV.save(); AV.render(true); };

  function dispatch(ev, attr) {
    var el = ev.target.closest("[" + attr + "]");
    if (!el) return;
    var name = el.getAttribute(attr);
    var fn = AV.actions[name];
    if (!fn) { console.warn("no action", name); return; }
    if (attr === "data-act" && el.tagName === "A") ev.preventDefault();
    fn(el, ev);
  }

  document.addEventListener("click", function (ev) { dispatch(ev, "data-act"); });
  document.addEventListener("change", function (ev) { dispatch(ev, "data-change"); });
  document.addEventListener("input", function (ev) { dispatch(ev, "data-input"); });
  window.addEventListener("hashchange", function () { AV.render(); window.scrollTo(0, 0); });

  AV.actions.undo = function () {
    if (AV.undo()) { AV.toast("Undone"); AV.render(true); }
  };

  document.addEventListener("DOMContentLoaded", function () {
    AV.load();
    AV.render();
  });
})();
