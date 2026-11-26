/* ==========================================================================
   PAALALA — progress: points, levels, badges, weekly report, habit grids,
   and themes (dark mode + accent colors unlocked by leveling up).
   Everything is computed from your saved results — nothing extra to store.
   ========================================================================== */
(function () {
  "use strict";
  var P = window.P, $ = P.$, esc = P.esc, icon = P.icon;

  var LEVELS = [
    [0, "Baguhan", "Beginner"], [60, "Masipag", "Hardworking"], [180, "Maaasahan", "Reliable"], [360, "Matiyaga", "Persistent"],
    [600, "Bida", "Star"], [900, "Idol", "Role model"], [1300, "Kampeon", "Champion"], [1800, "Alamat", "Legend"],
  ];
  var ACCENTS = {
    indigo: { name: "Indigo", level: 1, c: ["#4B3FD0", "#6B5CF0"] },
    dahon: { name: "Dahon (green)", level: 2, c: ["#15803D", "#22A55A"] },
    dagat: { name: "Dagat (teal)", level: 3, c: ["#0F766E", "#14B8A6"] },
    mangga: { name: "Mangga (mango)", level: 4, c: ["#C2410C", "#F59E0B"] },
    gumamela: { name: "Gumamela (pink)", level: 5, c: ["#BE185D", "#EC4899"] },
  };
  P.ACCENTS = ACCENTS;

  function keyDate(k) { return k.slice(k.lastIndexOf("@") + 1); }
  function keyTask(k) { return k.slice(0, k.lastIndexOf("@")); }

  function longestStreak() {
    var res = P.results.all(), keys = Object.keys(res);
    if (!keys.length) return 0;
    var first = keys.map(keyDate).sort()[0], iso = first, best = 0, run = 0, today = P.today();
    for (var i = 0; i < 800 && iso <= today; i++) {
      var s = P.results.summary(iso);
      if (s.total) {
        if (s.open + s.skipped === 0) { run++; best = Math.max(best, run); }
        else if (iso !== today) run = 0;
      }
      iso = P.addDays(iso, 1);
    }
    return best;
  }

  P.progress = {
    compute: function () {
      var res = P.results.all(), pts = 0, proven = 0, unver = 0, photo = 0, focus = 0, early = 0, taught = 0, perfectDays = {};
      Object.keys(res).forEach(function (k) {
        var r = res[k], pr = r.proof || {};
        if (r.status === "done") {
          proven++; pts += 10;
          if (/photo|text|beforeafter/.test(pr.type)) photo++;
          if (pr.type === "timer") focus++;
          if (new Date(r.at).getHours() < 7) early++;
          if (pr.taught) taught++;
        } else if (r.status === "unverified") { unver++; pts += 3; }
        if (r.status === "done") perfectDays[keyDate(k)] = true;
      });
      var streak = P.results.streak(), best = longestStreak();
      pts += best * 5;
      var perfect = Object.keys(perfectDays).filter(function (d) { var s = P.results.summary(d); return s.total >= 3 && s.proven === s.total; }).length;
      var lvl = 0;
      for (var i = 0; i < LEVELS.length; i++) if (pts >= LEVELS[i][0]) lvl = i;
      var next = LEVELS[lvl + 1];
      var snoozes = P.store.get("snoozeCount", {}), weekAgo = P.addDays(P.today(), -6);
      var recentSnooze = Object.keys(snoozes).some(function (k) { return keyDate(k) >= weekAgo; });
      var weekDone = Object.keys(res).filter(function (k) { return keyDate(k) >= weekAgo && res[k].status === "done"; }).length;
      var checkins = P.store.get("checkins", []).length;
      var badges = [
        { id: "first", icon: "check", name: "Unang Patunay", how: "Prove your first task", got: proven >= 1 },
        { id: "s3", icon: "flame", name: "3-day streak", how: "Finish everything 3 days in a row", got: best >= 3 },
        { id: "s7", icon: "flame", name: "7-day streak", how: "Finish everything 7 days in a row", got: best >= 7 },
        { id: "s30", icon: "flame", name: "30-day streak", how: "A whole month without missing", got: best >= 30 },
        { id: "perfect", icon: "star", name: "Perfect day", how: "Prove 3+ tasks in one day with no misses", got: perfect >= 1 },
        { id: "early", icon: "sun", name: "Early bird", how: "Prove a task before 7 AM", got: early >= 1 },
        { id: "photo", icon: "camera", name: "Photo pro", how: "10 photo proofs", got: photo >= 10 },
        { id: "focus", icon: "timer", name: "Focused", how: "Finish 5 focus timers", got: focus >= 5 },
        { id: "nosnooze", icon: "bell", name: "No-snooze week", how: "Prove 5+ tasks in 7 days without snoozing", got: !recentSnooze && weekDone >= 5 },
        { id: "teacher", icon: "shield", name: "Teacher", how: "Teach Paalala a photo", got: taught >= 1 },
        { id: "checkin", icon: "moon", name: "Night owl", how: "Do the night check-in 7 times", got: checkins >= 7 },
        { id: "fifty", icon: "party", name: "50 proven", how: "Prove 50 tasks", got: proven >= 50 },
      ];
      return { points: pts, level: lvl + 1, levelName: LEVELS[lvl][1], levelEn: LEVELS[lvl][2], cur: LEVELS[lvl][0], next: next ? next[0] : null, nextName: next ? next[1] : null,
        proven: proven, unverified: unver, streak: streak, best: best, badges: badges };
    },
    // last 7 days: proven / not verified / missed per day + insights
    week: function () {
      var days = [], today = P.today(), miss = {};
      for (var i = 6; i >= 0; i--) {
        var iso = P.addDays(today, -i), s = P.results.summary(iso);
        var missed = iso === today ? s.skipped : s.open + s.skipped;
        days.push({ iso: iso, total: s.total, proven: s.proven, unverified: s.unverified, missed: missed });
      }
      for (var j = 0; j < 28; j++) {
        var d = P.addDays(today, -j - 1);
        P.results.summary(d).list.forEach(function (o) { if (!o.result || o.result.status === "skipped") miss[o.task.title] = (miss[o.task.title] || 0) + 1; });
      }
      var best = days.filter(function (d) { return d.total; }).sort(function (a, b) { return b.proven / b.total - a.proven / a.total || b.proven - a.proven; })[0];
      var worst = Object.keys(miss).sort(function (a, b) { return miss[b] - miss[a]; })[0];
      var tot = days.reduce(function (a, d) { return a + d.total; }, 0), prov = days.reduce(function (a, d) { return a + d.proven; }, 0), unv = days.reduce(function (a, d) { return a + d.unverified; }, 0);
      return { days: days, best: best, worst: worst, worstCount: worst ? miss[worst] : 0, total: tot, proven: prov, unverified: unv };
    },
    // repeating tasks: last 28 days, one square per day
    habits: function () {
      var today = P.today();
      return P.tasks.all().filter(function (t) { return t.repeat && t.repeat !== "none"; }).map(function (t) {
        var cells = [];
        for (var i = 27; i >= 0; i--) {
          var iso = P.addDays(today, -i);
          if (!P.occursOn(t, iso) || (t.skipDates || []).indexOf(iso) > -1) { cells.push("none"); continue; }
          var r = P.results.get(t.id + "@" + iso);
          cells.push(r ? r.status : iso === today ? "open" : "missed");
        }
        var counted = cells.filter(function (c) { return c !== "none" && c !== "open"; });
        var rate = counted.length ? Math.round(counted.filter(function (c) { return c === "done" || c === "unverified"; }).length / counted.length * 100) : null;
        return { task: t, cells: cells, rate: rate };
      });
    },
  };

  /* ---------- themes ---------- */
  P.applyTheme = function () {
    var s = P.settings.get(), root = document.documentElement;
    root.setAttribute("data-theme", s.theme === "dark" ? "dark" : "light");
    var a = ACCENTS[s.accent] || ACCENTS.indigo;
    root.style.setProperty("--brand", a.c[0]);
    root.style.setProperty("--brand-2", a.c[1]);
    var m = $('meta[name="theme-color"]'); if (m) m.setAttribute("content", a.c[0]);
  };

  /* ---------- the Progress screen ---------- */
  P.views.progress = function () {
    var g = P.progress.compute(), w = P.progress.week(), hab = P.progress.habits(), s = P.settings.get();
    var pct = g.next ? Math.min(100, Math.round((g.points - g.cur) / (g.next - g.cur) * 100)) : 100;
    var max = Math.max(1, Math.max.apply(null, w.days.map(function (d) { return d.total; })));
    var got = g.badges.filter(function (b) { return b.got; }).length;
    var tip = !w.total ? "Add tasks for the week — Paalala will show your progress here." :
      w.worst ? "You often miss “" + w.worst + "” (" + w.worstCount + "× in 4 weeks). Try a different time, or make it smaller." :
      w.unverified > w.proven ? "Many tasks are done without proof. Proof photos make it count more (+10 points vs +3)." :
      "Great consistency! Keep your streak going.";
    var html =
      '<header class="phead"><div class="phead__t"><h1>Progress</h1><p>Points, badges and your week</p></div><a class="icon-btn" href="#/settings" aria-label="Settings">' + icon("gear") + "</a></header>" +
      '<div class="card level"><div class="level__badge">' + icon("trophy") + "<b>" + g.level + "</b></div><div class=\"level__body\"><small>Level " + g.level + "</small><strong>" + esc(g.levelName) + ' <span class="muted">· ' + esc(g.levelEn) + "</span></strong>" +
      '<div class="bar"><span style="width:' + pct + '%"></span></div><p class="muted">' + g.points + " points" + (g.next ? " · " + (g.next - g.points) + " to " + esc(g.nextName) : " · max level!") + "</p></div></div>" +
      '<div class="stats3"><div><b>' + g.streak + "</b><small>day streak</small></div><div><b>" + g.best + "</b><small>best streak</small></div><div><b>" + g.proven + "</b><small>proven</small></div></div>" +
      '<section class="sec"><div class="sec__head"><h2>This week</h2><span class="muted">' + w.proven + " proven · " + w.unverified + " no proof</span></div>" +
      '<div class="card week"><div class="week__bars">' + w.days.map(function (d) {
        var h = function (n) { return Math.round(n / max * 100); };
        return '<div class="week__col"><div class="week__stack" title="' + esc(P.date(d.iso)) + '">' +
          '<span class="b-miss" style="height:' + h(d.missed) + '%"></span><span class="b-unv" style="height:' + h(d.unverified) + '%"></span><span class="b-ok" style="height:' + h(d.proven) + '%"></span></div>' +
          "<small>" + P.parseIso(d.iso).toLocaleDateString("en-PH", { weekday: "narrow" }) + "</small></div>";
      }).join("") + '</div><p class="week__legend"><span><i class="b-ok"></i>Proven</span><span><i class="b-unv"></i>No proof</span><span><i class="b-miss"></i>Missed</span></p>' +
      (w.best ? '<p class="insight">' + icon("star") + "Best day: <b>" + esc(P.date(w.best.iso)) + "</b> — " + w.best.proven + " of " + w.best.total + " proven.</p>" : "") +
      '<p class="insight">' + icon("sparkle") + esc(tip) + "</p></div></section>" +
      (hab.length ? '<section class="sec"><div class="sec__head"><h2>Habits</h2><span class="muted">last 4 weeks</span></div><div class="card habits">' + hab.map(function (h) {
        return '<div class="habit"><div class="habit__top"><strong>' + esc(h.task.title) + "</strong><span>" + (h.rate == null ? "—" : h.rate + "%") + '</span></div><div class="habit__grid">' +
          h.cells.map(function (c) { return '<i class="h-' + c + '"></i>'; }).join("") + "</div></div>";
      }).join("") + "</div></section>" : "") +
      '<section class="sec"><div class="sec__head"><h2>Badges</h2><span class="muted">' + got + " of " + g.badges.length + '</span></div><div class="badges">' + g.badges.map(function (b) {
        return '<div class="badge' + (b.got ? " is-got" : "") + '">' + icon(b.got ? b.icon : "lock") + "<strong>" + esc(b.name) + "</strong><small>" + esc(b.how) + "</small></div>";
      }).join("") + "</div></section>" +
      '<section class="sec"><div class="sec__head"><h2>Themes</h2><span class="muted">unlock more by leveling up</span></div><div class="card">' +
      '<label class="switch"><span><strong>' + icon("moon") + ' Dark mode</strong><small>Easier on the eyes at night</small></span><input type="checkbox" data-input="theme-dark"' + (s.theme === "dark" ? " checked" : "") + '><span class="switch__ui"></span></label>' +
      '<div class="swatches">' + Object.keys(ACCENTS).map(function (k) {
        var a = ACCENTS[k], locked = g.level < a.level;
        return '<button class="swatch' + ((s.accent || "indigo") === k ? " is-on" : "") + (locked ? " is-locked" : "") + '" type="button" data-action="accent" data-k="' + k + '" style="--a:' + a.c[0] + ";--b:" + a.c[1] + '">' +
          "<span>" + (locked ? icon("lock") : "") + "</span><small>" + esc(a.name) + (locked ? "<br>Level " + a.level : "") + "</small></button>";
      }).join("") + "</div></div></section>" +
      '<div class="row-actions"><a class="btn btn--ghost" href="#/report">' + icon("doc") + "Monthly report (PDF)</a></div>";
    P.mount(html, "progress");
  };
  P.inputs["theme-dark"] = function (el) { P.settings.set({ theme: el.checked ? "dark" : "light" }); P.applyTheme(); };
  P.actions.accent = function (el) {
    var a = ACCENTS[el.dataset.k], g = P.progress.compute();
    if (g.level < a.level) { P.toast("Locked", "Reach level " + a.level + " to unlock " + a.name + ".", "lock", "warn"); return; }
    P.settings.set({ accent: el.dataset.k }); P.applyTheme(); P.views.progress();
  };
})();
