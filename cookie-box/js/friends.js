// The friends who come to the counter: the house cast, one picture each (the arcade's peek pictures).
// w, h: the picture's size at house head size; hx: face centre across (share of width); hb: chin (share of height).
// Cubby, Lacey and Clover retired from the cast (Jaime, 2026-12-22; Clover folded into Daisy).
// was: the friend's place in the list before that, which keeps each favourite the same and lets old saves find them.
window.FRIENDS_BEFORE = ["sock-drawer", "parcel-post", "yarn-paws", "cookie-rush", "cozy-kitchen", "snowfall-stars", "tile-garden",
  "teacup-cryptics", "spider-solitaire", "chess-pals", "carrot-patch", "big-top-meadow", "slitherlink", "little-lagoons", "kakuro"];
window.FRIENDS = [
  { id: "sock-drawer",      was: 0,   name: "Tumble",  w: 68, h: 84,  hx: 0.433, hb: 0.6244 },
  { id: "parcel-post",      was: 1,   name: "Camel",   w: 57, h: 80,  hx: 0.5,   hb: 0.6228 },   // (2026-12-23) Camel took over Parcel Post from Mabel
  { id: "yarn-paws",        was: 2,   name: "Luigi",   w: 71, h: 86,  hx: 0.433, hb: 0.6327 },   // (2026-12-24) Mochi retired: Luigi, Yarn Paws' host, keeps her place
  { id: "cozy-kitchen",     was: 4,   name: "Pepper",  w: 68, h: 100, hx: 0.42,  hb: 0.6191 },
  // cid "snowball": the polar bear, shown as Pudding (he was Snowball until 2026-12-24; the id stays snowball so saved outfits and progress are kept)
  { id: "snowfall-stars",   was: 5,   name: "Pudding", cid: "snowball", w: 67, h: 81, hx: 0.5,   hb: 0.5641 },
  { id: "tile-garden",      was: 6,   name: "Hazel",   w: 88, h: 94,  hx: 0.592, hb: 0.6521 },
  { id: "teacup-cryptics",  was: 7,   name: "Rosie",   w: 79, h: 78,  hx: 0.48,  hb: 0.8932 },
  { id: "chess-pals",       was: 9,   name: "Daisy",   w: 64, h: 110, hx: 0.48,  hb: 0.7009 },
  { id: "big-top-meadow",   was: 11,  name: "Jingles", w: 70, h: 110, hx: 0.45,  hb: 0.6609 },
  { id: "slitherlink",      was: 12,  name: "Baba",    w: 64, h: 80,  hx: 0.5,   hb: 0.64 },
  { id: "little-lagoons",   was: 13,  name: "Capy",    w: 61, h: 84,  hx: 0.5,   hb: 0.6382 },
  // Leelee the panda (Dim Sums) visits in her plain look (Jaime, 2026-12-22). There is no almond cookie, so her favourite is
  // the round, golden scallop: the closest to one. `wish` overrides the usual favourite-by-turn.
  { id: "kakuro",           was: 14,  name: "Leelee",  w: 58, h: 82,  hx: 0.5,   hb: 0.6439,
    wish: { by: "s", v: "scallop", text: "scallop cookies", yay: "Scallops! Just like almond cookies. My favourite!", loved: "loved the almond-cookie scallops" } },
];
