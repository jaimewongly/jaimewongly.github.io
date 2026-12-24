/* Teeny Golf offline helper: keeps a copy of this game on the device so it plays with no internet.
 * It only looks after this game's own folder, its font, and the Dress-Up Closet's friend drawings
 * (../dress-up/js/visit.js), so every friend can still be invited offline. When online it
 * always fetches the newest files first and quietly refreshes the copy. */
const PREFIX = "teeny-golf-v";
const CACHE = PREFIX + "4";
const SHELL = [ "./", "index.html", "css/house-frame.css", "css/style.css", "js/art.js", "js/game.js", "js/house-icons.js", "js/house-kit.js", "js/kit-art.js", "js/physics.js", "js/sound.js", "js/wins-kit.js", "js/wins.js", "js/worlds/clock.js", "js/worlds/shapes.js", "js/worlds/train.js", "../dress-up/js/visit.js",
  "img/cast/capy-cheer.svg", "img/cast/capy-face.svg", "img/cast/capy-idle.svg", "img/cast/capy-putt.svg", "img/cast/mabel-cheer.svg", "img/cast/mabel-face.svg", "img/cast/mabel-flag.svg", "img/cast/mabel-roll.svg", "img/chocolate/chocolate-bow.svg", "img/chocolate/chocolate-caramel-small.svg", "img/chocolate/chocolate-caramel.svg", "img/chocolate/chocolate-floor.svg", "img/chocolate/chocolate-header.svg", "img/chocolate/chocolate-lid.svg", "img/chocolate/chocolate-paper-cup.svg", "img/chocolate/chocolate-rail-corner.svg", "img/chocolate/chocolate-rail-end.svg", "img/chocolate/chocolate-rail-straight.svg", "img/chocolate/chocolate-ribbon.svg", "img/chocolate/chocolate-sprinkles.svg", "img/chocolate/chocolate-truffle-dark-squash.svg", "img/chocolate/chocolate-truffle-dark.svg", "img/chocolate/chocolate-truffle-milk-squash.svg", "img/chocolate/chocolate-truffle-milk.svg", "img/chocolate/chocolate-truffle-white-squash.svg", "img/chocolate/chocolate-truffle-white.svg", "img/chocolate/chocolate-wall.svg", "img/chocolate/skunky-cheer.svg", "img/chocolate/skunky-face.svg", "img/chocolate/skunky-flag.svg", "img/chocolate/skunky-roll.svg", "img/clock/clock-face.svg", "img/clock/cog-large.svg", "img/clock/cog-medium-squash.svg", "img/clock/cog-medium.svg", "img/clock/cog-small.svg", "img/clock/cuckoo.svg", "img/clock/floor-planks.svg", "img/clock/gable.svg", "img/clock/hand-long.svg", "img/clock/hand-short.svg", "img/clock/header-cuckoo-house.svg", "img/clock/pendulum.svg", "img/clock/pinecone-squash.svg", "img/clock/pinecone.svg", "img/clock/rail-corner.svg", "img/clock/rail-end.svg", "img/clock/rail-straight.svg", "img/clock/wall.svg", "img/howto/howto-1-pull.svg", "img/howto/howto-2-release.svg", "img/howto/howto-3-cancel.svg", "img/kit/aim-dots.svg", "img/kit/ball-sink.svg", "img/kit/ball-squash.svg", "img/kit/ball.svg", "img/kit/cup.svg", "img/kit/flag.svg", "img/kit/power-ring-green.svg", "img/kit/power-ring-orange.svg", "img/kit/power-ring-yellow.svg", "img/kit/slope-chevrons.svg", "img/kit/tee-mat.svg", "img/props/caddie-flag.svg", "img/props/golf-ball-hat.svg", "img/props/putter.svg", "img/train/baba-cheer.svg", "img/train/baba-face.svg", "img/train/baba-flag.svg", "img/train/baba-roll.svg", "img/train/train-barrel-squash.svg", "img/train/train-barrel.svg", "img/train/train-carriage-blue.svg", "img/train/train-carriage-yellow.svg", "img/train/train-engine.svg", "img/train/train-floor.svg", "img/train/train-header.svg", "img/train/train-platform.svg", "img/train/train-rail-corner.svg", "img/train/train-rail-end.svg", "img/train/train-rail-straight.svg", "img/train/train-signal-go.svg", "img/train/train-signal-stop.svg", "img/train/train-suitcase-squash.svg", "img/train/train-suitcase.svg", "img/train/train-track.svg", "img/train/train-tunnel.svg", "img/train/train-turntable.svg", "img/train/train-wall.svg", "img/treetop/hazel-cheer.svg", "img/treetop/hazel-face.svg", "img/treetop/hazel-flag.svg", "img/treetop/hazel-roll.svg", "img/treetop/treetop-acorn-big-squash.svg", "img/treetop/treetop-acorn-big.svg", "img/treetop/treetop-acorn-squash.svg", "img/treetop/treetop-acorn.svg", "img/treetop/treetop-blossom.svg", "img/treetop/treetop-caterpillar-bunch.svg", "img/treetop/treetop-caterpillar.svg", "img/treetop/treetop-floor.svg", "img/treetop/treetop-header.svg", "img/treetop/treetop-knothole.svg", "img/treetop/treetop-leaf-bridge-dip.svg", "img/treetop/treetop-leaf-bridge.svg", "img/treetop/treetop-leaf-cluster.svg", "img/treetop/treetop-leaf-fall-a.svg", "img/treetop/treetop-leaf-fall-b.svg", "img/treetop/treetop-rail-corner.svg", "img/treetop/treetop-rail-end.svg", "img/treetop/treetop-rail-straight.svg", "img/treetop/treetop-wall.svg", "img/ui/hole-card.svg", "img/ui/sign-carousel.svg", "img/ui/sign-castle.svg", "img/ui/sign-chocolate.svg", "img/ui/sign-clock.svg", "img/ui/sign-harbour.svg", "img/ui/sign-space.svg", "img/ui/sign-tea.svg", "img/ui/sign-train.svg", "img/ui/sign-treetop.svg", "img/ui/skip-button.svg", "img/ui/world-card.svg", "img/ui/world-map.svg" ];
const OUTSIDE = ["https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600&display=swap"];
const OUTSIDE_HOSTS = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)\//;
const key = (url) => { const u = new URL(url, self.registration.scope); u.search = ""; u.hash = ""; return u.href; };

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
  if (!url.startsWith(self.registration.scope) && key(url) !== key("../dress-up/js/visit.js")) return;
  // the game's own files: newest from the network, the kept copy when offline
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key(url), copy)); }
    return res;
  }).catch(() => caches.open(CACHE).then((c) => c.match(key(url))
    .then((hit) => hit || (req.mode === "navigate" ? c.match(key("./")) : undefined))
    .then((hit) => hit || Response.error()))));
});
