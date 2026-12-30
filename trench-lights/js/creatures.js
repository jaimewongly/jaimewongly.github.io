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
  // where it lives in the aquarium: twilight (200-1000 m), midnight (1000-4000 m), trench (the deep floor and its vents).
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
  ];
  const TIERS = { common: { w: 6, name: "Common" }, uncommon: { w: 3, name: "Uncommon" }, rare: { w: 1, name: "Rare" } };
  const ZONES = [{ id: "twilight", name: "The Twilight Zone" }, { id: "midnight", name: "The Midnight Zone" }, { id: "trench", name: "The Trench" }];
  // how wide each size class shows in the aquarium (scene units; the creature's own box keeps its height)
  const SIZES = { small: 64, medium: 92, large: 132, long: 210 };

  // ======================= group 0's drawings =======================
  const ART = {};

  // ---- the anglerfish: round, dark plum, a neat toothy grin and a glowing lantern on a rod ----
  // Teeth sit ON the jaw lines and follow their curve (Jaime, 12-30: the old ones were set at an angle to the mouth).
  ART.anglerfish = { box: [122, 108], art() {
    const B = "M22,64 C20,42 38,28 62,28 C86,28 102,42 104,60 C106,80 88,96 62,96 C40,96 24,84 22,64Z", PL = "#8c6c9c", DK = "#6c5080", LT = "#c7aed0", RIB = "#5a3f6c";
    const UP = [[21, 57], [30, 62], [44, 63], [56, 58]], LO = [[56, 58], [54, 76], [40, 86], [25, 80]];
    const mouth = `M21,57 C30,62 44,63 56,58 C54,76 40,86 25,80 C19,74 18,64 21,57Z`;
    return `${halo(20, 16, 9, "#ffe9a0", 2, .16)}
      ${fan([102, 54], [102, 68], [[112, 44], [119, 50], [121, 61], [119, 72], [112, 78]], PL, RIB, { band: LT, dip: -.25, tail: 1 })}
      ${fan([64, 29], [86, 34], [[66, 19], [72, 15], [79, 17], [86, 24]], PL, RIB, { dip: -.2 })}
      ${fan([74, 94], [88, 88], [[74, 102], [81, 105], [89, 99]], PL, RIB, { dip: -.2 })}
      ${body(B, PL, `${D("M0,10 H120 V42 C90,38 50,36 0,46Z", DK)}${D("M0,74 C30,90 80,92 110,76 L110,110 L0,110Z", LT)}${C(78, 48, 2, "#a789b4")}${C(88, 58, 1.6, "#a789b4")}${C(70, 40, 1.4, "#a789b4")}${C(92, 46, 1.4, "#a789b4")}`)}
      ${P(mouth, "#4b2f4a", 2.6)}${clip(mouth, `${D("M20,74 C30,80 44,80 56,70 L56,92 L20,92Z", "#e98a9a")}`)}
      ${teethOn(UP, 6, 5.4, [38, 70], { from: .1, to: .9 })}${teethOn(LO, 6, 5, [36, 66], { from: .14, to: .9 })}
      <path d="${mouth}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      ${pec(70, 68, LT, RIB, 1.05)}
      ${limb("M52,30 C50,14 38,6 26,11", "#a88cb4", 2.4)}
      ${glow(21, 15, 5.2, "#ffe58a", "#fff6c8")}${Co(21, 15, 4.6, "#ffd24a", 2)}${C(19.6, 13.4, 1.4, CREAM)}
      ${eye(42, 45, 1.05, true)}${cheek(57, 53, 3.6)}`;
  } };

  // ---- the coelacanth: the living fossil, the showpiece. A deep steely blue with irregular pale flecks, a sheen of teal
  // and violet, fleshy lobed fins like little legs rimmed in bronze-gold, and its three-lobed tail (Jaime, 12-30: make
  // it a beauty, not "a blue polka-dot fish"). ----
  const COEL_FLECKS = [[52, 36, 1.05, 20], [70, 48, .8, -30], [84, 34, .95, 50], [96, 52, .75, 10], [110, 40, .85, -50], [124, 50, .6, 30], [62, 58, .6, 70],
    [44, 48, .55, -10], [78, 60, .5, 40], [104, 30, .5, 0], [132, 42, .45, -20], [90, 44, .4, 60], [118, 58, .42, 15], [58, 46, .38, -40]];
  function coelacanth(mini) {
    const B = "M8,46 C10,32 30,23 58,23 C92,23 120,31 142,39 L142,55 C120,62 92,69 58,69 C30,69 10,60 8,46Z";
    const BL = "#3b67ad", DK = "#264985", LT = "#7fa1d6", SP = "#d9e4f2", RIB = "#1f3d72", FIN = "#4a77bb", GOLD = "#e3ad4c", TEAL = "#5cc6c4", VIO = "#9d88dc";
    // an irregular fleck: a lumpy little blot, each one turned and stretched its own way (not round spots)
    const fleck = ([x, y, s, r], i) => { const a = 1 + (i % 3) * .22; return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${n(s * a * .8)} ${n(s * .8)})">${D(smooth([[-5, .4], [-3, -2.6], [.6, -1.8], [3.4, -2.8], [5.6, -.6], [3, 2], [-.4, 1.4], [-3.6, 2.6]]), SP, .9)}${C(7.5, -2.5, 1.1, SP, .8)}${i % 2 ? C(-6.5, 3, .9, SP, .8) : ""}</g>`; };
    const flecks = (mini ? COEL_FLECKS.slice(0, 6).map(([x, y, s, r]) => [x, y, s * 1.35, r]) : COEL_FLECKS).map(fleck).join("");
    // the three-lobed tail: an upper and a lower lobe, and the little middle lobe on its own fleshy stalk between them
    const tail = `<g class="mf-tail" style="transform-origin:140px 47px">
      ${fan([138, 38], [142, 46], [[150, 22], [158, 24], [164, 33], [160, 41]], FIN, RIB, { band: LT, dip: -.22, edge: GOLD })}
      ${fan([142, 48], [138, 56], [[160, 53], [164, 61], [158, 70], [150, 72]], FIN, RIB, { band: LT, dip: -.22, edge: GOLD })}
      ${lobe(139, 47, 0, 16, 8, BL, FIN, RIB, { fan: 11, spread: 6, edge: GOLD })}</g>`;
    return `${tail}
      ${fan([56, 24], [76, 25], [[58, 12], [64, 7], [72, 8], [78, 14]], FIN, RIB, { dip: -.2, edge: GOLD })}
      ${lobe(112, 33, -40, 12, 10, BL, FIN, RIB, { fan: 13, spread: 9, edge: GOLD })}
      ${lobe(116, 61, 36, 12, 10, BL, FIN, RIB, { fan: 13, spread: 9, edge: GOLD })}
      ${lobe(86, 65, 62, 12, 10, BL, FIN, RIB, { fan: 13, spread: 9, edge: GOLD })}
      ${body(B, BL, `${D("M0,8 H150 V33 C110,29 60,27 0,37Z", DK)}${D("M0,56 C40,66 100,66 150,52 L150,90 L0,90Z", LT)}
        ${D("M30,41 C60,37 100,38 146,43 L146,46.5 C100,42 60,41 30,45Z", TEAL, .55)}${D("M30,53 C70,56 110,54 146,49 L146,51.5 C110,57 70,59 30,56Z", VIO, .5)}
        ${mini ? "" : scales(40, 142, 30, 64, "#2f5797", 3.4)}${flecks}
        ${D("M3,16 H34 C38,30 38,60 32,76 H3Z", BL)}${D("M3,16 H34 C35,24 36,28 36.5,34 C26,32 14,33 3,36Z", DK)}${D("M3,56 C14,62 26,64 34,63 L32,76 H3Z", LT)}${D("M12,38 C18,35 26,35 34,37 L34,39.5 C26,38 18,38 12,41Z", TEAL, .5)}`)}
      ${gill(34, 30, 62, RIB)}
      ${lobe(46, 56, 44, 13, 11, BL, FIN, RIB, { fan: 15, spread: 10, edge: GOLD })}
      ${eye(21, 41, mini ? 1.75 : 1.4, "#f3d27a")}${cheek(25, 53, mini ? 4.6 : 3.8)}${smile(13, 53, 4.4)}`;
  }
  ART.coelacanth = { box: [176, 92], art: () => coelacanth(false), mini: { box: [176, 92], art: () => coelacanth(true) } };

  // ---- the oarfish: a long silver ribbon in a graceful S, a red fin all down its back, a red crest flowing back like a
  // mane, two long oars, and a rounded head with a small mouth (no beak: Jaime, 12-30) ----
  // len: body length; amp, waves: the S (waves = how many whole bends along it); cy: the middle line.
  function oarfish(len, amp, waves, cy, o = {}) {
    const L0 = 22, H0 = o.h0 || 19, N = 56;
    const yAt = (u) => cy - amp * Math.cos(2 * Math.PI * waves * u), slope = (u) => amp * 2 * Math.PI * waves * Math.sin(2 * Math.PI * waves * u) / len;
    const half = (u) => u < .08 ? H0 * (.9 + .1 * u / .08) : u < .6 ? H0 * (1 - .12 * (u - .08) / .52) : H0 * .88 * (1 - Math.pow((u - .6) / .4, 1.35)) + .9;
    // a point along the spine (u 0..1), offset by d along its normal (d < 0 is the back, d > 0 the belly)
    const at = (u, d = 0) => { const x = L0 + u * len, y = yAt(u), s = slope(u), k = Math.sqrt(1 + s * s); return [x - s * d / k, y + d / k]; };
    const tan = (u) => { const s = slope(u), k = Math.sqrt(1 + s * s); return [1 / k, s / k]; };
    const top = [], bot = [];
    for (let i = 1; i <= N; i++) { const u = i / N; top.push(at(u, -half(u))); bot.push(at(u, half(u))); }
    // the rounded head: a half-ellipse round the front, no snout
    const R = half(0), [hx, hy] = at(0), [tx, ty] = tan(0), cap = [];
    for (let j = 1; j < 12; j++) { const f = Math.PI * j / 12, a = Math.sin(f) * R * 1.05, b = Math.cos(f) * R; cap.push([hx - tx * a + ty * b, hy - ty * a - tx * b]); }
    const tip = at(1.012, 0);
    const outline = smooth([at(0, -R)].concat(top.slice(0, -1), [tip], bot.slice(0, -1).reverse(), [at(0, R)], cap.slice().reverse()), true);
    // the long red fin all down the back, from behind the crest to the tail, with its rays
    const fu0 = .05, fh = (u) => 11 * (1 - .5 * u);
    const fb = [], ft = []; for (let i = 0; i <= 50; i++) { const u = fu0 + (1 - fu0) * i / 50; fb.push(at(u, -half(u) + 1)); ft.push(at(u, -half(u) - fh(u))); }
    const fin = smooth(fb.concat([tip], ft.slice().reverse()), true);
    let rays = ""; fb.forEach((p, i) => { if (o.mini && i % 2) return; const q = ft[i]; rays += `M${n(p[0])},${n(p[1])} L${n(p[0] + (q[0] - p[0]) * .86)},${n(p[1] + (q[1] - p[1]) * .86)} `; });
    // the crest: long red rays rising from the head and sweeping back like a mane, a soft web between them
    const crest = [], web = [];
    const RAYS = o.mini ? [[0, 24, 26], [.07, 30, 34], [.14, 29, 40], [.21, 22, 42]] : [[0, 28, 34], [.035, 36, 44], [.07, 39, 54], [.105, 35, 62], [.14, 27, 66]];
    RAYS.forEach(([u, up, back]) => { const [x0, y0] = at(u, -half(u) + 1.5), x1 = x0 + back * .5, y1 = y0 - up, x2 = x0 + back, y2 = y0 - up * .72;
      crest.push(`M${n(x0)},${n(y0)} C${n(x0 - 3)},${n(y0 - up * .6)} ${n(x1 - 6)},${n(y1)} ${n(x1 + 2)},${n(y1 + 1)} S${n(x2 - 4)},${n(y2 - 5)} ${n(x2)},${n(y2)}`);
      web.push([x1 + 1, y1 + 3]); });
        const tips = RAYS.map(([u, up, back]) => { const [x0, y0] = at(u, -half(u) + 1.5); return Co(x0 + back, y0 - up * .72, 2.6, "#f6a08c", 1.6); }).join("");
    // the oars: two long rays from under the head, trailing back with a little paddle on each
    const oar = (u, dx, dy, k) => { const [x0, y0] = at(u, half(u) - 1.5), x1 = x0 + dx, y1 = y0 + dy;
      return limb(`M${n(x0)},${n(y0)} C${n(x0 + dx * .15)},${n(y0 + dy * .75)} ${n(x0 + dx * .6)},${n(y1 + 3)} ${n(x1)},${n(y1)}`, "#ec6a52", 1.8)
        + `<ellipse cx="${n(x1 + 3.6 * k)}" cy="${n(y1 - .6)}" rx="${n(5 * k)}" ry="${n(2.7 * k)}" fill="#f38d78" stroke="${INK}" stroke-width="1.8" transform="rotate(-8 ${n(x1)} ${n(y1)})"/>`; };
    // its markings: soft wavy streaks across the silver and a few spots, following the curve
    let marks = "", spots = "";
    const step = o.mini ? .11 : .045;
    for (let u = .12; u < .9; u += step) { const h = half(u), a = at(u, -h * .72), m = at(u, 0), b = at(u, h * .72), [ox, oy] = tan(u); marks += `M${n(a[0])},${n(a[1])} Q${n(m[0] + ox * 4)},${n(m[1] + oy * 4 - h * .36)} ${n(m[0])},${n(m[1])} Q${n(m[0] - ox * 4)},${n(m[1] - oy * 4 + h * .36)} ${n(b[0])},${n(b[1])} `; }
    if (!o.mini) for (let u = .15; u < .86; u += .09) { const p = at(u, half(u) * .42), q = at(u + .025, -half(u) * .26); spots += C(p[0], p[1], 1.6, "#8299b6") + C(q[0], q[1], 1.2, "#8299b6"); }
    // the darker silver along the back, as a band clipped inside
    const backD = smooth([at(0, -R - 4)].concat(top.map((p, i) => at((i + 1) / N, -half((i + 1) / N) - 4)), [tip], top.slice().reverse().map((p, i) => at((N - i) / N, -half((N - i) / N) * .25)), [at(0, -R * .3)]), true);
    const eyeP = at(.022, -R * .18), mouthP = at(0, R * .5), cheekP = at(.04, R * .45);
    const mx = mouthP[0] - R * .62, my = mouthP[1];
    return `${crest.map((d) => limb(d, "#ec6a52", 2.4)).join("")}${tips}
      ${P(fin, "#ec6a52", 2.4)}${Ln(rays, "#c4473c", 1.3)}
      ${oar(.03, o.mini ? 30 : 46, o.mini ? 18 : 26, 1)}${oar(.045, o.mini ? 22 : 34, o.mini ? 13 : 18, .85)}
      ${body(outline, "#e6edf4", `${D(backD, "#c3d1e2")}${Ln(marks, "#9aaec8", 1.6)}${spots}`)}
      ${eye(eyeP[0], eyeP[1], o.mini ? 1.6 : 1.5)}${cheek(cheekP[0], cheekP[1] + 1, 4)}${smile(mx + 2.6, my - .6, 4)}`;
  }
  // the museum plate: a long graceful S; the bubble's miniature: shorter, one deeper bend
  ART.oarfish = { box: [336, 130], art: () => oarfish(300, 17, 1.25, 84), mini: { box: [140, 112], art: () => oarfish(108, 14, .8, 74, { mini: 1 }) } };

  // ---- the barreleye: a clear dome over its head, and inside it one big green tube eye looking up through it like a
  // skylight. Below it is only its nose and mouth (Jaime, 12-30: the old one read as two eyes). ----
  ART.barreleye = { box: [124, 98], art() {
    const B = "M12,66 C12,56 22,50 38,50 C62,50 84,56 100,62 L100,72 C84,78 62,84 38,84 C22,84 12,76 12,66Z", BR = "#8a6c5c", DK = "#6d5446", LT = "#c29f88", FIN = "#d6e9ee", RIB = "#9cbcc6";
    const dome = "M14,58 C10,36 22,16 42,14 C60,12 74,26 76,44 C76,50 74,54 70,57 C52,53 30,53 14,58Z";
    // the tube eye: a green barrel standing up, its bright lens on top, the cast's eye inside looking up
    const ex = 40, ey = 26, ew = 17, eh = 29;
    const tube = `M${ex - ew / 2},${ey + eh} L${ex - ew / 2},${ey + 5} C${ex - ew / 2},${ey - 3} ${ex + ew / 2},${ey - 3} ${ex + ew / 2},${ey + 5} L${ex + ew / 2},${ey + eh}Z`;
    return `${fan([98, 62], [98, 72], [[108, 52], [116, 56], [119, 67], [116, 78], [108, 82]], FIN, RIB, { band: "#eef7f8", dip: -.25, tail: 1 })}
      ${fan([66, 52], [84, 56], [[70, 40], [77, 37], [84, 41], [88, 50]], FIN, RIB, { dip: -.2 })}
      ${fan([62, 81], [80, 77], [[60, 92], [69, 96], [80, 91], [86, 82]], FIN, RIB, { dip: -.2 })}
      ${body(B, BR, `${D("M0,40 H110 V60 C80,58 40,56 0,58Z", DK)}${D("M0,74 C30,84 70,84 104,70 L104,96 L0,96Z", LT)}${scales(46, 98, 60, 78, DK, 3.2)}`)}
      ${fan([44, 66], [44, 72], [[60, 70], [72, 80], [74, 90], [62, 90], [50, 82]], FIN, RIB, { band: "#eef7f8", dip: -.2 })}
      ${P(tube, "#6fc77e", 2.4)}${clip(tube, `${D(`M${ex - ew / 2 - 2},${ey + 18} H${ex + ew / 2 + 2} V${ey + eh + 2} H${ex - ew / 2 - 2}Z`, "#57ad69")}${Ln(`M${ex - ew / 2 + 3},${ey + 9} V${ey + eh - 2}`, "#a8eaa4", 2)}`)}
      ${P(`M${ex - ew / 2 + 1},${ey + 4.5} C${ex - ew / 2 + 1},${ey - 4} ${ex + ew / 2 - 1},${ey - 4} ${ex + ew / 2 - 1},${ey + 4.5} C${ex + 3},${ey + 7} ${ex - 3},${ey + 7} ${ex - ew / 2 + 1},${ey + 4.5}Z`, "#c8f5a6", 1.8)}
      ${eye(ex + 1, ey + 9, 1.15, "#eaffd8")}
      ${D(dome, "#e3f6f8", .42)}${Ln("M21,34 C25,24 32,19 40,18", CREAM, 2.6, .9)}${Ln("M64,24 C68,28 70,32 71,36", CREAM, 1.8, .6)}
      <path d="${dome}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      ${cheek(27, 69, 3.6)}${smile(16, 70, 4)}`;
  } };

  // ---- the dumbo octopus: ONE soft peach body (Jaime, 12-30: not "a fish attached to a fish"): a round mantle that
  // flows down and flares into the webbed skirt of its arms like an umbrella, with its two ear fins on the mantle ----
  ART.dumbo = { box: [120, 108], art() {
    const PE = "#f6b29a", DK = "#e48c74", LT = "#ffd8c6", RIB = "#d27460", CX = 60, CY = 60;
    const tips = [[108, 84], [94, 96], [77, 102], [60, 104], [43, 102], [26, 96], [12, 84]];
    let skirt = ""; for (let i = 1; i < tips.length; i++) { const a = tips[i - 1], b = tips[i], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; skirt += ` Q${n(m[0] + (CX - m[0]) * .22)},${n(m[1] + (CY - m[1]) * .22)} ${b}`; }
    const shape = `M60,8 C79,8 91,22 91,40 C91,48 89,53 91,58 C98,65 105,74 108,84${skirt} C15,74 22,65 29,58 C31,53 29,48 29,40 C29,22 41,8 60,8Z`;
    // the arms inside the web, like the ribs of an umbrella, each from under the mantle to its tip, dotted with cirri
    const roots = [[86, 60], [78, 63], [68, 65], [60, 66], [52, 65], [42, 63], [34, 60]];
    let arms = "", cirri = "";
    tips.forEach(([x1, y1], i) => { const [x0, y0] = roots[i], cx = x0 + (x1 - x0) * .2, cy = y0 + (y1 - y0) * .6;
      arms += `M${x0},${y0} Q${n(cx)},${n(cy)} ${n(x1 + (x0 - x1) * .06)},${n(y1 - 3)} `;
      for (let u = .3; u < .9; u += .2) { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c2 = u * u; cirri += C(a * x0 + b * cx + c2 * x1, a * y0 + b * cy + c2 * (y1 - 3), 1.3, LT); } });
    const curl = (x, y, dir) => limb(`M${x},${y - 4} c${dir * .5},5 ${dir * 4},8 ${dir * 7},5 c${dir * 1.6},-2 ${dir * .2},-4.6 ${dir * -2},-3.4`, PE, 2);
    const ear = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s} 1)">${P("M2,2 C-4,-12 -18,-19 -27,-12 C-33,-5 -26,8 -10,9 C-4,9 0,6 2,2Z", PE, 2.6)}${D("M-6,-3 C-12,-10 -20,-13 -24,-10 C-21,-4 -14,0 -6,-3Z", LT)}${Ln("M-3,1 L-21,-7 M-4,4 L-23,1 M-2,-2 L-15,-12", RIB, 1.4)}</g>`;
    return `${curl(108, 84, 1)}${curl(94, 96, 1)}${curl(77, 102, 1)}${curl(43, 102, -1)}${curl(26, 96, -1)}${curl(12, 84, -1)}
      ${ear(35, 32, 1)}${ear(85, 32, -1)}
      ${body(shape, PE, `${D("M0,82 C30,94 90,94 120,82 V110 H0Z", DK)}${D("M26,8 C40,0 80,0 94,8 C88,22 76,28 60,28 C44,28 32,22 26,8Z", LT)}
        ${Ln(arms, RIB, 1.7)}${cirri}${C(47, 22, 2.4, "#ffe6d8")}${C(70, 19, 1.8, "#ffe6d8")}${C(59, 31, 1.4, "#ffe6d8")}`)}
      ${eye(50, 46, 1.05)}${eye(70, 46, 1.05)}${cheek(43, 53, 3.4)}${cheek(77, 53, 3.4)}${smile(60, 52, 5)}`;
  } };

  // ---- the vampire squid: ONE deep red body (Jaime, 12-30: well joined): a tall mantle with two little ear fins that
  // flares into a cloak of webbed arms, dark at their tips, pale soft spines inside; big blue eyes ----
  function vampiresquid(mini) {
    const RD = mini ? "#c95a64" : "#b04a58", DK = "#84303f", LT = "#d97a80", TIP = "#3f2433", RIB = "#7a2a38", CX = 60, CY = 58;
    const tips = [[114, 94], [98, 106], [79, 112], [60, 114], [41, 112], [22, 106], [6, 94]];
    let cape = ""; for (let i = 1; i < tips.length; i++) { const a = tips[i - 1], b = tips[i], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; cape += ` Q${n(m[0] + (CX - m[0]) * .3)},${n(m[1] + (CY - m[1]) * .3)} ${b}`; }
    const shape = `M60,5 C73,5 81,20 81,38 C81,47 80,52 83,57 C96,64 108,78 114,94${cape} C12,78 24,64 37,57 C40,52 39,47 39,38 C39,20 47,5 60,5Z`;
    const roots = [[80, 60], [74, 63], [67, 65], [60, 66], [53, 65], [46, 63], [40, 60]];
    let arms = "", spines = "";
    tips.forEach(([x1, y1], i) => { const [x0, y0] = roots[i], cx = x0 + (x1 - x0) * .25, cy = y0 + (y1 - y0) * .62;
      arms += `M${x0},${y0} Q${n(cx)},${n(cy)} ${x1},${y1} `;
      for (let u = .32; u < .86; u += .17) { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c2 = u * u, x = a * x0 + b * cx + c2 * x1, y = a * y0 + b * cy + c2 * y1; spines += `M${n(x - 1.8)},${n(y - .4)} L${n(x + 1.8)},${n(y + .4)} `; } });
    const dark = tips.map(([x, y]) => C(x + (CX - x) * .04, y - 2, 7, TIP)).join("");
    const fin = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s} 1)">${P("M2,2 C-3,-8 -14,-13 -19,-7 C-22,0 -13,7 2,5Z", RD, 2.4)}${Ln("M-1,1 L-13,-5 M-1,3 L-14,0", RIB, 1.3)}</g>`;
    return `${fin(42, 20, 1)}${fin(78, 20, -1)}
      ${body(shape, RD, `${D("M0,86 C30,96 90,96 120,86 V120 H0Z", DK)}${dark}${D("M30,5 C44,-2 76,-2 90,5 C84,18 72,22 60,22 C48,22 36,18 30,5Z", LT)}
        ${Ln(arms, RIB, 1.8)}${mini ? "" : Ln(spines, "#f3d6d2", 1.6)}${C(51, 15, 1.8, "#e89aa0")}${C(68, 13, 1.5, "#e89aa0")}${C(60, 30, 1.4, "#e89aa0")}`)}
      ${glow(41, 27, 1.8, "#bfe6ff", "#eef8ff")}${glow(79, 27, 1.8, "#bfe6ff", "#eef8ff")}
      ${C(51, 45, mini ? 7 : 5.8, "#9fc8ef")}${C(69, 45, mini ? 7 : 5.8, "#9fc8ef")}${eye(51, 45, mini ? 1.4 : 1.15)}${eye(69, 45, mini ? 1.4 : 1.15)}${cheek(44, 54, 3.2)}${cheek(76, 54, 3.2)}${smile(60, 54, 4.6)}`;
  }
  ART.vampiresquid = { box: [120, 118], art: () => vampiresquid(false), mini: { box: [120, 118], art: () => vampiresquid(true) } };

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
  const kit = { INK, CREAM, CH, SW, n, P, D, Ln, C, Co, eye, cheek, smile, clip, spark, scales, body, fan, pec, gill, glow, halo, limb, dots, teeth, teethOn, smooth, lobe, band };
  window.MUSEUM_DEEP = { list: LIST, ready, get: (id) => byId[id] || null, has, box, draw, inner, add, kit, TIERS, ZONES, SIZES, MARGIN: M };
})();
