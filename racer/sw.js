/* Toot Toot Rally offline helper: keeps a copy of this game on the device so it plays with no internet.
 * It only looks after this game's own folder, the shared house files and its font. When online it
 * always fetches the newest files first and quietly refreshes the copy. */
const PREFIX = "tootle-rally-v";
const CACHE = PREFIX + "176";
const SHELL = [ "./", "index.html", "../house/css/house-base.css", "css/style.css", "css/cup.css", "../house/js/house-kit.js", "../house/js/house-icons.js", "js/sound.js", "js/music.js", "js/music-fair.js", "js/music-mountain.js", "js/music-sky.js", "js/music-tree.js", "js/music-pasta.js", "js/music-farm.js", "js/music-dessert.js", "js/music-volcano.js", "js/art.js", "js/treasures.js", "js/scenery.js", "js/scenery-harbour.js", "js/scenery-west.js", "js/scenery-fair.js", "js/scenery-mountain.js", "js/scenery-sky.js", "js/scenery-tree.js", "js/scenery-pasta.js", "js/scenery-farm.js", "js/scenery-dessert.js", "js/scenery-volcano.js", "js/track.js", "js/track-harbour.js", "js/track-west.js", "js/track-fair.js", "js/track-mountain.js", "js/track-sky.js", "js/track-tree.js", "js/track-pasta.js", "js/track-farm.js", "js/track-dessert.js", "js/track-volcano.js", "js/track-pirate.js", "js/track-blossom.js", "js/scenery-pirate.js", "js/scenery-blossom.js", "js/music-pirate.js", "js/track-mine.js", "js/scenery-mine.js", "js/music-mine.js", "js/music-blossom.js", "js/music-jungle.js", "js/jumps.js", "js/scenery-jungle.js", "js/track-jungle.js", "js/music-city.js", "js/scenery-city.js", "js/track-city.js", "js/track-library.js", "js/scenery-library.js", "js/music-library.js", "js/tieins.js", "js/game.js", "js/cup.js", "../dress-up/js/visit.js", "js/track-sea.js", "js/scenery-sea.js", "js/music-sea.js", "js/track-snow.js", "js/scenery-snow.js", "js/music-snow.js", "js/track-moon.js", "js/scenery-moon.js", "js/music-moon.js",
  "js/track-pancake.js", "js/scenery-pancake.js", "js/music-pancake.js", "img/cards/pancake.webp",   // cup 7: Pancake Peaks
  "js/track-clock.js", "js/track-beanstalk.js",   // cup 7, the Daydream Cup
  "js/track-splash.js", "js/scenery-splash.js", "js/music-splash.js", "img/cards/splash.webp",   // SPLASH: Splash Slide Park (cup 7)
  "js/scenery-clock.js", "js/music-clock.js", "img/cards/clock.webp",   // CLOCK: Tick Tock Speedway
  "js/scenery-beanstalk.js", "js/music-beanstalk.js", "img/cards/beanstalk.webp",   // BEANSTALK: Up the Beanstalk
  "js/track-hoodoo.js", "js/scenery-hoodoo.js", "js/music-hoodoo.js",   // HOODOO: Hoodoo Badlands
  "js/music-town.js", "js/scenery-town.js", "js/track-town.js", "img/cards/town.webp", "../house/js/house-bests.js",   // [track-town] Around the Town (and the shared best times)
  "js/track-hamster.js", "js/scenery-hamster.js", "js/music-hamster.js", "img/cards/hamster.webp", "../arcade/js/hamster-closeup.js",   // [hamster] Hamster Hideaway and the hamster drawings it borrows
  "js/track-room.js", "js/scenery-room.js", "js/music-room.js", "img/cards/room.webp", "../arcade/js/rooms.js", "../arcade/js/room-cottage2.js", "../house/js/plushies.js", "../hamster-tubes/js/art.js", "../house/js/props.js",   // ROOM: Tiny in My Room (test track) and the room drawings it borrows
  "img/cards/hoodoo.webp", "img/cards/garden.webp", "img/cards/harbour.webp", "img/cards/west.webp", "img/cards/fair.webp", "img/cards/mountain.webp", "img/cards/sky.webp", "img/cards/treetop.webp", "img/cards/jungle.webp", "img/cards/pasta.webp", "img/cards/dessert.webp", "img/cards/farm.webp", "img/cards/blossom.webp", "img/cards/volcano.webp", "img/cards/pirate.webp", "img/cards/sea.webp", "img/cards/mine.webp", "img/cards/snow.webp", "img/cards/city.webp", "img/cards/moon.webp", "img/cards/library.webp",   // the track cards' pictures (tools/card_shots.py)
  "../strata/js/dino-art.js", "../little-lagoons/js/art.js", "../house/js/tea-tin-art.js", "../mole-pop/js/art.js", "../tile-garden/js/finds.js", "../tile-garden/js/market.js", "../slitherlink/js/art.js", "../bonk-a-clown/img/art.json", "../cake-stacks/js/candle.js", "../arcade/js/town-art.js", "../arcade/js/town-season.js", "../house/js/sea-kit.js", "../arcade/js/museum-fish.js", "../house/js/tea-scene.js", "../house/js/tea-place-books.js", "../sparkle-swap/js/gems.js",
  "../beetle-match/img/beetles/golden.svg", "../beetle-match/img/beetles/stag.svg", "../beetle-match/img/beetles/atlas.svg", "../beetle-match/img/beetles/jewel.svg", "../beetle-match/img/beetles/scarab.svg", "../beetle-match/img/beetles/rainbow-stag.svg", "../beetle-match/img/beetles/ladybird.svg", "../beetle-match/img/beetles/rhino.svg", "../beetle-match/img/beetles/hercules.svg", "../beetle-match/img/beetles/rosalia.svg", "../beetle-match/img/beetles/frog-legged.svg", "../beetle-match/img/beetles/tiger.svg", "../beetle-match/img/beetles/ladybird-pink.svg", "../beetle-match/img/beetles/sun.svg", "../beetle-match/img/beetles/glorious.svg", "../beetle-match/img/beetles/rainbow-scarab.svg" ];   // the other games' drawings (js/tieins.js; the beetles: js/scenery-jungle.js)
