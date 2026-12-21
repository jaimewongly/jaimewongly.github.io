// Balance levels. Everything about a level is data, so a world or chapter can add its own twist later.
// The world is 600 wide; the water's surface is at y = 660 (y grows downwards).
//   platform: a list of stone pieces, each a rect {x, y, w, h} (centre and size) or a convex poly {pts}
//   blocks:   the wooden pieces in the tray, by kind (see SHAPES in art.js), with optional twists:
//             ice: true      slippery: very low friction
//             vanish: ms     the block disappears this long after it's placed
//             kind "grav"    the gravity block: flips gravity a moment after it's placed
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

  // The ramp comes from shapes that fight each other (round pieces that roll, top-heavy pieces,
  // pieces that only balance one way), not from the width of the stone. Every level has one awkward piece.
  const base = [
    { name: "Half moon", platform: [slab(260)], blocks: ["rect", "half"], tip: "Drag a block from the tray onto the stone. The half circle rocks on its round side." },
    { name: "Rolling start", platform: [slab(260)], blocks: ["square", "square", "circle"], tip: "A ball rolls away unless something holds it still." },
    { name: "Plus sign", platform: [slab(240)], blocks: ["plus", "plank"], tip: "The plus stands on one of its arms." },
    { name: "Ramps", platform: [slab(240)], blocks: ["wedge", "wedge", "rect"], tip: "Turn a block with the arrow buttons. Two ramps can make a box." },
    { name: "Plus and ball", platform: [slab(240)], blocks: ["plus", "circle", "square"], tip: "Turn the plus into an X: its top makes a cosy nest for the ball." },
    { name: "Hand in glove", platform: [slab(240)], blocks: ["ell", "ell", "plank"], tip: "Turn one L right round and the two fit together." },
    { name: "Top heavy", platform: [slab(220)], blocks: ["trap", "trap", "square"], tip: "Wide side down is steady. Wide side up wants to tip." },
    { name: "Lopsided", platform: [slab(240)], blocks: ["lop", "lop", "rect"], tip: "Lopsided blocks are heavier at their tall end." },
    { name: "Two wheels", platform: [slab(260)], blocks: ["circle", "circle", "plank", "ell"], tip: "A plank across two balls makes a wobbly cart." },
    { name: "Tip to tip", platform: [slab(260)], blocks: ["tri", "tri", "plank", "circle"], tip: "Two points can hold one plank." },
    { name: "Chocks", platform: [slab(260)], blocks: ["wedge", "wedge", "big"], tip: "Two ramps facing each other hold a big ball. One ramp needs a different turn." },
    { name: "Juggler", platform: [slab(220)], blocks: ["plus", "plus", "circle", "circle", "plank"], tip: "Two X shapes, two nests, and a lid on top." },
    { name: "A bit of everything", platform: [slab(220)], blocks: ["plank", "square", "square", "circle", "half", "plus"], tip: "Big flat pieces low, round pieces where they can't roll." },
    { name: "Mushroom", platform: [slab(200)], blocks: ["tee", "square", "square"], tip: "The T stands on its stem. Weigh each side of its cap the same." },
    { name: "On the point", platform: [slab(240)], blocks: ["tri", "plank", "small", "small"], tip: "Centre the plank on the point, then keep the weight in the middle." },
    { name: "Hammer", platform: [slab(220)], blocks: ["tee", "plank", "lop", "small"], tip: "Turn the T over for a steady base." },
    { name: "Ball pit", platform: [slab(240)], blocks: ["plus", "circle", "plank", "circle"], tip: "A ball in the X's nest can hold up a plank, just about." },
    { name: "Grand finale", platform: [slab(200)], blocks: ["plus", "plus", "circle", "plank", "trap", "tri"], tip: "Everything you've learned, all at once." },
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
