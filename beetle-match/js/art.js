/* Beetle Match: the pictures. Flat fills, the one house brown outline (#7a4e32), no gradients, gloss or blur.
 *
 *   ART.load()            reads img/beetles.json and the drawings it lists (the artist's, all in img/art-pack.json), resolves when ready (never rejects)
 *   ART.beetles()         [{ id, name, line }] every beetle there is: the artist's, else the stand-ins drawn here
 *   ART.beetle(id)        an <svg> string of one beetle, head up, in a square box
 *   ART.covers()          the hiding-spot ids (leaf, rock, log, mushroom, ... from the art when it has them)
 *   ART.cover(id)         an <svg> string of one hiding spot
 *   ART.tiles(), ART.tile(id), ART.ornament(), ART.favicon(), ART.wings()
 *
 * The artist's art: img/beetles.json lists the beetles ({ id, name, line, svg }), img/covers.json the hiding spots
 * ("covers"), the ground tiles under them ("tiles") and the forest-floor backdrops (used straight from css/style.css).
 * Every drawing is a 200 x 200 square; a beetle and a cover each sit on top of a tile. New beetles drop straight in:
 * add them to beetles.json, no code to change (then run tools/pack_art.py so they ride in the one-file pack). The stand-ins drawn below are only for when the art can't load.
 */
