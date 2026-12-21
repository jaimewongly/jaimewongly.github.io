// Balance levels. Everything about a level is data, so a world or chapter can add its own twist later.
// The world is 600 wide; the water's surface is at y = 660 (y grows downwards).
//   platform: a list of stone pieces, each a rect {x, y, w, h} (centre and size) or a convex poly {pts}
//   blocks:   the wooden pieces in the tray, by kind (see SHAPES in art.js), with optional twists:
//             ice: true      slippery: very low friction
//             vanish: ms     the block disappears this long after it's placed
//   gravity:  1 is normal, -1 makes everything fall upwards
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

  const base = [
    { name: "First blocks", platform: [slab(280)], blocks: ["rect", "rect"], tip: "Drag a block from the tray onto the stone." },
    { name: "Little tower", platform: [slab(220)], blocks: ["square", "square", "square"], tip: "Stack them up. Nothing may fall in the water before the count ends." },
    { name: "Plank and pegs", platform: [slab(240)], blocks: ["square", "square", "plank"], tip: "Two pegs can hold up one long plank." },
    { name: "Round top", platform: [dome(220, 18)], blocks: ["rect", "plank"], tip: "Turn a block with the arrow buttons before you drop it." },
    { name: "Half moon", platform: [slab(240)], blocks: ["half", "rect", "square"], tip: "A half circle sits happily on its flat side." },
    { name: "Skinny stone", platform: [slab(90)], blocks: ["plank", "square", "square"], tip: "Keep the weight even on both sides." },
    { name: "Two stones", platform: [{ x: 180, y: 630, w: 80, h: 140 }, { x: 420, y: 630, w: 80, h: 140 }], blocks: ["long", "square", "square"], tip: "Bridge the gap, then weigh down each end." },
    { name: "Plus sign", platform: [slab(220)], blocks: ["plus", "rect"], tip: "The plus stands nicely on one of its arms." },
    { name: "Tall and thin", platform: [slab(180)], blocks: ["tall", "tall", "plank"], tip: "Two posts and a plank make a little table." },
    { name: "Wobbly dome", platform: [dome(150, 26)], blocks: ["plank", "square", "square"], tip: "Find the very top of the dome, and keep the weight in the middle." },
    { name: "Wheels", platform: [slab(230)], blocks: ["square", "square", "circle", "plank"], tip: "A wheel rolls away unless something holds it still." },
    { name: "Slanted", platform: [tilt(240, 30)], blocks: ["rect", "rect", "square"], tip: "Wood grips the stone well, even on a slope." },
    { name: "Steps", platform: [{ x: 230, y: 640, w: 120, h: 120 }, { x: 370, y: 610, w: 120, h: 180 }], blocks: ["plank", "square", "square", "rect"], tip: "Level things out before you build up." },
    { name: "Pointy rock", platform: [peak(200, 34)], blocks: ["plank", "square", "square"], tip: "Centre the plank on the point. One block at a time at the end will tip it." },
    { name: "Two half moons", platform: [slab(220)], blocks: ["half", "half", "plank", "square"], tip: "Flat sides down make the steadiest feet." },
    { name: "Far apart", platform: [{ x: 160, y: 640, w: 64, h: 120 }, { x: 440, y: 640, w: 64, h: 120 }], blocks: ["long", "tall", "tall", "square"], tip: "Posts first, then the long plank across." },
    { name: "A bit of everything", platform: [slab(220)], blocks: ["plank", "square", "square", "circle", "half", "plus"], tip: "Big flat pieces low, round pieces where they can't roll." },
    { name: "The needle", platform: [slab(54)], blocks: ["plank", "square", "square", "small", "small"], tip: "Tiny moves. Build straight up the middle." },
  ];

  // one sample level for each twist; Jaime will decide later how twists come in
  const twists = [
    { id: "vanish", name: "Now you see it", twist: "Blocks with a dotted edge vanish a little while after you place them.",
      platform: [{ x: 180, y: 630, w: 80, h: 140 }, { x: 420, y: 630, w: 80, h: 140 }],
      blocks: ["long", { k: "square", vanish: 6000 }, "square", "square"], tip: "The dotted block vanishes 6 seconds after it's placed. Use it as a helper." },
    { id: "upside", name: "Upside down", twist: "Everything falls upwards. Build down from the rock above.", gravity: -1,
      platform: [{ x: 300, y: 90, w: 240, h: 260 }],
      blocks: ["rect", "square", "plank"], tip: "Blocks fall up! Drop them below the rock and they'll float up to it.", lose: "sky" },
    { id: "ice", name: "Slippery ice", twist: "Ice blocks barely grip anything.",
      platform: [slab(260)], blocks: [{ k: "rect", ice: true }, { k: "square", ice: true }, { k: "plank", ice: true }, "rect"], tip: "Ice slides on a slope. Keep it flat." },
  ];
  const norm = l => Object.assign({ gravity: 1 }, l, { blocks: l.blocks.map(b => typeof b === "string" ? { k: b } : b) });
  return { base: base.map(norm), twists: twists.map(norm), WATER: 660, W: 600, H: 800 };
})();
