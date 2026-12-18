// Recorded narration of the story text (clips in assets/audio, made by tools/tts/make_narration.py).
// AV.narrBar(paragraphs) gives a Listen / Stop button for a text that has a clip, plus the
// "Read aloud" switch: when it is on, each new story text starts playing by itself.
// Playback stops when its text leaves the screen.
window.AV = window.AV || {};

(function () {
  var have = {};
  (AV.NARRATION || []).forEach(function (k) { have[k] = true; });
  var AUTO_KEY = "av-narr-auto";
  var audio = null;     // one shared player (iOS lets it play again once a tap has started it)
  var playing = null;   // key of the clip playing
  var queue = [];       // keys still to play in this run
  var lastAutoSig = null;

  // FNV-1a over the characters, as in make_narration.py
  AV.narrKey = function (paras) {
    var s = [].concat(paras).filter(function (p) { return p && p.trim(); }).join("\n");
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return ("0000000" + h.toString(16)).slice(-8);
  };

  AV.narrAuto = function () { try { return localStorage.getItem(AUTO_KEY) === "1"; } catch (e) { return false; } };

  function btnHtml(k) {
    var on = playing === k;
    return '<button class="narr-btn' + (on ? " on" : "") + '" data-act="narrToggle" data-k="' + k + '" aria-label="' +
      (on ? "Stop the narration" : "Listen to the narration") + '">' + (on ? "&#9632; Stop" : "&#9654; Listen") + "</button>";
  }

  // The narration controls for a text, or "" when it has no clip.
  AV.narrBar = function (paras) {
    var k = AV.narrKey(paras);
    if (!have[k]) return "";
    var auto = AV.narrAuto();
    return '<div class="narr-bar">' + btnHtml(k) +
      '<button class="narr-auto' + (auto ? " on" : "") + '" data-act="narrAutoToggle" aria-pressed="' + auto + '">Read aloud: ' +
      (auto ? "on" : "off") + "</button></div>";
  };

  function player() {
    if (!audio) {
      audio = new Audio();
      audio.preload = "auto";
      audio.addEventListener("ended", function () { playNext(); });
      audio.addEventListener("error", function () { if (playing) { AV.toast && AV.toast("Could not play the narration"); stop(); } });
    }
    return audio;
  }

  function play(keys) {
    queue = keys.slice();
    playNext();
  }
  function playNext() {
    var k = queue.shift();
    if (!k) { stop(); return; }
    var a = player();
    playing = k;
    a.src = "assets/audio/" + k + ".mp3";
    var p = a.play();
    if (p && p.catch) p.catch(function () { if (playing === k) stop(); }); // blocked until a tap (autoplay rules)
    sync();
  }
  function stop() {
    queue = [];
    playing = null;
    if (audio) { audio.pause(); audio.removeAttribute("src"); audio.load(); }
    sync();
  }
  AV.narrStop = stop;

  // Update the buttons in place (no re-render).
  function sync() {
    document.querySelectorAll(".narr-btn").forEach(function (b) {
      var k = b.getAttribute("data-k");
      b.outerHTML = btnHtml(k);
    });
  }

  function visibleKeys() {
    var modal = document.getElementById("modal");
    var scope = modal && !modal.hidden && modal.querySelector(".narr-btn") ? modal : document.getElementById("main");
    var seen = {}, out = [];
    scope.querySelectorAll(".narr-btn").forEach(function (b) {
      var k = b.getAttribute("data-k");
      if (!seen[k]) { seen[k] = true; out.push(k); }
    });
    return out;
  }

  // After every draw: stop a clip whose text is gone; with Read aloud on, start new texts.
  function afterDraw() {
    var keys = visibleKeys();
    var allBtns = Array.prototype.map.call(document.querySelectorAll(".narr-btn"), function (b) { return b.getAttribute("data-k"); });
    if (playing && allBtns.indexOf(playing) < 0) stop();
    var sig = keys.join(",");
    if (sig !== lastAutoSig) {
      lastAutoSig = sig;
      if (keys.length && AV.narrAuto() && !playing) play(keys);
    }
  }

  var render = AV.render, drawModal = AV.drawModal;
  AV.render = function () { var r = render.apply(this, arguments); afterDraw(); return r; };
  AV.drawModal = function () { var r = drawModal.apply(this, arguments); afterDraw(); return r; };

  AV.actions.narrToggle = function (el) {
    var k = el.getAttribute("data-k");
    if (playing === k) { stop(); return; }
    var keys = visibleKeys();
    var i = keys.indexOf(k);
    play(i >= 0 ? keys.slice(i) : [k]); // carry on with the texts below it (other heroes' results)
  };
  AV.actions.narrAutoToggle = function () {
    var on = !AV.narrAuto();
    try { localStorage.setItem(AUTO_KEY, on ? "1" : "0"); } catch (e) { /* private mode */ }
    document.querySelectorAll(".narr-auto").forEach(function (b) {
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
      b.textContent = "Read aloud: " + (on ? "on" : "off");
    });
    if (on && !playing) { var keys = visibleKeys(); if (keys.length) play(keys); }
    if (!on) stop();
  };
})();
