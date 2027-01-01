/* Roly Poly Lanes offline helper: keeps a copy of this game on the device so it plays with no internet.
 * It only looks after this game's own folder, its font, and the Dress-Up Closet's friend drawings
 * (../dress-up/js/visit.js), so every friend can still be invited offline. When online it
 * always fetches the newest files first and quietly refreshes the copy. */
const PREFIX = "roly-poly-lanes-v";
const CACHE = PREFIX + "37";
const SHELL = [ "./", "../house/css/house-base.css", "index.html", "../house/css/house-frame.css", "css/style.css", "js/alley.js", "js/art-list.js", "js/friends.js", "js/game.js", "../house/js/house-icons.js", "../house/js/house-kit.js", "js/physics.js", "js/sound.js", "js/trick.js", "../dress-up/js/visit.js",
  "img/balls/paint/ball-baba-holes.svg", "img/balls/paint/ball-baba-mark.svg", "img/balls/paint/ball-camel-holes.svg", "img/balls/paint/ball-camel-mark.svg", "img/balls/paint/ball-capy-holes.svg", "img/balls/paint/ball-capy-mark.svg", "img/balls/paint/ball-cheese-holes.svg", "img/balls/paint/ball-cheese-mark.svg", "img/balls/paint/ball-daisy-holes.svg", "img/balls/paint/ball-daisy-mark.svg", "img/balls/paint/ball-hazel-holes.svg", "img/balls/paint/ball-hazel-mark.svg", "img/balls/paint/ball-jingles-holes.svg", "img/balls/paint/ball-jingles-mark.svg", "img/balls/paint/ball-leelee-holes.svg", "img/balls/paint/ball-leelee-mark.svg", "img/balls/paint/ball-lion-holes.svg", "img/balls/paint/ball-lion-mark.svg", "img/balls/paint/ball-luigi-holes.svg", "img/balls/paint/ball-luigi-mark.svg", "img/balls/paint/ball-mabel-holes.svg", "img/balls/paint/ball-mabel-mark.svg", "img/balls/paint/ball-lenteja-holes.svg", "img/balls/paint/ball-snowpig-holes.svg", "img/balls/paint/ball-lenteja-mark.svg", "img/balls/paint/ball-snowpig-mark.svg", "img/balls/paint/ball-new-holes.svg", "img/balls/paint/ball-new-mark.svg", "img/balls/paint/ball-pepper-holes.svg", "img/balls/paint/ball-pepper-mark.svg", "img/balls/paint/ball-pickle-holes.svg", "img/balls/paint/ball-pickle-mark.svg", "img/balls/paint/ball-pip-holes.svg", "img/balls/paint/ball-pip-mark.svg", "img/balls/paint/ball-rosie-holes.svg", "img/balls/paint/ball-rosie-mark.svg", "img/balls/paint/ball-skunky-holes.svg", "img/balls/paint/ball-skunky-mark.svg", "img/balls/paint/ball-snowball-holes.svg", "img/balls/paint/ball-snowball-mark.svg", "img/balls/paint/ball-tumble-holes.svg", "img/balls/paint/ball-tumble-mark.svg", "img/balls/paint/ball-blueberry-holes.svg", "img/balls/paint/ball-blueberry-mark.svg", "img/balls/paint/ball-you-holes.svg", "img/balls/paint/ball-you-mark.svg", "img/carpet/carpet-bits-butter.svg", "img/carpet/carpet-bits-coral.svg", "img/carpet/carpet-bits-mint.svg", "img/carpet/carpet-bits-pink.svg", "img/carpet/carpet-bits-sky.svg", "img/carpet/carpet-bolt-butter.svg", "img/carpet/carpet-bolt-coral.svg", "img/carpet/carpet-bolt-mint.svg", "img/carpet/carpet-bolt-pink.svg", "img/carpet/carpet-bolt-sky.svg", "img/carpet/carpet-boomerang-butter.svg", "img/carpet/carpet-boomerang-coral.svg", "img/carpet/carpet-boomerang-mint.svg", "img/carpet/carpet-boomerang-pink.svg", "img/carpet/carpet-boomerang-sky.svg", "img/carpet/carpet-dot-butter.svg", "img/carpet/carpet-dot-coral.svg", "img/carpet/carpet-dot-mint.svg", "img/carpet/carpet-dot-pink.svg", "img/carpet/carpet-dot-sky.svg", "img/carpet/carpet-ring-butter.svg", "img/carpet/carpet-ring-coral.svg", "img/carpet/carpet-ring-mint.svg", "img/carpet/carpet-ring-pink.svg", "img/carpet/carpet-ring-sky.svg", "img/carpet/carpet-spiral-butter.svg", "img/carpet/carpet-spiral-coral.svg", "img/carpet/carpet-spiral-mint.svg", "img/carpet/carpet-spiral-pink.svg", "img/carpet/carpet-spiral-sky.svg", "img/carpet/carpet-squiggle-butter.svg", "img/carpet/carpet-squiggle-coral.svg", "img/carpet/carpet-squiggle-mint.svg", "img/carpet/carpet-squiggle-pink.svg", "img/carpet/carpet-squiggle-sky.svg", "img/carpet/carpet-star-butter.svg", "img/carpet/carpet-star-coral.svg", "img/carpet/carpet-star-mint.svg", "img/carpet/carpet-star-pink.svg", "img/carpet/carpet-star-sky.svg", "img/carpet/carpet-triangle-butter.svg", "img/carpet/carpet-triangle-coral.svg", "img/carpet/carpet-triangle-mint.svg", "img/carpet/carpet-triangle-pink.svg", "img/carpet/carpet-triangle-sky.svg", "img/carpet/carpet-zigzag-butter.svg", "img/carpet/carpet-zigzag-coral.svg", "img/carpet/carpet-zigzag-mint.svg", "img/carpet/carpet-zigzag-pink.svg", "img/carpet/carpet-zigzag-sky.svg", "img/hood/hood-post.svg", "img/hood/hood.svg", "img/hood/pit.svg", "img/hood/sweep-bar.svg", "img/lane/foul-line.svg", "img/lane/lane-arrow.svg", "img/lane/lane-board-end.svg", "img/lane/lane-dot.svg", "img/pins/pin-dance-butter.svg", "img/pins/pin-dance-coral.svg", "img/pins/pin-lying.svg", "img/pins/pin-wobble.svg", "img/pins/pin.svg", "img/return/ball-return.svg", "img/show/confetti-dot-butter.svg", "img/show/confetti-dot-coral.svg", "img/show/confetti-dot-pink.svg", "img/show/confetti-dot-sky.svg", "img/show/confetti-star-butter.svg", "img/show/confetti-star-coral.svg", "img/show/confetti-star-pink.svg", "img/show/confetti-star-sky.svg", "img/show/confetti-strip-butter.svg", "img/show/confetti-strip-coral.svg", "img/show/confetti-strip-pink.svg", "img/show/confetti-strip-sky.svg", "img/show/confetti-triangle-butter.svg", "img/show/confetti-triangle-coral.svg", "img/show/confetti-triangle-pink.svg", "img/show/confetti-triangle-sky.svg", "img/show/marquee-butter-a.svg", "img/show/marquee-butter-b.svg", "img/show/marquee-coral-a.svg", "img/show/marquee-coral-b.svg", "img/show/score-screen.svg", "img/wall/wall-cap.svg", "img/wall/wall-lamp-rail-lit.svg", "img/wall/wall-lamp-rail-unlit.svg", "img/wall/wall-mural.svg", "img/wall/wall-panel-pin.svg", "img/wall/wall-panel-plain.svg", "img/wall/wall-panel.svg", "img/wall/wall-poster-ball.svg", "img/wall/wall-poster-frames.svg", "img/wall/wall-poster-pin.svg", "img/cheese/cheese-bowl.svg", "img/cheese/cheese-bowtie.svg", "img/cheese/cheese-cheer.svg", "img/cheese/cheese-face.svg", "img/howto/howto-1-pull.svg", "img/howto/howto-2-swing.svg", "img/howto/howto-3-aim.svg", "img/ui/favicon.svg", "img/ui/header-orn.svg", "../house/js/house-bests.js" ];
const OUTSIDE = ["https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600&display=swap"];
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
  if (OUTSIDE_HOSTS.test(url)) {   // fonts never change at the same address: copy first
    e.respondWith(caches.open(CACHE).then((c) => c.match(url).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok || res.type === "opaque") c.put(url, res.clone());
      return res;
    }))));
    return;
  }
  if (!url.startsWith(self.registration.scope) && !url.startsWith(HOUSE) && key(url) !== key("../dress-up/js/visit.js")) return;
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
