/* Trench Lights: the deep-sea friends you can find (47 of them). Each is a museum-format drawing, in the same hand as the
 * aquarium's specimens (arcade/js/museum-fish.js): one warm-brown outline (#7a4e32), flat fills, ribbed fins with
 * scalloped edges, tidy scale rows, strong flat markings, the cast's own eye and pink cheeks. No gradients, gloss or
 * blur: a glow is flat translucent rings. Nose to the left. Never pure white (cream #fffdf8).
 *
 * Unlike the Two by Two tiles, a creature is NOT squeezed into one box (Jaime, 2026-12-29): each keeps its natural
 * shape in its own box [w, h] (long ones long, tall ones tall, round ones round) and has a size class, so the museum
 * shows them at pleasing sizes next to each other. Inside the game's special bubble it is fitted to the bubble as a
 * miniature (a creature may give a shorter `mini` drawing for that, like the oarfish).
 *
 * The game (collect.js) and the museum's aquarium both load this file and the three group files after it
 * (creatures-1.js, creatures-2.js, creatures-3.js), which add their drawings with MUSEUM_DEEP.add({...}).
 * The full playbook: docs/playbooks/sea-creatures.md.
 *
 * window.MUSEUM_DEEP = {
 *   list         all 47 entries, in book order: { id, name, fact, tier, zone, size, group }
 *   ready()      the entries that have a drawing (only these are shown or can turn up in the game)
 *   get(id)      one entry
 *   has(id)      true once it has a drawing
 *   box(id)      its natural box [w, h]
 *   draw(id, o)  one <svg>. o: { w, h (fit inside, keeping its shape), mini (the bubble version), cls, attrs, flip,
 *                ghost (a soft one-colour silhouette: o.ghost = its colour) }
 *   inner(id, o) the bare drawing (for placing inside another svg); o.mini
 *   add(map)     register drawings: { id: { box: [w, h], art() -> svg string, mini?: { box, art } } }
 *   kit          the shared drawing helpers (see the playbook)
 *   TIERS, ZONES, SIZES
 * }
 * Found ones are saved by the game in trench-lights.found: { v: 1, found: [ids], at: { id: "YYYY-MM-DD" } }. */
