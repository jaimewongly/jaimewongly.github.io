/* Sweet Sleuth offline helper: keeps a copy of this game on the device so it plays with no internet.
 * It only looks after this game's own folder, its font and game engine, and the Dress-Up Closet's friend drawings
 * (../dress-up/js/visit.js), so customers keep their closet outfits with no internet. A return visit opens from
 * the kept copy (files by their version, the closet's drawings, the page after two seconds on a slow connection),
 * and the copy is quietly refreshed behind it. */
const PREFIX = "sweet-sleuth-v";
const CACHE = PREFIX + "74";
const SHELL = [ "./", "../house/css/house-base.css", "../house/css/house-frame.css", "css/style.css", "css/menu.css", "index.html", "menu.html", "js/menu.js", "js/game.js", "../house/js/house-clock.js", "../house/css/house-status.css", "js/visitors.js", "../house/js/house-icons.js", "../house/js/house-kit.js", "js/sound.js", "js/truffles.js", "../house/js/winfx.js", "img/friends/sock-drawer.png", "img/friends/parcel-post.png", "img/friends/yarn-paws.png", "img/friends/cozy-kitchen.png", "img/friends/snowfall-stars.png", "img/friends/tile-garden.png", "img/friends/teacup-cryptics.png", "img/friends/chess-pals.png", "img/friends/big-top-meadow.png", "img/friends/slitherlink.png", "img/friends/little-lagoons.png", "img/friends/kakuro.png", "../dress-up/js/visit.js" ];
const PICS_V = "20261227";   // the friends' pictures' version: keep in step with PIC_V in js/visitors.js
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
    // the friends' pictures at the version the game asks for them by (VISITORS.pic in js/visitors.js)
    await Promise.all(SHELL.filter((p) => p.startsWith("img/friends/")).map((p) => {
      const u = new URL(p + "?v=" + PICS_V, self.registration.scope).href;
      return fetch(u).then((r) => { if (r.ok) return c.put(u, r); }).catch(() => {});
    }));
    // and each file at the exact version the page asks for, so the very next visit opens straight from the device
    try {
      const page = await (await fetch("index.html", { cache: "no-cache" })).text();
      const own = [...page.matchAll(/(?:src|href)="([^"]+\?v=[^"]+)"/g)].map((m) => new URL(m[1], self.registration.scope).href)
        .filter((u) => u.startsWith(self.registration.scope) || u.startsWith(HOUSE) || u.includes("/dress-up/js/visit.js"));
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
  if (!url.startsWith(self.registration.scope) && !url.startsWith(HOUSE) && url !== new URL("../dress-up/js/visit.js", self.registration.scope).href) return;
  // the Dress-Up Closet's drawings (another game's file, with no version in its address): the kept copy opens at
  // once and a fresh one is fetched quietly behind it, so a change in the closet shows from the next visit on
  if (key(url) === new URL("../dress-up/js/visit.js", self.registration.scope).href) {
    const fresh = fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key(url), copy)); }
      return res;
    });
    e.respondWith(caches.open(CACHE).then((c) => c.match(key(url))).then((hit) => {
      if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; }
      return fresh.catch(() => Response.error());
    }));
    return;
  }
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
