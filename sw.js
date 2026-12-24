/* Bento Box offline helper: keeps a copy of this game on the device so it plays with no internet.
 * It looks after this game's own folder (the food drawings listed in art/foods.json and art/boxes.json included),
 * its font, and the Dress-Up Closet's friend drawings (../dress-up/js/visit.js), so every friend can visit offline.
 * When online it always fetches the newest files first and quietly refreshes the copy. */
const PREFIX = "bento-box-v";
const CACHE = PREFIX + "1";
const SHELL = [ "./", "index.html", "css/house-frame.css", "css/style.css", "js/house-kit.js", "js/house-icons.js", "js/sound.js", "js/puzzle.js",
  "js/levels.js", "js/art.js", "js/friends.js", "js/wins.js", "js/game.js", "art/foods.json", "art/boxes.json", "../dress-up/js/visit.js" ];
const OUTSIDE = ["https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap"];
const OUTSIDE_HOSTS = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
const key = (url) => { const u = new URL(url, self.registration.scope); u.search = ""; u.hash = ""; return u.href; };

async function keepOutside(c, url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return;
    await c.put(url, res.clone());
    if (/fonts\.googleapis\.com/.test(url)) {   // the font sheet lists the font files: keep those too
      const css = await res.text();
      await Promise.all([...css.matchAll(/url\((https:[^)]+)\)/g)].map((m) => fetch(m[1]).then((r) => r.ok && c.put(m[1], r)).catch(() => {})));
    }
  } catch (e) { /* offline while installing: they get kept on the next visit instead */ }
}
// every drawing the art lists (so new foods from the artist are kept offline without editing this file)
async function keepArt(c) {
  const paths = [];
  try { const f = await (await fetch("art/foods.json", { cache: "no-cache" })).json(); if (Array.isArray(f)) f.forEach((x) => x && typeof x.svg === "string" && paths.push("art/" + x.svg)); } catch (e) { /* later */ }
  try { const b = await (await fetch("art/boxes.json", { cache: "no-cache" })).json();
    for (const k in b) if (b[k] && b[k].sizes) for (const s in b[k].sizes) if (typeof b[k].sizes[s].svg === "string") paths.push("art/" + b[k].sizes[s].svg); } catch (e) { /* later */ }
  await Promise.all(paths.filter((p) => /^art\/[a-z0-9/_-]+\.svg$/i.test(p)).map((p) => fetch(p, { cache: "no-cache" }).then((r) => { if (r.ok) return c.put(key(p), r); }).catch(() => {})));
}

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    await Promise.all(SHELL.map((p) => fetch(p, { cache: "no-cache" }).then((r) => { if (r.ok) return c.put(key(p), r); }).catch(() => {})));
    await keepArt(c);
    await Promise.all(OUTSIDE.map((u) => keepOutside(c, u)));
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
  if (OUTSIDE_HOSTS.test(url)) {   // fonts never change at the same address: copy first
    e.respondWith(caches.open(CACHE).then((c) => c.match(url).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok || res.type === "opaque") c.put(url, res.clone());
      return res;
    }))));
    return;
  }
  if (!url.startsWith(self.registration.scope) && url !== new URL("../dress-up/js/visit.js", self.registration.scope).href) return;
  // the game's own files: newest from the network, the kept copy when offline
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key(url), copy)); }
    return res;
  }).catch(() => caches.open(CACHE).then((c) => c.match(key(url))
    .then((hit) => hit || (req.mode === "navigate" ? c.match(key("./")) : undefined))
    .then((hit) => hit || Response.error()))));
});
