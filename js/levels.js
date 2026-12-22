// Wobble Rock levels. Everything about a level is data, so a world or chapter can add its own twist later.
// The world is 600 wide; the water's surface is at y = 660 (y grows downwards).
//   platform: a list of stone pieces, each a rect {x, y, w, h} (centre and size) or a convex poly {pts}
//   blocks:   the wooden pieces in the tray, by kind (see SHAPES in art.js), with optional twists:
//             heavy: true    dark basalt, three times as heavy
//             vanish: ms     the block disappears this long after it's placed
//             kind "grav"    the gravity block: flips gravity a moment after it's placed
//             turn: n        starts in the tray turned n eighths of the way round
//   gravity:  1 is normal, -1 starts the level falling upwards (a world setting, unused for now)
//   order:    one at a time: only this many blocks can be picked at first; each placed block unlocks the next,
//             and placed blocks stay put
//   wave:     (tried, not used) the stones are shoved by a passing wave every few seconds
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

  const ROCK = { k: "half", turn: 4 };   // a half circle that starts round side down, ready to rock
  const pillar = (x, w = 56, top = TOP) => ({ x, y: top + 70, w, h: 140 });   // a narrow stone

  // Third playtest: no two levels alike, awkward new pieces (Z, arch, crescent, hub, coconut cluster, totem),
  // and a steady climb to the finale. Every level's answer stands for good, not just for a moment. Pieces that must rock start round side down, so few turns are needed.
  const base = [
    { name: "Moonrise", platform: [slab(260)], blocks: ["half", "long", { k: "half", turn: 4 }, "rect", "square"], tip: "One half circle sits flat, the other rocks. A long plank across both calms them down." },
    { name: "Two rockers", platform: [slab(260)], blocks: ["small", "square", "long", "half", "square", "half"], tip: "Two rocking half circles, one long plank. Keep the weight even." },
    { name: "Coconut cradle", platform: [slab(220)], blocks: ["plank", "saddle", "moon", "circle", "circle"], tip: "Coconuts roll. Give each one something to sit in." },
    { name: "Starfish", platform: [slab(160)], blocks: ["hub", "long", "square", "square"], tip: "Tap a block to turn it. The star stands best on two arms." },
    { name: "Arch bridge", platform: [pillar(241), pillar(359)], blocks: ["arch", "plank", { k: "half", turn: 4 }, { k: "half", turn: 4 }, "square"], tip: "Bridge the gap first, then build on top." },
    { name: "Zig and zag", platform: [slab(160), rock(260, 400)], blocks: ["zee", "zee", "plank", "small", "small"], tip: "Not enough room to stack them. Some shapes fit together like puzzle pieces." },
    { name: "Totem pole", platform: [slab(260)], blocks: [{ k: "half", turn: 4 }, { k: "half", turn: 4 }, "plank", "totem", "cluster"], tip: "A tall totem on a rocking base. Keep it right in the middle." },
    { name: "Tower of moons", platform: [slab(220)], blocks: ["small", "plank", "half", "plank", "bighalf"], tip: "One rocker on top of another. Keep everything in the middle." },
    { name: "Mushroom", platform: [slab(180), rock(260, 360)], blocks: ["square", "square", { k: "tee", turn: 4 }, "slot"], tip: "Not much room under the rock. Weigh each side of the cap the same." },
    { name: "All together", platform: [slab(220)], blocks: ["circle", "saddle", "plank", "circle", { k: "tee", turn: 4 }, "saddle", "slot"], tip: "Everything you've learned, all at once." },
    // Chapter two (Jaime: more levels, very tall wobbly towers, more coconuts). Added after, so saved progress keeps its place.
    { name: "Twin palms", platform: [slab(260)], blocks: ["tall", "tall", "long", "saddle", "saddle", "circle", "circle"], tip: "Two tall trunks, a bridge across, and a coconut on each side." },
    { name: "Tall totems", platform: [slab(260)], blocks: [ROCK, ROCK, "plank", "totem", "rect", "totem", "cluster"], tip: "Two totems on a rocking base. Tall and wobbly!" },
    { name: "Coconut swing", platform: [slab(260)], blocks: [ROCK, ROCK, "long", "saddle", "saddle", "circle", "circle"], tip: "Coconuts on a rocking bridge. Keep both sides even." },
    { name: "Coconut bowl", platform: [pillar(241), pillar(359)], blocks: ["arch", "plank", "moon", "circle", "saddle", "circle"], tip: "One coconut in the crescent, one in the notch. Mind the gap below." },
    { name: "Double decker", platform: [slab(260)], blocks: [ROCK, ROCK, "long", ROCK, ROCK, "long", "cluster"], tip: "Rockers on rockers. Let each layer settle before the next." },
    { name: "Palm on a swing", platform: [slab(220)], blocks: [ROCK, ROCK, "plank", "tall", "saddle", "circle"], tip: "One tall trunk on a rocking base, with a coconut right at the top." },
    { name: "Star tower", platform: [slab(200)], blocks: ["hub", "plank", "hub", "plank", "cluster"], tip: "Two stars, each standing on two arms, and a bunch of coconuts on top." },
    { name: "Grand finale", platform: [slab(260)], blocks: [ROCK, ROCK, "long", "tall", "tall", "long", "saddle", "saddle", "circle", "circle"], tip: "The tallest tower yet: rockers, trunks, a bridge and two coconuts." },
  ];

  // Twists (Jaime: a couple of harder levels per twist, where the twist really changes the answer). Each was
  // checked: its recorded solution wins, and stacking the blocks in tray order in the middle does not.
  const HEAVY = k => ({ k, heavy: true });
  const twists = [
    // vanishing blocks as scaffolding: the dotted block props one end of the plank while you add the weight that
    // balances it, then it vanishes and the plank must hold on its own
    { id: "scaffold", name: "Scaffold", twist: "A dotted block is a prop: it holds things up for a while, then vanishes.",
      platform: [pillar(300, 40), pillar(432, 60, 610), rock(240, 446)],
      blocks: ["long", { k: "small", vanish: 8000 }, "cluster", "rect"],
      tip: "Prop the plank's end on the little stone, load it, then balance it before the prop vanishes (8 seconds)." },
    { id: "scaffold2", name: "Hold it up", twist: "Use the dotted prop while you build, then let it go.",
      platform: [pillar(300, 40), pillar(168, 60, 610), rock(240, 446)],
      blocks: ["long", { k: "small", vanish: 8000 }, "cup", "circle", "rect"],
      tip: "The prop lasts 8 seconds. The coconut and its cup need something just as heavy on the other side." },
    // one at a time: each block placed unlocks the next, and placed blocks stay put
    { id: "order", name: "One at a time", twist: "Blocks unlock one at a time, and stay where you put them.", order: 2,
      platform: [slab(260)], blocks: ["tall", "tall", "long", "saddle", "saddle", "circle", "circle"],
      tip: "Each block you place unlocks the next. No moving them after, so leave room for what's coming." },
    { id: "order2", name: "Leave room", twist: "The coconuts come first. Build around them.", order: 1,
      platform: [slab(260)], blocks: ["cluster", "tall", "tall", "long", "cup", "circle"],
      tip: "The coconuts come first, and the bridge comes later. Where should they go?" },
    { id: "order3", name: "Rockers first", twist: "A tall rocking tower, one block at a time.", order: 1,
      platform: [slab(260)], blocks: [ROCK, ROCK, "long", "tall", "tall", "long", "cup", "circle"],
      tip: "Rockers at the bottom, a coconut at the very top. Every block has to stand before the next." },
    // a seesaw on a skinny stone; dark basalt is three times as heavy as the rest
    { id: "seesaw", name: "Seesaw", twist: "A plank on a skinny stone tips easily. Dark basalt is three times as heavy.",
      platform: [pillar(300, 56), rock(360, 450)], blocks: ["long", "cup", HEAVY("square"), "circle"],
      tip: "The rock is too low to stack. Balance the coconut against the heavy dark stone." },
    { id: "seesaw2", name: "Heavy seesaw", twist: "One heavy basalt stone against three light ones.",
      platform: [pillar(300, 56), rock(360, 466)], blocks: ["long", "square", "square", HEAVY("square"), "square"],
      tip: "One layer only under the rock. The dark stone weighs as much as three of the others. Keep it level as you go." },
    { id: "gravity2", name: "Both ways up", twist: "The lilac block flips gravity: the stack must hold either way up.",
      platform: [slab(240), rock(260, 254)],
      blocks: ["tall", "tall", "half", "grav"], tip: "A stack that reaches the rock can't go flying." },
  ];
  const norm = l => Object.assign({ gravity: 1 }, l, { blocks: l.blocks.map(b => typeof b === "string" ? { k: b } : b) });
  return { base: base.map(norm), twists: twists.map(norm), WATER: 660, W: 600, H: 800 };
})();
