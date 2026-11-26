/* ==========================================================================
   PAALALA — extras: Filipino/English, smart typing ("hugas pinggan 7pm
   araw-araw"), template packs, exam → study plan, calendar export (.ics)
   and a printable monthly report (save as PDF).
   ========================================================================== */
(function () {
  "use strict";
  var P = window.P, $ = P.$, $$ = P.$$, esc = P.esc, icon = P.icon;

  /* ======================================================================
     LANGUAGE — screens are written in English; in Filipino mode every
     label/button below is swapped after a screen is drawn.
     ====================================================================== */
  var FIL = {
    "Today": "Ngayon", "Calendar": "Kalendaryo", "Progress": "Progreso", "To do": "Gagawin", "Finished": "Tapos na", "Coming up": "Paparating",
    "Quick add": "Mabilisang dagdag", "Add": "Dagdag", "Next up": "Susunod", "Overdue": "Lagpas na", "Proven": "Napatunayan", "Not verified": "Walang patunay",
    "Skipped": "Nilaktawan", "Prove it": "Patunayan", "Prove it again": "Patunayan ulit", "Mark as done": "Markahang tapos", "Done, no proof": "Tapos, walang patunay",
    "Tomorrow": "Bukas", "Skip": "Laktawan", "Notes": "Mga tala", "Reminders": "Mga paalala", "New task": "Bagong gawain", "Edit task": "Baguhin ang gawain",
    "What do you need to do?": "Ano ang kailangan mong gawin?", "Date": "Petsa", "Time": "Oras", "Repeat": "Ulitin", "Heads-up": "Paunang paalala", "Important": "Mahalaga",
    "How will you prove it?": "Paano mo patutunayan?", "Notes (optional)": "Tala (opsyonal)", "Add task": "Idagdag", "Save changes": "I-save", "Delete task": "Burahin ang gawain",
    "Night check-in": "Gabi-gabing check-in", "Not done yet": "Hindi pa tapos", "Move all to tomorrow": "Ilipat lahat bukas", "Prove": "Patunayan", "You": "Ikaw", "Name": "Pangalan",
    "School / work hours": "Oras ng eskwela / trabaho", "Quiet hours": "Tahimik na oras", "Alarms": "Mga alarma", "Sound": "Tunog", "Test alarm": "Subukan ang alarma",
    "Strict mode": "Mahigpit na mode", "Notifications": "Mga abiso", "Bedtime": "Oras ng tulog", "Your data": "Iyong data", "Save backup": "I-save ang backup", "Restore": "Ibalik",
    "Delete everything": "Burahin lahat", "Install Paalala": "I-install ang Paalala", "Install": "I-install", "Done — prove it": "Tapos na — patunayan", "Starting now": "Sisimulan na",
    "Snooze 10 min": "Mamaya (10 min)", "Yes — show proof": "Oo — ipakita ang patunay", "Not yet": "Hindi pa", "Check my proof": "Suriin ang patunay", "Take photo": "Kumuha ng litrato",
    "Before": "Bago", "After": "Pagkatapos", "Tap to open the camera": "Pindutin para buksan ang camera", "Start focus": "Simulan", "Pause": "Ihinto", "Resume": "Ituloy",
    "Check my location": "Suriin ang lokasyon ko", "Done": "Tapos", "Try again": "Subukan ulit", "Save anyway (not verified)": "I-save pa rin (walang patunay)", "Not quite": "Hindi pa tama",
    "Almost!": "Halos na!", "Couldn't check": "Hindi masuri", "Badges": "Mga badge", "This week": "Ngayong linggo", "Habits": "Mga gawi", "Themes": "Mga tema",
    "Add event": "Dagdag na event", "Events, occasions & tasks": "Mga event, okasyon at gawain", "Next 30 days": "Susunod na 30 araw", "Nothing on this day.": "Walang nakatakda sa araw na ito.",
    "Language": "Wika", "Nothing planned today": "Walang plano ngayon", "Add a task": "Magdagdag ng gawain", "done today": "tapos ngayon", "day streak": "araw na tuloy-tuloy",
    "proven": "napatunayan", "not verified": "walang patunay", "Proof": "Patunay", "Photo": "Litrato", "Before & after": "Bago at pagkatapos", "Written work": "Sinulat",
    "Be there": "Pumunta", "Timer": "Timer", "Checklist": "Checklist", "Tick only": "Tik lang", "Any time": "Kahit anong oras", "All day": "Buong araw",
    "Make Paalala work your way": "Ayusin ang Paalala ayon sa gusto mo", "Points, badges and your week": "Puntos, badge at ang linggo mo", "Remind. Do. Prove.": "Paalala. Gawin. Patunayan.",
    "Type it like a message": "Isulat na parang text", "Packs": "Mga pakete", "Student": "Estudyante", "Working": "Nagtatrabaho", "Household": "Bahay", "Health": "Kalusugan",
    "Add selected": "Idagdag ang napili", "Export to calendar (.ics)": "I-export sa kalendaryo (.ics)", "Monthly report (PDF)": "Buwanang ulat (PDF)",
    "Print / Save as PDF": "I-print / I-save bilang PDF", "Monthly report": "Buwanang ulat", "Best streak": "Pinakamahabang streak", "Points": "Puntos",
    "Tomorrow · ": "Bukas · ", "Missed while away": "Hindi nagawa habang wala ka", "Snoozed": "Na-snooze", "Move it instead?": "Ilipat na lang?",
  };
  function tr(s) { return FIL[s] || null; }
  P.translate = function (root) {
    if (P.settings.get().lang !== "fil" || !root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (node) {
      var t = node.nodeValue, k = t.trim();
      if (!k) return;
      var x = tr(k);
      if (x) node.nodeValue = t.replace(k, x);
    });
    $$("[placeholder]", root).forEach(function (el) { var x = tr(el.getAttribute("placeholder")); if (x) el.setAttribute("placeholder", x); });
  };
  // translate every screen, sheet and alarm right after it's drawn
  var obs = new MutationObserver(function (muts) {
    if (P.settings.get().lang !== "fil") return;
    muts.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) P.translate(n); }); });
  });
  document.addEventListener("DOMContentLoaded", function () {});
  ["#view", ".sheet__body", "#alarm", ".toasts", ".nav"].forEach(function (sel) { var el = $(sel); if (el) obs.observe(el, { childList: true, subtree: true }); });
  P.applyLang = function () {
    document.documentElement.lang = P.settings.get().lang === "fil" ? "fil" : "en";
    P.translate($(".nav"));
  };

  /* ======================================================================
     SMART TYPING — "hugas pinggan 7pm araw-araw", "study 45 min bukas 8pm",
     "gamot 8am every day !", "pack bag: ID, charger, payong 9pm"
     ====================================================================== */
  var DAYS = { sunday: 0, linggo: 0, monday: 1, lunes: 1, tuesday: 2, martes: 2, wednesday: 3, miyerkules: 3, miyerkoles: 3, thursday: 4, huwebes: 4, friday: 5, biyernes: 5, saturday: 6, sabado: 6 };
  P.parseTask = function (text) {
    var s = " " + String(text || "").trim() + " ", low = s.toLowerCase(), out = { date: P.today(), repeat: "none", important: false, time: "", proof: { type: "none" } };
    var cut = function (re) { var m = low.match(re); if (!m) return null; var i = low.indexOf(m[0]); s = s.slice(0, i) + " " + s.slice(i + m[0].length); low = s.toLowerCase(); return m; };
    // checklist: "pack bag: id, charger, payong"
    var cl = s.match(/:\s*([^:]+,[^:]+)$/);
    if (cl) {
      out.proof = { type: "checklist", items: cl[1].split(",").map(function (x) { return x.replace(/\b\d{1,2}(:\d{2})?\s*(am|pm)\b/i, "").trim(); }).filter(Boolean) };
      var tm = cl[1].match(/\b\d{1,2}(:\d{2})?\s*(am|pm)\b/i);
      s = s.slice(0, s.indexOf(cl[0])) + " " + (tm ? tm[0] : "") + " "; low = s.toLowerCase();
    }
    if (cut(/(^|\s)(!|important|mahalaga)(?=\s)/)) out.important = true;
    // repeat
    if (cut(/\s(araw-araw|araw araw|everyday|every day|daily|kada araw|bawat araw)(?=\s)/)) out.repeat = "daily";
    else if (cut(/\s(weekdays|tuwing weekdays|lunes hanggang biyernes|mon-fri)(?=\s)/)) out.repeat = "weekdays";
    else if (cut(/\s(buwan-buwan|monthly|every month|kada buwan)(?=\s)/)) out.repeat = "monthly";
    else if (cut(/\s(linggo-linggo|weekly|every week|kada linggo)(?=\s)/)) out.repeat = "weekly";
    var ev = cut(/\s(?:every|tuwing|kada)\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday|linggo|lunes|martes|miyerkules|miyerkoles|huwebes|biyernes|sabado)(?=\s)/);
    if (ev) { out.repeat = "weekly"; out.date = nextDay(DAYS[ev[1]]); }
    // date
    if (cut(/\s(bukas|tomorrow)(?=\s)/)) out.date = P.addDays(P.today(), 1);
    else if (cut(/\s(ngayon|today|mamaya|tonight|mamayang gabi)(?=\s)/)) { /* today */ }
    else {
      var d = cut(/\s(?:sa\s+|on\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday|lunes|martes|miyerkules|miyerkoles|huwebes|biyernes|sabado)(?=\s)/);
      if (d) out.date = nextDay(DAYS[d[1]]);
    }
    // focus minutes → timer proof
    var mn = cut(/\s(\d{1,3})\s*(min|mins|minutes|minuto|minutos)(?=\s)/);
    if (mn) out.proof = { type: "timer", minutes: Math.min(240, Number(mn[1])) };
    var hr = !mn && cut(/\s(\d)\s*(hr|hrs|hour|hours|oras)(?=\s)/);
    if (hr) out.proof = { type: "timer", minutes: Math.min(240, Number(hr[1]) * 60) };
    // time: 7pm, 7:30 pm, 19:00, alas 7 ng gabi
    var t = cut(/\s(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)(?=\s)/) ;
    if (t) out.time = hhmm(Number(t[1]) % 12 + (/p/.test(t[3]) ? 12 : 0), Number(t[2] || 0));
    else if ((t = cut(/\salas\s*(\d{1,2})(?:[:.](\d{2}))?(?:\s+ng\s+(umaga|tanghali|hapon|gabi))?(?=\s)/))) {
      var h = Number(t[1]) % 12, part = t[3] || (h >= 7 && h <= 11 ? "umaga" : h === 0 ? "tanghali" : "hapon");
      out.time = hhmm(h + (part === "umaga" ? 0 : part === "tanghali" ? 12 : 12), Number(t[2] || 0));
    } else if ((t = cut(/\s([01]?\d|2[0-3]):([0-5]\d)(?=\s)/))) out.time = hhmm(Number(t[1]), Number(t[2]));
    else if (cut(/\s(?:ng\s+)?gabi(?=\s)/)) out.time = "20:00";
    else if (cut(/\s(?:ng\s+)?umaga(?=\s)/)) out.time = "07:00";
    out.title = s.replace(/\s+/g, " ").replace(/\s+(sa|at|ng)\s*$/i, "").trim();
    out.title = out.title.charAt(0).toUpperCase() + out.title.slice(1);
    if (out.proof.type === "none") {
      var k = P.guessPhotoKind(out.title);
      if (/\b(homework|assignment|takdang|essay|notes|report|reviewer|worksheet)\b/i.test(out.title)) out.proof = { type: "text" };
      else if (k !== "other") out.proof = { type: "photo", kind: k };
    }
    return out;
  };
  function hhmm(h, m) { return P.pad(h % 24) + ":" + P.pad(m); }
  function nextDay(dow) { var d = new Date(); var add = (dow - d.getDay() + 7) % 7 || 7; d.setDate(d.getDate() + add); return P.iso(d); }
  P.smartBox = function () {
    return '<form class="smart" data-submit="smart"><span class="smart__ic">' + icon("wand") + '</span><input class="smart__in" name="q" placeholder="Type it like a message" aria-label="Type a task like a message" autocomplete="off">' +
      '<button class="smart__go" type="submit" aria-label="Add">' + icon("arrow") + '</button></form><p class="fine smart__eg">e.g. “hugas pinggan 7pm araw-araw”, “study 45 min bukas 8pm”, “pack bag: ID, charger, payong 9pm”</p>';
  };
  P.submits.smart = function (f) {
    var q = f.q.value.trim();
    if (!q) return;
    var p = P.parseTask(q);
    if (!p.title) { P.toast("Add what to do", "e.g. “hugas pinggan 7pm”", "alert", "warn"); return; }
    P.state.draft = { title: p.title, notes: "", date: p.date, time: p.time, repeat: p.repeat, remind: 10, important: p.important, proof: p.proof };
    P.router.go("add?tpl=1");
    P.toast("Check and save", (p.time ? P.time(p.time) + " · " : "") + P.rel(p.date) + (p.repeat !== "none" ? " · " + P.REPEAT[p.repeat] : ""), "wand");
  };

  /* ======================================================================
     TEMPLATE PACKS
     ====================================================================== */
  P.PACKS = {
    student: { label: "Student", icon: "book", items: [
      { title: "Pack my school bag", time: "21:00", repeat: "weekdays", proof: { type: "checklist", items: ["ID", "Notebooks", "Ballpen", "Charger", "Umbrella"] } },
      { title: "Study for 30 minutes", time: "19:00", repeat: "weekdays", proof: { type: "timer", minutes: 30 } },
      { title: "Finish homework", time: "18:00", repeat: "weekdays", proof: { type: "text" } },
      { title: "Get dressed in uniform", time: "06:00", repeat: "weekdays", proof: { type: "photo", kind: "dressed", live: true } },
      { title: "Read a book", time: "20:30", repeat: "daily", proof: { type: "timer", minutes: 20 } },
    ] },
    work: { label: "Working", icon: "briefcase", items: [
      { title: "Plan my day", time: "08:00", repeat: "weekdays", proof: { type: "text" } },
      { title: "Focus block — deep work", time: "09:00", repeat: "weekdays", proof: { type: "timer", minutes: 50 } },
      { title: "Inbox zero", time: "16:30", repeat: "weekdays", proof: { type: "photo", kind: "laptop" } },
      { title: "Prepare things for tomorrow", time: "21:00", repeat: "weekdays", proof: { type: "checklist", items: ["ID", "Laptop", "Charger", "Lunch"] } },
    ] },
    home: { label: "Household", icon: "box", items: [
      { title: "Wash the dishes", time: "19:30", repeat: "daily", proof: { type: "photo", kind: "dishes", live: true } },
      { title: "Make my bed", time: "07:00", repeat: "daily", proof: { type: "photo", kind: "bed", live: true } },
      { title: "Take out the trash", time: "20:00", repeat: "weekly", proof: { type: "photo", kind: "trash" } },
      { title: "Laundry", time: "09:00", repeat: "weekly", proof: { type: "photo", kind: "laundry" } },
      { title: "Clean the bathroom", time: "10:00", repeat: "weekly", proof: { type: "beforeafter" } },
      { title: "Water the plants", time: "06:30", repeat: "daily", proof: { type: "photo", kind: "plants" } },
    ] },
    health: { label: "Health", icon: "heart", items: [
      { title: "Take my medicine", time: "08:00", repeat: "daily", important: true, proof: { type: "photo", kind: "medicine", live: true } },
      { title: "Drink a glass of water", time: "10:00", repeat: "daily", proof: { type: "photo", kind: "water", live: true } },
      { title: "Exercise", time: "17:30", repeat: "weekdays", proof: { type: "timer", minutes: 30 } },
      { title: "Sleep by 10 PM — phone down", time: "22:00", repeat: "daily", proof: { type: "none" } },
    ] },
  };
  P.packsBlock = function () {
    return '<div class="packs">' + Object.keys(P.PACKS).map(function (k) {
      return '<button class="pack" type="button" data-action="pack" data-k="' + k + '">' + icon(P.PACKS[k].icon) + "<span>" + esc(P.PACKS[k].label) + "</span></button>";
    }).join("") + "</div>";
  };
  P.actions.pack = function (el) {
    var pk = P.PACKS[el.dataset.k];
    P.sheet.open(pk.label + " pack", '<p class="muted">Pick what to add. They start today and repeat as shown — you can edit any of them later.</p><div class="checks">' + pk.items.map(function (t, i) {
      return '<label class="check"><input type="checkbox" checked data-i="' + i + '" class="pack-pick"><span>' + icon("check") + "</span><div><b>" + esc(t.title) + "</b><small>" + P.time(t.time) + " · " + esc(P.REPEAT[t.repeat]) + " · " + esc(P.PROOF[t.proof.type].short) + "</small></div></label>";
    }).join("") + '</div><button class="btn btn--primary btn--block btn--lg" type="button" data-action="pack-add" data-k="' + el.dataset.k + '">' + icon("plus") + "Add selected</button>", { size: "tall" });
  };
  P.actions["pack-add"] = function (el) {
    var pk = P.PACKS[el.dataset.k], n = 0;
    $$(".pack-pick:checked").forEach(function (c) {
      var t = JSON.parse(JSON.stringify(pk.items[Number(c.dataset.i)]));
      P.tasks.save(Object.assign({ notes: "", date: P.today(), remind: 10, important: false }, t)); n++;
    });
    P.sheet.close(true);
    P.toast(n + " task" + (n === 1 ? "" : "s") + " added", pk.label + " pack", "check");
    P.router.go("today", true);
  };

  /* ======================================================================
     EXAM → STUDY PLAN (study sessions on the days before an exam)
     ====================================================================== */
  P.studyPlanFields = function (e) {
    var sp = e.study || { on: true, days: 5, minutes: 45, time: "19:00" };
    return '<div class="pconf study" id="study"' + (e.type === "exam" ? "" : " hidden") + '>' +
      '<label class="switch"><span><strong>' + icon("book") + ' Create study sessions</strong><small>Focus-timer tasks on the days before</small></span><input type="checkbox" name="study_on"' + (sp.on ? " checked" : "") + '><span class="switch__ui"></span></label>' +
      '<div class="grid2"><label class="field"><span>Start</span><select class="input" name="study_days">' + [3, 5, 7, 14].map(function (d) { return '<option value="' + d + '"' + (sp.days === d ? " selected" : "") + ">" + d + " days before</option>"; }).join("") + "</select></label>" +
      '<label class="field"><span>Each session</span><select class="input" name="study_min">' + [25, 45, 60, 90].map(function (m) { return '<option value="' + m + '"' + (sp.minutes === m ? " selected" : "") + ">" + m + " min</option>"; }).join("") + "</select></label></div>" +
      '<label class="field"><span>Time</span><input class="input" type="time" name="study_time" value="' + esc(sp.time) + '"></label></div>';
  };
  P.makeStudyPlan = function (e, f) {
    // remove sessions made earlier for this exam, then create new ones
    P.tasks.all().filter(function (t) { return t.fromEvent === e.id; }).forEach(function (t) { P.tasks.remove(t.id); });
    if (e.type !== "exam" || !f.study_on || !f.study_on.checked) { delete e.study; return 0; }
    e.study = { on: true, days: Number(f.study_days.value), minutes: Number(f.study_min.value), time: f.study_time.value || "19:00" };
    var n = 0;
    for (var i = e.study.days; i >= 1; i--) {
      var d = P.addDays(e.date, -i);
      if (d < P.today()) continue;
      P.tasks.save({ title: "Study for " + e.title, notes: "Exam on " + P.date(e.date, true), date: d, time: e.study.time, repeat: "none", remind: 10, important: i <= 1,
        proof: { type: "timer", minutes: e.study.minutes }, fromEvent: e.id });
      n++;
    }
    return n;
  };

  /* ======================================================================
     EXPORT — calendar file with tasks + events (works with Google Calendar)
     ====================================================================== */
  P.exportIcs = function () {
    var f = function (iso, time) { var d = P.at(iso, time || "00:00"); return d.getUTCFullYear() + P.pad(d.getUTCMonth() + 1) + P.pad(d.getUTCDate()) + "T" + P.pad(d.getUTCHours()) + P.pad(d.getUTCMinutes()) + "00Z"; };
    var day = function (iso) { return iso.replace(/-/g, ""); };
    var e = function (s) { return String(s).replace(/[\\;,]/g, function (c) { return "\\" + c; }).replace(/\n/g, "\\n"); };
    var rule = { daily: "FREQ=DAILY", weekdays: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR", weekly: "FREQ=WEEKLY", monthly: "FREQ=MONTHLY", yearly: "FREQ=YEARLY" };
    var ev = [];
    P.tasks.all().forEach(function (t) {
      var start = t.time ? "DTSTART:" + f(t.date, t.time) : "DTSTART;VALUE=DATE:" + day(t.date);
      var end = t.time ? "DTEND:" + f(t.date, P.pad(Math.floor((P.hm(t.time) + (t.proof.minutes || 30)) / 60) % 24) + ":" + P.pad((P.hm(t.time) + (t.proof.minutes || 30)) % 60)) : "";
      ev.push(["BEGIN:VEVENT", "UID:" + t.id + "@paalala", "DTSTAMP:" + f(P.today(), "00:00"), start].concat(end ? [end] : []).concat(rule[t.repeat] ? ["RRULE:" + rule[t.repeat]] : [])
        .concat(["SUMMARY:" + e(t.title), "DESCRIPTION:" + e("Prove with: " + P.PROOF[t.proof.type].label + (t.notes ? "\n" + t.notes : "")), "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + e(t.title), "TRIGGER:-PT" + (t.remind || 0) + "M", "END:VALARM", "END:VEVENT"]).join("\r\n"));
    });
    P.events.all().forEach(function (x) {
      ev.push(["BEGIN:VEVENT", "UID:" + x.id + "@paalala", "DTSTAMP:" + f(P.today(), "00:00"), x.time ? "DTSTART:" + f(x.date, x.time) : "DTSTART;VALUE=DATE:" + day(x.date)]
        .concat(rule[x.repeat] ? ["RRULE:" + rule[x.repeat]] : []).concat(["SUMMARY:" + e(x.title), "DESCRIPTION:" + e(x.note || ""), "END:VEVENT"]).join("\r\n"));
    });
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//K&A Studios//Paalala//EN", "CALSCALE:GREGORIAN"].concat(ev).concat(["END:VCALENDAR"]).join("\r\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "paalala-" + P.today() + ".ics";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    P.toast("Calendar file ready", "Open it to add your tasks and events to Google Calendar or your phone's calendar.", "calendar");
  };
  P.actions["export-ics"] = function () { P.exportIcs(); };

  /* ======================================================================
     MONTHLY REPORT (print → Save as PDF)
     ====================================================================== */
  P.views.report = function (r) {
    var m = r.query.m || P.today().slice(0, 7), first = P.parseIso(m + "-01"), y = first.getFullYear(), mo = first.getMonth();
    var days = new Date(y, mo + 1, 0).getDate(), rows = [], tot = { total: 0, proven: 0, unv: 0, missed: 0 }, perTask = {};
    for (var i = 1; i <= days; i++) {
      var iso = m + "-" + P.pad(i);
      if (iso > P.today()) break;
      var s = P.results.summary(iso);
      if (!s.total) continue;
      var missed = iso === P.today() ? s.skipped : s.open + s.skipped;
      tot.total += s.total; tot.proven += s.proven; tot.unv += s.unverified; tot.missed += missed;
      rows.push({ iso: iso, s: s, missed: missed });
      s.list.forEach(function (o) {
        var p = perTask[o.task.title] = perTask[o.task.title] || { n: 0, ok: 0 };
        p.n++; if (o.result && (o.result.status === "done" || o.result.status === "unverified")) p.ok++;
      });
    }
    var g = P.progress.compute(), name = P.settings.get().name;
    var prev = new Date(y, mo - 1, 1), next = new Date(y, mo + 1, 1);
    var html = '<div class="report">' +
      '<div class="report__bar no-print"><button class="icon-btn" type="button" data-action="back" aria-label="Back">' + icon("chev-l") + '</button><a class="icon-btn" href="#/report?m=' + P.iso(prev).slice(0, 7) + '" aria-label="Previous month">' + icon("chev-l") + "</a>" +
      "<strong>" + first.toLocaleDateString("en-PH", { month: "long", year: "numeric" }) + '</strong><a class="icon-btn" href="#/report?m=' + P.iso(next).slice(0, 7) + '" aria-label="Next month">' + icon("chev-r") + "</a>" +
      '<button class="btn btn--primary btn--sm" type="button" data-action="print">' + icon("printer") + "Print / Save as PDF</button></div>" +
      '<header class="report__head"><svg aria-hidden="true"><use href="#i-logo"/></svg><div><h1>Monthly report</h1><p>' + esc(name || "My") + " · " + first.toLocaleDateString("en-PH", { month: "long", year: "numeric" }) + "</p></div></header>" +
      '<div class="report__stats"><div><b>' + tot.proven + "</b><small>proven</small></div><div><b>" + tot.unv + "</b><small>no proof</small></div><div><b>" + tot.missed + "</b><small>missed</small></div><div><b>" +
      (tot.total ? Math.round((tot.proven + tot.unv) / tot.total * 100) : 0) + "%</b><small>done</small></div><div><b>" + g.best + "</b><small>best streak</small></div><div><b>" + g.points + "</b><small>points · Lv " + g.level + "</small></div></div>" +
      (Object.keys(perTask).length ? "<h2>By task</h2><table><thead><tr><th>Task</th><th>Done</th><th>Rate</th></tr></thead><tbody>" + Object.keys(perTask).sort(function (a, b) { return perTask[b].n - perTask[a].n; }).map(function (k) {
        var p = perTask[k]; return "<tr><td>" + esc(k) + "</td><td>" + p.ok + " / " + p.n + "</td><td>" + Math.round(p.ok / p.n * 100) + "%</td></tr>";
      }).join("") + "</tbody></table>" : "") +
      (rows.length ? "<h2>By day</h2><table><thead><tr><th>Date</th><th>Proven</th><th>No proof</th><th>Missed</th></tr></thead><tbody>" + rows.map(function (x) {
        return "<tr><td>" + esc(P.date(x.iso)) + "</td><td>" + x.s.proven + "</td><td>" + x.s.unverified + "</td><td>" + x.missed + "</td></tr>";
      }).join("") + "</tbody></table>" : '<p class="muted">No tasks recorded this month yet.</p>') +
      "<h2>Badges</h2><p>" + g.badges.filter(function (b) { return b.got; }).map(function (b) { return esc(b.name); }).join(" · ") + (g.badges.some(function (b) { return b.got; }) ? "" : "None yet — keep going!") + "</p>" +
      '<p class="report__foot">Made with Paalala — Remind. Do. Prove. · K &amp; A Studios</p></div>';
    P.mount(html, "progress");
  };
  P.actions.print = function () { window.print(); };
})();
