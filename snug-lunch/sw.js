/* Snug Lunch offline helper: keeps a copy of this game on the device so it plays with no internet.
 * It looks after this game's own folder (the food drawings listed in art/foods.json and art/boxes.json included),
 * its font, and the Dress-Up Closet's friend drawings (../dress-up/js/visit.js), so every friend can visit offline.
 * When online it always fetches the newest files first and quietly refreshes the copy. */
const PREFIX = "bento-box-v";
const CACHE = PREFIX + "46";
const SHELL = [ "./", "../house/css/house-base.css", "index.html", "menu.html", "../house/css/house-frame.css", "css/style.css", "css/menu.css", "../house/js/house-kit.js", "../house/js/house-icons.js", "js/sound.js",
  "js/puzzle.js", "js/levels.js", "js/pool.js", "js/art.js", "../house/js/props.js", "js/setting.js", "js/friends.js", "js/wins.js", "js/game.js", "js/menu.js", "js/menu-foods.js",
  "art/all.json", "art/foods.json", "art/boxes.json", "../dress-up/js/visit.js" ];
// every drawing, listed (made from art/foods.json and art/boxes.json; keepArt() below also adds any new ones)
// ART_LIST_START
const ART_FILES = [
  "art/bento/onigiri.svg", "art/bento/octo-sausage.svg", "art/bento/broccoli.svg", "art/bento/fish-cake.svg",
  "art/bento/miso-soup.svg", "art/bento/tamagoyaki.svg", "art/bento/nigiri.svg", "art/bento/edamame.svg",
  "art/bento/dango.svg", "art/bento/gyoza.svg", "art/bento/karaage.svg", "art/bento/maki.svg",
  "art/bento/ume-rice.svg", "art/bento/tempura-shrimp.svg", "art/bento/shiitake.svg", "art/bento/soba.svg",
  "art/bento/tonkatsu.svg", "art/comfort/meatball.svg", "art/comfort/dinner-roll.svg",
  "art/comfort/mashed-potato.svg", "art/comfort/pizza-slice.svg", "art/comfort/grilled-cheese.svg",
  "art/comfort/fries.svg", "art/comfort/chocolate-bar.svg", "art/comfort/tater-tots.svg", "art/comfort/pizza.svg",
  "art/comfort/burger.svg", "art/comfort/garlic-bread.svg", "art/comfort/chicken-tenders.svg",
  "art/comfort/t-bone.svg", "art/comfort/spaghetti.svg", "art/comfort/skillet-mac.svg", "art/comfort/lasagna.svg",
  "art/fair/lemonade.svg", "art/fair/fudge.svg", "art/fair/candy-apple.svg", "art/fair/lollipop.svg",
  "art/fair/snow-cone.svg", "art/fair/corn-dog.svg", "art/fair/elote.svg", "art/fair/pretzel-bites.svg",
  "art/fair/triple-scoop.svg", "art/fair/popcorn.svg", "art/fair/pretzel.svg", "art/fair/funnel-cake.svg",
  "art/fair/churro.svg", "art/fair/cotton-candy.svg", "art/fair/mini-donuts.svg", "art/fair/footlong.svg",
  "art/fair/nachos.svg", "art/breakfast/fried-egg.svg", "art/breakfast/toast.svg", "art/breakfast/cinnamon-roll.svg",
  "art/breakfast/orange-juice.svg", "art/breakfast/coffee.svg", "art/breakfast/tea.svg",
  "art/breakfast/hash-brown.svg", "art/breakfast/omelette.svg", "art/breakfast/bacon.svg",
  "art/breakfast/croissant.svg", "art/breakfast/pancakes.svg", "art/breakfast/waffle.svg",
  "art/breakfast/sausage-links.svg", "art/breakfast/french-toast.svg", "art/breakfast/dippy-egg.svg",
  "art/breakfast/cereal.svg", "art/picnic/deviled-egg.svg", "art/picnic/cupcake.svg", "art/picnic/cheese-wedge.svg",
  "art/picnic/jam-tart.svg", "art/picnic/sandwich.svg", "art/picnic/watermelon.svg", "art/picnic/potato-salad.svg",
  "art/picnic/ice-pop.svg", "art/picnic/skewer.svg", "art/picnic/macarons.svg", "art/picnic/sausage-rolls.svg",
  "art/picnic/baguette.svg", "art/picnic/pie.svg", "art/picnic/fruit-salad.svg", "art/picnic/tea-set.svg",
  "art/picnic/cheese-board.svg", "art/kbbq/kimchi.svg", "art/kbbq/rice-bowl.svg", "art/kbbq/hotteok.svg",
  "art/kbbq/bulgogi.svg", "art/kbbq/bungeoppang.svg", "art/kbbq/pork-belly.svg", "art/kbbq/rolled-egg.svg",
  "art/kbbq/banchan.svg", "art/kbbq/galbi.svg", "art/kbbq/kimchi-fried-rice.svg", "art/kbbq/bingsu.svg",
  "art/kbbq/ssam.svg", "art/kbbq/tteokbokki.svg", "art/kbbq/kimchi-stew.svg", "art/kbbq/japchae.svg",
  "art/kbbq/pajeon.svg", "art/dimsum/har-gow.svg", "art/dimsum/siu-mai.svg", "art/dimsum/egg-tart.svg",
  "art/dimsum/sesame-ball.svg", "art/dimsum/soup-dumpling.svg", "art/dimsum/mango-pudding.svg",
  "art/dimsum/custard-buns.svg", "art/dimsum/spring-rolls.svg", "art/dimsum/rice-noodle-roll.svg",
  "art/dimsum/dipping-sauces.svg", "art/dimsum/turnip-cake.svg", "art/dimsum/gai-lan.svg", "art/dimsum/steamer.svg",
  "art/dimsum/jasmine-tea.svg", "art/dimsum/sticky-rice.svg", "art/dimsum/char-siu.svg", "art/dimsum/chow-fun.svg",
  "art/dimsum/congee.svg", "art/taco/guacamole.svg", "art/taco/salsa.svg", "art/taco/flan.svg",
  "art/taco/concha.svg", "art/taco/horchata.svg", "art/taco/esquites.svg", "art/taco/taco.svg",
  "art/taco/tamale.svg", "art/taco/burrito.svg", "art/taco/toppings.svg", "art/taco/taquitos.svg",
  "art/taco/rice-and-beans.svg", "art/taco/quesadilla.svg", "art/taco/fajitas.svg", "art/taco/enchiladas.svg",
  "art/taco/tres-leches.svg",
  "art/viet/nuoc-cham.svg", "art/viet/iced-coffee.svg", "art/viet/che-ba-mau.svg", "art/viet/banh-flan.svg",
  "art/viet/do-chua.svg", "art/viet/coconut.svg", "art/viet/salad-rolls.svg", "art/viet/thit-nuong.svg",
  "art/viet/wontons.svg", "art/viet/banh-mi.svg", "art/viet/herb-plate.svg", "art/viet/cha-gio.svg",
  "art/viet/com-tam.svg", "art/viet/pho.svg", "art/viet/banh-xeo.svg", "art/viet/bun-cha.svg",
  "art/viet/bun-bowl.svg", "art/italian/biscotti.svg", "art/italian/cannoli.svg", "art/italian/panna-cotta.svg",
  "art/italian/espresso.svg", "art/italian/arancini.svg", "art/italian/caprese.svg", "art/italian/bruschetta.svg",
  "art/italian/gelato.svg", "art/italian/focaccia.svg", "art/italian/antipasto.svg", "art/italian/ravioli.svg",
  "art/italian/farfalle.svg", "art/italian/spaghetti-pomodoro.svg", "art/italian/wedding-soup.svg", "art/italian/pizza-margherita.svg",
  "art/italian/tiramisu.svg", "art/dessert/shortcake.svg", "art/dessert/chocolate-cake.svg",
  "art/dessert/cheesecake.svg", "art/dessert/carrot-cake.svg", "art/dessert/red-velvet.svg",
  "art/dessert/matcha-roll.svg", "art/dessert/eclairs.svg", "art/dessert/brownies.svg",
  "art/dessert/mille-feuille.svg", "art/dessert/petit-fours.svg", "art/dessert/tartlets.svg",
  "art/dessert/doughnuts.svg", "art/dessert/layer-cake.svg", "art/dessert/cookie-board.svg",
  "art/dessert/fruit-tart.svg", "art/dessert/cake-sampler.svg",
  "art/boxes/bento-3x3.svg", "art/boxes/bento-4x3.svg", "art/boxes/bento-4x4.svg",
  "art/boxes/bento-5x4.svg", "art/boxes/bento-5x5.svg", "art/boxes/bento-6x5.svg", "art/boxes/bento-6x6.svg",
  "art/boxes/comfort-3x3.svg", "art/boxes/comfort-4x3.svg", "art/boxes/comfort-4x4.svg", "art/boxes/comfort-5x4.svg",
  "art/boxes/comfort-5x5.svg", "art/boxes/comfort-6x5.svg", "art/boxes/comfort-6x6.svg", "art/boxes/fair-3x3.svg",
  "art/boxes/fair-4x3.svg", "art/boxes/fair-4x4.svg", "art/boxes/fair-5x4.svg", "art/boxes/fair-5x5.svg",
  "art/boxes/fair-6x5.svg", "art/boxes/fair-6x6.svg", "art/boxes/breakfast-3x3.svg", "art/boxes/breakfast-4x3.svg",
  "art/boxes/breakfast-4x4.svg", "art/boxes/breakfast-5x4.svg", "art/boxes/breakfast-5x5.svg",
  "art/boxes/breakfast-6x5.svg", "art/boxes/breakfast-6x6.svg", "art/boxes/picnic-3x3.svg",
  "art/boxes/picnic-4x3.svg", "art/boxes/picnic-4x4.svg", "art/boxes/picnic-5x4.svg", "art/boxes/picnic-5x5.svg",
  "art/boxes/picnic-6x5.svg", "art/boxes/picnic-6x6.svg", "art/boxes/kbbq-3x3.svg", "art/boxes/kbbq-4x3.svg",
  "art/boxes/kbbq-4x4.svg", "art/boxes/kbbq-5x4.svg", "art/boxes/kbbq-5x5.svg", "art/boxes/kbbq-6x5.svg",
  "art/boxes/kbbq-6x6.svg"
];
// ART_LIST_END
const OUTSIDE = ["https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap"];
const OUTSIDE_HOSTS = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
const key = (url) => { const u = new URL(url, self.registration.scope); u.search = ""; u.hash = ""; return u.href; };
const HOUSE = new URL("../house/", self.registration.scope).href;   // the shared house files: one copy for every game, kept here too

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
    await Promise.all(SHELL.concat(ART_FILES).map((p) => fetch(p, { cache: "no-cache" }).then((r) => { if (r.ok) return c.put(key(p), r); }).catch(() => {})));
    await keepArt(c);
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
  if (!url.startsWith(self.registration.scope) && !url.startsWith(HOUSE) && url !== new URL("../dress-up/js/visit.js", self.registration.scope).href) return;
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
