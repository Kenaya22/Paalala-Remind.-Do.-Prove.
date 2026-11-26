/* ==========================================================================
   PAALALA — screens. Every control uses data-action / data-input /
   data-submit and is handled by one listener in main.js.
   ========================================================================== */
(function () {
  "use strict";
  var P = window.P, $ = P.$, $$ = P.$$, esc = P.esc, icon = P.icon;
  P.actions = {}; P.inputs = {}; P.submits = {}; P.views = {};
  var state = { missed: [], draft: null, proof: null, timer: null, calMonth: null, calDay: null };
  P.state = state;

  function mount(html, nav) {
    var v = $("#view");
    v.innerHTML = html;
    v.classList.remove("view--in"); void v.offsetWidth; v.classList.add("view--in");
    window.scrollTo(0, 0);
    $$("[data-nav]").forEach(function (a) { a.classList.toggle("is-active", a.dataset.nav === nav); });
    hydratePhotos(v);
  }
  P.mount = mount;
  function head(title, sub, opts) {
    opts = opts || {};
    return '<header class="phead">' + (opts.back ? '<button class="icon-btn" type="button" data-action="back" aria-label="Back">' + icon("chev-l") + "</button>" : "") +
      '<div class="phead__t"><h1>' + title + "</h1>" + (sub ? "<p>" + sub + "</p>" : "") + "</div>" + (opts.right || "") + "</header>";
  }
  function empty(ic, title, text, cta) {
    return '<div class="empty"><span class="empty__ic">' + icon(ic) + "</span><strong>" + esc(title) + "</strong><p>" + esc(text) + "</p>" + (cta || "") + "</div>";
  }
  function hydratePhotos(root) {
    $$("[data-photo-id]", root).forEach(function (img) {
      P.photos.get(img.dataset.photoId).then(function (src) { if (src) img.src = src; else img.closest(".shot") && img.closest(".shot").classList.add("is-gone"); });
    });
  }
  function ring(pct, label, sub) {
    var r = 46, c = 2 * Math.PI * r;
    return '<div class="ring"><svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="' + r + '" class="ring__bg"/><circle cx="55" cy="55" r="' + r + '" class="ring__fg" style="stroke-dasharray:' + c + ";stroke-dashoffset:" + c * (1 - pct) + '"/></svg>' +
      "<div><strong>" + label + "</strong><small>" + sub + "</small></div></div>";
  }
  function statusChip(o) {
    var r = o.result, due = o.task.time ? P.at(o.date, o.task.time) : null, late = !r && due && due < new Date() && o.date === P.today();
    if (!r) return late ? '<span class="chip chip--late">' + icon("clock") + "Overdue</span>" : '<span class="chip">' + icon(P.PROOF[o.task.proof.type].icon) + esc(P.PROOF[o.task.proof.type].short) + "</span>";
    if (r.status === "done") return '<span class="chip chip--ok">' + icon("check") + "Proven</span>";
    if (r.status === "unverified") return '<span class="chip chip--warn">' + icon("alert") + "Not verified</span>";
    return '<span class="chip chip--skip">' + icon("skip") + "Skipped</span>";
  }
  function taskRow(o) {
    var t = o.task, r = o.result;
    return '<a class="trow' + (r ? " is-" + r.status : "") + (t.important ? " is-important" : "") + '" href="#/task/' + encodeURIComponent(o.key) + '">' +
      '<span class="trow__time">' + (t.time ? P.time(t.time).replace(" ", "<small>") + "</small>" : "<small>Any time</small>") + "</span>" +
      '<span class="trow__dot">' + icon(r && r.status === "done" ? "check" : r && r.status === "unverified" ? "alert" : r ? "skip" : P.PROOF[t.proof.type].icon) + "</span>" +
      '<span class="trow__body"><strong>' + esc(t.title) + "</strong>" + statusChip(o) + (t.repeat && t.repeat !== "none" ? '<span class="trow__rep">' + icon("repeat") + esc(P.REPEAT[t.repeat]) + "</span>" : "") + "</span>" +
      icon("chev-r", "trow__go") + "</a>";
  }
  function findOcc(key) {
    var i = key.lastIndexOf("@"), id = key.slice(0, i), iso = key.slice(i + 1), t = P.tasks.get(id);
    return t ? { task: t, date: iso, key: key, result: P.results.get(key) } : null;
  }
  P.findOcc = findOcc;

  /* ======================================================================
     ONBOARDING
     ====================================================================== */
  P.views.welcome = function () {
    var s = P.settings.get();
    mount('<section class="welcome">' +
      '<svg class="welcome__logo" aria-hidden="true"><use href="#i-logo"/></svg>' +
      "<h1>Paalala</h1><p class=\"tagline\">Remind. Do. Prove.</p>" +
      '<ul class="features"><li>' + icon("bell") + "<span><b>Reminds you</b> at the right time — just a buzz during school or work.</span></li>" +
      "<li>" + icon("camera") + "<span><b>Asks for proof</b> — a photo, your location, a timer or a checklist.</span></li>" +
      "<li>" + icon("moon") + "<span><b>Checks in before you sleep</b> — what's done, what moves to tomorrow.</span></li></ul>" +
      '<form class="card form" data-submit="welcome">' +
      '<label class="field"><span>What should we call you?</span><input class="input" name="name" placeholder="e.g. Kim" value="' + esc(s.name) + '" autocomplete="given-name"></label>' +
      '<div class="grid2"><label class="field"><span>' + icon("briefcase") + "School/work starts</span><input class=\"input\" type=\"time\" name=\"from\" value=\"" + s.quiet.from + '"></label>' +
      '<label class="field"><span>' + icon("briefcase") + "and ends</span><input class=\"input\" type=\"time\" name=\"to\" value=\"" + s.quiet.to + '"></label></div>' +
      '<p class="fine">During these hours (Mon–Fri) Paalala only buzzes and pops up — no sound.</p>' +
      '<label class="field"><span>' + icon("moon") + "Bedtime check-in</span><input class=\"input\" type=\"time\" name=\"bedtime\" value=\"" + s.bedtime + '"></label>' +
      '<button class="btn btn--primary btn--block btn--lg" type="submit">Let\'s start ' + icon("arrow") + "</button></form>" +
      '<p class="fine center">Everything stays on your phone. Made by K &amp; A Studios.</p></section>', "");
  };
  P.submits.welcome = function (f) {
    P.alarm.unlock();
    var s = P.settings.get();
    s.name = f.name.value.trim(); s.quiet.from = f.from.value || "07:00"; s.quiet.to = f.to.value || "16:00"; s.bedtime = f.bedtime.value || "21:30"; s.onboarded = true;
    P.settings.set(s);
    askNotifications(function () { P.router.go("today", true); });
  };
  function askNotifications(done) {
    if (window.Notification && Notification.permission === "default") Notification.requestPermission().then(function () { done && done(); });
    else done && done();
  }

  /* ======================================================================
     TODAY
     ====================================================================== */
  P.views.today = function () {
    var s = P.settings.get(), iso = P.today(), sum = P.results.summary(iso), streak = P.results.streak();
    var done = sum.proven + sum.unverified, pct = sum.total ? done / sum.total : 0;
    var open = sum.list.filter(function (o) { return !o.result; }), fin = sum.list.filter(function (o) { return o.result; });
    var now = new Date(), next = open.filter(function (o) { return o.task.time; })[0];
    var ups = P.events.upcoming(14).slice(0, 4);
    var quiet = P.alarm.isQuiet();
    var html =
      '<section class="hero">' +
      '<div class="hero__top"><div><p class="hero__date">' + esc(P.date(iso, true)) + "</p><h1>" + esc(P.greeting()) + (s.name ? ", " + esc(s.name) : "") + "!</h1></div>" +
      '<div class="hero__btns"><a class="icon-btn icon-btn--glass" href="#/help" aria-label="Help and assistant">' + icon("chat") + '</a><a class="icon-btn icon-btn--glass" href="#/settings" aria-label="Settings">' + icon("gear") + "</a></div></div>" +
      '<div class="hero__row">' + ring(pct, done + "/" + sum.total, "done today") +
      '<div class="hero__stats"><p><span class="flame">' + icon("flame") + "</span><b>" + streak + "</b> day streak</p>" +
      "<p>" + icon("check") + "<b>" + sum.proven + "</b> proven</p>" +
      (sum.unverified ? "<p>" + icon("alert") + "<b>" + sum.unverified + "</b> not verified</p>" : "") +
      (quiet ? '<p class="hero__quiet">' + icon("vibrate") + "Quiet hours: buzz only</p>" : "") + "</div></div></section>" +
      P.smartBox() +
      (state.missed.length ? '<div class="missed">' + icon("alert") + "<div><strong>Missed while away</strong>" + state.missed.map(function (o) {
        return '<a href="#/task/' + encodeURIComponent(o.key) + '">' + esc(o.task.title) + " · " + P.time(o.task.time) + "</a>";
      }).join("") + "</div></div>" : "") +
      (next ? '<a class="next" href="#/task/' + encodeURIComponent(next.key) + '"><span class="next__label">' + (P.at(iso, next.task.time) < now ? "Overdue" : "Next up") + "</span>" +
        "<strong>" + esc(next.task.title) + "</strong><span>" + P.time(next.task.time) + " · prove with " + esc(P.PROOF[next.task.proof.type].short.toLowerCase()) + "</span>" +
        '<span class="next__cta">Prove it ' + icon("arrow") + "</span></a>" : "") +
      '<section class="sec"><div class="sec__head"><h2>To do</h2><a class="link" href="#/add">' + icon("plus") + "Add</a></div>" +
      (open.length ? '<div class="list">' + open.map(taskRow).join("") + "</div>" :
        sum.total ? '<div class="allgood">' + icon("party") + "<p><b>All done for today!</b> Ang galing mo.</p></div>" :
        empty("list", "Nothing planned today", "Add a task and choose how you'll prove it's done.", '<a class="btn btn--primary" href="#/add">' + icon("plus") + "Add a task</a>")) + "</section>" +
      (fin.length ? '<section class="sec"><div class="sec__head"><h2>Finished</h2></div><div class="list">' + fin.map(taskRow).join("") + "</div></section>" : "") +
      (ups.length ? '<section class="sec"><div class="sec__head"><h2>Coming up</h2><a class="link" href="#/calendar">Calendar</a></div><div class="ev-strip">' + ups.map(function (u) {
        var ty = P.EVENT_TYPES[u.ev.type] || P.EVENT_TYPES.other;
        return '<a class="ev-card ev--' + esc(u.ev.type) + '" href="#/calendar?d=' + u.date + '">' + icon(ty.icon) + "<strong>" + esc(u.ev.title) + "</strong><small>" +
          (u.inDays === 0 ? "Today" : u.inDays === 1 ? "Tomorrow" : "In " + u.inDays + " days") + " · " + esc(P.date(u.date)) + "</small></a>";
      }).join("") + "</div></section>" : "") +
      templatesBlock();
    mount(html, "today");
  };
  var TEMPLATES = [
    { title: "Wash the dishes", time: "19:30", proof: { type: "photo", kind: "dishes" }, icon: "camera" },
    { title: "Study for 30 minutes", time: "18:00", proof: { type: "timer", minutes: 30 }, icon: "timer" },
    { title: "Finish homework", time: "17:00", proof: { type: "text" }, icon: "doc" },
    { title: "Clean my room", time: "09:00", proof: { type: "beforeafter" }, icon: "compare" },
    { title: "Pack my school bag", time: "21:00", proof: { type: "checklist", items: ["ID", "Notebooks", "Charger", "Umbrella"] }, icon: "list" },
    { title: "Go to the gym", time: "06:00", proof: { type: "location" }, icon: "pin" },
    { title: "Take my medicine", time: "08:00", proof: { type: "none" }, icon: "pill", repeat: "daily" },
  ];
  function templatesBlock() {
    return '<section class="sec"><div class="sec__head"><h2>Quick add</h2></div>' + P.packsBlock() + '<div class="templates">' + TEMPLATES.map(function (t, i) {
      return '<button class="tpl" type="button" data-action="template" data-i="' + i + '">' + icon(t.icon) + "<span>" + esc(t.title) + "</span></button>";
    }).join("") + "</div></section>";
  }
  P.actions.template = function (el) {
    var t = TEMPLATES[Number(el.dataset.i)];
    state.draft = { title: t.title, time: t.time, date: P.today(), repeat: t.repeat || "none", remind: 10, important: false, notes: "", proof: JSON.parse(JSON.stringify(t.proof)) };
    P.router.go("add?tpl=1");
  };

  /* ======================================================================
     ADD / EDIT TASK
     ====================================================================== */
  function blankDraft(iso) {
    var d = new Date(); d.setMinutes(Math.ceil((d.getMinutes() + 10) / 15) * 15, 0, 0);
    return { title: "", notes: "", date: iso || P.today(), time: P.pad(d.getHours()) + ":" + P.pad(d.getMinutes()), repeat: "none", remind: 10, important: false, proof: { type: "photo", kind: "other" } };
  }
  P.views.add = function (r) {
    if (!(r.query.tpl && state.draft)) state.draft = blankDraft(r.query.d);
    renderForm(false);
  };
  P.views.edit = function (r) {
    var t = P.tasks.get(r.param);
    if (!t) return P.router.go("today", true);
    state.draft = JSON.parse(JSON.stringify(t));
    renderForm(true);
  };
  function renderForm(editing) {
    var d = state.draft, pf = d.proof;
    var html = head(editing ? "Edit task" : "New task", "Remind. Do. Prove.", { back: true }) +
      '<form class="card form" data-submit="task" novalidate>' +
      '<label class="field"><span>What do you need to do?</span><input class="input input--lg" name="title" data-input="draft" placeholder="e.g. Wash the dishes" value="' + esc(d.title) + '" required autofocus></label>' +
      '<div class="grid2"><label class="field"><span>' + icon("calendar") + 'Date</span><input class="input" type="date" name="date" data-input="draft" value="' + d.date + '"></label>' +
      '<label class="field"><span>' + icon("clock") + 'Time</span><input class="input" type="time" name="time" data-input="draft" value="' + esc(d.time || "") + '"></label></div>' +
      '<div class="grid2"><label class="field"><span>' + icon("repeat") + 'Repeat</span><select class="input" name="repeat" data-input="draft">' + Object.keys(P.REPEAT).filter(function (k) { return k !== "yearly"; }).map(function (k) {
        return '<option value="' + k + '"' + (d.repeat === k ? " selected" : "") + ">" + P.REPEAT[k] + "</option>";
      }).join("") + "</select></label>" +
      '<label class="field"><span>' + icon("bell") + 'Heads-up</span><select class="input" name="remind" data-input="draft">' + [[0, "None"], [5, "5 min before"], [10, "10 min before"], [15, "15 min before"], [30, "30 min before"], [60, "1 hour before"]].map(function (o) {
        return '<option value="' + o[0] + '"' + (Number(d.remind) === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
      }).join("") + "</select></label></div>" +
      '<label class="switch"><span><strong>' + icon("star") + " Important</strong><small>Stronger buzz, even during school or work hours</small></span><input type=\"checkbox\" name=\"important\" data-input=\"draft\"" + (d.important ? " checked" : "") + '><span class="switch__ui"></span></label>' +
      '<div class="field"><span>' + icon("shield") + "How will you prove it?</span>" +
      '<div class="proof-pick">' + Object.keys(P.PROOF).map(function (k) {
        var x = P.PROOF[k];
        return '<label class="pp"><input type="radio" name="ptype" value="' + k + '"' + (pf.type === k ? " checked" : "") + ' data-input="ptype"><span>' + icon(x.icon) + "<b>" + esc(x.short) + "</b></span></label>";
      }).join("") + '</div><p class="fine" id="pdesc">' + esc(P.PROOF[pf.type].desc) + "</p></div>" +
      '<div id="pconf">' + proofConfig(d) + "</div>" +
      '<label class="field"><span>Notes (optional)</span><textarea class="input" name="notes" rows="2" data-input="draft" placeholder="Details, links, reminders to self">' + esc(d.notes || "") + "</textarea></label>" +
      '<p class="form__error" role="alert" hidden></p>' +
      '<button class="btn btn--primary btn--block btn--lg" type="submit">' + icon("check") + (editing ? "Save changes" : "Add task") + "</button>" +
      (editing ? '<button class="btn btn--ghost btn--block danger" type="button" data-action="task-delete" data-id="' + d.id + '">' + icon("trash") + "Delete task</button>" : "") +
      "</form>";
    mount(html, "add");
  }
  function proofConfig(d) {
    var pf = d.proof;
    if (pf.type === "photo") {
      if (!pf.kind || pf.kind === "other") pf.kind = P.guessPhotoKind(d.title);
      return '<div class="pconf"><label class="field"><span>The photo should show</span><select class="input" name="kind" data-input="pconf">' + Object.keys(P.PHOTO_KINDS).map(function (k) {
        return '<option value="' + k + '"' + (pf.kind === k ? " selected" : "") + ">" + esc(P.PHOTO_KINDS[k].label) + "</option>";
      }).join("") + "</select></label>" +
        '<label class="field"><span>Extra things to look for <em>optional</em></span><input class="input" name="keywords" data-input="pconf" placeholder="e.g. bicycle, umbrella" value="' + esc(pf.keywords || "") + '"></label>' + liveSwitch(pf) +
        ((pf.learned || []).length ? '<p class="fine">Learned from your confirmed photos: ' + esc(pf.learned.slice(-6).join(", ")) + ' <button class="link" type="button" data-action="forget-learned">Forget</button></p>' : "") + "</div>";
    }
    if (pf.type === "text") return '<div class="pconf"><label class="field"><span>Words that should appear <em>optional</em></span><input class="input" name="keywords" data-input="pconf" placeholder="e.g. Math, Quiz 3" value="' + esc(pf.keywords || "") + '"></label><p class="fine">Leave empty and we check for words from the task name, or any written work.</p>' + liveSwitch(pf) + "</div>";
    if (pf.type === "beforeafter") return '<div class="pconf"><p class="fine">Take a BEFORE photo when you start and an AFTER photo from the same spot when you finish.</p>' + liveSwitch(pf) + "</div>";
    if (pf.type === "location") {
      var pl = pf.place;
      return '<div class="pconf">' + (pl ? '<div class="place">' + icon("pin") + "<div><strong>" + esc(pl.label || "Saved place") + "</strong><small>Within " + (pl.radius || 150) + " m · " + pl.lat.toFixed(4) + ", " + pl.lng.toFixed(4) + "</small></div></div>" : "") +
        '<label class="field"><span>Place name</span><input class="input" name="plabel" data-input="pconf" placeholder="e.g. Anytime Fitness, School" value="' + esc(pl && pl.label || "") + '"></label>' +
        '<button class="btn btn--ghost btn--block" type="button" data-action="use-here">' + icon("locate") + (pl ? "Update to where I am now" : "Use where I am now") + "</button>" +
        '<label class="field"><span>Allowed distance</span><select class="input" name="radius" data-input="pconf">' + [75, 150, 300, 500].map(function (m) {
          return '<option value="' + m + '"' + ((pl && pl.radius || 150) === m ? " selected" : "") + ">" + m + " m</option>";
        }).join("") + "</select></label><p class=\"fine\">Save the place while you're there (or near it). Later you prove it by being within this distance.</p></div>";
    }
    if (pf.type === "timer") return '<div class="pconf"><label class="field"><span>Focus minutes</span><input class="input" type="number" min="1" max="240" name="minutes" data-input="pconf" value="' + (pf.minutes || 25) + '"></label></div>';
    if (pf.type === "checklist") return '<div class="pconf"><label class="field"><span>Items (one per line)</span><textarea class="input" rows="4" name="items" data-input="pconf" placeholder="ID&#10;Notebook&#10;Charger">' + esc((pf.items || []).join("\n")) + "</textarea></label></div>";
    return "";
  }
  function liveSwitch(pf) {
    return '<label class="switch"><span><strong>' + icon("camera") + ' New photo only</strong><small>Photos must be taken now — old gallery photos are refused</small></span><input type="checkbox" name="live" data-input="pconf"' + (pf.live ? " checked" : "") + '><span class="switch__ui"></span></label>';
  }
  P.actions["forget-learned"] = function () { state.draft.proof.learned = []; $("#pconf").innerHTML = proofConfig(state.draft); P.toast("Forgotten", "Paalala will use the standard check again.", "undo"); };
  P.inputs.draft = function (el) {
    var d = state.draft;
    d[el.name] = el.type === "checkbox" ? el.checked : el.value;
    if (el.name === "title" && d.proof.type === "photo") {
      var g = P.guessPhotoKind(el.value), sel = $('[name="kind"]');
      if (sel && g !== "other" && !d.proof.kindTouched) { sel.value = g; d.proof.kind = g; }
    }
  };
  P.inputs.ptype = function (el) {
    var d = state.draft;
    d.proof = Object.assign({ type: el.value }, el.value === d.proof.type ? d.proof : {}, { type: el.value });
    if (el.value === "photo") d.proof.kind = P.guessPhotoKind(d.title);
    $("#pdesc").textContent = P.PROOF[el.value].desc;
    $("#pconf").innerHTML = proofConfig(d);
  };
  P.inputs.pconf = function (el) {
    var pf = state.draft.proof;
    if (el.name === "kind") { pf.kind = el.value; pf.kindTouched = true; }
    else if (el.name === "live") pf.live = el.checked;
    else if (el.name === "keywords") pf.keywords = el.value;
    else if (el.name === "minutes") pf.minutes = Math.max(1, Math.min(240, Number(el.value) || 25));
    else if (el.name === "items") pf.items = el.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
    else if (el.name === "plabel") { pf.place = pf.place || null; pf.pendingLabel = el.value; if (pf.place) pf.place.label = el.value; }
    else if (el.name === "radius") { pf.pendingRadius = Number(el.value); if (pf.place) pf.place.radius = Number(el.value); }
  };
  P.actions["use-here"] = function (el) {
    if (!navigator.geolocation) return P.toast("Location not available", "", "alert", "warn");
    el.disabled = true; el.innerHTML = '<span class="spinner"></span>Finding you…';
    navigator.geolocation.getCurrentPosition(function (pos) {
      var pf = state.draft.proof;
      pf.place = { lat: pos.coords.latitude, lng: pos.coords.longitude, label: pf.pendingLabel || (pf.place && pf.place.label) || "", radius: pf.pendingRadius || (pf.place && pf.place.radius) || 150 };
      $("#pconf").innerHTML = proofConfig(state.draft);
      P.toast("Place saved", "Accurate to about " + Math.round(pos.coords.accuracy) + " m.", "pin");
    }, function (err) {
      el.disabled = false; el.innerHTML = icon("locate") + "Use where I am now";
      P.toast("Couldn't get your location", err.code === 1 ? "Allow location for Paalala in your browser settings." : "Try again.", "alert", "warn");
    }, { enableHighAccuracy: true, timeout: 20000 });
  };
  P.submits.task = function (f) {
    var d = state.draft, err = $(".form__error", f);
    var bad = !d.title.trim() ? "Please type what you need to do." :
      d.proof.type === "location" && !d.proof.place ? "Tap “Use where I am now” to save the place for this task." :
      d.proof.type === "checklist" && !(d.proof.items || []).length ? "Add at least one checklist item." : "";
    if (bad) { err.textContent = bad; err.hidden = false; err.scrollIntoView({ block: "center" }); return; }
    d.title = d.title.trim(); d.remind = Number(d.remind) || 0;
    delete d.proof.pendingLabel; delete d.proof.pendingRadius; delete d.proof.kindTouched;
    var t = P.tasks.save(d);
    state.draft = null;
    P.toast("Task saved", (t.time ? P.rel(t.date) + " at " + P.time(t.time) : P.rel(t.date)) + " · prove with " + P.PROOF[t.proof.type].short.toLowerCase(), "check");
    askNotifications();
    P.router.go(t.date === P.today() ? "today" : "calendar?d=" + t.date, true);
  };
  P.actions["task-delete"] = function (el) {
    P.sheet.open("Delete this task?", '<p class="muted">This removes the task' + (state.draft && state.draft.repeat !== "none" ? " and all its repeats" : "") + ", and its proof photos.</p>" +
      '<div class="row-actions"><button class="btn btn--danger" type="button" data-action="task-delete-yes" data-id="' + esc(el.dataset.id) + '">' + icon("trash") + 'Delete</button><button class="btn btn--ghost" type="button" data-action="close-sheet">Cancel</button></div>');
  };
  P.actions["task-delete-yes"] = function (el) { P.tasks.remove(el.dataset.id); P.sheet.close(true); P.toast("Task deleted", "", "trash"); P.router.go("today", true); };

  /* ======================================================================
     TASK DETAIL + PROOF
     ====================================================================== */
  P.views.task = function (r) {
    var o = findOcc(r.param);
    if (!o) { mount(head("Task", "", { back: true }) + empty("list", "Task not found", "It may have been deleted.", '<a class="btn btn--primary" href="#/today">Back to today</a>'), ""); return; }
    var t = o.task, res = o.result, pf = P.PROOF[t.proof.type], pr = res && res.proof;
    var html = head(esc(t.title), esc(P.rel(o.date)) + (t.time ? " · " + P.time(t.time) : "") + (t.repeat !== "none" ? " · " + esc(P.REPEAT[t.repeat]) : ""), { back: true,
      right: '<a class="icon-btn" href="#/edit/' + encodeURIComponent(t.id) + '" aria-label="Edit">' + icon("edit") + "</a>" }) +
      '<div class="card proof-card"><div class="proof-card__top"><span class="proof-ic">' + icon(pf.icon) + "</span><div><small>Proof</small><strong>" + esc(pf.label) + "</strong>" +
      "<p>" + esc(proofHint(t)) + "</p></div></div>" +
      (res ? resultBlock(o) : "") +
      '<div class="proof-actions">' +
      (!res || res.status !== "done" ? '<button class="btn btn--primary btn--lg btn--block" type="button" data-action="prove" data-key="' + esc(o.key) + '">' + icon(pf.icon) + (t.proof.type === "none" ? "Mark as done" : res ? "Prove it again" : "Prove it") + "</button>" : "") +
      (res ? '<button class="btn btn--ghost btn--block" type="button" data-action="undo-result" data-key="' + esc(o.key) + '">' + icon("undo") + "Undo — mark as not done</button>" :
        '<div class="row-actions">' +
        (t.proof.type !== "none" ? '<button class="btn btn--ghost" type="button" data-action="done-noproof" data-key="' + esc(o.key) + '">' + icon("alert") + "Done, no proof</button>" : "") +
        '<button class="btn btn--ghost" type="button" data-action="move-tomorrow" data-key="' + esc(o.key) + '">' + icon("arrow") + "Tomorrow</button>" +
        '<button class="btn btn--ghost" type="button" data-action="skip-today" data-key="' + esc(o.key) + '">' + icon("skip") + "Skip</button></div>") +
      "</div></div>" +
      (t.notes ? '<div class="card"><h3 class="h3">' + icon("note") + " Notes</h3><p class=\"pre\">" + esc(t.notes) + "</p></div>" : "") +
      '<div class="card"><h3 class="h3">' + icon("bell") + " Reminders</h3><ul class=\"facts\">" +
      "<li>" + icon("clock") + (t.time ? "Rings at " + P.time(t.time) : "No time set — it shows in your list and the night check-in") + "</li>" +
      (t.remind ? "<li>" + icon("bell") + "Heads-up " + P.dur(t.remind) + " before</li>" : "") +
      "<li>" + icon("repeat") + "If not proven, asks again every " + P.settings.get().followUp + " min (3 times)</li>" +
      "<li>" + icon("vibrate") + (t.important ? "Important: strong buzz during school/work" : "During school/work hours: buzz only") + "</li></ul></div>";
    mount(html, "");
    if (r.query.prove && (!res || res.status !== "done")) setTimeout(function () { P.prove(o.key); }, 150);
  };
  function proofHint(t) {
    var pf = t.proof;
    if (pf.type === "photo") return "Photo of: " + (P.PHOTO_KINDS[pf.kind] || P.PHOTO_KINDS.other).label.toLowerCase() + (pf.keywords ? " (" + pf.keywords + ")" : "");
    if (pf.type === "text") return pf.keywords ? "Should include: " + pf.keywords : "A clear photo of your written work";
    if (pf.type === "location") return "Be within " + (pf.place && pf.place.radius || 150) + " m of " + (pf.place && pf.place.label || "the saved place");
    if (pf.type === "timer") return "Focus for " + P.dur(pf.minutes || 25) + " with Paalala open";
    if (pf.type === "checklist") return (pf.items || []).length + " items: " + (pf.items || []).slice(0, 4).join(", ") + ((pf.items || []).length > 4 ? "…" : "");
    if (pf.type === "beforeafter") return "Before and after photos from the same spot";
    return P.PROOF[pf.type].desc;
  }
  function resultBlock(o) {
    var r = o.result, pr = r.proof || {};
    var cls = r.status === "done" ? "ok" : r.status === "unverified" ? "warn" : "skip";
    var title = r.status === "done" ? "Proven ✓" : r.status === "unverified" ? "Done — not verified" : "Skipped";
    return '<div class="verdict verdict--' + cls + '">' + icon(r.status === "done" ? "check" : r.status === "unverified" ? "alert" : "skip") +
      "<div><strong>" + title + "</strong><p>" + esc(pr.why || (r.status === "skipped" ? "You skipped this one." : "")) + "</p>" +
      (pr.text ? '<p class="ocr">“' + esc(pr.text.slice(0, 140)) + (pr.text.length > 140 ? "…" : "") + "”</p>" : "") +
      "<small>" + new Date(r.at).toLocaleString("en-PH", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + "</small></div></div>" +
      ((pr.photos || []).length ? '<div class="shots">' + pr.photos.map(function (id, i) {
        return '<figure class="shot"><img alt="Proof photo" data-photo-id="' + esc(id) + '">' + (pr.type === "beforeafter" ? "<figcaption>" + (i ? "After" : "Before") + "</figcaption>" : "") + "</figure>";
      }).join("") + "</div>" : "");
  }
  P.actions["done-noproof"] = function (el) {
    var o = findOcc(el.dataset.key);
    P.results.set(o.key, { status: "unverified", proof: { type: o.task.proof.type, verified: false, why: "Marked done without proof." } });
    P.alarm.stop(); P.toast("Marked done", "Saved as not verified.", "alert", "warn"); P.router.resolve();
  };
  P.actions["skip-today"] = function (el) { var o = findOcc(el.dataset.key); P.results.set(o.key, { status: "skipped" }); P.alarm.stop(); P.toast("Skipped", "", "skip"); P.router.resolve(); };
  P.actions["move-tomorrow"] = function (el) {
    var o = findOcc(el.dataset.key), to = P.addDays(o.date, 1);
    P.tasks.moveTo(o.task, o.date, to); P.alarm.stop();
    P.toast("Moved to tomorrow", o.task.title, "arrow");
    if (P.router.parse().name === "task") P.router.go("today", true); else P.router.resolve();
  };
  P.actions["undo-result"] = function (el) { P.results.clear(el.dataset.key); P.toast("Marked as not done", "", "undo"); P.router.resolve(); };

  /* ---------- the proof flow (bottom sheet) ---------- */
  P.actions.prove = function (el) { P.prove(el.dataset.key); };
  P.prove = function (key) {
    var o = findOcc(key);
    if (!o) return;
    P.alarm.stop();
    var type = o.task.proof.type;
    if (type === "none") { finish(o, { verified: true, checked: true, why: "Marked as done." }, {}); return; }
    state.proof = { key: key, photos: [], ages: [], hints: [], items: (o.task.proof.items || []).map(function () { return false; }) };
    P.proof.preload(type);
    var drafts = P.store.get("before", {});
    if (type === "beforeafter" && drafts[key]) P.photos.get(drafts[key]).then(function (src) { if (src) { state.proof.photos[0] = src; renderProof(o); } });
    renderProof(o);
  };
  function renderProof(o) {
    var t = o.task, type = t.proof.type, st = state.proof, body = "";
    var shot = function (i, label) {
      var src = st.photos[i];
      var hint = st.hints[i];
      return '<div class="snapbox"><label class="snap' + (src ? " has-photo" : "") + '">' + (src ? '<img src="' + src + '" alt="">' : icon("camera") + "<b>" + label + "</b><small>Tap to open the camera</small>") +
        '<input type="file" accept="image/*" capture="environment" data-input="snap" data-i="' + i + '" hidden></label>' +
        (hint ? '<p class="hint">' + icon("alert") + esc(hint) + "</p>" : "") + "</div>";
    };
    if (type === "photo" || type === "text") {
      body = '<p class="muted">' + esc(type === "photo" ? "Take a photo showing: " + (P.PHOTO_KINDS[t.proof.kind] || P.PHOTO_KINDS.other).label.toLowerCase() + "." : "Take a clear, close photo of your written work in good light.") + "</p>" + shot(0, "Take photo");
    } else if (type === "beforeafter") {
      body = '<p class="muted">Take both photos from the same spot. You can take BEFORE now and come back for AFTER.</p><div class="snaps">' + shot(0, "Before") + shot(1, "After") + "</div>" +
        (st.photos[0] && !st.photos[1] ? '<button class="btn btn--ghost btn--block" type="button" data-action="save-before">' + icon("clock") + "Save BEFORE, finish later</button>" : "");
    } else if (type === "location") {
      body = '<div class="loc-big">' + icon("pin") + "<p>Prove you're at <b>" + esc(t.proof.place && t.proof.place.label || "the place") + "</b>.</p></div>";
    } else if (type === "timer") {
      var need = (t.proof.minutes || 25) * 60, left = st.left == null ? need : st.left;
      body = '<div class="timer"><div class="timer__clock" id="timer-clock">' + fmtSec(left) + "</div><p class=\"muted\" id=\"timer-note\">" + (st.running ? "Keep Paalala open. Switching apps pauses the timer." : "Focus for " + P.dur(t.proof.minutes || 25) + ".") + "</p>" +
        '<button class="btn btn--' + (st.running ? "ghost" : "primary") + ' btn--lg btn--block" type="button" data-action="timer-toggle">' + icon(st.running ? "pause" : "play") + (st.running ? "Pause" : left < need ? "Resume" : "Start focus") + "</button></div>";
    } else if (type === "checklist") {
      body = '<div class="checks">' + (t.proof.items || []).map(function (it, i) {
        return '<label class="check"><input type="checkbox" data-input="check-item" data-i="' + i + '"' + (st.items[i] ? " checked" : "") + "><span>" + icon("check") + "</span>" + esc(it) + "</label>";
      }).join("") + "</div>";
    }
    var ready = type === "location" || type === "checklist" ? true : type === "timer" ? false : type === "beforeafter" ? !!(st.photos[0] && st.photos[1]) : !!st.photos[0];
    var cta = type === "timer" ? "" : '<button class="btn btn--primary btn--lg btn--block" type="button" data-action="proof-check"' + (ready ? "" : " disabled") + ">" + icon("shield") + (type === "location" ? "Check my location" : type === "checklist" ? "Done" : "Check my proof") + "</button>";
    P.sheet.open("Prove it: " + t.title, '<div class="prove">' + body + '<div id="proof-out"></div>' + cta + "</div>", { size: "tall", onClose: function () { stopTimer(); } });
  }
  P.inputs.snap = function (el) {
    var f = el.files && el.files[0];
    if (!f) return;
    var i = Number(el.dataset.i);
    state.proof.ages[i] = f.lastModified ? Math.max(0, Date.now() - f.lastModified) : 0;
    P.readImage(f, 900, 0.78).then(function (src) {
      state.proof.photos[i] = src;
      return P.proof.quality(src).then(function (q) {
        state.proof.hints[i] = q.dark ? "Looks too dark — turn on a light or move to a brighter spot." : q.bright ? "Too bright — avoid pointing at a lamp or the sun." : q.blurry ? "Looks blurry — hold steady and tap to focus." : "";
      }, function () {});
    }).then(function () { renderProof(findOcc(state.proof.key)); })
      .catch(function (e) { P.toast("Photo not added", e.message, "alert", "warn"); });
  };
  P.inputs["check-item"] = function (el) { state.proof.items[Number(el.dataset.i)] = el.checked; };
  P.actions["save-before"] = function () {
    var key = state.proof.key, id = "before_" + P.uid();
    P.photos.put(id, state.proof.photos[0]).then(function () {
      var b = P.store.get("before", {}); b[key] = id; P.store.set("before", b);
      P.sheet.close(true); P.toast("BEFORE photo saved", "Come back and take the AFTER photo when you're done.", "camera");
    });
  };
  P.actions["proof-check"] = function (el) {
    var o = findOcc(state.proof.key), out = $("#proof-out");
    el.disabled = true;
    out.innerHTML = '<div class="checking"><span class="spinner spinner--lg"></span><strong>' + checkingText(o.task.proof.type) + "</strong><small>Checking happens on your phone.</small></div>";
    var input = { photos: state.proof.photos.filter(Boolean), ages: state.proof.ages.filter(function (a, i) { return state.proof.photos[i]; }), items: state.proof.items, minutes: state.proof.done };
    P.proof.check(o.task, input, o.key).then(function (res) {
      state.proof.last = res;
      if (res.verified) { finish(o, res, input); return; }
      el.disabled = false;
      out.innerHTML = '<div class="verdict verdict--' + (res.partial ? "warn" : res.checked ? "bad" : "warn") + '">' + icon(res.checked && !res.partial ? "x" : "alert") + "<div><strong>" + (res.partial ? "Almost!" : res.checked ? "Not quite" : "Couldn't check") + "</strong><p>" + esc(res.why) + "</p>" +
        (res.seen && res.seen.length ? "<small>We see: " + esc(res.seen.join(", ")) + "</small>" : "") + "</div></div>" +
        '<div class="row-actions">' + (o.task.proof.type === "photo" && res.checked && res.seen && res.seen.length ? '<button class="btn btn--ghost" type="button" data-action="proof-teach">' + icon("check") + "It's correct — teach Paalala</button>" : "") +
        (res.reused || res.old ? "" : '<button class="btn btn--ghost" type="button" data-action="proof-anyway">' + icon("alert") + "Save anyway (not verified)</button>") + "</div>";
      el.innerHTML = icon("refresh") + "Try again";
    });
  };
  function checkingText(type) {
    return type === "photo" ? "Looking at your photo…" : type === "text" ? "Reading your written work…" : type === "beforeafter" ? "Comparing before and after…" : type === "location" ? "Checking where you are…" : "Checking…";
  }
  P.actions["proof-teach"] = function () {
    var o = findOcc(state.proof.key), last = state.proof.last || {};
    P.proof.learn(o.task, last.seen);
    o = findOcc(state.proof.key);
    var res = Object.assign({}, last, { verified: true, taught: true, why: "Confirmed by you. Paalala will recognize photos like this next time." });
    finish(o, res, { photos: state.proof.photos.filter(Boolean), items: state.proof.items });
  };
  P.actions["proof-anyway"] = function () {
    var o = findOcc(state.proof.key), res = Object.assign({}, state.proof.last, { verified: false });
    finish(o, res, { photos: state.proof.photos.filter(Boolean), items: state.proof.items, minutes: state.proof.done });
  };
  function finish(o, res, input) {
    P.proof.save(o, res, input).then(function (r) {
      var b = P.store.get("before", {}); if (b[o.key]) { P.photos.del(b[o.key]); delete b[o.key]; P.store.set("before", b); }
      P.alarm.stop();
      P.sheet.close(true);
      celebrate(r.status === "done");
      P.toast(r.status === "done" ? "Proven! Tapos na ✓" : "Saved as not verified", r.status === "done" ? (res.why || "") : "Next time, try a clearer proof.", r.status === "done" ? "check" : "alert", r.status === "done" ? "" : "warn");
      P.router.resolve();
    });
  }
  function celebrate(ok) {
    if (!ok || P.reduceMotion) return;
    var c = document.createElement("div"); c.className = "confetti";
    for (var i = 0; i < 26; i++) { var s = document.createElement("i"); s.style.setProperty("--x", (Math.random() * 100) + "vw"); s.style.setProperty("--d", (Math.random() * 0.4) + "s"); s.style.setProperty("--h", Math.floor(Math.random() * 360)); c.appendChild(s); }
    document.body.appendChild(c); setTimeout(function () { c.remove(); }, 1800);
  }

  /* ---------- focus timer (only counts while Paalala is visible) ---------- */
  function fmtSec(s) { s = Math.max(0, Math.round(s)); return P.pad(Math.floor(s / 60)) + ":" + P.pad(s % 60); }
  function stopTimer() { if (state.timer) { clearInterval(state.timer); state.timer = null; } if (state.proof) state.proof.running = false; }
  P.actions["timer-toggle"] = function () {
    var st = state.proof, o = findOcc(st.key), need = (o.task.proof.minutes || 25) * 60;
    if (st.running) { stopTimer(); renderProof(o); return; }
    st.left = st.left == null ? need : st.left; st.running = true;
    var last = Date.now();
    renderProof(o);
    state.timer = setInterval(function () {
      var now = Date.now();
      if (document.hidden) { last = now; return; } // paused while away
      st.left -= (now - last) / 1000; last = now;
      var c = $("#timer-clock"); if (c) c.textContent = fmtSec(st.left);
      if (st.left <= 0) {
        stopTimer(); st.done = o.task.proof.minutes || 25;
        P.alarm.preview(P.settings.get().sound);
        P.proof.check(o.task, { minutes: st.done }, o.key).then(function (res) { finish(o, res, { minutes: st.done }); });
      }
    }, 500);
  };
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && state.timer) { var n = $("#timer-note"); if (n) n.textContent = "Paused while you were away — come back to continue."; }
  });

  /* ======================================================================
     ALARM SCREEN (called by alarm.js)
     ====================================================================== */
  P.ui = {
    alarm: function (o, opts) {
      var layer = $("#alarm");
      var follow = opts.kind === "follow";
      layer.innerHTML = '<div class="alarm__panel' + (opts.quiet ? " is-quiet" : "") + '" role="alertdialog" aria-labelledby="alarm-title">' +
        '<div class="alarm__bell">' + icon(opts.quiet ? "vibrate" : "bell") + "</div>" +
        "<small>" + (follow ? "Tapos na ba?" : o.task.time ? P.time(o.task.time) : "Paalala") + (opts.quiet ? " · quiet hours" : "") + "</small>" +
        '<h2 id="alarm-title">' + esc(o.task.title) + "</h2>" +
        "<p>" + (follow ? "Did you finish? Send your proof to check it off." : "Prove it with " + esc(P.PROOF[o.task.proof.type].short.toLowerCase()) + " when you're done.") + "</p>" +
        (opts.strict ? '<p class="alarm__strict">' + icon("shield") + "Strict mode: keeps ringing until you send proof.</p>" : "") +
        (P.alarm.snoozeCount(o.key) >= 2 ? smartSnooze(o) : "") +
        '<div class="alarm__btns"><button class="btn btn--primary btn--lg btn--block" type="button" data-action="alarm-prove" data-key="' + esc(o.key) + '">' + icon("shield") + (follow ? "Yes — show proof" : "Done — prove it") + "</button>" +
        (opts.strict ? "" : '<button class="btn btn--light btn--block" type="button" data-action="alarm-ok" data-key="' + esc(o.key) + '">' + icon("play") + (follow ? "Not yet" : "Starting now") + "</button>") +
        '<button class="btn btn--light btn--block" type="button" data-action="alarm-snooze" data-key="' + esc(o.key) + '">' + icon("clock") + "Snooze 10 min</button></div></div>";
      layer.hidden = false;
      requestAnimationFrame(function () { layer.classList.add("is-open"); });
    },
    closeAlarm: function () { var l = $("#alarm"); l.classList.remove("is-open"); setTimeout(function () { l.hidden = true; l.innerHTML = ""; }, 250); },
    soft: function (o, text) { P.toast("Paalala", text, "bell"); },
    missed: function (o) { if (!state.missed.some(function (x) { return x.key === o.key; })) state.missed.push(o); if (P.router.parse().name === "today") P.views.today(); P.toast("Missed: " + o.task.title, "At " + P.time(o.task.time) + " — did you finish?", "alert", "warn"); },
    checkinPrompt: function () {
      if (P.router.parse().name === "checkin") return;
      P.sheet.open("Kumusta ang araw mo?", '<p class="muted">It\'s bedtime. Check what you finished today and plan tomorrow.</p><div class="row-actions"><a class="btn btn--primary" href="#/checkin">' + icon("moon") + 'Night check-in</a><button class="btn btn--ghost" type="button" data-action="close-sheet">Later</button></div>');
    },
  };
  // after a few snoozes, offer to move the task instead of snoozing again
  function smartSnooze(o) {
    var n = P.alarm.snoozeCount(o.key), now = new Date(), opts = [];
    var later = new Date(now.getTime() + 60 * 60000);
    if (later.getDate() === now.getDate()) opts.push([P.pad(later.getHours()) + ":" + P.pad(later.getMinutes()), "In 1 hour", o.date]);
    if (now.getHours() < 19) opts.push(["20:00", "Tonight 8 PM", o.date]);
    opts.push([o.task.time || "08:00", "Tomorrow", P.addDays(o.date, 1)]);
    return '<div class="alarm__move"><p>' + icon("repeat") + "Snoozed " + n + " times. Move it instead?</p><div>" + opts.map(function (x) {
      return '<button class="btn btn--light btn--sm" type="button" data-action="alarm-move" data-key="' + esc(o.key) + '" data-time="' + x[0] + '" data-date="' + x[2] + '">' + x[1] + "</button>";
    }).join("") + "</div></div>";
  }
  P.actions["alarm-move"] = function (el) {
    var o = findOcc(el.dataset.key);
    P.tasks.reschedule(o.task, o.date, el.dataset.date, el.dataset.time);
    P.alarm.stop(); P.ui.closeAlarm();
    P.toast("Moved", o.task.title + " → " + P.rel(el.dataset.date) + " " + P.time(el.dataset.time), "repeat");
    P.router.resolve();
  };
  P.actions["alarm-prove"] = function (el) { P.alarm.stop(); P.ui.closeAlarm(); P.prove(el.dataset.key); };
  P.actions["alarm-ok"] = function () { P.alarm.stop(); P.ui.closeAlarm(); };
  P.actions["alarm-snooze"] = function (el) { P.alarm.snooze(el.dataset.key, 10); P.ui.closeAlarm(); P.toast("Snoozed 10 minutes", "", "clock"); };

  /* ======================================================================
     NIGHT CHECK-IN
     ====================================================================== */
  P.views.checkin = function (r) {
    var seen = P.store.get("checkins", []); if (seen.indexOf(P.today()) < 0) { seen.push(P.today()); P.store.set("checkins", seen.slice(-60)); }
    var iso = r.query.d || P.today(), s = P.results.summary(iso), tom = P.addDays(iso, 1), tlist = P.tasks.on(tom);
    var done = s.proven + s.unverified, pct = s.total ? done / s.total : 0;
    var open = s.list.filter(function (o) { return !o.result; });
    var msg = !s.total ? "No tasks today. Plan tomorrow below." : pct === 1 && !s.unverified ? "Perfect day — everything proven! 🎉" : pct === 1 ? "All done! Some without proof — try proving them next time." : pct >= 0.5 ? "Good job! A few left — move them to tomorrow." : "Tomorrow's a new day. Let's move what's left.";
    var html = head("Night check-in", esc(P.date(iso, true)), { back: iso !== P.today() }) +
      '<div class="card checkin-top">' + ring(pct, Math.round(pct * 100) + "%", "done") + "<div><h2>" + esc(msg) + "</h2>" +
      '<p class="muted">' + icon("flame") + " " + P.results.streak() + "-day streak · " + s.proven + " proven · " + s.unverified + " not verified · " + open.length + " not done</p></div></div>" +
      (open.length ? '<section class="sec"><div class="sec__head"><h2>Not done yet</h2><button class="link" type="button" data-action="move-all" data-d="' + iso + '">' + icon("arrow") + "Move all to tomorrow</button></div>" +
        '<div class="list">' + open.map(function (o) {
          return '<div class="trow trow--plain"><span class="trow__dot">' + icon(P.PROOF[o.task.proof.type].icon) + '</span><span class="trow__body"><strong>' + esc(o.task.title) + "</strong><small>" + (o.task.time ? P.time(o.task.time) : "Any time") + "</small></span>" +
            '<span class="trow__btns"><button class="btn btn--sm btn--primary" type="button" data-action="prove" data-key="' + esc(o.key) + '">Prove</button>' +
            '<button class="btn btn--sm btn--ghost" type="button" data-action="move-tomorrow" data-key="' + esc(o.key) + '" aria-label="Move to tomorrow">' + icon("arrow") + "</button></span></div>";
        }).join("") + "</div></section>" : "") +
      (s.list.filter(function (o) { return o.result; }).length ? '<section class="sec"><div class="sec__head"><h2>Finished</h2></div><div class="list">' + s.list.filter(function (o) { return o.result; }).map(taskRow).join("") + "</div></section>" : "") +
      '<section class="sec"><div class="sec__head"><h2>Tomorrow · ' + esc(P.date(tom)) + '</h2><a class="link" href="#/add?d=' + tom + '">' + icon("plus") + "Add</a></div>" +
      (tlist.length ? '<div class="list">' + tlist.map(taskRow).join("") + "</div>" : '<p class="muted">Nothing yet. Add what you need to do tomorrow.</p>') +
      P.events.on(tom).map(function (e) { return '<p class="ev-line">' + icon((P.EVENT_TYPES[e.type] || P.EVENT_TYPES.other).icon) + esc(e.title) + "</p>"; }).join("") + "</section>" +
      '<p class="fine center">Matulog nang mahimbing. 🌙</p>';
    mount(html, "checkin");
  };
  P.actions["move-all"] = function (el) {
    var iso = el.dataset.d, n = 0;
    P.results.summary(iso).list.forEach(function (o) { if (!o.result) { P.tasks.moveTo(P.tasks.get(o.task.id), iso, P.addDays(iso, 1)); n++; } });
    P.toast(n + " task" + (n === 1 ? "" : "s") + " moved to tomorrow", "", "arrow");
    P.router.resolve();
  };

  /* ======================================================================
     CALENDAR — events, occasions, holidays and tasks
     ====================================================================== */
  P.views.calendar = function (r) {
    if (r.query.d) { state.calDay = r.query.d; state.calMonth = r.query.d.slice(0, 7); }
    var day = state.calDay || P.today(), month = state.calMonth || day.slice(0, 7);
    var first = P.parseIso(month + "-01"), y = first.getFullYear(), m = first.getMonth();
    var start = new Date(first); start.setDate(1 - first.getDay());
    var cells = "";
    for (var i = 0; i < 42; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i);
      var iso = P.iso(d), inM = d.getMonth() === m, evs = P.events.on(iso), tks = P.tasks.on(iso);
      var hol = evs.some(function (e) { return e.type === "holiday"; });
      cells += '<button class="cal__d' + (inM ? "" : " is-out") + (iso === P.today() ? " is-today" : "") + (iso === day ? " is-sel" : "") + (hol ? " is-hol" : "") + '" type="button" data-action="cal-day" data-d="' + iso + '">' +
        "<b>" + d.getDate() + '</b><span class="cal__dots">' + (tks.length ? '<i class="dot-task"></i>' : "") + (evs.filter(function (e) { return e.type !== "holiday"; }).length ? '<i class="dot-ev"></i>' : "") + (hol ? '<i class="dot-hol"></i>' : "") + "</span></button>";
    }
    var evs = P.events.on(day), tks = P.tasks.on(day);
    var html = head("Calendar", "Events, occasions & tasks") +
      '<div class="card cal"><div class="cal__head"><button class="icon-btn" type="button" data-action="cal-month" data-d="-1" aria-label="Previous month">' + icon("chev-l") + "</button>" +
      "<strong>" + first.toLocaleDateString("en-PH", { month: "long", year: "numeric" }) + '</strong><button class="icon-btn" type="button" data-action="cal-month" data-d="1" aria-label="Next month">' + icon("chev-r") + "</button></div>" +
      '<div class="cal__wd">' + ["S", "M", "T", "W", "T", "F", "S"].map(function (w) { return "<span>" + w + "</span>"; }).join("") + "</div>" +
      '<div class="cal__grid">' + cells + "</div>" +
      '<p class="cal__legend"><span><i class="dot-task"></i>Tasks</span><span><i class="dot-ev"></i>Events</span><span><i class="dot-hol"></i>Holidays</span></p></div>' +
      '<section class="sec"><div class="sec__head"><h2>' + esc(P.date(day, true)) + "</h2></div>" +
      (evs.length ? '<div class="list">' + evs.map(eventRow).join("") + "</div>" : "") +
      (tks.length ? '<div class="list">' + tks.map(taskRow).join("") + "</div>" : "") +
      (!evs.length && !tks.length ? '<p class="muted">Nothing on this day.</p>' : "") +
      '<div class="row-actions"><button class="btn btn--primary" type="button" data-action="event-new" data-d="' + day + '">' + icon("star") + 'Add event</button><a class="btn btn--ghost" href="#/add?d=' + day + '">' + icon("plus") + "Add task</a></div></section>" +
      '<section class="sec"><div class="sec__head"><h2>Next 30 days</h2></div>' + upcomingList() + "</section>";
    mount(html, "calendar");
  };
  function eventRow(e) {
    var ty = P.EVENT_TYPES[e.type] || P.EVENT_TYPES.other;
    return '<button class="trow ev--' + esc(e.type) + '" type="button" ' + (e.builtIn ? "disabled" : 'data-action="event-edit" data-id="' + esc(e.id) + '"') + ">" +
      '<span class="trow__time">' + (e.time ? P.time(e.time).replace(" ", "<small>") + "</small>" : "<small>All day</small>") + "</span>" +
      '<span class="trow__dot">' + icon(ty.icon) + '</span><span class="trow__body"><strong>' + esc(e.title) + '</strong><span class="chip">' + esc(ty.label) + (e.repeat && e.repeat !== "none" ? " · " + esc(P.REPEAT[e.repeat]) : "") + "</span></span>" + (e.builtIn ? "" : icon("edit", "trow__go")) + "</button>";
  }
  function upcomingList() {
    var ups = P.events.upcoming(30);
    if (!ups.length) return '<p class="muted">No events yet. Add birthdays, exams and appointments — Paalala reminds you 7 days, 1 day and on the day.</p>';
    return '<div class="list">' + ups.map(function (u) {
      var ty = P.EVENT_TYPES[u.ev.type] || P.EVENT_TYPES.other;
      return '<button class="trow ev--' + esc(u.ev.type) + '" type="button" data-action="cal-day" data-d="' + u.date + '"><span class="trow__time"><b>' + P.parseIso(u.date).getDate() + "</b><small>" + P.parseIso(u.date).toLocaleDateString("en-PH", { month: "short" }) + "</small></span>" +
        '<span class="trow__dot">' + icon(ty.icon) + '</span><span class="trow__body"><strong>' + esc(u.ev.title) + "</strong><small>" + (u.inDays === 0 ? "Today" : u.inDays === 1 ? "Tomorrow" : "In " + u.inDays + " days") + "</small></span></button>";
    }).join("") + "</div>";
  }
  P.actions["cal-day"] = function (el) { state.calDay = el.dataset.d; state.calMonth = el.dataset.d.slice(0, 7); P.views.calendar({ query: {} }); };
  P.actions["cal-month"] = function (el) {
    var cur = P.parseIso((state.calMonth || P.today().slice(0, 7)) + "-01"); cur.setMonth(cur.getMonth() + Number(el.dataset.d));
    state.calMonth = P.iso(cur).slice(0, 7); P.views.calendar({ query: {} });
  };
  P.actions["event-new"] = function (el) { eventForm({ title: "", type: "birthday", date: el.dataset.d || P.today(), time: "", repeat: "yearly", remind: [7, 1, 0], note: "" }); };
  P.actions["event-edit"] = function (el) { eventForm(JSON.parse(JSON.stringify(P.events.get(el.dataset.id)))); };
  function eventForm(e) {
    state.event = e;
    P.sheet.open(e.id ? "Edit event" : "New event", '<form class="form" data-submit="event">' +
      '<label class="field"><span>Title</span><input class="input" name="title" value="' + esc(e.title) + '" placeholder="e.g. Mama\'s birthday" required autofocus></label>' +
      '<div class="type-pick">' + Object.keys(P.EVENT_TYPES).filter(function (k) { return k !== "holiday"; }).map(function (k) {
        return '<label class="pp"><input type="radio" name="type" value="' + k + '"' + (e.type === k ? " checked" : "") + ' data-input="ev-type"><span>' + icon(P.EVENT_TYPES[k].icon) + "<b>" + P.EVENT_TYPES[k].label + "</b></span></label>";
      }).join("") + "</div>" + P.studyPlanFields(e) +
      '<div class="grid2"><label class="field"><span>Date</span><input class="input" type="date" name="date" value="' + e.date + '"></label><label class="field"><span>Time (optional)</span><input class="input" type="time" name="time" value="' + esc(e.time || "") + '"></label></div>' +
      '<label class="field"><span>Repeat</span><select class="input" name="repeat">' + ["none", "weekly", "monthly", "yearly"].map(function (k) { return '<option value="' + k + '"' + (e.repeat === k ? " selected" : "") + ">" + P.REPEAT[k] + "</option>"; }).join("") + "</select></label>" +
      '<div class="field"><span>Remind me</span><div class="days-pick">' + [[7, "7 days before"], [3, "3 days before"], [1, "1 day before"], [0, "On the day"]].map(function (x) {
        return '<label class="dp"><input type="checkbox" name="remind" value="' + x[0] + '"' + ((e.remind || []).indexOf(x[0]) > -1 ? " checked" : "") + "><span>" + x[1] + "</span></label>";
      }).join("") + "</div></div>" +
      '<label class="field"><span>Note (optional)</span><input class="input" name="note" value="' + esc(e.note || "") + '" placeholder="e.g. Buy cake from Red Ribbon"></label>' +
      '<button class="btn btn--primary btn--block" type="submit">' + icon("check") + "Save event</button>" +
      (e.id ? '<button class="btn btn--ghost btn--block danger" type="button" data-action="event-delete" data-id="' + e.id + '">' + icon("trash") + "Delete event</button>" : "") + "</form>", { size: "tall" });
  }
  P.inputs["ev-type"] = function (el) {
    var f = el.form; if (f.repeat) f.repeat.value = el.value === "birthday" || el.value === "anniversary" ? "yearly" : "none";
    var st = $("#study"); if (st) st.hidden = el.value !== "exam";
  };
  P.submits.event = function (f) {
    var e = state.event;
    e.title = f.title.value.trim(); if (!e.title) { f.title.focus(); return; }
    e.type = (f.querySelector('[name="type"]:checked') || {}).value || "other";
    e.date = f.date.value || P.today(); e.time = f.time.value || ""; e.repeat = f.repeat.value; e.note = f.note.value.trim();
    e.remind = $$('[name="remind"]:checked', f).map(function (x) { return Number(x.value); });
    P.events.save(e);
    var n = P.makeStudyPlan(e, f);
    P.events.save(e);
    P.sheet.close(true); state.calDay = e.date; state.calMonth = e.date.slice(0, 7);
    P.toast("Event saved", e.title + " · " + P.date(e.date) + (n ? " · " + n + " study session" + (n > 1 ? "s" : "") + " added" : ""), "star"); askNotifications(); P.router.resolve();
  };
  P.actions["event-delete"] = function (el) {
    P.tasks.all().filter(function (t) { return t.fromEvent === el.dataset.id; }).forEach(function (t) { P.tasks.remove(t.id); });
    P.events.remove(el.dataset.id); P.sheet.close(true); P.toast("Event deleted", "", "trash"); P.router.resolve(); };

  /* ======================================================================
     SETTINGS
     ====================================================================== */
  P.views.settings = function () {
    var s = P.settings.get(), q = s.quiet, notif = window.Notification ? Notification.permission : "unsupported";
    var days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    var html = head("Settings", "Make Paalala work your way") +
      '<a class="card help-card" href="#/help"><span class="help-card__ic">' + icon("chat") + "</span><span><strong>Help &amp; Tanong kay Paalala</strong><small>How to use the app, and an assistant that answers your questions</small></span>" + icon("chev-r") + "</a>" +
      '<div class="card"><h3 class="h3">' + icon("user") + ' You</h3><label class="field"><span>Name</span><input class="input" name="name" value="' + esc(s.name) + '" data-input="set"></label>' +
      '<label class="field"><span>' + icon("globe") + 'Language</span><select class="input" name="lang" data-input="set"><option value="en"' + (s.lang !== "fil" ? " selected" : "") + '>English</option><option value="fil"' + (s.lang === "fil" ? " selected" : "") + ">Filipino</option></select></label></div>" +
      '<div class="card"><h3 class="h3">' + icon("briefcase") + " School / work hours</h3>" +
      '<label class="switch"><span><strong>Quiet hours</strong><small>Only buzz + pop-up, no sound</small></span><input type="checkbox" name="quiet.on" data-input="set"' + (q.on ? " checked" : "") + '><span class="switch__ui"></span></label>' +
      '<div class="days-pick">' + days.map(function (d, i) { return '<label class="dp dp--sm"><input type="checkbox" name="quiet.day" value="' + i + '" data-input="set"' + (q.days.indexOf(i) > -1 ? " checked" : "") + "><span>" + d + "</span></label>"; }).join("") + "</div>" +
      '<div class="grid2"><label class="field"><span>From</span><input class="input" type="time" name="quiet.from" value="' + q.from + '" data-input="set"></label><label class="field"><span>To</span><input class="input" type="time" name="quiet.to" value="' + q.to + '" data-input="set"></label></div></div>' +
      '<div class="card"><h3 class="h3">' + icon("bell") + " Alarms</h3>" +
      '<label class="field"><span>Sound</span><select class="input" name="sound" data-input="set">' + [["chime", "Chime"], ["bell", "Bell"], ["beep", "Beep"]].map(function (x) { return '<option value="' + x[0] + '"' + (s.sound === x[0] ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select></label>" +
      '<button class="btn btn--ghost btn--block" type="button" data-action="test-alarm">' + icon("play") + "Test alarm</button>" +
      '<label class="field"><span>Ask “Did you finish?” every</span><select class="input" name="followUp" data-input="set">' + [15, 30, 45, 60].map(function (m) { return '<option value="' + m + '"' + (s.followUp === m ? " selected" : "") + ">" + m + " minutes</option>"; }).join("") + "</select></label>" +
      '<label class="switch"><span><strong>' + icon("shield") + ' Strict mode</strong><small>The alarm keeps ringing until you send proof (no “Starting now” button)</small></span><input type="checkbox" name="strict" data-input="set"' + (s.strict ? " checked" : "") + '><span class="switch__ui"></span></label>' +
      '<button class="pick" type="button" data-action="notif"><span>' + icon("bell") + "<span><strong>Notifications</strong><small>" + (notif === "granted" ? "Allowed ✓" : notif === "denied" ? "Blocked — allow them in your browser's site settings" : notif === "unsupported" ? "Not supported on this browser" : "Tap to allow pop-up reminders") + "</small></span></span></button></div>" +
      '<div class="card"><h3 class="h3">' + icon("moon") + " Night check-in</h3><label class=\"field\"><span>Bedtime</span><input class=\"input\" type=\"time\" name=\"bedtime\" value=\"" + s.bedtime + '" data-input="set"></label>' +
      '<a class="btn btn--ghost btn--block" href="#/checkin">' + icon("moon") + "Open today's check-in</a></div>" +
      '<div class="card"><h3 class="h3">' + icon("calendar") + ' Calendar</h3><label class="switch"><span><strong>Philippine holidays</strong><small>Show regular and special holidays</small></span><input type="checkbox" name="holidays" data-input="set"' + (s.holidays ? " checked" : "") + '><span class="switch__ui"></span></label></div>' +
      '<div class="card"><h3 class="h3">' + icon("download") + " Your data</h3><p class=\"muted\">Tasks, proof photos and events are saved only on this phone. Make a backup before changing phones.</p>" +
      '<div class="row-actions"><button class="btn btn--ghost" type="button" data-action="export-ics">' + icon("calendar") + 'Export to calendar (.ics)</button><a class="btn btn--ghost" href="#/report">' + icon("doc") + "Monthly report (PDF)</a></div>" +
      '<div class="row-actions"><button class="btn btn--ghost" type="button" data-action="backup">' + icon("download") + 'Save backup</button><label class="btn btn--ghost">' + icon("upload") + 'Restore<input type="file" accept="application/json,.json" data-input="restore" hidden></label></div>' +
      '<button class="btn btn--ghost btn--block danger" type="button" data-action="wipe">' + icon("trash") + "Delete everything</button></div>" +
      '<div class="card install"><h3 class="h3">' + icon("phone") + ' Install Paalala</h3><p class="muted">Add it to your home screen so reminders work like an app. Android/Chrome: menu ⋮ → <b>Install app</b>. iPhone/Safari: Share → <b>Add to Home Screen</b>.</p><button class="btn btn--primary btn--block install-btn" type="button" data-action="install">' + icon("download") + "Install</button></div>" +
      '<a class="made-by" href="#/about"><svg class="ka" aria-hidden="true"><use href="#i-ka"/></svg><span>Made with love by <b>K &amp; A Studios</b></span>' + icon("chev-r") + "</a>";
    mount(html, "settings");
  };
  P.inputs.set = function (el) {
    var s = P.settings.get(), n = el.name;
    if (n === "quiet.on") s.quiet.on = el.checked;
    else if (n === "quiet.day") { var v = Number(el.value); s.quiet.days = el.checked ? s.quiet.days.concat([v]) : s.quiet.days.filter(function (x) { return x !== v; }); }
    else if (n === "quiet.from") s.quiet.from = el.value;
    else if (n === "quiet.to") s.quiet.to = el.value;
    else if (n === "strict" || n === "holidays") s[n] = el.checked;
    else if (n === "followUp") s.followUp = Number(el.value);
    else s[n] = el.value;
    P.settings.set(s);
    if (n === "sound") P.alarm.preview(el.value);
    if (n === "lang") location.reload();
  };
  P.actions["test-alarm"] = function () { P.alarm.unlock(); P.alarm.test(); };
  P.actions.notif = function () {
    if (!window.Notification) return P.toast("Not supported", "This browser can't show notifications. Keep Paalala open for alarms.", "alert", "warn");
    Notification.requestPermission().then(function () { P.router.resolve(); });
  };
  P.actions.backup = function () {
    var blob = new Blob([P.backup.export()], { type: "application/json" }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "paalala-backup-" + P.today() + ".json";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    P.toast("Backup saved", "Proof photos aren't included — only tasks, results and events.", "download");
  };
  P.inputs.restore = function (el) {
    var f = el.files && el.files[0]; if (!f) return;
    f.text().then(function (t) { P.backup.import(t); P.toast("Backup restored", "", "check"); P.router.go("today", true); })
      .catch(function (e) { P.toast("Couldn't restore", e.message || "Invalid file.", "alert", "warn"); });
  };
  P.actions.wipe = function () {
    P.sheet.open("Delete everything?", '<p class="muted">This deletes all tasks, proof photos, events and settings on this phone. It can\'t be undone.</p><div class="row-actions"><button class="btn btn--danger" type="button" data-action="wipe-yes">' + icon("trash") + 'Delete everything</button><button class="btn btn--ghost" type="button" data-action="close-sheet">Cancel</button></div>');
  };
  P.actions["wipe-yes"] = function () {
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("paalala.") === 0) localStorage.removeItem(k); }); } catch (e) {}
    P.photos.clear().then(function () { location.hash = "#/welcome"; location.reload(); });
  };

  /* ======================================================================
     ABOUT (K & A Studios)
     ====================================================================== */
  P.views.about = function () {
    mount(head("About", "", { back: true }) +
      '<div class="card about"><img class="about__ka" src="icons/ka-logo.svg" alt="K & A Studios logo" width="180" height="180">' +
      "<h2>K &amp; A Studios</h2><p class=\"muted\">Creators of Paalala</p>" +
      "<p>Paalala is a reminder buddy that doesn't just remind you — it checks you really did it. Snap a photo, be at the place, focus with the timer or tick your checklist.</p>" +
      '<p class="about__tag">Remind. Do. Prove.</p></div>' +
      '<p class="fine center">© ' + new Date().getFullYear() + " K &amp; A Studios · Proof checking runs on your phone (TensorFlow.js, Tesseract.js).</p>", "");
  };

  P.actions.back = function () { if (history.length > 1) history.back(); else P.router.go("today"); };
  P.actions["close-sheet"] = function () { P.sheet.close(true); };
})();
