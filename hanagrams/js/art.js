/* Hanagrams art: a spring hillside in cherry-blossom time. The page wall (a warm spring sky, far mountains, a temple
 * roof on a far ridge, green hills dotted with cherry trees, and big blossoming branches framing the screen), the
 * five-petal blossom mat the letter tiles sit on, the tiles, the potted cherry sapling that blossoms as words are
 * finished, and the drifting petals. Flat fills, one warm-brown outline, no gradients, never pure white.
 * Real cherry blossoms: five petals, each with a little notch at its tip, a deep pink heart and a ring of stamens. */
window.ART = (function () {
  "use strict";
  const O = "#7a4e32", CREAM = "#fffaf3";
  const n = (v) => Math.round(v * 10) / 10;
  const C = {
    sky: "#f3cfac", sky2: "#f7dcc0", sun: "#fae6cc",
    far: "#d9a9a4", far2: "#c98f93", farLine: "#d1a3aa",
    hill1: "#b5c785", hill2: "#9ab46f", hill3: "#80a05a", bank: "#7d9a59", grassLine: "#6e8b4c",
    pet: "#f5bccb", petL: "#fbdde4", petV: "#e695ab", heart: "#d6607f", stamen: "#b8476a", anther: "#f0c24e",
    pet2: "#f0a3b8", pet2L: "#f8cad5", pet2V: "#d97c97",
    bud: "#e2839d", budL: "#f0aabd", sepal: "#8a6a3a",
    bark: "#6d4636", barkL: "#8c6250", lent: "#a07a64",
    leaf: "#94bb60", leafL: "#b4d283", leafV: "#6e9445",
    roof: "#8b5a62", roofL: "#a8737a", wall: "#f2dcc0", post: "#c26b55",
    tree: "#f1b3c3", treeL: "#f8d2dc", treeD: "#e092a8",
  };
  // the three tile states, all readable with dark letters: green right spot, gold right word, cream not in this word
  const TILE = {
    n: { face: "#fbefd9", band: "#fff7ea", ledge: "#d5b58a", text: "#5a3a26" },
    g: { face: "#a5cf78", band: "#c2e09c", ledge: "#6c9845", text: "#25421a" },
    y: { face: "#f4c85a", band: "#f9dc8c", ledge: "#c0922b", text: "#47320d" },
  };

  /* ---------- a blossom ---------- */
  // one petal pointing up from 0,0 with its tip notched; R = length
  function petalD(R, wk = 0.62) {
    const w = R * wk;
    return `M0,0 C${n(-w * .55)},${n(-R * .16)} ${n(-w * .92)},${n(-R * .7)} ${n(-w * .36)},${n(-R * .98)} Q${n(-w * .14)},${n(-R * 1.06)} 0,${n(-R * .88)} Q${n(w * .14)},${n(-R * 1.06)} ${n(w * .36)},${n(-R * .98)} C${n(w * .92)},${n(-R * .7)} ${n(w * .55)},${n(-R * .16)} 0,0Z`;
  }
  // a full blossom at x,y: r = petal length, rot = turn, o.deep = the deeper pink, o.lw = outline width, o.tilt squashes it (3/4 view)
  function blossom(x, y, r, rot = 0, o = {}) {
    const lw = o.lw || Math.max(1, r * 0.075), P = o.deep ? [C.pet2, C.pet2L, C.pet2V] : [C.pet, C.petL, C.petV];
    const pd = petalD(r), inner = petalD(r * 0.8, 0.5);
    let s = "";
    for (let k = 0; k < 5; k++) {
      const a = rot + k * 72;
      s += `<g transform="rotate(${n(a)})"><path d="${pd}" fill="${P[0]}" stroke="${O}" stroke-width="${n(lw)}" stroke-linejoin="round"/>` +
        (r > 6 ? `<path d="${inner}" fill="none" stroke="${P[1]}" stroke-width="${n(lw * 0.9)}" transform="translate(0 ${n(-r * .05)})"/>` : "") +
        (r > 9 ? `<path d="M0,${n(-r * .18)} L0,${n(-r * .62)} M${n(-r * .12)},${n(-r * .2)} L${n(-r * .2)},${n(-r * .52)} M${n(r * .12)},${n(-r * .2)} L${n(r * .2)},${n(-r * .52)}" stroke="${P[2]}" stroke-width="${n(lw * .8)}" stroke-linecap="round"/>` : "") + `</g>`;
    }
    // the heart and the stamens
    const hr = r * 0.26;
    s += `<path d="${starD(hr, hr * .55, 5, rot + 36)}" fill="${C.heart}" stroke="${O}" stroke-width="${n(lw * .7)}" stroke-linejoin="round"/>`;
    if (r > 5) {
      let st = "", dots = "";
      const ns = r > 12 ? 9 : 6;
      for (let k = 0; k < ns; k++) {
        const a = (rot + k * (360 / ns) + 10) * Math.PI / 180, L = r * (0.42 + 0.08 * ((k * 3) % 2));
        st += `M${n(Math.cos(a) * hr * .4)},${n(Math.sin(a) * hr * .4)} L${n(Math.cos(a) * L)},${n(Math.sin(a) * L)} `;
        dots += `<circle cx="${n(Math.cos(a) * L)}" cy="${n(Math.sin(a) * L)}" r="${n(Math.max(0.9, r * .055))}" fill="${C.anther}" stroke="${O}" stroke-width="${n(lw * .45)}"/>`;
      }
      s += `<path d="${st}" stroke="${C.stamen}" stroke-width="${n(Math.max(0.7, lw * .6))}" stroke-linecap="round" fill="none"/>` + dots;
    }
    const sq = o.tilt ? ` scale(1 ${o.tilt})` : "";
    return `<g transform="translate(${n(x)} ${n(y)})${sq}">${s}</g>`;
  }
  function starD(R, r, k, rot) {
    let d = "";
    for (let i = 0; i < k * 2; i++) { const a = (rot + i * 180 / k - 90) * Math.PI / 180, rr = i % 2 ? r : R; d += (i ? "L" : "M") + n(Math.cos(a) * rr) + "," + n(Math.sin(a) * rr); }
    return d + "Z";
  }
  // a closed bud on a short stalk
  function bud(x, y, r, ang, lw = 1.4) {
    return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(ang)})"><path d="M0,0 L0,${n(-r * .9)}" stroke="${C.sepal}" stroke-width="${n(r * .22)}" stroke-linecap="round"/>` +
      `<path d="M0,${n(-r * .8)} C${n(-r * .55)},${n(-r * 1.1)} ${n(-r * .5)},${n(-r * 1.85)} 0,${n(-r * 2.2)} C${n(r * .5)},${n(-r * 1.85)} ${n(r * .55)},${n(-r * 1.1)} 0,${n(-r * .8)}Z" fill="${C.bud}" stroke="${O}" stroke-width="${n(lw)}"/>` +
      `<path d="M${n(-r * .12)},${n(-r * 1.1)} Q${n(-r * .2)},${n(-r * 1.6)} 0,${n(-r * 2)}" fill="none" stroke="${C.budL}" stroke-width="${n(lw)}" stroke-linecap="round"/>` +
      `<path d="M0,${n(-r * .7)} C${n(-r * .45)},${n(-r * .8)} ${n(-r * .4)},${n(-r * 1.15)} ${n(-r * .2)},${n(-r * 1.3)} L0,${n(-r * 1.05)} L${n(r * .2)},${n(-r * 1.3)} C${n(r * .4)},${n(-r * 1.15)} ${n(r * .45)},${n(-r * .8)} 0,${n(-r * .7)}Z" fill="#9a7a3e" stroke="${O}" stroke-width="${n(lw * .8)}" stroke-linejoin="round"/></g>`;
  }
  // a young leaf (cherry leaves open bronze-green with the flowers)
  function leaf(x, y, L, ang, lw = 1.3) {
    const w = L * .34;
    return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(ang)})"><path d="M0,0 C${n(-w)},${n(-L * .25)} ${n(-w * .8)},${n(-L * .8)} 0,${n(-L)} C${n(w * .8)},${n(-L * .8)} ${n(w)},${n(-L * .25)} 0,0Z" fill="${C.leaf}" stroke="${O}" stroke-width="${n(lw)}" stroke-linejoin="round"/>` +
      `<path d="M0,0 C${n(-w * .9)},${n(-L * .3)} ${n(-w * .7)},${n(-L * .75)} 0,${n(-L * .97)} Z" fill="${C.leafL}"/>` +
      `<path d="M0,${n(-L * .05)} L0,${n(-L * .9)} M0,${n(-L * .35)} L${n(-w * .55)},${n(-L * .5)} M0,${n(-L * .55)} L${n(w * .5)},${n(-L * .7)}" stroke="${C.leafV}" stroke-width="${n(lw * .7)}" stroke-linecap="round" fill="none"/></g>`;
  }
  // one loose petal (drifting or fallen)
  function loosePetal(x, y, r, ang, col = C.pet, lw = 1.1) {
    return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(ang)})"><path d="${petalD(r, .7)}" transform="translate(0 ${n(r / 2)})" fill="${col}" stroke="${O}" stroke-width="${n(lw)}" stroke-linejoin="round"/></g>`;
  }

  /* ---------- branches ---------- */
  // a tapered branch through pts (Catmull-Rom), with the cherry's horizontal bark marks
  function cr(P, seg = 6) {
    const out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      for (let t = 0; t < seg; t++) {
        const u = t / seg, u2 = u * u, u3 = u2 * u;
        out.push([0, 1].map((k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3)));
      }
    }
    out.push(P[P.length - 1]);
    return out;
  }
  function branch(pts, w0, w1, lw = 2.6, marks = true) {
    const d = cr(pts, 8), L = [], R = [], mk = [];
    d.forEach((p, i) => {
      const a = d[Math.max(0, i - 1)], b = d[Math.min(d.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * i / (d.length - 1)) / 2;
      L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R.push([p[0] + dy / l * w, p[1] - dx / l * w]);
      if (marks && i % 5 === 2 && w > 3) mk.push([p, dx / l, dy / l, w]);
    });
    const poly = L.concat(R.reverse()).map((p, i) => (i ? "L" : "M") + n(p[0]) + "," + n(p[1])).join("") + "Z";
    let s = `<path d="${poly}" fill="${C.bark}" stroke="${O}" stroke-width="${n(lw)}" stroke-linejoin="round"/>`;
    // the light upper side, and the lenticels: short pale dashes across the branch
    const hi = d.map((p, i) => { const a = d[Math.max(0, i - 1)], b = d[Math.min(d.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * i / (d.length - 1)) / 2; return [p[0] - dy / l * w * .45, p[1] + dx / l * w * .45]; });
    s += `<path d="${hi.map((p, i) => (i ? "L" : "M") + n(p[0]) + "," + n(p[1])).join("")}" fill="none" stroke="${C.barkL}" stroke-width="${n(Math.max(1, w0 * .12))}" stroke-linecap="round"/>`;
    s += mk.map(([p, tx, ty, w]) => { const nx = -ty, ny = tx, k = w * .5; return `<path d="M${n(p[0] + nx * k - tx * 2)},${n(p[1] + ny * k - ty * 2)} L${n(p[0] + nx * k + tx * 2)},${n(p[1] + ny * k + ty * 2)}" stroke="${C.lent}" stroke-width="${n(Math.max(1, w * .18))}" stroke-linecap="round"/>`; }).join("");
    return s;
  }

  /* ---------- the page wall ---------- */
  function rngOf(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // a distant cherry tree: a short trunk and a scalloped cloud of blossom with little flowers in it
  function farTree(x, y, s, r) {
    const pts = [], k = 9;
    for (let i = 0; i <= k; i++) {
      const a = Math.PI + (i / k) * Math.PI, rr = s * (0.92 + 0.12 * Math.sin(i * 2.3));
      pts.push([x + Math.cos(a) * rr * 1.25, y - s * .9 + Math.sin(a) * rr * .95]);
    }
    let d = `M${n(x - s * 1.2)},${n(y - s * .55)}`;
    for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = mx - x, ny = my - (y - s * .9), l = Math.hypot(nx, ny) || 1; d += ` Q${n(mx + nx / l * s * .28)},${n(my + ny / l * s * .28)} ${n(q[0])},${n(q[1])}`; }
    d += ` Q${n(x)},${n(y - s * .25)} ${n(x - s * 1.2)},${n(y - s * .55)}Z`;
    let fl = "";
    for (let i = 0; i < 7; i++) fl += blossom(x + (r() - .5) * s * 1.8, y - s * .5 - r() * s * .9, s * .16, r() * 72, { lw: .7, deep: r() < .3 });
    return `<path d="M${n(x - s * .1)},${n(y + s * .1)} L${n(x - s * .07)},${n(y - s * .6)} M${n(x)},${n(y - s * .45)} L${n(x - s * .4)},${n(y - s * .85)} M${n(x)},${n(y - s * .5)} L${n(x + s * .35)},${n(y - s * .9)}" stroke="${C.bark}" stroke-width="${n(s * .16)}" stroke-linecap="round"/>` +
      `<path d="${d}" fill="${C.tree}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M${n(x - s * .95)},${n(y - s * .62)} Q${n(x)},${n(y - s * .4)} ${n(x + s * .95)},${n(y - s * .66)}" fill="none" stroke="${C.treeD}" stroke-width="${n(s * .14)}" stroke-linecap="round"/>` + fl;
  }
  // the temple on the far ridge: two curved roofs, a vermilion post, quiet and small
  function temple(x, y, s) {   // a plain garden pavilion on the far ridge: one low roof on four posts, a rail
    const w = s * .95, ry = y - s * .62;
    return `<path d="M${n(x - w * .62)},${n(y)} V${n(ry)} M${n(x - w * .2)},${n(y)} V${n(ry)} M${n(x + w * .2)},${n(y)} V${n(ry)} M${n(x + w * .62)},${n(y)} V${n(ry)}" stroke="${O}" stroke-width="${n(s * .1)}" stroke-linecap="round"/>` +
      `<path d="M${n(x - w * .62)},${n(y)} V${n(ry)} M${n(x - w * .2)},${n(y)} V${n(ry)} M${n(x + w * .2)},${n(y)} V${n(ry)} M${n(x + w * .62)},${n(y)} V${n(ry)}" stroke="#b07a52" stroke-width="${n(s * .05)}" stroke-linecap="round"/>` +
      `<rect x="${n(x - w * .68)}" y="${n(y - s * .22)}" width="${n(w * 1.36)}" height="${n(s * .06)}" rx="1" fill="#b07a52" stroke="${O}" stroke-width="1.3"/>` +
      `<rect x="${n(x - w * .78)}" y="${n(y - 1)}" width="${n(w * 1.56)}" height="${n(s * .1)}" rx="2" fill="${C.wall}" stroke="${O}" stroke-width="1.4"/>` +
      `<path d="M${n(x - w)},${n(ry + 2)} Q${n(x - w * .4)},${n(ry - s * .1)} ${n(x - w * .2)},${n(ry - s * .4)} H${n(x + w * .2)} Q${n(x + w * .4)},${n(ry - s * .1)} ${n(x + w)},${n(ry + 2)} Z" fill="${C.roof}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M${n(x - w * .7)},${n(ry - s * .06)} Q${n(x)},${n(ry - s * .16)} ${n(x + w * .7)},${n(ry - s * .06)}" fill="none" stroke="${C.roofL}" stroke-width="1.4" stroke-linecap="round"/>`;
  }
  // a cluster of blossoms along a twig: count, and late (hidden until the win) extras
  function sprays(list, r, late) {
    return list.map(([x, y, sz, deep], k) => (k % 4 === 3 ? bud(x, y, sz * .42, (k * 47) % 80 - 40) : blossom(x, y, sz, (k * 29) % 72, { deep, lw: Math.max(1.2, sz * .07) })) + "").join("");
  }
  function pageWall(w, h) {
    const r = rngOf(1311);
    let s = `<rect width="${w}" height="${h}" fill="${C.sky}"/>`;
    // a high soft sun with a ring of rays, and shaped clouds (own random stream: the branches below must not move)
    const q2 = rngOf(2717), sr = Math.min(w, h) * .14;
    s += `<circle cx="${n(w * .2)}" cy="${n(h * .2)}" r="${n(sr * 1.32)}" fill="${C.sky2}"/>`;
    s += `<circle cx="${n(w * .2)}" cy="${n(h * .2)}" r="${n(sr)}" fill="${C.sun}" stroke="#efc9a0" stroke-width="2"/>`;
    // a soft band of warmer sky low down, behind the mountains
    s += `<path d="M-10,${n(h * .2)} Q${n(w * .3)},${n(h * .17)} ${n(w * .55)},${n(h * .21)} T${n(w + 10)},${n(h * .19)} V${n(h * .4)} H-10Z" fill="#f6d5b4"/>`;
    const cloud = (cx, cy, k, fill) => {
      const bumps = [[-1.3, .1, .5], [-.65, -.35, .7], [.1, -.55, .85], [.85, -.25, .65], [1.4, .12, .45]];
      let d = `M${n(cx - 1.75 * k)},${n(cy + .45 * k)}`;
      for (const [bx, by, br] of bumps) d += ` A${n(br * k)},${n(br * k)} 0 0 1 ${n(cx + (bx + br * .7) * k)},${n(cy + (by + br * .35) * k)}`;
      d += ` Q${n(cx + 1.9 * k)},${n(cy + .5 * k)} ${n(cx + 1.6 * k)},${n(cy + .5 * k)} Z`;
      return `<path d="${d}" fill="${fill}" stroke="#e2b893" stroke-width="2" stroke-linejoin="round"/>` +
        `<path d="M${n(cx - 1.2 * k)},${n(cy + .32 * k)} H${n(cx + 1.2 * k)}" stroke="#f0cfae" stroke-width="${n(k * .12)}" stroke-linecap="round"/>`;
    };
    const ck = Math.max(18, Math.min(34, w * .055));
    s += cloud(w * .62, h * .085, ck, "#fbe9d6");
    s += cloud(w * .92, h * .16, ck * .8, "#fae3cd");
    s += cloud(w * .38, h * .2, ck * .7, "#fae3cd");
    if (w > 600) { s += cloud(w * .08, h * .07, ck * .75, "#fbe9d6"); s += cloud(w * .78, h * .23, ck * .6, "#fae3cd"); }
    // far mountains, two ranges
    const ridge = (y0, amp, fill, line, seed) => {
      const q = rngOf(seed); let d = `M-10,${n(h)} L-10,${n(y0)}`, x = -10;
      while (x < w + 10) { const dx = 40 + q() * 70, up = (q() - .5) * amp; d += ` Q${n(x + dx * .5)},${n(y0 + up - amp * .5)} ${n(x + dx)},${n(y0 + up * .4)}`; x += dx; }
      return `<path d="${d} L${n(w + 10)},${n(h)}Z" fill="${fill}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>` + (line ? `<path d="M-10,${n(y0 + amp * .5)} H${n(w + 10)}" stroke="${line}" stroke-width="1" opacity="0"/>` : "");
    };
    s += ridge(h * .27, 46, C.far, null, 7);
    s += ridge(h * .33, 34, C.far2, null, 19);
    // far groves: a soft scalloped line of distant blossom trees peeking over the first green hill. Each puff sits on the
    // hill's own crest, so the hill hides only their feet, following its curve (Jaime 2026-12-30: no flat band cutting
    // them off). crest(x) re-traces the hill below with the same numbers.
    {
      const crest = (() => { const q = rngOf(3), y0 = h * .4, amp = 30, seg = []; let x = -10, ys = y0;
        while (x < w + 10) { const dx = 120 + q() * 160, cy = y0 - amp * (0.6 + q() * .6), ye = y0 + (q() - .5) * amp * .4; seg.push([x, dx, ys, cy, ye]); ys = ye; x += dx; }
        return (X) => { const g = seg.find(([x0, dx]) => X >= x0 && X <= x0 + dx) || seg[seg.length - 1], t = Math.max(0, Math.min(1, (X - g[0]) / g[1]));
          return (1 - t) * (1 - t) * g[2] + 2 * t * (1 - t) * g[3] + t * t * g[4]; }; })();
      const puffs = [];
      for (let x = -10; x < w + 14; x += 7 + q2() * 6) { const rr = 5 + q2() * 3.5; puffs.push([x, crest(x) + 1 + q2() * 2, rr, q2() < .3]); }
      s += puffs.map(([x, y, rr]) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr + 1.4)}" fill="${O}"/>`).join("");
      s += puffs.map(([x, y, rr, dk]) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="${dk ? C.treeD : C.tree}"/>`).join("");
    }
    // the temple on the far ridge, right
    const tx = w * .82, ty = h * .335;
    s += temple(tx, ty, Math.max(30, Math.min(54, w * .11)));
    // green hills, back to front, with cherry trees on them
    const hill = (y0, amp, fill, seed) => {
      const q = rngOf(seed); let d = `M-10,${n(h + 10)} L-10,${n(y0)}`, x = -10;
      while (x < w + 10) { const dx = 120 + q() * 160; d += ` Q${n(x + dx * .5)},${n(y0 - amp * (0.6 + q() * .6))} ${n(x + dx)},${n(y0 + (q() - .5) * amp * .4)}`; x += dx; }
      return `<path d="${d} L${n(w + 10)},${n(h + 10)}Z" fill="${fill}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`;
    };
    const dots = (y0, y1, count, sc) => {
      let o = "";
      for (let i = 0; i < count; i++) {
        const x = q2() * w, y = y0 + q2() * (y1 - y0), t = q2();
        if (t < .4) o += `<path d="M${n(x - 4 * sc)},${n(y)} q${n(2 * sc)},${n(-6 * sc)} ${n(4 * sc)},${n(-7 * sc)} M${n(x)},${n(y)} V${n(y - 8 * sc)} M${n(x + 4 * sc)},${n(y)} q${n(-2 * sc)},${n(-6 * sc)} ${n(-4 * sc)},${n(-7 * sc)}" stroke="${C.grassLine}" stroke-width="${n(1.4 * sc)}" fill="none" stroke-linecap="round"/>`;
        else if (t < .65) o += [0, 120, 240].map((a) => `<path transform="translate(${n(x)} ${n(y)}) rotate(${a}) scale(${n(sc * .55)})" d="M0 0C-6 -4 -6 -12 0 -12C6 -12 6 -4 0 0Z" fill="${C.leafL}" stroke="${O}" stroke-width="1.4"/>`).join("");
        else { const col = t < .82 ? "#fbf1e4" : t < .92 ? "#f6d26a" : C.pet; o += [0, 72, 144, 216, 288].map((a) => `<circle cx="${n(x + Math.cos(a * Math.PI / 180) * 2.6 * sc)}" cy="${n(y + Math.sin(a * Math.PI / 180) * 2.6 * sc)}" r="${n(1.9 * sc)}" fill="${col}"/>`).join("") + `<circle cx="${n(x)}" cy="${n(y)}" r="${n(1.3 * sc)}" fill="#e9a948"/>`; }
      }
      return o;
    };
    s += hill(h * .4, 30, C.hill1, 3);
    s += dots(h * .4, h * .5, Math.round(w / 26), .7);
    for (let i = 0; i < 6; i++) s += farTree(w * (0.06 + i * 0.18) + (r() - .5) * 20, h * .39 + r() * 8, 14 + r() * 6, r);
    s += hill(h * .56, 44, C.hill2, 11);
    s += dots(h * .57, h * .72, Math.round(w / 18), .9);
    for (let i = 0; i < 4; i++) s += farTree(w * (0.12 + i * 0.27) + (r() - .5) * 30, h * .55 + r() * 10, 22 + r() * 8, r);
    s += hill(h * .76, 50, C.hill3, 23);
    // a little stream winding down across the near hill, with stepping stones and a sandy path beside it
    {
      const sy = h * .78, ey = h * .9;
      const pathD = (o, wd) => `M${n(w * .7 + o)},${n(sy)} C${n(w * .9 + o)},${n(sy + (ey - sy) * .35)} ${n(w * .05 + o)},${n(sy + (ey - sy) * .45)} ${n(w * .3 + o)},${n(ey + 10)}`;
      s += `<path d="${pathD(0)}" fill="none" stroke="${O}" stroke-width="${n(Math.max(16, w * .05) + 4)}" stroke-linecap="round"/>`;
      s += `<path d="${pathD(0)}" fill="none" stroke="#9fcbd0" stroke-width="${n(Math.max(16, w * .05))}" stroke-linecap="round"/>`;
      s += `<path d="${pathD(-3)}" fill="none" stroke="#c4e0df" stroke-width="2.4" stroke-dasharray="10 18" stroke-linecap="round"/>`;
      for (let i = 0; i < 3; i++) { const t = .3 + i * .2, px = w * (.7 * (1 - t) ** 3 + 3 * .9 * t * (1 - t) ** 2 + 3 * .05 * t * t * (1 - t) + .3 * t ** 3), py = sy * (1 - t) ** 3 + 3 * (sy + (ey - sy) * .35) * t * (1 - t) ** 2 + 3 * (sy + (ey - sy) * .45) * t * t * (1 - t) + (ey + 10) * t ** 3; s += `<ellipse cx="${n(px + (i - 1) * 4)}" cy="${n(py)}" rx="7" ry="4.5" fill="#d8c6ab" stroke="${O}" stroke-width="1.4"/>`; }
    }
    s += dots(h * .78, h * .88, Math.round(w / 16), 1.05);
    for (let i = 0; i < 3; i++) s += farTree(w * (0.18 + i * 0.36) + (r() - .5) * 40, h * .76 + r() * 10, 30 + r() * 8, r);
    // the near grassy bank with fallen petals
    s += `<path d="M-10,${n(h * .9)} Q${n(w * .3)},${n(h * .86)} ${n(w * .6)},${n(h * .9)} T${n(w + 10)},${n(h * .89)} V${n(h + 10)} H-10Z" fill="${C.bank}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`;
    s += dots(h * .9, h, Math.round(w / 20), 1.2);
    for (let i = 0; i < Math.round(w / 22); i++) s += loosePetal(r() * w, h * .91 + r() * h * .09, 4 + r() * 2.5, r() * 360, r() < .3 ? C.pet2 : C.pet, 1);
    // the big branches: one sweeping in from the top left, one rising from the bottom right; blossoms crowd them
    const big = Math.max(1, Math.min(1.5, w / 390));
    const tl = [[-30, h * .08], [w * .16, h * .045], [w * .36, h * .07], [w * .52, h * .03], [w * .66, -20]];
    s += branch(tl, 22 * big, 7 * big, 2.8);
    s += branch([[w * .2, h * .05], [w * .26, h * .1], [w * .25, h * .15]], 7 * big, 2.5 * big, 2.2, false);
    s += branch([[w * .42, h * .055], [w * .46, h * .1], [w * .53, h * .13]], 6 * big, 2.2 * big, 2.2, false);
    const br = [[w + 30, h * .7], [w * .9, h * .74], [w * .86, h * .82], [w * .78, h * .86]];
    s += branch(br, 20 * big, 6 * big, 2.8);
    s += branch([[w * .92, h * .735], [w * .97, h * .64], [w * .95, h * .58]], 7 * big, 2.4 * big, 2.2, false);
    const L1 = [], L2 = [];
    const near = (pts, k, spread, sz, out) => { for (let i = 0; i < k; i++) { const t = (i + .5) / k, seg = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1))), u = t * (pts.length - 1) - seg, p = pts[seg], q = pts[seg + 1]; out.push([p[0] + (q[0] - p[0]) * u + (r() - .5) * spread, p[1] + (q[1] - p[1]) * u + (r() - .5) * spread, sz * (0.8 + r() * .4), r() < .35]); } };
    near(tl.slice(0, 5), 14, 34 * big, 13 * big, L1);
    near([[w * .2, h * .05], [w * .26, h * .1], [w * .25, h * .15]], 5, 22 * big, 11 * big, L1);
    near([[w * .42, h * .055], [w * .46, h * .1], [w * .53, h * .13]], 5, 22 * big, 11 * big, L1);
    near(br, 10, 34 * big, 13 * big, L2);
    near([[w * .92, h * .735], [w * .97, h * .64], [w * .95, h * .58]], 5, 22 * big, 11 * big, L2);
    let lv = "";
    [...L1, ...L2].forEach(([x, y], k) => { if (k % 3 === 0) lv += leaf(x + 8, y + 6, 13 * big, (k * 53) % 360, 1.3); });
    s += lv + sprays(L1, r) + sprays(L2, r);
    // the win's extra blossoms (hidden until the tree bursts into bloom)
    const late = [];
    near(tl.slice(0, 5), 18, 56 * big, 12 * big, late);
    near(br, 18, 60 * big, 13 * big, late);
    near([[w * .92, h * .735], [w * .97, h * .64], [w * .95, h * .58]], 8, 40 * big, 12 * big, late);
    near([[w * .2, h * .05], [w * .26, h * .1], [w * .25, h * .15]], 6, 34 * big, 11 * big, late);
    near([[w * .42, h * .055], [w * .46, h * .1], [w * .53, h * .13]], 6, 34 * big, 11 * big, late);
    s += `<g class="late-blooms">${late.map(([x, y, sz, deep], k) => `<g class="late" opacity="0" transform="translate(${n(x)} ${n(y)})"><g class="late-in">${blossom(0, 0, sz, (k * 31) % 72, { deep: deep || k % 3 === 0, lw: Math.max(1.2, sz * .07) })}</g></g>`).join("")}</g>`;
    return s;
  }

  /* ---------- the blossom mat behind the tiles ---------- */
  // cx, cy: the flower's middle; R: petal length. bloom: the win's second ring of petals and deeper colour
  function mat(cx, cy, R, lw) {
    const P = petalD(R, .74), I = petalD(R * .86, .62);
    let back = "", front = "";
    for (let k = 0; k < 5; k++) {
      back += `<g transform="rotate(${36 + k * 72})"><path d="${petalD(R * 1.16, .66)}" fill="${C.pet2}" stroke="${O}" stroke-width="${lw}" stroke-linejoin="round"/><path d="M0,${n(-R * .3)} L0,${n(-R * 1.02)}" stroke="${C.pet2V}" stroke-width="${n(lw * .9)}" stroke-linecap="round"/></g>`;
      front += `<g transform="rotate(${k * 72})"><path d="${P}" fill="${C.pet}" stroke="${O}" stroke-width="${lw}" stroke-linejoin="round"/>` +
        `<path d="${I}" fill="none" stroke="${C.petL}" stroke-width="${n(lw * 1.6)}" transform="translate(0 ${n(-R * .05)})"/>` +
        `<path d="M0,${n(-R * .14)} L0,${n(-R * .8)} M${n(-R * .1)},${n(-R * .18)} Q${n(-R * .26)},${n(-R * .5)} ${n(-R * .2)},${n(-R * .74)} M${n(R * .1)},${n(-R * .18)} Q${n(R * .26)},${n(-R * .5)} ${n(R * .2)},${n(-R * .74)}" fill="none" stroke="${C.petV}" stroke-width="${n(lw * .9)}" stroke-linecap="round"/></g>`;
    }
    const hr = R * .2;
    let st = "", dots = "";
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + .3, L = R * (k % 2 ? .27 : .32); st += `M${n(Math.cos(a) * hr * .3)},${n(Math.sin(a) * hr * .3)} L${n(Math.cos(a) * L)},${n(Math.sin(a) * L)} `; dots += `<circle cx="${n(Math.cos(a) * L)}" cy="${n(Math.sin(a) * L)}" r="${n(R * .016)}" fill="#c98a4a" stroke="${O}" stroke-width="${n(lw * .4)}"/>`; }
    const heart = `<path d="${st}" stroke="${C.stamen}" stroke-width="${n(lw * .7)}" stroke-linecap="round" fill="none"/>${dots}` + blossom(0, 0, hr * .95, 36, { deep: true, lw: lw * .8 });
    return `<g transform="translate(${n(cx)} ${n(cy)})"><g class="mat-back" opacity="0"><g class="mat-back-in">${back}</g></g><g class="mat-front">${front}</g><g class="mat-heart">${heart}</g></g>`;
  }

  /* ---------- a tile ---------- */
  // a letter card, U square, at 0,0. st: "n" | "g" | "y". marks: the colour-blind marks (a leaf on green, a dot on gold)
  function tile(U, ch, st, o = {}) {
    const T = TILE[st] || TILE.n, rx = U * .2, lw = o.lw || 5, lift = o.lift ? U * .14 : 0, ledge = o.lift ? U * .2 : U * .08;
    let s = `<rect x="0" y="${n(ledge - lift)}" width="${U}" height="${U}" rx="${n(rx)}" fill="${T.ledge}" stroke="${O}" stroke-width="${lw}"/>`;
    s += `<rect x="0" y="${n(-lift)}" width="${U}" height="${U}" rx="${n(rx)}" fill="${T.face}" stroke="${O}" stroke-width="${lw}"/>`;
    // the inked light band just inside the edge, and a small paper fold in the top corner
    s += `<rect x="${n(U * .08)}" y="${n(U * .08 - lift)}" width="${n(U * .84)}" height="${n(U * .84)}" rx="${n(rx * .7)}" fill="none" stroke="${T.band}" stroke-width="${n(lw * .9)}"/>`;
    if (o.marks && st === "g") s += `<g transform="translate(${n(U * .8)} ${n(U * .25 - lift)}) rotate(40) scale(1.2)"><path d="M0,${n(U * .1)} C${n(-U * .07)},${n(U * .04)} ${n(-U * .06)},${n(-U * .06)} 0,${n(-U * .11)} C${n(U * .06)},${n(-U * .06)} ${n(U * .07)},${n(U * .04)} 0,${n(U * .1)}Z" fill="#4f7d33" stroke="${O}" stroke-width="${n(lw * .55)}"/></g>`;
    else if (o.marks && st === "y") s += `<circle cx="${n(U * .8)}" cy="${n(U * .2 - lift)}" r="${n(U * .08)}" fill="#8a5c12" stroke="${O}" stroke-width="${n(lw * .5)}"/>`;
    s += `<text x="${n(U / 2)}" y="${n(U * .69 - lift)}" text-anchor="middle" font-family="Fredoka, 'Trebuchet MS', sans-serif" font-weight="600" font-size="${n(U * .6)}" fill="${T.text}">${ch.toUpperCase()}</text>`;
    if (o.ring) s = `<rect x="${n(-U * .11)}" y="${n(-U * .11 - lift)}" width="${n(U * 1.22)}" height="${n(U * 1.22 + ledge)}" rx="${n(rx * 1.4)}" fill="#c8485f" stroke="${O}" stroke-width="${n(lw)}"/>` +
      `<rect x="${n(-U * .05)}" y="${n(-U * .05 - lift)}" width="${n(U * 1.1)}" height="${n(U * 1.1 + ledge)}" rx="${n(rx * 1.2)}" fill="none" stroke="${O}" stroke-width="${n(lw * .7)}"/>` + s;
    return s;
  }

  /* ---------- the potted cherry sapling ---------- */
  // the sapling in its glazed pot, with k of n blossoms open. Box 0 0 90 104.
  function sapling(k, nAll, o = {}) {
    const PK = window.PLANT_KIT, K = PK ? PK.hand({ k: .8 }) : null;
    let s = "";
    const pot = K ? K.pot(45, 78, 46, 24, "indigo") : null;
    if (pot) s += pot.soil;
    // the trunk and branches (a little bonsai-like cherry)
    s += branch([[45, 80], [43, 66], [47, 54], [44, 42]], 7, 3.4, 1.8, false);
    s += branch([[45, 58], [56, 50], [66, 42]], 4, 1.8, 1.6, false);
    s += branch([[44, 50], [33, 44], [24, 38]], 3.6, 1.6, 1.6, false);
    s += branch([[44, 44], [48, 34], [54, 28]], 3, 1.4, 1.5, false);
    s += leaf(58, 50, 11, 70, 1) + leaf(30, 44, 10, -70, 1) + leaf(47, 36, 9, 20, 1);
    if (pot) s += pot.front;
    // blossom spots, in the order they open
    const spots = [[66, 41, 7], [24, 37, 7], [54, 27, 6.6], [44, 40, 6.6], [35, 30, 6], [60, 34, 6], [28, 46, 5.6], [50, 20, 5.6]];
    const show = nAll ? Math.round((k / nAll) * spots.length) : 0;
    spots.forEach(([x, y, r], q) => {
      const open = q < show || o.all;
      s += `<g class="sap-b${open ? " on" : ""}" data-q="${q}" transform="translate(${x} ${y})"><g class="sap-in">${open ? blossom(0, 0, r, q * 23, { lw: 1, deep: q % 3 === 1 }) : bud(0, 4, 2.4, (q * 37) % 60 - 30, 1)}</g></g>`;
    });
    return s;
  }

  /* ---------- little pieces ---------- */
  const ornament = () => `<svg viewBox="-30 -30 60 60" aria-hidden="true"><g class="orn-sway">${leaf(4, 10, 16, 140, 1.6)}${blossom(0, 0, 20, 8, { lw: 2 })}</g></svg>`;
  // the drifting petals over the page (a fixed handful, CSS moves them)
  function driftHTML(count) {
    const r = rngOf(77);
    return Array.from({ length: count }, (_, i) => {
      const y = (r() * 92).toFixed(1), x = (r() * 100).toFixed(1), d = (9 + r() * 7).toFixed(1), del = (-r() * 16).toFixed(1), sz = (9 + r() * 6).toFixed(0), sway = (20 + r() * 50).toFixed(0);
      return `<i class="drift" style="left:${x}%;--y:${y}%;--d:${d}s;--del:${del}s;--sway:${sway}px;width:${sz}px;height:${sz}px"><svg viewBox="-10 -10 20 20">${loosePetal(0, 0, 9, 0, i % 3 ? C.pet : C.pet2, 1.3)}</svg></i>`;
    }).join("");
  }
  // the favicon: one blossom
  const favicon = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-22 -22 44 44">${blossom(0, 1, 19, 0, { lw: 2.2 })}</svg>`;

  return { O, CREAM, C, TILE, n, blossom, bud, leaf, loosePetal, petalD, branch, pageWall, mat, tile, sapling, ornament, driftHTML, favicon, rngOf };
})();
