/* Jazz Jam offline helper: keeps a copy of this game on the device so it plays with no internet.
 * It only looks after this game's own folder (plus its font and game engine). When online it
 * always fetches the newest files first and quietly refreshes the copy. */
const PREFIX = "jazz-jam-v";
const CACHE = PREFIX + "21";
const SHELL = [ "./", "index.html", "css/style.css", "js/songs.js", "js/songs/jazz-club.js", "js/songs/ballads.js", "js/songs/latin.js", "js/songs/rockabilly.js", "js/songs/country.js", "js/songs/metal.js", "js/songs/emo.js", "js/songs/metalcore.js", "js/songs/pop.js", "js/songs/idol-pop.js", "js/songs/pop-punk.js", "js/songs/ska.js", "js/songs/funk-disco.js", "js/songs/lofi.js", "js/songs/chiptune.js", "js/songs/adventure.js", "js/music.js", "js/game.js", "img/stage.svg", "img/stage-ballad.svg", "img/stage-latin.svg", "img/stage-rockabilly.svg", "img/stage-country.svg", "img/stage-metal.svg", "img/stage-emo.svg", "img/stage-metalcore.svg", "img/stage-pop.svg", "img/stage-idol.svg", "img/stage-poppunk.svg", "img/stage-ska.svg", "img/stage-funk.svg", "img/stage-lofi.svg", "img/stage-chiptune.svg", "img/stage-adventure.svg", "../house/css/house-base.css", "../house/css/house-frame.css", "../house/js/house-icons.js", "../house/js/house-kit.js" ];
const OUTSIDE = ["https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap"];
const OUTSIDE_HOSTS = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)\//;
const key = (url) => { const u = new URL(url, self.registration.scope); u.search = ""; u.hash = ""; return u.href; };
const HOUSE = new URL("../house/", self.registration.scope).href;   // the shared house files: one copy for every game, kept here too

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
    // and each file at the exact version the page asks for, so the very next visit opens straight from the device
    try {
      const page = await (await fetch("index.html", { cache: "no-cache" })).text();
      const own = [...page.matchAll(/(?:src|href)="([^"]+\?v=[^"]+)"/g)].map((m) => new URL(m[1], self.registration.scope).href)
        .filter((u) => u.startsWith(self.registration.scope) || u.startsWith(HOUSE));
      await Promise.all(own.map((u) => fetch(u).then((r) => { if (r.ok) return c.put(u, r); }).catch(() => {})));
    } catch (e) { /* offline while installing: kept on the next visit instead */ }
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
  if (!url.startsWith(self.registration.scope) && !url.startsWith(HOUSE)) return;
  // a file asked for by its version (?v=...): the kept copy of that exact version opens the game at once, with no
  // wait on the network, and a fresh copy is fetched quietly behind it for next time (a new version has a new
  // address, so it is always fetched before use)
  if (/[?&]v=/.test(url) && req.mode !== "navigate") {
    const fresh = fetch(req).then((res) => {
      if (res.ok) { const a = res.clone(), b = res.clone(); caches.open(CACHE).then((c) => Promise.all([c.put(url, a), c.put(key(url), b)])); }
      return res;
    });
    e.respondWith(caches.open(CACHE).then((c) => c.match(url)).then((hit) => {
      if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; }
      return fresh.catch(() => caches.open(CACHE).then((c) => c.match(key(url))).then((old) => old || Response.error()));
    }));
    return;
  }
  // the game's own files: newest from the network, the kept copy when offline. On a slow connection the page itself
  // waits at most two seconds before the kept copy opens instead (the newest still gets kept for next time).
  const net = fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key(url), copy)); }
    return res;
  });
  const slow = req.mode !== "navigate" ? null : new Promise((ok, no) => setTimeout(() => caches.open(CACHE)
    .then((c) => c.match(key(url))).then((hit) => (hit ? ok(hit) : net.then(ok, no))), 2000));
  if (slow) e.waitUntil(net.catch(() => {}));
  e.respondWith((slow ? Promise.race([net, slow]) : net).catch(() => caches.open(CACHE).then((c) => c.match(key(url))
    .then((hit) => hit || (req.mode === "navigate" ? c.match(key("./")) : undefined))
    .then((hit) => hit || Response.error()))));
});
