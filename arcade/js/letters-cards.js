/* Letters from friends: seasonal cards and postcards (Jaime, 2026-12-30: "we should definitely do these").
 *
 * Two more kinds of mail, sharing the one letter slot and its 3 to 5 day wait (js/letters.js):
 *  - SEASONAL CARDS (k "card"): a folded card from one friend, once a season: the first piece of mail due in each new
 *    town season is that season's card (when one is left to send). The winter card is a Christmas card from Dec 21 to
 *    Jan 6, a plain winter card after that. Each card is sent once, like every letter, until every card of its season
 *    has come; then that season's cards loop from the beginning (js/letters-loop.js).
 *    Closed: the front, a baked scene (img/letters/card-<id>.webp, drawn in tools/letters/card-scenes-*.js, baked by
 *    tools/letters/make_letter_art.py) with the friend standing in it (the closet's own drawing, live, so they wear their
 *    closet outfit) and the greeting on a ribbon. Opened: the inside cover (a scatter of the season's motifs, the
 *    friend in an arched window, the greeting) above the fold, and the note on a framed page below it.
 *  - POSTCARDS (k "post"): a friend "away" at a place in the arcade world, only places she has played (any game of the
 *    place, any time). About one piece of mail in six, when one fits. The picture side is that place's real art (a
 *    racer course, a room, a museum hall, a Jazz Jam venue), baked to img/letters/post-<id>.webp by the same tool,
 *    with a tiny sender standing in it. The back: the message, a stamp cut from the same picture, a postmark, and
 *    on the right "To the mailbox", the town mailbox drawn, from whom and the day (ADDRESS; no made-up address).
 * Motion (js/letters.js): a card opens with a lift and a fade (the front lifts away, the inside rises into place); a
 * postcard turns over with a shuffle (the picture side slides out to the side and tucks under the back). No flips.
 * Flat fills, one #7a4e32 outline, no gradients, never pure white.
 *
 * Holiday cards (js/letters-holidays.js) are cards too (hol: true), in hols; their rule is written up there.
 * window.LETTERS_CARDS = { cards, posts, hols, holTurn(s, d), fill(text, d, keepTown), HOL_ORDER, townName(), list, BY, season(d), eligibleCard(l, d), placeGames(l), ready(),
 *   cardFront(rec), cardInside(rec), postFront(rec), postBack(rec, address), pin(rec), cardOverlay(card), ADDRESS }
 * rec: { id, f, at, t, ps } (a delivered piece, as letters.js keeps it) or the entry itself. */
