/* ==========================================================================
   PAALALA — proof checking. Everything runs on the phone (free, private):
   - photo:        on-device picture recognition (TensorFlow.js MobileNet)
   - before/after: compares the two photos (same place? did it change?)
   - text:         reads words in the photo (Tesseract.js OCR)
   - location:     GPS distance to the saved place
   - timer/checklist: checked by the app itself
   Plus a re-used-photo check so an old picture can't prove a new task.
   If a checker can't load (offline, old phone) the proof is saved as
   "not verified" instead of blocking the user.
   ========================================================================== */
(function () {
  "use strict";
  var P = window.P;
  var LIBS = {
    tf: "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js",
    mobilenet: "https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js",
    tesseract: "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js",
  };
  var loaded = {};
  function script(src, ms) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise(function (res, rej) {
      var s = document.createElement("script"), t = setTimeout(function () { rej(new Error("timeout")); }, ms || 30000);
      s.src = src; s.async = true; s.crossOrigin = "anonymous";
      s.onload = function () { clearTimeout(t); res(); };
      s.onerror = function () { clearTimeout(t); delete loaded[src]; rej(new Error("load failed")); };
      document.head.appendChild(s);
    });
    return loaded[src];
  }
  function withTimeout(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error("timeout")); }, ms); })]); }

  /* ---------- small image maths ---------- */
  function pixels(img, w, h) {
    var c = document.createElement("canvas"); c.width = w; c.height = h;
    var x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h);
    return x.getImageData(0, 0, w, h).data;
  }
  function gray(img, n) {
    var d = pixels(img, n, n), g = new Array(n * n);
    for (var i = 0; i < n * n; i++) g[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
    return g;
  }
  // 256-bit "difference hash": the same picture (even resized or re-saved) gets almost
  // the same hash, while a NEW photo of the same place (other day, angle, light) differs a lot
  P.photoHash = function (src) {
    return P.loadImg(src).then(function (img) {
      var w = 17, h = 16, d = pixels(img, w, h), out = "";
      var g = function (x, y) { var i = (y * w + x) * 4; return 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; };
      for (var y = 0; y < h; y++) for (var x = 0; x < w - 1; x++) out += g(x, y) > g(x + 1, y) ? "1" : "0";
      return out;
    });
  };
  var SAME_PHOTO = 10; // max differing bits (of 256) to count as the same photo
  function hamming(a, b) { var n = 0; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; }
  function corr(a, b) {
    var n = a.length, ma = 0, mb = 0, i;
    for (i = 0; i < n; i++) { ma += a[i]; mb += b[i]; }
    ma /= n; mb /= n;
    var num = 0, da = 0, db = 0;
    for (i = 0; i < n; i++) { num += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) * (a[i] - ma); db += (b[i] - mb) * (b[i] - mb); }
    return da && db ? num / Math.sqrt(da * db) : 0;
  }
  function edges(g, n) { // horizontal + vertical gradient magnitude: the layout of a scene
    var e = [];
    for (var y = 0; y < n - 1; y++) for (var x = 0; x < n - 1; x++) e.push(Math.abs(g[y * n + x + 1] - g[y * n + x]) + Math.abs(g[(y + 1) * n + x] - g[y * n + x]));
    return e;
  }
  function hist(img) { // 4x4x4 color histogram, normalized
    var d = pixels(img, 48, 48), h = new Array(64).fill(0);
    for (var i = 0; i < d.length; i += 4) h[(d[i] >> 6) * 16 + (d[i + 1] >> 6) * 4 + (d[i + 2] >> 6)]++;
    return h.map(function (v) { return v / (48 * 48); });
  }
  function histOverlap(a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += Math.min(a[i], b[i]); return s; }

  /* every proof photo is compared with earlier ones so the same picture can't be reused */
  function reused(hash, skipKey) {
    var res = P.results.all(), hit = null;
    Object.keys(res).some(function (k) {
      if (k === skipKey) return false;
      var hs = res[k].proof && res[k].proof.hashes || [];
      return hs.some(function (h) { if (h.length === hash.length && hamming(h, hash) <= SAME_PHOTO) { hit = k; return true; } return false; });
    });
    return hit;
  }

  /* ---------- the checkers ---------- */
  var model = null;
  function classify(img) {
    var load = model ? Promise.resolve(model) : script(LIBS.tf, 40000).then(function () { return script(LIBS.mobilenet, 30000); })
      .then(function () { return withTimeout(window.mobilenet.load({ version: 2, alpha: 1.0 }), 60000); })
      .then(function (m) { model = m; return m; });
    return load.then(function (m) { return m.classify(img, 10); });
  }
  function photoCheck(task, src) {
    var kind = P.PHOTO_KINDS[task.proof.kind || "other"] || P.PHOTO_KINDS.other;
    var extra = String(task.proof.keywords || "").toLowerCase().split(/[,;]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var want = kind.labels.map(function (l) { return l.toLowerCase(); }).concat(extra).concat(task.proof.learned || []);
    if (!want.length) return Promise.resolve({ verified: false, checked: false, why: "Saved. This kind of photo isn't checked automatically." });
    return P.loadImg(src).then(classify).then(function (preds) {
      var seen = preds.map(function (p) { return { name: p.className.split(",")[0], all: p.className.toLowerCase(), prob: p.probability }; });
      var hits = seen.filter(function (p) { return want.some(function (w) { return p.all.indexOf(w) > -1; }); });
      var score = hits.reduce(function (s, p) { return s + p.prob; }, 0);
      var ok = score >= 0.06 || hits.some(function (h) { return h.prob >= 0.04; });
      return {
        verified: ok, checked: true, score: Math.round(score * 100),
        seen: seen.slice(0, 3).map(function (p) { return p.name; }),
        why: ok ? "Looks right — we can see " + hits.slice(0, 2).map(function (h) { return h.name; }).join(" and ") + "."
          : "Hmm, this doesn't look like " + kind.label.toLowerCase() + ". We see " + seen.slice(0, 2).map(function (p) { return p.name; }).join(", ") + ".",
      };
    });
  }
  function beforeAfterCheck(beforeSrc, afterSrc) {
    return Promise.all([P.loadImg(beforeSrc), P.loadImg(afterSrc)]).then(function (im) {
      var n = 24, a = gray(im[0], n), b = gray(im[1], n);
      var layout = corr(edges(a, n), edges(b, n));
      var colors = histOverlap(hist(im[0]), hist(im[1]));
      var diff = a.reduce(function (s, v, i) { return s + Math.abs(v - b[i]); }, 0) / a.length;
      var same = layout > 0.25 || colors > 0.62;
      var changed = diff > 9 || colors < 0.9;
      var r = { checked: true, score: Math.round(layout * 100), verified: same && changed };
      r.why = !same ? "These two photos don't look like the same place. Take both from the same spot."
        : !changed ? "The two photos look almost the same — we can't see what changed."
        : "Same place, and it changed. Nice work!";
      return r;
    });
  }
  var STOP = ["the", "and", "for", "with", "my", "mga", "ang", "ng", "sa", "na", "at", "to", "do", "finish", "tapusin", "gawin", "of", "a"];
  function textCheck(task, src) {
    var kws = String(task.proof.keywords || "").toLowerCase().split(/[,;]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!kws.length) kws = String(task.title).toLowerCase().split(/[^a-zñ0-9]+/).filter(function (w) { return w.length > 3 && STOP.indexOf(w) < 0; });
    return script(LIBS.tesseract, 40000).then(function () {
      return withTimeout(window.Tesseract.recognize(src, "eng"), 90000);
    }).then(function (out) {
      var text = String(out && out.data && out.data.text || "").replace(/\s+/g, " ").trim();
      var low = text.toLowerCase(), letters = (low.match(/[a-z]/g) || []).length;
      var hit = kws.filter(function (k) { return low.indexOf(k) > -1; });
      var ok = hit.length > 0 || (letters >= 40 && !String(task.proof.keywords || "").trim());
      return {
        checked: true, verified: ok, text: text.slice(0, 280),
        why: hit.length ? "Found “" + hit.slice(0, 3).join("”, “") + "” in your photo." : ok ? "We can read written work in the photo." :
          letters < 15 ? "We couldn't read any writing. Take a clearer, closer photo in good light." : "We read the page but didn't find " + (kws.length ? "“" + kws.slice(0, 3).join("”, “") + "”" : "the task words") + ".",
      };
    });
  }
  function locationCheck(task) {
    var place = task.proof.place;
    if (!place) return Promise.resolve({ checked: false, verified: false, why: "No place saved for this task." });
    return new Promise(function (res) {
      if (!navigator.geolocation) return res({ checked: false, verified: false, why: "Location isn't available on this browser." });
      navigator.geolocation.getCurrentPosition(function (pos) {
        var me = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        var m = Math.round(P.distance(me, place)), allow = (place.radius || 150) + Math.min(pos.coords.accuracy || 0, 150);
        res({ checked: true, verified: m <= allow, meters: m,
          why: m <= allow ? "You're at " + (place.label || "the place") + "." : "You're about " + (m >= 1000 ? (m / 1000).toFixed(1) + " km" : m + " m") + " away from " + (place.label || "the place") + "." });
      }, function (err) {
        res({ checked: false, verified: false, why: err.code === 1 ? "Location permission is off. Allow it to prove you're there." : "Couldn't get your location. Try again outside." });
      }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 30000 });
    });
  }

  /* ---------- public: check a proof, then save the result ---------- */
  // input: { photos:[dataUrl...], items:[bool], minutes }
  P.proof = {
    check: function (task, input, key) {
      var type = task.proof && task.proof.type || "none", photos = input.photos || [];
      var job;
      if (type === "photo") job = photoCheck(task, photos[0]);
      else if (type === "beforeafter") job = beforeAfterCheck(photos[0], photos[1]);
      else if (type === "text") job = textCheck(task, photos[0]);
      else if (type === "location") job = locationCheck(task);
      else if (type === "timer") job = Promise.resolve({ checked: true, verified: (input.minutes || 0) >= (task.proof.minutes || 1), why: "Focused for " + P.dur(input.minutes || 0) + "." });
      else if (type === "checklist") {
        var items = task.proof.items || [], done = (input.items || []).filter(Boolean).length;
        var all = items.length > 0 && done === items.length;
        job = Promise.resolve({ checked: true, verified: all, partial: !all && done >= items.length / 2,
          why: all ? "All " + items.length + " items ticked." : done >= items.length / 2 ? "Almost — " + done + " of " + items.length + " ticked." : done + " of " + items.length + " items ticked." });
      } else job = Promise.resolve({ checked: true, verified: true, why: "Marked as done." });

      // "new photo only": refuse photos that were taken a while ago (e.g. picked from the gallery)
      if (task.proof.live && (input.ages || []).some(function (a) { return a > 15 * 60000; })) {
        var age = Math.max.apply(null, input.ages);
        job = Promise.resolve({ verified: false, checked: true, old: true,
          why: "This photo is from " + (age > 864e5 ? Math.round(age / 864e5) + " day(s)" : age > 36e5 ? Math.round(age / 36e5) + " hour(s)" : Math.round(age / 60000) + " minutes") + " ago. This task needs a new photo taken now." });
      }
      // handle a checker that fails to load right away (offline, old phone)
      var FAIL = "We couldn't check it right now — you may be offline, or the photo checker is still downloading. Try again, or save it as not verified.";
      job = job.then(null, function () { return { verified: false, checked: false, why: FAIL }; });
      // photos: never accept a picture that was already used as proof
      var hashes = Promise.all(photos.map(P.photoHash));
      return hashes.then(function (hs) {
        var dup = hs.map(function (h) { return reused(h, key); }).filter(Boolean)[0];
        if (type === "beforeafter" && hs.length === 2 && hamming(hs[0], hs[1]) <= SAME_PHOTO) {
          return { verified: false, checked: true, why: "Before and after are the same photo. Take a new photo after you finish.", hashes: hs };
        }
        if (dup) return { verified: false, checked: true, why: "This photo was already used as proof before. Take a new one.", hashes: hs, reused: true };
        return job.then(function (r) { r.hashes = hs; return r; });
      });
    },
    // save photos to IndexedDB (with a time stamp like a receipt) and store the result
    save: function (occ, check, input) {
      var ids = (input.photos || []).map(function () { return "ph_" + P.uid(); });
      var labels = occ.task.proof.type === "beforeafter" ? ["BEFORE", "AFTER"] : [];
      return Promise.all((input.photos || []).map(function (src, i) {
        return P.proof.stamp(src, (labels[i] ? labels[i] + " · " : "") + occ.task.title, check.verified).then(function (out) { return P.photos.put(ids[i], out); });
      })).then(function () {
        var prev = P.results.get(occ.key);
        if (prev && prev.proof) (prev.proof.photos || []).forEach(P.photos.del);
        return P.results.set(occ.key, {
          status: check.verified ? "done" : "unverified",
          proof: { type: occ.task.proof && occ.task.proof.type || "none", verified: !!check.verified, checked: !!check.checked, why: check.why, score: check.score, partial: !!check.partial, taught: !!check.taught,
            seen: check.seen, text: check.text, meters: check.meters, minutes: input.minutes, items: input.items, photos: ids, hashes: check.hashes || [] },
        });
      });
    },
    // "teach it": remember what the recognizer saw so similar photos pass next time
    learn: function (task, seen) {
      var t = P.tasks.get(task.id) || task;
      t.proof.learned = (t.proof.learned || []).concat((seen || []).map(function (s) { return String(s).toLowerCase(); }))
        .filter(function (v, i, a) { return v && a.indexOf(v) === i; }).slice(-20);
      P.tasks.save(t);
      return t;
    },
    // light and sharpness check, shown as a hint before checking
    quality: function (src) {
      return P.loadImg(src).then(function (img) {
        var n = 64, g = gray(img, n), mean = g.reduce(function (a, b) { return a + b; }, 0) / g.length, lap = [], x, y;
        for (y = 1; y < n - 1; y++) for (x = 1; x < n - 1; x++) lap.push(4 * g[y * n + x] - g[y * n + x - 1] - g[y * n + x + 1] - g[(y - 1) * n + x] - g[(y + 1) * n + x]);
        var m = lap.reduce(function (a, b) { return a + b; }, 0) / lap.length, v = lap.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / lap.length;
        return { dark: mean < 45, bright: mean > 235, blurry: v < 40, mean: Math.round(mean), sharp: Math.round(v) };
      });
    },
    // write "✓ Paalala · task · date time" across the bottom of a proof photo
    stamp: function (src, text, ok) {
      return P.loadImg(src).then(function (img) {
        var c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
        var x = c.getContext("2d"), h = Math.max(28, Math.round(img.height * 0.07));
        x.drawImage(img, 0, 0);
        x.fillStyle = "rgba(20,16,60,.72)"; x.fillRect(0, img.height - h, img.width, h);
        x.fillStyle = ok ? "#F5A524" : "#FCD34D"; x.font = "800 " + Math.round(h * 0.42) + "px sans-serif"; x.textBaseline = "middle";
        var when = new Date().toLocaleString("en-PH", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
        var label = (ok ? "✓ " : "") + "Paalala";
        x.fillText(label, h * 0.4, img.height - h / 2);
        var w = x.measureText(label).width;
        x.fillStyle = "#fff"; x.font = "600 " + Math.round(h * 0.36) + "px sans-serif";
        var rest = " · " + text + " · " + when, max = img.width - w - h * 0.8;
        while (x.measureText(rest).width > max && rest.length > 8) rest = rest.slice(0, -2);
        x.fillText(rest, h * 0.4 + w, img.height - h / 2);
        return c.toDataURL("image/jpeg", 0.8);
      }).catch(function () { return src; });
    },
    preload: function (type) { // start downloading the checker while the user takes the photo
      if (type === "photo") script(LIBS.tf, 40000).then(function () { return script(LIBS.mobilenet, 30000); }).catch(function () {});
      if (type === "text") script(LIBS.tesseract, 40000).catch(function () {});
    },
  };
})();
