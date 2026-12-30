// Paper Plane Post: the neighbourhoods and their deliveries, all hand-made. World units, y up, the ground at 0.
// To add a delivery, copy one below and check it with tools/bench.html (PPB.one("<id>")): it must be beatable with
// every plane, and par comes from the plane it favours. A new neighbourhood is one more entry in PPP_LEVELS (art.js
// draws its look from `look`).
//
// A delivery: { id, name, friend (a closet id), fav (the plane it suits), par, w (world width), start: [x, y] (on top
//   of the post office perch), win: { x, y, w, h, side: "L" | "R" | "T" } (the friend's open window),
//   solids: [...], water: [[x0, x1], ...], ribbons: [{ pts, w, s }], hoops: [{ x, y, a (deg), r }], deco: [...] }
// Solid kinds (physics.js shapesOf, art.js draws them): post (the perch), house { x, w, h, roof: gable|hip|flat|dome|
//   point, rh, c (colour) }, box { x, y, w, h, look }, tower { x, w, h, top }, tree { x, s, kind }, poly { pts }, boat.
// Deco kinds never touch the plane: far houses, lamps, washing lines, bunting, masts, flowers.
(function () {
  "use strict";
  const post = (h) => ({ k: "post", x: -100, w: 120, h });
  const at = (h) => [12, h + 9 + 7];   // the plane waits on the post office roof's right edge

  const ROOFS = { id: "roofs", name: "Rooftops", look: "roofs", tag: "Chimneys, gardens and the lily pond", deliveries: [
    { id: "roofs-1", name: "Next door", friend: "rosie", fav: "dart", par: 1, demo: ["dart", 2, 0.325], w: 640, start: at(110),
      solids: [post(110), { k: "house", x: 380, w: 170, h: 190, roof: "gable", rh: 70, c: 1 }, { k: "tree", x: 210, s: 2.6, kind: "oak", look: 0.2 }],
      win: { x: 386, y: 104, w: 44, h: 48, side: "L" },
      deco: [{ k: "far", x: 120, w: 90, h: 120 }, { k: "lamp", x: 300 }, { k: "flowers", x: 560 }] },
    { id: "roofs-2", name: "Over the lily pond", friend: "skunky", fav: "glider", par: 1, demo: ["glider", -24, 0.725], w: 980, start: at(120),
      solids: [post(120), { k: "house", x: 760, w: 170, h: 150, roof: "gable", rh: 64, c: 2 }, { k: "tree", x: 690, s: 2.2, kind: "blossom", look: 0.4 }],
      water: [[150, 640]],
      win: { x: 766, y: 56, w: 44, h: 48, side: "L" },
      deco: [{ k: "far", x: 260, w: 110, h: 150 }, { k: "far", x: 470, w: 90, h: 110 }, { k: "pads", x0: 170, x1: 620 }] },
    { id: "roofs-3", name: "Warm air", friend: "daisy", fav: "glider", par: 2, demo: ["glider", -24, 0.65], w: 820, start: at(150),
      solids: [post(150), { k: "house", x: 230, w: 190, h: 70, roof: "gable", rh: 40, c: 3 }, { k: "box", x: 330, y: 92, w: 30, h: 44, look: "chimney" },
        { k: "house", x: 590, w: 160, h: 380, roof: "hip", rh: 50, c: 4 }],
      win: { x: 596, y: 300, w: 44, h: 48, side: "L" },
      ribbons: [{ pts: [[345, 140], [350, 250], [395, 315], [470, 310]], w: 100, s: 260, warm: true }],
      deco: [{ k: "far", x: 470, w: 80, h: 200 }, { k: "lamp", x: 480 }] },
    { id: "roofs-4", name: "Over the garden wall", friend: "capy", fav: "looper", par: 2, demo: ["looper", 44, 0.425, 0.9], w: 820, start: at(150),
      solids: [post(150), { k: "box", x: 330, y: 0, w: 44, h: 172, look: "wall" }, { k: "house", x: 600, w: 170, h: 210, roof: "gable", rh: 60, c: 5 }],
      win: { x: 606, y: 150, w: 44, h: 48, side: "L" },
      deco: [{ k: "flowers", x: 450 }, { k: "flowers", x: 200 }, { k: "far", x: 440, w: 90, h: 120 }] },
    { id: "roofs-5", name: "Through the hoops", friend: "pepper", fav: "dart", par: 2, demo: ["dart", 10, 0.9], w: 1460, start: at(140),
      solids: [post(140), { k: "house", x: 260, w: 170, h: 120, roof: "flat", c: 2 }, { k: "house", x: 640, w: 200, h: 150, roof: "flat", c: 3 },
        { k: "house", x: 1040, w: 130, h: 100, roof: "gable", rh: 50, c: 1 }, { k: "house", x: 1260, w: 170, h: 230, roof: "gable", rh: 70, c: 4 }],
      win: { x: 1266, y: 150, w: 44, h: 48, side: "L" },
      hoops: [{ x: 520, y: 230, a: 0, r: 34 }, { x: 930, y: 250, a: 0, r: 34 }],
      deco: [{ k: "line", x0: 430, x1: 640, y: 150 }, { k: "far", x: 860, w: 120, h: 170 }] },
    { id: "roofs-6", name: "The attic skylight", friend: "luigi", fav: "glider", par: 2, demo: ["glider", -24, 0.75], w: 960, start: at(230),
      solids: [post(230), { k: "tree", x: 300, s: 3.2, kind: "pine", look: 0.6 }, { k: "house", x: 560, w: 260, h: 200, roof: "flat", c: 5 },
        { k: "box", x: 760, y: 209, w: 30, h: 40, look: "chimney" }],
      win: { x: 640, y: 196, w: 60, h: 22, side: "T" },
      ribbons: [{ pts: [[300, 300], [470, 292], [590, 262], [650, 236]], w: 80, s: 200 }],
      deco: [{ k: "far", x: 420, w: 110, h: 140 }] },
  ] };

  const FAIR = { id: "fair", name: "The Fair", look: "fair", tag: "Tents, balloons and the big wheel", deliveries: [
    { id: "fair-1", name: "The ticket booth", friend: "jingles", fav: "dart", par: 1, demo: ["dart", 34, 0.325], w: 700, start: at(100),
      solids: [post(100), { k: "house", x: 460, w: 110, h: 130, roof: "point", rh: 60, c: 1, look: "booth" }],
      win: { x: 466, y: 50, w: 44, h: 48, side: "L" },
      hoops: [{ x: 280, y: 130, a: 0, r: 34, look: "balloon" }],
      deco: [{ k: "bunting", x0: 30, x1: 460, y: 220 }, { k: "wheel", x: 640, r: 150 }] },
    { id: "fair-2", name: "Behind the carousel", friend: "pip", fav: "looper", par: 2, demo: ["looper", 42, 0.425, 0.9], w: 920, start: at(150),
      solids: [post(150), { k: "house", x: 260, w: 240, h: 100, roof: "dome", rh: 80, c: 2, look: "carousel" },
        { k: "box", x: 690, y: 20, w: 170, h: 190, look: "caravan" }],
      win: { x: 696, y: 140, w: 44, h: 48, side: "L" },
      deco: [{ k: "bunting", x0: 520, x1: 900, y: 250 }] },
    { id: "fair-3", name: "Up the helter-skelter", friend: "tumble", fav: "glider", par: 2, demo: ["glider", -6, 0.85], w: 820, start: at(90),
      solids: [post(90), { k: "box", x: 250, y: 0, w: 110, h: 70, look: "stall" }, { k: "tower", x: 560, w: 120, h: 340, top: 72, c: 3, look: "helter" }],
      win: { x: 574, y: 280, w: 40, h: 46, side: "L" },
      ribbons: [{ pts: [[305, 95], [315, 215], [370, 300], [455, 306]], w: 100, s: 260, warm: true }],
      deco: [{ k: "bunting", x0: 30, x1: 250, y: 170 }] },
    { id: "fair-4", name: "Over the big top", friend: "leelee", fav: "glider", par: 2, demo: ["glider", -24, 0.65], w: 1000, start: at(110),
      solids: [post(110), { k: "poly", pts: [[240, 0], [700, 0], [700, 120], [470, 260], [240, 120]], look: "bigtop", c: 4 },
        { k: "house", x: 800, w: 120, h: 300, roof: "point", rh: 60, c: 3, look: "lookout" }],
      win: { x: 806, y: 236, w: 44, h: 48, side: "L" },
      ribbons: [{ pts: [[150, 90], [175, 210], [250, 270], [370, 285]], w: 90, s: 250, warm: true }],
      deco: [{ k: "flag", x: 470, y: 260 }] },
    { id: "fair-5", name: "The big wheel", friend: "cheese", fav: "glider", par: 2, demo: ["glider", -22, 0.875], w: 900, start: at(80),
      solids: [post(80), { k: "box", x: 600, y: 290, w: 80, h: 64, look: "gondola" }, { k: "box", x: 300, y: 0, w: 120, h: 80, look: "stall" }],
      win: { x: 606, y: 300, w: 40, h: 44, side: "L" },
      ribbons: [{ pts: [[100, 100], [260, 170], [420, 262], [540, 300], [580, 304]], w: 90, s: 240 }],
      deco: [{ k: "wheel", x: 640, r: 210, hub: 220 }] },
    { id: "fair-6", name: "The prize stall", friend: "mabel", fav: "dart", par: 2, demo: ["dart", 12, 0.9], w: 1480, start: at(130),
      solids: [post(130), { k: "house", x: 300, w: 160, h: 90, roof: "point", rh: 70, c: 2, look: "tent" },
        { k: "house", x: 760, w: 180, h: 100, roof: "point", rh: 80, c: 3, look: "tent" }, { k: "box", x: 1260, y: 0, w: 180, h: 140, look: "stall2" }],
      win: { x: 1266, y: 60, w: 44, h: 48, side: "L" },
      hoops: [{ x: 600, y: 240, a: -4, r: 34, look: "balloon" }, { x: 1060, y: 200, a: -10, r: 34, look: "balloon" }],
      deco: [{ k: "bunting", x0: 460, x1: 760, y: 180 }, { k: "wheel", x: 1080, r: 150 }] },
  ] };

  const BAY = { id: "harbour", name: "The Harbour", look: "harbour", tag: "Boats, the lighthouse and the sea breeze", deliveries: [
    { id: "harbour-1", name: "The fish shop", friend: "camel", fav: "dart", par: 1, demo: ["dart", 4, 0.35], w: 760, start: at(100),
      solids: [post(100), { k: "house", x: 540, w: 170, h: 150, roof: "gable", rh: 60, c: 1, look: "shop" }],
      water: [[110, 520]],
      win: { x: 546, y: 70, w: 44, h: 48, side: "L" },
      deco: [{ k: "buoy", x: 300 }, { k: "posts", x0: 110, x1: 520 }] },
    { id: "harbour-2", name: "Into the wind", friend: "snowball", fav: "dart", par: 1, demo: ["dart", -16, 0.45], w: 900, start: at(180),
      solids: [post(180), { k: "boat", x: 560, y: 0, w: 230, h: 30, cx: 40, cw: 110, ch: 70 }],
      water: [[110, 900]],
      win: { x: 606, y: 40, w: 40, h: 46, side: "L" },
      ribbons: [{ pts: [[820, 142], [480, 146], [150, 150]], w: 70, s: 200 }],
      deco: [{ k: "mast", x: 720, h: 200 }, { k: "buoy", x: 380 }] },
    { id: "harbour-3", name: "The lighthouse", friend: "lenteja", fav: "glider", par: 2, demo: ["glider", -24, 0.7], w: 900, start: at(80),
      solids: [post(80), { k: "poly", pts: [[480, 0], [860, 0], [820, 70], [540, 60]], look: "rocks" }, { k: "tower", x: 620, y: 60, w: 110, h: 300, top: 76, c: 1, look: "lighthouse" }],
      water: [[110, 480]],
      win: { x: 633, y: 290, w: 40, h: 46, side: "L" },
      ribbons: [{ pts: [[300, 60], [420, 130], [500, 250], [580, 300], [600, 302]], w: 90, s: 260 }],
      deco: [{ k: "buoy", x: 260 }] },
    { id: "harbour-4", name: "The crane", friend: "baba", fav: "looper", par: 2, demo: ["looper", -24, 0.65, 0.5], w: 940, start: at(150),
      solids: [post(150), { k: "box", x: 420, y: 0, w: 70, h: 230, look: "crates" },
        { k: "box", x: 690, y: 0, w: 34, h: 300, look: "crane" }, { k: "box", x: 620, y: 230, w: 80, h: 64, look: "cab" }, { k: "box", x: 600, y: 330, w: 320, h: 16, look: "arm" }],
      water: [[110, 400]],
      win: { x: 626, y: 240, w: 40, h: 44, side: "L" },
      ribbons: [{ pts: [[170, 120], [300, 190], [400, 262], [520, 272]], w: 80, s: 230 }],
      deco: [{ k: "hook", x: 880, y: 330 }, { k: "buoy", x: 260 }] },
    { id: "harbour-5", name: "Over the sails", friend: "snowpig", fav: "looper", par: 2, demo: ["looper", -24, 0.65, 0.5], w: 900, start: at(110),
      solids: [post(110), { k: "boat", x: 230, y: 0, w: 170, h: 26, cx: 50, cw: 70, ch: 40 }, { k: "poly", pts: [[300, 70], [380, 70], [330, 215]], look: "sail" },
        { k: "house", x: 640, w: 220, h: 270, roof: "gable", rh: 70, c: 3, look: "warehouse" }],
      water: [[110, 640]],
      win: { x: 646, y: 180, w: 44, h: 48, side: "L" },
      ribbons: [{ pts: [[140, 34], [205, 115], [300, 234], [430, 212]], w: 46, s: 230 }],
      deco: [{ k: "buoy", x: 520 }] },
    { id: "harbour-6", name: "Across the bay", friend: "hazel", fav: "glider", par: 3, demo: ["glider", -24, 0.725], w: 1560, start: at(140),
      solids: [post(140), { k: "boat", x: 380, y: 0, w: 200, h: 28, cx: 60, cw: 90, ch: 56 }, { k: "boat", x: 860, y: 0, w: 220, h: 30, cx: 50, cw: 100, ch: 60 },
        { k: "box", x: 1260, y: 0, w: 300, h: 40, look: "pier2" }, { k: "house", x: 1340, y: 40, w: 160, h: 170, roof: "gable", rh: 60, c: 4 }],
      water: [[110, 1260]],
      win: { x: 1346, y: 140, w: 44, h: 48, side: "L" },
      ribbons: [{ pts: [[170, 185], [600, 210], [1000, 185], [1240, 120]], w: 100, s: 240 }],
      hoops: [{ x: 720, y: 150, a: 0, r: 34 }],
      deco: [{ k: "mast", x: 500, h: 170 }, { k: "mast", x: 990, h: 190 }] },
  ] };

  window.PPP_LEVELS = [ROOFS, FAIR, BAY];
})();
