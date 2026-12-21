// Balance levels. Everything about a level is data, so a world or chapter can add its own twist later.
// The world is 600 wide; the water's surface is at y = 660 (y grows downwards).
//   platform: a list of stone pieces, each a rect {x, y, w, h} (centre and size) or a convex poly {pts}
//   blocks:   the wooden pieces in the tray, by kind (see SHAPES in art.js), with optional twists:
//             ice: true      slippery: very low friction
//             vanish: ms     the block disappears this long after it's placed
//             kind "grav"    the gravity block: flips gravity a moment after it's placed
//             turn: n        starts in the tray turned n eighths of the way round
//   gravity:  1 is normal, -1 starts the level falling upwards (a world setting, unused for now)
//   tip:      a friendly line under the board
window.LEVELS = (() => {
  "use strict";
  const TOP = 560;                         // the usual height of a stone's top
  const slab = (w, top = TOP, x = 300) => ({ x, y: top + 70, w, h: 140 });
  const dome = (w, rise, top = TOP) => {   // a stone with a gently rounded top
    const pts = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10, x = 300 - w / 2 + w * t; pts.push([x, top + rise - Math.sin(Math.PI * t) * rise]); }
    pts.push([300 + w / 2, 700], [300 - w / 2, 700]);
    return { pts };
  };
  const peak = (w, flat, top = TOP) => ({ pts: [[300 - flat / 2, top], [300 + flat / 2, top], [300 + w / 2, top + 90], [300 + w / 2, 700], [300 - w / 2, 700], [300 - w / 2, top + 90]] });
  const tilt = (w, drop, top = TOP) => ({ pts: [[300 - w / 2, top], [300 + w / 2, top + drop], [300 + w / 2, 700], [300 - w / 2, 700]] });

  const rock = (w, bottom) => ({ x: 300, y: (bottom - 220) / 2, w, h: bottom + 220 });   // a rock hanging from above

  // Every level is a small puzzle built around pieces that only work one way: a nest that holds a ball,
  // a slot that holds the T's stem, a notch that sits on a point, an L that only locks one way round.
  // Order matters too: a ball placed before its nest rolls away. Most other placements topple.
  const base = [
    { name: "Cosy nest", platform: [tilt(220, 16)], blocks: ["circle", "saddle"], tip: "The stone slopes, so a ball rolls off. Give it a nest first." },
    { name: "Teacup", platform: [dome(220, 16)], blocks: ["circle", "cup"], tip: "A ball can't sit on a round stone. A cup can." },
    { name: "X marks the nest", platform: [slab(200)], blocks: ["circle", "plus"], tip: "Turn the plus into an X: its top is a nest." },
    { name: "Ramps", platform: [slab(220)], blocks: ["wedge", "wedge", "rect"], tip: "Turn a block with the arrow buttons. Two ramps can make a box." },
    { name: "Peg in the hole", platform: [slab(200), rock(260, 360)], blocks: [{ k: "tee", turn: 4 }, "slot", "plank"], tip: "The rock is low. Turn the T over: its stem can drop out of sight." },
    { name: "Hand in glove", platform: [slab(220)], blocks: ["ell", "ell", "plank"], tip: "Turn one L right round and the two lock together." },
    { name: "Chocks", platform: [slab(260)], blocks: ["wedge", "wedge", "big"], tip: "Two ramps facing each other hold a big ball. One ramp needs turning round." },
    { name: "Cradle", platform: [slab(280)], blocks: ["plank", "circle", "circle", "saddle", "saddle"], tip: "Balls make wheels. Wheels need chocks." },
    { name: "Mushroom", platform: [slab(180), rock(260, 360)], blocks: ["square", "square", { k: "tee", turn: 4 }, "slot"], tip: "Not much room under the rock. Weigh each side of the cap the same." },
    { name: "Two cups", platform: [slab(240)], blocks: ["plank", "circle", "cup", "circle", "cup"], tip: "Balls make legs, if something keeps them still." },
    { name: "Juggler", platform: [slab(220)], blocks: ["circle", "plank", "plus", "circle", "plus"], tip: "Two X shapes, two nests, and a lid on top." },
    { name: "Grand finale", platform: [slab(220)], blocks: ["circle", "saddle", "plank", "circle", { k: "tee", turn: 4 }, "saddle", "slot"], tip: "Everything you've learned, all at once." },
  ];

  // one sample level for each twist; Jaime will decide later how twists come in
  const twists = [
    { id: "vanish", name: "Now you see it", twist: "Blocks with a dotted edge vanish soon after you place them.",
      platform: [{ x: 180, y: 630, w: 80, h: 140 }, { x: 420, y: 630, w: 80, h: 140 }],
      blocks: ["long", { k: "square", vanish: 2500 }, "square", "square"], tip: "The dotted block vanishes 2 seconds after it's placed." },
    { id: "gravity", name: "Flip side", twist: "The lilac block flips gravity a moment after you place it.",
      platform: [slab(240), rock(240, 260)],
      blocks: ["rect", "square", "grav"], tip: "Gravity flips once the lilac block is placed. Build a stack that holds both ways up." },
    { id: "gravity2", name: "Both ways up", twist: "Plan for the flip: the stack must hold either way up.",
      platform: [slab(240), rock(260, 254)],
      blocks: ["tall", "tall", "half", "grav"], tip: "A stack that reaches the rock can't go flying." },
    { id: "ice", name: "Slippery ice", twist: "Ice blocks barely grip anything.",
      platform: [slab(260)], blocks: [{ k: "rect", ice: true }, { k: "square", ice: true }, { k: "plank", ice: true }, "wedge"], tip: "Ice slides on any slope. Keep it flat." },
  ];
  const norm = l => Object.assign({ gravity: 1 }, l, { blocks: l.blocks.map(b => typeof b === "string" ? { k: b } : b) });
  return { base: base.map(norm), twists: twists.map(norm), WATER: 660, W: 600, H: 800 };
})();
