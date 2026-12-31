/* Best in Show offline helper: keeps a copy of this game on the device so it plays with no internet.
 * It only looks after this game's own folder (plus its font, the shared house files and Beetle Match's beetle drawings,
 * all 100 of them, kept at install).
 * When online it always fetches the newest files first and quietly refreshes the copy. */
const PREFIX = "weigh-in-v";
const CACHE = PREFIX + "10";
const SHELL = [ "./", "index.html", "../house/css/house-base.css", "../house/css/house-frame.css", "../house/css/house-status.css", "css/style.css", "js/logic.js", "themes/beetles.js", "themes/gourd-kit.js", "themes/gourds.js", "../house/js/props.js", "../house/js/trees.js", "js/art.js", "js/app.js", "js/sound.js", "js/winsound.js", "../house/js/house-kit.js", "../house/js/house-icons.js", "../house/js/house-clock.js", "../house/js/winfx.js", "../beetle-match/img/beetles.json" ];
const OUTSIDE = ["https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap"];
const OUTSIDE_HOSTS = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)\//;
const key = (url) => { const u = new URL(url, self.registration.scope); u.search = ""; u.hash = ""; return u.href; };
const HOUSE = new URL("../house/", self.registration.scope).href;   // the shared house files: one copy for every game, kept here too
const BEETLES = new URL("../beetle-match/img/", self.registration.scope).href;   // the beetle drawings (Beetle Match's own)

async function keepOutside(c, url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return;
    await c.put(url, res.clone());
    if (/fonts\.googleapis\.com/.test(url)) {   // the font sheet lists the font files: keep those too
      const css = await res.text();
      await Promise.all([...css.matchAll(/url\((https:[^)]+)\)/g)].map((m) =>
        fetch(m[1]).then((r) => r.ok && c.put(m[1], r)).catch(() => {})));
    }
  } catch (e) { /* offline while installing: they get kept on the next visit instead */ }
}

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    await Promise.all(SHELL.map((p) => fetch(p, { cache: "no-cache" }).then((r) => { if (r.ok) return c.put(key(p), r); })));
    await Promise.all(OUTSIDE.map((u) => keepOutside(c, u)));
    // every beetle drawing the list names, so any mix of beetles plays offline
    try {
      const list = await (await fetch("../beetle-match/img/beetles.json", { cache: "no-cache" })).json();
      await Promise.all(list.map((b) => { const p = "../beetle-match/img/" + b.svg; return fetch(p).then((r) => { if (r.ok) return c.put(key(p), r); }).catch(() => {}); }));
    } catch (e) { /* kept as they are seen instead */ }
  }).then(() => self.skipWaiting()));
});

// Only this game's own old copies are cleared: every game shares one website, so never touch another's.
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = req.url;
  if (OUTSIDE_HOSTS.test(url)) {   // fonts and the game engine never change at the same address: copy first
    e.respondWith(caches.open(CACHE).then((c) => c.match(url).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok || res.type === "opaque") c.put(url, res.clone());
      return res;
    }))));
    return;
  }
  if (!url.startsWith(self.registration.scope) && !url.startsWith(HOUSE) && !url.startsWith(BEETLES)) return;
  // the game's own files: newest from the network, the kept copy when offline
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key(url), copy)); }
    return res;
  }).catch(() => caches.open(CACHE).then((c) => c.match(key(url))
    .then((hit) => hit || (req.mode === "navigate" ? c.match(key("./")) : undefined))
    .then((hit) => hit || Response.error()))));
});