window.ART = (() => {
  "use strict";
  const O = "#7a4e32", CREAM = "#fffaf3", PINK = "#ffb0c0";
  let n = 0;
  const uid = (p) => p + (++n).toString(36);
  const f1 = (v) => (Math.round(v * 10) / 10).toString();

  // ---------------- the stand-in beetles (until the artist's drawings land) ----------------
  // shape: R half-width, L half-length of the wing cases; c shell, c2 pattern, p the shield behind the head (pronotum)
  const PH = [
    { id: "golden", name: "Golden beetle", line: "Shines like a little sun on a leaf.", R: 25, L: 22, c: "#ffd45e", c2: "#fff1a8", p: "#f5c242", pat: "shine", horn: "", ant: "club" },
    { id: "stag", name: "Stag beetle", line: "Big jaws, gentle heart. Loves a mossy log.", R: 22, L: 24, c: "#b8693f", c2: "#d48a5c", p: "#a85d36", pat: "shine", horn: "stag", ant: "elbow" },
    { id: "atlas", name: "Atlas beetle", line: "Three horns, and strong enough to carry the sky.", R: 26, L: 23, c: "#6f6aa8", c2: "#8f8bc4", p: "#5f5a98", pat: "shine", horn: "atlas", ant: "club" },
    { id: "goliath", name: "Goliath beetle", line: "One of the biggest beetles there is. Very polite.", R: 27, L: 24, c: "#fff1d6", c2: "#9a6a45", p: "#fff1d6", pat: "goliath", horn: "y", ant: "club" },
    { id: "jewel", name: "Rainbow jewel beetle", line: "Every colour of the rainbow, in tidy rows.", R: 18, L: 28, c: "#7fd3c8", c2: "#ffb0c0", p: "#9bd583", pat: "rainbow", horn: "", ant: "short" },
    { id: "scarab", name: "Scarab beetle", line: "A turquoise treasure with a rake for a nose.", R: 27, L: 21, c: "#5ec4b6", c2: "#9fe3d8", p: "#4fb3a5", pat: "shine", horn: "rake", ant: "fan" },
    { id: "ladybird", name: "Ladybird", line: "Seven spots, and every one is lucky.", R: 27, L: 20, c: "#ff7a6b", c2: O, p: "#5a4636", pat: "spots", horn: "", ant: "short" },
    { id: "ironclad", name: "Ironclad beetle", line: "Armour like a little tank. Nothing worries it.", R: 25, L: 25, c: "#a9b5c6", c2: "#cfd8e3", p: "#94a1b4", pat: "knobs", horn: "", ant: "short" },
    { id: "rhino", name: "Rhinoceros beetle", line: "One tall horn for pushing sticks out of the way.", R: 26, L: 24, c: "#c98a4e", c2: "#e0aa72", p: "#b97a40", pat: "shine", horn: "rhino", ant: "short" },
    { id: "hercules", name: "Hercules beetle", line: "The longest horn in the forest, and proud of it.", R: 25, L: 24, c: "#e8d27a", c2: "#8a6a55", p: "#5a4636", pat: "freckles", horn: "hercules", ant: "short" },
    { id: "rosalia", name: "Rosalia longhorn", line: "Sky blue, with feelers longer than its body.", R: 17, L: 27, c: "#8fc6f0", c2: "#4f6f9a", p: "#8fc6f0", pat: "patches", horn: "", ant: "long" },
    { id: "firefly", name: "Firefly", line: "Its tail lights up the garden at bedtime.", R: 18, L: 26, c: "#6d6a7e", c2: "#ffe27a", p: "#ffad5c", pat: "tip", horn: "", ant: "short" },
    { id: "violin", name: "Violin beetle", line: "Flat as a leaf, shaped like a little fiddle.", R: 33, L: 22, c: "#e3c79a", c2: "#c9a46a", p: "#b88d55", pat: "violin", horn: "", ant: "long" },
    { id: "weevil", name: "Blue weevil", line: "A long nose for sniffing out the sweetest leaves.", R: 22, L: 22, c: "#7fb8e6", c2: "#d6ecff", p: "#6aa6d6", pat: "dots", horn: "snout", ant: "short" },
    { id: "tiger", name: "Tiger beetle", line: "The fastest runner on the forest floor.", R: 20, L: 25, c: "#7cc46a", c2: "#fff1d6", p: "#6ab35a", pat: "commas", horn: "", ant: "long" },
    { id: "chafer", name: "Rose chafer", line: "Green as a new leaf. Naps in roses.", R: 24, L: 23, c: "#79c98a", c2: "#b4e6be", p: "#68b879", pat: "flecks", horn: "", ant: "fan" },
    { id: "harlequin", name: "Harlequin beetle", line: "Dressed for a party, with very long arms.", R: 21, L: 27, c: "#ff9a4d", c2: "#5a4636", p: "#ff7a6b", pat: "zigzag", horn: "", ant: "long" },
    { id: "tortoise", name: "Golden tortoise beetle", line: "Wears a clear little shell like a raincoat.", R: 30, L: 22, c: "#ffd45e", c2: "#fff4d6", p: "#ffc94a", pat: "rim", horn: "", ant: "short" },
    { id: "jewel-pink", name: "Pink jewel beetle", line: "Sparkly pink, like a sweet in a wrapper.", R: 18, L: 27, c: "#ff9fb2", c2: "#ffd1dc", p: "#f08aa0", pat: "shine", horn: "", ant: "short" },
    { id: "giraffe", name: "Giraffe weevil", line: "A very long neck for a very small beetle.", R: 20, L: 20, c: "#ff7a6b", c2: "#ffb0a6", p: "#5a4636", pat: "shine", horn: "neck", ant: "short" },
    { id: "frog", name: "Frog-legged beetle", line: "Big back legs, and a shimmer of every colour.", R: 22, L: 24, c: "#c7a6f0", c2: "#9bd583", p: "#b391e3", pat: "shine", horn: "", ant: "short", bigLegs: true },
    { id: "minty", name: "Mint leaf beetle", line: "Lives on the mint and smells like it too.", R: 24, L: 21, c: "#5fb3a0", c2: "#ffd45e", p: "#4ea290", pat: "lines", horn: "", ant: "short" },
    { id: "unicorn", name: "Unicorn beetle", line: "One little horn, and a lot of imagination.", R: 24, L: 23, c: "#f5efe0", c2: "#c7a6f0", p: "#efe5cf", pat: "spots", horn: "uni", ant: "club" },
    { id: "acorn", name: "Acorn weevil", line: "Plants a tiny oak tree, one acorn at a time.", R: 21, L: 21, c: "#c99560", c2: "#e8b77e", p: "#b8854f", pat: "flecks", horn: "acorn", ant: "short" },
  ];

  function shell(b, id) {
    const R = b.R, L = b.L, cy = 63, top = cy - L, py = top + 5, hy = py - 12;
    const st = `stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    let s = "";
    // legs: three a side, round caps, behind everything
    const legs = [[-5, 3, -10, 14, -9, 18, -17], [cy - 4, 0.9, 0, 12, -1, 17, 7], [cy + L * 0.45, 0.72, 0, 11, 7, 14, 17]];
    for (const sd of [-1, 1]) legs.forEach(([y, k, dy0, x1, y1, x2, y2], i) => {
      const yy = i === 0 ? py + 4 : y, xr = i === 0 ? R * 0.55 : R * k, big = b.bigLegs && i === 2 ? 1.5 : 1;
      s += `<path d="M${f1(50 + sd * xr)} ${f1(yy)} l${f1(sd * x1 * big)} ${f1(y1 * big)} l${f1(sd * (x2 - x1) * big)} ${f1((y2 - y1) * big)}" fill="none" ${st} stroke-width="${b.bigLegs && i === 2 ? 4.5 : 3.2}"/>`;
    });
    // feelers
    for (const sd of [-1, 1]) {
      const x0 = 50 + sd * 5, y0 = hy - 4;
      if (b.ant === "long") s += `<path d="M${x0} ${y0} C${50 + sd * 14} ${y0 - 14} ${50 + sd * 26} ${y0 - 10} ${50 + sd * 34} ${f1(Math.max(4, y0 - 26))}" fill="none" ${st} stroke-width="2.6"/>`;
      else if (b.ant === "club") s += `<path d="M${x0} ${y0} Q${50 + sd * 10} ${y0 - 10} ${50 + sd * 15} ${y0 - 13}" fill="none" ${st} stroke-width="2.6"/><circle cx="${50 + sd * 15.5}" cy="${y0 - 13.5}" r="3.3" fill="${b.c}" ${st} stroke-width="2.4"/>`;
      else if (b.ant === "fan") s += `<path d="M${x0} ${y0} L${50 + sd * 12} ${y0 - 9}" fill="none" ${st} stroke-width="2.6"/><path d="M${50 + sd * 11} ${y0 - 9} l${sd * 6} -4 M${50 + sd * 11} ${y0 - 9} l${sd * 7} 0 M${50 + sd * 11} ${y0 - 9} l${sd * 5} 4" fill="none" ${st} stroke-width="2.4"/>`;
      else if (b.ant === "elbow") s += `<path d="M${x0} ${y0} L${50 + sd * 9} ${y0 - 9} L${50 + sd * 16} ${y0 - 8}" fill="none" ${st} stroke-width="2.6"/>`;
      else s += `<path d="M${x0} ${y0} Q${50 + sd * 9} ${y0 - 9} ${50 + sd * 14} ${y0 - 9}" fill="none" ${st} stroke-width="2.6"/>`;
    }
    // horns and noses that sit behind the head
    const H = b.horn;
    if (H === "stag") for (const sd of [-1, 1]) s += `<path d="M${50 + sd * 4} ${hy - 3} C${50 + sd * 19} ${hy - 8} ${50 + sd * 21} ${hy - 22} ${50 + sd * 10} ${hy - 28} C${50 + sd * 14} ${hy - 20} ${50 + sd * 12} ${hy - 12} ${50 + sd * 2} ${hy - 8}Z" fill="${b.c}" ${st}/><path d="M${50 + sd * 15} ${hy - 13} l${-sd * 5} -1" fill="none" ${st} stroke-width="2.4"/>`;
    if (H === "snout") s += `<path d="M45 ${hy} L46 ${hy - 20} Q50 ${hy - 24} 54 ${hy - 20} L55 ${hy}Z" fill="${b.p}" ${st}/>`;
    if (H === "neck") s += `<path d="M45 ${hy + 2} L45 ${hy - 18} Q50 ${hy - 22} 55 ${hy - 18} L55 ${hy + 2}Z" fill="#5a4636" ${st}/>`;
    if (H === "acorn") s += `<path d="M47 ${hy} Q46 ${hy - 14} 50 ${hy - 22} Q54 ${hy - 14} 53 ${hy}Z" fill="${b.p}" ${st}/>`;
    // the head
    const hY = H === "neck" ? hy - 18 : hy;
    s += `<ellipse cx="50" cy="${hY}" rx="${H === "rake" ? 13 : 10}" ry="8" fill="${H === "rake" ? b.p : "#5a4636"}" ${st}/>`;
    if (H === "rake") s += `<path d="M38.5 ${hy - 2} l2 -6 l3 4 l3 -6 l3 5 l3 -5 l3 6 l3 -4 l2 6" fill="${b.p}" ${st} stroke-width="2.4"/>`;
    if (H === "rhino") s += `<path d="M45 ${hy - 4} C44 ${hy - 16} 47 ${hy - 26} 57 ${hy - 31} C53 ${hy - 22} 55 ${hy - 13} 55 ${hy - 4}Z" fill="${b.p}" ${st}/>`;
    if (H === "uni") s += `<path d="M46 ${hy - 4} L50 ${hy - 24} L54 ${hy - 4}Z" fill="${b.c2}" ${st}/>`;
    if (H === "y") s += `<path d="M50 ${hy - 3} L50 ${hy - 12} M50 ${hy - 11} l-5 -6 M50 ${hy - 11} l5 -6" fill="none" ${st} stroke-width="3.4"/>`;
    if (H === "atlas") s += `<path d="M46 ${hy - 4} C45 ${hy - 14} 48 ${hy - 22} 52 ${hy - 27} C51 ${hy - 18} 54 ${hy - 11} 54 ${hy - 4}Z" fill="${b.p}" ${st}/>`;
    // the wing cases, with their pattern kept inside
    const cid = uid("bt-c");
    s += `<clipPath id="${cid}"><ellipse cx="50" cy="${cy}" rx="${R}" ry="${L}"/></clipPath>`;
    s += `<ellipse cx="50" cy="${cy}" rx="${R}" ry="${L}" fill="${b.c}"/>`;
    s += `<g clip-path="url(#${cid})">${pattern(b, cy)}</g>`;
    s += `<ellipse cx="50" cy="${cy}" rx="${R}" ry="${L}" fill="none" ${st}/>`;
    s += `<path d="M50 ${py + 8} L50 ${cy + L}" fill="none" ${st} stroke-width="2.6"/>`;
    // the shield behind the head, where the little face lives
    const pr = R * 0.78;
    s += `<path d="M${f1(50 - pr)} ${py + 9} C${f1(50 - pr)} ${py - 6} ${f1(50 - pr * 0.6)} ${py - 10} 50 ${py - 10} C${f1(50 + pr * 0.6)} ${py - 10} ${f1(50 + pr)} ${py - 6} ${f1(50 + pr)} ${py + 9} Q50 ${py + 14} ${f1(50 - pr)} ${py + 9}Z" fill="${b.p}" ${st}/>`;
    if (b.pat === "goliath") s += `<path d="M${f1(50 - pr * 0.5)} ${py - 7} L${f1(50 - pr * 0.4)} ${py + 9} M50 ${py - 10} L50 ${py + 11} M${f1(50 + pr * 0.5)} ${py - 7} L${f1(50 + pr * 0.4)} ${py + 9}" fill="none" stroke="${b.c2}" stroke-width="4.5" stroke-linecap="round"/>`;
    if (H === "atlas") for (const sd of [-1, 1]) s += `<path d="M${50 + sd * pr * 0.55} ${py - 5} C${50 + sd * pr * 0.7} ${py - 16} ${50 + sd * pr * 0.9} ${py - 24} ${50 + sd * (pr + 4)} ${py - 30} C${50 + sd * pr * 1.05} ${py - 20} ${50 + sd * pr} ${py - 12} ${50 + sd * pr * 0.85} ${py - 3}Z" fill="${b.p}" ${st}/>`;
    if (H === "hercules") s += `<path d="M46 ${py - 8} C45 ${py - 22} 46 ${py - 34} 50 ${py - 44} C54 ${py - 34} 55 ${py - 22} 54 ${py - 8}Z" fill="${b.p}" ${st}/>`;
    // a little face: tall oval eyes with a highlight, pink cheeks, a small smile
    const dark = /^#(5a|6d|4f|94|5f|a8|b8|b9|68|4e|6a)/i.test(b.p);
    const ey = py - 1;
    for (const sd of [-1, 1]) {
      s += `<ellipse cx="${f1(50 + sd * 7)}" cy="${ey}" rx="3" ry="4.4" fill="${CREAM}"/>`;
      s += `<ellipse cx="${f1(50 + sd * 7)}" cy="${ey}" rx="2.1" ry="3.3" fill="${O}"/><circle cx="${f1(50 + sd * 7 + 0.8)}" cy="${ey - 1.3}" r="0.8" fill="#fff"/>`;
      s += `<ellipse cx="${f1(50 + sd * 13)}" cy="${ey + 4.5}" rx="3.4" ry="2" fill="${PINK}"/>`;
    }
    s += `<path d="M47.6 ${ey + 4.2} q1.2 1.6 2.4 0 q1.2 1.6 2.4 0" fill="none" stroke="${dark ? CREAM : O}" stroke-width="1.6" stroke-linecap="round"/>`;
    return s;
  }
  function pattern(b, cy) {
    const R = b.R, L = b.L, c2 = b.c2;
    const C = (x, y, r, fill, line) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}"${line ? ` stroke="${O}" stroke-width="2"` : ""}/>`;
    switch (b.pat) {
      case "shine": return `<ellipse cx="${f1(50 - R * 0.5)}" cy="${f1(cy - L * 0.15)}" rx="${f1(R * 0.16)}" ry="${f1(L * 0.55)}" fill="${c2}"/><ellipse cx="${f1(50 + R * 0.5)}" cy="${f1(cy - L * 0.15)}" rx="${f1(R * 0.12)}" ry="${f1(L * 0.42)}" fill="${c2}" opacity=".7"/>`;
      case "spots": return [[-0.5, -0.35, 0.2], [0.5, -0.35, 0.2], [-0.55, 0.3, 0.17], [0.55, 0.3, 0.17], [-0.22, 0.62, 0.13], [0.22, 0.62, 0.13], [0, -0.75, 0.16]].map(([x, y, r]) => C(50 + x * R, cy + y * L, r * R, c2)).join("");
      case "rainbow": return ["#ff9fb2", "#ffd45e", "#9bd583", "#7fd3c8", "#8fc6f0", "#c7a6f0"].map((c, i, a) => `<rect x="${f1(50 - R + (i * 2 * R) / a.length)}" y="${cy - L}" width="${f1((2 * R) / a.length + 0.5)}" height="${2 * L}" fill="${c}"/>`).join("");
      case "knobs": { let s = ""; for (let y = -0.6; y <= 0.7; y += 0.32) for (let x = -0.7; x <= 0.71; x += 0.35) s += C(50 + x * R + (Math.round(y * 10) % 2 ? 4 : 0), cy + y * L, 3.1, c2, true); return s; }
      case "freckles": return [[-0.5, -0.3], [-0.35, 0.25], [-0.6, 0.55], [0.45, -0.45], [0.55, 0.1], [0.3, 0.5]].map(([x, y]) => C(50 + x * R, cy + y * L, 3.4, c2)).join("");
      case "patches": return [[-0.5, -0.45], [0.5, -0.45], [-0.45, 0.25], [0.45, 0.25], [-0.25, 0.75], [0.25, 0.75]].map(([x, y]) => `<ellipse cx="${f1(50 + x * R)}" cy="${f1(cy + y * L)}" rx="${f1(R * 0.38)}" ry="${f1(L * 0.13)}" fill="${c2}"/>`).join("");
      case "tip": return `<ellipse cx="50" cy="${f1(cy + L * 0.95)}" rx="${R}" ry="${f1(L * 0.45)}" fill="${c2}"/><ellipse cx="${f1(50 - R * 0.5)}" cy="${f1(cy - L * 0.3)}" rx="${f1(R * 0.14)}" ry="${f1(L * 0.4)}" fill="#8b88a0"/>`;
      case "violin": return `<ellipse cx="50" cy="${cy}" rx="${f1(R * 0.62)}" ry="${f1(L * 0.75)}" fill="${c2}"/><ellipse cx="50" cy="${cy}" rx="${f1(R * 0.3)}" ry="${f1(L * 0.45)}" fill="${b.c}"/>`;
      case "dots": return [[-0.5, -0.4], [0.5, -0.4], [-0.6, 0.1], [0.6, 0.1], [-0.4, 0.55], [0.4, 0.55], [-0.2, -0.05], [0.2, -0.05]].map(([x, y]) => C(50 + x * R, cy + y * L, 2.6, c2)).join("");
      case "commas": return [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.2], [0.5, 0.2], [-0.3, 0.65], [0.3, 0.65]].map(([x, y]) => `<path d="M${f1(50 + x * R - 3)} ${f1(cy + y * L)} q3 -4 6 0 q-1 3 -4 4" fill="${c2}"/>`).join("");
      case "flecks": return [[-0.55, -0.4], [0.5, -0.5], [-0.35, 0.05], [0.6, 0.05], [-0.6, 0.5], [0.3, 0.45], [0, 0.8]].map(([x, y], i) => `<ellipse cx="${f1(50 + x * R)}" cy="${f1(cy + y * L)}" rx="3.4" ry="1.8" transform="rotate(${i * 37} ${f1(50 + x * R)} ${f1(cy + y * L)})" fill="${c2}"/>`).join("");
      case "zigzag": { let s = ""; for (let i = 0; i < 3; i++) { const y = cy - L * 0.55 + i * L * 0.5; s += `<path d="M${50 - R} ${f1(y)} l${f1(R / 3)} -6 l${f1(R / 3)} 6 l${f1(R / 3)} -6 l${f1(R / 3)} 6 l${f1(R / 3)} -6 l${f1(R / 3)} 6" fill="none" stroke="${c2}" stroke-width="4.5" stroke-linejoin="round"/>`; } return s; }
      case "rim": return `<ellipse cx="50" cy="${cy}" rx="${R}" ry="${L}" fill="${c2}"/><ellipse cx="50" cy="${f1(cy + 1)}" rx="${f1(R * 0.62)}" ry="${f1(L * 0.7)}" fill="${b.c}" stroke="${O}" stroke-width="2"/>`;
      case "lines": return [-0.45, 0.45].map((x) => `<rect x="${f1(50 + x * R - 2.5)}" y="${cy - L}" width="5" height="${2 * L}" fill="${c2}"/>`).join("");
      case "goliath": return `<path d="M${50 - R} ${cy - 2} Q50 ${cy + 8} ${50 + R} ${cy - 2}" fill="none" stroke="${c2}" stroke-width="4" opacity=".55"/>`;
      default: return "";
    }
  }

  // ---------------- the stand-in hiding spots ----------------
  const PH_COVERS = ["leaf", "rock", "log", "mushroom"];
  function coverPH(kind, v) {
    const st = `stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    if (kind === "leaf") {
      const c = v ? "#ffad5c" : "#8fcf7a", d = v ? "#e88f3e" : "#6fb55e";
      return `<path d="M16 84 C10 50 30 16 86 12 C88 60 62 88 16 84Z" fill="${c}" ${st}/><path d="M18 82 Q46 52 80 18" fill="none" stroke="${d}" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M36 62 l-8 -14 M48 50 l-6 -16 M60 38 l-3 -14 M40 58 l14 4 M52 46 l16 2 M63 34 l12 -1" fill="none" stroke="${d}" stroke-width="2.4" stroke-linecap="round"/><path d="M16 84 l-6 6" ${st}/>`;
    }
    if (kind === "rock") {
      const c = v ? "#cdbfae" : "#c4c8cf", l = v ? "#e2d7ca" : "#dde1e6";
      return `<path d="M12 70 C8 48 24 26 46 22 C68 18 90 34 90 56 C92 76 76 86 52 86 C30 87 14 84 12 70Z" fill="${c}" ${st}/>` +
        `<path d="M30 38 C40 30 56 28 64 32 C56 36 44 40 34 46Z" fill="${l}"/><circle cx="66" cy="64" r="2.6" fill="${O}" opacity=".35"/><circle cx="34" cy="70" r="2" fill="${O}" opacity=".35"/><circle cx="74" cy="48" r="1.6" fill="${O}" opacity=".35"/>`;
    }
    if (kind === "log") {
      return `<path d="M14 34 H76 V74 H14 Q6 54 14 34Z" fill="#c99560" ${st}/><path d="M24 46 H52 M30 60 H64" fill="none" stroke="#a87a48" stroke-width="2.6" stroke-linecap="round"/>` +
        `<ellipse cx="76" cy="54" rx="12" ry="20" fill="#f9dfb0" ${st}/><ellipse cx="76" cy="54" rx="7" ry="12" fill="none" stroke="#d9ab72" stroke-width="2.4"/><ellipse cx="76" cy="54" rx="2.6" ry="4.4" fill="#d9ab72"/>` +
        `<path d="M30 34 C28 24 34 18 40 18 C40 26 36 30 30 34Z" fill="#9bd583" ${st} stroke-width="2.4"/>`;
    }
    // mushroom
    const c = v ? "#c98a5a" : "#ff8a75";
    return `<path d="M42 66 C40 76 40 82 42 88 H58 C60 82 60 76 58 66Z" fill="#fff1e2" ${st}/>` +
      `<path d="M8 66 C8 34 28 14 50 14 C72 14 92 34 92 66 Q50 76 8 66Z" fill="${c}" ${st}/>` +
      `<circle cx="34" cy="38" r="6" fill="${CREAM}"/><circle cx="60" cy="30" r="5" fill="${CREAM}"/><circle cx="72" cy="52" r="5.5" fill="${CREAM}"/><circle cx="46" cy="56" r="4" fill="${CREAM}"/><circle cx="22" cy="58" r="3.2" fill="${CREAM}"/>`;
  }

  // ---------------- the artist's drawings (img/beetles.json), as a drop-in ----------------
  const REAL = new Map();       // beetle id -> { vb, inner }
  const REAL_COVERS = new Map();
  let LIST = [], COVER_IDS = [], loaded = null;
  function parseSvg(text) {
    const m = /<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/i.exec(String(text).trim());
    if (!m) return null;
    const vb = /viewBox="([^"]+)"/i.exec(m[1]);
    const v = vb ? vb[1].trim().split(/[\s,]+/).map(Number) : null;
    if (!v || v.length !== 4 || v.some((x) => !isFinite(x))) return null;
    const inner = m[2].replace(/<script[\s\S]*?<\/script>/gi, "").replace(/\son\w+="[^"]*"/gi, "").replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "");
    return { vb: v, inner };
  }
  function some(list, job, k) {
    let i = 0;
    const lane = () => (i < list.length ? Promise.resolve(job(list[i++])).catch(() => {}).then(lane) : null);
    return Promise.all(Array.from({ length: Math.min(k || 8, list.length) }, lane));
  }
  const ID = /^[a-z0-9][a-z0-9-]{0,39}$/, PATH = /^[a-z0-9/_-]+\.svg$/i;
  const text = (s, max) => (typeof s === "string" ? s.trim().slice(0, max) : "");
  const REAL_TILES = new Map();
  let TILE_IDS = [];
  const okPath = (x) => x === undefined || (typeof x === "string" && PATH.test(x) && !x.includes(".."));
  // img/art-pack.json holds every drawing in one file (written by tools/pack_art.py), so the game opens with one
  // download instead of one per beetle. A drawing the pack doesn't have (a new beetle, no pack at all) is fetched on its own.
  let PACK = {};
  const getSvg = (path) => {
    if (typeof PACK[path] === "string") { const p = parseSvg(PACK[path]); if (p) return Promise.resolve(p); }
    return fetch("img/" + path).then((r) => (r.ok ? r.text() : "")).then((t) => t && parseSvg(t)).catch(() => null);
  };
  function load() {
    if (loaded) return loaded;
    const json = (f) => fetch("img/" + f, { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    loaded = Promise.all([json("beetles.json"), json("covers.json"), json("art-pack.json")]).then(([j, cj, pk]) => {
      if (pk && pk.svg && typeof pk.svg === "object") PACK = pk.svg;
      const bs = Array.isArray(j) ? j : j && Array.isArray(j.beetles) ? j.beetles : [];
      const cs = (cj && Array.isArray(cj.covers) ? cj.covers : j && !Array.isArray(j) && Array.isArray(j.covers) ? j.covers : []).map((c) => (typeof c === "string" ? { id: c } : c));
      const ts = (cj && Array.isArray(cj.tiles) ? cj.tiles : []).map((c) => (typeof c === "string" ? { id: c } : c));
      const good = bs.filter((b) => b && ID.test(b.id) && okPath(b.svg));
      const goodC = cs.filter((c) => c && ID.test(c.id) && okPath(c.svg)), goodT = ts.filter((c) => c && ID.test(c.id) && okPath(c.svg));
      const got = [];
      return Promise.all([
        some(good, (b) => getSvg(b.svg || `beetles/${b.id}.svg`).then((p) => {
          if (!p) return;
          REAL.set(b.id, p);
          got.push({ id: b.id, name: text(b.name, 40) || b.id, line: text(b.line || b.blurb || b.description || b.desc || b.fact, 140), real: true, order: good.indexOf(b) });
        }), 8),
        some(goodC, (c) => getSvg(c.svg || `covers/${c.id}.svg`).then((p) => { if (p) REAL_COVERS.set(c.id, p); }), 4),
        some(goodT, (c) => getSvg(c.svg || `tiles/${c.id}.svg`).then((p) => { if (p) REAL_TILES.set(c.id, p); }), 4),
      ]).then(() => {
        got.sort((a, b) => a.order - b.order);
        LIST = got;
        COVER_IDS = goodC.map((c) => c.id).filter((id) => REAL_COVERS.has(id));
        TILE_IDS = goodT.map((c) => c.id).filter((id) => REAL_TILES.has(id));
      });
    });
    return loaded;
  }
  // the ground under a hiding spot: the artist's tiles (soil, moss, leaf litter), else plain soil.
  // Face-up cards sit on a light tile so they show at a glance: the artist's tile named light/reveal/found/face if there
  // is one, else a flat pale green.
  const LIGHT = /(^|-)(light|reveal|revealed|found|face|up|bright)(-|$)/;
  function tiles() { const t = TILE_IDS.filter((id) => !LIGHT.test(id)); return t.length ? t : ["soil"]; }
  function upTile() {
    const id = TILE_IDS.find((x) => LIGHT.test(x));
    if (id) return real(REAL_TILES.get(id), "tl", ' preserveAspectRatio="xMidYMid slice"');
    return `<svg class="tl" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="100" height="100" fill="#f1f8e2"/></svg>`;
  }
  function tile(id) {
    const p = REAL_TILES.get(id) || REAL_TILES.get(TILE_IDS[0]);
    if (p) return real(p, "tl", ' preserveAspectRatio="xMidYMid slice"');
    return `<svg class="tl" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="100" height="100" fill="#e9d6ad"/></svg>`;
  }
  // every beetle: the artist's when there are enough of them for the biggest board (15 pairs), topped up with stand-ins
  function beetles() {
    const out = LIST.map((b) => ({ id: b.id, name: b.name, line: b.line, real: true }));
    if (out.length < 15) for (const b of PH) { if (out.length >= Math.max(15, PH.length) || out.some((o) => o.id === b.id)) continue; out.push({ id: b.id, name: b.name, line: b.line, real: false }); }
    return out;
  }
  const real = (p, cls, extra) => {
    const tag = uid("_a");
    const inner = p.inner.replace(/(\bid="|url\(#|href="#)([\w-]+)/g, (m, a, b) => a + b + tag);
    return `<svg class="${cls}" viewBox="${p.vb.join(" ")}" xmlns="http://www.w3.org/2000/svg" overflow="visible" aria-hidden="true"${extra || ""}>${inner}</svg>`;
  };
  function beetle(id) {
    const p = REAL.get(id);
    if (p) return real(p, "beetle");
    const b = PH.find((x) => x.id === id) || PH[0];
    return `<svg class="beetle" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" overflow="visible" aria-hidden="true">${shell(b)}</svg>`;
  }
  const info = (id) => beetles().find((b) => b.id === id) || PH.find((b) => b.id === id) || { id, name: "Beetle", line: "" };
  function covers() { return COVER_IDS.length >= 2 ? COVER_IDS.slice() : PH_COVERS.flatMap((k) => [k, k + "-2"]); }
  function cover(id) {
    const p = REAL_COVERS.get(id);
    if (p) return real(p, "cv");
    const [kind, v] = String(id).split("-");
    return `<svg class="cv" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${coverPH(PH_COVERS.includes(kind) ? kind : "leaf", v === "2")}</svg>`;
  }

  // flight wings for the win show: two soft rounded wings that unfold behind a beetle
  const wings = () => `<svg class="wings" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" overflow="visible" aria-hidden="true">
    <path class="wl" d="M48 46 C30 30 6 34 4 52 C2 70 26 70 46 58Z" fill="#eef3ff" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
    <path class="wr" d="M52 46 C70 30 94 34 96 52 C98 70 74 70 54 58Z" fill="#eef3ff" stroke="${O}" stroke-width="3" stroke-linejoin="round"/></svg>`;
  // the plate's ornament and the tab icon: the ladybird (the artist's, once loaded)
  const ornament = () => { const p = REAL.get("ladybird"); return p ? `<span class="orn-bob">${real(p, "orn-b")}</span>` : `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" overflow="visible"><g class="orn-bob">${shell(PH[6])}</g></svg>`; };
  const favicon = () => { const p = REAL.get("ladybird"); return "data:image/svg+xml," + encodeURIComponent(p ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${p.vb.join(" ")}">${p.inner}</svg>` : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${shell(PH[6])}</svg>`); };

  return { load, beetles, beetle, info, covers, cover, tiles, tile, upTile, wings, ornament, favicon, uid, hasArt: () => REAL.size > 0 };
})();