(function () {
  "use strict";
  const INK = "#7a4e32", CH = "#ffb0c0", CREAM = "#fffdf8", SW = 3;
  let uid = 0;
  const n = (v) => +(+v).toFixed(1);

  // ======================= the kit (the same helpers as museum-fish.js, plus a few for the deep) =======================
  const P = (d, fill, w = SW) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const D = (d, fill, op) => `<path d="${d}" fill="${fill}"${op != null ? ` opacity="${op}"` : ""}/>`;
  const Ln = (d, col = INK, w = 1.6, op) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op != null ? ` opacity="${op}"` : ""}/>`;
  const C = (x, y, r, fill, op) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${op != null ? ` opacity="${op}"` : ""}/>`;
  const Co = (x, y, r, fill, w = 2.2) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
  // the cast's eye: a tall dark oval with one small light
  const eye = (x, y, k = 1, ring) => `${ring ? `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(4.1 * k)}" ry="${n(5.3 * k)}" fill="${ring === true ? CREAM : ring}"/>` : ""}<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(2.5 * k)}" ry="${n(3.7 * k)}" fill="${INK}"/>${C(x + .9 * k, y - 1.5 * k, .9 * k, CREAM)}`;
  const cheek = (x, y, rx = 3.8) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(rx * .6)}" fill="${CH}"/>`;
  const smile = (x, y, w = 5) => Ln(`M${n(x - w / 2)},${n(y)} Q${n(x)},${n(y + w * .62)} ${n(x + w / 2)},${n(y)}`, INK, 2);
  const clip = (d, inner) => { const id = "dkc" + (++uid); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  const spark = (x, y, r, fill = CREAM) => { const k = r * .26; return D(`M${x},${y - r} Q${x + k},${y - k} ${x + r},${y} Q${x + k},${y + k} ${x},${y + r} Q${x - k},${y + k} ${x - r},${y} Q${x - k},${y - k} ${x},${y - r}Z`, fill); };
  // tidy rows of scales (little arcs, every other row shifted), to be clipped inside a body
  const scales = (x0, x1, y0, y1, col, r = 3.6) => {
    let d = "", row = 0;
    for (let y = y0; y <= y1; y += r * 1.45, row++) for (let x = x0 + (row % 2 ? r : 0); x <= x1; x += r * 2) d += `M${n(x - r)},${n(y)} a${r},${r} 0 0 0 ${r * 2},0 `;
    return Ln(d, col, 1.4);
  };
  // a body: filled, something clipped inside it, then its outline again on top
  const body = (d, fill, inside = "") => `${P(d, fill)}${inside ? clip(d, inside) : ""}<path d="${d}" fill="none" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  // a ribbed fin from the base b1..b2 out to the tips, the edge dipping between each pair of ribs.
  // o.tail: it is the tail (the aquarium wags it). o.band: a second colour near the body. o.edge: a dark rim. o.k: stretch.
  function fan(b1, b2, tips, fill, rib, o = {}) {
    const bx = (b1[0] + b2[0]) / 2, by = (b1[1] + b2[1]) / 2, k = o.k || 1, dip = o.dip == null ? .15 : o.dip;
    const T = tips.map((t) => [bx + (t[0] - bx) * k, by + (t[1] - by) * k]);
    const edge = (s) => {
      const pt = (t) => [n(bx + (t[0] - bx) * s), n(by + (t[1] - by) * s)];
      let d = `L${pt(T[0])}`;
      for (let i = 1; i < T.length; i++) { const a = pt(T[i - 1]), b = pt(T[i]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += ` Q${n(m[0] + (bx - m[0]) * dip)},${n(m[1] + (by - m[1]) * dip)} ${b}`; }
      return d;
    };
    const full = `M${b1} ${edge(1)} L${b2}Z`;
    let ribs = "";
    T.forEach((t, i) => { const u = T.length > 1 ? i / (T.length - 1) : .5, sx = b1[0] + (b2[0] - b1[0]) * u, sy = b1[1] + (b2[1] - b1[1]) * u; ribs += `M${n(sx)},${n(sy)} L${n(sx + (t[0] - sx) * .84)},${n(sy + (t[1] - sy) * .84)} `; });
    const out = `${P(full, fill)}${o.band ? D(`M${b1} ${edge(.58)} L${b2}Z`, o.band) : ""}${o.edge ? Ln(`M${edge(.86).slice(1)}`, o.edge, 2.6) : ""}${Ln(ribs, rib, 1.5)}<path d="${full}" fill="none" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>`;
    return o.tail ? `<g class="mf-tail" style="transform-origin:${n(bx)}px ${n(by)}px">${out}</g>` : out;
  }
  // the side fin: a soft leaf with two ribs, its root at x,y (o.rot turns it)
  const pec = (x, y, fill, rib, k = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${n(k)})">${P("M0,0 C9,-6 17,1 14,9 C10,15 1,12 0,0Z", fill, n(2.6 / k))}${Ln("M3,2.5 L11,8 M2,5.5 L8,10.5", rib, n(1.4 / k))}</g>`;
  const gill = (x, y0, y1, col) => Ln(`M${x},${y0} C${x + 5},${n(y0 + (y1 - y0) * .3)} ${x + 5},${n(y0 + (y1 - y0) * .7)} ${x - 1},${y1}`, col, 1.8);
  // ---- new for the deep ----
  // a photophore (a little light): a bright dot in flat translucent rings. class dk-lit: the aquarium twinkles these.
  const glow = (x, y, r, col = "#bdfaff", core = "#f6ffff") => `<g class="dk-lit">${C(x, y, r * 2.3, col, .26)}${C(x, y, r * 1.55, col, .5)}</g>${C(x, y, r, core)}`;
  // a soft flat halo behind a whole creature (rings, no blur)
  const halo = (x, y, r, col, rings = 2, op = .1) => { let s = ""; for (let i = rings; i >= 1; i--) s += C(x, y, r * (1 + i * .4), col, n(op * (1.2 - i * .25) * 100) / 100); return `<g class="dk-halo">${s}</g>`; };
  // a thick outlined limb along a path (an arm, a tentacle, a filament): the outline, the colour, an optional light core
  const limb = (d, col, w, hi) => Ln(d, INK, w + 3.2) + Ln(d, col, w) + (hi ? Ln(d, hi, Math.max(1, w * .3)) : "");
  // suckers or cirri: little dots along a path given as points
  const dots = (pts, r, fill) => pts.map(([x, y]) => C(x, y, r, fill)).join("");
  // teeth: neat cream triangles along a line from a to b, pointing (dir) up (-1) or down (1)
  const teeth = (a, b, nT, len, dir, fill = CREAM) => { let s = ""; for (let i = 0; i < nT; i++) { const u0 = (i + .1) / nT, u1 = (i + .9) / nT, um = (i + .5) / nT;
    const p = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], q0 = p(u0), q1 = p(u1), qm = p(um);
    s += `<path d="M${n(q0[0])},${n(q0[1])} L${n(qm[0])},${n(qm[1] + dir * len)} L${n(q1[0])},${n(q1[1])}Z" fill="${fill}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`; } return s; };
  // a smooth closed (or open) path through points (Catmull-Rom)
  function smooth(pts, closed = true) {
    const m = pts.length, at = (i) => pts[closed ? (i + m) % m : Math.max(0, Math.min(m - 1, i))];
    let d = `M${n(pts[0][0])},${n(pts[0][1])}`;
    for (let i = 0; i < (closed ? m : m - 1); i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      d += ` C${n(p1[0] + (p2[0] - p0[0]) / 6)},${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)},${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])},${n(p2[1])}`; }
    return d + (closed ? "Z" : "");
  }
  // a lobed fin (coelacanth-style): a fleshy stalk, then a ribbed fan. At x,y, turned ang degrees, stalk len, root w.
  function lobe(x, y, ang, len, w, flesh, fin, rib, o = {}) {
    const fl = o.fan || len * .9, sp = o.spread || w * .9;
    const stalk = `M0,${-w / 2} C${len * .5},${-w / 2} ${len * .85},${-w * .4} ${len},${-w * .3} L${len},${w * .3} C${len * .85},${w * .4} ${len * .5},${w / 2} 0,${w / 2}Z`;
    const f = fan([len - 1, -w * .3], [len - 1, w * .3], [[len + fl * .7, -sp], [len + fl, -sp * .35], [len + fl, sp * .35], [len + fl * .7, sp]], fin, rib, { dip: -.1 });
    return `<g transform="translate(${x} ${y}) rotate(${ang})">${f}${P(stalk, flesh, 2.6)}${o.inside ? clip(stalk, o.inside) : ""}</g>`;
  }
  // a pale band of colour to clip inside a body (a belly, a back), as a closed path
  const band = (d, fill) => D(d, fill);

  // ======================= the 47 (data for all; the drawings for group 0 below, groups 1-3 in their own files) =======================
  // tier: common, uncommon, rare (the game's odds: common 6, uncommon 3, rare 1). zone: where it really lives, which is
  // where it lives in the aquarium: twilight (200-1000 m), midnight (1000-4000 m), trench (the deep floor and its vents).
  // size: small, medium, large, long (how big it shows in the aquarium, not to scale).
  const LIST = [
    // ---- group 0: the kit's own ----
    { id: "anglerfish", group: 0, tier: "uncommon", zone: "midnight", size: "medium", name: "Anglerfish", fact: "Fishes with a glowing lantern on the end of its nose. Supper swims right up to see what the light is." },
    { id: "coelacanth", group: 0, tier: "rare", zone: "twilight", size: "large", name: "Coelacanth", fact: "Thought to have vanished with the dinosaurs, until one turned up in a fishing net in 1938. It was just keeping quiet." },
    { id: "oarfish", group: 0, tier: "rare", zone: "twilight", size: "long", name: "Oarfish", fact: "The longest bony fish in the sea, up to eight metres. It likes to hang straight up and down, like a silver ribbon." },
    { id: "barreleye", group: 0, tier: "uncommon", zone: "twilight", size: "small", name: "Barreleye", fact: "Has a see-through head, and its green eyes look up through it like a skylight. The two dots on its face are its nose." },
    { id: "dumbo", group: 0, tier: "common", zone: "trench", size: "medium", name: "Dumbo Octopus", fact: "Flaps the two fins on its head like ears to get about. It lives deeper than any other octopus." },
    { id: "vampiresquid", group: 0, tier: "uncommon", zone: "midnight", size: "medium", name: "Vampire Squid", fact: "Not a vampire at all. It sips the snow of little bits that drifts down from above, and pulls its cloak up over its head when shy." },
    { id: "lanternfish", group: 0, tier: "common", zone: "twilight", size: "small", name: "Lanternfish", fact: "Wears rows of tiny lights along its tummy. Every night, millions swim up to the surface for supper." },
    { id: "combjelly", group: 0, tier: "common", zone: "twilight", size: "small", name: "Comb Jelly", fact: "Not a true jellyfish. It rows itself along with rows of tiny combs that ripple rainbow colours." },
    // ---- group 1: sharks and big fish ----
    { id: "frilledshark", group: 1, tier: "rare", zone: "midnight", size: "long", name: "Frilled Shark", fact: "Wears six frilly collars of gills and looks much as its family did eighty million years ago." },
    { id: "goblinshark", group: 1, tier: "rare", zone: "midnight", size: "large", name: "Goblin Shark", fact: "Pink, with a long flat nose like a spade. Its jaws can pop forward to catch a snack, then tuck back in." },
    { id: "megamouth", group: 1, tier: "rare", zone: "twilight", size: "large", name: "Megamouth Shark", fact: "A big gentle shark with a big round mouth, which it opens wide to scoop up tiny shrimp. Nobody saw one until 1976." },
    { id: "lanternshark", group: 1, tier: "common", zone: "twilight", size: "small", name: "Velvet Belly Lanternshark", fact: "A shark smaller than your arm with a glowing tummy, so fish below can't see it against the light." },
    { id: "sixgill", group: 1, tier: "uncommon", zone: "midnight", size: "large", name: "Sixgill Shark", fact: "Most sharks have five gill slits. This one has six, and bright green eyes for seeing in the dark." },
    { id: "ratfish", group: 1, tier: "common", zone: "trench", size: "medium", name: "Spotted Ratfish", fact: "A cousin of the sharks with big green eyes, buck teeth and a long thin tail. It glides with its fins like wings." },
    { id: "sunfish", group: 1, tier: "rare", zone: "twilight", size: "large", name: "Ocean Sunfish", fact: "The heaviest bony fish there is, and mostly head. It dives deep, then floats at the top to warm up in the sun." },
    { id: "opah", group: 1, tier: "uncommon", zone: "twilight", size: "large", name: "Opah", fact: "Round and red with white spots, and the only fish that keeps its whole body warm, like we do." },
    { id: "wolfeel", group: 1, tier: "uncommon", zone: "twilight", size: "long", name: "Wolf Eel", fact: "Not an eel at all, but a fish with a big friendly face. Pairs share one rocky den for life." },
    { id: "lumpsucker", group: 1, tier: "common", zone: "twilight", size: "small", name: "Spiny Lumpsucker", fact: "A little round ball of a fish, no bigger than a grape, with a sucker on its tummy to hold on to rocks." },
    { id: "batfish", group: 1, tier: "uncommon", zone: "trench", size: "small", name: "Pancake Batfish", fact: "Flat as a pancake, it walks across the sea floor on its fins instead of swimming." },
    { id: "tripodfish", group: 1, tier: "uncommon", zone: "trench", size: "medium", name: "Tripod Fish", fact: "Stands on three long fin stilts on the soft sea floor, facing the current, and waits for supper to drift by." },
    { id: "grenadier", group: 1, tier: "common", zone: "trench", size: "medium", name: "Grenadier", fact: "Also called a rattail, for its long thin tail. One of the most common fish of the deep sea floor." },
    // ---- group 2: glowing and strange small fish ----
    { id: "hatchetfish", group: 2, tier: "common", zone: "twilight", size: "small", name: "Hatchetfish", fact: "Thin as a coin and shaped like a little axe. Lights on its tummy hide its shadow from fish below." },
    { id: "viperfish", group: 2, tier: "uncommon", zone: "midnight", size: "medium", name: "Viperfish", fact: "Its teeth are so long they don't fit inside its mouth, so it simply leaves them out." },
    { id: "dragonfish", group: 2, tier: "uncommon", zone: "midnight", size: "long", name: "Black Dragonfish", fact: "A long dark fish with a glowing whisker on its chin. It wiggles the light to say come and see." },
    { id: "loosejaw", group: 2, tier: "rare", zone: "midnight", size: "medium", name: "Stoplight Loosejaw", fact: "Shines a red light that most deep fish can't see, like a secret torch only it can use." },
    { id: "fangtooth", group: 2, tier: "common", zone: "midnight", size: "small", name: "Fangtooth", fact: "Has the biggest teeth for its size of any fish in the sea, and it is only about as long as your hand." },
    { id: "gulper", group: 2, tier: "uncommon", zone: "midnight", size: "long", name: "Gulper Eel", fact: "Mostly mouth, which opens like a pelican's pouch. Its long tail has a little pink light on the very end." },
    { id: "footballfish", group: 2, tier: "rare", zone: "midnight", size: "medium", name: "Footballfish", fact: "A round anglerfish with a bumpy coat, and a lure that glows like a little light bulb." },
    { id: "blobfish", group: 2, tier: "uncommon", zone: "trench", size: "medium", name: "Blobfish", fact: "Down where it lives it looks like a normal fish. Only when it comes up does it go all soft and droopy." },
    { id: "snailfish", group: 2, tier: "rare", zone: "trench", size: "medium", name: "Mariana Snailfish", fact: "Lives deeper than almost any other fish, eight thousand metres down, and is pink, soft and wiggly." },
    { id: "bristlemouth", group: 2, tier: "common", zone: "twilight", size: "small", name: "Bristlemouth", fact: "Probably the most common animal with a backbone on Earth. There are more of them than birds." },
    { id: "spookfish", group: 2, tier: "rare", zone: "twilight", size: "small", name: "Brownsnout Spookfish", fact: "Uses little mirrors in its eyes to see up and down at once. No other animal with a backbone does that." },
    { id: "telescopefish", group: 2, tier: "uncommon", zone: "twilight", size: "small", name: "Telescope Fish", fact: "Its big tube eyes point forward like a pair of binoculars, for spotting snacks far away in the dark." },
    { id: "cuskeel", group: 2, tier: "common", zone: "trench", size: "medium", name: "Cusk Eel", fact: "Holds the record for the deepest fish ever caught, from more than eight thousand metres down." },
    // ---- group 3: soft and shelled ----
    { id: "glassoctopus", group: 3, tier: "rare", zone: "twilight", size: "medium", name: "Glass Octopus", fact: "Almost completely see-through. You can spot its eyes and its tummy, and not much else." },
    { id: "fireflysquid", group: 3, tier: "common", zone: "twilight", size: "small", name: "Firefly Squid", fact: "Covered in tiny blue lights. In spring, so many come to one bay in Japan that the whole sea glows." },
    { id: "cockatoosquid", group: 3, tier: "uncommon", zone: "twilight", size: "small", name: "Cockatoo Squid", fact: "A round see-through squid that puffs up with water like a balloon, with a little tuft of arms on top." },
    { id: "pigletsquid", group: 3, tier: "uncommon", zone: "midnight", size: "small", name: "Piglet Squid", fact: "Round and pink with a tuft of arms like a hairdo, and a friendly face that looks like a little piglet." },
    { id: "bigfinsquid", group: 3, tier: "rare", zone: "midnight", size: "long", name: "Bigfin Squid", fact: "Has big ear-like fins and very long, thin elbowed arms that trail far behind it. Few people have ever seen one." },
    { id: "atolla", group: 3, tier: "common", zone: "midnight", size: "medium", name: "Atolla Jellyfish", fact: "A deep red jelly with a crown of points. When something bumps it, it flashes a ring of blue lights." },
    { id: "crownjelly", group: 3, tier: "common", zone: "midnight", size: "medium", name: "Crown Jellyfish", fact: "A tall red jelly with a deep groove round its bell, so it wears its own little crown." },
    { id: "siphonophore", group: 3, tier: "rare", zone: "midnight", size: "long", name: "Siphonophore", fact: "Looks like one long creature, but it is really a whole team of tiny ones, each with its own job." },
    { id: "seaangel", group: 3, tier: "common", zone: "twilight", size: "small", name: "Sea Angel", fact: "A see-through sea snail with no shell, flapping two little wings. You can see its orange tummy right through it." },
    { id: "seapig", group: 3, tier: "common", zone: "trench", size: "small", name: "Sea Pig", fact: "A pink sea cucumber that walks on little legs. Herds of them trundle across the sea floor together." },
    { id: "nautilus", group: 3, tier: "rare", zone: "twilight", size: "medium", name: "Chambered Nautilus", fact: "Lives in a stripy shell with secret rooms inside, and fills them with gas to float up and down." },
    { id: "yeticrab", group: 3, tier: "uncommon", zone: "trench", size: "small", name: "Yeti Crab", fact: "Has fuzzy arms like a yeti, and grows its own snacks in the fuzz by waving them over warm vents." },
    { id: "tubeworm", group: 3, tier: "uncommon", zone: "trench", size: "medium", name: "Giant Tube Worm", fact: "Lives in a tall white tube by a warm vent and has no mouth at all. Tiny helpers inside make its food." },
  ];
  const TIERS = { common: { w: 6, name: "Common" }, uncommon: { w: 3, name: "Uncommon" }, rare: { w: 1, name: "Rare" } };
  const ZONES = [{ id: "twilight", name: "The Twilight Zone" }, { id: "midnight", name: "The Midnight Zone" }, { id: "trench", name: "The Trench" }];
  // how wide each size class shows in the aquarium (scene units; the creature's own box keeps its height)
  const SIZES = { small: 64, medium: 92, large: 132, long: 210 };

  // ======================= group 0's drawings =======================
  const ART = {};

  // ---- the three fish that also swim in the game itself (art.js angler, coelacanth, oarfish, the Two by Two sea-friend
  //      look: a front-ish face with two dot eyes). These are SVG copies of those drawings, so the museum and the book
  //      show the very same fish; if art.js redraws one, redraw it here too. Drawn facing right in fish units, then
  //      turned to face left like every creature here. ----
  const FW = 2.5, GL = "#fffaf2";
  const E = (x, y, rx, ry, fill, extra = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${extra}/>`;
  const inside = (d, fill, inner, w = FW) => `${D(d, fill)}${clip(d, inner)}<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const ell = (x, y, rx, ry) => `M${n(x - rx)},${n(y)} A${n(rx)},${n(ry)} 0 1 0 ${n(x + rx)},${n(y)} A${n(rx)},${n(ry)} 0 1 0 ${n(x - rx)},${n(y)}Z`;
  const rays = (root, tips, col) => tips.length ? Ln(tips.map(([x, y]) => `M${root[0]},${root[1]} L${x},${y}`).join(" "), col, 1.5) : "";
  const rayFin = (d, fill, ray, root, tips) => inside(d, fill, rays(root, tips, ray));
  // the house face from the side, as art.js houseFace: two dot eyes with a glint, pink cheeks, a smile or none
  function face(cx, y, gap, k, smile) {
    const r = 3.6 * k; let s = "";
    [cx - gap, cx + gap].forEach((ex) => { s += C(ex, y, r, INK) + C(ex + r * .32, y - r * .38, r * .32, GL); });
    s += E(cx - gap - 4 * k, y + 5.2 * k, 3.6 * k, 2.4 * k, CH) + E(cx + gap + 4 * k, y + 5.2 * k, 3.6 * k, 2.4 * k, CH);
    if (smile) s += Ln(`M${n(cx - 2.8 * k)},${n(y + 3.4 * k)} Q${n(cx)},${n(y + 6.6 * k)} ${n(cx + 2.8 * k)},${n(y + 3.4 * k)}`, INK, 2);
    return s;
  }
  const turn = (w, ox, oy, inner) => `<g transform="translate(${w - ox} ${oy}) scale(-1 1)">${inner}</g>`;

  // ---- the anglerfish: a round teal footballfish, soft and smiling, cream needle teeth and its lantern lure ----
  ART.anglerfish = { box: [98, 86], art() {
    const BODY = "#4f8fa6", DEEP = "#3b7489", RAY = "#7fb6c8", BELLY = "#a9dbe0";
    const q = (p0, p1, p2, u) => [(1 - u) * (1 - u) * p0[0] + 2 * u * (1 - u) * p1[0] + u * u * p2[0], (1 - u) * (1 - u) * p0[1] + 2 * u * (1 - u) * p1[1] + u * u * p2[1]];
    const A = [12, 4], Cc = [34, 1], UP = [23, 7], LO = [24, 15], mouth = `M12,4 Q23,7 34,1 Q24,15 12,4Z`;
    const tooth = (p0, p1, p2, u, down, len, wd) => { const [tx, ty] = q(p0, p1, p2, u); return P(`M${n(tx - wd)},${n(ty + (down ? -1.5 : 1.5))} L${n(tx)},${n(ty + (down ? len : -len))} L${n(tx + wd)},${n(ty + (down ? -1.5 : 1.5))}Z`, "#f3e8cc", 1.1); };
    const teethS = [.2, .42, .63, .84].map((u) => tooth(A, UP, Cc, u, true, 5.2, 2.3)).join("") + [.3, .55, .78].map((u) => tooth(Cc, LO, A, u, false, 3.4, 2.1)).join("");
    const spots = [[-18, -12, 2.6], [-8, -19, 2.2], [-22, 2, 2.2], [4, -22, 1.8], [-13, -4, 1.6]].map(([a, b, r]) => C(a, b, r, "#7db7c7")).join("");
    return turn(98, 51, 49, `
      <g transform="translate(-31 0)">${rayFin("M3,0 Q-8,-6 -19,-17 Q-14,0 -19,17 Q-8,6 3,0Z", DEEP, RAY, [2, 0], [[-16, -12], [-15, 0], [-16, 12]])}</g>
      ${rayFin("M-18,-22 Q-24,-36 -10,-35 Q-1,-33 2,-27Z", DEEP, RAY, [-6, -24], [[-18, -32], [-10, -33]])}
      ${rayFin("M-4,24 Q-10,34 -20,32 Q-16,26 -14,21Z", DEEP, RAY, [-8, 23], [[-17, 30]])}
      ${inside(ell(0, 0, 34, 28), BODY, E(6, 22, 34, 14, BELLY) + spots)}
      <g transform="translate(-6 8) rotate(28.6)">${rayFin(ell(-6, 0, 9, 5.5), DEEP, RAY, [2, 0], [[-12, -2], [-12, 3]])}</g>
      ${Ln("M6,-27 Q22,-56 40,-40", INK, FW * 2 + 2.4)}${Ln("M6,-27 Q22,-56 40,-40", DEEP, 2.4)}
      ${glow(40, -40, 4.2, "#ffe9a0", "#ffd66b")}${Co(40, -40, 5.5, "#ffd66b", FW * .9)}${C(38.2, -42, 1.7, GL)}
      ${face(17, -9, 7.5, 1.12, false)}
      ${D(mouth, "#2a3440")}${clip(mouth, teethS)}<path d="${mouth}" fill="none" stroke="${INK}" stroke-width="${FW * .9}" stroke-linejoin="round"/>`);
  } };

  // ---- the coelacanth: chunky deep blue, pale speckles, fleshy lobed fins and its three-lobed tail ----
  ART.coelacanth = { box: [118, 80], art() {
    const BODY = "#4f6aa8", FIN = "#3f5893", PATCH = "#6b86c2", BELLY = "#7f9cd4";
    const lobeF = (fx, fy, ang, L) => { const d = `M0,-4 C${n(L * .35)},-4.5 ${n(L * .55)},-9 ${n(L * .9)},-8 Q${n(L * 1.35)},0 ${n(L * .9)},8 C${n(L * .55)},9 ${n(L * .35)},4.5 0,4Z`;
      return `<g transform="translate(${fx} ${fy}) rotate(${n(ang * 180 / Math.PI)})">${inside(d, FIN, E(L * .85, 0, L * .24, 4.2, PATCH))}</g>`; };
    const body = "M43,0 C44,-22 20,-25 -6,-22 C-30,-19 -45,-8 -47,0 C-45,8 -30,19 -6,22 C20,25 44,20 43,0Z";
    const sp = [[-33, -4, 3], [-24, 7, 2.8], [-18, -12, 3.4], [-8, 0, 3], [-4, -15, 2.6], [0, 13, 2.6], [5, -5, 2.4], [-14, 13, 2.2], [-38, 5, 2.2]].map(([a, b, r]) => C(a, b, r, "#e3ebf8")).join("");
    return turn(118, 72, 40, `
      <g transform="translate(-44 0)">${inside("M4,-5 Q-6,-10 -18,-22 Q-16,-9 -10,-2Z", FIN, "")}${inside("M4,5 Q-6,10 -18,22 Q-16,9 -10,2Z", FIN, "")}${inside("M-6,-3.5 L-17,-3.5 Q-25,0 -17,3.5 L-6,3.5Z", BODY, E(-17, 0, 4, 1.6, PATCH))}</g>
      ${lobeF(-22, -15, -2.3, 16)}${lobeF(-22, 15, 2.3, 16)}${lobeF(4, 17, 2.0, 15)}${lobeF(14, 14, 2.2, 13)}
      ${rayFin("M-6,-19 L-12,-34 Q0,-37 9,-20Z", FIN, PATCH, [0, -20], [[-3, -32]])}
      ${inside(body, BODY, `${D("M-50,9 Q0,15 46,4 L46,30 L-50,30Z", BELLY)}${sp}${Ln("M9,-15 Q5,-4 8,6", PATCH, 2.2)}`)}
      ${face(21, -4, 8.5, 1.45, true)}`);
  } };

  // ---- the oarfish: a long silver ribbon with the red crest all down its back, a round head and its tall red plume ----
  function oarfish(len) {
    const N = 44, top = [], bot = [], mid = [], SILVER = "#d3dce7", PALE = "#eef2f6", DASH = "#9fb3ca", RED = "#ef5a5a", RED2 = "#ff8a7a";
    const wave = (u) => Math.sin(u * .045) * (4 + u * .06);
    for (let i = 0; i <= N; i++) { const u = (i / N) * len, h = 8.5 * (1 - (i / N) * .8) + 1.4, yy = wave(u); top.push([-u, yy - h]); bot.push([-u, yy + h]); mid.push([-u, yy, h]); }
    const pts = (a) => a.map(([x, y]) => `${n(x)},${n(y)}`).join(" L");
    const crest = `M${pts(top.map(([a, b], i) => [a, b - (5.5 * (1 - (i / N) * .5) + (i % 2) * 1.3)]))} L${pts(top.slice().reverse().map(([a, b]) => [a, b + 1.5]))}Z`;
    const body = `M${pts(top)} L${pts(bot.slice().reverse())}Z`;
    const belly = `M${pts(mid.map(([a, b, h]) => [a, b + h * .3]))} L${pts(bot.slice().reverse().map(([a, b]) => [a, b + 2]))}Z`;
    let dash = ""; for (let i = 3; i < N - 2; i += 3) { const [a, b, h] = mid[i]; dash += E(a, b - h * .2, 3.4, 1.4, DASH); }
    const plume = [[-.95, 26], [-1.2, 33], [-1.45, 29], [-1.7, 22]].map(([a, L], i) => { const ang = a + Math.sin(i) * .08, ex = Math.cos(ang) * L, ey = -14 + Math.sin(ang) * L;
      const d = `M0,-14 Q${n(Math.cos(ang + .4) * L * .6)},${n(-14 + Math.sin(ang + .4) * L * .6)} ${n(ex)},${n(ey)}`; return Ln(d, INK, 3.2 + FW * 2) + Ln(d, i % 2 ? RED2 : RED, 3.2); }).join("");
    return turn(len + 34, len + 4, 50, `${P(crest, RED, FW)}${inside(body, SILVER, D(belly, PALE) + dash)}${plume}
      ${inside(ell(7, -1, 21, 17), "#bfcde0", E(9, 12, 20, 8, PALE))}${face(10, -2, 7.5, 1.15, true)}`);
  }
  ART.oarfish = { box: [334, 100], art: () => oarfish(300), mini: { box: [134, 100], art: () => oarfish(100) } };

  // ---- the barreleye: a see-through dome on its head, two green barrel eyes looking up through it; its "face" is its nose ----
  ART.barreleye = { box: [124, 98], art() {
    const B = "M12,66 C12,56 22,50 38,50 C62,50 84,56 100,62 L100,72 C84,78 62,84 38,84 C22,84 12,76 12,66Z", BR = "#8a6c5c", DK = "#6d5446", LT = "#c29f88", FIN = "#d6e9ee", RIB = "#9cbcc6";
    const dome = "M14,56 C10,36 22,16 42,14 C60,12 74,26 76,44 C76,50 74,54 70,56 C52,52 30,52 14,56Z";
    const barrel = (x, y, w, h) => `${P(`M${x - w / 2},${y + h} L${x - w / 2},${y + 4} C${x - w / 2},${y - 1} ${x + w / 2},${y - 1} ${x + w / 2},${y + 4} L${x + w / 2},${y + h}Z`, "#6fc77e", 2.2)}${D(`M${x - w / 2 + 1.4},${y + 5} C${x - w / 2 + 1.4},${y + 1.6} ${x + w / 2 - 1.4},${y + 1.6} ${x + w / 2 - 1.4},${y + 5}Z`, "#c8f5a6")}${Ln(`M${x - w / 2 + 2.6},${y + 8} V${y + h - 2}`, "#9ee59b", 1.6)}`;
    return `${fan([98, 62], [98, 72], [[108, 52], [116, 56], [119, 67], [116, 78], [108, 82]], FIN, RIB, { band: "#eef7f8", dip: -.25, tail: 1 })}
      ${fan([66, 52], [84, 56], [[70, 40], [77, 37], [84, 41], [88, 50]], FIN, RIB, { dip: -.2 })}
      ${fan([62, 81], [80, 77], [[60, 92], [69, 96], [80, 91], [86, 82]], FIN, RIB, { dip: -.2 })}
      ${body(B, BR, `${D("M0,40 H110 V60 C80,58 40,56 0,58Z", DK)}${D("M0,74 C30,84 70,84 104,70 L104,96 L0,96Z", LT)}${scales(46, 98, 60, 78, DK, 3.2)}`)}
      ${fan([44, 66], [44, 72], [[60, 70], [72, 80], [74, 90], [62, 90], [50, 82]], FIN, RIB, { band: "#eef7f8", dip: -.2 })}
      ${barrel(34, 28, 10, 26)}${barrel(50, 26, 10, 28)}
      ${D(dome, "#e3f6f8", .5)}${D("M22,30 C26,22 34,18 42,18", "none")}${Ln("M22,32 C26,23 33,19 41,18", CREAM, 2.4, .9)}
      <path d="${dome}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      ${C(16, 61, 2.4, "#4a342b")}${eye(24, 62, .95)}${cheek(28, 71, 3.4)}${smile(14, 71, 3.6)}`;
  } };

  // ---- the dumbo octopus: a soft peach bell with two ear fins, and a skirt of webbed arms ----
  ART.dumbo = { box: [116, 106], art() {
    const PE = "#f6b29a", DK = "#e48c74", LT = "#ffd8c6", RIB = "#d27460";
    const head = "M32,56 C26,30 40,12 58,12 C76,12 90,30 84,56Z";
    const skirt = "M26,52 C40,48 76,48 90,52 C96,64 98,76 94,86 C90,90 86,86 84,82 C82,90 76,92 72,86 C68,94 62,94 58,88 C54,94 48,94 44,86 C40,92 34,90 32,82 C30,86 26,90 22,86 C18,76 20,64 26,52Z";
    const ear = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s} 1)">${P("M0,0 C-6,-12 -20,-16 -26,-8 C-30,0 -22,10 -8,10 C-4,10 -1,6 0,0Z", PE, 2.6)}${Ln("M-4,2 L-20,-6 M-5,5 L-22,2 M-3,-2 L-15,-11", RIB, 1.4)}</g>`;
    const arms = "M38,58 C36,68 34,76 32,82 M50,60 C49,70 46,80 44,86 M66,60 C67,70 70,80 72,86 M78,58 C80,68 82,76 84,82 M58,60 V88";
    let cirri = ""; [[38, 58, 32, 82], [50, 60, 44, 86], [66, 60, 72, 86], [78, 58, 84, 82], [58, 60, 58, 88]].forEach(([x0, y0, x1, y1]) => { for (let u = .3; u < .95; u += .22) cirri += C(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 1.3, LT); });
    const tip = (x, y, dir) => limb(`M${x},${y} c${dir * 1},6 ${dir * 6},9 ${dir * 8},5 c${dir * 1.5},-3 ${dir * -1},-5 ${dir * -3},-3`, PE, 2.2);
    return `${tip(24, 84, -1)}${tip(44, 90, -1)}${tip(72, 90, 1)}${tip(92, 84, 1)}
      ${body(skirt, PE, `${D("M0,70 C30,78 80,78 116,70 V106 H0Z", DK)}${Ln(arms, RIB, 1.8)}${cirri}`)}
      ${ear(32, 30, 1)}${ear(84, 30, -1)}
      ${body(head, PE, `${D("M30,12 C40,6 76,6 86,12 C80,22 70,26 58,26 C46,26 36,22 30,12Z", LT)}${C(46, 22, 2.4, "#ffe6d8")}${C(66, 19, 1.8, "#ffe6d8")}${C(56, 30, 1.4, "#ffe6d8")}`)}
      ${eye(49, 44, 1)}${eye(67, 44, 1)}${cheek(43, 51, 3.4)}${cheek(73, 51, 3.4)}${smile(58, 50, 5)}`;
  } };

  // ---- the vampire squid: deep red, a cloak of webbed arms with pale soft spines, little ear fins and big eyes ----
  function vampiresquid(mini) {
    const RD = mini ? "#c95a64" : "#b04a58", DK = "#84303f", LT = "#d97a80", TIP = "#3f2433", RIB = "#7a2a38";
    const mantle = "M38,52 C34,30 44,10 59,8 C74,10 84,30 80,52Z";
    const cloak = "M30,50 C46,46 72,46 88,50 C100,60 108,74 110,90 C102,88 96,92 92,98 C88,90 80,90 74,100 C70,92 62,92 59,102 C56,92 48,92 44,100 C38,90 30,90 26,98 C22,92 16,88 8,90 C10,74 18,60 30,50Z";
    const arms = "M38,54 C30,66 18,78 10,88 M46,56 C42,70 34,84 28,96 M54,58 C52,72 46,86 44,98 M64,58 C66,72 72,86 74,98 M72,56 C76,70 84,84 90,96 M80,54 C88,66 100,78 108,88";
    let spines = ""; [[38, 54, 10, 88], [46, 56, 28, 96], [54, 58, 44, 98], [64, 58, 74, 98], [72, 56, 90, 96], [80, 54, 108, 88]].forEach(([x0, y0, x1, y1]) => { for (let u = .3; u < .9; u += .2) { const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; spines += `M${n(x - 1.6)},${n(y - .6)} L${n(x + 1.6)},${n(y + .6)} `; } });
    const tipDots = [[10, 88], [28, 98], [44, 100], [74, 100], [90, 98], [108, 88]].map(([x, y]) => Co(x, y, 2.6, TIP, 1.6)).join("");
    const fin = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s} 1)">${P("M0,0 C-4,-8 -14,-12 -18,-6 C-20,0 -12,6 0,4Z", RD, 2.4)}${Ln("M-3,0 L-13,-5 M-3,2 L-14,0", RIB, 1.3)}</g>`;
    return `${body(cloak, RD, `${D("M0,80 C30,86 90,86 118,80 V116 H0Z", DK)}${Ln(arms, RIB, 1.8)}${mini ? "" : Ln(spines, "#f3d6d2", 1.6)}`)}
      ${tipDots}
      ${fin(40, 22, 1)}${fin(78, 22, -1)}
      ${body(mantle, RD, `${D("M30,8 C44,2 74,2 88,8 C82,20 70,22 59,22 C48,22 36,20 30,8Z", LT)}${C(50, 16, 1.8, "#e89aa0")}${C(66, 14, 1.5, "#e89aa0")}${C(60, 32, 1.4, "#e89aa0")}`)}
      ${glow(36, 28, 1.8, "#bfe6ff", "#eef8ff")}${glow(82, 28, 1.8, "#bfe6ff", "#eef8ff")}
      ${C(50, 45, mini ? 7 : 5.6, "#9fc8ef")}${C(68, 45, mini ? 7 : 5.6, "#9fc8ef")}${eye(50, 45, mini ? 1.4 : 1.15)}${eye(68, 45, mini ? 1.4 : 1.15)}${cheek(43, 54, 3.2)}${cheek(75, 54, 3.2)}${smile(59, 54, 4.6)}`;
  }
  ART.vampiresquid = { box: [118, 116], art: () => vampiresquid(false), mini: { box: [118, 116], art: () => vampiresquid(true) } };

  // ---- the lanternfish: the aquarium's own lanternfish (its scenery plaything), as a specimen: rows of little lights ----
  const LANTERN_LIGHTS = [[32, 59.5, 1], [43, 62, 1], [54, 62.2, 1], [65, 59.8, 1], [76, 55.6, .95], [86, 51, .85], [50, 52, .85], [62, 51.4, .85], [74, 48.6, .8], [16, 52, .9]];
  ART.lanternfish = { box: [120, 78], art() {
    const B = "M11,40 C11,26 24,19 42,20 C62,21 80,29 92,36 L92,45 C80,51 62,59 42,60 C24,61 11,54 11,40Z", BL = "#7ea3dc", DK = "#5679b6", SV = "#e2ebf6", FIN = "#8fb0dc", RIB = "#4a6aa4";
    const L = (x, y, k) => glow(x, y - 6, 2.2 * k, "#8ff3ff", "#f6ffff");
    return `${fan([90, 36], [90, 45], [[100, 24], [110, 15], [116, 20], [109, 34], [106, 40.5], [109, 47], [116, 61], [110, 66], [100, 57]], FIN, RIB, { band: "#b6cdec", tail: 1 })}
      ${fan([38, 21], [60, 22], [[40, 9], [47, 4], [55, 5], [61, 11]], FIN, RIB, { band: "#b6cdec" })}
      ${P("M72,28 C73,22 78,20 81,22 C80,25 79,28 79,31Z", FIN, 2.6)}
      ${fan([62, 57], [80, 51], [[63, 66], [71, 69], [79, 65], [85, 58]], FIN, RIB)}
      ${body(B, BL, `${D("M0,2 H110 V30 C80,24 40,22 0,30Z", DK)}${D("M0,46 C30,54 70,54 100,42 L100,84 L0,84Z", SV)}${scales(40, 90, 30, 44, "#3f5f98", 3.4)}${D("M5,10 H32 C36,24 36,52 31,66 H5Z", BL)}${D("M5,10 H32 C34,18 35,24 35.5,30 C26,28 14,30 5,34Z", DK)}${D("M5,46 C14,51 24,54 32,54 L31,66 H5Z", SV)}`)}
      ${gill(32, 26, 56, "#3f5f98")}${pec(42, 41, "#c4d8f2", RIB, .9)}
      ${eye(23, 35.5, 1.15)}${cheek(25, 44.5, 3.4)}${smile(17.5, 44.5, 4.4)}
      ${LANTERN_LIGHTS.map(([x, y, k]) => L(x, y, k)).join("")}`;
  } };

  // ---- the comb jelly: a clear egg with eight rainbow comb rows, two long feathery tentacles ----
  function combjelly(mini) {
    const BODY = "M46,6 C64,6 74,24 74,42 C74,62 62,74 46,74 C30,74 18,62 18,42 C18,24 28,6 46,6Z";
    const RB = ["#ff7a96", "#ffc23d", "#52cf7c", "#4aa8ef", "#a77ee6"];
    const row = (pts) => { let s = ""; for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; s += Ln(`M${n(x0 + (x1 - x0) * .12)},${n(y0 + (y1 - y0) * .12)} L${n(x0 + (x1 - x0) * .88)},${n(y0 + (y1 - y0) * .88)}`, RB[i % RB.length], mini ? 4.6 : 3.8); } return s; };
    const meridian = (k) => { const out = []; for (let t = .08; t <= .92; t += .07) { const a = Math.PI * t, x = 46 + k * Math.sin(a) * 27, y = 40 - Math.cos(a) * 33; out.push([x, y]); } return out; };
    // the two long feathery tentacles, trailing and swaying, side filaments all along them
    const tent = (x, y, dir) => { const pts = mini ? [[x, y], [x + dir * 6, y + 10], [x + dir * 2, y + 20]] : [[x, y], [x + dir * 6, y + 16], [x - dir * 2, y + 32], [x + dir * 6, y + 48], [x + dir * 1, y + 64]];
      const d = smooth(pts, false); let side = "";
      for (let i = 0; i < (mini ? 3 : 9); i++) { const u = (i + 1) / (mini ? 4 : 10), j = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1))), f = u * (pts.length - 1) - j, px = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, py = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f, l = 8 - i * .5;
        side += `M${n(px)},${n(py)} q${n(dir * l * .7)},${n(l * .1)} ${n(dir * l)},${n(l * .8)} `; }
      return Ln(side, "#f6b8c8", 1.5) + limb(d, "#f6b8c8", 2.2); };
    return `${tent(30, 60, -1)}${tent(62, 60, 1)}
      ${D(BODY, mini ? "#b9e4ec" : "#cdeef2", .92)}${clip(BODY, `${D("M0,54 C20,64 70,64 92,54 V80 H0Z", mini ? "#a3d6e2" : "#b8e0ea")}${C(46, 46, 9, "#f7dbe6", .9)}`)}
      ${row(meridian(-1))}${row(meridian(-.45))}${row(meridian(.45))}${row(meridian(1))}
      ${Ln("M34,16 C38,12 42,10 46,10", CREAM, 2.4, .95)}
      <path d="${BODY}" fill="none" stroke="${INK}" stroke-width="${mini ? 3.4 : 2.8}" stroke-linejoin="round"/>
      ${Co(46, 8, 2.4, "#ffe58a", 1.6)}
      ${eye(39.5, 44, .9)}${eye(52.5, 44, .9)}${cheek(34.5, 50, 2.8)}${cheek(57.5, 50, 2.8)}${smile(46, 49.5, 4)}`;
  }
  ART.combjelly = { box: [92, 140], art: () => combjelly(false), mini: { box: [92, 96], art: () => combjelly(true) } };

  // ======================= the API =======================
  const byId = {}; LIST.forEach((e) => { byId[e.id] = e; });
  function add(map) { Object.keys(map || {}).forEach((id) => { const a = map[id]; if (!byId[id]) { if (window.console) console.warn("MUSEUM_DEEP: no data entry for", id); return; } if (a && typeof a.art === "function" && Array.isArray(a.box)) ART[id] = a; }); }
  const has = (id) => !!ART[id];
  const pick = (id, mini) => { const a = ART[id]; return a ? (mini && a.mini ? a.mini : a) : null; };
  const box = (id, mini) => { const a = pick(id, mini); return a ? a.box.slice() : [120, 90]; };
  const M = 4;   // a small margin all round, for the outline
  // a silhouette: every fill and stroke one soft colour
  const ghostOf = (s, col) => s.replace(/(fill|stroke)="(#[0-9a-fA-F]{3,6}|none)"/g, (m, k, c) => (c === "none" ? m : `${k}="${col}"`)).replace(/ opacity="[\d.]+"/g, "");
  function inner(id, o = {}) {
    const a = pick(id, o.mini); if (!a) return "";
    let s = a.art();
    if (o.ghost) s = ghostOf(s.replace(/<g class="dk-(halo|lit)">[\s\S]*?<\/g>/g, ""), o.ghost);
    return s;
  }
  function draw(id, o = {}) {
    const a = pick(id, o.mini); if (!a) return "";
    const [w, h] = a.box, s = inner(id, o);
    const size = o.w || o.h ? (() => { const k = Math.min(o.w ? o.w / (w + 2 * M) : 1e9, o.h ? o.h / (h + 2 * M) : 1e9); return ` width="${n((w + 2 * M) * k)}" height="${n((h + 2 * M) * k)}"`; })() : "";
    return `<svg viewBox="${-M} ${-M} ${w + 2 * M} ${h + 2 * M}"${size}${o.cls ? ` class="${o.cls}"` : ""}${o.attrs ? " " + o.attrs : ""} aria-hidden="true" focusable="false">${o.flip ? `<g transform="translate(${w} 0) scale(-1 1)">${s}</g>` : s}</svg>`;
  }
  const ready = () => LIST.filter((e) => has(e.id));
  const kit = { INK, CREAM, CH, SW, n, P, D, Ln, C, Co, eye, cheek, smile, clip, spark, scales, body, fan, pec, gill, glow, halo, limb, dots, teeth, smooth, lobe, band };
  window.MUSEUM_DEEP = { list: LIST, ready, get: (id) => byId[id] || null, has, box, draw, inner, add, kit, TIERS, ZONES, SIZES, MARGIN: M };
})();
