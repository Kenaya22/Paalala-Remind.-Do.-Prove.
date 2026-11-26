/* ==========================================================================
   PAALALA — startup: launch screens, routes, events, alarms, install, offline
   ========================================================================== */
(function () {
  "use strict";
  var P = window.P, $ = P.$, $$ = P.$$, R = P.router;

  /* ---------- routes ---------- */
  // from a notification's "Snooze 10 min" button
  R.on("snooze", function (r) {
    if (r.param) { P.alarm.snooze(r.param, 10); P.toast("Snoozed 10 minutes", "", "clock"); }
    R.go("today", true);
  });
  ["welcome", "today", "add", "edit", "task", "calendar", "checkin", "settings", "about", "progress", "report", "help"].forEach(function (n) {
    R.on(n, function (r) {
      if (n !== "welcome" && n !== "about" && !P.settings.get().onboarded) return R.go("welcome", true);
      P.views[n](r);
    });
  });
  window.addEventListener("hashchange", function () { R.resolve(); });

  /* ---------- one listener for every button, input and form ---------- */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action]");
    if (!el || el.disabled) return;
    var fn = P.actions[el.dataset.action];
    if (el.dataset.action === "install") { e.preventDefault(); install(); return; }
    if (fn) { e.preventDefault(); fn(el, e); }
  });
  ["input", "change"].forEach(function (type) {
    document.addEventListener(type, function (e) {
      var el = e.target.closest("[data-input]");
      if (!el) return;
      var isText = (el.tagName === "INPUT" && /^(text|search|email|number)$/.test(el.type)) || el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && !el.getAttribute("type"));
      if ((type === "input") !== isText) return;
      var fn = P.inputs[el.dataset.input];
      if (fn) fn(el, e);
    });
  });
  document.addEventListener("submit", function (e) {
    var f = e.target.closest("[data-submit]");
    if (!f) return;
    e.preventDefault();
    var fn = P.submits[f.dataset.submit];
    if (fn) fn(f, e);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && P.sheet.isOpen()) P.sheet.close(); });
  // browsers only allow sound + vibration after the first tap
  var unlocked = false;
  document.addEventListener("pointerdown", function () { if (!unlocked) { unlocked = true; P.alarm.unlock(); } }, { passive: true });

  /* ---------- launch screens: loading → K & A Studios → app (every launch, tap to skip) ---------- */
  (function () {
    var el = $("#splash");
    if (!el) return;
    var stage = 0, fast = P.reduceMotion;
    var go = function (n) {
      if (n <= stage) return;
      stage = n;
      if (n === 1) el.classList.add("is-studio");
      if (n === 2) { el.classList.add("is-out"); setTimeout(function () { el.remove(); }, 550); }
    };
    setTimeout(function () { go(1); }, fast ? 500 : 1400);
    setTimeout(function () { go(2); }, fast ? 1500 : 3400);
    el.addEventListener("click", function () { go(stage + 1); });
  })();

  /* ---------- install (PWA) ---------- */
  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; });
  window.addEventListener("appinstalled", function () { P.toast("Paalala installed!", "Open it from your home screen.", "check"); });
  function install() {
    if (deferred) { deferred.prompt(); deferred.userChoice.then(function () { deferred = null; }); return; }
    P.toast("Install from the browser menu", /iphone|ipad/i.test(navigator.userAgent) ? "Safari: Share → Add to Home Screen" : "Chrome: menu ⋮ → Install app", "download");
  }

  window.addEventListener("offline", function () { P.toast("You're offline", "Reminders still work. Photo checks need internet the first time.", "alert", "warn"); });

  /* ---------- boot ---------- */
  P.applyTheme();
  P.applyLang();
  if (!location.hash) history.replaceState(null, "", "#/" + (P.settings.get().onboarded ? "today" : "welcome"));
  R.resolve();
  P.alarm.start();
  // refresh Today when the day changes
  var day = P.today();
  setInterval(function () { if (P.today() !== day) { day = P.today(); if (R.parse().name === "today") R.resolve(); } }, 60000);

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () {
      var had = !!navigator.serviceWorker.controller, reloaded = false;
      navigator.serviceWorker.addEventListener("controllerchange", function () { if (had && !reloaded) { reloaded = true; location.reload(); } });
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (reg) { reg.update().catch(function () {}); }).catch(function () {});
    });
  }
})();