const OUTSIDE = ["https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600&display=swap"];
const OUTSIDE_HOSTS = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
const key = (url) => { const u = new URL(url, self.registration.scope); u.search = ""; u.hash = ""; return u.href; };
const HOUSE = new URL("../house/", self.registration.scope).href;   // the shared house files: one copy for every game, kept here too
const CLOSET = new URL("../dress-up/js/visit.js", self.registration.scope).href;   // the friends' drawings, from the Dress-Up Closet
const BORROWED = ["../strata/js/dino-art.js", "../little-lagoons/js/art.js", "../house/js/tea-tin-art.js", "../mole-pop/js/art.js", "../tile-garden/js/finds.js", "../tile-garden/js/market.js", "../slitherlink/js/art.js", "../beetle-match/img/beetles/", "../bonk-a-clown/img/art.json", "../cake-stacks/js/candle.js", "../arcade/js/town-art.js", "../arcade/js/town-season.js", "../house/js/sea-kit.js", "../arcade/js/museum-fish.js", "../house/js/tea-scene.js", "../house/js/tea-place-books.js", "../sparkle-swap/js/gems.js", "../arcade/js/rooms.js", "../arcade/js/room-cottage2.js", "../house/js/plushies.js", "../hamster-tubes/js/art.js", "../arcade/js/hamster-closeup.js"].map((p) => new URL(p, self.registration.scope).href);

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
  if (!url.startsWith(self.registration.scope) && !url.startsWith(HOUSE) && !url.startsWith(CLOSET) && !BORROWED.some((b) => url.startsWith(b))) return;
  // the game's own files: newest from the network, the kept copy when offline
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key(url), copy)); }
    return res;
  }).catch(() => caches.open(CACHE).then((c) => c.match(key(url))
    .then((hit) => hit || (req.mode === "navigate" ? c.match(key("./")) : undefined))
    .then((hit) => hit || Response.error()))));
});
