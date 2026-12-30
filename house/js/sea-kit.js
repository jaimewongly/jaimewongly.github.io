/* The house sea style: STORYBOOK NATURALIST (Jaime picked it, 2026-12-30: "should be on the list of the best things
 * we've ever done"). Every sea creature in the arcade is drawn with this one hand: the deep-sea friends of Trench Lights
 * (trench-lights/js/creatures*.js) and the museum aquarium's original sea friends (arcade/js/museum-fish.js).
 * The look: real bodies and real proportions; gentle, slightly larger eyes; a soft smile and a faint blush; woodblock
 * scales (an arc per scale with a light arc inside) on every fish; banded fins with fine rays and smooth edges; a
 * lateral line. One warm-brown outline, flat fills, no gradients, gloss or blur, never pure white (cream #fffdf8).
 * The reference: the four R2 drawings in trench-lights/tools/style-study.js, and group 0 in trench-lights/js/creatures.js.
 * The playbook: docs/playbooks/sea-creatures.md.
 *
 * window.SEA_KIT = {
 *   hand({ mini, k })   the drawing helpers bound to one size: mini = the bubble miniature (bolder strokes, bigger
 *                       scales, fewer details); k = stroke scale (1 for the deep-sea boxes, about .85 for 120 x 90 plates)
 *   INK, CREAM, BLUSH, PUPIL and the geometry: n, pt, lerp, cr, sm, bez, plen, resample, table, ribbon, taperD, blotD
 * }
 * A drawing is art(K), K = SEA_KIT.hand(...): body and fin shapes, then K calls (see the playbook's kit list). */