(function () {
  "use strict";
  const O = "#7a4e32", FONT = 'ui-rounded, "SF Pro Rounded", "Nunito", "Varela Round", "Segoe UI", system-ui, sans-serif';
  const base = () => window.LETTERS_CARDS_BASE || "img/letters/";
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const ol = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const at = (x, y, s, svg, r = 0) => `<g transform="translate(${(+x).toFixed(1)},${(+y).toFixed(1)}) rotate(${(+r).toFixed(0)}) scale(${s})">${svg}</g>`;
  let uid = 0; const nid = (p) => `lc${p}${++uid}`;

  // ---------- the cards ----------
  // s: spring | summer | autumn | winter | christmas. me: where the friend stands on the 680 x 480 front (centre x,
  // feet y, height); the scenes keep that spot clear.
  const cards = [
    { id: "card-spring-daisy", f: "daisy", s: "spring", scene: "spring-daisy", greet: "Hello, spring",
      t: "The first tulips are up along the carrot rows, red ones and one yellow one that got lost. I've planted peas by the fence for the moles to keep an eye on. The moles say hello." },
    { id: "card-spring-mabel", f: "mabel", s: "spring", scene: "spring-mabel", greet: "Happy spring",
      t: "Field note: the first spring rain, and the garden snails were out by eight. I counted six on the watering can and one asleep in a tulip. A very good start to the season." },
    { id: "card-summer-capy", f: "capy", s: "summer", scene: "summer-capy", greet: "Happy summer",
      t: "...and then the sun went down behind the palms and the whole lagoon turned orange, so I stayed in the water until the stars came out. Summer has started properly now." },
    { id: "card-summer-cheese", f: "cheese", s: "summer", scene: "summer-cheese", greet: "Hello, summer",
      t: "Update: the sunflowers by the tubes are taller than me now, and taller than Tumble too. I've set up a picnic under the biggest one for the long evenings. Plenty of seeds for two." },
    { id: "card-autumn-hazel", f: "hazel", s: "autumn", scene: "autumn-hazel", greet: "Happy autumn",
      t: "Crisp and gold today, the best kind of autumn morning. I raked the leaves under the windmill into one big pile and then sat in it, which undid the raking. Warm wishes for the season." },
    { id: "card-autumn-tumble", f: "tumble", s: "autumn", scene: "autumn-tumble", greet: "Hello, autumn",
      t: "This week in the drawer: three conkers, an acorn cup, a red leaf pressed flat and a ribbon from the harvest supper. The moon was so big over the orchard tonight that I could read by it." },
    { id: "card-xmas-pudding", f: "snowball", s: "christmas", scene: "xmas-pudding", greet: "Happy Christmas",
      t: "Snow on the shop roof and the tree lit up in the square. I made peppermint creams just for friends this year, and there's a tin by the till with your name on it. In the shop window this week: a gingerbread station, with Baba's train." },
    { id: "card-xmas-jingles", f: "jingles", s: "christmas", scene: "xmas-jingles", greet: "Merry Christmas",
      t: "We strung lights round the big top last night, all the way up to the flag (Pip held the ladder, mostly). The carousel is playing carols until New Year. Merry Christmas from all of us at the meadow." },
    { id: "card-winter-baba", f: "baba", s: "winter", scene: "winter-baba", greet: "Warm winter wishes",
      t: "Snow from 4 until 9. The 7:15 left on time all the same, with a cap of snow on the funnel. I kept the waiting room stove going all day. Warm wishes for the winter." },
    { id: "card-winter-leelee", f: "leelee", s: "winter", scene: "winter-leelee", greet: "Happy winter",
      t: "The pond by the bamboo froze over last night, and the stone lanterns have little snow hats on. I had hot soup on the bench and watched the snow come down.",
      ps: "A clue for you: it falls all winter and never makes a sound (4)." },
    // the second ten (2026-12-30): two more a season, from friends who hadn't sent one
    { id: "card-spring-rosie", f: "rosie", s: "spring", scene: "spring-rosie", greet: "Happy spring",
      t: "The cherry tree by the door is in full bloom, so I've carried the little table out under it and set it for two. Every teapot in the shop has had a spring clean. Sencha today, the first of the new leaf." },
    { id: "card-spring-snowpig", f: "snowpig", s: "spring", scene: "spring-snowpig", greet: "Hello, spring",
      t: "Took the balloon up on the first warm morning of the year. The orchards are all in blossom, and from up there they look like someone spilled the sugar. Highest today: just over the windmill's sails, and then a little more." },
    { id: "card-summer-pip", f: "pip", s: "summer", scene: "summer-pip", greet: "Happy summer",
      t: "Swam out to the lighthouse and back before breakfast every day this week. The sea is properly warm at last, and the sandcastles on the beach are getting very ambitious. Balanced on my nose today: a beach ball, for a whole minute." },
    { id: "card-summer-pepper", f: "pepper", s: "summer", scene: "summer-pepper", greet: "Hello, summer",
      t: "Moored the blimp on the hay hills tonight, with the fields gone gold all the way to the edge of the map. I flew the whole loop before the wind got lazy. Anyway, summer is the best flying season, and I'm right." },
    { id: "card-autumn-camel", f: "camel", s: "autumn", scene: "autumn-camel", greet: "Happy autumn",
      t: "The lanes are deep in leaves now, and every round crunches the whole way. Delivered: one long, thin parcel for Hazel. My guess is a new rake, because the old one is down to four teeth. Warm wishes for the season." },
    { id: "card-autumn-pickle", f: "gator", s: "autumn", scene: "autumn-pickle", greet: "Hello, autumn",
      t: "The cottonwoods along the river have all turned yellow, and the hoodoos look orange in the late light. I found a fossil leaf at the dig today, 4 centimetres long, from a tree that grew here long before the river did." },
    { id: "card-xmas-lion", f: "lion", s: "christmas", scene: "xmas-lion", greet: "Merry Christmas",
      t: "The pizzeria is closed for the holiday, so tonight I baked for friends instead: a tall panettone, and a pizza in the shape of a star. Like a good endgame, the best supper is a simple one, played slowly. With warm wishes from my kitchen to yours." },
    { id: "card-xmas-luigi", f: "luigi", s: "christmas", scene: "xmas-luigi", greet: "Season's greetings",
      t: "The kittens hung their stockings by the fire last night and checked them twice before bed. Yarn balls on the tree this year, which has made it very popular. Tonight's tune on the music box: a carol, played slowly." },
    { id: "card-winter-lenteja", f: "lenteja", s: "winter", scene: "winter-lenteja", greet: "Hello, winter",
      t: "Snow on the hill behind the tea shop all morning. Someone had left the red sledge at the bottom, so I pulled it back up to the top, where it belongs. Then, I admit, I rode it down once." },
    { id: "card-winter-skunky", f: "skunky", s: "winter", scene: "winter-skunky", greet: "Winter wishes",
      t: "Snowed in at the bakery, so I baked: gingerbread, oat biscuits and a whole tray of jam stars, and the lane smells of it. The Cookie Tin has a hat of snow and won't start until noon. Got to go, the oven's pinging." },
    // Typhoon (2027-01-01): a quiet summer sunset and a snowy winter, over the floating castles
    { id: "card-summer-typhoon", f: "typhoon", s: "summer", scene: "summer-typhoon", greet: "Happy summer",
      t: "The sun goes down late now, and slowly, and every castle turns the colour of apricots for a while. I sat out on the west wall until it finished. The clouds below kept the warmth a little longer than the sky did. Sky tonight: clear, with a soft wind." },
    { id: "card-winter-typhoon", f: "typhoon", s: "winter", scene: "winter-typhoon", greet: "Happy winter",
      t: "Snow on all the castles since yesterday, soft and very quiet. Every tower has a small white hat, and the clouds below look like a folded blanket. I kept my wings tucked in and watched it fall. Sky tonight: snow clearing by midnight, then stars." },
  ];

  // ---------- the postcards ----------
  // g: game ids (any one played, ever); place: a town place (every game in ARCADE_PLACE there). title: on the picture's
  // plate; where: under the sender's name on the back. me: the tiny sender on the 680 x 448 picture (x, feet y,
  // height), or null where the picture has its own friends (the Jazz Jam band). src: how the picture was made (the
  // bake tool reads it).
  const posts = [
    { id: "post-big-boot", f: "blueberry", g: ["racer"], src: "racer:west", title: "The Big Boot", where: "out West, on the rally road",
      me: { x: 96, feet: 414, h: 128 }, t: "From here I can see the Big Boot, the red rock, and a windmill turning slowly out on the flats. Somebody waved from the boot shop's window, so I waved back." },
    { id: "post-sky-castle", f: "daisy", g: ["racer"], src: "racer:sky", title: "The Castle in the Clouds", where: "up the cloud road",
      me: { x: 96, feet: 414, h: 128 }, t: "Rode all the way up the cloud road to the castle today. There's a whole garden floating up here, and not a single molehill in it. The moles say hello anyway." },
    { id: "post-mountain-lake", f: "snowball", g: ["racer"], src: "racer:mountain", title: "Mountain Lake", where: "by the lake, under the peaks",
      me: { x: 584, feet: 414, h: 128 }, t: "A few days off by the lake under the snowy peaks. The water is the colour of mint creams and twice as cold. In the shop window this week: a closed sign, and a little drawing of a mountain." },
    { id: "post-treetops", f: "hazel", g: ["racer"], src: "racer:treetop", title: "The Treetop Houses", where: "up in the treetops",
      me: { x: 96, feet: 414, h: 128 }, t: "Breezy up here today, with the rope bridge swinging just enough to notice. I'm visiting the tree houses and taking notes on how they keep their roofs so tidy." },
    { id: "post-big-wheel", f: "pepper", g: ["racer"], src: "racer:fair", title: "The Big Wheel", where: "at the rally's fairground",
      me: { x: 584, feet: 414, h: 128 }, t: "I'm at the rally's fairground, right under the Big Wheel. Candyfloss on one lap and popcorn on the next. Anyway. The wheel lights up at dusk and you can see it all the way from the road." },
    { id: "post-moon", f: "tumble", g: ["racer"], src: "racer:moon", title: "The Moon", where: "on the Moon",
      me: { x: 96, feet: 414, h: 128 }, t: "This week in the drawer: a moon rock, a lot of grey dust and a very small flag. It's quiet up here, and the town looks like a marble. Back by the weekend." },
    { id: "post-great-tree", f: "camel", g: ["racer"], src: "racer:jungle", title: "The Great Tree", where: "on the jungle road",
      me: { x: 584, feet: 414, h: 128 }, t: "Long round today, all the way out to the jungle, where the road goes in under the Great Tree's roots. Delivered: one parcel of very careful seeds, to whoever lives at the top." },
    { id: "post-treasure-hall", f: "jingles", place: "castle", src: "room:castle2", title: "The Treasure Hall", where: "in the Castle",
      me: null, t: "An afternoon in the Castle's Treasure Hall. The dragon is asleep on his gold, snoring gently (I tiptoed, which is hard in big shoes). Not a single coin out of place." },
    { id: "post-boathouse", f: "pip", place: "harbour", src: "room:harbour2", title: "The Boathouse", where: "at the Harbour",
      me: null, t: "A whole day at the Harbour boathouse. I waved at every boat that came in, and most of them waved back. Balanced on my nose today: the harbour master's cap, briefly." },
    { id: "post-star-dome", f: "lenteja", place: "observatory", src: "room:observatory2", title: "The Star Dome", where: "in the Observatory",
      me: null, t: "Visiting the Star Dome tonight. Someone had left the telescope pointing at the floor, so I turned it back to the sky where it belongs. The stars were all exactly where they should be." },
    { id: "post-waiting-room", f: "skunky", place: "station", src: "room:station2", title: "The Waiting Room", where: "at the Station",
      me: null, t: "Waiting for the 3:40 with a tin of cookies on my knee. Baba says the stove in here has been lit since six this morning. Got to go: the train is pulling in." },
    { id: "post-carousel-hall", f: "capy", place: "fair", src: "room:fair2", title: "Carousel Hall", where: "at the Fair",
      me: null, t: "...round and round on the carousel most of the afternoon, on the brown horse with the gold mane. The treats cart gave me a free candyfloss for going so slowly." },
    { id: "post-reading-corner", f: "rosie", place: "booknook", src: "room:booknook2", title: "The Reading Corner", where: "in the Book Nook",
      me: null, t: "Writing this in the Book Nook with a pot of Darjeeling and a pile of crosswords. The armchair by the window is the comfiest seat in town, and I've claimed it for the afternoon." },
    { id: "post-conservatory", f: "mabel", g: ["hanagrams", "vine-weaver", "garden-strands", "sliding-vines", "word-square"], src: "room:conservatory", title: "The Conservatory", where: "by the Windmill",
      me: null, t: "Field note: a snail on the orchid shelf in the Conservatory by the windmill, going nowhere in particular and in no hurry about it. Warm as July in here, with frost on the glass outside." },
    { id: "post-gull-pier", f: "luigi", g: ["jazz-jam"], src: "jazz:ska", title: "Gull Pier Bandstand", mark: "GULL PIER", where: "on tour with the band",
      me: null, t: "We played the bandstand on Gull Pier this afternoon, with the sea right behind us and the gulls joining in on the high notes. Tonight's tune on the music box: something with waves in it." },
  ];
  cards.forEach((c) => { c.k = "card"; });
  posts.forEach((p) => { p.k = "post"; });
  // the holiday cards (js/letters-holidays.js, loaded just before this): cards too, each holiday its own group
  const HOL = window.LETTERS_HOLIDAYS || null, hols = HOL ? HOL.cards : [];
  hols.forEach((c) => { c.k = "card"; c.hol = true; });
  const fill = (t, d, keepTown) => (HOL ? HOL.fill(t, d, keepTown) : String(t));
  const holTurn = (s, d = new Date()) => (HOL ? HOL.turn(s, d) : null);
  const list = cards.concat(posts, hols), BY = {};
  list.forEach((l) => { BY[l.id] = l; });

  // ---------- when ----------
  // the town's season (js/town-season.js), with the Christmas fortnight inside winter
  function townSeason(d) {
    try { const s = window.TOWN_SEASON && window.TOWN_SEASON.state && window.TOWN_SEASON.state.season; if (s) return s; } catch (e) { /* below */ }
    const md = (d.getMonth() + 1) * 100 + d.getDate();
    return md >= 320 && md <= 620 ? "spring" : md >= 621 && md <= 921 ? "summer" : md >= 922 && md <= 1220 ? "autumn" : "winter";
  }
  const isXmas = (d) => { const md = (d.getMonth() + 1) * 100 + d.getDate(); return md >= 1221 || md <= 106; };
  function season(d = new Date()) { const s = townSeason(d); return s === "winter" && isXmas(d) ? "christmas" : s; }
  // which season's turn it is: "2026-winter" (a winter that runs into January belongs to the December it started in)
  function seasonKey(d = new Date()) {
    const s = townSeason(d), y = d.getFullYear() - (s === "winter" && d.getMonth() < 3 ? 1 : 0);
    return `${y}-${s}`;
  }
  const eligibleCard = (l, d = new Date()) => l.s === season(d);
  function placeGames(l) {
    if (l.g) return l.g;
    const P = window.ARCADE_PLACE || {}; return Object.keys(P).filter((k) => P[k] === l.place);
  }

  // ---------- the friends: the closet's own drawings (dress-up/js/visit.js) ----------
  let vp = null;
  function ready() {
    if (vp) return vp;
    vp = new Promise((res) => {
      const done = () => { const V = window.COZY_VISIT; Promise.resolve(V && V.ready).then(res, res); };
      if (window.COZY_VISIT) { done(); return; }
      const s = document.createElement("script"); s.src = window.LETTERS_VISIT_SRC || "../dress-up/js/visit.js"; s.async = true;
      s.onload = done; s.onerror = () => res(); document.head.appendChild(s);
      setTimeout(res, 8000);
    });
    return vp;
  }
  // the friend's drawing as an <svg> placed in the caller's units: feet on (cx, feet), h tall (the closet frame is
  // 240 x 290 with the feet about 0.965 of the way down)
  const FRAME = [-20, -40, 240, 290];
  function friend(f, cx, feet, h, extra = "") {
    const V = window.COZY_VISIT; let s = null;
    try { s = V && V.drawFriend(f, { viewBox: FRAME.join(" "), px: 200 }); } catch (e) { s = null; }
    if (typeof s !== "string" || !/^\s*<svg[\s>]/.test(s)) return "";
    const w = h * FRAME[2] / FRAME[3], x = cx - w / 2, y = feet - h * 0.965;
    return s.replace(/^\s*<svg([^>]*)>/, (m, a) => `<svg${a.replace(/\s(width|height|x|y|class|style)="[^"]*"/g, "")} x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"${extra} overflow="visible">`);
  }
  // the head-and-shoulders frame (the closet's head circle), for the arched window and the sender's panel
  function face(f, x, y, size) {
    const V = window.COZY_VISIT; let s = null, box = null;
    try { s = V && V.drawFriend(f, { viewBox: FRAME.join(" "), px: 200 }); box = V && V.faceBox(f); } catch (e) { s = null; }
    if (typeof s !== "string" || !box) return "";
    const [bx, by, bw, bh] = box.split(/\s+/).map(Number), pad = bw * 0.14;
    const vb = `${bx - pad} ${by - pad * 0.6} ${bw + pad * 2} ${bh + pad * 2}`;
    return s.replace(/^\s*<svg([^>]*)>/, (m, a) => `<svg${a.replace(/\s(width|height|x|y|class|style|viewBox|preserveAspectRatio)="[^"]*"/g, "")} viewBox="${vb}" preserveAspectRatio="xMidYMin slice" x="${x}" y="${y}" width="${size}" height="${size}">`);
  }

  // ---------- the season's looks ----------
  const M = {
    blossom: (f = "#f6b8c4") => { let g = ""; for (let i = 0; i < 5; i++) { const a = i * 72 * Math.PI / 180; g += `<circle cx="${(Math.sin(a) * 5).toFixed(1)}" cy="${(-Math.cos(a) * 5).toFixed(1)}" r="4.2" fill="${f}" ${ol(1.3)}/>`; } return g + `<circle r="2.6" fill="#f6d77a" ${ol(1.2)}/>`; },
    leaf: (f = "#8fc47a") => `<path d="M0 10 C-8 3 -7 -7 0 -11 C7 -7 8 3 0 10Z" fill="${f}" ${ol(1.4)}/><path d="M0 8 L0 -7" stroke="${O}" stroke-width="1"/>`,
    daisy: () => { let g = ""; for (let i = 0; i < 8; i++) g += `<ellipse rx="2.6" ry="6" transform="rotate(${i * 45}) translate(0,-6)" fill="#fdf3e2" ${ol(1.1)}/>`; return g + `<circle r="3.6" fill="#f6c25a" ${ol(1.2)}/>`; },
    shell: () => `<path d="M-9 4 Q-10 -8 0 -10 Q10 -8 9 4 Q0 9 -9 4Z" fill="#f6c6b0" ${ol(1.4)}/><path d="M0 6 L0 -9 M-4 5 L-5 -7 M4 5 L5 -7" stroke="${O}" stroke-width="1"/>`,
    oak: (f = "#e8954f") => `<path d="M0 12 L0 8 C-4 8 -7 6 -6 3 C-10 3 -10 -1 -7 -2 C-10 -4 -9 -8 -5 -7 C-6 -11 -3 -13 0 -14 C3 -13 6 -11 5 -7 C9 -8 10 -4 7 -2 C10 -1 10 3 6 3 C7 6 4 8 0 8" fill="${f}" ${ol(1.4)}/>`,
    acorn: () => `<path d="M-6 -1 C-6 7 -2 10 0 11 C2 10 6 7 6 -1Z" fill="#d9a05b" ${ol(1.4)}/><path d="M-8 -1 C-8 -7 8 -7 8 -1Z" fill="#9a6a3f" ${ol(1.4)}/>`,
    flake: (c = "#a9c3dc") => `<g stroke="${c}" stroke-width="2.2" stroke-linecap="round">${[0, 60, 120].map((r) => `<path d="M0 -10 V10 M-3 -7 L0 -4 L3 -7 M-3 7 L0 4 L3 7" transform="rotate(${r})" fill="none"/>`).join("")}</g>`,
    star: (r = 8, f = "#f6d77a") => { let p = ""; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * 0.48 : r; p += (i ? "L" : "M") + (Math.cos(a) * rr).toFixed(1) + " " + (Math.sin(a) * rr).toFixed(1); } return `<path d="${p}Z" fill="${f}" ${ol(1.3)}/>`; },
    holly: () => `<path d="M0 0 C-4 -4 -12 -4 -15 0 C-12 1 -12 5 -9 6 C-6 3 -3 3 0 0Z M0 0 C4 -4 12 -4 15 0 C12 1 12 5 9 6 C6 3 3 3 0 0Z" fill="#6fa86e" ${ol(1.3)}/><circle cx="-2.5" cy="-2.5" r="3" fill="#e5534b" ${ol(1.1)}/><circle cx="2.5" cy="-3" r="3" fill="#e5534b" ${ol(1.1)}/>`,
  };
  const LOOK = {
    spring: { wall: "#eef4e2", dot: "#dfe9cf", win: "#d9eef8", rib: "#8fc47a", page: "#fbf6ea", ink: "#6e9a52", motifs: [M.blossom, () => M.leaf()] },
    summer: { wall: "#fbefd2", dot: "#f3e1b6", win: "#cfe9f6", rib: "#f0a868", page: "#fdf7e8", ink: "#c98a3a", motifs: [M.daisy, M.shell] },
    autumn: { wall: "#f8e8d2", dot: "#efd6b6", win: "#fbe2bf", rib: "#e0874a", page: "#fcf4e6", ink: "#b8643e", motifs: [() => M.oak(), M.acorn, () => M.oak("#f2c25a")] },
    winter: { wall: "#e6eef5", dot: "#d6e2ec", win: "#cfdff0", rib: "#7f9fc4", page: "#f7f8f6", ink: "#6f8fb4", motifs: [() => M.flake(), () => M.star(7, "#f3e3a8")] },
    christmas: { wall: "#f3e4dc", dot: "#ead2c6", win: "#c9d8ea", rib: "#d9534b", page: "#fdf6ec", ink: "#b84b45", motifs: [M.holly, () => M.star(8)] },
  };
  if (HOL) Object.assign(LOOK, HOL.LOOK);
  // a scatter of motifs over the inside cover, on an offset grid with a small turn each (never rows of stripes)
  function wallpaper(look, W, H, seed) {
    let s = seed, out = ""; const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const gap = 74; let row = 0;
    for (let y = 26; y < H + 20; y += gap * 0.8, row++) for (let x = (row % 2 ? gap / 2 : 0) + 20; x < W + 20; x += gap) {
      const m = look.motifs[Math.floor(r() * look.motifs.length)];
      out += at(x + (r() - 0.5) * 18, y + (r() - 0.5) * 14, 1.25, m(), (r() - 0.5) * 70);
    }
    return out;
  }
  // the greeting on a ribbon with forked tails, centred on cx (680-wide units)
  function ribbon(cx, y, text, fill, size = 31) {
    const w = Math.max(220, text.length * size * 0.56 + 60), h = size + 22, x0 = cx - w / 2;
    return `<g>` +
      `<path d="M${x0 - 36} ${y + 10} L${x0 + 6} ${y + 2} V${y + h + 6} L${x0 - 36} ${y + h + 12} L${x0 - 20} ${y + h / 2 + 8}Z" fill="${fill}" ${ol(3)}/>` +
      `<path d="M${x0 + w + 36} ${y + 10} L${x0 + w - 6} ${y + 2} V${y + h + 6} L${x0 + w + 36} ${y + h + 12} L${x0 + w + 20} ${y + h / 2 + 8}Z" fill="${fill}" ${ol(3)}/>` +
      `<path d="M${x0 + 6} ${y + h + 6} L${x0 + 18} ${y + h - 2} M${x0 + w - 6} ${y + h + 6} L${x0 + w - 18} ${y + h - 2}" ${ol(2.4)}/>` +
      `<rect x="${x0}" y="${y - 4}" width="${w}" height="${h}" rx="8" fill="#fdf3e2" ${ol(3.4)}/>` +
      `<text x="${cx}" y="${y + h / 2 + size * 0.34 - 4}" text-anchor="middle" font-family='${FONT}' font-size="${size}" font-weight="900" fill="${O}">${esc(text)}</text></g>`;
  }
  // the friend and the greeting over a card's front scene (680 x 480)
  function cardOverlay(card, when) {
    const me = card.me || { cx: 340, feet: 458, h: 270 }, L = LOOK[card.s], g = fill(card.greet, when);
    return `<ellipse cx="${me.cx}" cy="${me.feet + 2}" rx="${me.h * 0.26}" ry="${me.h * 0.035}" fill="${O}" opacity=".18"/>` +
      friend(card.f, me.cx, me.feet, me.h) + ribbon(340, 22, g, L.rib, g.length > 20 ? 26 : 31);
  }
  const img = (src, x, y, w, h, keep = "xMidYMid slice") => `<image href="${base()}${src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${keep}"/>`;
  const entry = (rec) => BY[rec.id] || rec;

  // ---------- a card, closed: the front ----------
  function cardFront(rec) {
    const c = entry(rec), id = nid("f");
    return `<svg class="lc-svg" viewBox="-6 -6 692 498" aria-hidden="true"><rect x="2" y="8" width="680" height="480" rx="20" fill="#5e3a24" opacity=".28"/>` +
      `<clipPath id="${id}"><rect width="680" height="480" rx="20"/></clipPath><g clip-path="url(#${id})"><rect width="680" height="480" fill="${LOOK[c.s].win}"/>` +
      img(`card-${c.scene}.webp`, 0, 0, 680, 480) + cardOverlay(c, new Date(rec.at || Date.now())) + `</g><rect x="1.5" y="1.5" width="677" height="477" rx="19" fill="none" ${ol(5)}/></svg>`;
  }
  // ---------- a card, open: the inside cover above the fold, the note below ----------
  function cardInside(rec) {
    const c = entry(rec), L = LOOK[c.s], A = window.LETTERS_ART, cw = nid("w"), aw = nid("a"), when = new Date(rec.at || Date.now());
    const gin = fill(c.greetIn || c.greet, when);   // an April Fools' card lets the joke out inside
    // the arched window: the friend from the knees up, in the season's light
    const arch = "M232 330 V170 A108 108 0 0 1 448 170 V330 Z";
    const top = `<svg class="lc-svg lc-top" viewBox="0 0 680 480" aria-hidden="true"><clipPath id="${cw}"><path d="M0 480 V20 Q0 0 20 0 H660 Q680 0 680 20 V480Z"/></clipPath>` +
      `<g clip-path="url(#${cw})"><rect width="680" height="480" fill="${L.wall}"/>${wallpaper(L, 680, 480, c.id.length * 977 + 13)}</g>` +
      `<path d="M214 346 V168 A126 126 0 0 1 466 168 V346 Z" fill="#fdf3e2" ${ol(4)}/>` +
      `<clipPath id="${aw}"><path d="${arch}"/></clipPath><g clip-path="url(#${aw})"><rect x="200" y="40" width="280" height="320" fill="${L.win}"/>` +
      img(`card-${c.scene}.webp`, -60, -10, 800, 565, "xMidYMid slice").replace(/x="-60"/, 'x="-60" opacity=".55"') +
      `<rect x="200" y="40" width="280" height="320" fill="${L.win}" opacity=".3"/>` + friend(c.f, 340, 396, 330) + `</g>` +
      `<path d="${arch}" fill="none" ${ol(3.5)}/>` + ribbon(340, 352, gin, L.rib, gin.length > 20 ? 24 : 28) +
      `<path d="M0 478 H680" stroke="${O}" stroke-width="2.4" stroke-dasharray="3 9" stroke-linecap="round" opacity=".8"/></svg>`;
    const corner = (r) => `<svg class="lc-corner" viewBox="-24 -24 48 48" style="transform:rotate(${r}deg)" aria-hidden="true">${at(0, 0, 1.25, L.motifs[0]())}</svg>`;
    const sign = c.sign || (window.LETTERS_DATA && window.LETTERS_DATA.SIGN[c.f]) || "";
    const ps = rec.ps || c.ps;
    // Arcade Day: the whole cast signs, a row of every friend's seal under the note
    const all = c.all && A && A.seal ? `<p class="lc-all" style="display:flex;flex-wrap:wrap;justify-content:center;gap:2px 4px;margin:6px 0 0">${A.ORDER.map((f) => A.seal(f, 26)).join("")}</p>` : "";
    return `<div class="lc-inside" style="--page:${L.page};--line:${L.ink}">${top}` +
      `<div class="lc-page"><i class="lc-c tl">${corner(0)}</i><i class="lc-c tr">${corner(90)}</i><i class="lc-c bl">${corner(-90)}</i><i class="lc-c br">${corner(180)}</i>` +
      `<div class="lc-words"><p>${esc(fill(rec.t || c.t, when))}</p><p class="lc-sign">${esc(sign)}</p>${ps ? `<p class="lc-ps">P.S. ${esc(String(ps).replace(/^P\.S\.\s*/, ""))}</p>` : ""}${all}</div>` +
      (A && A.seal && !c.all ? `<span class="lc-seal">${A.seal(c.f, 46)}</span>` : "") + `</div></div>`;
  }

  // ---------- a postcard: the picture side ----------
  function postFront(rec, o = {}) {
    const p = entry(rec), id = nid("p");
    const tw = Math.max(150, p.title.length * 15.2 + 40);
    const me = !o.small && p.me ? `<ellipse cx="${p.me.x}" cy="${p.me.feet + 1}" rx="${p.me.h * 0.27}" ry="${p.me.h * 0.045}" fill="${O}" opacity=".22"/>` + friend(p.f, p.me.x, p.me.feet, p.me.h) : "";
    return `<svg class="lc-svg" viewBox="-6 -6 692 466" aria-hidden="true"><rect x="2" y="8" width="680" height="448" rx="12" fill="#5e3a24" opacity=".28"/>` +
      `<rect width="680" height="448" rx="12" fill="#fbf3e3" ${ol(4.4)}/><clipPath id="${id}"><rect x="18" y="18" width="644" height="412" rx="6"/></clipPath>` +
      `<g clip-path="url(#${id})"><rect x="18" y="18" width="644" height="412" fill="#cfdde6"/>${img(`${p.id}.webp`, 18, 18, 644, 412)}${me}</g>` +
      `<rect x="18" y="18" width="644" height="412" rx="6" fill="none" ${ol(3.4)}/>` +
      (o.small ? "" : `<g transform="translate(${p.me && p.me.x < 340 ? 680 - 36 - tw : 36},372) rotate(-2)"><rect width="${tw}" height="44" rx="9" fill="#fdf3e2" ${ol(3.2)}/>` +
        `<text x="${tw / 2}" y="30.5" text-anchor="middle" font-family='${FONT}' font-size="25" font-weight="900" fill="${O}">${esc(p.title)}</text></g>`) + `</svg>`;
  }
  // ---------- a postcard: the back ----------
  // perforated stamp edge
  function perf(w, h, r) {
    const nx = Math.round(w / (2 * r)), ny = Math.round(h / (2 * r)), dx = w / nx, dy = h / ny; let d = `M${-w / 2} ${-h / 2}`;
    for (let i = 0; i < nx; i++) d += ` a${dx / 2} ${dx / 2} 0 0 0 ${dx} 0`;
    for (let i = 0; i < ny; i++) d += ` a${dy / 2} ${dy / 2} 0 0 0 0 ${dy}`;
    for (let i = 0; i < nx; i++) d += ` a${dx / 2} ${dx / 2} 0 0 0 ${-dx} 0`;
    for (let i = 0; i < ny; i++) d += ` a${dy / 2} ${dy / 2} 0 0 0 0 ${-dy}`;
    return d + "Z";
  }
  const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const INKS = ["#c0573e", "#3f78a8", "#5b8a4a", "#8a5a9a"];
  // the right-hand side of the back. "mailbox" (the default, Jaime's pick B, 2026-12-30): addressed to the town
  // mailbox, with the mailbox drawn. "panel": the sender's portrait, name, where and when, on a warm drawn panel.
  // "sticker": a round souvenir sticker of the place. (Jaime, 2026-12-30: the made-up street address didn't make sense.)
  // ADDRESS[0] is the one the town shows.
  const ADDRESS = ["mailbox", "panel", "sticker"];
  function addressSide(p, rec, kind) {
    const N = window.LETTERS_ART && window.LETTERS_ART.F[p.f] ? window.LETTERS_ART.F[p.f].name : "";
    const d = new Date(rec.at || Date.now()), day = `${d.getDate()} ${MONTH[d.getMonth()]}`;
    // a line of text, squeezed to fit max units wide when it would run over
    const T = (x, y, sz, t, w = 900, a = "start", max = 0) => { const fit = max && t.length * sz * 0.55 > max ? ` textLength="${max}" lengthAdjust="spacingAndGlyphs"` : "";
      return `<text x="${x}" y="${y}" text-anchor="${a}" font-family='${FONT}' font-size="${sz}" font-weight="${w}" fill="${O}"${fit}>${esc(t)}</text>`; };
    if (kind === "mailbox") {
      const mb = window.LETTERS_ART && window.LETTERS_ART.mailbox ? window.LETTERS_ART.mailbox(true).replace(/^<svg([^>]*)>/, (m, a) => `<svg${a.replace(/\s(width|height|class|style)="[^"]*"/g, "")} x="432" y="250" width="70" height="92">`) : "";
      return mb + T(510, 276, 20, "To the mailbox", 900, "start", 138) + T(510, 302, 17, "by the notice board", 800, "start", 138) + T(510, 326, 17, "in the town square", 800, "start", 138) +
        `<path d="M436 356 H650" stroke="${O}" stroke-width="2" opacity=".45"/>` + T(543, 384, 17, `from ${N}`, 900, "middle", 200) + T(543, 406, 15, day, 800, "middle", 200);
    }
    if (kind === "sticker") {
      const c = nid("k"); let sc = ""; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; sc += (i ? "L" : "M") + (544 + Math.cos(a) * (i % 2 ? 92 : 98)).toFixed(1) + " " + (318 + Math.sin(a) * (i % 2 ? 92 : 98)).toFixed(1); }
      return `<path d="${sc}Z" fill="#fdf3e2" ${ol(3)}/><clipPath id="${c}"><circle cx="544" cy="318" r="76"/></clipPath><g clip-path="url(#${c})">${img(`${p.id}.webp`, 424, 236, 240, 164)}</g>` +
        `<circle cx="544" cy="318" r="76" fill="none" ${ol(3)}/><g transform="translate(544,384) rotate(-3)"><rect x="-96" y="-20" width="192" height="36" rx="8" fill="#f6ead4" ${ol(2.6)}/>` +
        T(0, 6, 18, p.title, 900, "middle", 172) + `</g>`;
    }
    const fx = nid("q");
    return `<rect x="430" y="252" width="222" height="160" rx="18" fill="#f6ead4" ${ol(3)}/>` +
      `<clipPath id="${fx}"><circle cx="486" cy="312" r="40"/></clipPath><circle cx="486" cy="312" r="40" fill="#fdf3e2"/><g clip-path="url(#${fx})">${face(p.f, 446, 272, 80)}</g><circle cx="486" cy="312" r="40" fill="none" ${ol(3)}/>` +
      T(536, 322, 25, N, 900, "start", 104) +
      `<path d="M448 366 H634" stroke="${O}" stroke-width="2" opacity=".4"/>` + T(541, 394, 17, p.where, 800, "middle", 196);
  }
  function postBack(rec, kind = ADDRESS[0]) {
    const p = entry(rec), d = new Date(rec.at || Date.now()), inkC = INKS[(p.id.length + p.f.length) % INKS.length];
    const sid = nid("s"), mid = nid("m"), name = p.mark || p.title.replace(/^The /, "").toUpperCase();
    const stamp = `<g transform="translate(590,98) rotate(3)"><path d="${perf(92, 112, 4.4)}" fill="#fdf3e2" ${ol(2.4)}/><clipPath id="${sid}"><rect x="-36" y="-46" width="72" height="92"/></clipPath>` +
      `<g clip-path="url(#${sid})">${img(`${p.id}.webp`, -90, -46, 180, 92)}</g><rect x="-36" y="-46" width="72" height="92" fill="none" ${ol(2)}/></g>`;
    const big = name.length > 14 ? 13 : name.length > 10 ? 15 : 17;
    const mark = `<g transform="translate(488,112) rotate(-10)" fill="none" stroke="${inkC}" stroke-width="3.2">` +
      `<circle r="60"/><circle r="33"/><path id="${mid}" d="M-46 0 A46 46 0 0 1 46 0"/><path id="${mid}b" d="M-54 0 A54 54 0 0 0 54 0"/>` +
      `<text font-family='${FONT}' font-size="${big}" font-weight="900" fill="${inkC}" stroke="none" letter-spacing="1"><textPath href="#${mid}" startOffset="50%" text-anchor="middle">${esc(name)}</textPath></text>` +
      `<text y="7" text-anchor="middle" font-family='${FONT}' font-size="19" font-weight="900" fill="${inkC}" stroke="none">${d.getDate()} ${MON[d.getMonth()]}</text>` +
      `<text font-family='${FONT}' font-size="13" font-weight="900" fill="${inkC}" stroke="none" letter-spacing="1.4"><textPath href="#${mid}b" startOffset="50%" text-anchor="middle">TOWN POST</textPath></text></g>` +
      `<path d="M548 178 q14 -10 28 0 t28 0 t28 0 t28 0 M548 194 q14 -10 28 0 t28 0 t28 0 t28 0" fill="none" stroke="${inkC}" stroke-width="3.2" opacity=".85"/>`;
    const svg = `<svg class="lc-svg" viewBox="-6 -6 692 466" aria-hidden="true"><rect x="2" y="8" width="680" height="448" rx="12" fill="#5e3a24" opacity=".28"/>` +
      `<rect width="680" height="448" rx="12" fill="#fbf3e3" ${ol(4.4)}/><path d="M412 44 V404" stroke="${O}" stroke-width="2.6" opacity=".55" stroke-linecap="round"/>` +
      stamp + mark + addressSide(p, rec, kind) + `</svg>`;
    const sign = (window.LETTERS_DATA && window.LETTERS_DATA.SIGN[p.f]) || "";
    const ps = rec.ps || p.ps;
    return svg + `<div class="lc-pwords"><p>${esc(rec.t || p.t)}</p><p class="lc-sign">${esc(sign)}</p>${ps ? `<p class="lc-ps">P.S. ${esc(String(ps).replace(/^P\.S\.\s*/, ""))}</p>` : ""}</div>`;
  }
  // on the notice board: a postcard pinned picture side up (cards come in the friend's own envelope)
  const pin = (rec) => postFront(rec, { small: true }).replace('class="lc-svg"', 'class="lt-env lc-pin"');

  window.LETTERS_CARDS = { cards, posts, hols, list, BY, LOOK, ADDRESS, season, seasonKey, eligibleCard, placeGames, ready, friend, holTurn, fill,
    HOL_ORDER: HOL ? HOL.ORDER : [], townName: () => (HOL ? HOL.town() : ""),
    cardFront, cardInside, cardOverlay, postFront, postBack, pin };
})();
