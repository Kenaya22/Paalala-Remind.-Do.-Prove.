/* ==========================================================================
   PAALALA — Help: a "How to use" guide and "Lolo Tanda", a wise chat
   assistant that answers in English or Filipino. It knows the app, reads
   your own tasks/progress, can add tasks from a sentence, and — on phones
   whose browser has a built-in AI — can try harder, general questions.
   Free: nothing is sent to a paid server.
   ========================================================================== */
(function () {
  "use strict";
  var P = window.P, $ = P.$, esc = P.esc, icon = P.icon;

  /* ---------- the guide (also the assistant's knowledge) ---------- */
  var GUIDE = [
    { id: "start", icon: "sparkle", title: "Getting started", en: "Paalala reminds you, then asks for proof that you did it. Add a task (the + button), choose how you'll prove it, and when the alarm rings, do it and tap “Prove it”.",
      fil: "Pinapaalalahanan ka ng Paalala, tapos humihingi ng patunay na ginawa mo. Magdagdag ng gawain (pindutin ang +), piliin kung paano mo patutunayan, at kapag tumunog ang alarma, gawin ito at pindutin ang “Patunayan”.",
      k: ["start", "begin", "how to use", "paano gamitin", "simula", "umpisa", "guide", "tutorial", "help", "tulong", "what is paalala", "ano ang paalala"] },
    { id: "add", icon: "plus", title: "Adding a task", en: "Tap the big + at the bottom. Type what to do, pick the date and time, how often it repeats, and how you'll prove it. Or type it like a message on Today, e.g. “hugas pinggan 7pm araw-araw”.",
      fil: "Pindutin ang malaking + sa ibaba. Isulat ang gagawin, piliin ang petsa at oras, kung uulitin, at paano patutunayan. O isulat na parang text sa Ngayon, hal. “hugas pinggan 7pm araw-araw”.",
      k: ["add", "new task", "create", "magdagdag", "dagdag", "gumawa ng task", "bagong gawain", "set reminder", "mag set", "paalala", "add task"] },
    { id: "smart", icon: "wand", title: "Smart typing", en: "On Today, type a task like a message: time (7pm, alas 8 ng umaga), day (bukas, lunes), repeat (araw-araw, weekdays, tuwing lunes), minutes for a timer (45 min), a checklist after a colon (pack bag: ID, charger) and ! for important.",
      fil: "Sa Ngayon, isulat ang gawain na parang text: oras (7pm, alas 8 ng umaga), araw (bukas, lunes), ulit (araw-araw, weekdays, tuwing lunes), minuto para sa timer (45 min), checklist pagkatapos ng tutuldok (pack bag: ID, charger) at ! para mahalaga.",
      k: ["smart", "type", "message", "text", "isulat", "natural", "sentence", "typing", "araw-araw"] },
    { id: "proof", icon: "shield", title: "Proof types", en: "Photo (we check it shows the right thing), Before & after (same place, changed), Written work (we read the words), Location (be at the place), Focus timer (keep Paalala open), Checklist (tick everything) or Tick only.",
      fil: "Litrato (sinusuri kung tama ang nasa litrato), Bago at pagkatapos (parehong lugar, may nagbago), Sinulat (binabasa ang mga salita), Lokasyon (nandoon ka), Timer (bukas ang Paalala habang nagtatrabaho), Checklist (lahat naka-tik) o Tik lang.",
      k: ["proof", "patunay", "prove", "patunayan", "types", "uri", "kind", "how to prove", "paano patunayan"] },
    { id: "photo", icon: "camera", title: "Photo proof not accepted?", en: "Take a clear photo in good light that shows the result (the clean sink, the made bed). If Paalala still doesn't recognize a correct photo, tap “It's correct — teach Paalala” and it will learn. You can always “Save anyway (not verified)”. The first check needs internet to download the checker.",
      fil: "Kumuha ng malinaw na litrato sa maliwanag na lugar na kita ang resulta. Kung hindi pa rin makilala, pindutin ang “It's correct — teach Paalala” at matututo ito. Puwede ring “I-save pa rin (walang patunay)”. Kailangan ng internet sa unang pagsusuri.",
      k: ["photo", "litrato", "picture", "camera", "not accepted", "hindi tanggap", "rejected", "wrong", "mali", "doesn't recognize", "hindi makilala", "not quite", "couldn't check", "hindi masuri", "teach"] },
    { id: "live", icon: "camera", title: "“New photo only”", en: "Turn on “New photo only” in a task's proof settings so old gallery photos are refused. Reused photos are always refused — take a new one each time.",
      fil: "I-on ang “New photo only” sa setting ng patunay para hindi tanggapin ang lumang litrato sa gallery. Hindi rin tinatanggap ang litratong nagamit na — kumuha ng bago tuwing.",
      k: ["old photo", "lumang litrato", "gallery", "reuse", "already used", "nagamit na", "new photo", "cheat", "daya"] },
    { id: "alarm", icon: "bell", title: "Alarms & “Tapos na?”", en: "At the task time Paalala rings and vibrates. If there's no proof yet it asks again every 30 minutes (3 times). Snooze for 10 minutes, or after a few snoozes move the task to later. Strict mode keeps ringing until you send proof.",
      fil: "Sa oras ng gawain, tutunog at magva-vibrate ang Paalala. Kung wala pang patunay, magtatanong ulit tuwing 30 minuto (3 beses). Puwedeng i-snooze ng 10 minuto, o ilipat sa mamaya. Sa Strict mode, tuloy-tuloy ang tunog hangga't walang patunay.",
      k: ["alarm", "alarma", "ring", "tunog", "snooze", "follow", "ask again", "strict", "mahigpit", "tapos na"] },
    { id: "nosound", icon: "vibrate", title: "No sound or notification?", en: "1) Tap anywhere in Paalala once after opening it — phones only allow sound after a tap. 2) Allow notifications: Settings → Notifications. 3) Check quiet hours: during school/work it only buzzes. 4) Install Paalala and keep it open or in the background — a web app can't ring after the phone fully closes it.",
      fil: "1) Pindutin kahit saan sa Paalala pagbukas — kailangan ito bago tumunog. 2) Payagan ang notifications: Settings → Notifications. 3) Tingnan ang tahimik na oras: sa oras ng eskwela/trabaho, vibrate lang. 4) I-install ang Paalala at hayaang bukas o nasa background — hindi tumutunog ang web app kapag sarado na nang tuluyan.",
      k: ["no sound", "walang tunog", "not ringing", "hindi tumutunog", "silent", "tahimik", "notification", "abiso", "didn't ring", "hindi nag", "not working", "ayaw", "sira"] },
    { id: "quiet", icon: "briefcase", title: "School / work quiet hours", en: "Set your school or work hours in Settings. During those hours Paalala only buzzes and shows a pop-up — no sound. Tasks marked Important buzz stronger.",
      fil: "Itakda ang oras ng eskwela o trabaho sa Settings. Sa oras na iyon, vibrate at pop-up lang — walang tunog. Mas malakas ang vibrate ng mga Mahalagang gawain.",
      k: ["quiet", "tahimik", "school", "eskwela", "work", "trabaho", "class", "klase", "vibrate", "buzz", "meeting"] },
    { id: "checkin", icon: "moon", title: "Night check-in", en: "At your bedtime Paalala shows what you proved, did without proof, or didn't do. Prove leftovers or move them all to tomorrow with one tap. Change bedtime in Settings.",
      fil: "Sa oras ng tulog, ipapakita ng Paalala ang napatunayan, walang patunay, at hindi nagawa. Patunayan o ilipat lahat bukas sa isang pindot. Palitan ang oras ng tulog sa Settings.",
      k: ["night", "gabi", "check-in", "checkin", "bedtime", "tulog", "sleep", "move tomorrow", "ilipat bukas", "unfinished", "hindi tapos"] },
    { id: "calendar", icon: "calendar", title: "Calendar, birthdays & exams", en: "In Calendar tap “Add event” for birthdays, anniversaries, exams or appointments. Paalala reminds you 7 days, 1 day and on the day. For an exam, it can create study sessions on the days before. Philippine holidays are built in.",
      fil: "Sa Kalendaryo pindutin ang “Add event” para sa birthday, anibersaryo, exam o appointment. Magpapaalala ito 7 araw bago, 1 araw bago at sa mismong araw. Sa exam, puwedeng gumawa ng study sessions bago ang araw. May mga holiday ng Pilipinas na.",
      k: ["calendar", "kalendaryo", "event", "birthday", "kaarawan", "anniversary", "exam", "pagsusulit", "appointment", "holiday", "okasyon", "study plan"] },
    { id: "progress", icon: "trophy", title: "Points, levels & badges", en: "Proven tasks give 10 points, tasks without proof 3, and your best streak adds bonus points. Level up from Baguhan to Alamat, earn badges and unlock colour themes in the Progress tab.",
      fil: "10 puntos sa napatunayang gawain, 3 kung walang patunay, at may bonus sa pinakamahabang streak. Umakyat mula Baguhan hanggang Alamat, kumuha ng badge at mag-unlock ng kulay sa Progreso.",
      k: ["points", "puntos", "level", "badge", "streak", "theme", "tema", "unlock", "progress", "progreso", "dark mode", "kulay", "color"] },
    { id: "packs", icon: "box", title: "Packs & templates", en: "On Today under Quick add, tap Student, Working, Household or Health to add a ready-made set of tasks, or tap a single template.",
      fil: "Sa Ngayon, sa Mabilisang dagdag, pindutin ang Estudyante, Nagtatrabaho, Bahay o Kalusugan para magdagdag ng handang set ng gawain.",
      k: ["pack", "template", "pakete", "student", "household", "health", "ready", "starter"] },
    { id: "edit", icon: "edit", title: "Edit, skip or delete", en: "Open a task and tap the pencil to edit or delete it. “Skip” skips just today; “Tomorrow” moves it. “Undo” marks a finished task as not done again.",
      fil: "Buksan ang gawain at pindutin ang lapis para baguhin o burahin. Ang “Skip” ay para ngayon lang; ang “Tomorrow” ay ililipat bukas. Ang “Undo” ay ibabalik bilang hindi tapos.",
      k: ["edit", "baguhin", "delete", "burahin", "remove", "alisin", "skip", "laktawan", "undo", "change time", "palitan oras", "reschedule"] },
    { id: "install", icon: "phone", title: "Install on your phone", en: "Android/Chrome: menu ⋮ → Install app. iPhone/Safari: Share → Add to Home Screen. Installed, reminders work better and it opens like a normal app.",
      fil: "Android/Chrome: menu ⋮ → Install app. iPhone/Safari: Share → Add to Home Screen. Kapag naka-install, mas maayos ang mga paalala at bubukas ito na parang normal na app.",
      k: ["install", "i-install", "home screen", "download", "app", "iphone", "android"] },
    { id: "backup", icon: "download", title: "Backup & privacy", en: "Everything stays on your phone — no account needed. Before changing phones, Settings → Save backup, then Restore on the new phone. Proof photos aren't in the backup.",
      fil: "Lahat ay nasa phone mo lang — walang account. Bago magpalit ng phone, Settings → Save backup, tapos Restore sa bagong phone. Hindi kasama ang mga litrato.",
      k: ["backup", "restore", "privacy", "data", "new phone", "bagong phone", "lipat", "account", "safe", "ligtas", "delete everything"] },
    { id: "lang", icon: "globe", title: "Language & report", en: "Settings → Language switches between English and Filipino. Settings also exports your tasks to Google Calendar (.ics) and opens a monthly report you can save as PDF.",
      fil: "Settings → Wika para lumipat sa English o Filipino. Nandoon din ang export sa Google Calendar (.ics) at buwanang ulat na puwedeng i-save bilang PDF.",
      k: ["language", "wika", "filipino", "tagalog", "english", "report", "ulat", "pdf", "export", "google calendar"] },
  ];

  /* ---------- the Help screen ---------- */
  P.views.help = function (r) {
    var fil = P.settings.get().lang === "fil";
    var html = '<header class="phead"><button class="icon-btn" type="button" data-action="back" aria-label="Back">' + icon("chev-l") + '</button><div class="phead__t"><h1>' + (fil ? "Tulong" : "Help") + "</h1><p>" + (fil ? "Paano gamitin at magtanong" : "How to use Paalala, and ask anything") + "</p></div></header>" +
      '<div class="card chat"><div class="chat__head"><span class="chat__av" aria-hidden="true">👴</span><div><strong>Lolo Tanda</strong><small>' + (fil ? "Magtanong sa English o Filipino" : "Ask in English or Filipino") + "</small></div></div>" +
      '<div class="chat__log" id="chat-log" aria-live="polite"></div>' +
      '<div class="chat__chips">' + (fil ? ["Ano susunod ko?", "Ilan na tapos ko ngayon?", "Bakit walang tunog?", "Paano magdagdag ng gawain?"] : ["What's next?", "How many did I finish today?", "Why no sound?", "How do I prove with a photo?"]).map(function (q) {
        return '<button class="chip-q" type="button" data-action="ask-chip">' + esc(q) + "</button>";
      }).join("") + "</div>" +
      '<form class="chat__form" data-submit="ask"><input class="input" name="q" placeholder="' + (fil ? "Itanong mo dito…" : "Ask me anything…") + '" autocomplete="off" aria-label="Your question"><button class="smart__go" type="submit" aria-label="Send">' + icon("arrow") + "</button></form></div>" +
      '<section class="sec"><div class="sec__head"><h2>' + (fil ? "Paano gamitin" : "How to use") + "</h2></div>" +
      '<div class="guide">' + GUIDE.map(function (g) {
        return '<details class="gitem" id="g-' + g.id + '"><summary>' + icon(g.icon) + "<span>" + esc(g.title) + "</span>" + icon("chev-r", "gitem__chev") + "</summary><p>" + esc(fil ? g.fil : g.en) + "</p></details>";
      }).join("") + "</div></section>";
    P.mount(html, "");
    say("bot", fil ? "Kumusta" + (P.settings.get().name ? ", " + P.settings.get().name : "") + "! Ako si Lolo Tanda — alam ko ang lahat tungkol sa Paalala at sa mga gawain mo, apo. Magtanong ka lang, o sabihin “paalalahanan mo ako…” at idadagdag ko."
      : "Hi" + (P.settings.get().name ? " " + P.settings.get().name : "") + "! I'm Lolo Tanda — I know everything about Paalala and your tasks, apo. Ask me anything, or say “remind me to…” and I'll add it for you.");
    if (r.query.q) ask(r.query.q);
  };

  /* ---------- chat ---------- */
  var history = [];
  function say(who, html, actions) {
    var log = $("#chat-log"); if (!log) return;
    var el = document.createElement("div");
    el.className = "msg msg--" + who;
    el.innerHTML = "<p>" + html + "</p>" + (actions || "");
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    history.push({ who: who, text: el.textContent });
  }
  P.submits.ask = function (f) { var q = f.q.value.trim(); if (!q) return; f.q.value = ""; ask(q); };
  P.actions["ask-chip"] = function (el) { ask(el.textContent); };
  function ask(q) {
    say("me", esc(q));
    var typing = document.createElement("div"); typing.className = "msg msg--bot msg--typing"; typing.innerHTML = "<p><i></i><i></i><i></i></p>";
    var log = $("#chat-log"); log.appendChild(typing); log.scrollTop = log.scrollHeight;
    Promise.resolve(answer(q)).then(function (a) {
      setTimeout(function () { typing.remove(); say("bot", a.html, a.actions); }, 350);
    });
  }

  /* ---------- understanding the question ---------- */
  var FIL_WORDS = /\b(ano|paano|pano|bakit|ilan|kailan|saan|sino|ko|ako|ba|po|ng|mga|ngayon|bukas|tapos|gawain|wala|hindi|naman|lang|yung|mo|natin|paalalahanan|salamat|kumusta|kamusta)\b/i;
  function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9ñ\s'-]/g, " ").replace(/\s+/g, " ").trim(); }
  // whole words only ("kailan" must not match "ilan")
  function has(q, list) { return list.some(function (w) { return (" " + q + " ").indexOf(" " + w + " ") > -1; }); }

  function answer(raw) {
    var q = " " + norm(raw) + " ", fil = FIL_WORDS.test(raw) || P.settings.get().lang === "fil";
    var T = function (en, tl) { return fil ? tl : en; };
    var today = P.today(), sum = P.results.summary(today);
    var rel = function (iso) { var r = P.rel(iso); return fil ? ({ Today: "Ngayon", Tomorrow: "Bukas", Yesterday: "Kahapon" }[r] || r) : r; };
    // "how do I…/paano…" questions go to the guide first
    var howTo = /^\s*(how|paano|pano|papaano|paanong|where|saan)\b/.test(q) || has(q, ["how do i", "how to", "how can i", "paano mag", "paano ko"]);
    var guideHit = function () {
      var best = null, bestScore = 0;
      GUIDE.forEach(function (g) {
        var sc = 0;
        g.k.forEach(function (k) { if (q.indexOf(" " + k) > -1 || q.indexOf(k + " ") > -1) sc += k.split(" ").length * 2 + k.length / 10; else if (q.indexOf(k) > -1) sc += 1; });
        if (g.id === "add" || g.id === "start") sc *= 0.7; // general answers lose to specific topics
        if (sc > bestScore) { bestScore = sc; best = g; }
      });
      return best && bestScore >= 1.4 ? { html: "<b>" + esc(best.title) + "</b><br>" + esc(fil ? best.fil : best.en),
        actions: '<div class="msg__btns"><button class="btn btn--ghost btn--sm" type="button" data-action="open-guide" data-id="' + best.id + '">' + icon("book") + T("Open in guide", "Buksan sa gabay") + "</button></div>" } : null;
    };
    if (howTo) { var gh = guideHit(); if (gh) return gh; }

    // greetings & thanks
    if (/^\s*(hi|hello|hey|kumusta|kamusta|musta|good (morning|afternoon|evening)|magandang (umaga|hapon|gabi))\b/.test(q)) return { html: T("Hello! How can I help? Try “What's next?” or “How do I add a task?”", "Kumusta! Ano ang maitutulong ko? Subukan ang “Ano susunod ko?” o “Paano magdagdag ng gawain?”") };
    if (has(q, ["thank", "salamat", "thanks", "ty "])) return { html: T("You're welcome! Kaya mo 'yan. 💪", "Walang anuman! Kaya mo 'yan. 💪") };

    // "remind me to …" → offer to add a task
    var m = raw.match(/^\s*(?:please\s+)?(?:remind me(?: to)?|paalalahanan mo ako(?: na)?|paalala(?: na)?|add(?: a)?(?: task)?|idagdag|magdagdag ng)\s*[:\-]?\s*(.+)$/i);
    if (m) {
      var p = P.parseTask(m[1]);
      if (p.title) {
        P._pending = p;
        return { html: T("I'll add: <b>" + esc(p.title) + "</b> — " + esc(P.rel(p.date)) + (p.time ? " at " + P.time(p.time) : "") + (p.repeat !== "none" ? ", " + esc(P.REPEAT[p.repeat].toLowerCase()) : "") + ", proof: " + esc(P.PROOF[p.proof.type].short.toLowerCase()) + ".",
          "Idadagdag ko: <b>" + esc(p.title) + "</b> — " + esc(rel(p.date)) + (p.time ? " sa " + P.time(p.time) : "") + (p.repeat !== "none" ? ", " + esc(P.REPEAT[p.repeat].toLowerCase()) : "") + ", patunay: " + esc(P.PROOF[p.proof.type].short.toLowerCase()) + "."),
          actions: '<div class="msg__btns"><button class="btn btn--primary btn--sm" type="button" data-action="chat-add">' + icon("check") + T("Add it", "Idagdag") + '</button><button class="btn btn--ghost btn--sm" type="button" data-action="chat-edit">' + icon("edit") + T("Edit first", "Baguhin muna") + "</button></div>" };
      }
    }

    // questions about YOUR data
    if (has(q, ["next", "susunod", "sunod", "what now", "ano gagawin", "anong gagawin", "ano ang gagawin", "ano na"])) {
      var open = sum.list.filter(function (o) { return !o.result; });
      if (!open.length) return { html: T(sum.total ? "Nothing left today — all done! 🎉" : "You have no tasks today. Want to add one?", sum.total ? "Wala na — tapos na lahat ngayon! 🎉" : "Wala kang gawain ngayon. Gusto mo bang magdagdag?") };
      var n = open[0];
      return { html: T("Next: <b>" + esc(n.task.title) + "</b>" + (n.task.time ? " at " + P.time(n.task.time) : "") + ". Prove it with " + esc(P.PROOF[n.task.proof.type].short.toLowerCase()) + ".",
        "Susunod: <b>" + esc(n.task.title) + "</b>" + (n.task.time ? " sa " + P.time(n.task.time) : "") + ". Patunayan gamit ang " + esc(P.PROOF[n.task.proof.type].short.toLowerCase()) + "."),
        actions: '<div class="msg__btns"><a class="btn btn--primary btn--sm" href="#/task/' + encodeURIComponent(n.key) + '?prove=1">' + icon("shield") + T("Prove it", "Patunayan") + "</a></div>" };
    }
    if (has(q, ["how many", "ilan", "ilan na", "finished today", "natapos", "progress today", "done today", "tapos ko", "tapos na ba", "did i finish"])) {
      return { html: T("Today: <b>" + (sum.proven + sum.unverified) + " of " + sum.total + "</b> done (" + sum.proven + " proven, " + sum.unverified + " without proof), " + sum.open + " left.",
        "Ngayon: <b>" + (sum.proven + sum.unverified) + " sa " + sum.total + "</b> ang tapos (" + sum.proven + " napatunayan, " + sum.unverified + " walang patunay), " + sum.open + " pa ang natitira.") };
    }
    if (has(q, ["streak", "level", "points", "puntos", "badge"])) {
      var g = P.progress.compute();
      return { html: T("You're level <b>" + g.level + " — " + esc(g.levelName) + "</b> with " + g.points + " points. Streak: " + g.streak + " day(s), best " + g.best + ". Badges: " + g.badges.filter(function (b) { return b.got; }).length + " of " + g.badges.length + ".",
        "Level <b>" + g.level + " — " + esc(g.levelName) + "</b> ka na, " + g.points + " puntos. Streak: " + g.streak + " araw, pinakamahaba " + g.best + ". Badge: " + g.badges.filter(function (b) { return b.got; }).length + " sa " + g.badges.length + "."),
        actions: '<div class="msg__btns"><a class="btn btn--ghost btn--sm" href="#/progress">' + icon("trophy") + T("See progress", "Tingnan") + "</a></div>" };
    }
    if (has(q, ["tomorrow", "bukas"]) && !has(q, ["move", "ilipat", "lipat"])) {
      var tl = P.tasks.on(P.addDays(today, 1)), ev = P.events.on(P.addDays(today, 1));
      if (!tl.length && !ev.length) return { html: T("Nothing planned for tomorrow yet.", "Wala pang plano bukas.") };
      return { html: T("Tomorrow: ", "Bukas: ") + tl.map(function (o) { return "<b>" + esc(o.task.title) + "</b>" + (o.task.time ? " (" + P.time(o.task.time) + ")" : ""); }).concat(ev.map(function (e) { return "📅 " + esc(e.title); })).join(", ") + "." };
    }
    if (has(q, ["missed", "miss", "hindi ko nagawa", "hindi nagawa", "overdue", "lagpas", "late", "nakalimutan", "nakalimutan ko"])) {
      var now = new Date(), late = sum.list.filter(function (o) { return !o.result && o.task.time && P.at(today, o.task.time) < now; });
      return { html: late.length ? T("Overdue today: ", "Lagpas na ngayon: ") + late.map(function (o) { return "<b>" + esc(o.task.title) + "</b> (" + P.time(o.task.time) + ")"; }).join(", ") + T(". Prove them or move them to tomorrow in Night check-in.", ". Patunayan o ilipat bukas sa Night check-in.") : T("Nothing overdue. Nice!", "Walang lagpas. Galing!"),
        actions: late.length ? '<div class="msg__btns"><a class="btn btn--ghost btn--sm" href="#/checkin">' + icon("moon") + "Check-in</a></div>" : "" };
    }
    if (has(q, ["birthday", "kaarawan", "event", "kailan", "when is", "upcoming", "paparating", "exam", "holiday"])) {
      var ups = P.events.upcoming(60), words = q.split(" ").filter(function (w) { return w.length > 2; });
      var hit = ups.filter(function (u) { var t = u.ev.title.toLowerCase(); return words.some(function (w) { return t.indexOf(w) > -1 && !/birthday|kaarawan|kailan|when|event|exam|holiday|the|ang|ni|si/.test(w); }); });
      var list = (hit.length ? hit : ups).slice(0, 4);
      if (!list.length) return { html: T("No events in the next 60 days. Add one in Calendar.", "Walang event sa susunod na 60 araw. Magdagdag sa Kalendaryo.") };
      return { html: list.map(function (u) { return "📅 <b>" + esc(u.ev.title) + "</b> — " + esc(P.date(u.date)) + " (" + (u.inDays === 0 ? T("today", "ngayon") : u.inDays === 1 ? T("tomorrow", "bukas") : T("in " + u.inDays + " days", "sa loob ng " + u.inDays + " araw")) + ")"; }).join("<br>") };
    }

    // questions about the app → best guide entry
    var g2 = guideHit(); if (g2) return g2;

    // harder / general questions → the phone's built-in AI if it has one (free, on the device)
    return builtInAI(raw, fil).then(function (txt) {
      if (txt) return { html: esc(txt).replace(/\n/g, "<br>") + '<br><small class="muted">' + T("Answered by your browser's built-in AI — double-check important facts.", "Sagot ng built-in AI ng browser mo — i-double check ang mahahalagang detalye.") + "</small>" };
      return { html: T("I'm not sure about that one. I can help with Paalala — tasks, proof, alarms, calendar and your progress. Try asking it another way, or check the guide below.",
        "Hindi ako sigurado diyan. Matutulungan kita tungkol sa Paalala — gawain, patunay, alarma, kalendaryo at progreso. Subukang itanong sa ibang paraan, o tingnan ang gabay sa ibaba.") };
    });
  }

  /* Chrome's built-in AI (Gemini Nano) runs on the device when available — free, private.
     On phones/browsers without it, this simply returns nothing. */
  var session = null;
  function builtInAI(q, fil) {
    try {
      var LM = window.LanguageModel || (window.ai && window.ai.languageModel);
      if (!LM) return Promise.resolve(null);
      var make = session ? Promise.resolve(session) : Promise.resolve(LM.availability ? LM.availability() : "available").then(function (a) {
        if (a === "unavailable" || a === "no") return null;
        return LM.create({ initialPrompts: [{ role: "system", content: "You are Lolo Tanda, a wise, warm Filipino grandfather who helps people inside Paalala, a reminder app (tasks with proof: photo, location, timer, checklist; alarms; night check-in; calendar). Answer briefly and simply" + (fil ? " in Filipino (Taglish is okay)." : " in English.") }] });
      }).then(function (s) { session = s; return s; });
      return make.then(function (s) { return s ? Promise.race([s.prompt(q), new Promise(function (r) { setTimeout(function () { r(null); }, 25000); })]) : null; })
        .then(function (txt) {
          txt = String(txt || "").trim();
          // ignore empty answers, errors, or a model that just repeats the question
          if (!txt || /not available|echoing back/i.test(txt) || txt.toLowerCase().indexOf(String(q).toLowerCase()) > -1 && txt.length < q.length + 40) return null;
          return txt;
        }).catch(function () { return null; });
    } catch (e) { return Promise.resolve(null); }
  }

  P.actions["chat-add"] = function () {
    var p = P._pending; if (!p) return;
    var t = P.tasks.save({ title: p.title, notes: "", date: p.date, time: p.time, repeat: p.repeat, remind: 10, important: p.important, proof: p.proof });
    P._pending = null;
    say("bot", "✓ " + (P.settings.get().lang === "fil" ? "Naidagdag: " : "Added: ") + "<b>" + esc(t.title) + "</b>" + (t.time ? " · " + P.time(t.time) : ""));
    if (t.proof.type === "location") P.router.go("edit/" + encodeURIComponent(t.id));
  };
  P.actions["chat-edit"] = function () {
    var p = P._pending; if (!p) return;
    P.state.draft = { title: p.title, notes: "", date: p.date, time: p.time, repeat: p.repeat, remind: 10, important: p.important, proof: p.proof };
    P.router.go("add?tpl=1");
  };
  P.actions["open-guide"] = function (el) {
    var d = $("#g-" + el.dataset.id); if (!d) return;
    d.open = true; d.scrollIntoView({ behavior: P.reduceMotion ? "auto" : "smooth", block: "center" });
    d.classList.remove("flash"); void d.offsetWidth; d.classList.add("flash");
  };
})();
