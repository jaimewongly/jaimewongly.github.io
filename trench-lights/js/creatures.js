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
 * The game (collect.js) and the museum's aquarium both load this file and the group files after it
 * (creatures-1.js, creatures-2.js, creatures-3.js, creatures-5.js), which add their drawings with MUSEUM_DEEP.add({...}).
 * creatures-5.js (the open ocean and the extra deep ones) brings each friend's data with its drawing (add: { data }).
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
  // teeth ON a curved jaw (a cubic [p0, c1, c2, p3]): nT neat cream teeth spaced evenly along it, each standing on the
  // jaw line and pointing along its normal, towards `inward` (a point inside the mouth). o.from/o.to: the stretch used.
  function teethOn(cub, nT, len, inward, o = {}) {
    const [p0, p1, p2, p3] = cub, at = (t) => { const a = (1 - t) ** 3, b = 3 * t * (1 - t) ** 2, c = 3 * t * t * (1 - t), d = t ** 3; return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]; };
    const S = [[0, at(0)]]; for (let i = 1; i <= 80; i++) { const q = at(i / 80), r = S[i - 1][1]; S.push([S[i - 1][0] + Math.hypot(q[0] - r[0], q[1] - r[1]), q]); }
    const L = S[80][0], byLen = (l) => { let i = 1; while (i < 80 && S[i][0] < l) i++; const [l0, a] = S[i - 1], [l1, b] = S[i], f = (l - l0) / (l1 - l0 || 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
    const f0 = (o.from || 0) * L, f1 = (o.to == null ? 1 : o.to) * L, step = (f1 - f0) / nT; let s = "";
    for (let i = 0; i < nT; i++) {
      const a = byLen(f0 + step * (i + .08)), b = byLen(f0 + step * (i + .92)), m = byLen(f0 + step * (i + .5));
      let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const k = Math.hypot(nx, ny) || 1; nx /= k; ny /= k;
      if (nx * (inward[0] - m[0]) + ny * (inward[1] - m[1]) < 0) { nx = -nx; ny = -ny; }
      const l = len * (.82 + .3 * Math.sin(Math.PI * (i + .5) / nT));
      s += `<path d="M${n(a[0])},${n(a[1])} L${n(m[0] + nx * l)},${n(m[1] + ny * l)} L${n(b[0])},${n(b[1])}Z" fill="${o.fill || CREAM}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`;
    }
    return s;
  }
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
    const f = fan([len - 1, -w * .3], [len - 1, w * .3], [[len + fl * .7, -sp], [len + fl, -sp * .35], [len + fl, sp * .35], [len + fl * .7, sp]], fin, rib, { dip: -.1, edge: o.edge });
    return `<g transform="translate(${x} ${y}) rotate(${ang})">${f}${P(stalk, flesh, 2.6)}${o.inside ? clip(stalk, o.inside) : ""}</g>`;
  }
  // a pale band of colour to clip inside a body (a belly, a back), as a closed path
  const band = (d, fill) => D(d, fill);

  // ======================= the 47 (data for all; the drawings for group 0 below, groups 1-3 in their own files) =======================
  // tier: common, uncommon, rare (the game's odds: common 6, uncommon 3, rare 1). zone: where it really lives, which is
  // where it lives in the aquarium: reef (the sunlit shallows), kelp (the kelp forest), twilight (200-1000 m), midnight (1000-4000 m), trench (the deep floor and its vents).
  // size: small, medium, large, long (how big it shows in the aquarium, not to scale).
  const LIST = [
    // ---- group 0: the kit's own ----
    { id: "anglerfish", group: 0, tier: "uncommon", zone: "midnight", size: "medium", name: "Anglerfish", fact: "Fishes with a glowing lantern on the end of its nose. Supper swims right up to see what the light is." },
    { id: "coelacanth", group: 0, tier: "rare", zone: "twilight", size: "large", name: "Coelacanth", fact: "Thought lost with the dinosaurs, until a museum curator spotted one in a fisherman's catch in 1938. Another was found at a fish market, on sale for dinner!" },
    { id: "oarfish", group: 0, tier: "rare", zone: "twilight", size: "long", name: "Oarfish", fact: "The longest bony fish in the sea, up to eight metres. It likes to hang straight up and down, like a silver ribbon." },
    { id: "barreleye", group: 0, tier: "uncommon", zone: "twilight", size: "small", name: "Barreleye", fact: "Has a see-through head like a sunroof, and its big green eyes look straight up through it to spot snacks above." },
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
    // ---- group 4 (creatures-4.js): the Sunlit Reef and the Kelp Forest (the expansion to 100, 2026-12-30) ----
    { id: "seahorse", group: 4, tier: "uncommon", zone: "reef", size: "small", name: "Seahorse", fact: "Swims standing up and holds on to sea grass with its curly tail. The dad carries the babies in his tummy pouch." },
    { id: "seadragon", group: 4, tier: "rare", zone: "reef", size: "medium", name: "Leafy Sea Dragon", fact: "Wears leafy frills all over, so it looks just like a drifting bit of seaweed. A seahorse's fancy cousin." },
    { id: "hawksbill", group: 4, tier: "rare", zone: "reef", size: "large", name: "Hawksbill Turtle", fact: "Named for its narrow pointed beak, just right for picking sponges out of cracks in the coral." },
    { id: "manta", group: 4, tier: "rare", zone: "reef", size: "large", name: "Manta Ray", fact: "Glides like a giant kite, as wide as a car. It visits cleaning stations on the reef so little fish can tidy its skin." },
    { id: "eagleray", group: 4, tier: "uncommon", zone: "reef", size: "large", name: "Spotted Eagle Ray", fact: "Covered in polka dots, with a duck-bill snout for digging clams out of the sand." },
    { id: "spanishdancer", group: 4, tier: "uncommon", zone: "reef", size: "medium", name: "Spanish Dancer", fact: "A big red sea slug that swims by rippling its frilly edges, like a dancer twirling a skirt." },
    { id: "mandarinfish", group: 4, tier: "uncommon", zone: "reef", size: "small", name: "Mandarinfish", fact: "One of the few animals that is truly blue all the way through. It comes out at sunset to dance with its partner." },
    { id: "parrotfish", group: 4, tier: "common", zone: "reef", size: "medium", name: "Parrotfish", fact: "Nibbles coral with its beak of teeth, and a lot of the soft white sand on reef beaches came out of parrotfish!" },
    { id: "moorishidol", group: 4, tier: "common", zone: "reef", size: "medium", name: "Moorish Idol", fact: "Trails one long streamer from its back fin, like a ribbon on a kite. It often swims about in pairs." },
    { id: "lionfish", group: 4, tier: "uncommon", zone: "reef", size: "medium", name: "Lionfish", fact: "Spreads its striped fins like a lion's mane. Best admired from a polite distance." },
    { id: "cuttlefish", group: 4, tier: "uncommon", zone: "reef", size: "medium", name: "Cuttlefish", fact: "Changes colour in a blink, and can make stripes ripple down its back like a moving sign." },
    { id: "bobtail", group: 4, tier: "common", zone: "reef", size: "small", name: "Bobtail Squid", fact: "A squid the size of your thumb. It hides in the sand by day and keeps a little light in its tummy for the night." },
    { id: "frogfish", group: 4, tier: "uncommon", zone: "reef", size: "small", name: "Frogfish", fact: "Walks along the reef on its fins, like little hands, and fishes with a tiny lure on its forehead." },
    { id: "gardeneel", group: 4, tier: "common", zone: "reef", size: "small", name: "Garden Eel", fact: "Lives in a burrow in the sand with just its top half poking out, so a whole colony looks like a garden swaying." },
    { id: "garibaldi", group: 4, tier: "common", zone: "kelp", size: "small", name: "Garibaldi", fact: "A bright orange fish that guards its patch of the kelp forest, and makes little grunting sounds at anyone who comes too close." },
    { id: "pacificoctopus", group: 4, tier: "rare", zone: "kelp", size: "large", name: "Giant Pacific Octopus", fact: "The biggest octopus in the world, with about two thousand suckers. It can squeeze through any gap bigger than its beak." },
    { id: "sheephead", group: 4, tier: "common", zone: "kelp", size: "medium", name: "California Sheephead", fact: "Every one starts out as a girl, and the biggest grow up into black and red boys with a bump on the forehead." },
    { id: "urchin", group: 4, tier: "common", zone: "kelp", size: "small", name: "Purple Sea Urchin", fact: "A purple pincushion that walks on hundreds of tiny tube feet, and munches kelp with five little teeth." },
    { id: "decoratorcrab", group: 4, tier: "uncommon", zone: "kelp", size: "small", name: "Decorator Crab", fact: "Sticks seaweed, sponges and little anemones all over its shell, so it is always in disguise." },
    { id: "batray", group: 4, tier: "uncommon", zone: "kelp", size: "large", name: "Bat Ray", fact: "Flaps its wings to blow the sand off its supper. Its head pokes up like a little round dome." },
    { id: "kelpfish", group: 4, tier: "common", zone: "kelp", size: "medium", name: "Giant Kelpfish", fact: "Long, golden and slim as a kelp leaf. It hides among the kelp blades and sways along with them." },
    { id: "seahare", group: 4, tier: "common", zone: "kelp", size: "small", name: "Sea Hare", fact: "A big soft sea slug with two long feelers that stand up like a hare's ears. It eats nothing but seaweed." },
  ];
  const TIERS = { common: { w: 6, name: "Common" }, uncommon: { w: 3, name: "Uncommon" }, rare: { w: 1, name: "Rare" } };
  const ZONES = [
    { id: "reef", name: "The Sunlit Reef" },
    { id: "kelp", name: "The Kelp Forest" },
    { id: "open", name: "The Open Ocean" },
    { id: "twilight", name: "The Twilight Zone" },
    { id: "midnight", name: "The Midnight Zone" },
    { id: "trench", name: "The Trench" },
  ];
  // how wide each size class shows in the aquarium (scene units; the creature's own box keeps its height)
  const SIZES = { small: 64, medium: 92, large: 132, long: 210 };

  // ======================= group 0's drawings (the house sea style: Storybook naturalist, house/js/sea-kit.js) =======================
  // Each art(K) gets K = SEA_KIT.hand({ mini }) from draw()/inner(): K.mini is the bubble miniature (bolder, simpler).
  const ART = {};

  // ---- the anglerfish: a round humpback angler, a big upturned mouth with a few neat round teeth ON both jaws, a small
  // gentle eye, fine storybook scales, and its lantern on a rod (the only gold on it) ----
  ART.anglerfish = { box: [136, 106], art(K) {
    const p = { bk: "#6b4b80", md: "#8a69a0", bl: "#c2a6cf", in: "#3e2546", tg: "#e08aa0", fin: "#8a69a0", band: "#b494c6", sc: "#6e5086", hi: "#ad8fc0", iris: "#e6ddef", ll: "#d8c4e2", rod: "#a98bb8", bulb: "#ffd65a", gl: "#ffe9a0" };
    const B = "M15,41 C20,30 34,22 54,20 C76,18 95,26 106,40 C110,46 113,52 116,57 L117,68 C110,78 98,90 74,96 C50,101 28,94 18,82 C10,73 5,62 4,49 C11,58 21,65 31,66 C39,66.5 44,63 47.5,58.5 C38,52 26,46 15,41Z";
    // the open mouth: the dark inside fills the notch between the jaws; its front is open (no outline across the gape)
    const MO = "M15,41 C26,46 38,52 47.5,58.5 C44,63 39,66.5 31,66 C21,65 11,58 4,49Z";
    const up = K.bez([47.5, 58.5], [38, 52], [26, 46], [15, 41], 20).reverse(), lo = K.bez([4, 49], [11, 58], [21, 65], [31, 66], 14).concat(K.bez([31, 66], [39, 66.5], [44, 63], [47.5, 58.5], 10).slice(1));
    const nT = K.mini ? 3 : 5;
    const lure = `${K.glow(19.5, 7.5, 4, p.gl, p.bulb)}${K.P(K.sm([[19.5, 3], [23.5, 5.5], [23.5, 9.8], [19.5, 12], [15.5, 9.8], [15.5, 5.5]]), p.bulb, 1.4 * K.m)}${K.C(18.4, 6.2, 1.2, K.CREAM)}`;
    return `${K.fin([90, 28], [105, 41], [[91, 19], [98, 14], [106, 17], [111, 27], [110, 37]], p.fin, { band: p.band })}
      ${K.fin([92, 91], [104, 80], [[93, 99], [100, 103], [108, 98], [111, 89], [108, 82]], p.fin, { band: p.band })}
      ${K.fin([115, 56], [115, 69], [[121, 48], [128, 50], [133, 58], [133.5, 67], [129, 75], [122, 78]], p.fin, { band: p.band, tail: 1 })}
      ${K.F(MO, p.in)}${K.clip(MO, K.F("M0,58 C14,66 30,70 52,58 V80 H0Z", p.tg))}
      ${K.body(B, p.md, `${K.F("M0,0 H130 V44 C100,34 60,30 38,32 C26,33 18,36 0,40Z", p.bk)}${K.F("M20,78 C40,90 80,92 120,72 V110 H0Z", p.bl)}
        ${K.clip("M52,0 H140 V110 H58 C66,88 68,62 62,44 C59,30 56,16 52,0Z", K.scales(54, 118, 16, 100, 3.1, p.sc, p.hi))}${K.L("M53,22 C60,34 64,48 63,62", p.sc, 1.3 * K.m, .5)}
        ${K.lateral([[46, 30], [68, 27], [88, 32], [104, 45]], p.ll)}`)}
      ${K.teeth(up, nT, 5.4, 3.2, .12, .88, [24, 58])}${K.teeth(lo, nT, 5, 3, .08, .82, [24, 44])}
      ${K.fin([72, 61], [72, 70], [[79, 57], [86, 59], [89, 65.5], [86, 72], [79, 74]], p.fin, { band: p.band, open: 1 })}
      ${K.L("M45,18.5 C42,8 31,2.6 21,6.8", K.INK, (2.6 + 2) * (K.mini ? 1.3 : 1))}${K.L("M45,18.5 C42,8 31,2.6 21,6.8", p.rod, 2.6 * (K.mini ? 1.3 : 1))}${lure}
      ${K.eye(35, 33, 2.9, p.iris)}${K.blush(46, 45, 3.2)}`;
  } };

  // ---- the coelacanth: the living fossil and the showpiece. Rich steel blue with a teal and violet sheen, pale flecks,
  // big woodblock scales, fleshy lobed fins like little legs rimmed in bronze-gold, a gold eye, and the three-lobed tail
  // (the second dorsal and anal lobes, and the little middle lobe on the end) ----
  ART.coelacanth = { box: [206, 100], art(K) {
    const p = { bk: "#264985", md: "#3b67ad", bl: "#7fa1d6", sp: "#d9e4f2", fin: "#4a77bb", band: "#7fa1d6", fl: "#3b67ad", sc: "#30599c", hi: "#6088c6", iris: "#f3d27a", ll: "#dfe9f6", gold: "#e3ad4c", teal: "#5cc6c4", vio: "#9d88dc" };
    const B = K.sm([[8, 53], [12, 45], [22, 37], [40, 31], [66, 27], [96, 26], [124, 29], [146, 35], [162, 40], [175, 44.5], [187, 47], [198, 49.4], [199.5, 51], [198, 52.6], [187, 54], [175, 56.5], [162, 61], [146, 66], [122, 71.5], [96, 75], [68, 75], [44, 71], [26, 65], [14, 59.5]]);
    const behind = "M45,0 C52,36 53,58 47,90 H210 V0Z";
    const bands = `${K.F("M0,0 H210 V47 C176,42 130,36 90,37 C56,38 30,41 0,44Z", p.bk)}${K.F("M0,60 C36,67 96,70 146,62 C168,58 190,53 210,53 V100 H0Z", p.bl)}
      ${K.F("M30,44 C70,40 120,41 190,48 L190,50.5 C120,44 70,43.5 30,47.5Z", p.teal, .55)}${K.F("M30,57 C80,61 130,59 190,52 L190,54.5 C130,62 80,64 30,60Z", p.vio, .5)}`;
    const spots = K.mini ? [[62, 45, 1.5, 10], [92, 58, 1.4, -20], [118, 42, 1.3, 30], [146, 52, 1, 0]] : [[56, 44, 1.05, 10], [74, 58, .9, -30], [90, 40, 1.1, 40], [104, 60, .85, 5], [120, 46, 1, -15], [138, 56, .75, 25], [150, 44, .6, 0], [64, 34, .6, 0], [112, 34, .55, 60], [84, 67, .5, 0]];
    const blots = spots.map(([x, y, s, r]) => K.F(K.blotD(x, y, s, r), p.sp, .92)).join("");
    const head = K.mini ? "" : `<g opacity=".45">${K.clip("M0,0 H44 C51,36 52,58 46,90 H0Z", K.scales(30, 46, 26, 72, 2.4, p.sc, p.hi))}</g>` + K.L("M30,38 C35,44 35,54 31,61", p.sc, 1.15, .55);
    const G = { band: p.band, edge: p.gold };
    const lob = (x, y, a, l, w, o) => K.lobe(x, y, a, l, w, p.fl, p.fin, Object.assign({}, G, { inside: K.mini ? "" : K.scales(0, l, -w, w, 2.2, p.sc, p.hi) }, o));
    return `${K.wag(`${K.fin([146, 37], [174, 45], [[150, 25], [160, 16], [174, 17], [184, 27], [184, 39], [178, 45.5]], p.fin, G)}
      ${K.fin([146, 64], [174, 56], [[150, 77], [160, 86], [174, 85], [184, 75], [184, 63], [178, 55.5]], p.fin, G)}
      ${K.fin([187, 47.4], [187, 53.6], [[193, 43.5], [200, 46], [204, 50.5], [200, 55], [193, 57.5]], p.fin, { edge: p.gold })}`, 160, 50)}
      ${K.fin([70, 27.5], [94, 26.5], [[70, 15], [76, 7], [87, 4], [97, 9], [99, 18], [96, 25]], p.fin, G)}
      ${lob(132, 33, -30, 11, 9, { fan: 13, spread: 8.5 })}${lob(132, 68, 30, 11, 9, { fan: 13, spread: 8.5 })}${lob(96, 73, 56, 10, 8.5, { fan: 12, spread: 8 })}
      ${K.body(B, p.md, `${bands}${blots}${K.clip(behind, K.scales(50, 180, 24, 76, 3.9, p.sc, p.hi))}${head}${K.lateral([[48, 45], [90, 43], [130, 45], [176, 50]], p.ll)}`)}
      ${K.outline("M42,32 C49,42 50,58 45,69", 1.15 * 1.9 * K.m)}
      ${lob(52, 61, 34, 13, 9.5, { fan: 15, spread: 9.5 })}
      ${K.eye(25, 45.5, 4.3, p.iris, { ring: p.gold })}${K.mouth("M10,55 Q19,59.6 28,56 Q29.6,55.2 30.4,54")}${K.blush(33, 55.5, 3.4)}`;
  } };

  // ---- the oarfish: a long silver ribbon in a graceful S, a red fin all down its back, a red crest flowing back like a
  // mane, two long oars with paddles, fine storybook scales, and a rounded head with a small smile (no beak) ----
  function oarfish(K, mini) {
    const RED = "#ec6a52", RED2 = "#f6957f", RIB = "#b8433a", SV = "#e6edf4", SV2 = "#c3d1e2", MK = "#9aaec8";
    const R = mini ? K.ribbon([[14, 64], [40, 54], [70, 60], [96, 80], [122, 86], [146, 76]], K.table([[0, 9], [.03, 14], [.1, 15], [.45, 14], [.7, 10], [.88, 5.6], [1, 1.6]]), 80, 2)
      : K.ribbon([[16, 62], [60, 50], [110, 58], [160, 76], [210, 80], [260, 66], [300, 54], [334, 56]], K.table([[0, 9], [.012, 12.2], [.04, 13.2], [.12, 13.6], [.5, 12.6], [.75, 9.6], [.9, 5.6], [1, 1.3]]), 120, 2);
    // the long red fin all down the back
    const fb = [], ft = [], NF = mini ? 22 : 64;
    for (let i = 0; i <= NF; i++) { const u = .06 + .94 * i / NF, a = R.at(Math.min(.998, u)), fh = (mini ? 8 : 9.5) * (1 - .5 * u) + .8;
      fb.push([a.top[0] + a.nm[0] * 1.5, a.top[1] + a.nm[1] * 1.5]); ft.push([a.top[0] - a.nm[0] * fh, a.top[1] - a.nm[1] * fh]); }
    // the crest: red plumes rising from the head and sweeping back like a mane, a light dot on each tip
    // the crest: a fan of red rays joined by a soft membrane, growing out of the front of the dorsal fin and sweeping back
    const CR = mini ? [[.004, 14, 3], [.03, 26, 10], [.056, 31, 21], [.082, 25, 31], [.104, 13, 34]] : [[.003, 16, 3], [.016, 33, 8], [.03, 43, 17], [.044, 45, 29], [.058, 39, 41], [.072, 27, 50], [.086, 13, 52]];
    const cb = [], co = [];
    CR.forEach(([u, up, back]) => { const a = R.at(u), b = [a.top[0] + a.nm[0] * 1.5, a.top[1] + a.nm[1] * 1.5]; cb.push(b); co.push([b[0] + back, b[1] - up]); });
    const crest = K.ridge(cb, co, RED, { band: RED2, rib: RIB, every: 1 }) + co.slice(1, -1).map((q) => K.Co(q[0], q[1], mini ? 2.2 : 1.9, RED2, 1.3 * K.m)).join("");
    // the oars: two long thin rays from under the head trailing back, each with a little paddle
    const oar = (u, dx, dy, k) => { const a = R.at(u), b = [a.bot[0] - a.nm[0] * 1.5, a.bot[1] - a.nm[1] * 1.5], e = [b[0] + dx, b[1] + dy];
      return K.taper([b, [b[0] + dx * .2, b[1] + dy * .7], [b[0] + dx * .65, b[1] + dy * 1.02], e], mini ? 3.4 : 2.6, mini ? 2.4 : 1.8, RED, 1.4 * K.m)
        + `<ellipse cx="${K.n(e[0] + 2.8 * k)}" cy="${K.n(e[1])}" rx="${K.n(3.8 * k)}" ry="${K.n(2 * k)}" fill="${RED2}" stroke="${K.INK}" stroke-width="${K.n(1.4 * K.m)}" transform="rotate(-6 ${K.n(e[0])} ${K.n(e[1])})"/>`; };
    // inside: the darker silver back, soft wavy streaks across the body, fine scales, the lateral line
    const back = []; for (let i = 0; i <= 40; i++) { const a = R.at(i / 40 * 1.02 - .01); back.push(K.lerp(a.top, a.bot, -.4)); }
    for (let i = 40; i >= 0; i--) { const a = R.at(i / 40 * 1.02 - .01); back.push(K.lerp(a.top, a.bot, .34)); }
    let marks = ""; for (let u = .1; u < .9; u += mini ? .16 : .075) { const a = R.at(u), t = K.lerp(a.top, a.bot, .12), bt = K.lerp(a.top, a.bot, .88), m = a.p;
      marks += `M${K.pt(t)} Q${K.pt([m[0] + a.T[0] * 4 - a.nm[0] * a.h * .4, m[1] + a.T[1] * 4 - a.nm[1] * a.h * .4])} ${K.pt(m)} Q${K.pt([m[0] - a.T[0] * 4 + a.nm[0] * a.h * .4, m[1] - a.T[1] * 4 + a.nm[1] * a.h * .4])} ${K.pt(bt)} `; }
    const ll = [.08, .25, .45, .65, .85].map((u) => { const a = R.at(u); return K.lerp(a.top, a.bot, .62); });
    const hd = R.at(mini ? .045 : .02), nose = R.at(0), eyeP = K.lerp(hd.top, hd.bot, .4), m0 = [nose.p[0] - nose.T[0] * 1.2 + nose.nm[0] * 3, nose.p[1] - nose.T[1] * 1.2 + nose.nm[1] * 3], m1 = K.lerp(R.at(mini ? .06 : .028).p, R.at(mini ? .06 : .028).bot, .4);
    return `${crest}${K.ridge(fb, ft, RED, { band: RED2, rib: RIB, every: mini ? 2 : 1 })}
      ${oar(mini ? .07 : .03, mini ? 30 : 46, mini ? 18 : 26, mini ? 1.1 : 1)}${oar(mini ? .09 : .042, mini ? 22 : 34, mini ? 12 : 17, mini ? .95 : .85)}
      ${K.body(R.d, SV, `${K.F(K.sm(back), SV2)}${K.scalesAlong(R, .07, .96, mini ? 2.6 : 2.6, "#a9bbd2", K.CREAM)}${K.L(marks, MK, mini ? 2 : 1.5, .8)}${K.lateral(ll, "#8aa0be")}`)}
      ${K.eye(eyeP[0] + 2, eyeP[1], mini ? 3.2 : 3.4, "#cfe0f2")}${K.mouth(`M${K.pt(m0)} Q${K.pt(K.lerp(m0, m1, .5).map((v, i) => v + (i ? 1.6 : 0)))} ${K.pt(m1)}`)}${K.blush(eyeP[0] + 7, eyeP[1] + 7, 3.2)}`;
  }
  ART.oarfish = { box: [340, 112], art: (K) => oarfish(K, false), mini: { box: [152, 112], art: (K) => oarfish(K, true) } };

  // ---- the barreleye: a clear dome over its head, and inside it one big green tube eye looking up through it like a
  // skylight; below it only its two nose dots and a small mouth. A scaled brown body and big pale fins ----
  ART.barreleye = { box: [124, 98], art(K) {
    const BR = "#8a6c5c", DK = "#6d5446", LT = "#c29f88", SC = "#6a5244", HI = "#b08f7c", FIN = "#d6e9ee", BAND = "#eef7f8", RIB = "#8fb1bc";
    const B = "M12,66 C12,56 22,50 38,50 C62,50 84,56 100,62 L100,72 C84,78 62,84 38,84 C22,84 12,76 12,66Z";
    // the clear dome: only over the head, rising out of the back contour (its foot hidden behind the body)
    const domeArc = "M14,60 C10,40 18,22 34,19 C48,17 58,28 58,42 C58,47 57,50 55,53";
    const dome = domeArc + " L56,62 L14,62Z";
    const ex = 35, ey = 26, ew = 15, eh = 30;
    const tube = `M${ex - ew / 2},${ey + eh} L${ex - ew / 2},${ey + 5} C${ex - ew / 2},${ey - 3} ${ex + ew / 2},${ey - 3} ${ex + ew / 2},${ey + 5} L${ex + ew / 2},${ey + eh}Z`;
    const ff = { band: BAND, rib: RIB, dip: 0 };
    return `${K.fin([98, 62], [98, 72], [[107, 54], [114, 56], [118, 62], [118.5, 67], [118, 72], [114, 78], [107, 80]], FIN, Object.assign({ tail: 1 }, ff))}
      ${K.fin([70, 53], [88, 57], [[72, 44], [78, 40], [86, 42], [91, 50]], FIN, ff)}
      ${K.fin([62, 81], [80, 77], [[62, 89], [68, 93], [76, 92], [82, 86], [83, 80]], FIN, ff)}
      ${K.F(dome, "#e3f6f8", .5)}${K.P(tube, "#6fc77e", 2 * K.m)}${K.L(`M${ex - ew / 2 + 3},${ey + 9} V${ey + eh - 3}`, "#a6e7a0", 1.6 * K.m)}
      ${K.body(B, BR, `${K.F("M0,40 H110 V60 C80,58 40,56 0,58Z", DK)}${K.F("M0,74 C30,84 70,84 104,70 L104,96 L0,96Z", LT)}${K.clip("M44,0 H120 V100 H44Z", K.scales(46, 100, 52, 84, 3, SC, HI))}${K.lateral([[46, 64], [70, 65], [96, 67]], "#d9c2b2")}${K.F("M0,0 H60 L56,56 C40,53 26,54 12,60Z", "#e3f6f8", .5)}`)}
      ${K.fin([46, 67], [46, 72], [[56, 69], [66, 75], [70, 82], [64, 86], [54, 81]], FIN, Object.assign({ open: 1 }, ff))}
      ${K.eye(ex, ey + 4.6, 4.4, "#c8f5a6")}
      ${K.L("M19,34 C21,26 27,21 35,20", K.CREAM, 2.4 * K.m, .9)}${K.outline(domeArc, 2.3 * K.m)}
      ${K.C(15.8, 61.4, .8 * K.m, DK)}${K.C(18.6, 60.6, .8 * K.m, DK)}${K.mouth("M11.5,67 Q14.5,70.4 18.5,68.6")}${K.blush(24, 69, 3.2)}`;
  } };

  // ---- the dumbo octopus: ONE soft peach body (a round mantle flowing into the webbed skirt of its arms like an
  // umbrella), its two ear fins, the arms inside the web dotted with cirri, soft spots: no scales on soft animals ----
  ART.dumbo = { box: [120, 108], art(K) {
    const PE = "#f6b29a", DK = "#e48c74", LT = "#ffd8c6", RIB = "#d27460", SPOT = "#fbe1d4", CX = 60, CY = 58;
    const tips = [[112, 86], [96, 98], [78, 104], [60, 106], [42, 104], [24, 98], [8, 86]];
    let web = ""; for (let i = 1; i < tips.length; i++) { const a = tips[i - 1], b = tips[i], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; web += ` Q${K.n(m[0] + (CX - m[0]) * .26)},${K.n(m[1] + (CY - m[1]) * .26)} ${b}`; }
    const shape = `M60,8 C77,8 88,22 88,40 C88,48 86,53 88,58 C98,64 108,74 112,86${web} C12,74 22,64 32,58 C34,53 32,48 32,40 C32,22 43,8 60,8Z`;
    const ear = (s) => `M${60 + s * 24},${30} C${60 + s * 34},${14} ${60 + s * 50},${12} ${60 + s * 54},${22} C${60 + s * 57},${32} ${60 + s * 44},${40} ${60 + s * 27},${40}Z`;
    const earIn = (s) => K.F(`M${60 + s * 27},${33} C${60 + s * 36},${22} ${60 + s * 46},${20} ${60 + s * 49},${25} C${60 + s * 50},${31} ${60 + s * 42},${36} ${60 + s * 30},${37}Z`, LT) + K.L(`M${60 + s * 30},${35} L${60 + s * 46},${26} M${60 + s * 30},${37.5} L${60 + s * 48},${32}`, RIB, 1.2 * K.m, .7);
    const roots = [[82, 62], [75, 65], [67, 67], [60, 68], [53, 67], [45, 65], [38, 62]];
    let arms = "", cirri = "";
    tips.forEach(([x1, y1], i) => { const [x0, y0] = roots[i], cx = x0 + (x1 - x0) * .25, cy = y0 + (y1 - y0) * .62; arms += `M${x0},${y0} Q${K.n(cx)},${K.n(cy)} ${K.n(x0 + (x1 - x0) * .9)},${K.n(y0 + (y1 - y0) * .9)} `;
      if (!K.mini) for (let u = .3; u < .85; u += .18) { const t = u, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1 * .9 + t * t * x0 * .1, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1 * .9 + t * t * y0 * .1; cirri += K.C(x, y, 1.2, LT); } });
    const inside = `${K.F("M0,74 C30,82 90,82 120,74 V110 H0Z", DK)}${K.F("M28,10 C40,4 80,4 92,10 C86,20 74,24 60,24 C46,24 34,20 28,10Z", LT)}${K.L(arms, RIB, 1.7 * K.m, .8)}${cirri}${K.skin(36, 84, 14, 56, 4.2, SPOT, .9)}`;
    return `${K.unite([[ear(-1), PE, earIn(-1)], [ear(1), PE, earIn(1)], [shape, PE, inside]])}
      ${K.eye(49, 44, 3.6, "#e9b27a")}${K.eye(71, 44, 3.6, "#e9b27a")}${K.blush(42, 53, 3.4)}${K.blush(78, 53, 3.4)}${K.smile(60, 52, 6)}`;
  } };

  // ---- the vampire squid: deep red, a cloak of webbed arms lined with soft pale spines and dark tips, two little ear
  // fins with a light at each base, and big blue eyes. Soft skin dots, no scales ----
  ART.vampiresquid = { box: [120, 118], art(K) {
    const RD = K.mini ? "#c95a64" : "#b04a58", DK = "#84303f", LT = "#d97a80", TIP = "#3f2433", RIB = "#7a2a38", SP = "#f3d6d2";
    const mantle = "M38,54 C34,30 45,10 60,8 C75,10 86,30 82,54Z";
    const tips = [[110, 92], [92, 100], [75, 104], [60, 105], [45, 104], [28, 100], [10, 92]], CX = 60, CY = 60;
    let web = ""; for (let i = 1; i < tips.length; i++) { const a = tips[i - 1], b = tips[i], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; web += ` Q${K.n(m[0] + (CX - m[0]) * .3)},${K.n(m[1] + (CY - m[1]) * .3)} ${b}`; }
    const cloak = `M60,44 C76,44 88,50 96,60 C104,70 108,80 110,92${web} C12,80 16,70 24,60 C32,50 44,44 60,44Z`;
    const fin = (s) => `M${60 + s * 18},24 C${60 + s * 24},14 ${60 + s * 34},12 ${60 + s * 37},18 C${60 + s * 39},24 ${60 + s * 32},30 ${60 + s * 20},31Z`;
    const roots = [[84, 58], [77, 61], [68, 63], [60, 64], [52, 63], [43, 61], [36, 58]];
    let arms = "", spines = "";
    tips.forEach(([x1, y1], i) => { const [x0, y0] = roots[i]; arms += `M${x0},${y0} L${K.n(x0 + (x1 - x0) * .92)},${K.n(y0 + (y1 - y0) * .92)} `;
      if (!K.mini) for (let u = .3; u < .86; u += .17) { const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, dx = (y1 - y0), dy = -(x1 - x0), l = Math.hypot(dx, dy); spines += `M${K.n(x - dx / l * 1.8)},${K.n(y - dy / l * 1.8)} L${K.n(x + dx / l * 1.8)},${K.n(y + dy / l * 1.8)} `; } });
    const tipDots = tips.map(([x, y]) => K.Co(x + (CX - x) * .06, y - 1.5, K.mini ? 3 : 2.5, TIP, 1.4 * K.m)).join("");
    return `${K.unite([[fin(-1), RD, K.L(`M${60 - 22},26 L${60 - 33},18 M${60 - 22},28.5 L${60 - 35},24`, RIB, 1.2 * K.m, .7)], [fin(1), RD, K.L(`M${60 + 22},26 L${60 + 33},18 M${60 + 22},28.5 L${60 + 35},24`, RIB, 1.2 * K.m, .7)],
        [cloak, RD, `${K.F("M0,84 C30,90 90,90 120,84 V120 H0Z", DK)}${K.L(arms, RIB, 1.7 * K.m, .8)}${K.L(spines, SP, 1.5, .9)}`],
        [mantle, RD, `${K.F("M30,8 C44,2 76,2 90,8 C84,20 72,22 60,22 C48,22 36,20 30,8Z", LT)}${K.skin(40, 80, 14, 52, 4, "#e89aa0", .9)}`]])}
      ${tipDots}
      ${K.glow(40, 30, 1.8, "#bfe6ff", "#eef8ff")}${K.glow(80, 30, 1.8, "#bfe6ff", "#eef8ff")}
      ${K.eye(50, 45, 4.4, "#9fc8ef")}${K.eye(70, 45, 4.4, "#9fc8ef")}${K.blush(42, 55, 3.2)}${K.blush(78, 55, 3.2)}${K.smile(60, 55, 5)}`;
  } };

  // ---- the lanternfish: a small blunt fish with a big eye, big woodblock scales, a forked tail, the little adipose fin,
  // and rows of tiny lights along its tummy and flank ----
  const LANTERN_LIGHTS = [[32, 53.5, 1], [43, 56, 1], [54, 56.2, 1], [65, 53.8, 1], [76, 49.6, .95], [86, 45, .85], [50, 46, .85], [62, 45.4, .85], [74, 42.6, .8], [16, 46, .9]];
  ART.lanternfish = { box: [120, 78], art(K) {
    const B = "M11,40 C11,26 24,19 42,20 C62,21 80,29 92,36 L92,45 C80,51 62,59 42,60 C24,61 11,54 11,40Z", BL = "#7ea3dc", DK = "#5679b6", SV = "#e2ebf6", FIN = "#8fb0dc", BAND = "#b6cdec", SC = "#4d6fae", HI = "#a9c3ea";
    const lights = (K.mini ? LANTERN_LIGHTS.filter((_, i) => i % 2 === 0) : LANTERN_LIGHTS).map(([x, y, k]) => K.glow(x, y, (K.mini ? 2.6 : 2.1) * k, "#8ff3ff", "#f6ffff")).join("");
    return `${K.fin([90, 36], [90, 45], [[100, 24], [110, 15], [116, 20], [109, 34], [106, 40.5], [109, 47], [116, 61], [110, 66], [100, 57]], FIN, { band: BAND, tail: 1 })}
      ${K.fin([38, 21.5], [60, 22.5], [[39, 13], [44, 7], [51, 5], [57, 7], [61, 13], [61.5, 19]], FIN, { band: BAND })}
      ${K.P("M72,28 C73,22 78,20 81,22 C80,25 79,28 79,31Z", FIN, K.FW)}
      ${K.fin([62, 57], [80, 51], [[62, 63], [66, 68], [73, 69], [80, 65], [84, 58], [82, 53]], FIN, { band: BAND })}
      ${K.body(B, BL, `${K.F("M0,2 H110 V30 C80,24 40,22 0,30Z", DK)}${K.F("M0,46 C30,54 70,54 100,42 L100,84 L0,84Z", SV)}${K.clip("M33,0 H110 V84 H33Z", K.scales(34, 92, 18, 60, 3, SC, HI))}${K.lateral([[36, 36], [60, 36], [88, 40]], "#e2ebf6")}`)}
      ${K.outline("M32,26 C36,34 36,46 31,55", 1.9 * K.m)}
      ${K.fin([41, 40.5], [41, 44.5], [[47, 38], [54, 39.5], [57.5, 42.5], [54, 46], [47, 47.5]], "#c4d8f2", { band: "#dfe9f7", open: 1 })}
      ${K.eye(22, 34.5, 3.9, "#d6e4f4")}${K.mouth("M11.5,45 Q17,49 24,46.5")}${K.blush(25, 45, 3)}
      ${lights}`;
  } };

  // ---- the comb jelly: a clear egg with eight rainbow comb rows (the storybook texture for a jelly: no scales), and
  // two long feathery tentacles trailing below ----
  function combjelly(K) {
    const mini = K.mini, BODY = "M46,6 C64,6 74,24 74,42 C74,62 62,74 46,74 C30,74 18,62 18,42 C18,24 28,6 46,6Z";
    // the eight comb rows (four in view): each one solid colour, with little cream comb plates along it
    const ROWS = [[-1, "#f27a98"], [-.45, "#f0b53a"], [.45, "#4fbf78"], [1, "#4a9fe0"]];
    const meridian = (k) => { const out = []; for (let t = .1; t <= .9001; t += .05) { const a = Math.PI * t; out.push([46 + k * Math.sin(a) * 27, 40 - Math.cos(a) * 33]); } return out; };
    const rows = ROWS.map(([k, col]) => { const pts = meridian(k), d = K.sm(pts, false); let plates = "";
      if (!mini) for (let i = 1; i < pts.length - 1; i += 2) plates += K.C(pts[i][0], pts[i][1], .9, K.CREAM, .85);
      return K.L(d, col, mini ? 4.4 : 3.4) + plates; }).join("");
    // the two tentacles: fine, from little pockets on the upper sides, trailing out and back with fine side filaments
    const tent = (x, y, dir) => { const pts = mini ? [[x, y], [x + dir * 10, y + 8], [x + dir * 12, y + 24], [x + dir * 19, y + 40]] : (dir < 0 ? [[x, y], [x - 9, y + 12], [x - 4, y + 38], [x - 12, y + 64], [x - 5, y + 96]] : [[x, y], [x + 9, y + 15], [x + 4, y + 42], [x + 13, y + 68], [x + 7, y + 98]]);
      const Q = K.resample(K.cr(pts, 8), mini ? 5 : 14); let side = "";
      Q.slice(1, -1).forEach((q, i) => { const l = (mini ? 4.6 : 6) - i * .25; side += `M${K.pt(q)} q${K.n(dir * l * .6)},${K.n(l * .15)} ${K.n(dir * l)},${K.n(l * .75)} `; });
      return K.L(side, "#f6b8c8", (mini ? 1.4 : 1.1)) + K.L(K.sm(pts, false), K.INK, 1.4 * K.m + 2.4) + K.L(K.sm(pts, false), "#f6b8c8", 1.4 * K.m); };
    const pocket = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="4" fill="#f6b8c8" stroke="${K.INK}" stroke-width="${K.n(1.2 * K.m)}"/>`;
    return `${tent(23, 36, -1)}${tent(69, 36, 1)}
      ${K.F(BODY, mini ? "#b9e4ec" : "#cdeef2", .92)}${K.clip(BODY, `${K.F("M0,54 C20,64 70,64 92,54 V80 H0Z", mini ? "#a3d6e2" : "#b8e0ea")}${K.C(46, 46, 9, "#f7dbe6", .9)}`)}
      ${rows}${pocket(23, 36)}${pocket(69, 36)}
      ${K.L("M33,16 C37,12 41,10 46,10", K.CREAM, 2.4 * K.m, .95)}
      ${K.outline(BODY, K.OW)}
      ${K.Co(46, 7.5, 2.3, "#ffe58a", 1.4 * K.m)}
      ${K.eye(38.5, 44, 3, "#bfe6ee")}${K.eye(53.5, 44, 3, "#bfe6ee")}${K.blush(33.5, 51, 2.8)}${K.blush(58.5, 51, 2.8)}${K.smile(46, 50.5, 4.4)}`;
  }
  ART.combjelly = { box: [92, 146], art: (K) => combjelly(K), mini: { box: [92, 110], art: (K) => combjelly(K) } };


  // ======================= the API =======================
  const byId = {}; LIST.forEach((e) => { byId[e.id] = e; });
  function add(map) { Object.keys(map || {}).forEach((id) => { const a = map[id];
    // a later file may bring a friend's data with its drawing (a: { data: { group, tier, zone, size, name, fact, w? } }): it joins the end of LIST
    if (!byId[id] && a && a.data) { const e = Object.assign({ id }, a.data); LIST.push(e); byId[id] = e; }
    if (!byId[id]) { if (window.console) console.warn("MUSEUM_DEEP: no data entry for", id); return; } if (a && typeof a.art === "function" && Array.isArray(a.box)) ART[id] = a; }); }
  const has = (id) => !!ART[id];
  const pick = (id, mini) => { const a = ART[id]; return a ? (mini && a.mini ? a.mini : a) : null; };
  const box = (id, mini) => { const a = pick(id, mini); return a ? a.box.slice() : [120, 90]; };
  const M = 4;   // a small margin all round, for the outline
  // a silhouette: every fill and stroke one soft colour
  const ghostOf = (s, col) => s.replace(/(fill|stroke)="(#[0-9a-fA-F]{3,6}|none)"/g, (m, k, c) => (c === "none" ? m : `${k}="${col}"`)).replace(/ opacity="[\d.]+"/g, "");
  function inner(id, o = {}) {
    const a = pick(id, o.mini); if (!a) return "";
    const SK = window.SEA_KIT;
    let s = a.art(SK ? SK.hand({ mini: !!o.mini }) : null);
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
  const kit = { INK, CREAM, CH, SW, n, P, D, Ln, C, Co, eye, cheek, smile, clip, spark, scales, body, fan, pec, gill, glow, halo, limb, dots, teeth, teethOn, smooth, lobe, band };
  kit.story = window.SEA_KIT || null;   // the house sea style's kit (house/js/sea-kit.js): art(K) gets K = kit.story.hand({ mini })
  window.MUSEUM_DEEP = { list: LIST, ready, get: (id) => byId[id] || null, has, box, draw, inner, add, kit, TIERS, ZONES, SIZES, MARGIN: M };
})();
