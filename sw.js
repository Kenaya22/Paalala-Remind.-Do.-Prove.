/* Paalala service worker — works offline, opens the right screen from notifications.
   Bump VERSION when you publish changes. */
const VERSION = "paalala-v7";
const CORE = [
  "./", "./index.html", "./manifest.webmanifest", "./css/app.css",
  "./js/core.js", "./js/data.js", "./js/proof.js", "./js/alarm.js", "./js/views.js", "./js/progress.js", "./js/extras.js", "./js/help.js", "./js/main.js",
  "./icons/logo.svg", "./icons/ka-logo.svg", "./icons/paalala-192.png", "./icons/paalala-512.png", "./icons/paalala-apple.png",
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== "paalala-libs").map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((res) => { const c = res.clone(); caches.open(VERSION).then((x) => x.put("./index.html", c)); return res; })
      .catch(() => caches.match("./index.html")));
    return;
  }
  if (url.origin === self.location.origin) {
    // newest version when online, saved copy when offline or slow
    e.respondWith(caches.open(VERSION).then((c) => {
      const net = fetch(new Request(req, { cache: "no-cache" })).then((res) => { if (res.ok) c.put(req, res.clone()); return res; });
      const slow = new Promise((ok) => setTimeout(ok, 3500)).then(() => c.match(req, { ignoreSearch: true }));
      return Promise.race([net, slow.then((hit) => hit || net)]).catch(() => c.match(req, { ignoreSearch: true }));
    }));
    return;
  }
  // proof checkers (TensorFlow.js, Tesseract.js and their models) + fonts: keep a copy so they load fast next time
  if (/cdn\.jsdelivr\.net$|tfhub\.dev$|storage\.googleapis\.com$|kaggle\.com$|fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.open("paalala-libs").then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res && (res.ok || res.type === "opaque")) c.put(req, res.clone());
      return res;
    }))));
  }
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const d = e.notification.data || {};
  let target = d.url || "#/today";
  // notification buttons: snooze without opening the full app screen, or jump straight to the proof
  if (e.action === "snooze" && d.key) target = "#/snooze/" + encodeURIComponent(d.key);
  if (e.action === "prove" && d.key) target = "#/task/" + encodeURIComponent(d.key) + "?prove=1";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    for (const c of list) { if ("focus" in c) { if (c.navigate) c.navigate("./" + target); return c.focus(); } }
    return self.clients.openWindow("./" + target);
  }));
});
