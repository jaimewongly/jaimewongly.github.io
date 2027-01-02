/* Jaime's Arcade service worker: caches the arcade page itself so it opens instantly
 * and works offline. It only handles /arcade/ (its own folder); the games load as normal. */
const CACHE = "arcade-v647";
const SHELL = [
  "./", "index.html", "css/arcade.css", "js/art.js", "js/games.js", "js/icons.js", "js/arcade.js", "js/peek.js", "js/side-peek.js", "js/outfits.js", "js/hometip.js", "town.html", "css/town.css", "js/town-art.js", "js/town-holiday.js", "js/town-season.js", "../house/js/trees.js", "../house/js/props.js", "../house/js/house-kit.js", "js/rain-sound.js", "js/season-sound.js", "js/town-sound.js", "js/town-music.js", "js/town-name.js", "js/town.js", "js/town-nye.js", "js/whatsnew.js", "js/thanks-art.js", "js/town-board.js", "js/letters-art.js", "js/letters-data.js", "js/letters-holidays.js", "js/letters-cards.js", "js/letters-postcards.js", "js/letters-loop.js", "js/letters.js", "js/town-sign.js", "../dress-up/js/gifts.js", "js/gift-art.js", "museum.html", "css/museum.css", "js/museum-gate.js", "../house/js/plant-reward.js", "js/museum-data.js", "../house/js/sea-kit.js", "js/museum-fish.js", "js/museum-jokes.js", "js/museum-glow.js", "js/museum-art.js", "js/museum-patisserie.js", "js/museum-dino.js", "js/museum-aqua.js", "js/museum-aqua-life.js", "css/museum-aqua.css", "js/museum-backs.js", "js/museum-lounge.js", "js/museum-music.js", "css/museum-bugzoo.css", "js/museum-bugtree.js", "js/museum-bugzoo.js", "js/museum-plants.js", "../clover-journal/js/flora.js", "../clover-journal/js/rare.js", "js/museum-clovers.js", "js/museum-conservatory.js", "css/museum-cons.css", "js/museum.js", "../double-bubble/js/stickers.js", "../strata/js/dino-finds.js", "../strata/js/dino-art.js", "../strata/js/bones.js", "../strata/js/bones-1.js", "../strata/js/bones-2.js", "../strata/js/bones-3.js", "../strata/js/bones-4.js", "../strata/js/bones-5.js", "../strata/js/bones-6.js", "../strata/js/bones-7.js", "../strata/js/bones-8.js", "../strata/js/bones-dinos.js", "../strata/js/creatures.js", "../trench-lights/js/creatures.js", "../trench-lights/js/creatures-1.js", "../trench-lights/js/creatures-2.js", "../trench-lights/js/creatures-3.js", "../trench-lights/js/creatures-4.js", "../trench-lights/js/creatures-5.js", "../trench-lights/js/creatures-6.js", "../jazz-jam/js/songs.js", "../jazz-jam/js/songs/jazz-club.js", "../jazz-jam/js/songs/ballads.js", "../jazz-jam/js/songs/latin.js", "../jazz-jam/js/songs/rockabilly.js", "../jazz-jam/js/songs/country.js", "../jazz-jam/js/songs/metal.js", "../jazz-jam/js/songs/emo.js", "../jazz-jam/js/songs/metalcore.js", "../jazz-jam/js/songs/pop.js", "../jazz-jam/js/songs/idol-pop.js", "../jazz-jam/js/songs/pop-punk.js", "../jazz-jam/js/songs/ska.js", "../jazz-jam/js/songs/funk-disco.js", "../jazz-jam/js/songs/lofi.js", "../jazz-jam/js/songs/chiptune.js", "../jazz-jam/js/songs/adventure.js", "../jazz-jam/js/music.js", "move.html", "css/move.css", "js/move.js", "room.html", "css/room.css", "js/rooms.js", "js/room-music.js", "js/room-page.js", "js/room-cottage.js", "js/room-hamster.js", "js/room-cottage2.js", "js/room-cottage2-hamster.js", "js/hamster-closeup.js", "js/room-conservatory.js", "js/room-castle2.js", "js/room-fair2.js", "js/room-speedway2.js", "js/room-booknook2.js", "js/room-station2.js", "js/room-bakery2.js", "js/room-harbour2.js", "js/room-observatory2.js", "../house/js/plushies.js", "../sparkle-swap/js/gems.js", "../pixel-pals-picross/js/puzzles.js", "../hamster-tubes/js/art.js", "../cake-stacks/js/art.js", "../cake-stacks/js/candle.js", "../dress-up/js/cast.js", "../slitherlink/js/mascot-kit.js", "support.html",
  "manifest.webmanifest", "icons/favicon.svg", "icons/icon-192.png", "img/friends/party-daisy.png", "img/friends/party-hazel.png", "img/friends/party-lenteja.png", "img/friends/party-snowpig.png", "img/friends/party-blueberry.png", "img/friends/party-typhoon.png", "img/friends/party-mabel.png", "img/friends/party-pepper.png", "img/friends/party-pip.png", "img/friends/party-snowball.png", "img/friends/party-baba.png", "img/friends/party-camel.png", "img/friends/party-capy.png", "img/friends/party-cheese.png", "img/friends/party-gator.png", "img/friends/party-jingles.png", "img/friends/party-leelee.png", "img/friends/party-lion.png", "img/friends/party-luigi.png", "img/friends/party-rosie.png", "img/friends/party-skunky.png", "img/friends/party-tumble.png", "img/friends/bank-cookie-box.png", "img/friends/bank-kakuro.png", "img/friends/bank-sock-drawer.png", "img/friends/bank-little-lagoons.png", "img/friends/bank-big-top-meadow.png", "img/friends/bank-slitherlink.png", "img/friends/bank-teacup-cryptics.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    // Only the arcade's own old versions: every game on this site keeps its own "<game>-vN" cache here too.
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("arcade-") && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Network first (so new games show up right away), cached copy when offline or slow.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        // keep a copy, but never a page saved under a picture's name (that shows as a broken-picture "?")
        const type = res.headers.get("content-type") || "";
        if (res.ok && !(req.destination === "image" && !type.startsWith("image/"))) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => {
        if (hit) return hit;
        // Only a page visit falls back to the arcade page. A picture or script that can't be fetched must never get
        // the page instead: iPhones then show a broken-picture "?" (the friends picture, 2026-12-21). Try it once more.
        if (req.mode === "navigate") return caches.open(CACHE).then((c) => c.match("./"));
        return fetch(req);
      }))
  );
});
