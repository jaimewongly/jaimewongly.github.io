/* Rain Garden art: every drawing is an SVG string in flat fills with the one house outline (#7a4e32), no gradients.
 * The board is drawn in units of one cell = 58. ART.cell(r, c) gives a cell's centre. */
window.ART = (function () {
  "use strict";
  const O = "#7a4e32", PAPER = "#fffaf3";
  const COL = {
    grass: "#acd47e", grassLine: "#97c46a", grassDk: "#8bb85c", arrow: "#5f8f42", arrowSoft: "#77a852", tuftDk: "#7fae52",   // G2: a deeper lawn
    tuft: "#8fbf5f",
    soil: "#a0704a", soilDk: "#8a5c3c", soilLt: "#c9a27a",
    wood: "#d39a5e", woodDk: "#b07a45", woodLt: "#e6b981",
    stone: "#d8c196", stoneDk: "#a98c62", stoneLt: "#e6d5b0", stoneFoot: "#9c8058",
    water: "#8fc6f0", waterDk: "#5f9fd6", waterLt: "#c4e2f8", puddle: "#cfe7f8",
    pink: "#ff9fb2", yellow: "#ffd45e", coral: "#f08a6e", leaf: "#7cc46a", leafDk: "#5ea94f", ok: "#5f9e45",
    can: "#76c9bd", canDk: "#4f9f93", canLt: "#b2e3da",
    cloud: "#f4f1ea", cloudDk: "#dcd8cf", rainCloud: "#c9d3dd", rainCloudDk: "#aebccb",
    sky: "#d7ecf4", hill1: "#c8e2a2", hill2: "#bfdc98", hill3: "#acd085",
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
    const id = "rg-wall-" + (++wallN), TONES = [COL.stone, "#e4d1a9", "#cdb487", COL.stone];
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
      else { const x = cx + (left ? 10 : CELL - 10), y = cy + CELL - 10; o += [0, 120, 240].map((a) => `<circle cx="${f1(x + Math.cos((a - 90) * Math.PI / 180) * 2.8)}" cy="${f1(y + Math.sin((a - 90) * Math.PI / 180) * 2.8)}" r="2.7" fill="#8fc463" stroke="#6f9f4a" stroke-width="1"/>`).join(""); }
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
    // in the sky the arch stands clear of Hazel, who peeks over the plot's top-right corner
    const cx = sky ? (W - 92) / 2 + 4 : W / 2;
    const base = sky ? PAD : H + PAD, rx0 = sky ? (W - 92) / 2 - 4 : W / 2 - 4, ry0 = sky ? sky + PAD - 2 : H + PAD + 8;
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
  function wall(w, h, busy = []) {
    const r = rnd(1234 + Math.round(w) * 7 + Math.round(h));
    let s = `<rect width="${w}" height="${h}" fill="${COL.sky}"/>`;
    // each hill's crest as a gentle wave, sampled so trees and flowers can stand right on it
    const crest = (y0, amp, ph, waves) => (x) => y0 + amp * Math.sin((x / w) * Math.PI * waves + ph);
    const big = w >= 700 && h >= 700, waves = Math.max(1.6, w / 380);
    const H1 = crest(h * 0.3, h * 0.03, 0.7, waves), H2 = crest(h * 0.5, h * 0.028, 2.3, waves * 0.8), H3 = crest(h * 0.72, h * 0.022, 4.2, waves * 1.1);
    const hill = (f, col) => { let d = `M0,${f1(h)}`; for (let x = 0; x <= w + 10; x += 10) d += ` L${f1(x)},${f1(f(x))}`; return `<path d="${d} L${f1(w)},${f1(h)} Z" fill="${col}"/>`; };
    const fits = (l, t, rr, b) => l >= 3 && rr <= w - 3 && t >= 3 && b <= h - 2 && !busy.some((o) => l < o.r && rr > o.l && t < o.b && b > o.t);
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
    s += hill(H2, COL.hill2) + hill(H3, COL.hill3);
    // the flower border along the foot: tulips, wildflowers, the odd sunflower, and one rain barrel
    const items = [];
    const sz = big ? 54 : 34;
    {
      const tryPut = (wd, ht, y0, y1, tries) => { for (let k = 0; k < tries; k++) { const x = wd / 2 + 4 + r() * (w - wd - 8), y = y0 + r() * (y1 - y0); if (fits(x - wd / 2, y - ht, x + wd / 2, y + 2)) { busy.push({ l: x - wd / 2 - 6, t: y - ht - 4, r: x + wd / 2 + 6, b: y + 6 }); return [x, y]; } } return null; };
      // everything stands in one border along the foot of the screen, lowest in front
      const foot = Math.max(H3(w / 2) + 30, h - (big ? 60 : 40));
      const bs = big ? 1.5 : 1.1, at = tryPut(36 * bs, 36 * bs, foot, h - 6, 300);
      if (at) items.push([at[1], barrel(at[0], at[1], bs)]);
      if (window.HOUSE_PROPS) {
        const n = Math.min(18, Math.round(w / (big ? 70 : 52)));
        const kinds = [["tulips", 0], ["wildflowers", 0], ["seed-crate", 0], ["tulips", 2], ["wildflowers", 1], ["sunflower", 0], ["wheelbarrow", 0], ["tulips", 1], ["wildflowers", 2]];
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

  return { layers, picture, O, PAPER, COL, CELL, PAD, RIM, BROOK, cell, shade, barrel, drop, flower, daisy, bed, bedMarks, can, canIcon, arrow, plot, tuft, brook, streamPts, streams, cloud, rain, rainbowBands, rainbow, snail, wall, ornament, thumb, bloomOf, check, rnd, RAINBOW };
})();
