/* Trench Lights: a STYLE STUDY for a more refined hand for the sea creatures (Jaime, 2026-12-30: "still a little bit too chibi...
 * moving towards something a bit more refined: still fun, but not baby-level"; and the originals have scales, these don't).
 * Nothing live uses this file. Three directions drawn on the same five subjects (coelacanth, anglerfish, ocean sunfish,
 * frilled shark, and Two by Two's clownfish), each ONE shared anatomy rendered three ways:
 *   r1  Field-guide plate     natural proportions, true-size eye, overlapping scale rows, lateral line, fine fin rays
 *   r2  Storybook naturalist  gentle larger eye, soft smile, small blush, woodblock-style scales and banded fins
 *   r3  Cloisonne             a limited jewel palette per creature, cream "wire" pattern work, a cream inner rim, gold accents
 * House style throughout: one warm-brown outline, flat fills, no gradients or gloss, never pure white (cream #fffdf8).
 * window.SEA_STYLE = { subjects, draw(subject, styleKey, { mini, w, h }), inner(subject, styleKey, mini), box(subject, mini) } */
(function () {
  "use strict";
  const CREAM = "#fffdf8", CH = "#f6a9b8";
  let uid = 0;
  const n = (v) => +(+v).toFixed(2);
  const pt = (p) => `${n(p[0])},${n(p[1])}`;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  // ---------- geometry ----------
  function cr(pts, k = 10, closed = false) {
    const m = pts.length, at = (i) => pts[closed ? ((i % m) + m) % m : Math.max(0, Math.min(m - 1, i))], out = [];
    for (let i = 0; i < (closed ? m : m - 1); i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((c) => .5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3))); } }
    if (!closed) out.push(pts[m - 1]);
    return out;
  }
  const plen = (poly) => { let L = 0; for (let i = 1; i < poly.length; i++) L += Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]); return L; };
  function resample(poly, N) {
    const Lt = plen(poly), out = [poly[0]]; let acc = 0, i = 1, prev = poly[0];
    for (let s = 1; s <= N; s++) { const target = Lt * s / N;
      while (i < poly.length) { const seg = Math.hypot(poly[i][0] - prev[0], poly[i][1] - prev[1]);
        if (acc + seg >= target - 1e-6) { const t = seg ? (target - acc) / seg : 0; prev = lerp(prev, poly[i], t); acc = target; out.push(prev); break; }
        acc += seg; prev = poly[i]; i++; }
      if (out.length < s + 1) out.push(poly[poly.length - 1]); }
    return out;
  }
  function sm(pts, closed = true) {
    const m = pts.length, at = (i) => pts[closed ? (i + m) % m : Math.max(0, Math.min(m - 1, i))];
    let d = `M${pt(pts[0])}`;
    for (let i = 0; i < (closed ? m : m - 1); i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      d += ` C${n(p1[0] + (p2[0] - p0[0]) / 6)},${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)},${n(p2[1] - (p3[1] - p1[1]) / 6)} ${pt(p2)}`; }
    return d + (closed ? "Z" : "");
  }
  const bez = (p0, c1, c2, p3, k = 12) => { const o = []; for (let i = 0; i <= k; i++) { const t = i / k, u = 1 - t; o.push([0, 1].map((c) => u * u * u * p0[c] + 3 * u * u * t * c1[c] + 3 * u * t * t * c2[c] + t * t * t * p3[c])); } return o; };
  const table = (tab) => (u) => { for (let i = 1; i < tab.length; i++) if (u <= tab[i][0]) { const [u0, v0] = tab[i - 1], [u1, v1] = tab[i]; return v0 + (v1 - v0) * (u - u0) / (u1 - u0); } return tab[tab.length - 1][1]; };

  // ---------- the three hands ----------
  const STY = {
    r1: { key: "r1", ink: "#6b4330", ow: 2.3, fw: 1.7, lw: .8, dip: 0, gap: 2.7, rayW: .7, eyeK: 1, rim: 0 },
    r2: { key: "r2", ink: "#7a4e32", ow: 2.8, fw: 2.3, lw: 1.15, dip: .12, gap: 6.6, rayW: 1.2, eyeK: 1.34, rim: 0 },
    r3: { key: "r3", ink: "#6a4232", ow: 2.6, fw: 2.1, lw: .85, dip: .025, gap: 3.6, rayW: .8, eyeK: 1.15, rim: 1 },
  };
  const ctx = (key, mini) => { const s = Object.assign({}, STY[key]); s.mini = !!mini; s.m = mini ? 1.7 : 1; return s; };

  const P = (S, d, fill, w) => `<path d="${d}" fill="${fill}" stroke="${S.ink}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const F = (d, fill, op) => `<path d="${d}" fill="${fill}"${op != null ? ` opacity="${op}"` : ""}/>`;
  const L = (d, col, w, op) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${op != null ? ` opacity="${op}"` : ""}/>`;
  const C = (x, y, r, fill, op) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${op != null ? ` opacity="${op}"` : ""}/>`;
  const clip = (d, inner) => { const id = "ssc" + (++uid); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  const outline = (S, d, w) => `<path d="${d}" fill="none" stroke="${S.ink}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;

  const body = (S, d, fill, inside = "") => `${F(d, fill)}${clip(d, inside + (S.rim ? L(d, CREAM, S.ow * S.m + 2.6, .95) : ""))}${outline(S, d, S.ow * S.m)}`;

  // a fin: base b1..b2, its edge through the control points (from near b1 round to near b2); rays from the base to the edge.
  function fin(S, b1, b2, ctrl, col, o = {}) {
    const E = cr(ctrl, 10), len = plen(E), N = Math.max(3, Math.round(len / (S.gap * (S.mini ? 1.8 : 1) * (o.soft ? 2.2 : 1))));
    const T = resample(E, N), dip = o.dip != null ? o.dip : S.dip;
    const base = T.map((_, i) => lerp(b1, b2, i / N));
    const edge = (s) => { const Q = T.map((t, i) => lerp(base[i], t, s)); let d = `L${pt(Q[0])}`;
      for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], m = lerp(a, b, .5), bc = lerp(base[i - 1], base[i], .5), c = lerp(m, bc, dip * 2 * s); d += ` Q${pt(c)} ${pt(b)}`; } return d; };
    const full = `M${pt(b1)} ${edge(1)} L${pt(b2)}Z`, open = `M${pt(b1)} ${edge(1)} L${pt(b2)}`;
    let rays = ""; T.forEach((t, i) => { if (o.soft && (i === 0 || i === N)) return; const b = base[i], e = lerp(b, t, .9); rays += `M${pt(lerp(b, t, .04))} L${pt(e)} `; });
    const rib = S.key === "r3" ? CREAM : (o.rib || S.ink), rw = S.rayW * (S.mini ? 1.3 : 1) * (o.soft ? .85 : 1), rop = S.key === "r3" ? .9 : o.soft ? .45 : S.key === "r1" ? .55 : .8;
    let s = F(full, col);
    if (o.band && S.key !== "r1") s += F(`M${pt(b1)} ${edge(.52)} L${pt(b2)}Z`, o.band);
    if (o.edge) s += clip(full, L(`M${edge(.97).slice(1)}`, o.edge, S.key === "r1" ? 2.2 : 3.2));
    if (!S.mini || !o.soft) s += L(rays, rib, rw, rop);
    if (S.rim) s += clip(full, L(open, CREAM, S.fw * S.m + 2.2, .9));
    return s + outline(S, o.open ? open : full, S.fw * S.m);
  }
  function lobe(S, x, y, ang, len, w, flesh, col, o = {}) {
    const f = o.fan || 12, sp = o.spread || 8;
    const stalk = `M0,${-w / 2} C${len * .5},${-w / 2} ${len * .85},${-w * .36} ${len},${-w * .3} L${len},${w * .3} C${len * .85},${w * .36} ${len * .5},${w / 2} 0,${w / 2}Z`;
    const sides = `M0,${-w / 2} C${len * .5},${-w / 2} ${len * .85},${-w * .36} ${len},${-w * .3} M${len},${w * .3} C${len * .85},${w * .36} ${len * .5},${w / 2} 0,${w / 2}`;
    const fn = fin(S, [len - 1.5, -w * .3], [len - 1.5, w * .3], [[len + f * .35, -sp * .95], [len + f * .8, -sp * .7], [len + f * 1.02, -sp * .1], [len + f * .9, sp * .55], [len + f * .4, sp * .95]], col, o);
    return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(ang)})">${fn}${F(stalk, flesh)}${o.inside ? clip(stalk, o.inside) : ""}${outline(S, sides, S.fw * S.m)}</g>`;
  }

  // ---------- textures ----------
  function scales(S, x0, x1, y0, y1, r, col, hi) {
    r *= S.mini ? 1.55 : 1; if (S.key === "r3") r *= 1.12;
    const dx = r * 1.3; let d = "", h = "", ci = 0;
    for (let x = x0; x <= x1; x += dx, ci++) for (let y = y0 + (ci % 2 ? r : 0); y <= y1 + r; y += r * 2) {
      d += `M${n(x)},${n(y - r)} a${n(r)},${n(r)} 0 0 1 0,${n(2 * r)} `;
      if (S.key === "r2") h += `M${n(x - r * .1)},${n(y - r * .45)} a${n(r * .5)},${n(r * .5)} 0 0 1 0,${n(r)} `;
    }
    if (S.key === "r1") return L(d, col, S.mini ? .9 : .65, .6);
    if (S.key === "r2") return L(h, hi || CREAM, S.mini ? 1.1 : .9, .75) + L(d, col, S.mini ? 1.3 : 1.05, .85);
    return L(d, CREAM, S.mini ? 1 : .75, .85);
  }
  function skin(S, x0, x1, y0, y1, step, col) {
    if (S.mini && S.key !== "r3") return "";
    step *= S.mini ? 1.8 : 1; let s = "", row = 0;
    for (let y = y0; y <= y1; y += step * .87, row++) for (let x = x0 + (row % 2 ? step / 2 : 0); x <= x1; x += step) {
      if (S.key === "r1") s += C(x, y, .42, col, .5);
      else if (S.key === "r2") { if ((row + Math.round(x / step)) % 3 === 0) s += C(x, y, .95, col, .55); }
      else s += C(x, y, S.mini ? .8 : .5, CREAM, .62);
    }
    return s;
  }
  function lateral(S, pts, col, gold) {
    const poly = cr(pts, 10), N = Math.max(4, Math.round(plen(poly) / (S.mini ? 6 : 3.2))), Q = resample(poly, N);
    if (S.key === "r1") { if (S.mini) return L(sm(pts, false), col, .9, .7); let d = ""; for (let i = 0; i < Q.length - 1; i++) d += `M${pt(Q[i])} L${pt(lerp(Q[i], Q[i + 1], .45))} `; return L(d, col, .9, .8); }
    if (S.key === "r2") return L(sm(pts, false), col, S.mini ? 1.3 : 1, .8) + (S.mini ? "" : Q.filter((_, i) => i % 2).map((p) => C(p[0], p[1], .75, col, .9)).join(""));
    return Q.filter((_, i) => i % (S.mini ? 1 : 2) === 0).map((p) => C(p[0], p[1], S.mini ? 1.1 : .72, gold || "#e8c060")).join("");
  }
  const blot = (x, y, s, rot = 0) => { const a = rot * Math.PI / 180, R = [[-5, 0], [-2.4, -3.6], [2.6, -3.4], [5.4, -.6], [3, 3.4], [-2.6, 3.2]];
    return sm(R.map(([px, py], i) => { const k = 1 + ((i * 37) % 5 - 2) * .06; return [x + (px * Math.cos(a) - py * Math.sin(a)) * s * k, y + (px * Math.sin(a) + py * Math.cos(a)) * s * k]; })); };

  // ---------- faces ----------
  function eye(S, x, y, r, iris) {
    r *= S.eyeK * (S.mini ? 1.4 : 1);
    if (S.key === "r1") return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${iris}" stroke="${S.ink}" stroke-width="${n(.9 * S.m)}"/>${C(x, y, r * .62, "#2a1c17")}${C(x + r * .26, y - r * .3, r * .24, CREAM)}`;
    if (S.key === "r2") return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 1.02)}" ry="${n(r * 1.12)}" fill="${iris}" stroke="${S.ink}" stroke-width="${n(1 * S.m)}"/><ellipse cx="${n(x)}" cy="${n(y + r * .04)}" rx="${n(r * .62)}" ry="${n(r * .84)}" fill="#3a241b"/>${C(x + r * .26, y - r * .34, r * .27, CREAM)}${C(x - r * .2, y + r * .36, r * .12, CREAM, .9)}`;
    return `${C(x, y, r * 1.16, CREAM)}<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * .9)}" fill="${iris}" stroke="${S.ink}" stroke-width="${n(.8 * S.m)}"/>${C(x, y, r * .56, "#2a1c17")}${C(x + r * .24, y - r * .26, r * .2, CREAM)}`;
  }
  const mouth = (S, d) => L(d, S.ink, (S.key === "r2" ? 1.8 : S.key === "r1" ? 1.25 : 1.45) * (S.mini ? 1.4 : 1));
  const cheek = (S, x, y, rx) => S.key === "r2" ? `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(rx * .58)}" fill="${CH}" opacity=".85"/>` : "";
  const glow = (x, y, r, col, core) => `${C(x, y, r * 2.4, col, .18)}${C(x, y, r * 1.6, col, .36)}${C(x, y, r, core)}`;

  // ======================= the subjects =======================
  const ART = {};

  // ---- the coelacanth: a heavy steel-blue body, big scales, white blotches, four fleshy lobed fins, the three-lobed tail ----
  ART.coelacanth = { box: [206, 100], art(S) {
    const p = { r1: { bk: "#3a5679", md: "#4e6d94", bl: "#8aa1bb", sp: "#e6ecef", fin: "#7290b4", fl: "#4a688f", sc: "#233a58", iris: "#cdbf7c", ll: "#d9e2ea" },
      r2: { bk: "#3b62a0", md: "#5482bd", bl: "#a8c2df", sp: "#f2f5ef", fin: "#4d76b0", band: "#7ea2d2", fl: "#5482bd", sc: "#2b4d85", hi: "#bcd2ec", iris: "#f3e3a6", ll: "#e4edf7" },
      r3: { bk: "#2c3f73", md: "#3f5c9c", bl: "#6f8fc4", sp: "#f3ead2", fin: "#3a5591", fl: "#3f5c9c", sc: CREAM, iris: "#e2b24c", ll: "#e8c060", gold: "#e2b24c" } }[S.key];
    const B = sm([[8, 53], [12, 45], [22, 37], [40, 31], [66, 27], [96, 26], [124, 29], [146, 35], [162, 40], [175, 44.5], [187, 47], [198, 49.4], [199.5, 51], [198, 52.6], [187, 54], [175, 56.5], [162, 61], [146, 66], [122, 71.5], [96, 75], [68, 75], [44, 71], [26, 65], [14, 59.5]]);
    const behind = "M45,0 C52,36 53,58 47,90 H210 V0Z";
    const bands = `${F("M0,0 H210 V47 C176,42 130,36 90,37 C56,38 30,41 0,44Z", p.bk)}${F("M0,60 C36,67 96,70 146,62 C168,58 190,53 210,53 V100 H0Z", p.bl)}`;
    const spots = (S.mini ? [[62, 45, 1.5, 10], [92, 58, 1.4, -20], [118, 42, 1.3, 30], [146, 52, 1, 0]] : [[56, 44, 1.05, 10], [74, 58, .9, -30], [90, 40, 1.1, 40], [104, 60, .85, 5], [120, 46, 1, -15], [138, 56, .75, 25], [150, 44, .6, 0], [64, 34, .6, 0], [112, 34, .55, 60], [84, 67, .5, 0]]);
    const blots = spots.map(([x, y, s, r]) => F(blot(x, y, s, r), p.sp)).join("") + (S.key === "r3" && !S.mini ? spots.map(([x, y, s]) => C(x + 1.2 * s, y - .6 * s, .75 * s, p.gold)).join("") : "");
    const tex = S.key === "r3" ? `${clip(behind, scales(S, 50, 180, 24, 76, 4.2, p.sc))}${blots}` : `${blots}${clip(behind, scales(S, 50, 180, 24, 76, 3.6, p.sc, p.hi))}`;
    const head = S.mini ? "" : L("M30,38 C35,44 35,54 31,61", p.sc, S.lw, .55) + L("M12,47 C18,44 24,42 30,42", p.sc, S.lw * .9, .35);
    const lob = (x, y, a, l, w, o) => lobe(S, x, y, a, l, w, p.fl, p.fin, Object.assign({ band: p.band, inside: S.mini ? "" : scales(S, 0, l, -w, w, 2.2, p.sc, p.hi) }, o));
    return `${fin(S, [146, 37], [174, 45], [[150, 25], [160, 16], [174, 17], [184, 27], [184, 39], [178, 45.5]], p.fin, { band: p.band })}
      ${fin(S, [146, 64], [174, 56], [[150, 77], [160, 86], [174, 85], [184, 75], [184, 63], [178, 55.5]], p.fin, { band: p.band })}
      ${fin(S, [187, 47.4], [187, 53.6], [[193, 43.5], [200, 46], [204, 50.5], [200, 55], [193, 57.5]], p.fin, {})}
      ${fin(S, [70, 27.5], [94, 26.5], [[70, 15], [76, 7], [87, 4], [97, 9], [99, 18], [96, 25]], p.fin, { band: p.band })}
      ${lob(132, 33, -30, 11, 9, { fan: 13, spread: 8.5 })}${lob(132, 68, 30, 11, 9, { fan: 13, spread: 8.5 })}${lob(96, 73, 56, 10, 8.5, { fan: 12, spread: 8 })}
      ${body(S, B, p.md, `${bands}${tex}${head}${lateral(S, [[48, 45], [90, 43], [130, 45], [176, 50]], p.ll, p.gold)}`)}
      ${outline(S, "M42,32 C49,42 50,58 45,69", S.lw * 1.9 * S.m)}
      ${lob(52, 61, 34, 13, 9.5, { fan: 15, spread: 9.5 })}
      ${eye(S, 25, 45.5, 4.3, p.iris)}${mouth(S, "M10,55 Q19,59.6 28,56 Q29.6,55.2 30.4,54")}${cheek(S, 33, 55.5, 3.4)}`;
  } };

  // ---- the anglerfish: a round humpback angler, a huge upturned mouth with needle teeth following both jaws, a tiny eye,
  //      and the lantern on its rod ----
  ART.anglerfish = { box: [132, 108], art(S) {
    const p = { r1: { bk: "#553b40", md: "#73545a", bl: "#a08088", in: "#36212b", tg: "#b46473", fin: "#977a80", lt: "#c9aab0", iris: "#d9c58a", ll: "#c7aab0", rod: "#8c6c72", bulb: "#ffe08a", gl: "#ffe9a6" },
      r2: { bk: "#6b4b80", md: "#8a69a0", bl: "#c2a6cf", in: "#3e2546", tg: "#e08aa0", fin: "#8a69a0", band: "#b494c6", lt: "#d9c4e2", iris: "#f4e2b0", ll: "#d8c4e2", rod: "#a98bb8", bulb: "#ffd65a", gl: "#ffe9a0" },
      r3: { bk: "#432c58", md: "#5d3f78", bl: "#a0628e", in: "#2a1b36", tg: "#c56f90", fin: "#5d3f78", lt: "#c98aa8", iris: "#e8b84c", ll: "#e8c060", rod: "#8a6aa6", bulb: "#f3c24e", gl: "#ffe28a", gold: "#e8c060" } }[S.key];
    const B = "M15,41 C19,29 33,19 53,16 C75,13 95,25 105,41 C108,47 110,53 112,58 L113,68 C108,79 96,92 72,98 C50,102 30,94 20,82 C13,73 9,63 8,51 C13,58 21,65 31,66 C39,66.5 44,63 47.5,58.5 C38,52 26,46 15,41Z";
    const MO = "M15.5,39 C10,42 6.5,46 7.5,52 C14,61 25,68 35,67 C42,66 46,63 48.5,59 C39,51 27,43 15.5,39Z";
    const up = bez([47.5, 58.5], [38, 52], [26, 46], [15, 41], 20).reverse(), lo = bez([8, 51], [13, 58], [21, 65], [31, 66], 14).concat(bez([31, 66], [39, 66.5], [44, 63], [47.5, 58.5], 10).slice(1));
    const teethOn = (poly, nT, l0, l1, t0, t1, toward) => { let s = ""; const Q = resample(poly, 200);
      for (let i = 0; i < nT; i++) { const u = t0 + (t1 - t0) * (i + .5) / nT, w = (t1 - t0) / nT * .42, ia = Math.round((u - w) * 200), ib = Math.round((u + w) * 200), im = Math.round(u * 200);
        const a = Q[ia], b = Q[ib], m = Q[im], tx = b[0] - a[0], ty = b[1] - a[1], ll = Math.hypot(tx, ty) || 1; let nx = -ty / ll, ny = tx / ll;
        if (nx * (toward[0] - m[0]) + ny * (toward[1] - m[1]) < 0) { nx = -nx; ny = -ny; }
        const len = (l0 + (l1 - l0) * (i / Math.max(1, nT - 1))) * (S.mini ? 1.15 : 1), tip = [m[0] + nx * len + tx / ll * len * .18, m[1] + ny * len + ty / ll * len * .18];
        s += `<path d="M${pt(a)} L${pt(tip)} L${pt(b)}Z" fill="${CREAM}" stroke="${S.ink}" stroke-width="${n((S.key === "r1" ? .8 : 1.05) * (S.mini ? 1.3 : 1))}" stroke-linejoin="round"/>`; }
      return s; };
    const nT = S.mini ? 4 : 7;
    const lure = `${glow(19.5, 7.5, 4, p.gl, p.bulb)}${P(S, sm([[19.5, 3], [23.5, 5.5], [23.5, 9.8], [19.5, 12], [15.5, 9.8], [15.5, 5.5]]), p.bulb, 1.4 * S.m)}${C(18.4, 6.2, 1.2, CREAM)}
      ${S.mini ? "" : L("M17,11.5 C15,15 15.6,18 14,20 M21.6,11.8 C23,14.6 22.6,17 24,19", p.rod, 1, .9)}`;
    return `${fin(S, [88, 26], [103, 40], [[89, 17], [96, 12], [104, 15], [109, 25], [108, 35]], p.fin, { band: p.band })}
      ${fin(S, [92, 91], [104, 80], [[93, 99], [100, 103], [108, 98], [111, 89], [108, 82]], p.fin, { band: p.band })}
      ${fin(S, [111, 56], [111, 70], [[117, 48], [124, 50], [129, 58], [129.5, 67], [125, 75], [118, 78]], p.fin, { band: p.band })}
      ${P(S, MO, p.in, 1.6 * S.m)}${clip(MO, F("M0,58 C14,66 30,70 52,58 V80 H0Z", p.tg))}
      ${body(S, B, p.md, `${F("M0,0 H130 V44 C100,34 60,30 38,32 C26,33 18,36 0,40Z", p.bk)}${F("M20,78 C40,90 80,92 120,72 V110 H0Z", p.bl)}${skin(S, 40, 112, 18, 98, 3.4, S.key === "r1" ? "#3a2529" : p.lt)}
        ${S.mini ? "" : lateral(S, [[42, 30], [64, 26], [86, 31], [102, 44]], p.ll, p.gold) + lateral(S, [[52, 80], [74, 86], [96, 80], [108, 70]], p.ll, p.gold)}`)}
      ${teethOn(up, nT, 6.4, 2.8, .1, .9, [24, 58])}${teethOn(lo, nT, 6, 2.6, .06, .84, [24, 44])}
      ${L("M46,55.4 Q49.6,56.2 50.6,59.4", S.ink, 1.3 * S.m)}
      ${fin(S, [72, 61], [72, 70], [[79, 57], [86, 59], [89, 65.5], [86, 72], [79, 74]], p.fin, { band: p.band, open: 1 })}
      ${L("M45,18.5 C42,8 31,2.6 21,6.8", S.ink, (2.6 + 2) * (S.mini ? 1.3 : 1))}${L("M45,18.5 C42,8 31,2.6 21,6.8", p.rod, 2.6 * (S.mini ? 1.3 : 1))}${lure}
      ${eye(S, 35, 33, 2.7, p.iris)}${cheek(S, 47, 46, 3.2)}`;
  } };

  // ---- the ocean sunfish: a tall round disc, two tall fins far back, the frilly clavus for a tail, and a gentle smile ----
  ART.sunfish = { box: [124, 150], art(S) {
    const p = { r1: { bk: "#7d8a98", md: "#a3afbb", bl: "#d6dde2", sp: "#c3ccd5", fin: "#97a3b0", cl: "#a8b3be", lt: "#e5e9ec", iris: "#c9cfb0", sc: "#5f6c7a" },
      r2: { bk: "#7b93b3", md: "#a2b6cf", bl: "#dfe7f0", sp: "#d0dceb", fin: "#8ea4c2", band: "#b5c6dc", cl: "#9fb3cd", lt: "#eef3f8", iris: "#f1e4b8", sc: "#6a82a5" },
      r3: { bk: "#455f86", md: "#6a86ad", bl: "#c4d3e3", sp: "#e9e2cf", fin: "#4f6b94", cl: "#5a77a0", lt: CREAM, iris: "#e2b24c", sc: CREAM, gold: "#e2b24c" } }[S.key];
    const B = sm([[8.5, 76], [11, 64], [21, 48], [39, 37], [62, 32], [82, 35.5], [96, 44], [103, 58], [105, 75], [103, 92], [96, 106], [82, 114.5], [62, 118], [39, 113], [21, 102], [11, 87]]);
    const spots = (S.mini ? [[50, 56, 1.3], [74, 64, 1.2], [58, 92, 1.2], [84, 90, 1]] : [[48, 50, .8], [64, 46, .7], [80, 54, .8], [56, 64, .6], [90, 70, .7], [72, 78, .75], [52, 86, .7], [86, 92, .65], [66, 100, .7], [44, 100, .5], [94, 52, .5], [36, 54, .45]]).map(([x, y, s], i) => F(blot(x, y, s * 1.2, i * 47), p.sp)).join("");
    const folds = S.mini ? "" : L("M30,46 C33,52 33,58 30,63 M28,86 C32,92 37,96 43,98 M34,42 C38,47 40,52 40,56", p.sc, S.lw, .45);
    return `${fin(S, [99, 48], [99, 102], [[105, 45], [112, 52], [117, 62], [119, 75], [117, 88], [112, 98], [105, 105]], p.cl, { band: p.band, dip: S.key === "r1" ? .12 : .26 })}
      ${fin(S, [79, 36.5], [98, 46], [[84, 22], [93, 10], [103, 3], [106.5, 12], [105.5, 26], [102, 40]], p.fin, { band: p.band })}
      ${fin(S, [79, 113.5], [98, 104], [[84, 128], [93, 140], [103, 147], [106.5, 138], [105.5, 124], [102, 110]], p.fin, { band: p.band })}
      ${body(S, B, p.md, `${F("M0,0 H120 V58 C80,48 40,48 0,58Z", p.bk)}${F("M0,96 C30,108 80,110 120,96 V150 H0Z", p.bl)}${spots}${skin(S, 14, 104, 34, 118, 3.2, p.sc)}${folds}
        ${S.key === "r3" && !S.mini ? spots.replace(/fill="[^"]+"/g, `fill="none" stroke="${p.gold}" stroke-width=".7"`) : ""}`)}
      ${C(40, 74, 1.6 * S.m, S.ink)}
      ${fin(S, [45, 70], [45, 79], [[52, 65.5], [60, 68], [62.5, 74.5], [59, 80.5], [51, 82]], p.fin, { band: p.band, open: 1 })}
      ${eye(S, 25, 64.5, 3.6, p.iris)}${mouth(S, "M9.6,79.2 Q14.6,84.6 21,80.4")}${L("M8.8,77.6 Q8.2,79.4 9.8,80", S.ink, 1 * S.m, .8)}${cheek(S, 28, 76, 3.6)}`;
  } };

  // ---- the frilled shark: a long slender eel of a shark, a flat head with its mouth right at the tip, six pink frilly gill
  //      collars (the first wraps under the throat), little fins far back and a long low tail ----
  function ribbon(spine, hw, N = 80) {
    const S0 = resample(cr(spine, 14), N), at = (u) => { const f = Math.max(0, Math.min(N, u * N)), i = Math.min(N - 1, Math.floor(f)), t = f - i, p = lerp(S0[i], S0[i + 1], t),
      a = S0[Math.max(0, i - 1)], b = S0[Math.min(N, i + 2)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, T = [tx / l, ty / l], nm = [-T[1], T[0]], h = hw(u);
      return { p, T, nm, h, top: [p[0] - nm[0] * h, p[1] - nm[1] * h], bot: [p[0] + nm[0] * h, p[1] + nm[1] * h], ang: Math.atan2(T[1], T[0]) * 180 / Math.PI }; };
    const top = [], bot = []; for (let i = 0; i <= N; i += 2) { const a = at(i / N); top.push(a.top); bot.push(a.bot); }
    const a0 = at(0), nose = [a0.p[0] - a0.T[0] * 3.2, a0.p[1] - a0.T[1] * 3.2];
    return { at, d: sm([nose].concat(top.slice(1), bot.slice(1).reverse())) };
  }
  function frilled(S, mini) {
    const p = { r1: { bk: "#5f4c47", md: "#7d6862", bl: "#b3a094", fr: "#d98a86", fr2: "#efb3ab", fin: "#9a857c", iris: "#b9c98e", sc: "#3f302c" },
      r2: { bk: "#6e5560", md: "#93777f", bl: "#d6c0bf", fr: "#f08f96", fr2: "#fbc2c2", fin: "#82676f", band: "#a88d94", iris: "#cfe6a4", sc: "#5a4450" },
      r3: { bk: "#4c3a3c", md: "#6e5352", bl: "#b98f80", fr: "#e88c86", fr2: "#f6c3a6", fin: "#5b4544", iris: "#e2b24c", sc: CREAM, gold: "#e2b24c" } }[S.key];
    const R = mini ? ribbon([[12, 42], [34, 37], [62, 44], [90, 60], [114, 62], [136, 50], [146, 41]], table([[0, 6.6], [.02, 9.4], [.07, 10.6], [.16, 11.6], [.4, 11.2], [.6, 9], [.76, 6.4], [.88, 4.2], [1, 1.4]]))
      : ribbon([[14, 36], [60, 32], [110, 33], [160, 40], [210, 42], [258, 37], [284, 33]], table([[0, 7], [.012, 10.2], [.04, 11], [.09, 11.6], [.13, 12.2], [.25, 12.6], [.45, 12], [.6, 10.2], [.74, 7.4], [.86, 4.8], [1, 1.4]]));
    const on = (u, side, b1, b2, ctrl, o = {}) => { const a = R.at(u), q = side < 0 ? a.top : a.bot;
      return `<g transform="translate(${pt(q)}) rotate(${n(a.ang)})">${fin(S, b1, b2, ctrl, p.fin, Object.assign({ soft: 1, band: p.band }, o))}</g>`; };
    const tail = (side, u0, hmax, peak) => { const base = [], out = []; for (let i = 0; i <= 16; i++) { const u = u0 + (1 - u0) * i / 16, a = R.at(Math.min(.999, u)), q = side < 0 ? a.top : a.bot,
        k = u < peak ? (u - u0) / (peak - u0) : 1 - (u - peak) / (1 - peak) * .75, hh = hmax * Math.sin(Math.min(1, k) * Math.PI / 2);
        base.push([q[0] - a.nm[0] * side * .8, q[1] - a.nm[1] * side * .8]); out.push([q[0] + a.nm[0] * side * hh, q[1] + a.nm[1] * side * hh]); }
      const tip = R.at(1); return fin(S, base[0], [tip.p[0] + tip.T[0] * 2, tip.p[1] + tip.T[1] * 2], out.slice(1), p.fin, { soft: 1, band: p.band }); };
    const gills = []; for (let k = 5; k >= 0; k--) { const u = (mini ? .1 : .075) + k * (mini ? .024 : .0165), a = R.at(u), top = [a.p[0] - a.nm[0] * a.h * .8, a.p[1] - a.nm[1] * a.h * .8], bt = k === 0 ? [a.p[0] + a.nm[0] * (a.h + 1.4) + a.T[0] * 2.4, a.p[1] + a.nm[1] * (a.h + 1.4) + a.T[1] * 2.4] : [a.p[0] + a.nm[0] * a.h * .9, a.p[1] + a.nm[1] * a.h * .9];
      const mid = [(top[0] + bt[0]) / 2 - a.T[0] * 1.6, (top[1] + bt[1]) / 2 - a.T[1] * 1.6], slit = [top, mid, bt], wv = mini ? 3.2 : 3.1;
      const ruf = cr(slit, 5).map((q, i) => { const s = (i % 2 ? 1 : .35) * wv; return [q[0] + a.T[0] * s, q[1] + a.T[1] * s]; });
      gills.push(`${P(S, sm(cr(slit, 5).concat(ruf.slice().reverse()), true), p.fr, .7 * S.m)}${S.mini ? "" : L(sm(ruf, false), p.fr2, .8, .9)}${L(sm(slit, false), S.ink, (S.key === "r2" ? 1.3 : 1) * S.m)}`); }
    const hd = R.at(mini ? .035 : .028), mA = R.at(0), mB = R.at(mini ? .07 : .05);
    const m0 = [mA.p[0] - mA.T[0] * 2.8 + mA.nm[0] * 1.2, mA.p[1] - mA.T[1] * 2.8 + mA.nm[1] * 1.2], m1 = [mB.p[0] + mB.nm[0] * mB.h * .45, mB.p[1] + mB.nm[1] * mB.h * .45];
    const mc = [(m0[0] + m1[0]) / 2 + mA.nm[0] * 2.6, (m0[1] + m1[1]) / 2 + mA.nm[1] * 2.6];
    const back = (f0, f1) => { const A = [], Bb = []; for (let i = 0; i <= 30; i++) { const a = R.at(i / 30 * 1.02 - .01); A.push(lerp(a.top, a.bot, f0)); Bb.push(lerp(a.top, a.bot, f1)); } return sm(A.concat(Bb.reverse())); };
    const llPts = [.18, .35, .5, .65, .8].map((u) => { const a = R.at(u); return lerp(a.top, a.bot, .45); });
    return `${tail(1, .83, mini ? 7 : 8.5, .93)}${tail(-1, .88, mini ? 3.4 : 4.2, .95)}
      ${on(.58, 1, [-9, 0], [11, 0], [[-7, 7], [1, 13], [13, 12], [16, 6], [13, 1]])}
      ${on(.7, -1, [-7, 0], [9, 0], [[-5, -6], [2, -10], [11, -9], [12, -4], [10, -.5]])}
      ${on(.78, 1, [-8, 0], [10, 0], [[-6, 6], [2, 10.5], [13, 9], [14, 4], [12, .5]])}
      ${body(S, R.d, p.md, `${F(back(-.3, .38), p.bk)}${F(back(.72, 1.3), p.bl)}${skin(S, 0, 300, 0, 100, 3, S.key === "r1" ? p.sc : S.key === "r2" ? p.bk : CREAM)}
        ${lateral(S, llPts, S.key === "r3" ? p.gold : S.key === "r1" ? "#cbb8ac" : "#e9d9d6", p.gold)}${gills.join("")}`)}
      ${on(mini ? .2 : .17, 1, [-2, 0], [8, 0], [[-1, 6], [3, 11], [11, 12], [13, 6], [10, 1]], { open: 1 })}
      ${eye(S, hd.p[0] - hd.nm[0] * hd.h * .22, hd.p[1] - hd.nm[1] * hd.h * .22, mini ? 2.9 : 3, p.iris)}
      ${mouth(S, `M${pt(m0)} Q${pt(mc)} ${pt(m1)} q${n(mB.T[0] * 1.6 - mB.nm[0] * 1.6)},${n(mB.T[1] * 1.6 - mB.nm[1] * 1.6)} ${n(mB.T[0] * 2.4 - mB.nm[0] * 2.6)},${n(mB.T[1] * 2.4 - mB.nm[1] * 2.6)}`)}
      ${cheek(S, hd.p[0] + hd.T[0] * 3 + hd.nm[0] * 3.6, hd.p[1] + hd.T[1] * 3 + hd.nm[1] * 3.6, 2.6)}`;
  }
  ART.frilledshark = { box: [292, 66], art: (S) => frilled(S, false), mini: { box: [154, 84], art: (S) => frilled(S, true) } };

  // ---- Two by Two's clownfish (an original sea friend), in each hand, to judge whether the originals would fit ----
  ART.clownfish = { box: [122, 90], art(S) {
    const p = { r1: { md: "#e86a24", bk: "#cc5518", bl: "#f39552", fin: "#e8742e", band: "#f5f0e6", edge: "#2e211b", sc: "#9c3c0e", iris: "#e0a64a" },
      r2: { md: "#f58634", bk: "#e06f22", bl: "#f9a75e", fin: "#f58634", fband: "#f9a45a", band: CREAM, edge: "#3e2a22", sc: "#c45a16", hi: "#fbbf86", iris: "#fbe2b0" },
      r3: { md: "#e0602e", bk: "#b9461f", bl: "#ef8a4e", fin: "#d95a2a", band: "#f3ead2", edge: "#3a2621", sc: CREAM, iris: "#e8b84c", gold: "#e8b84c" } }[S.key];
    const B = sm([[12, 47], [16, 37], [30, 27], [52, 22], [74, 24], [89, 32.5], [97.5, 40.5], [97.5, 52], [89, 59.5], [74, 68], [52, 71], [30, 66], [16, 57]]);
    const bnd = (d) => `${F(d, p.band)}${L(d, p.edge, S.key === "r1" ? 1.6 : 2.4)}`;
    const ex = { edge: p.edge, band: p.fband };
    return `${fin(S, [95.5, 40], [95.5, 52.5], [[104, 31], [112, 35], [116, 42], [116, 50], [112, 57], [104, 61]], p.fin, ex)}
      ${fin(S, [34, 26], [60, 22], [[35, 15], [41, 9], [49, 8], [57, 12], [61, 17]], p.fin, ex)}${fin(S, [61, 22], [87, 31], [[64, 11], [73, 9], [82, 13], [88, 20], [90, 28]], p.fin, ex)}
      ${fin(S, [40, 68.5], [54, 71], [[37, 77], [43, 83], [51, 82], [56, 76]], p.fin, ex)}${fin(S, [64, 70], [82, 65], [[65, 78], [72, 82], [80, 79], [85, 71]], p.fin, ex)}
      ${body(S, B, p.md, `${F("M0,0 H110 V36 C80,28 40,26 0,34Z", p.bk)}${F("M0,58 C30,70 70,70 110,52 V90 H0Z", p.bl)}${clip("M38,0 H110 V90 H38Z", scales(S, 40, 96, 20, 72, 3.4, p.sc, p.hi))}
        ${bnd("M30,6 C39,30 39,62 30,86 L42,86 C50,62 50,30 42,6Z")}${bnd("M59,6 C66,30 67,62 60,86 L72,86 C79,62 78,30 72,6Z")}${bnd("M87,18 C91,36 91,56 87,74 L95,74 C98,56 98,36 95,18Z")}
        ${S.key === "r3" && !S.mini ? lateral(S, [[48, 34], [70, 31], [88, 37]], p.gold, p.gold) : ""}`)}
      ${fin(S, [47, 44], [47, 52], [[55, 41], [62, 44], [64, 50], [60, 56], [53, 57]], p.fin, { band: p.fband, open: 1 })}
      ${eye(S, 23, 41.5, 3.5, p.iris)}${mouth(S, "M14,50.5 Q18.5,54.6 23,51.2")}${cheek(S, 25, 50, 3.2)}`;
  } };

  // ======================= the API =======================
  const M = 4;
  const pick = (id, mini) => { const a = ART[id]; return mini && a.mini ? a.mini : a; };
  const box = (id, mini) => pick(id, mini).box.slice();
  const inner = (id, key, mini) => pick(id, mini).art(ctx(key, mini));
  function draw(id, key, o = {}) {
    const [w, h] = box(id, o.mini), s = inner(id, key, o.mini);
    const k = o.w || o.h ? Math.min(o.w ? o.w / (w + 2 * M) : 1e9, o.h ? o.h / (h + 2 * M) : 1e9) : 1;
    return `<svg viewBox="${-M} ${-M} ${w + 2 * M} ${h + 2 * M}" width="${n((w + 2 * M) * k)}" height="${n((h + 2 * M) * k)}" aria-hidden="true">${s}</svg>`;
  }
  window.SEA_STYLE = { subjects: ["coelacanth", "anglerfish", "sunfish", "frilledshark", "clownfish"], draw, inner, box, MARGIN: M };
})();
