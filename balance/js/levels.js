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
  // Chapter three: tricky stones (Baba finished everything and found it easy: "more complicated shapes"). Each level
  // has its own awkward stone: lumpy, lopsided, an off-centre T, interlocking L's, wedges, a slab thick at one end.
  // Added at the very end with new ids ("c0" to "c7"), so saved ticks stay put and these show up as new.
  const tricky = [
    { name: "Flat side down", platform: [slab(140)], blocks: [{ k: "boulder", turn: 3 }, { k: "pebble", turn: 6 }, { k: "bean", turn: 2 }, "circle"],
      tip: "Every stone starts the wrong way round. Find each one's flat side, and put the coconut in the bean's dip." },
    { name: "Lock the L's", platform: [slab(160), rock(260, 400)], blocks: ["crook", "crook", "small", "plank"],
      tip: "Two L's stacked won't fit under the rock. Turn one round so they lock together." },
    { name: "Wedge cradle", platform: [slab(220)], blocks: ["boulder", "boulder", "long", "chock", "chock", "circle"],
      tip: "No cradle for the coconut this time. Two wedges side by side, the same way round, can make one." },
    { name: "Off-centre post", platform: [pillar(300, 70)], blocks: ["tbar", "long", "bean", "circle", "pebble"],
      tip: "The T's stem is off to one side, so it can't stand on it. Find where it balances, then even out the plank." },
    { name: "Moon seesaw", platform: [pillar(300, 60)], blocks: [{ k: "boulder", turn: 2 }, "plank", "sickle", "circle", "pebble"],
      tip: "A lopsided moon and its coconut on one end, a pebble on the other." },
    { name: "Long slab", platform: [pillar(130, 50), pillar(470, 50)], blocks: ["beam", "boulder", "boulder", "taper", "sickle", "circle", "bean", "circle"],
      tip: "Only the longest slab reaches across. Then two coconuts, each in its own cradle." },
    { name: "Heavy end", platform: [pillar(300, 40), rock(360, 440)], blocks: ["taper", "bean", "pebble", { k: "pebble", heavy: true }],
      tip: "The slab is thicker at one end, so its middle isn't its balance point. Dark basalt is three times as heavy." },
    { name: "Rubble tower", order: 2, platform: [slab(220)], blocks: ["boulder", "boulder", "long", "pebble", "pebble", "tbar", "bean", "circle", "sickle", "circle"],
      tip: "The last one: every tricky stone, two to pick from at a time, and each stays where you put it." },
  ];
  const norm = l => Object.assign({ gravity: 1 }, l, { blocks: l.blocks.map(b => typeof b === "string" ? { k: b } : b) });
  // One sequence (Jaime: twists merged into the main levels, each where its difficulty fits). Every level has a
  // lasting id, so saved ticks stay with their level whatever its place: the first eighteen keep "b0" to "b17",
  // the twist levels "t-…". `intro`: a small card the first time a twist turns up.
  const ids = {};
  base.forEach((l, i) => { ids["b" + i] = Object.assign({ id: "b" + i }, l); });
  twists.forEach(l => { ids["t-" + l.id] = Object.assign({}, l, { id: "t-" + l.id }); });
  tricky.forEach((l, i) => { ids["c" + i] = Object.assign({ id: "c" + i, grip: true }, l); });   // grip: see game.js (lopsided stones come to rest)
  const intro = (id, title, text) => { ids[id].intro = { title, text }; };
  // one at a time in two main levels too: Twin palms introduces it, and the Grand finale ends with it
  Object.assign(ids.b10, { order: 2, tip: "Blocks unlock one at a time and stay where you put them. Two trunks, a bridge, a coconut each side." });
  Object.assign(ids.b17, { order: 1, tip: "The tallest tower yet, one block at a time. Every block stays where you put it." });
  intro("t-scaffold", "New: a disappearing prop!", "A dotted block holds things up for a while, then vanishes. Use it as a prop while you build, and balance everything before it goes.");
  intro("t-seesaw", "New: seesaw and basalt!", "A plank on a skinny stone tips at the slightest push. The dark basalt stone is three times as heavy as the others.");
  intro("t-gravity2", "New: gravity flip!", "The lilac block flips gravity a moment after you place it. Your stack has to hold either way up.");
  intro("c1", "New: tricky stones!", "These stones are lumpy, lopsided or heavier at one end, and some only fit one way round. Look before you stack.");
  intro("b10", "New: one at a time!", "Only the first blocks can be picked. Each one you place unlocks the next, and placed blocks stay put, so leave room for what's coming.");
  const seq = ["b0", "b1", "b2", "b3", "b4", "t-scaffold", "b5", "b6", "t-seesaw", "b7", "t-gravity2", "b8", "b9",
    "b10", "b11", "t-order2", "b12", "b13", "t-scaffold2", "b14", "t-seesaw2", "b15", "t-order3", "b16", "b17",
    "c1", "c5", "c2", "c4", "c0", "c3", "c6", "c7"];   // chapter three, tricky stones, roughly easiest first
  return { base: seq.map(id => norm(ids[id])), twists: [], WATER: 660, W: 600, H: 800 };
})();
