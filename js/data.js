/* ==========================================================================
   PAALALA — data: settings, tasks (with repeat rules and proof type),
   per-day results ("did you finish?"), events/occasions and PH holidays.
   Everything is saved on this device.
   ========================================================================== */
(function () {
  "use strict";
  var P = window.P, S = P.store;

  /* ---------- Settings ---------- */
  var DEFAULTS = {
    name: "",
    bedtime: "21:30",            // night check-in
    quiet: { on: true, days: [1, 2, 3, 4, 5], from: "07:00", to: "16:00" }, // school/work: buzz only
    strict: false,               // alarm keeps ringing until proof is sent
    followUp: 30,                // ask again N minutes after the task time if not proven
    sound: "chime",              // chime | bell | beep
    holidays: true,
    theme: "light",               // light | dark
    accent: "indigo",             // unlocked by leveling up
    lang: "en",                   // en | fil
    onboarded: false,
  };
  P.settings = {
    get: function () { var s = S.get("settings", {}); var out = Object.assign({}, DEFAULTS, s); out.quiet = Object.assign({}, DEFAULTS.quiet, s.quiet || {}); return out; },
    set: function (patch) { var s = Object.assign(this.get(), patch); S.set("settings", s); return s; },
  };

  /* ---------- Proof types ---------- */
  P.PROOF = {
    none: { label: "No proof", short: "Tick only", icon: "check", desc: "Just tick it when you're done." },
    photo: { label: "Photo", short: "Photo", icon: "camera", desc: "Take a photo of the result — we check it matches the task." },
    beforeafter: { label: "Before & after", short: "Before & after", icon: "compare", desc: "Two photos of the same place: before and after." },
    text: { label: "Photo of written work", short: "Written work", icon: "doc", desc: "Photo of homework, notes or a receipt — we read the words." },
    location: { label: "Location", short: "Be there", icon: "pin", desc: "Prove you're at the place (gym, school, church…)." },
    timer: { label: "Focus timer", short: "Timer", icon: "timer", desc: "Keep Paalala open while you work for the set minutes." },
    checklist: { label: "Checklist", short: "Checklist", icon: "list", desc: "Tick every item on a list." },
  };

  /* What a photo should show → objects the on-device recognizer may see (ImageNet labels). */
  P.PHOTO_KINDS = {
    dishes: { label: "Clean dishes / sink", words: ["dish", "plate", "hugas", "pinggan", "sink", "kitchen", "kusina"], labels: ["plate", "dishwasher", "washbasin", "tub", "dish rack", "plate rack", "mixing bowl", "soup bowl", "cup", "coffee mug", "frying pan", "wok", "pot", "ladle", "spatula", "kitchen", "refrigerator", "stove", "microwave"] },
    bed: { label: "Made bed / clean room", words: ["bed", "kama", "room", "kwarto", "linis", "clean", "ayos"], labels: ["quilt", "four-poster", "studio couch", "pillow", "sleeping bag", "wardrobe", "chiffonier", "bookcase", "window shade", "sliding door", "home theater", "desk", "dining table"] },
    study: { label: "Books / homework / notes", words: ["study", "aral", "homework", "assignment", "book", "read", "basa", "notes", "review", "exam", "math", "science"], labels: ["notebook", "book jacket", "binder", "comic book", "envelope", "menu", "rule", "ballpoint", "fountain pen", "pencil box", "pencil sharpener", "desk", "laptop", "library", "crossword puzzle", "web site"] },
    laptop: { label: "Laptop / computer work", words: ["laptop", "computer", "work", "trabaho", "code", "report", "email", "type"], labels: ["laptop", "notebook", "desktop computer", "computer keyboard", "monitor", "screen", "mouse", "web site", "desk", "space bar"] },
    food: { label: "Food / meal", words: ["eat", "kain", "lunch", "breakfast", "dinner", "meal", "cook", "luto", "food"], labels: ["plate", "pizza", "cheeseburger", "hotdog", "burrito", "carbonara", "potpie", "meat loaf", "soup bowl", "consomme", "hot pot", "guacamole", "ice cream", "trifle", "bagel", "French loaf", "banana", "orange", "lemon", "pineapple", "Granny Smith", "strawberry", "broccoli", "head cabbage", "frying pan", "wok", "mixing bowl", "dining table"] },
    exercise: { label: "Exercise / gym", words: ["exercise", "gym", "workout", "ehersisyo", "run", "takbo", "jog", "bike", "walk", "lakad", "sport"], labels: ["dumbbell", "barbell", "horizontal bar", "parallel bars", "balance beam", "punching bag", "running shoe", "sweatshirt", "jersey", "mountain bike", "bicycle-built-for-two", "basketball", "volleyball", "soccer ball", "racket", "tennis ball", "swimming trunks", "treadmill"] },
    laundry: { label: "Laundry / clothes", words: ["laundry", "laba", "clothes", "damit", "fold", "tupi", "iron", "plantsa"], labels: ["washer", "clothes dryer", "iron", "jersey", "sweatshirt", "T-shirt", "cardigan", "jean", "miniskirt", "pajama", "suit", "wool", "velvet", "apron", "laundry basket", "hamper", "hanger", "bath towel"] },
    plants: { label: "Plants / garden", words: ["plant", "halaman", "dilig", "garden", "hardin"], labels: ["pot", "daisy", "vase", "greenhouse", "lakeside", "rapeseed", "corn", "ear", "hay", "picket fence", "watering can", "acorn squash", "cucumber", "zucchini"] },
    pet: { label: "Pet care", words: ["dog", "aso", "cat", "pusa", "pet", "feed", "pakain"], labels: ["golden retriever", "Labrador retriever", "Chihuahua", "pug", "beagle", "Shih-Tzu", "Pomeranian", "tabby", "tiger cat", "Persian cat", "Egyptian cat", "Siamese cat", "dog", "cat", "goldfish", "bird"] },
    trash: { label: "Trash taken out", words: ["trash", "basura", "garbage", "tapon"], labels: ["ashcan", "plastic bag", "bucket", "barrel", "carton", "packet", "crate"] },
    clean: { label: "Cleaned floor / bathroom", words: ["mop", "walis", "sweep", "floor", "sahig", "bathroom", "cr", "banyo", "toilet"], labels: ["mop", "broom", "swab", "bucket", "toilet seat", "toilet tissue", "bathtub", "shower curtain", "washbasin", "tub", "plunger", "vacuum"] },
    dressed: { label: "Dressed / uniform", words: ["dress", "bihis", "uniform", "ligo", "bath", "ready", "handa", "outfit"], labels: ["jersey", "suit", "sweatshirt", "cardigan", "trench coat", "lab coat", "military uniform", "academic gown", "abaya", "bow tie", "Windsor tie", "jean", "miniskirt", "running shoe", "loafer", "sandal", "sunglasses", "wig"] },
    water: { label: "Drinking water", words: ["water", "tubig", "drink", "inom", "hydrate"], labels: ["water bottle", "water jug", "beer glass", "goblet", "cup", "coffee mug", "pitcher", "pop bottle", "measuring cup", "water tower"] },
    groceries: { label: "Groceries / shopping", words: ["grocery", "groceries", "palengke", "market", "bili", "buy", "shop", "pamili"], labels: ["grocery store", "shopping basket", "shopping cart", "paper towel", "plastic bag", "carton", "banana", "orange", "lemon", "pineapple", "head cabbage", "broccoli", "bell pepper", "cucumber", "packet", "bakery", "butcher shop", "confectionery"] },
    vehicle: { label: "Car / bike / motorcycle", words: ["car", "kotse", "bike", "bisikleta", "motor", "wash car", "carwash", "linis kotse"], labels: ["sports car", "convertible", "minivan", "jeep", "pickup", "cab", "beach wagon", "limousine", "car wheel", "moped", "motor scooter", "mountain bike", "tricycle", "crash helmet", "car mirror", "grille"] },
    bag: { label: "Bag / things packed", words: ["bag", "pack", "bag", "gamit", "dala", "baon"], labels: ["backpack", "mailbag", "purse", "wallet", "pencil box", "lunch box", "water bottle", "notebook", "laptop", "umbrella", "sunglasses", "cellular telephone"] },
    medicine: { label: "Medicine / vitamins", words: ["medicine", "gamot", "vitamin", "bitamina", "pill", "tablet", "inhaler"], labels: ["pill bottle", "medicine chest", "syringe", "band aid", "lotion", "sunscreen", "water bottle", "cup"] },
    other: { label: "Something else (no auto-check)", words: [], labels: [] },
  };
  P.guessPhotoKind = function (title) {
    var t = String(title || "").toLowerCase(), best = "other";
    Object.keys(P.PHOTO_KINDS).some(function (k) {
      return P.PHOTO_KINDS[k].words.some(function (w) { if (t.indexOf(w) > -1) { best = k; return true; } return false; });
    });
    return best;
  };

  /* ---------- Repeat rules ---------- */
  P.REPEAT = { none: "Once", daily: "Every day", weekdays: "Weekdays (Mon–Fri)", weekly: "Every week", monthly: "Every month", yearly: "Every year" };
  function occursOn(item, iso) {
    if (item.date === iso) return true;
    if (!item.repeat || item.repeat === "none" || iso < item.date) return false;
    if (item.until && iso > item.until) return false;
    var a = P.parseIso(item.date), d = P.parseIso(iso);
    switch (item.repeat) {
      case "daily": return true;
      case "weekdays": return d.getDay() > 0 && d.getDay() < 6;
      case "weekly": return d.getDay() === a.getDay();
      case "monthly": return d.getDate() === a.getDate();
      case "yearly": return d.getDate() === a.getDate() && d.getMonth() === a.getMonth();
    }
    return false;
  }
  P.occursOn = occursOn;

  /* ---------- Tasks ---------- */
  // task: { id, title, notes, date, time, repeat, until, important, remind (min before),
  //         proof: { type, kind, keywords, place:{lat,lng,label,radius}, minutes, items:[] } }
  P.tasks = {
    all: function () { return S.get("tasks", []); },
    get: function (id) { return this.all().filter(function (t) { return t.id === id; })[0] || null; },
    save: function (t) {
      t.id = t.id || "t_" + P.uid();
      var list = this.all().filter(function (x) { return x.id !== t.id; });
      list.push(t);
      S.set("tasks", list);
      document.dispatchEvent(new CustomEvent("paalala:changed"));
      return t;
    },
    remove: function (id) {
      S.set("tasks", this.all().filter(function (t) { return t.id !== id; }));
      var res = S.get("results", {});
      Object.keys(res).forEach(function (k) { if (k.indexOf(id + "@") === 0) { (res[k].photos || []).forEach(P.photos.del); delete res[k]; } });
      S.set("results", res);
      document.dispatchEvent(new CustomEvent("paalala:changed"));
    },
    // occurrences on a day, sorted by time (no time = end of list)
    on: function (iso) {
      return this.all().filter(function (t) { return occursOn(t, iso) && !(t.skipDates || []).some(function (d) { return d === iso; }); })
        .map(function (t) { return { task: t, date: iso, key: t.id + "@" + iso, result: P.results.get(t.id + "@" + iso) }; })
        .sort(function (a, b) { return (P.hm(a.task.time) == null ? 9999 : P.hm(a.task.time)) - (P.hm(b.task.time) == null ? 9999 : P.hm(b.task.time)); });
    },
    // skip one occurrence of a repeating task, or move a one-off task to another day
    moveTo: function (task, fromIso, toIso) {
      if (!task.repeat || task.repeat === "none") { task.date = toIso; this.save(task); return; }
      task.skipDates = (task.skipDates || []).concat([fromIso]);
      this.save(task);
      var copy = Object.assign({}, task, { id: null, date: toIso, repeat: "none", skipDates: [], movedFrom: task.id });
      this.save(copy);
    },
  };

  // move one occurrence to another day and/or time (one-off tasks move; repeating tasks get a one-off copy)
  P.tasks.reschedule = function (task, fromIso, toIso, time) {
    if (!task.repeat || task.repeat === "none") { task.date = toIso; if (time) task.time = time; return this.save(task); }
    task.skipDates = (task.skipDates || []).concat([fromIso]);
    this.save(task);
    return this.save(Object.assign({}, task, { id: null, date: toIso, time: time || task.time, repeat: "none", skipDates: [], movedFrom: task.id }));
  };

  /* ---------- Results: did you finish? (one per task per day) ---------- */
  // { status: "done" | "unverified" | "skipped", at, proof: { type, verified, score, why, photos:[ids], text, meters, minutes } }
  P.results = {
    all: function () { return S.get("results", {}); },
    get: function (key) { return this.all()[key] || null; },
    set: function (key, r) {
      var all = this.all();
      r.at = r.at || Date.now();
      all[key] = r;
      S.set("results", all);
      document.dispatchEvent(new CustomEvent("paalala:changed"));
      return r;
    },
    clear: function (key) {
      var all = this.all();
      if (all[key]) (all[key].proof && all[key].proof.photos || []).forEach(P.photos.del);
      delete all[key];
      S.set("results", all);
      document.dispatchEvent(new CustomEvent("paalala:changed"));
    },
    summary: function (iso) {
      var list = P.tasks.on(iso), s = { total: list.length, proven: 0, unverified: 0, skipped: 0, open: 0, list: list };
      list.forEach(function (o) {
        var r = o.result;
        if (!r) s.open++;
        else if (r.status === "done") s.proven++;
        else if (r.status === "unverified") s.unverified++;
        else s.skipped++;
      });
      return s;
    },
    // days in a row (ending today or yesterday) where every task was finished
    streak: function () {
      var n = 0, iso = P.today(), first = true;
      for (var i = 0; i < 400; i++) {
        var s = this.summary(iso);
        if (s.total) {
          if (s.open + s.skipped === 0) n++;
          else if (!(first && s.open)) break; // today still in progress doesn't break the streak
        }
        first = false;
        iso = P.addDays(iso, -1);
      }
      return n;
    },
  };

  /* ---------- Events & occasions ---------- */
  P.EVENT_TYPES = {
    birthday: { label: "Birthday", icon: "cake" },
    anniversary: { label: "Anniversary", icon: "heart" },
    exam: { label: "Exam / deadline", icon: "doc" },
    appointment: { label: "Appointment", icon: "clock" },
    holiday: { label: "Holiday", icon: "flag" },
    other: { label: "Event", icon: "star" },
  };
  // event: { id, title, type, date, time, repeat, remind: [days before], note }
  P.events = {
    all: function () { return S.get("events", []); },
    get: function (id) { return this.all().filter(function (e) { return e.id === id; })[0] || null; },
    save: function (e) {
      e.id = e.id || "e_" + P.uid();
      var list = this.all().filter(function (x) { return x.id !== e.id; });
      list.push(e); S.set("events", list);
      document.dispatchEvent(new CustomEvent("paalala:changed"));
      return e;
    },
    remove: function (id) { S.set("events", this.all().filter(function (e) { return e.id !== id; })); document.dispatchEvent(new CustomEvent("paalala:changed")); },
    on: function (iso) {
      var out = this.all().filter(function (e) { return occursOn(e, iso); });
      if (P.settings.get().holidays) out = out.concat(P.holidays(P.parseIso(iso).getFullYear()).filter(function (h) { return h.date === iso; }));
      return out;
    },
    upcoming: function (days) {
      var out = [], iso = P.today();
      for (var i = 0; i <= days; i++) {
        var d = P.addDays(iso, i);
        this.on(d).forEach(function (e) { out.push({ ev: e, date: d, inDays: i }); });
      }
      return out;
    },
  };

  /* ---------- Philippine holidays (regular + special non-working) ---------- */
  function easter(y) { // Anonymous Gregorian algorithm
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, month - 1, day);
  }
  var LUNAR_NY = { 2025: "01-29", 2026: "02-17", 2027: "02-06", 2028: "01-26", 2029: "02-13", 2030: "02-03" };
  var cache = {};
  P.holidays = function (y) {
    if (cache[y]) return cache[y];
    var mk = function (md, title) { return { id: "h_" + y + md, title: title, type: "holiday", date: y + "-" + md, builtIn: true }; };
    var e = easter(y), rel = function (n, t) { var d = new Date(e); d.setDate(d.getDate() + n); return mk(P.iso(d).slice(5), t); };
    var aug = new Date(y, 7, 31); while (aug.getDay() !== 1) aug.setDate(aug.getDate() - 1); // last Monday of August
    var list = [
      mk("01-01", "New Year's Day"), mk("02-25", "EDSA People Power Anniversary"),
      rel(-3, "Maundy Thursday"), rel(-2, "Good Friday"), rel(-1, "Black Saturday"),
      mk("04-09", "Araw ng Kagitingan"), mk("05-01", "Labor Day"), mk("06-12", "Independence Day"),
      mk("08-21", "Ninoy Aquino Day"), mk(P.iso(aug).slice(5), "National Heroes Day"),
      mk("11-01", "All Saints' Day"), mk("11-02", "All Souls' Day"), mk("11-30", "Bonifacio Day"),
      mk("12-08", "Immaculate Conception"), mk("12-24", "Christmas Eve"), mk("12-25", "Christmas Day"),
      mk("12-30", "Rizal Day"), mk("12-31", "New Year's Eve"),
    ];
    if (LUNAR_NY[y]) list.push(mk(LUNAR_NY[y], "Chinese New Year"));
    cache[y] = list;
    return list;
  };

  /* ---------- Backup ---------- */
  P.backup = {
    export: function () {
      return JSON.stringify({ app: "paalala", v: 1, at: Date.now(), settings: P.settings.get(), tasks: P.tasks.all(), events: P.events.all(), results: P.results.all() }, null, 1);
    },
    import: function (text) {
      var d = JSON.parse(text);
      if (d.app !== "paalala") throw new Error("This isn't a Paalala backup file.");
      S.set("settings", d.settings || {}); S.set("tasks", d.tasks || []); S.set("events", d.events || []); S.set("results", d.results || {});
      document.dispatchEvent(new CustomEvent("paalala:changed"));
    },
  };
})();
