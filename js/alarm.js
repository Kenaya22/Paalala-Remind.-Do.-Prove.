/* ==========================================================================
   PAALALA — alarms & reminders
   - rings (generated sound, no files needed) + vibrates at the task time
   - quiet hours (school/work): buzz + silent pop-up only, no sound
   - asks again "Did you finish?" until there's proof
   - strict mode: keeps ringing until you send proof
   - night check-in at bedtime, event reminders (7 days / 1 day / same day)
   Works while Paalala is open or in the background. A web app can't ring
   once the browser has fully closed it — the night check-in and "missed"
   list catch up on anything that was missed.
   ========================================================================== */
(function () {
  "use strict";
  var P = window.P, S = P.store;

  /* ---------- sound (Web Audio) ---------- */
  var ctx = null, loop = null;
  function audio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") ctx.resume().catch(function () {});
    return ctx;
  }
  var SOUNDS = {
    chime: [[880, 0, 0.18], [1175, 0.2, 0.18], [1568, 0.4, 0.35]],
    bell: [[660, 0, 0.6], [990, 0, 0.6], [660, 0.7, 0.6], [990, 0.7, 0.6]],
    beep: [[1000, 0, 0.12], [1000, 0.2, 0.12], [1000, 0.4, 0.12], [1000, 0.6, 0.12]],
  };
  function playOnce(name, vol) {
    var a = audio();
    if (!a) return;
    var t0 = a.currentTime + 0.02;
    (SOUNDS[name] || SOUNDS.chime).forEach(function (n) {
      var o = a.createOscillator(), g = a.createGain();
      o.type = name === "beep" ? "square" : "sine";
      o.frequency.value = n[0];
      g.gain.setValueAtTime(0.0001, t0 + n[1]);
      g.gain.exponentialRampToValueAtTime(vol || 0.35, t0 + n[1] + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + n[1] + n[2]);
      o.connect(g); g.connect(a.destination);
      o.start(t0 + n[1]); o.stop(t0 + n[1] + n[2] + 0.05);
    });
  }
  function vibrate(pattern) { try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) {} }

  /* ---------- notifications ---------- */
  function notify(title, body, tag, opts) {
    opts = opts || {};
    if (!window.Notification || Notification.permission !== "granted") return;
    var o = { body: body, tag: tag, icon: "icons/paalala-192.png", badge: "icons/paalala-192.png", silent: !!opts.silent, renotify: true,
      vibrate: opts.vibrate || [200, 100, 200], data: { url: opts.url || "#/today", key: opts.key || null }, requireInteraction: !!opts.sticky };
    // buttons right on the notification (Android/desktop Chrome): Prove it · Snooze 10 min
    if (opts.key) o.actions = [{ action: "prove", title: "Prove it" }, { action: "snooze", title: "Snooze 10 min" }];
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then(function (r) { r.showNotification(title, o); }).catch(function () {});
    } else { try { new Notification(title, o); } catch (e) {} }
  }

  /* ---------- quiet hours (school / work) ---------- */
  function isQuiet(d) {
    var q = P.settings.get().quiet;
    if (!q.on) return false;
    d = d || new Date();
    if (q.days.indexOf(d.getDay()) < 0) return false;
    var m = d.getHours() * 60 + d.getMinutes(), a = P.hm(q.from), b = P.hm(q.to);
    return a <= b ? m >= a && m < b : m >= a || m < b;
  }

  /* ---------- what already rang (so nothing rings twice) ---------- */
  function fired(k) { return !!S.get("fired", {})[k]; }
  function mark(k) {
    var f = S.get("fired", {}), cut = Date.now() - 3 * 864e5;
    f[k] = Date.now();
    Object.keys(f).forEach(function (x) { if (f[x] < cut) delete f[x]; });
    S.set("fired", f);
  }
  function snoozed() { return S.get("snooze", {}); }

  /* ---------- ringing ---------- */
  var ringing = null;
  P.alarm = {
    isQuiet: isQuiet,
    // called on the first tap: browsers only allow sound/vibration after the user touched the page
    unlock: function () { var a = audio(); if (a) { var b = a.createBuffer(1, 1, 22050), s = a.createBufferSource(); s.buffer = b; s.connect(a.destination); s.start(0); } },
    ring: function (occ, kind) {
      var st = P.settings.get(), quiet = isQuiet(), important = occ.task.important;
      this.stop();
      var title = kind === "follow" ? "Tapos na? " + occ.task.title : occ.task.title;
      var body = kind === "follow" ? "Did you finish? Show your proof to check it off." : (occ.task.time ? P.time(occ.task.time) + " · " : "") + "Time to do this." + (quiet ? "" : " Tap to start.");
      // stays on the screen until you act on it (pinned), and comes back with every follow-up
      notify(title, body, "task-" + occ.key, { silent: quiet, sticky: true, key: occ.key, url: "#/task/" + encodeURIComponent(occ.key), vibrate: important ? [400, 150, 400, 150, 400] : [200, 100, 200] });
      if (quiet) {
        vibrate(important ? [400, 150, 400, 150, 400] : [200, 100, 200]);
      } else {
        playOnce(st.sound);
        vibrate([500, 250, 500]);
        var n = 0, strict = st.strict && kind !== "follow";
        loop = setInterval(function () {
          n++;
          if (!strict && n > 12) { P.alarm.stop(); return; } // about a minute, then quiet
          playOnce(st.sound);
          if (n % 2) vibrate([500, 250, 500]);
        }, 4500);
      }
      ringing = { key: occ.key, kind: kind, quiet: quiet };
      if (P.ui && P.ui.alarm) P.ui.alarm(occ, { kind: kind, quiet: quiet, strict: st.strict && kind !== "follow" });
    },
    stop: function () { clearInterval(loop); loop = null; ringing = null; vibrate(0); },
    ringingKey: function () { return ringing && ringing.key; },
    snooze: function (key, min) {
      var s = snoozed(); s[key] = Date.now() + min * 60000; S.set("snooze", s);
      var c = S.get("snoozeCount", {}); c[key] = (c[key] || 0) + 1; S.set("snoozeCount", c);
      this.stop();
    },
    snoozeCount: function (key) { return S.get("snoozeCount", {})[key] || 0; },
    test: function () {
      var st = P.settings.get();
      if (isQuiet()) { vibrate([200, 100, 200]); P.toast("Quiet hours now", "During school/work it only buzzes and shows a pop-up.", "bell"); return; }
      playOnce(st.sound); vibrate([300, 150, 300]);
    },
    preview: function (name) { playOnce(name); },
    notify: notify,

    /* ---------- the clock: checks what's due every 15 seconds ---------- */
    tick: function () {
      var now = Date.now(), d = new Date(now), iso = P.iso(d), st = P.settings.get(), sn = snoozed();
      // tasks today
      P.tasks.on(iso).forEach(function (o) {
        var t = o.task;
        if (!t.time) return;
        var due = P.at(iso, t.time).getTime(), r = o.result, finished = r && (r.status === "done" || r.status === "skipped");
        if (t.remind && now >= due - t.remind * 60000 && now < due && !fired(o.key + ":pre")) {
          mark(o.key + ":pre");
          notify("In " + P.dur(t.remind) + ": " + t.title, "At " + P.time(t.time), "pre-" + o.key, { silent: isQuiet(d), url: "#/task/" + encodeURIComponent(o.key) });
          if (P.ui && P.ui.soft) P.ui.soft(o, "In " + P.dur(t.remind) + ": " + t.title);
        }
        if (finished || r && r.status === "unverified" && !st.strict) return;
        if (sn[o.key] && now >= sn[o.key] && !ringing) { delete sn[o.key]; S.set("snooze", sn); P.alarm.ring(o, "due"); return; }
        if (now >= due && now < due + 3 * 36e5 && !fired(o.key + ":due") && !sn[o.key]) {
          mark(o.key + ":due");
          if (now - due > 5 * 60000) { if (P.ui && P.ui.missed) P.ui.missed(o); }
          else if (!ringing) P.alarm.ring(o, "due");
          return;
        }
        // follow-ups: "Did you finish?" (up to 3 times)
        for (var k = 1; k <= 3; k++) {
          var at = due + k * (st.followUp || 30) * 60000;
          if (now >= at && now < at + 15 * 60000 && !fired(o.key + ":f" + k) && !ringing && !sn[o.key]) {
            mark(o.key + ":f" + k); P.alarm.ring(o, "follow"); break;
          }
        }
      });
      // events & occasions: 8:00 AM on the reminder days
      if (d.getHours() >= 8) {
        P.events.upcoming(7).forEach(function (u) {
          var e = u.ev, days = e.remind || (e.builtIn ? [0] : [7, 1, 0]);
          if (days.indexOf(u.inDays) < 0) return;
          var k = "ev:" + e.id + ":" + u.date + ":" + u.inDays;
          if (fired(k)) return;
          mark(k);
          var when = u.inDays === 0 ? "Today" : u.inDays === 1 ? "Tomorrow" : "In " + u.inDays + " days";
          notify(when + ": " + e.title, (e.time ? P.time(e.time) + " · " : "") + (P.EVENT_TYPES[e.type] || P.EVENT_TYPES.other).label, "ev-" + k, { silent: isQuiet(d), url: "#/calendar?d=" + u.date });
          if (P.ui && P.ui.soft && !e.builtIn) P.ui.soft(null, when + ": " + e.title);
        });
      }
      // night check-in
      var bed = P.hm(st.bedtime), m = d.getHours() * 60 + d.getMinutes();
      if (bed != null && m >= bed && !fired("checkin:" + iso)) {
        mark("checkin:" + iso);
        var s = P.results.summary(iso);
        notify("Kumusta ang araw mo?", s.total ? s.proven + s.unverified + " of " + s.total + " tasks done. Tap for your night check-in." : "Plan tomorrow before you sleep.", "checkin-" + iso, { url: "#/checkin" });
        if (!isQuiet(d)) playOnce("chime", 0.2);
        if (s.total && P.ui && P.ui.checkinPrompt) P.ui.checkinPrompt();
      }
    },
    start: function () {
      clearInterval(this._t);
      this._t = setInterval(function () { P.alarm.tick(); }, 15000);
      setTimeout(function () { P.alarm.tick(); }, 1500);
      document.addEventListener("visibilitychange", function () { if (!document.hidden) P.alarm.tick(); });
    },
  };
})();
