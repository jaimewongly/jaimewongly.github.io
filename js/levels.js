// Wobble Rock levels. Everything about a level is data, so a world or chapter can add its own twist later.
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

  // Tall, tense towers (Jaime's second playtest): half circles rock on their round side, so a tower wobbles
  // and settles slowly, and an off-centre block can tip it. No long warm-up: it starts at a fair challenge and
  // climbs. Nests that hold a ball appear in one level only (the finale); the T-in-a-slot fit in one more.
  const base = [
    { name: "Moonrise", platform: [slab(260)], blocks: ["half", "long", { k: "half", turn: 4 }, "rect", "square"], tip: "One half circle sits flat, the other rocks. A long plank across both calms them down." },
    { name: "Little bridge", platform: [slab(240)], blocks: ["small", "long", { k: "half", turn: 4 }, "square", { k: "half", turn: 4 }], tip: "Turn both half circles round side up, then lay a bridge across the hills." },
    { name: "Two rockers", platform: [slab(260)], blocks: ["small", "square", "long", "half", "square", "half"], tip: "Two rocking half circles, one long plank. Keep the weight even." },
    { name: "Twin peaks", platform: [slab(260)], blocks: ["small", "plank", "half", "plank", "half", "half"], tip: "Build a rocker on top of two hills. Hold your breath." },
    { name: "Rock on", platform: [slab(260)], blocks: ["small", "plank", "half", "long", "half", "half"], tip: "A rocker on top of rockers. Place gently, then let it settle." },
    { name: "Tower of moons", platform: [slab(220)], blocks: ["small", "plank", "half", "plank", "bighalf"], tip: "One rocker on top of another. Keep everything in the middle." },
    { name: "Mushroom", platform: [slab(180), rock(260, 360)], blocks: ["square", "square", { k: "tee", turn: 4 }, "slot"], tip: "Not much room under the rock. Weigh each side of the cap the same." },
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