(function () {
  "use strict";
  const INK = "#7a4e32", CREAM = "#fffdf8", BLUSH = "#f6a9b8", PUPIL = "#3a241b";
  let uid = 0;
  const n = (v) => +(+v).toFixed(2);
  const pt = (p) => `${n(p[0])},${n(p[1])}`;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  // ---------- geometry ----------
  // points along a Catmull-Rom curve through pts (k steps a span)
  function cr(pts, k = 10, closed = false) {
    const m = pts.length, at = (i) => pts[closed ? ((i % m) + m) % m : Math.max(0, Math.min(m - 1, i))], out = [];
    for (let i = 0; i < (closed ? m : m - 1); i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((c) => .5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3))); } }
    if (!closed) out.push(pts[m - 1]);
    return out;
  }
  const plen = (poly) => { let L = 0; for (let i = 1; i < poly.length; i++) L += Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]); return L; };
  // N + 1 points evenly spaced along a polyline
  function resample(poly, N) {
    const Lt = plen(poly), out = [poly[0]]; let acc = 0, i = 1, prev = poly[0];
    for (let s = 1; s <= N; s++) { const target = Lt * s / N;
      while (i < poly.length) { const seg = Math.hypot(poly[i][0] - prev[0], poly[i][1] - prev[1]);
        if (acc + seg >= target - 1e-6) { const t = seg ? (target - acc) / seg : 0; prev = lerp(prev, poly[i], t); acc = target; out.push(prev); break; }
        acc += seg; prev = poly[i]; i++; }
      if (out.length < s + 1) out.push(poly[poly.length - 1]); }
    return out;
  }
  // a smooth path through points (closed by default)
  function sm(pts, closed = true) {
    const m = pts.length, at = (i) => pts[closed ? (i + m) % m : Math.max(0, Math.min(m - 1, i))];
    let d = `M${pt(pts[0])}`;
    for (let i = 0; i < (closed ? m : m - 1); i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      d += ` C${n(p1[0] + (p2[0] - p0[0]) / 6)},${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)},${n(p2[1] - (p3[1] - p1[1]) / 6)} ${pt(p2)}`; }
    return d + (closed ? "Z" : "");
  }
  // points on a cubic Bezier
  const bez = (p0, c1, c2, p3, k = 12) => { const o = []; for (let i = 0; i <= k; i++) { const t = i / k, u = 1 - t; o.push([0, 1].map((c) => u * u * u * p0[c] + 3 * u * u * t * c1[c] + 3 * u * t * t * c2[c] + t * t * t * p3[c])); } return o; };
  // a piecewise-linear function from a table [[u, v], ...]
  const table = (tab) => (u) => { for (let i = 1; i < tab.length; i++) if (u <= tab[i][0]) { const [u0, v0] = tab[i - 1], [u1, v1] = tab[i]; return v0 + (v1 - v0) * (u - u0) / (u1 - u0); } return tab[tab.length - 1][1]; };
  // a long body along a spine (eels, sharks, the oarfish): hw(u) is the half width at u (0 nose .. 1 tail tip).
  // Returns { d: the outline, at(u) -> { p, T (along), nm (towards the belly), h, top, bot, ang } }
  function ribbon(spine, hw, N = 80, noseK = 3.2) {
    const S0 = resample(cr(spine, 14), N), at = (u) => { const f = Math.max(0, Math.min(N, u * N)), i = Math.min(N - 1, Math.floor(f)), t = f - i, p = lerp(S0[i], S0[i + 1], t),
      a = S0[Math.max(0, i - 1)], b = S0[Math.min(N, i + 2)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, T = [tx / l, ty / l], nm = [-T[1], T[0]], h = hw(u);
      return { p, T, nm, h, top: [p[0] - nm[0] * h, p[1] - nm[1] * h], bot: [p[0] + nm[0] * h, p[1] + nm[1] * h], ang: Math.atan2(T[1], T[0]) * 180 / Math.PI }; };
    const top = [], bot = []; for (let i = 0; i <= N; i += 2) { const a = at(i / N); top.push(a.top); bot.push(a.bot); }
    const a0 = at(0), nose = [a0.p[0] - a0.T[0] * noseK, a0.p[1] - a0.T[1] * noseK];
    return { at, d: sm([nose].concat(top.slice(1), bot.slice(1).reverse())) };
  }
  // a tapered limb (arms, tentacles, plumes): a closed shape along a smooth path, w0 wide at the root, w1 at the tip
  function taperD(pts, w0, w1) {
    // too short for a limb (a caller's loop made 0 or 1 points, e.g. ivy on a short sideways screen): a dot, never a crash
    if (!pts || pts.length < 2) { if (!pts || !pts.length) return ""; const [x, y] = pts[0], r = Math.max(w0, w1, .5) / 2;
      return `M${n(x - r)},${n(y)} a${n(r)},${n(r)} 0 1,0 ${n(2 * r)},0 a${n(r)},${n(r)} 0 1,0 ${n(-2 * r)},0Z`; }
    const d = cr(pts, 4), L = [], R = [];
    d.forEach((p, i) => { const a = d[Math.max(0, i - 1)], b = d[Math.min(d.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * i / (d.length - 1)) / 2;
      L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R.push([p[0] + dy / l * w, p[1] - dx / l * w]); });
    const e = d[d.length - 1], f = d[d.length - 2], l = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1, tip = [e[0] + (e[0] - f[0]) / l * w1 * .5, e[1] + (e[1] - f[1]) / l * w1 * .5];
    return sm(L.concat([tip]).concat(R.reverse()));
  }
  // a soft irregular blotch (markings), at x,y, size s, turned rot degrees
  const blotD = (x, y, s, rot = 0) => { const a = rot * Math.PI / 180, R = [[-5, 0], [-2.4, -3.6], [2.6, -3.4], [5.4, -.6], [3, 3.4], [-2.6, 3.2]];
    return sm(R.map(([px, py], i) => { const k = 1 + ((i * 37) % 5 - 2) * .06; return [x + (px * Math.cos(a) - py * Math.sin(a)) * s * k, y + (px * Math.sin(a) + py * Math.cos(a)) * s * k]; })); };

  // ---------- the hand ----------
  function hand(o = {}) {
    const mini = !!o.mini, m = (mini ? 1.7 : 1) * (o.k || 1);
    const OW = 2.8 * m, FW = 2.3 * m, GAP = 6, RAY = 1.2, EYE = 1.25, DIP = .04;
    const P = (d, fill, w = FW) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
    const F = (d, fill, op) => `<path d="${d}" fill="${fill}"${op != null ? ` opacity="${op}"` : ""}/>`;
    const L = (d, col = INK, w = 1.4, op) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${op != null ? ` opacity="${op}"` : ""}/>`;
    const C = (x, y, r, fill, op) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${op != null ? ` opacity="${op}"` : ""}/>`;
    const Co = (x, y, r, fill, w = FW * .7) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" stroke="${INK}" stroke-width="${n(w)}"/>`;
    const clip = (d, inner) => { const id = "skc" + (++uid); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
    const outline = (d, w = OW) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
    // a body: its fill, the markings clipped inside, the outline on top
    const body = (d, fill, inside = "") => `${F(d, fill)}${inside ? clip(d, inside) : ""}${outline(d, OW)}`;
    // ONE joined silhouette from several parts: every outline first, then every fill (and its markings) on top: no seams
    const unite = (parts, w = OW) => parts.map(([d]) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${n(w * 2)}" stroke-linejoin="round"/>`).join("") + parts.map(([d, fill, inside]) => F(d, fill) + (inside ? clip(d, inside) : "")).join("");
    const taper = (pts, w0, w1, fill, w = FW) => P(taperD(pts, w0, w1), fill, w);
    const wag = (s, x, y) => `<g class="mf-tail" style="transform-origin:${n(x)}px ${n(y)}px">${s}</g>`;

    // a banded fin with fine rays: base b1..b2, its edge through ctrl (from near b1 round to near b2).
    // f: band (the inner woodblock band colour), edge (a rim colour, e.g. gold), rib (ray colour), soft (fewer, fainter
    // rays: shark and eel fins), open (no outline along the base: a fin lying over the body), dip (edge scallop: keep it
    // tiny, smooth edges, never serrated), tail (the aquarium wags it)
    function fin(b1, b2, ctrl, col, f = {}) {
      const E = cr(ctrl, 10), len = plen(E), N = Math.max(3, Math.round(len / (GAP * (mini ? 1.8 : 1) * (f.soft ? 2.2 : 1))));
      const T = resample(E, N), dip = f.dip != null ? f.dip : DIP;
      const base = T.map((_, i) => lerp(b1, b2, i / N));
      const edge = (s) => { const Q = T.map((t, i) => lerp(base[i], t, s)); let d = `L${pt(Q[0])}`;
        for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], mm = lerp(a, b, .5), bc = lerp(base[i - 1], base[i], .5), c = lerp(mm, bc, dip * 2 * s); d += ` Q${pt(c)} ${pt(b)}`; } return d; };
      const full = `M${pt(b1)} ${edge(1)} L${pt(b2)}Z`, open = `M${pt(b1)} ${edge(1)} L${pt(b2)}`;
      let rays = ""; T.forEach((t, i) => { if (f.soft && (i === 0 || i === N)) return; const b = base[i]; rays += `M${pt(lerp(b, t, .04))} L${pt(lerp(b, t, .9))} `; });
      let s = F(full, col);
      if (f.band) s += F(`M${pt(b1)} ${edge(.52)} L${pt(b2)}Z`, f.band);
      if (f.edge) s += clip(full, L(`M${edge(.97).slice(1)}`, f.edge, 3.2 * (mini ? 1.3 : 1)));
      if (!mini || !f.soft) s += L(rays, f.rib || INK, RAY * (mini ? 1.3 : 1) * (f.soft ? .85 : 1), f.soft ? .45 : .8);
      s += outline(f.open ? open : full, FW);
      if (!f.tail) return s;
      const mid = lerp(b1, b2, .5); return wag(s, mid[0], mid[1]);
    }
    // a fin along a curve (a long dorsal fin, a skirt): base and outer are matching point lists (outer = its free edge).
    // f: band, rib, soft, every (a ray on every n-th point). Draw it BEHIND the body, which covers its base.
    function ridge(base, outer, col, f = {}) {
      const tail = (pts) => sm(pts, false).replace(/^M[^C]+/, "");
      const back = base.slice().reverse().map((p) => `L${pt(p)}`).join(" ");
      const d = `M${pt(base[0])} L${pt(outer[0])} ${tail(outer)} L${pt(base[base.length - 1])} ${back}Z`;
      const op = `M${pt(base[0])} L${pt(outer[0])} ${tail(outer)} L${pt(base[base.length - 1])}`;
      const mid = outer.map((q, i) => lerp(base[i], q, .5));
      let s = F(d, col);
      if (f.band) s += F(`M${pt(base[0])} L${pt(mid[0])} ${tail(mid)} L${pt(base[base.length - 1])} ${back}Z`, f.band);
      const every = f.every || (mini ? 2 : 1); let rays = "";
      outer.forEach((q, i) => { if (i % every || i === 0 || i === outer.length - 1) return; rays += `M${pt(lerp(base[i], q, .05))} L${pt(lerp(base[i], q, .88))} `; });
      if (!mini || !f.soft) s += L(rays, f.rib || INK, RAY * (mini ? 1.3 : 1), f.soft ? .45 : .8);
      return s + outline(op, FW);
    }
    // a fleshy lobed fin (the coelacanth's): a stalk then a banded fan, at x,y, turned ang degrees. f: as fin, plus
    // fan, spread (the fan's size), inside (markings clipped to the stalk)
    function lobe(x, y, ang, len, w, flesh, col, f = {}) {
      const fn = f.fan || 12, sp = f.spread || 8;
      const stalk = `M0,${n(-w / 2)} C${n(len * .5)},${n(-w / 2)} ${n(len * .85)},${n(-w * .36)} ${n(len)},${n(-w * .3)} L${n(len)},${n(w * .3)} C${n(len * .85)},${n(w * .36)} ${n(len * .5)},${n(w / 2)} 0,${n(w / 2)}Z`;
      const sides = `M0,${n(-w / 2)} C${n(len * .5)},${n(-w / 2)} ${n(len * .85)},${n(-w * .36)} ${n(len)},${n(-w * .3)} M${n(len)},${n(w * .3)} C${n(len * .85)},${n(w * .36)} ${n(len * .5)},${n(w / 2)} 0,${n(w / 2)}`;
      const fan = fin([len - 1.5, -w * .3], [len - 1.5, w * .3], [[len + fn * .35, -sp * .95], [len + fn * .8, -sp * .7], [len + fn * 1.02, -sp * .1], [len + fn * .9, sp * .55], [len + fn * .4, sp * .95]], col, Object.assign({}, f, { tail: 0 }));
      return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(ang)})">${fan}${F(stalk, flesh)}${f.inside ? clip(stalk, f.inside) : ""}${outline(sides, FW)}</g>`;
    }

    // ---------- textures (clip them inside a body) ----------
    // woodblock scales, the house default on EVERY fish body: columns of arcs (free edge towards the tail), each with a
    // light arc inside. r = scale size: about 3.6-4 on a big scaled fish, 2.4-2.8 on a small or smooth-skinned fish,
    // 1.8-2.2 (fine) on sharks and eels. Keep it calm: one scale colour a step darker than the body, hi a step lighter.
    function scales(x0, x1, y0, y1, r, col, hi) {
      r *= mini ? 1.55 : 1;
      const dx = r * 1.3; let d = "", h = "", ci = 0;
      for (let x = x0; x <= x1; x += dx, ci++) for (let y = y0 + (ci % 2 ? r : 0); y <= y1 + r; y += r * 2) {
        d += `M${n(x)},${n(y - r)} a${n(r)},${n(r)} 0 0 1 0,${n(2 * r)} `;
        h += `M${n(x - r * .1)},${n(y - r * .45)} a${n(r * .5)},${n(r * .5)} 0 0 1 0,${n(r)} `;
      }
      return L(h, hi || CREAM, mini ? 1.1 : .9, .75) + L(d, col, mini ? 1.3 : 1.05, .85);
    }
    // scales that follow a long curved body (a ribbon from ribbon()): rows across it from u0 to u1, every `step` along
    function scalesAlong(R, u0, u1, r, col, hi, rows = 3) {
      r *= mini ? 1.55 : 1;
      let d = "", h = "", ci = 0; const L0 = plen(resample([R.at(u0).p, R.at((u0 + u1) / 2).p, R.at(u1).p], 2));
      const N = Math.max(2, Math.round(L0 / (r * 1.3)));
      for (let i = 0; i <= N; i++, ci++) { const a = R.at(u0 + (u1 - u0) * i / N), k = a.h * 2 / (r * 2), cnt = Math.max(1, Math.round(k));
        for (let j = 0; j < cnt + 1; j++) { const f = (j + (ci % 2 ? .5 : 0)) / cnt - .5, c = [a.p[0] + a.nm[0] * f * a.h * 2, a.p[1] + a.nm[1] * f * a.h * 2];
          const p0 = [c[0] - a.nm[0] * r, c[1] - a.nm[1] * r], p1 = [c[0] + a.nm[0] * r, c[1] + a.nm[1] * r];
          d += `M${pt(p0)} A${n(r)},${n(r)} 0 0 ${a.T[0] >= 0 ? 1 : 0} ${pt(p1)} `;
          const q0 = [c[0] - a.nm[0] * r * .45 - a.T[0] * r * .1, c[1] - a.nm[1] * r * .45 - a.T[1] * r * .1], q1 = [c[0] + a.nm[0] * r * .55 - a.T[0] * r * .1, c[1] + a.nm[1] * r * .55 - a.T[1] * r * .1];
          h += `M${pt(q0)} A${n(r * .5)},${n(r * .5)} 0 0 ${a.T[0] >= 0 ? 1 : 0} ${pt(q1)} `; } }
      return L(h, hi || CREAM, mini ? 1.1 : .9, .75) + L(d, col, mini ? 1.3 : 1.05, .85);
    }
    // soft skin: a scatter of small dots (a storybook texture for soft animals). Left out in the bubble.
    function skin(x0, x1, y0, y1, step, col, op = .55) {
      if (mini) return "";
      let s = "", row = 0;
      for (let y = y0; y <= y1; y += step * .87, row++) for (let x = x0 + (row % 2 ? step / 2 : 0); x <= x1; x += step) if ((row + Math.round(x / step)) % 3 === 0) s += C(x, y, .95, col, op);
      return s;
    }
    // the lateral line: a soft line with a dot on every other step
    function lateral(pts, col) {
      const poly = cr(pts, 10), N = Math.max(4, Math.round(plen(poly) / (mini ? 6 : 3.2))), Q = resample(poly, N);
      return L(sm(pts, false), col, mini ? 1.3 : 1, .8) + (mini ? "" : Q.filter((_, i) => i % 2).map((p) => C(p[0], p[1], .75, col, .9)).join(""));
    }
    // bands (a soft animal's stripes, a shell's rings, comb rows): soft lines along the given paths
    const bands = (ds, col, w = 2, op = .7) => ds.map((d) => L(d, col, w * (mini ? 1.3 : 1), op)).join("");

    // ---------- the face ----------
    // the storybook eye: a gentle, slightly large oval iris (a soft real colour), a tall dark pupil, one small light.
    // f.ring: a cream (or given colour) ring behind it, for a very dark body
    function eye(x, y, r, iris, f = {}) {
      r *= EYE * (mini ? 1.4 : 1);
      return `${f.ring ? `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 1.3)}" ry="${n(r * 1.4)}" fill="${f.ring === true ? CREAM : f.ring}"/>` : ""}<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 1.02)}" ry="${n(r * 1.12)}" fill="${iris}" stroke="${INK}" stroke-width="${n(1 * m)}"/><ellipse cx="${n(x)}" cy="${n(y + r * .04)}" rx="${n(r * .62)}" ry="${n(r * .84)}" fill="${PUPIL}"/>${C(x + r * .24, y - r * .32, r * .2, CREAM)}`;
    }
    // the mouth line (a soft smile along the real jaw): give the path
    const mouth = (d) => L(d, INK, 1.8 * (mini ? 1.4 : 1));
    // a simple soft smile at x,y, w wide (soft animals seen face on)
    const smile = (x, y, w = 5) => mouth(`M${n(x - w / 2)},${n(y)} Q${n(x)},${n(y + w * .55)} ${n(x + w / 2)},${n(y)}`);
    // the faint blush
    const blush = (x, y, rx = 3.4) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(rx * .58)}" fill="${BLUSH}" opacity=".5"/>`;
    // teeth standing ON a jaw (poly: points along the jaw line) between fractions t0..t1, pointing at `toward` (a point
    // inside the mouth); l0..l1 their lengths first to last. Few, round-tipped and neat: never needles.
    function teeth(poly, nT, l0, l1, t0, t1, toward, fill = CREAM) {
      const Q = resample(poly, 200); let s = "";
      for (let i = 0; i < nT; i++) { const u = t0 + (t1 - t0) * (i + .5) / nT, w = (t1 - t0) / nT * .4, a = Q[Math.round((u - w) * 200)], b = Q[Math.round((u + w) * 200)], mq = Q[Math.round(u * 200)];
        const tx = b[0] - a[0], ty = b[1] - a[1], ll = Math.hypot(tx, ty) || 1; let nx = -ty / ll, ny = tx / ll;
        if (nx * (toward[0] - mq[0]) + ny * (toward[1] - mq[1]) < 0) { nx = -nx; ny = -ny; }
        const len = (l0 + (l1 - l0) * (i / Math.max(1, nT - 1))) * (mini ? 1.15 : 1), tip = [mq[0] + nx * len, mq[1] + ny * len];
        const s1 = lerp(a, tip, .55), s2 = lerp(b, tip, .55), c1 = [s1[0] + (a[0] - mq[0]) * .35, s1[1] + (a[1] - mq[1]) * .35], c2 = [s2[0] + (b[0] - mq[0]) * .35, s2[1] + (b[1] - mq[1]) * .35];
        s += `<path d="M${pt(a)} Q${pt(c1)} ${pt(tip)} Q${pt(c2)} ${pt(b)}Z" fill="${fill}" stroke="${INK}" stroke-width="${n(1.05 * (mini ? 1.3 : 1))}" stroke-linejoin="round"/>`; }
      return s;
    }
    // a photophore: a bright core in flat translucent rings (class dk-lit: the aquarium twinkles them). No blur.
    const glow = (x, y, r, col = "#bdfaff", core = "#f6ffff") => `<g class="dk-lit">${C(x, y, r * 2.4, col, .18)}${C(x, y, r * 1.6, col, .36)}</g>${C(x, y, r, core)}`;

    return { mini, m, OW, FW, INK, CREAM, BLUSH, PUPIL, n, pt, lerp, cr, sm, bez, plen, resample, table, ribbon, taperD, blotD,
      P, F, L, C, Co, clip, outline, body, unite, taper, wag, fin, ridge, lobe, scales, scalesAlong, skin, lateral, bands, eye, mouth, smile, blush, teeth, glow };
  }

  window.SEA_KIT = { hand, INK, CREAM, BLUSH, PUPIL, n, pt, lerp, cr, sm, bez, plen, resample, table, ribbon, taperD, blotD };
})();
