// The friends who come to the counter: the house cast, one picture each (the arcade's peek pictures).
// w, h: the picture's size at house head size; hx: face centre across (share of width); hb: chin (share of height).
window.FRIENDS = [
  { id: "sock-drawer",      name: "Tumble",  w: 68, h: 84,  hx: 0.433, hb: 0.6244 },
  { id: "parcel-post",      name: "Mabel",   w: 65, h: 89,  hx: 0.46,  hb: 0.6364 },
  { id: "yarn-paws",        name: "Mochi",   w: 71, h: 86,  hx: 0.433, hb: 0.6327 },
  { id: "cookie-rush",      name: "Cubby",   w: 67, h: 96,  hx: 0.42,  hb: 0.6382 },
  { id: "cozy-kitchen",     name: "Pepper",  w: 68, h: 100, hx: 0.42,  hb: 0.6191 },
  { id: "snowfall-stars",   name: "Snowball", w: 67, h: 81, hx: 0.5,   hb: 0.5641 },
  { id: "tile-garden",      name: "Hazel",   w: 88, h: 94,  hx: 0.592, hb: 0.6521 },
  { id: "teacup-cryptics",  name: "Rosie",   w: 79, h: 78,  hx: 0.48,  hb: 0.8932 },
  { id: "spider-solitaire", name: "Lacey",   w: 94, h: 64,  hx: 0.5,   hb: 0.7673 },
  { id: "chess-pals",       name: "Daisy",   w: 64, h: 110, hx: 0.48,  hb: 0.7009 },
  { id: "carrot-patch",     name: "Clover",  w: 68, h: 107, hx: 0.529, hb: 0.7062 },
  { id: "big-top-meadow",   name: "Jingles", w: 70, h: 110, hx: 0.45,  hb: 0.6609 },
  { id: "slitherlink",      name: "Baba",    w: 64, h: 80,  hx: 0.5,   hb: 0.64 },
  { id: "little-lagoons",   name: "Capy",    w: 61, h: 84,  hx: 0.5,   hb: 0.6382 },
  // Leelee the panda (Dim Sums) visits in her plain look (Jaime, 2026-12-22). There is no almond cookie, so her favourite is
  // the round, golden scallop: the closest to one. `wish` overrides the usual favourite-by-turn.
  { id: "kakuro",           name: "Leelee",  w: 58, h: 82,  hx: 0.5,   hb: 0.6439,
    wish: { by: "s", v: "scallop", text: "scallop cookies", yay: "Scallops! Just like almond cookies. My favourite!", loved: "loved the almond-cookie scallops" } },
];
