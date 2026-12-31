/* Rain Garden art: every drawing is an SVG string in flat fills with the one house outline (#7a4e32), no gradients.
 * The board is drawn in units of one cell = 58. ART.cell(r, c) gives a cell's centre. */
window.ART = (function () {
  "use strict";
  const O = "#7a4e32", PAPER = "#fffaf3";
  // Evening garden (2026-12-31, Jaime picked it so the greenhouse area isn't all green and blue): a dusky plum sky, lantern-warm wood, mauve stone, a deep moss lawn, fireflies
  const COL = {
    grass: "#78a36a", grassLine: "#6a955e", grassDk: "#5c8452", arrow: "#e9f0c4", arrowSoft: "#cfe0a6", tuftDk: "#5e8a55",
    tuft: "#6a965e",
    soil: "#82503f", soilDk: "#683d31", soilLt: "#b8876a",
    wood: "#eaa95e", woodDk: "#c07a3e", woodLt: "#f7cc8c",
    stone: "#c99bb6", stoneDk: "#9a6f8c", stoneLt: "#e0bfd0", stoneFoot: "#7c5672",
    water: "#8fc6f0", waterDk: "#5f9fd6", waterLt: "#c4e2f8", puddle: "#cfe7f8",
    pink: "#ff9fb2", yellow: "#ffd45e", coral: "#f08a6e", leaf: "#7cc46a", leafDk: "#5ea94f", ok: "#5f9e45",
    can: "#76c9bd", canDk: "#4f9f93", canLt: "#b2e3da",
    cloud: "#f7d2d6", cloudDk: "#dcd8cf", rainCloud: "#c9d3dd", rainCloudDk: "#aebccb",
    sky: "#e9a0a4", hill1: "#8a7196", hill2: "#5f7d62", hill3: "#6c9064",
    fly: "#fff27a", flyGlow: "#fff6b0", window: "#ffc95c", plum: "#7b5a8e",
  };
  const CELL = 58, PAD = 9, BROOK = 40;
  const cell = (r, c) => [c * CELL + CELL / 2, r * CELL + CELL / 2];
  const f1 = (n) => (Math.round(n * 10) / 10).toString();
  // a tiny seeded random, so the same garden always gets the same tufts and pebbles
  const rnd = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  // ---------- small pieces ----------
  function drop(x, y, s = 1, fill = COL.water, sw = 1.8) {
    return `<path d="M${f1(x)},${f1(y - 7 * s)} C${f1(x + 4 * s)},${f1(y - 2 * s)} ${f1(x + 5.5 * s)},${f1(y + 1 * s)} ${f1(x + 5.5 * s)},${f1(y + 3 * s)} A${f1(5.5 * s)},${f1(5.5 * s)} 0 0 1 ${f1(x - 5.5 * s)},${f1(y + 3 * s)} C${f1(x - 5.5 * s)},${f1(y + 1 * s)} ${f1(x - 4 * s)},${f1(y - 2 * s)} ${f1(x)},${f1(y - 7 * s)}Z" fill="${fill}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }
  // a five-petal cottage flower: long rounded petals with a crease of a deeper tone, a seeded centre
  function flower(x, y, s = 1, petal = COL.pink, centre = COL.yellow, rot = 0, crease) {
    const sw = f1(Math.max(1.3, 1.9 * s)), dk = crease || shade(petal);
    let o = "", c = "";
    for (let i = 0; i < 5; i++) {
      const deg = -90 + rot + i * 72, a = (deg * Math.PI) / 180;
      const px = x + Math.cos(a) * 7 * s, py = y + Math.sin(a) * 7 * s;
      o += `<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="${f1(4.7 * s)}" ry="${f1(6.9 * s)}" transform="rotate(${f1(deg - 90)} ${f1(px)} ${f1(py)})" fill="${petal}" stroke="${O}" stroke-width="${sw}"/>`;
      c += `<path d="M${f1(x + Math.cos(a) * 5.6 * s)},${f1(y + Math.sin(a) * 5.6 * s)} L${f1(x + Math.cos(a) * 9.6 * s)},${f1(y + Math.sin(a) * 9.6 * s)}" stroke="${dk}" stroke-width="${f1(1.5 * s)}" stroke-linecap="round"/>`;
    }
    return o + c + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(4.6 * s)}" fill="${centre}" stroke="${O}" stroke-width="${sw}"/>` +
      `<circle cx="${f1(x - 1.4 * s)}" cy="${f1(y - 1.2 * s)}" r="${f1(0.9 * s)}" fill="${shade(centre)}"/><circle cx="${f1(x + 1.5 * s)}" cy="${f1(y + 0.4 * s)}" r="${f1(0.9 * s)}" fill="${shade(centre)}"/><circle cx="${f1(x - 0.2 * s)}" cy="${f1(y + 1.7 * s)}" r="${f1(0.9 * s)}" fill="${shade(centre)}"/>`;
  }
  // a deeper tone of a colour (for petal creases and seed dots): flat, never a gradient
  function shade(hex, k = 0.82) {
    const n = parseInt(hex.slice(1), 16), ch = (v) => Math.round(v * k).toString(16).padStart(2, "0");
    return "#" + ch(n >> 16) + ch((n >> 8) & 255) + ch(n & 255);
  }
  // a little four-point evening star (flat, no glow)
  function star(x, y, k = 4) { return `<path d="M${f1(x)},${f1(y - k)} Q${f1(x + k * 0.22)},${f1(y - k * 0.22)} ${f1(x + k)},${f1(y)} Q${f1(x + k * 0.22)},${f1(y + k * 0.22)} ${f1(x)},${f1(y + k)} Q${f1(x - k * 0.22)},${f1(y + k * 0.22)} ${f1(x - k)},${f1(y)} Q${f1(x - k * 0.22)},${f1(y - k * 0.22)} ${f1(x)},${f1(y - k)} Z" fill="#fff1c4"/>`; }
  // a firefly: a little warm glow round a bright dot, blinking softly (fl: the blink's offset)
  function firefly(x, y, s = 1, fl = 0) { return `<g class="fly" style="animation-delay:${f1(-fl)}s"><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(6.5 * s)}" fill="${COL.flyGlow}" opacity="0.55"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(2.4 * s)}" fill="${COL.fly}" stroke="#c99a3a" stroke-width="0.8"/></g>`; }
  // a tiny meadow flower for the grass (the win's garden-wide bloom)
  function daisy(x, y, s = 1, petal = PAPER) {
    let o = "";
    for (let i = 0; i < 6; i++) { const a = (i * 60 * Math.PI) / 180; o += `<ellipse cx="${f1(x + Math.cos(a) * 4.2 * s)}" cy="${f1(y + Math.sin(a) * 4.2 * s)}" rx="${f1(2.8 * s)}" ry="${f1(2.8 * s)}" fill="${petal}" stroke="${O}" stroke-width="1.2"/>`; }
    return o + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(2.4 * s)}" fill="${COL.yellow}" stroke="${O}" stroke-width="1.2"/>`;
  }
  function stem(x, y0, y1, w = 2.4) {
    return `<path d="M${f1(x)},${f1(y0)} L${f1(x)},${f1(y1)}" stroke="${O}" stroke-width="${f1(w + 2.6)}" stroke-linecap="round"/>` +
      `<path d="M${f1(x)},${f1(y0)} L${f1(x)},${f1(y1)}" stroke="${COL.leafDk}" stroke-width="${f1(w)}" stroke-linecap="round"/>`;
  }
  function leaves(x, y, s = 1) {
    return `<path d="M${f1(x)},${f1(y)} c${f1(-2 * s)},${f1(-6 * s)} ${f1(-8 * s)},${f1(-8 * s)} ${f1(-12 * s)},${f1(-6 * s)} c${f1(1 * s)},${f1(5 * s)} ${f1(6 * s)},${f1(8 * s)} ${f1(12 * s)},${f1(6 * s)}z" fill="${COL.leaf}" stroke="${O}" stroke-width="2"/>` +
      `<path d="M${f1(x)},${f1(y)} c${f1(2 * s)},${f1(-6 * s)} ${f1(8 * s)},${f1(-8 * s)} ${f1(12 * s)},${f1(-6 * s)} c${f1(-1 * s)},${f1(5 * s)} ${f1(-6 * s)},${f1(8 * s)} ${f1(-12 * s)},${f1(6 * s)}z" fill="${COL.leaf}" stroke="${O}" stroke-width="2"/>`;
  }
  // the seedling in a bed: a stem and two leaves, taller with each drop
  function sprout(x, y, grow = 0) {
    const top = y - 2 - grow * 4;
    return stem(x, y + 5, top) + leaves(x, top + 1, 0.82 + grow * 0.1);
  }
  // too much water: the stem bends over and a leaf hangs, a little yellow
  function droop(x, y) {
    return `<path d="M${x},${y + 10} C${x},${y} ${x + 2},${y - 6} ${x + 8},${y - 6}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M${x},${y + 10} C${x},${y} ${x + 2},${y - 6} ${x + 8},${y - 6}" fill="none" stroke="${COL.leafDk}" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M${x + 8},${y - 6} c4,0 6,3 5,8 c-4,0 -6,-3 -5,-8z" fill="#d8c06a" stroke="${O}" stroke-width="2"/>` +
      `<path d="M${x},${y + 4} c-3,1 -8,1 -9,5 c4,2 8,0 9,-5z" fill="${COL.leaf}" stroke="${O}" stroke-width="2"/>`;
  }
  function check(x, y) {
    return `<circle cx="${x}" cy="${y}" r="8" fill="${COL.leaf}" stroke="${O}" stroke-width="2"/>` +
      `<path d="M${f1(x - 3.6)},${y} l2.6,2.8 l4.8,-5.4" fill="none" stroke="${PAPER}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  // the petal colours the beds bloom in, picked per bed so a garden is a mix (four soft families, no more)
  const BLOOMS = [[COL.pink, COL.yellow], ["#ffd96e", "#ef9a5a"], ["#9ec9f2", "#ffd45e"], ["#f6a07a", "#fff1c7"]];
  const bloomOf = (i) => BLOOMS[(i * 7 + 3) % BLOOMS.length];

  // ---------- a flower bed: a timber-edged planter of dark soil that fills its square ----------
  // big: the win's full bloom (three flowers)
  // G2 (2026-12-31): a raised planter with real depth: a flat shadow on the lawn, a darker front board under the
  // rim, corner nails, and the soil sunk inside with the planter's inner wall shading its top edge
  function bedBox(x, y) {
    return `<rect x="${x - 21}" y="${y - 19}" width="48" height="47" rx="9" fill="${COL.grassDk}"/>` +
      `<rect x="${x - 24}" y="${y - 23}" width="48" height="48" rx="9" fill="${COL.woodDk}" stroke="${O}" stroke-width="2.4"/>` +
      `<path d="M${x - 8},${y + 19.5} V${y + 23.5} M${x + 9},${y + 19.5} V${y + 23.5}" stroke="#8a5a32" stroke-width="1.5" stroke-linecap="round"/>` +
      `<rect x="${x - 24}" y="${y - 23}" width="48" height="42" rx="9" fill="${COL.wood}" stroke="${O}" stroke-width="2.4"/>` +
      `<path d="M${x - 15},${y - 20.6} H${x + 15} M${x - 21.6},${y - 6} V${y + 8}" stroke="${COL.woodLt}" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M${x + 21.6},${y - 8} V${y + 10}" stroke="${COL.woodDk}" stroke-width="1.6" stroke-linecap="round"/>` +
      [[-20.5, -19.5], [20.5, -19.5], [-20.5, 15.5], [20.5, 15.5]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="1.3" fill="${O}"/>`).join("") +
      `<rect x="${x - 18}" y="${y - 17}" width="36" height="31" rx="6" fill="${COL.soil}" stroke="${O}" stroke-width="1.8"/>` +
      `<path d="M${x - 16.2},${y - 11} V${y - 13} Q${x - 16.2},${y - 15.2} ${x - 14},${y - 15.2} H${x + 14} Q${x + 16.2},${y - 15.2} ${x + 16.2},${y - 13} V${y - 11} Z" fill="${COL.soilDk}"/>` +
      `<path d="M${x - 13},${y - 3} h7 M${x + 5},${y + 2} h7 M${x - 12},${y + 9} h6" fill="none" stroke="${COL.soilDk}" stroke-width="1.7" stroke-linecap="round"/>`;
  }
  function bed(x, y, need, have, key, big) {
    const over = have > need, ok = have === need;
    const [pc, cc] = bloomOf(key);
    let o = bedBox(x, y);
    if (over) o += `<path d="M${x + 5},${y + 17} q5,6 10,0 Z" fill="${COL.water}" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/><ellipse cx="${x + 2}" cy="${y + 9}" rx="14" ry="5.5" fill="${COL.water}" stroke="${O}" stroke-width="1.5"/><path d="M${x - 6},${y + 8} q4,-2 8,0" fill="none" stroke="${COL.waterLt}" stroke-width="1.6" stroke-linecap="round"/>`;
    if (big) {
      const [p2, c2] = bloomOf(key + 2);
      o += stem(x - 8, y + 6, y + 1) + stem(x + 13, y + 6, y + 1) + stem(x + 3, y + 6, y - 11);
      o += leaves(x + 3, y + 3, 0.62);
      o += flower(x - 8, y + 1, 0.52, p2, c2, 20) + flower(x + 13, y, 0.52, p2, c2, -15) + flower(x + 3, y - 12, 0.76, pc, cc);
      return `<g class="bed-art">${o}</g>`;
    }
    if (ok) o += stem(x + 3, y + 6, y - 5) + leaves(x + 3, y + 3, 0.8) + flower(x + 3, y - 6, 0.86, pc, cc);
    else if (over) o += droop(x + 1, y + 1);
    else o += sprout(x + 3, y + 1, Math.min(have, 2) * 0.5);
    return `<g class="bed-art">${o}</g>`;
  }
  // the number disc (cream; leaf green when just right; coral when too much) and the drop dots, drawn above the water
  function bedMarks(x, y, need, have) {
    const over = have > need, ok = have === need;
    let o = "";
    const bx = x - 15, by = y - 14;
    o += `<circle cx="${bx}" cy="${by}" r="10.5" fill="${over ? COL.coral : ok ? COL.ok : PAPER}" stroke="${O}" stroke-width="2.2"/>`;
    o += `<text x="${bx}" y="${by + 5.2}" text-anchor="middle" font-size="15" font-weight="700" fill="${over || ok ? PAPER : O}">${need}</text>`;
    const n = Math.max(need, have), gap = Math.min(10.5, 36 / Math.max(1, n - 1)), dr = n > 4 ? 3.8 : 4.4;
    for (let i = 0; i < n; i++) {
      const px = x + 2 - ((n - 1) * gap) / 2 + i * gap;
      const col = i < have ? (i < need ? COL.water : COL.coral) : "#d9bb92";
      o += `<circle class="dot${i < have ? " full" : ""}" cx="${f1(px)}" cy="${y + 15}" r="${dr}" fill="${col}" stroke="${O}" stroke-width="1.6"/>`;
    }
    return o;
  }

  // ---------- a watering can, its spout pointing the way the water runs ----------
  // Drawn facing right; the left-facing can is the same drawing with its x numbers turned round (not a flip), and the
  // down-pouring can is tipped forward so the spout points down into the cell.
  function canShape(sx) {
    const X = (v) => f1(v * sx);
    const P = (pts) => pts.map(([a, b], i) => `${i ? "L" : "M"}${X(a)},${f1(b)}`).join(" ") + "Z";
    const handle = `M${X(-7)},-13 C${X(-7)},-23 ${X(7)},-23 ${X(7)},-13`;
    // the handle over the top, a tapered spout from the lower front with its rose (the sprinkler head), a body a
    // little wider at the foot, a rolled rim, a flat sheen on the sunny side and a foot band
    return `<path d="${handle}" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="${handle}" fill="none" stroke="${COL.canDk}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="${P([[8, 1.5], [20.5, -7.5], [22.6, -4.6], [10.5, 6.5]])}" fill="${COL.can}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<g transform="translate(${X(22.6)} -7.6) rotate(${-32 * sx})"><rect x="-3.3" y="-6.2" width="6.6" height="12.4" rx="3.2" fill="${COL.canDk}" stroke="${O}" stroke-width="2"/>` +
      `<circle cx="0" cy="-2.8" r="0.95" fill="${O}"/><circle cx="0" cy="0" r="0.95" fill="${O}"/><circle cx="0" cy="2.8" r="0.95" fill="${O}"/></g>` +
      `<path d="M-10,-12 L10,-12 L11.8,5.6 Q12.2,9 9,9 L-9,9 Q-12.2,9 -11.8,5.6 Z" fill="${COL.can}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M${X(-6)},-7.5 L${X(-6.6)},1.5" stroke="${COL.canLt}" stroke-width="3.2" stroke-linecap="round"/>` +
      `<path d="M-11.4,4 H11.4" stroke="${COL.canDk}" stroke-width="2.2"/>` +
      `<rect x="-11.6" y="-15" width="23.2" height="5" rx="2.5" fill="${COL.canDk}" stroke="${O}" stroke-width="2.2"/>`;
  }
  // a can in a cell (centre x, y), spout towards dir: the rose sits just past the centre, over where the stream starts
  function can(x, y, dir, s = 1) {
    if (dir === "D") {
      // tipped well forward: the spout points down into the cell, two drops falling from the rose
      return `<g transform="translate(${f1(x - 9 * s)} ${f1(y - 10 * s)}) scale(${s}) rotate(62)">${canShape(1)}</g>` +
        drop(x + 1 * s, y + 9 * s, 0.5 * s) + drop(x - 4 * s, y + 15 * s, 0.42 * s);
    }
    const sx = dir === "L" ? -1 : 1;
    return `<g transform="translate(${f1(x - 13 * s * sx)} ${f1(y + 1 * s)}) scale(${s}) rotate(${22 * sx})">${canShape(sx)}</g>` +
      drop(x + 15 * s * sx, y + 6 * s, 0.5 * s);
  }
  // a little can for the status line and buttons (upright, facing right)
  function canIcon() { return `<svg viewBox="-16 -26 46 38" aria-hidden="true"><g transform="rotate(12)">${canShape(1)}</g></svg>`; }

  // ---------- arrows: thin, soft marks that read when you look for them ----------
  // A downhill arrow is the quiet default (a small pale chevron); a sideways one, the arrow that changes things, is a
  // touch longer and deeper. Where water already runs, the stream shows the way and the arrow steps aside.
  function arrow(x, y, d, wet) {
    if (wet) return "";
    const rot = { D: 0, L: 90, R: -90 }[d], side = d !== "D";
    const ch = side ? `M-4.8,-2.6 L0,2.9 L4.8,-2.6` : `M-3.8,-2 L0,2.3 L3.8,-2`;
    return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="${ch}" fill="none" stroke="${side ? COL.arrow : COL.arrowSoft}" stroke-width="${side ? 2.2 : 2}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }

  // ---------- the garden plot: a lawn inside a dry-stone wall ----------
  let wallN = 0;
  const RIM = PAD + 3;   // the wall's outer edge, outside the squares
  function plot(p, seed) {
    const W = p.C * CELL, H = p.R * CELL, r = rnd(seed || 7), E = RIM;
    let o = `<rect x="${-E}" y="${-E}" width="${W + 2 * E}" height="${H + 2 * E}" rx="16" fill="${COL.stoneFoot}" stroke="${O}" stroke-width="2.6" transform="translate(0 4)"/>`;
    // the wall: dressed stones of uneven lengths with thin joints between them (the joints are the band's own colour)
    const id = "rg-wall-" + (++wallN), TONES = [COL.stone, "#d8b0c6", "#bb8eaa", COL.stone];
    let st = "";
    const row = (y0, y1, from, to) => { for (let x = from; x < to - 2;) { const L = Math.min(to - x, 18 + r() * 18); st += `<rect x="${f1(x + 0.9)}" y="${f1(y0)}" width="${f1(L - 1.8)}" height="${f1(y1 - y0)}" rx="2.6" fill="${TONES[(r() * 4) | 0]}"/>`; x += L; } };
    const col = (x0, x1, from, to) => { for (let y = from; y < to - 2;) { const L = Math.min(to - y, 18 + r() * 18); st += `<rect x="${f1(x0)}" y="${f1(y + 0.9)}" width="${f1(x1 - x0)}" height="${f1(L - 1.8)}" rx="2.6" fill="${TONES[(r() * 4) | 0]}"/>`; y += L; } };
    row(-E + 1.3, -4.4, -E, W + E); row(H + 4.4, H + E - 1.3, -E, W + E);
    col(-E + 1.3, -4.4, -3.5, H + 3.5); col(W + 4.4, W + E - 1.3, -3.5, H + 3.5);
    o += `<clipPath id="${id}"><rect x="${-E}" y="${-E}" width="${W + 2 * E}" height="${H + 2 * E}" rx="16"/></clipPath>`;
    o += `<rect x="${-E}" y="${-E}" width="${W + 2 * E}" height="${H + 2 * E}" rx="16" fill="${COL.stoneDk}"/>`;
    o += `<g clip-path="url(#${id})">${st}</g>`;
    o += `<rect x="${-E}" y="${-E}" width="${W + 2 * E}" height="${H + 2 * E}" rx="16" fill="none" stroke="${O}" stroke-width="2.6"/>`;
    // the lawn inside, with the squares as faint lines
    o += `<rect x="-3" y="-3" width="${W + 6}" height="${H + 6}" rx="8" fill="${COL.grass}" stroke="${O}" stroke-width="2.2"/>`;
    let g = "";
    for (let c = 1; c < p.C; c++) g += `M${c * CELL},2 V${H - 2} `;
    for (let y = 1; y < p.R; y++) g += `M2,${y * CELL} H${W - 2} `;
    o += `<path d="${g}" stroke="${COL.grassLine}" stroke-width="1.5"/>`;
    // G2: a few grass tufts and clover leaves tucked into the squares' corners, so the lawn isn't one flat sheet
    for (let i = 0; i < p.R * p.C; i++) {
      const k = r(); if (k > 0.34) continue;
      const cx = (i % p.C) * CELL, cy = ((i / p.C) | 0) * CELL, left = r() < 0.5;
      if (k < 0.22) o += tuft(cx + (left ? 11 : CELL - 11), cy + CELL - 5, 0.8);
      else { const x = cx + (left ? 10 : CELL - 10), y = cy + CELL - 10; o += [0, 120, 240].map((a) => `<circle cx="${f1(x + Math.cos((a - 90) * Math.PI / 180) * 2.8)}" cy="${f1(y + Math.sin((a - 90) * Math.PI / 180) * 2.8)}" r="2.7" fill="#8cb872" stroke="#5e8a55" stroke-width="1"/>`).join(""); }
    }
    // evening: a few fireflies over the lawn, at the squares' corners (clear of beds, cans and arrows)
    for (let i = 0, n = 0; i < 40 && n < Math.max(3, Math.round(p.R * p.C / 9)); i++) {
      const c = 1 + ((r() * (p.C - 1)) | 0), rr = 1 + ((r() * (p.R - 1)) | 0);
      o += firefly(c * CELL + (r() - 0.5) * 8, rr * CELL + (r() - 0.5) * 8, 0.9, r() * 4); n++;
    }
    return o;
  }
  function tuft(x, y, s = 1) {
    return `<path d="M${f1(x - 5 * s)},${f1(y)} q${f1(1 * s)},${f1(-6 * s)} ${f1(-1 * s)},${f1(-9 * s)} M${f1(x)},${f1(y)} q0,${f1(-7 * s)} ${f1(1 * s)},${f1(-11 * s)} M${f1(x + 5 * s)},${f1(y)} q${f1(-1 * s)},${f1(-6 * s)} ${f1(2 * s)},${f1(-8 * s)}" fill="none" stroke="${COL.tuftDk || COL.tuft}" stroke-width="2.2" stroke-linecap="round"/>`;
  }
  // the brook along the foot of the garden, where all the water ends up; reeds at each end, a lily pad
  function brook(p, level = 0) {
    const W = p.C * CELL, y = p.R * CELL + PAD + 22 - level;
    let o = `<path d="M${-PAD + 2},${y - 8} C${W * 0.2},${y - 14} ${W * 0.35},${y - 3} ${W / 2},${y - 8} C${W * 0.65},${y - 14} ${W * 0.8},${y - 3} ${W + PAD - 2},${y - 8} L${W + PAD - 2},${y + 12 + level} C${W * 0.8},${y + 18 + level} ${W * 0.65},${y + 7 + level} ${W / 2},${y + 12 + level} C${W * 0.35},${y + 18 + level} ${W * 0.2},${y + 7 + level} ${-PAD + 2},${y + 12 + level} Z" fill="${COL.water}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`;
    o += `<g class="ripples"><path d="M${W * 0.16},${y + 3} q8,-4 16,0 M${W * 0.8},${y + 2} q7,-4 14,0" fill="none" stroke="${COL.waterLt}" stroke-width="2.4" stroke-linecap="round"/></g>`;
    const lx = W * 0.4, ly = y + 4;
    o += `<path d="M${f1(lx)},${f1(ly)} L${f1(lx + 8.9)},${f1(ly - 0.8)} A9,4.6 0 1 1 ${f1(lx + 7.4)},${f1(ly - 2.6)} Z" fill="${COL.leaf}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`;
    o += reeds(-PAD + 2, y + 4) + reeds(W + PAD - 2, y + 4, true);
    return o;
  }
  function reeds(x, y, right) {
    const s = right ? -1 : 1;
    const blade = (dx, h, lean) => `<path d="M${f1(x + dx * s)},${f1(y)} q${f1(lean * s)},${f1(-h * 0.6)} ${f1(lean * 1.6 * s)},${f1(-h)}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M${f1(x + dx * s)},${f1(y)} q${f1(lean * s)},${f1(-h * 0.6)} ${f1(lean * 1.6 * s)},${f1(-h)}" fill="none" stroke="${COL.leafDk}" stroke-width="2.4" stroke-linecap="round"/>`;
    // a cattail: a brown head on its blade
    return blade(0, 26, -3) + blade(6, 20, 3) + blade(-4, 16, -6) +
      `<rect x="${f1(x - 3.5 + (-3 * 1.6) * s)}" y="${f1(y - 34)}" width="7" height="14" rx="3.5" fill="#b07a4f" stroke="${O}" stroke-width="2"/>`;
  }

  // ---------- the water ----------
  // the streams as segment lists: { a:[x,y], b:[x,y], n } (n cans share it)
  function streamPts(p, cells) {
    const pts = cells.map((i) => cell((i / p.C) | 0, i % p.C));
    const last = cells[cells.length - 1];
    pts.push([cell(0, last % p.C)[0], p.R * CELL + PAD + 20]);   // over the wall and into the brook
    return pts;
  }
  // settled streams are a calm band with a deeper blue edge; strong (a stream running in, or the streams into a bed
  // you tapped) gets the house outline
  const width = (n) => Math.min(16, 5.5 + (n - 1) * 4.2);
  function streams(segs, strong) {
    let o = "";
    const edge = strong ? O : COL.waterDk, ew = strong ? 5 : 3;
    segs.forEach((s) => { o += `<path d="M${f1(s.a[0])},${f1(s.a[1])} L${f1(s.b[0])},${f1(s.b[1])}" stroke="${edge}" stroke-width="${f1(width(s.n) + ew)}" stroke-linecap="round"/>`; });
    segs.forEach((s) => { o += `<path d="M${f1(s.a[0])},${f1(s.a[1])} L${f1(s.b[0])},${f1(s.b[1])}" stroke="${COL.water}" stroke-width="${f1(width(s.n))}" stroke-linecap="round"/>`; });
    return o;
  }

  // ---------- the win: clouds, rain, a rainbow, a snail ----------
  // a long flat cloud (one bumpy top, a flat bottom: the house cloud, never stacked circles)
  function cloud(x, y, w, fill = COL.rainCloud, edge = O) {
    const h = w * 0.36, l = x - w / 2, r = x + w / 2;
    return `<path d="M${f1(l + 6)},${f1(y)} C${f1(l - 6)},${f1(y)} ${f1(l - 4)},${f1(y - h * 0.62)} ${f1(l + w * 0.14)},${f1(y - h * 0.6)} C${f1(l + w * 0.2)},${f1(y - h * 1.15)} ${f1(l + w * 0.5)},${f1(y - h * 1.2)} ${f1(l + w * 0.58)},${f1(y - h * 0.78)} C${f1(l + w * 0.68)},${f1(y - h * 1.05)} ${f1(r - w * 0.06)},${f1(y - h * 0.86)} ${f1(r - w * 0.1)},${f1(y - h * 0.5)} C${f1(r + 4)},${f1(y - h * 0.5)} ${f1(r + 6)},${f1(y)} ${f1(r - 6)},${f1(y)} Z" fill="${fill}" stroke="${edge}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M${f1(l + w * 0.22)},${f1(y - h * 0.55)} q${f1(w * 0.1)},${f1(-h * 0.35)} ${f1(w * 0.22)},${f1(-h * 0.22)}" fill="none" stroke="${fill === COL.rainCloud ? "#dde5ec" : PAPER}" stroke-width="3" stroke-linecap="round"/>`;
  }
  // one raindrop streak
  function rain(x, y) { return drop(x, y, 0.62, COL.water, 1.6); }
  // the rainbow, a tall arch over the whole plot (each band its own path, so the show can draw them in turn)
  const RAINBOW = ["#f08a6e", "#ffb45e", "#ffd45e", "#9ed27a", "#8fc6f0", "#5f9fd6"];
  // sky > 0: a wide arch in the sky band over the plot, its feet hidden behind the plot's top edge; else a tall arch
  // standing on the plot's foot (the win card's picture, and short phones with no sky band)
  function rainbowBands(p, sky) {
    const W = p.C * CELL, H = p.R * CELL, bw = 5;
    // in the sky the arch spans the whole band, standing behind the palm house
    const cx = W / 2;
    const base = sky ? PAD : H + PAD, rx0 = W / 2 - 4, ry0 = sky ? sky + PAD - 2 : H + PAD + 8;
    return RAINBOW.map((c, i) => {
      const rx = rx0 - i * bw, ry = ry0 - i * bw;
      const d = `M${f1(cx - rx)},${f1(base)} A${f1(rx)},${f1(ry)} 0 0 1 ${f1(cx + rx)},${f1(base)}`;
      return { d, c, w: bw };
    });
  }
  function rainbow(p) {
    const b = rainbowBands(p);
    return b.map((x) => `<path class="rb" d="${x.d}" fill="none" stroke="${x.c}" stroke-width="${f1(x.w + 0.6)}" stroke-linecap="butt"/>`).join("");
  }
  // a snail out for a stroll after the rain (the house's friendly critter; a shell spiral, two eye stalks)
  function snail(x, y, s = 1) {
    const S = (v) => f1(v * s);
    return `<g transform="translate(${f1(x)} ${f1(y)})">` +
      `<path d="M${S(-16)},0 C${S(-16)},${S(-5)} ${S(-4)},${S(-6)} ${S(6)},${S(-6)} L${S(13)},${S(-14)} M${S(9)},${S(-6)} L${S(17)},${S(-12)}" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M${S(-18)},0 C${S(-18)},${S(-6)} ${S(4)},${S(-7)} ${S(12)},${S(-6)} C${S(18)},${S(-5)} ${S(20)},0 ${S(16)},0 Z" fill="#e8c9a0" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<circle cx="${S(13)}" cy="${S(-14)}" r="${S(2.2)}" fill="${O}"/><circle cx="${S(17)}" cy="${S(-12)}" r="${S(2.2)}" fill="${O}"/>` +
      `<circle cx="${S(-4)}" cy="${S(-11)}" r="${S(10)}" fill="#f2a66e" stroke="${O}" stroke-width="2.2"/>` +
      `<path d="M${S(-4)},${S(-11)} m${S(-1.5)},0 a${S(1.5)},${S(1.5)} 0 1 1 ${S(3)},0 a${S(3.5)},${S(3.5)} 0 1 1 ${S(-6.5)},0 a${S(5.5)},${S(5.5)} 0 1 1 ${S(11)},${S(1)}" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>` +
      `</g>`;
  }

  // ---------- the botanical garden's centrepiece (sky band over the plot, 2026-12-31) ----------
  // A Victorian glass palm house glowing warm from inside: a domed centre with a cupola, two curved-roof wings, palms
  // seen through the glass. Base centre on (0, 0); about 156 wide and 84 tall (draw it scaled).
  let palmN = 0;
  function palmHouse() {
    const id = "rg-palm-" + (++palmN), F = "#fff6e6", G = "#ffcf73", GL = "#ffe3a0";
    const wing = (sx) => `M${30 * sx},-4 L${76 * sx},-4 L${76 * sx},-22 A46,20 0 0 ${sx > 0 ? 0 : 1} ${30 * sx},-42 Z`;
    const centre = `M-30,-4 L-30,-46 A30,28 0 0 1 30,-46 L30,-4 Z`;
    const glass = wing(-1) + " " + wing(1) + " " + centre;
    // a soft warm glow round the whole house (one flat, see-through shape)
    let s = `<ellipse cx="0" cy="-30" rx="90" ry="40" fill="${COL.flyGlow}" opacity="0.26"/>`;
    s += `<clipPath id="${id}"><path d="${glass}"/></clipPath>`;
    s += `<path d="${glass}" fill="${G}"/>`;
    // inside: palm fronds in the dome, round shrubs in the wings, a lighter band of lamplight
    let inn = `<path d="M-80,-24 H80 V-14 H-80Z" fill="${GL}"/>`;
    const palm = (x, y, h, k) => {
      let o = `<path d="M${x},-4 Q${x + 2 * k},${y + h * 0.5} ${x},${y}" fill="none" stroke="#7a5a44" stroke-width="3.4" stroke-linecap="round"/>`;
      [[-1, -0.4], [-1, 0.25], [1, -0.4], [1, 0.25], [0.15, -1]].forEach(([dx, dy]) => {
        o += `<path d="M${x},${y} q${f1(dx * 9 * k)},${f1(dy * 9 * k - 4)} ${f1(dx * 17 * k)},${f1(dy * 12 * k + 4)}" fill="none" stroke="#3f6a4c" stroke-width="${f1(4.6 * k)}" stroke-linecap="round"/>`;
      });
      return o;
    };
    inn += palm(-8, -52, 50, 1.1) + palm(11, -44, 42, 0.95);
    [[-62, -14, 9], [-46, -12, 8], [48, -13, 9], [63, -12, 8], [-20, -10, 7], [22, -10, 7]].forEach(([x, y, r]) => { inn += `<circle cx="${x}" cy="${y}" r="${r}" fill="#4f7a58"/>`; });
    [[-52, -18], [56, -17], [-24, -15]].forEach(([x, y], k) => { inn += `<circle cx="${x}" cy="${y}" r="2.6" fill="${["#ff9fb2", "#fff1c4", "#f6a07a"][k]}"/>`; });
    s += `<g clip-path="url(#${id})">${inn}</g>`;
    // the white ironwork: wall bars on the wings, ribs on the curved roofs and the dome, a band round the drum
    let bars = "";
    for (const sx of [-1, 1]) {
      for (let x = 39; x < 76; x += 9) bars += `M${x * sx},-4 V${f1(-22 - 20 * Math.sqrt(Math.max(0, 1 - ((x - 30) / 46) ** 2)))}`;
      bars += `M${30 * sx},-22 H${76 * sx}`;
      for (const t of [0.3, 0.6]) { const a = (t * Math.PI) / 2; bars += `M${f1((30 + 46 * Math.cos(a)) * sx)},${f1(-22 - 20 * Math.sin(a))} L${30 * sx},-22`; }
    }
    for (const x of [-20, -10, 0, 10, 20]) bars += `M${x},-4 V-46`;
    bars += `M-30,-24 H30 M-30,-46 H30`;
    for (const rx of [10, 20]) bars += `M${-rx},-46 A${rx},28 0 0 1 ${rx},-46`;
    bars += `M0,-46 V-74`;
    s += `<path d="${bars}" fill="none" stroke="${F}" stroke-width="2" stroke-linecap="round"/>`;
    s += `<path d="${glass}" fill="none" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
    s += `<path d="M-30,-46 H30" stroke="${O}" stroke-width="2"/><rect x="-33" y="-49" width="66" height="5" rx="2" fill="${F}" stroke="${O}" stroke-width="1.8"/>`;
    // the cupola and its finial
    s += `<path d="M-8,-72 V-80 A8,6 0 0 1 8,-80 V-72 Z" fill="${G}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M0,-72 V-85" stroke="${F}" stroke-width="1.6"/><path d="M-8,-72 V-80 A8,6 0 0 1 8,-80 V-72 Z" fill="none" stroke="${O}" stroke-width="2"/>`;
    s += `<rect x="-11" y="-74" width="22" height="4" rx="2" fill="${F}" stroke="${O}" stroke-width="1.6"/><path d="M0,-86 V-92" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/><circle cx="0" cy="-93" r="2.6" fill="#e0bd72" stroke="${O}" stroke-width="1.4"/>`;
    // the arched doors and the cream plinth
    s += `<path d="M-8,-4 V-17 A8,8 0 0 1 8,-17 V-4 Z" fill="#c98a4a" stroke="${O}" stroke-width="1.8"/><path d="M0,-4 V-25" stroke="${O}" stroke-width="1.4"/>`;
    s += `<rect x="-80" y="-5" width="160" height="7" rx="2.5" fill="#e6d0dc" stroke="${O}" stroke-width="2"/>`;
    return s;
  }
  // a little stone fountain: a wide lower basin, a pedestal, a small upper bowl and a finial whose jet arcs out into
  // the bowl, the bowl spilling into the basin; base on (0, 0), ~48 wide and ~50 tall
  function fountain() {
    const ST = "#ecd8e2", SD = "#c9a7bb", W = COL.water, WL = COL.waterLt;
    const jet = (d, w = 2.6) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${f1(w + 2.4)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${W}" stroke-width="${w}" stroke-linecap="round"/>`;
    let s = "";
    // the lower basin and its water
    s += `<path d="M-24,-16 C-22,-4 -14,0 0,0 C14,0 22,-4 24,-16 Z" fill="${ST}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`;
    s += `<path d="M-16,-6 C-10,-3 10,-3 16,-6" fill="none" stroke="${SD}" stroke-width="2" stroke-linecap="round"/>`;
    s += `<rect x="-27" y="-20" width="54" height="5.5" rx="2.7" fill="${ST}" stroke="${O}" stroke-width="2"/>`;
    s += `<ellipse cx="0" cy="-20.4" rx="22" ry="2.6" fill="${W}" stroke="${O}" stroke-width="1.6"/>`;
    // the pedestal and the upper bowl
    s += `<path d="M-4,-21 L-3,-33 H3 L4,-21 Z" fill="${ST}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M-6,-22 H6" stroke="${O}" stroke-width="2" stroke-linecap="round"/>`;
    s += `<path d="M-14,-36 C-12,-31 -6,-30 0,-30 C6,-30 12,-31 14,-36 Z" fill="${ST}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`;
    s += `<ellipse cx="0" cy="-36.3" rx="13" ry="1.9" fill="${W}" stroke="${O}" stroke-width="1.4"/>`;
    // the water: the bowl spilling over both sides into the basin, then the finial's jet arcing out
    s += jet("M-13,-35 C-18,-34 -19,-28 -18,-22") + jet("M13,-35 C18,-34 19,-28 18,-22");
    s += `<path d="M-1.6,-37 V-42 H1.6 V-37 Z" fill="${ST}" stroke="${O}" stroke-width="1.6"/>`;
    s += jet("M0,-43 C-3,-52 -9,-50 -10,-38", 2.2) + jet("M0,-43 C3,-52 9,-50 10,-38", 2.2) + jet("M0,-43 V-50", 2.2);
    s += `<path d="M-15,-21.5 q3,-1.6 6,0 M9,-21.5 q3,-1.6 6,0" fill="none" stroke="${WL}" stroke-width="1.6" stroke-linecap="round"/>`;
    return s;
  }
  // a garden lamp post with a glowing lantern head; base on (0, 0), ~40 tall
  function lampPost() {
    return `<circle cx="0" cy="-34" r="11" fill="${COL.flyGlow}" opacity="0.45"/>` +
      `<path d="M0,0 V-27" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M0,0 V-27" stroke="#6a4a6e" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M-5,-27 H5 L6,-39 H-6 Z" fill="${COL.window}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M0,-28 V-38" stroke="#d98f3a" stroke-width="1.3"/>` +
      `<path d="M-8,-39 H8 L0,-46 Z" fill="#6a4a6e" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="0" cy="-47.5" r="1.8" fill="#e0bd72" stroke="${O}" stroke-width="1.2"/>`;
  }

  // ---------- the page wall: a hillside garden under a summer sky ----------
  // Rolling hills with house trees along the far ridge, and a flower border with a rain barrel at the foot. busy: the
  // screen boxes the buttons, plates and the garden take ({l, t, r, b}); nothing is ever placed behind them or cut
  // by the screen's edge, so on a phone most of it simply stays out of the way.
  function barrel(x, y, s = 1) {
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s)})">` +
      `<path d="M-13,0 C-15.5,-10 -15.5,-24 -13,-34 H13 C15.5,-24 15.5,-10 13,0 Z" fill="${COL.wood}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="M-5,-32.5 C-5.6,-22 -5.6,-12 -5,-1.5 M5,-32.5 C5.6,-22 5.6,-12 5,-1.5" fill="none" stroke="${COL.woodDk}" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M-14.6,-9 H14.6 M-14.6,-25 H14.6" stroke="${O}" stroke-width="4.2" stroke-linecap="round"/><path d="M-14.6,-9 H14.6 M-14.6,-25 H14.6" stroke="#8a7a6a" stroke-width="2" stroke-linecap="round"/>` +
      `<ellipse cx="0" cy="-34" rx="13" ry="3.6" fill="${COL.woodDk}" stroke="${O}" stroke-width="2"/><ellipse cx="0" cy="-33.6" rx="10" ry="2.3" fill="${COL.water}"/>` +
      `<path d="M13.6,-6 h4.6 v3.6" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.6,-6 h4.6 v3.6" fill="none" stroke="#c9a050" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>` +
      `</g>`;
  }
  // Backdrop pass (2026-12-31): a glasshouse, a potting bench and a garden wall with climbing roses
  // a little glasshouse: a cream-framed glass house with a pitched roof, panes catching the light, pots on its shelf;
  // stands on (0, 0), about 64 wide and 58 tall
  function glasshouse() {
    const F = "#f4ecda", G = "#ffcf73", GL = "#ffe6a8";   // evening: lit from inside
    let s = `<rect x="-32" y="-30" width="64" height="30" fill="${G}" stroke="${O}" stroke-width="2.2"/>`;
    s += `<path d="M-35 -30L0 -58L35 -30Z" fill="${G}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`;
    s += `<path d="M-26 -36L-8 -50M10 -44L18 -38M-24 -24l8 -8M14 -22l6 -6" stroke="${GL}" stroke-width="2.4" stroke-linecap="round"/>`;
    // potted plants inside on the staging, seen through the glass
    [[-22, "#7cc46a"], [-12, "#ff9fb2"], [12, "#ffd45e"], [22, "#7cc46a"]].forEach(([x, c]) => { s += `<circle cx="${x}" cy="-14" r="4.2" fill="${c}" stroke="${O}" stroke-width="1.3"/><path d="M${x - 3.4} -10h6.8l-1 5h-4.8Z" fill="#d98a5e" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>`; });
    s += `<path d="M-30 -5H30" stroke="${O}" stroke-width="1.4"/>`;
    // the frame: glazing bars, the ridge and the door
    s += `<path d="M-16 -30V0M16 -30V0M-32 -15H-8M8 -15H32M-17 -43L-17 -30M17 -43L17 -30M0 -58V-30" fill="none" stroke="${F}" stroke-width="3.4" stroke-linecap="round"/>`;
    s += `<path d="M-16 -30V0M16 -30V0M-32 -15H-8M8 -15H32M-17 -43L-17 -30M17 -43L17 -30M0 -58V-30" fill="none" stroke="${O}" stroke-width="0.9" stroke-linecap="round" opacity="0.55"/>`;
    s += `<rect x="-8" y="-24" width="16" height="24" fill="${GL}" stroke="${O}" stroke-width="1.8"/><path d="M0 -24V0" stroke="${F}" stroke-width="2.4"/><circle cx="4" cy="-11" r="1.3" fill="#c9a050"/>`;
    s += `<path d="M-35 -30L0 -58L35 -30" fill="none" stroke="${F}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M-35 -30L0 -58L35 -30" fill="none" stroke="${O}" stroke-width="1.2" stroke-linejoin="round" opacity="0.6"/>`;
    s += `<rect x="-34" y="-2" width="68" height="5" rx="2" fill="#c9a27a" stroke="${O}" stroke-width="1.8"/><circle cx="0" cy="-60" r="2.6" fill="#e0bd72" stroke="${O}" stroke-width="1.4"/>`;
    return s;
  }
  // a potting bench: a slatted wooden table with pots of seedlings on top and a sack and a pot stack underneath;
  // stands on (0, 0), about 56 wide and 44 tall
  function pottingBench() {
    let s = `<path d="M-24 0V-22M24 0V-22M-20 0V-20M20 0V-20" stroke="${O}" stroke-width="4.4" stroke-linecap="round"/><path d="M-24 0V-22M24 0V-22" stroke="${COL.woodDk}" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<rect x="-22" y="-9" width="44" height="3.6" rx="1.5" fill="${COL.wood}" stroke="${O}" stroke-width="1.5"/>`;
    s += `<path d="M-15 -9c-1 -6 1 -10 6 -10s7 4 6 10Z" fill="#e6d5b0" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 -9h10l-1 -4h-8Z M9 -13h8l-1 -3h-6Z" fill="#d98a5e" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>`;
    s += `<rect x="-28" y="-26" width="56" height="5.4" rx="2" fill="${COL.woodLt}" stroke="${O}" stroke-width="1.8"/>`;
    [[-17, COL.leaf], [-4, "#ff9fb2"], [10, COL.leaf]].forEach(([x, c], k) => {
      s += `<path d="M${x - 5} -36h10l-1.4 10h-7.2Z" fill="#d98a5e" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/><rect x="${x - 5.8}" y="-37.6" width="11.6" height="3" rx="1" fill="#e9a274" stroke="${O}" stroke-width="1.3"/>`;
      s += k === 1 ? `<path d="M${x} -38v-4" stroke="${COL.leafDk}" stroke-width="1.6"/><circle cx="${x}" cy="-44" r="3.4" fill="${c}" stroke="${O}" stroke-width="1.3"/><circle cx="${x}" cy="-44" r="1.2" fill="#ffd45e"/>`
        : `<path d="M${x} -38c-4 -2 -6 -6 -5 -8c3 0 5 3 5 8c0 -5 2 -8 5 -8c1 2 -1 6 -5 8Z" fill="${c}" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>`;
    });
    s += `<path d="M18 -27l2 -6h6l-1 6Z" fill="#9cc4d8" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>`;
    return s;
  }
  // a mellow brick garden wall along a hill's crest (f gives the crest's height), coping on top, climbing roses on it
  function roseWall(w, f, r, hgt) {
    const step = 10, pts = [];
    for (let x = -10; x <= w + 10; x += step) pts.push([x, f(x)]);
    const top = pts.map(([x, y]) => `${f1(x)},${f1(y - hgt)}`).join(" L"), foot = pts.slice().reverse().map(([x, y]) => `${f1(x)},${f1(y + 4)}`).join(" L");
    let s = `<path d="M${top} L${foot} Z" fill="#e0a487" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`;
    // brick joints: short offset dashes in two courses, a shade of the wall (not a stripe pattern: uneven lengths)
    let j = "";
    for (let c = 0; c < 2; c++) for (let x = (c ? 8 : 0) + r() * 6; x < w + 10; x += 15 + r() * 8) { const y = f(x) - hgt * (0.32 + c * 0.34); j += `M${f1(x)},${f1(y - 2.6)}v5.2`; }
    s += `<path d="${j}" stroke="#c98c70" stroke-width="1.4" stroke-linecap="round"/>`;
    s += `<path d="M${pts.map(([x, y]) => `${f1(x)},${f1(y - hgt)}`).join(" L")}" fill="none" stroke="${O}" stroke-width="7.6" stroke-linecap="round"/><path d="M${pts.map(([x, y]) => `${f1(x)},${f1(y - hgt)}`).join(" L")}" fill="none" stroke="#efe2c6" stroke-width="4.4" stroke-linecap="round"/>`;
    // the climbing roses: a curling green vine over the wall's face with roses and leaves along it, in loose clumps
    for (let x0 = 10 + r() * 30; x0 < w - 10; x0 += 46 + r() * 50) {
      const len = 24 + r() * 26;
      let v = "", fl = "";
      for (let t = 0; t <= len; t += 4) { const x = x0 + t, y = f(x) - hgt * (0.35 + 0.35 * Math.sin(t / 7 + x0)); v += (t ? " L" : "M") + f1(x) + "," + f1(y); }
      s += `<path d="${v}" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="${v}" fill="none" stroke="${COL.leafDk}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
      for (let t = 2; t <= len; t += 7 + r() * 4) {
        const x = x0 + t, y = f(x) - hgt * (0.35 + 0.35 * Math.sin(t / 7 + x0));
        if (r() < 0.45) fl += `<ellipse cx="${f1(x + 2)}" cy="${f1(y - 3)}" rx="3" ry="1.8" transform="rotate(-30 ${f1(x + 2)} ${f1(y - 3)})" fill="${COL.leaf}" stroke="${O}" stroke-width="1.1"/>`;
        else { const c = ["#f0748a", "#ff9fb2", "#e85a6e", "#fff0c8"][(r() * 4) | 0]; fl += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${hgt > 28 ? 5 : 4.2}" fill="${c}" stroke="${O}" stroke-width="1.3"/><path d="M${f1(x - 1.4)},${f1(y - 0.4)}q1.4 -1.6 2.8 0" fill="none" stroke="${shade(c)}" stroke-width="1.1" stroke-linecap="round"/>`; }
      }
      s += fl;
    }
    return s;
  }
  function wall(w, h, busy = []) {
    const r = rnd(1234 + Math.round(w) * 7 + Math.round(h));
    let s = `<rect width="${w}" height="${h}" fill="#b287ad"/>`;
    // each hill's crest as a gentle wave, sampled so trees and flowers can stand right on it
    const crest = (y0, amp, ph, waves) => (x) => y0 + amp * Math.sin((x / w) * Math.PI * waves + ph);
    const big = w >= 700 && h >= 700, waves = Math.max(1.6, w / 380);
    const H1 = crest(h * 0.3, h * 0.03, 0.7, waves), H2 = crest(h * 0.5, h * 0.028, 2.3, waves * 0.8), H3 = crest(h * 0.72, h * 0.022, 4.2, waves * 1.1);
    const hill = (f, col) => { let d = `M0,${f1(h)}`; for (let x = 0; x <= w + 10; x += 10) d += ` L${f1(x)},${f1(f(x))}`; return `<path d="${d} L${f1(w)},${f1(h)} Z" fill="${col}"/>`; };
    const fits = (l, t, rr, b) => l >= 3 && rr <= w - 3 && t >= 3 && b <= h - 2 && !busy.some((o) => l < o.r && rr > o.l && t < o.b && b > o.t);
    // backdrop pass (2026-12-31): a paler sky low down behind a bumpy cloud-bank edge, a soft far bank along the top
    // (flat fills), then clouds and the sun in the open sky, where they are seen whole
    {
      const bumpy = (y0, a, step) => { let d = `M-20,${f1(h)} V${f1(y0)}`; for (let x = -20; x < w + 20;) { const bw = step + r() * step; d += ` Q${f1(x + bw / 2)},${f1(y0 - a - r() * a)} ${f1(x + bw)},${f1(y0 + r() * 5)}`; x += bw; } return d + ` V${f1(h)} Z`; };
      s += `<path d="${bumpy(Math.max(60, h * 0.17), 14, 60)}" fill="${COL.sky}"/>`;
      let d = `M-20,0 V${f1(Math.min(46, h * 0.06))}`;
      for (let x = -20; x < w + 20;) { const bw = 50 + r() * 50; d += ` Q${f1(x + bw / 2)},${f1(Math.min(46, h * 0.06) + 14 + r() * 14)} ${f1(x + bw)},${f1(Math.min(46, h * 0.06) - r() * 4)}`; x += bw; }
      s += `<path d="${d} V0 Z" fill="#9a76a6"/>`;
      const fitsS = (l, t, rr, b) => l >= 3 && rr <= w - 3 && t >= 3 && b <= h - 2 && !busy.some((o) => l < o.r && rr > o.l && t < o.b && b > o.t);
      const k = w >= 700 ? 1.4 : 1;
      for (let t = 0; t < 80; t++) {   // the sun, half behind a cloud
        const sx = 30 + r() * (w - 80), sy = 26 + r() * Math.max(10, h * 0.22);
        if (!fitsS(sx - 30 * k, sy - 28 * k, sx + 48 * k, sy + 22 * k)) continue;
        s += `<g transform="translate(${f1(sx)} ${f1(sy)}) scale(${k})">`;
        s += `<path d="M4,-16 A16,16 0 1 0 14,10 A13,13 0 1 1 4,-16 Z" fill="#fff1c4" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`;
        s += star(-26, -14, 4) + star(34, -22, 3.2);
        s += cloud(20, 20, 46, COL.cloud) + `</g>`;
        busy.push({ l: sx - 34 * k, t: sy - 32 * k, r: sx + 52 * k, b: sy + 26 * k });
        break;
      }
      for (let n = 0, t = 0; n < Math.ceil(w / (w >= 700 ? 220 : 260)) && t < 200; t++) {
        const cw = (w >= 700 ? 84 : 58) * (0.8 + r() * 0.4), cx = cw / 2 + 4 + r() * (w - cw - 8), cy = 20 + r() * Math.max(10, h * 0.42);
        if (!fitsS(cx - cw / 2 - 16, cy - cw * 0.45 - 6, cx + cw / 2 + 16, cy + 6)) continue;
        s += `<g class="rg-drift${n % 2 ? " b" : ""}">${cloud(cx, cy, cw, COL.cloud)}</g>`;
        busy.push({ l: cx - cw / 2 - 26, t: cy - cw * 0.45 - 14, r: cx + cw / 2 + 26, b: cy + 14 }); n++;
      }
    }
    s += hill(H1, COL.hill1);
    // the far ridge: a loose row of house trees
    if (window.HOUSE_TREES) {
      const ts = big ? 1.3 : 0.95, tw = 36 * ts, th = 50 * ts;
      if (h >= 600)
      for (let x = 18 + r() * 30; x < w - 18; x += (big ? 64 : 46) + r() * 46) {
        const y = H1(x) + 5 * ts;
        if (!fits(x - tw / 2, y - th, x + tw / 2, y + 2)) continue;
        busy.push({ l: x - tw / 2 - 4, t: y - th, r: x + tw / 2 + 4, b: y + 2 });
        s += HOUSE_TREES.svg(["oak", "apple", "pine", "blossom", "oak", "poplar", "birch"][(r() * 7) | 0], x, y, ts, r());
      }
    }
    s += hill(H2, COL.hill2);
    // a row of round hedge bushes along the middle hill's crest (a band, so it may pass behind the garden)
    for (let x = -6 + r() * 10; x < w + 20; x += (big ? 30 : 20) + r() * 14) {
      const br = (big ? 16 : 11) * (0.8 + r() * 0.4), y = H2(x) - br * 0.15;
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(br)}" fill="${r() < 0.5 ? "#4f7458" : "#5c8160"}" stroke="${O}" stroke-width="2"/>`;
      if (r() < 0.3) s += daisy(x - br * 0.2, y - br * 0.3, big ? 0.7 : 0.5, r() < 0.5 ? "#ffd0da" : PAPER);
    }
    s += `<path d="M0,${f1(h)} ${Array.from({ length: Math.ceil(w / 10) + 2 }, (_, i) => `L${f1(i * 10)},${f1(H2(i * 10) + (big ? 12 : 8))}`).join(" ")} L${f1(w)},${f1(h)} Z" fill="${COL.hill2}" stroke="${O}" stroke-width="2"/>`;
    // on the middle hill: the glasshouse and the potting shed (house prop), each where it is seen whole
    {
      const k = big ? 2.1 : 1;
      for (const [what, wd, ht] of [["glass", 70, 62], ["shed", 54, 54]]) {
        for (let t = 0; t < 120; t++) {
          const kk = k * (t < 40 ? 1 : t < 80 ? 0.85 : 0.72), x = 8 + (wd * kk) / 2 + r() * (w - wd * kk - 16), y = H2(x) + 6 * kk;
          if (!fits(x - (wd * kk) / 2 - 4, y - ht * kk - 4, x + (wd * kk) / 2 + 4, y + 2)) continue;
          busy.push({ l: x - (wd * kk) / 2 - 10, t: y - ht * kk - 6, r: x + (wd * kk) / 2 + 10, b: y + 4 });
          s += what === "glass" ? `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(kk)})">${glasshouse()}</g>`
            : (window.HOUSE_PROPS ? HOUSE_PROPS.svg("shed", { x, y: y + 2, size: 54 * kk }) : "");
          break;
        }
      }
    }
    s += hill(H3, COL.hill3);
    s += roseWall(w, H3, r, big ? 34 : 24);
    // little daisies and tufts dotted over the near hills, where nothing sits in front of them
    for (let n = 0, t = 0; n < Math.round((w * h) / (big ? 16000 : 8000)) && t < 900; t++) {
      const x = 8 + r() * (w - 16), lo = Math.min(H2(x) + 22, h - 10), y = lo + r() * Math.max(0, h - 10 - lo);
      if (Math.abs(y - H3(x)) < 30 || !fits(x - 8, y - 12, x + 8, y + 2)) continue;
      s += r() < 0.7 ? tuft(x, y, big ? 1.2 : 0.9) : daisy(x, y - 4, big ? 1 : 0.75, ["#fffaf3", "#ffd0da", "#fff0b0"][(r() * 3) | 0]);
      n++;
    }
    // evening: fireflies over the near hills, in the open air only
    for (let n = 0, t = 0; n < Math.round((w * h) / (big ? 50000 : 30000)) && t < 600; t++) {
      const x = 8 + r() * (w - 16), y = H1(x) + r() * Math.max(0, H3(x) - 20 - H1(x));
      if (!fits(x - 7, y - 7, x + 7, y + 7)) continue;
      s += firefly(x, y, big ? 1.3 : 1, r() * 4); n++;
    }
    // the flower border along the foot: tulips, wildflowers, the odd sunflower, and one rain barrel
    const items = [];
    const sz = big ? 54 : 34;
    {
      const tryPut = (wd, ht, y0, y1, tries) => { for (let k = 0; k < tries; k++) { const x = wd / 2 + 4 + r() * (w - wd - 8), y = y0 + r() * (y1 - y0); if (fits(x - wd / 2, y - ht, x + wd / 2, y + 2)) { busy.push({ l: x - wd / 2 - 6, t: y - ht - 4, r: x + wd / 2 + 6, b: y + 6 }); return [x, y]; } } return null; };
      // everything stands in one border along the foot of the screen, lowest in front
      const foot = Math.max(H3(w / 2) + 30, h - (big ? 60 : 40));
      const bs = big ? 1.5 : 1.1, at = tryPut(36 * bs, 36 * bs, foot, h - 6, 300);
      if (at) items.push([at[1], barrel(at[0], at[1], bs)]);
      const pb = tryPut(58 * bs, 48 * bs, foot, h - 6, 300) || (h > w ? tryPut(58 * bs, 48 * bs, H3(w / 2) + 48 * bs, h - 4, 300) : null);
      if (pb) items.push([pb[1], `<g transform="translate(${f1(pb[0])} ${f1(pb[1])}) scale(${f1(bs)})">${pottingBench()}</g>`]);
      if (window.HOUSE_PROPS) {
        const n = Math.min(18, Math.round(w / (big ? 70 : 52)));
        const kinds = [["tulips", 0], ["wildflowers", 0], ["watering-can", 0], ["seed-crate", 0], ["tulips", 2], ["wildflowers", 1], ["sunflower", 0], ["wheelbarrow", 0], ["tulips", 1], ["wildflowers", 2]];
        for (let i = 0; i < n; i++) {
          const [name, v] = kinds[i % kinds.length], size = sz * (name === "sunflower" ? 1.2 : 1);
          // on an upright phone the foot is the button row: the flowers stand in the gap above it instead
          const p = tryPut(size * 0.8, size, foot, h - 4, 160) || (h > w ? tryPut(size * 0.8, size, H3(w / 2) + size, h - 4, 240) : null);
          if (p) items.push([p[1], HOUSE_PROPS.svg(name, { x: p[0], y: p[1], size, variant: v })]);
        }
      }
    }
    return s + items.sort((a, b) => a[0] - b[0]).map((q) => q[1]).join("");
  }
  // the header ornament: a little raindrop that bobs on the plate's corner
  function ornament() { return `<svg viewBox="-12 -14 24 26" aria-hidden="true"><g class="orn-bob">${drop(0, 0, 1.5, COL.water, 1.6)}<path d="M-3.6,-1 q-1,4 2,6" fill="none" stroke="${COL.waterLt}" stroke-width="1.8" stroke-linecap="round"/></g></svg>`; }
  // the win card's picture: a bed in full bloom under a little rainbow
  function thumb(key) {
    const b = rainbowBands({ C: 2, R: 1 });
    return `<svg viewBox="-28 -60 172 128" aria-hidden="true">` + b.map((x) => `<path d="${x.d}" fill="none" stroke="${x.c}" stroke-width="${f1(x.w + 0.6)}"/>`).join("") +
      `<path d="${b[0].d}" fill="none" stroke="${O}" stroke-width="1.6" transform="translate(0 0)"/>` +
      `<path d="M-14,70 C10,40 106,40 130,70 Z" fill="${COL.hill2}" stroke="${O}" stroke-width="2.4"/>` +
      `<g transform="translate(58 24) scale(1.35)">${bed(0, 0, 1, 1, key, true)}</g>` + `</svg>`;
  }


  // ---------- a whole garden, as layer strings (the board draws them into its own groups; pictures join them) ----------
  // counts: Map bed -> drops shown (default: from the cans); big: Set of beds in full bloom; noCans: hide the cans
  function layers(p, cans, o = {}) {
    const G = window.Garden, beds = new Map(p.beds.map(([i, n]) => [i, n]));
    const shown = o.waterCans || cans;
    const counts = o.counts || G.drops(p, shown);
    const segs = new Map(), wet = new Set();
    shown.forEach((c) => {
      const cells = G.path(p, c), pts = streamPts(p, cells);
      cells.forEach((k) => wet.add(k));
      for (let k = 0; k + 1 < pts.length; k++) {
        const key = pts[k].join(",") + ">" + pts[k + 1].join(",");
        const sg = segs.get(key) || { a: pts[k], b: pts[k + 1], n: 0 };
        sg.n++; segs.set(key, sg);
      }
    });
    const canSet = new Set(cans);
    let arrows = "", bedsS = "", marks = "", cansS = "";
    for (let i = 0; i < p.R * p.C; i++) {
      if (beds.has(i) || canSet.has(i)) continue;
      const [x, y] = cell((i / p.C) | 0, i % p.C);
      arrows += arrow(x, y, p.g[i], wet.has(i));
    }
    p.beds.forEach(([i, n]) => {
      const [x, y] = cell((i / p.C) | 0, i % p.C), have = counts.get(i) || 0;
      bedsS += `<g class="bed" data-i="${i}">${bed(x, y, n, have, i, o.big && o.big.has(i))}</g>`;
      marks += `<g class="marks" data-i="${i}">${bedMarks(x, y, n, have)}</g>`;
    });
    if (!o.noCans) cans.forEach((i) => { const [x, y] = cell((i / p.C) | 0, i % p.C); cansS += `<g class="can" data-i="${i}">${can(x, y, p.g[i], 0.92)}</g>`; });
    return { water: streams([...segs.values()]), arrows, beds: bedsS, marks, cans: cansS, counts };
  }
  function picture(p, cans, o = {}) {
    const L = layers(p, cans, o);
    return plot(p, o.seed) + brook(p) + L.water + L.arrows + L.beds + L.cans + L.marks;
  }

  return { layers, picture, O, PAPER, COL, CELL, PAD, RIM, BROOK, cell, shade, barrel, drop, flower, daisy, bed, bedMarks, can, canIcon, arrow, plot, tuft, brook, streamPts, streams, cloud, rain, rainbowBands, rainbow, snail, wall, palmHouse, fountain, lampPost, ornament, thumb, bloomOf, check, rnd, RAINBOW, firefly, star };
})();
