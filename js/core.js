/* ==========================================================================
   PAALALA — core helpers: DOM, storage (localStorage + IndexedDB for photos),
   dates, formatting, icons, toasts, bottom sheets and a tiny hash router.
   ========================================================================== */
window.P = window.P || {};
(function () {
  "use strict";
  var P = window.P;

  /* ---------- DOM ---------- */
  P.$ = function (s, r) { return (r || document).querySelector(s); };
  P.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  P.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  };
  P.icon = function (id, cls) { return '<svg class="i' + (cls ? " " + cls : "") + '" aria-hidden="true"><use href="#i-' + id + '"/></svg>'; };
  P.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  P.reduceMotion = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- localStorage (safe in private mode) ---------- */
  P.store = {
    get: function (k, d) { try { var v = localStorage.getItem("paalala." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("paalala." + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del: function (k) { try { localStorage.removeItem("paalala." + k); } catch (e) {} },
  };

  /* ---------- IndexedDB for proof photos (they are too big for localStorage) ---------- */
  var dbP = null;
  function db() {
    if (dbP) return dbP;
    dbP = new Promise(function (res, rej) {
      if (!window.indexedDB) return rej(new Error("no idb"));
      var r = indexedDB.open("paalala", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("photos"); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
    return dbP;
  }
  function tx(mode, fn) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction("photos", mode), st = t.objectStore("photos"), out = fn(st);
        t.oncomplete = function () { res(out && out.result !== undefined ? out.result : undefined); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }
  // falls back to memory when IndexedDB is unavailable (e.g. some private modes)
  var mem = {};
  P.photos = {
    put: function (id, dataUrl) { return tx("readwrite", function (s) { return s.put(dataUrl, id); }).catch(function () { mem[id] = dataUrl; }); },
    get: function (id) { return tx("readonly", function (s) { return s.get(id); }).catch(function () { return mem[id]; }); },
    del: function (id) { return tx("readwrite", function (s) { return s.delete(id); }).catch(function () { delete mem[id]; }); },
    clear: function () { return tx("readwrite", function (s) { return s.clear(); }).catch(function () { mem = {}; }); },
  };

  /* ---------- Images: shrink a picked photo to a JPEG data URL ---------- */
  P.readImage = function (file, max, q) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type)) return reject(new Error("Please choose a photo."));
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var k = Math.min(1, (max || 900) / Math.max(img.width, img.height));
        var c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL("image/jpeg", q || 0.75));
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("That photo couldn't be opened.")); };
      img.src = url;
    });
  };
  P.loadImg = function (src) {
    return new Promise(function (res, rej) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = rej; i.src = src; });
  };

  /* ---------- Dates & formatting ---------- */
  P.pad = function (n) { return (n < 10 ? "0" : "") + n; };
  P.iso = function (d) { return d.getFullYear() + "-" + P.pad(d.getMonth() + 1) + "-" + P.pad(d.getDate()); };
  P.parseIso = function (s) { var p = String(s).split("-"); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); };
  P.today = function () { return P.iso(new Date()); };
  P.addDays = function (iso, n) { var d = P.parseIso(iso); d.setDate(d.getDate() + n); return P.iso(d); };
  P.hm = function (s) { if (!s) return null; var p = String(s).split(":"); return Number(p[0]) * 60 + Number(p[1] || 0); };
  P.at = function (iso, time) { var d = P.parseIso(iso); var m = P.hm(time) || 0; d.setHours(Math.floor(m / 60), m % 60, 0, 0); return d; };
  P.time = function (t) {
    if (!t) return "";
    var m = typeof t === "string" ? P.hm(t) : t.getHours() * 60 + t.getMinutes();
    var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? "PM" : "AM";
    return ((h + 11) % 12 + 1) + ":" + P.pad(mm) + " " + ap;
  };
  P.date = function (iso, long) {
    return P.parseIso(iso).toLocaleDateString("en-PH", long ? { weekday: "long", month: "long", day: "numeric" } : { weekday: "short", month: "short", day: "numeric" });
  };
  P.rel = function (iso) {
    var t = P.today();
    if (iso === t) return "Today";
    if (iso === P.addDays(t, 1)) return "Tomorrow";
    if (iso === P.addDays(t, -1)) return "Yesterday";
    return P.date(iso);
  };
  P.dur = function (min) { min = Math.round(min); if (min < 60) return min + " min"; var h = Math.floor(min / 60), m = min % 60; return h + " h" + (m ? " " + m + " min" : ""); };
  P.greeting = function () { var h = new Date().getHours(); return h < 12 ? "Magandang umaga" : h < 18 ? "Magandang hapon" : "Magandang gabi"; };
  P.distance = function (a, b) {
    var R = 6371000, r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  };

  /* ---------- Toasts ---------- */
  P.toast = function (title, text, ic, tone) {
    var wrap = P.$(".toasts"), el = document.createElement("div");
    el.className = "toast" + (tone ? " toast--" + tone : "");
    el.setAttribute("role", "status");
    el.innerHTML = '<span class="toast__ic">' + P.icon(ic || "check") + "</span><div><strong>" + P.esc(title) + "</strong>" + (text ? "<span>" + P.esc(text) + "</span>" : "") + "</div>";
    wrap.appendChild(el);
    while (wrap.children.length > 3) wrap.firstChild.remove();
    setTimeout(function () { el.classList.add("is-leaving"); setTimeout(function () { el.remove(); }, 300); }, 3400);
  };

  /* ---------- Bottom sheet ---------- */
  var sheet, lastFocus, onClose;
  P.sheet = {
    open: function (title, html, opts) {
      sheet = sheet || P.$("#sheet");
      opts = opts || {};
      P.$(".sheet__title", sheet).textContent = title;
      var body = P.$(".sheet__body", sheet);
      body.innerHTML = html;
      body.scrollTop = 0;
      sheet.dataset.size = opts.size || "";
      sheet.classList.toggle("is-locked", !!opts.locked);
      onClose = opts.onClose || null;
      if (sheet.hidden) {
        lastFocus = document.activeElement;
        sheet.hidden = false;
        document.body.classList.add("is-locked");
        requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add("is-open"); }); });
      }
      setTimeout(function () { var f = P.$("[autofocus]", body) || P.$(".sheet__panel", sheet); try { f.focus({ preventScroll: true }); } catch (e) {} }, 80);
      return body;
    },
    close: function (force) {
      if (!sheet || sheet.hidden) return;
      if (sheet.classList.contains("is-locked") && !force) return;
      sheet.classList.remove("is-open", "is-locked");
      document.body.classList.remove("is-locked");
      var cb = onClose; onClose = null;
      setTimeout(function () { if (!sheet.classList.contains("is-open")) { sheet.hidden = true; P.$(".sheet__body", sheet).innerHTML = ""; } }, 320);
      if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
      if (cb) cb();
    },
    isOpen: function () { return !!sheet && !sheet.hidden; },
  };

  /* ---------- Router: #/name/param?x=y ---------- */
  P.router = {
    routes: {},
    on: function (n, fn) { this.routes[n] = fn; },
    parse: function () {
      var h = location.hash.replace(/^#\/?/, ""), q = {}, i = h.indexOf("?");
      if (i > -1) { h.slice(i + 1).split("&").forEach(function (kv) { if (!kv) return; var p = kv.split("="); q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ""); }); h = h.slice(0, i); }
      var parts = h.split("/").filter(Boolean);
      return { name: parts[0] || "today", param: parts[1] ? decodeURIComponent(parts[1]) : null, query: q };
    },
    go: function (path, replace) {
      var url = "#/" + path.replace(/^#?\/?/, "");
      if (replace) { history.replaceState(null, "", url); this.resolve(); }
      else if (location.hash === url) this.resolve();
      else location.hash = url;
    },
    resolve: function () {
      var r = this.parse(), fn = this.routes[r.name] || this.routes.today;
      P.sheet.close();
      fn(r);
    },
  };
})();
