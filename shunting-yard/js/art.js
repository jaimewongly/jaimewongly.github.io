/* Shunting Yard: every drawing and the yard's track geometry. House style: flat fills, one warm-brown outline
 * (#7a4e32), round joins, no gradients, never pure white. The yard is a toy train set seen from above: gravel beds,
 * wooden sleepers, two rails. Buildings and trees stand up out of it (as on the arcade town map). The engine is Baba's
 * toy engine from Choo-Choo Circuit, seen from above with Baba looking out of the open cab; in the win's countryside
 * it is the very same side-view toy engine that drives Choo-Choo Circuit's loop. */
window.ART = (function () {
  "use strict";
  const O = "#7a4e32", CREAM = "#fffaf3";
  const W = 400, H = 440;
  const P = 46, CAR = 40, ENG = 50, GAP = 6;   // a car is 40 long and 26 wide, 6 apart; the engine is 50 long
  const Y0 = 58, UR = 53, UX = 322;            // the main line, and the U-turn round to the lead track
  const ROWS = [164, 246, 328], TT_ROW = 338;
  let uid = 0;
  const id = (p) => `sy-${p}${++uid}`;
  const f1 = (n) => +n.toFixed(1);

  // the six freight cars: a colour, a darker shade, a lighter roof, and a shape mark (never colour alone)
  const CAR_LOOK = {
    red: { c: "#e8655c", d: "#c94a43", l: "#f39a8f", mark: "heart", name: "red" },
    blue: { c: "#5f92d8", d: "#4775b8", l: "#9cbdea", mark: "circle", name: "blue" },
    yellow: { c: "#f2c24f", d: "#d39f2c", l: "#f8dd8f", mark: "star", name: "yellow" },
    green: { c: "#69b768", d: "#4f9a50", l: "#a3d79a", mark: "triangle", name: "green" },
    orange: { c: "#f0964b", d: "#d37831", l: "#f7c08d", mark: "square", name: "orange" },
    purple: { c: "#9473c8", d: "#7656ab", l: "#bfa8e3", mark: "diamond", name: "purple" },
  };
  /* ---------- the themes ----------
   * Jaime (2026-12-29): "it's sort of giving toy train, like toddler toy box kind of thing... maybe we could see a reskin
   * of it that's a bit more grown up but still nice". Each theme is the whole look: the liveries of the cars and the
   * engine, the yard's ground and scenery, the track, the buffers, plates and turntable, the win's countryside, the page
   * wall and the page colours. The drawings for A, B and C live in js/themes.js. ?theme=A (B, C, now) shows one;
   * DEFAULT_THEME is the one everybody sees. Gameplay, sizes and hit areas are the same in every theme. */
  const DEFAULT_THEME = "A3";
  const NOW = {
    name: "Now: the toy train set",
    track: { edge: O, bed: "#e8d6ae", sleeper: "#b07f55", dash: "4.2 5", rail: "#86766c" },
    bay: "#9c8463", plaque: { bg: CREAM, edge: O, ink: "#5a3a22" },
    pit: { floor: "#d9c39a", ring: "#86766c", hub: "#86766c" },
    bridge: { deck: "#b07f55", rail: "#86766c", end: "#8a5c3c" },
    button: { plate: "#f2cf72", ring: "#f8e2a0", ink: "#5a3a22" },
    signal: { post: "#5a4a5e", arm: "#e8655c", lampOff: "#e8655c" },
    puff: CREAM,
    country: { sky: "#cfe8f0", sun: "#ffd36b", far: "#b8d993", near: "#a3cf80", water: "#8cc6df", ripple: "#d9eef6", bank: "#d9c39a", sleeper: "#b07f55", rail: "#86766c", stone: "#cbb99a",
      platform: "#e2cfae", wall: "#f6e7cc", roof: "#b8704a", door: "#8a5c3c", glass: "#bfe0ea", fence: "#a9744f", post: "#c08a5e", flowers: ["#fffaf3", "#ffd36b", "#f7a8a0"], stem: "#4f9a50", flowerMid: "#f2c24f" },
    how: { grass: "#cfe3a6", pad: "#bcd690", padEdge: "#9fbd78", label: "#5a6a42", sign: "#2f5e4e", signLine: "#4b7d69", lampOff: "#3f6b55", buffer: "#e8655c" },
  };
  const K = { O, CREAM, W, H, ROWS, TT_ROW, f1: (n) => +n.toFixed(1), bearIn: (...a) => bearIn(...a), rng: (n) => window.Yard.rng(n), id: (p) => id(p) };
  const THEMES = Object.assign({ now: NOW }, window.RAIL_THEMES ? window.RAIL_THEMES(K) : {});
  const THEME_ID = (() => { let q = null; try { q = new URLSearchParams(location.search).get("theme"); } catch (e) { /* no page address */ } return THEMES[q] ? q : DEFAULT_THEME; })();
  const TH = Object.assign({}, NOW, THEMES[THEME_ID]);
  ["track", "plaque", "pit", "bridge", "button", "signal", "country", "how"].forEach((k) => { TH[k] = Object.assign({}, NOW[k], THEMES[THEME_ID][k]); });
  if (TH.cars) for (const n in CAR_LOOK) Object.assign(CAR_LOOK[n], TH.cars[n]);
  // the page's own colours (the header, the station board, the board's ledge), set before the first paint
  try {
    const R = document.documentElement.style;
    for (const k in TH.css || {}) R.setProperty(k, TH.css[k]);
    document.querySelectorAll(".hf").forEach((h) => { for (const k in TH.hf || {}) h.style.setProperty(k, TH.hf[k]); });
    const m = document.querySelector('meta[name="theme-color"]'); if (m && TH.css && TH.css["--wall"]) m.setAttribute("content", TH.css["--wall"]);
  } catch (e) { /* no page */ }
  const look = (ci) => CAR_LOOK[window.Yard.CARS[ci]];
  // the colour-blind marks: one arcade-wide setting, off unless a player turned it on (How to play has the switch)
  const MARKS_KEY = "cozy.colour-marks";
  const marksOn = () => { try { return localStorage.getItem(MARKS_KEY) === "on"; } catch (e) { return false; } };
  function setMarks(on) { try { localStorage.setItem(MARKS_KEY, on ? "on" : "off"); } catch (e) { /* blocked */ } }

  /* ---------- the track geometry ---------- */
  // a route is a chain of pieces (lines, quadratic corners, one arc), sampled every unit so anything can ride it
  function sampler(pieces) {
    const xs = [], ys = [];
    const push = (x, y) => { xs.push(x); ys.push(y); };
    pieces.forEach((pc) => {
      let len, pt;
      if (pc.t === "line") { len = Math.hypot(pc.b[0] - pc.a[0], pc.b[1] - pc.a[1]); pt = (u) => [pc.a[0] + (pc.b[0] - pc.a[0]) * u, pc.a[1] + (pc.b[1] - pc.a[1]) * u]; }
      else if (pc.t === "quad") { len = 1.1 * (Math.hypot(pc.c[0] - pc.a[0], pc.c[1] - pc.a[1]) + Math.hypot(pc.b[0] - pc.c[0], pc.b[1] - pc.c[1])); pt = (u) => { const v = 1 - u; return [v * v * pc.a[0] + 2 * v * u * pc.c[0] + u * u * pc.b[0], v * v * pc.a[1] + 2 * v * u * pc.c[1] + u * u * pc.b[1]]; }; }
      else { len = Math.abs(pc.a1 - pc.a0) * pc.r; pt = (u) => { const a = pc.a0 + (pc.a1 - pc.a0) * u; return [pc.cx + pc.r * Math.cos(a), pc.cy + pc.r * Math.sin(a)]; }; }
      const n = Math.max(2, Math.ceil(len * 2));
      for (let i = xs.length ? 1 : 0; i <= n; i++) { const [x, y] = pt(i / n); push(x, y); }
    });
    // arc length of every sample, then a lookup by distance
    const cum = [0];
    for (let i = 1; i < xs.length; i++) cum.push(cum[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]));
    const total = cum[cum.length - 1];
    function at(s) {
      if (s <= 0) { const a = Math.atan2(ys[1] - ys[0], xs[1] - xs[0]); return { x: xs[0] + Math.cos(a) * s, y: ys[0] + Math.sin(a) * s, a }; }
      if (s >= total) { const k = xs.length - 1, a = Math.atan2(ys[k] - ys[k - 1], xs[k] - xs[k - 1]); return { x: xs[k] + Math.cos(a) * (s - total), y: ys[k] + Math.sin(a) * (s - total), a }; }
      let lo = 0, hi = cum.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
      const u = (s - cum[lo]) / (cum[hi] - cum[lo] || 1);
      return { x: xs[lo] + (xs[hi] - xs[lo]) * u, y: ys[lo] + (ys[hi] - ys[lo]) * u, a: Math.atan2(ys[hi] - ys[lo], xs[hi] - xs[lo]) };
    }
    return { at, len: total, xs, ys };
  }
  // corners rounded d units along each leg
  function rounded(pts, d) {
    const out = [];
    let from = pts[0];
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i], a = pts[i - 1], b = pts[i + 1];
      const la = Math.hypot(p[0] - a[0], p[1] - a[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
      const A = [p[0] - (p[0] - a[0]) / la * d, p[1] - (p[1] - a[1]) / la * d], B = [p[0] + (b[0] - p[0]) / lb * d, p[1] + (b[1] - p[1]) / lb * d];
      out.push({ t: "line", a: from, b: A }, { t: "quad", a: A, c: p, b: B });
      from = B;
    }
    out.push({ t: "line", a: from, b: pts[pts.length - 1] });
    return out;
  }
  const pathD = (pieces) => {
    const p0 = pieces[0], a = p0.a || [p0.cx + p0.r * Math.cos(p0.a0), p0.cy + p0.r * Math.sin(p0.a0)];
    let d = `M${f1(a[0])} ${f1(a[1])}`;
    pieces.forEach((pc) => {
      if (pc.t === "line") d += `L${f1(pc.b[0])} ${f1(pc.b[1])}`;
      else if (pc.t === "quad") d += `Q${f1(pc.c[0])} ${f1(pc.c[1])} ${f1(pc.b[0])} ${f1(pc.b[1])}`;
      else { const x = pc.cx + pc.r * Math.cos(pc.a1), y = pc.cy + pc.r * Math.sin(pc.a1); d += `A${pc.r} ${pc.r} 0 0 1 ${f1(x)} ${f1(y)}`; }
    });
    return d;
  };

  // The yard for a layout: the routes (exit -> main line -> U-turn -> lead -> ladder -> siding i), each siding's slots
  // (as distances along its route, slot 0 against the buffer), where a train waits clear of the switches, the turntable.
  const C1 = [298, ROWS[0]];
  // the board's height: two-siding yards are shorter, so their cars come out bigger on a phone
  const hOf = (L) => (L.caps.length === 2 ? 340 : H);
  function geometry(L) {
    const n = L.caps.length, tt = L.tt;
    const main = [{ t: "line", a: [-520, Y0], b: [UX, Y0] }, { t: "arc", cx: UX, cy: Y0 + UR, r: UR, a0: -Math.PI / 2, a1: Math.PI / 2 }];
    const lead = [UX, Y0 + 2 * UR];
    const rows = L.caps.map((c, i) => (i === tt ? TT_ROW : ROWS[i]));
    const diagX = (y) => C1[0] - 0.5 * (y - C1[1]);
    const mouths = rows.map((y, i) => (i === 0 ? 272 : diagX(y) - 31));
    const sidings = L.caps.map((cap, i) => {
      const y = rows[i], mouth = mouths[i], isTT = i === tt;
      const end = isTT ? mouth - 2 * P - 6 : mouth - cap * P;   // the buffer face (or the far end of the turntable bridge)
      const pts = i === 0 ? [lead, [end, y]] : [lead, C1, [diagX(y), y], [end, y]];
      const pieces = main.concat(i === 0 ? [{ t: "line", a: lead, b: [end, y] }] : rounded(pts, 18));
      const route = sampler(pieces);
      // slot k (0 at the buffer): the car's centre, as a distance along the route
      const slot = (k) => route.len - 3 - CAR / 2 - P * k;
      return { i, cap, y, mouth, end, isTT, route, pieces, slot, pit: isTT ? { x: end + P, y, r: 49 } : null };
    });
    // the train waits with its far end where the lead begins (all the routes are the same up to there)
    const r0 = sidings[0].route, sClear = r0.len - (lead[0] - sidings[0].end) - 2;
    return { L, sidings, rows, sClear, main, lead, H: hOf(L) };
  }
  // lengths along a train, from the engine's centre: the engine, then car k's centre
  const carOffset = (k) => ENG / 2 + GAP + CAR / 2 + P * k;
  const trainLen = (n) => (n ? carOffset(n - 1) + CAR / 2 + ENG / 2 : ENG);   // engine centre .. far end, plus the engine's front half

  /* ---------- the shape marks ---------- */
  function mark(kind, r, fill = CREAM, sw = 1.4) {
    const st = `fill="${fill}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"`;
    if (kind === "heart") return `<path d="M0 ${f1(r * 0.85)} C${f1(-r * 1.25)} ${f1(-r * 0.05)} ${f1(-r * 0.75)} ${f1(-r * 1.05)} 0 ${f1(-r * 0.42)} C${f1(r * 0.75)} ${f1(-r * 1.05)} ${f1(r * 1.25)} ${f1(-r * 0.05)} 0 ${f1(r * 0.85)} Z" ${st}/>`;
    if (kind === "circle") return `<circle r="${f1(r * 0.78)}" ${st}/>`;
    if (kind === "star") { let d = ""; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r * 1.02; d += (k ? "L" : "M") + f1(Math.cos(a) * rr) + " " + f1(Math.sin(a) * rr + r * 0.08); } return `<path d="${d}Z" ${st}/>`; }
    if (kind === "triangle") return `<path d="M0 ${f1(-r * 0.92)} L${f1(r * 0.95)} ${f1(r * 0.72)} L${f1(-r * 0.95)} ${f1(r * 0.72)} Z" ${st}/>`;
    if (kind === "square") return `<rect x="${f1(-r * 0.72)}" y="${f1(-r * 0.72)}" width="${f1(r * 1.44)}" height="${f1(r * 1.44)}" rx="${f1(r * 0.18)}" ${st}/>`;
    return `<path d="M0 ${f1(-r * 0.98)} L${f1(r * 0.8)} 0 L0 ${f1(r * 0.98)} L${f1(-r * 0.8)} 0 Z" ${st}/>`;
  }

  /* ---------- the cars and the engine, seen from above (centred on 0,0, along the x axis) ---------- */
  // a freight car: a box van with a lighter roof, a roof walk and the shape mark (kept upright by the caller)
  function car(ci) {
    const k = look(ci);
    if (TH.car) return TH.car(k);
    return `<rect x="-22.5" y="-2.2" width="3" height="4.4" rx="1" fill="#5a4a5e" stroke="${O}" stroke-width="1"/><rect x="19.5" y="-2.2" width="3" height="4.4" rx="1" fill="#5a4a5e" stroke="${O}" stroke-width="1"/>` +
      `<rect class="cbody" x="-20" y="-13" width="40" height="26" rx="4.5" fill="${k.d}" stroke="${O}" stroke-width="2"/>` +
      `<rect x="-17" y="-10" width="34" height="20" rx="3" fill="${k.c}"/>` +
      `<path d="M-14 -6.5 H14 M-14 6.5 H14" stroke="${k.l}" stroke-width="2" stroke-linecap="round"/>` +
      `<rect x="-6.5" y="-3.4" width="13" height="6.8" rx="1.6" fill="${k.l}" stroke="${k.d}" stroke-width="1.3"/>`;   // the roof hatch
  }
  const carMark = (ci, r = 6.8) => (marksOn() ? mark(look(ci).mark, r) : "");
  // a station-board tile's middle: the mark, or (marks off) a little cream box van, the same on every colour
  function tileMark(ci, r = 8.2, sw = 1.6) {
    if (marksOn()) return mark(look(ci).mark, r, CREAM, sw);
    const q = r / 8.2, w = sw * 0.75;
    return `<g transform="scale(${f1(q)})"><rect x="-8.6" y="-6.2" width="17.2" height="9.6" rx="1.6" fill="${CREAM}" stroke="${O}" stroke-width="${f1(w / q)}"/>` +
      `<path d="M-3 -6.2 V3.4 M3 -6.2 V3.4" stroke="${O}" stroke-width="${f1(w * 0.7 / q)}"/>` +
      `<circle cx="-4.6" cy="5" r="2" fill="${O}"/><circle cx="4.6" cy="5" r="2" fill="${O}"/></g>`;
  }
  // Baba's head, cut from his house drawing (cap, ears, face and the red neckerchief just showing)
  function babaHead(w = 27, mood = "idle") {
    if (!window.MASCOTS) return "";
    const s = MASCOTS.build(MASCOTS.A.conductor, "idle", { mood, noItem: true }).replace(/viewBox="[^"]*"/, 'viewBox="14 14 172 160"');
    return s.replace("<svg ", `<svg x="${f1(-w / 2)}" y="${f1(-w * 160 / 172 / 2 - 1)}" width="${w}" height="${f1(w * 160 / 172)}" overflow="hidden" `);
  }
  const CAB_X = 13.5;   // where Baba's head sits on the engine (over the open cab)
  // the engine from above: front to the left (-x). Red boiler with yellow bands, chimney and dome, teal footplate and an
  // open teal cab at the back; the head (Baba) is added by the caller so it stays upright on the curves.
  function engine() {
    if (TH.engine) return TH.engine();
    return `<rect x="-27" y="-9" width="4" height="18" rx="1.5" fill="#4f4466" stroke="${O}" stroke-width="1.4"/>` +
      `<circle cx="-26.5" cy="-6" r="2" fill="#ffd36b" stroke="${O}" stroke-width="1"/><circle cx="-26.5" cy="6" r="2" fill="#ffd36b" stroke="${O}" stroke-width="1"/>` +
      `<rect x="22.5" y="-2.2" width="3" height="4.4" rx="1" fill="#5a4a5e" stroke="${O}" stroke-width="1"/>` +
      `<rect class="cbody" x="-24" y="-13.5" width="47" height="27" rx="5" fill="#3f9e90" stroke="${O}" stroke-width="2"/>` +
      `<rect x="-22" y="-9.5" width="28" height="19" rx="9" fill="#ff7a6b" stroke="${O}" stroke-width="1.8"/>` +
      `<rect x="-11" y="-9.5" width="3" height="19" fill="#ffd36b"/><rect x="0" y="-9.5" width="3" height="19" fill="#ffd36b"/>` +
      `<rect x="-22" y="-9.5" width="28" height="19" rx="9" fill="none" stroke="${O}" stroke-width="1.8"/>` +
      `<circle cx="-15" cy="0" r="5.4" fill="#4f4466" stroke="${O}" stroke-width="1.6"/><circle cx="-15" cy="0" r="2.6" fill="#3a3148"/>` +
      `<circle cx="-4" cy="0" r="3.4" fill="#ffd36b" stroke="${O}" stroke-width="1.4"/>` +
      `<rect x="6" y="-13.5" width="17" height="27" rx="4" fill="#2f8578" stroke="${O}" stroke-width="2"/>` +
      `<rect x="9" y="-10.5" width="11" height="21" rx="2.5" fill="#7c5a43"/>`;
  }

  /* ---------- the yard's ground: scenery, gravel, sleepers, rails, bays, buffers, the turntable pit ---------- */
  // the wobbly patches of darker grass and little flowers that dot the yard (a fixed scatter, never a grid)
  function meadow(r, h = H) {
    let s = `<rect x="-40" y="-40" width="${W + 80}" height="${H + 80}" fill="#cfe3a6"/>`;
    const spots = [[30, 118, 26], [150, 112, 22], [362, 210, 30], [330, 316, 34], [20, 236, 22], [210, 330, 24], [120, 18, 26], [250, 120, 18]];
    spots.forEach(([x, y, rr]) => { s += `<ellipse cx="${x}" cy="${y}" rx="${rr}" ry="${f1(rr * 0.55)}" fill="#c3da95"/>`; });
    for (let k = 0; k < 26; k++) {
      const x = r() * W, y = 8 + r() * (h - 16), c = ["#fffaf3", "#ffd36b", "#f7a8a0"][k % 3];
      s += `<g transform="translate(${f1(x)} ${f1(y)})"><circle r="1.7" fill="${c}"/><circle cx="2.4" cy="1.3" r="1.2" fill="${c}"/></g>`;
    }
    return s;
  }
  // the station house beside the main line (cream walls, a brown roof, a round clock), the water tower in the U, a
  // goods shed, the tunnel out of the yard and its signal
  function stationHouse(x, y) {
    return `<g transform="translate(${x} ${y})">` +
      `<rect x="-4" y="34" width="96" height="9" rx="2" fill="#e2cfae" stroke="${O}" stroke-width="1.8"/>` +
      `<rect x="4" y="6" width="80" height="30" fill="#f6e7cc" stroke="${O}" stroke-width="2"/>` +
      `<path d="M-2 8 L44 -14 L90 8 Z" fill="#b8704a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M12 4 L44 -9.5 L76 4" fill="none" stroke="#a15f3d" stroke-width="2" stroke-linecap="round"/>` +
      `<circle cx="44" cy="-1" r="5.5" fill="${CREAM}" stroke="${O}" stroke-width="1.6"/><path d="M44 -4 V-1 H46.5" stroke="${O}" stroke-width="1.3" fill="none" stroke-linecap="round"/>` +
      `<rect x="36" y="16" width="16" height="20" rx="1.5" fill="#8a5c3c" stroke="${O}" stroke-width="1.6"/>` +
      `<rect x="12" y="14" width="16" height="12" rx="1.5" fill="#bfe0ea" stroke="${O}" stroke-width="1.6"/><rect x="60" y="14" width="16" height="12" rx="1.5" fill="#bfe0ea" stroke="${O}" stroke-width="1.6"/>` +
      `<path d="M20 14 V26 M12 20 H28 M68 14 V26 M60 20 H76" stroke="${O}" stroke-width="1.1"/>` +
      `<rect x="56" y="38" width="9" height="0" fill="none"/>` +
      `</g>`;
  }
  function waterTower(x, y) {
    return `<g transform="translate(${x} ${y})">` +
      `<path d="M-14 0 L-10 -22 M14 0 L10 -22 M-12 -10 L12 -10 M-11 -11 L11 -1 M11 -11 L-11 -1" stroke="#8a5c3c" stroke-width="2.6" stroke-linecap="round"/>` +
      `<rect x="-16" y="-44" width="32" height="24" rx="3" fill="#a9744f" stroke="${O}" stroke-width="2"/>` +
      `<path d="M-16 -36 H16 M-16 -28 H16" stroke="#8a5c3c" stroke-width="1.6"/>` +
      `<path d="M-19 -44 L0 -55 L19 -44 Z" fill="#4f8a8b" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M16 -30 H23 V-22" fill="none" stroke="#4f4466" stroke-width="2.6" stroke-linecap="round"/>` +
      `</g>`;
  }
  // the goods corner for two-siding yards: stacked crates, a sack and a lamp post (no sheds or barns)
  function goodsCorner(x, y) {
    const crate = (cx, cy, c) => `<rect x="${cx - 9}" y="${cy - 9}" width="18" height="18" rx="2" fill="${c}" stroke="${O}" stroke-width="1.6"/><path d="M${cx - 6} ${cy - 6} L${cx + 6} ${cy + 6}" stroke="#a37552" stroke-width="1.4" stroke-linecap="round"/>`;
    return `<g transform="translate(${x} ${y})">` + crate(0, 0, "#d9a25c") + crate(19, 0, "#c8914f") + crate(9.5, -18, "#e0b06a") +
      `<path d="M34 9 C32 -2 46 -4 46 9 Z" fill="#e2cfae" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<g transform="translate(70 9)"><path d="M0 0 V-40" stroke="#4f4466" stroke-width="2.6" stroke-linecap="round"/><rect x="-5" y="-50" width="10" height="11" rx="2" fill="#ffd36b" stroke="${O}" stroke-width="1.6"/><path d="M-6 -50 H6" stroke="#4f4466" stroke-width="2.4" stroke-linecap="round"/></g>` +
      `</g>`;
  }
  // the tunnel the train leaves by: a grassy hill on the left edge with a stone arch
  function tunnel(front) {
    if (front && TH.tunnel) return TH.tunnel();
    if (front) {
      // a grassy hill over the left end of the main line, with a whole stone portal facing the yard
      return `<path d="M-30 12 C-4 4 30 8 44 24 C52 34 52 82 44 92 C30 108 -4 110 -30 102 Z" fill="#9fca7f" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
        `<path d="M14 30 C30 30 40 40 40 58 C40 76 30 86 14 86 L14 76 C24 76 30 70 30 58 C30 46 24 40 14 40 Z" fill="#cbb99a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
        `<path d="M14 40 C24 40 30 46 30 58 C30 70 24 76 14 76 L-30 76 L-30 40 Z" fill="#4c3c4a"/>` +
        `<path d="M14 40 C24 40 30 46 30 58 C30 70 24 76 14 76" fill="none" stroke="${O}" stroke-width="1.6"/>` +
        `<path d="M33 40 L37 37 M38 58 H41 M33 76 L37 79" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>` +
        `<path d="M-30 12 C-4 4 30 8 44 24" fill="none" stroke="${O}" stroke-width="2"/>`;
    }
    return "";
  }
  function signal(up) {
    // a semaphore by the tunnel: red arm out = wait; arm raised and the green lamp lit = off you go
    const S = TH.signal;
    return `<g class="signal" transform="translate(${S.dx == null ? 28 : S.dx} 0)"><path d="M44 46 V12" stroke="${S.post}" stroke-width="3" stroke-linecap="round"/>` + (S.finial ? `<circle cx="44" cy="10.5" r="2.2" fill="${S.finial}" stroke="${O}" stroke-width="1"/>` : "") +
      `<rect x="39" y="44" width="10" height="5" rx="1.5" fill="${S.post}" stroke="${O}" stroke-width="1.2"/>` +
      `<g class="sig-arm" style="transform-box:view-box;transform-origin:72px 16px;transform:rotate(${up ? -40 : 0}deg)"><rect x="44" y="13" width="20" height="6" rx="${S.armRx == null ? 2 : S.armRx}" fill="${S.arm}" stroke="${O}" stroke-width="1.4"/><rect x="56" y="14.6" width="3" height="2.8" fill="${S.armBand || CREAM}"/></g>` +
      `<circle class="sig-lamp" cx="44" cy="25" r="3.4" fill="${up ? "#7fd36b" : S.lampOff}" stroke="${O}" stroke-width="1.3"/></g>`;
  }
  // the gravel bed, the sleepers and the two rails for a set of routes (shared parts simply line up)
  function track(ds, maskId) {
    const T = TH.track;
    const all = (stroke, w, extra = "") => ds.map((d) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" ${extra}/>`).join("");
    return `<g stroke-linecap="butt" stroke-linejoin="round">` +
      all(T.edge, 25) + all(T.bed, 22) + (T.stones ? `<defs><pattern id="${maskId}p" width="13" height="11" patternUnits="userSpaceOnUse"><circle cx="2" cy="2.5" r="1" fill="${T.stones}"/><circle cx="8.5" cy="1.5" r="0.8" fill="${T.stones}"/><circle cx="5.5" cy="7" r="1.1" fill="${T.stones}"/><circle cx="11" cy="8.5" r="0.9" fill="${T.stones}"/>${T.stones2 ? `<circle cx="10" cy="4.5" r="0.9" fill="${T.stones2}"/><circle cx="1.5" cy="9" r="0.8" fill="${T.stones2}"/>` : ""}</pattern>` +
        `<mask id="${maskId}b" maskUnits="userSpaceOnUse" x="-600" y="-60" width="1200" height="520">${all("#fff", 21)}</mask></defs><rect x="-600" y="-60" width="1200" height="520" fill="url(#${maskId}p)" mask="url(#${maskId}b)"/>` : "") +
      all(T.sleeper, 19, `stroke-dasharray="${T.dash}"`) +
      `<defs><mask id="${maskId}" maskUnits="userSpaceOnUse" x="-600" y="-60" width="1200" height="520">${all("#fff", 13.6)}${all("#000", 9.2)}</mask></defs>` +
      `<g mask="url(#${maskId})">${all(T.rail, 13.6)}</g>` +
      (T.railTop ? `<defs><mask id="${maskId}t" maskUnits="userSpaceOnUse" x="-600" y="-60" width="1200" height="520">${all("#fff", 12.2)}${all("#000", 10.6)}</mask></defs><g mask="url(#${maskId}t)">${all(T.railTop, 12.2)}</g>` : "") + `</g>`;
  }
  // everything that never moves, for one layout
  function yardGround(geo, seed = 7) {
    const r = window.Yard.rng(seed), L = geo.L;
    let s = "";
    if (TH.scenery) s += TH.scenery(geo, r);
    else {
    s += meadow(r, geo.H);
    // the top strip: a soft hill line and a few trees behind the main line
    s += `<path d="M-20 34 C40 18 90 26 140 22 C200 16 250 26 300 20 C340 16 380 22 420 18 L420 -20 L-20 -20 Z" fill="#bcd98f"/>`;
    if (window.HOUSE_TREES) [[96, 34, "oak", 0.12], [128, 30, "pine", 0.6], [214, 32, "apple", 0.3], [246, 30, "oak", 0.8], [372, 30, "pine", 0.2]].forEach(([x, y, k, l]) => { s += HOUSE_TREES.svg(k, x, y, 0.72, l, { line: 2.6 }); });
    s += stationHouse(60, 90);
    s += waterTower(362, L.caps.length === 2 ? 250 : 262);
    // every yard keeps its goods corner and a little greenery along the bottom (harder yards never look bare)
    const two = L.caps.length === 2, T = window.HOUSE_TREES;
    s += goodsCorner(two ? 150 : 232, two ? 314 : 410);
    if (T) s += two ? T.svg("oak", 50, 318, 0.8, 0.45, { line: 2.4 }) + T.svg("shrub", 290, 326, 0.85, 0.7, { line: 2.4 })
      : T.svg("shrub", 22, 420, 0.75, 0.6, { line: 2.4 }) + T.svg("shrub", 372, 424, 0.8, 0.3, { line: 2.4 });
    }
    // the turntable pit goes under the track
    geo.sidings.forEach((sd) => { if (sd.pit) s += pit(sd.pit.x, sd.pit.y, sd.pit.r); });
    // the track, each piece drawn once (so the sleepers never double up): the main line and U-turn, siding 1 straight on,
    // the ladder's first curve and its diagonal, then each lower siding's curve and straight (the turntable's own bit of
    // rail rides on its bridge)
    const ds = [pathD(geo.main)];
    const lower = geo.sidings.filter((sd) => sd.i > 0);
    geo.sidings.forEach((sd) => {
      if (sd.i === 0) { ds.push(pathD([{ t: "line", a: geo.lead, b: [sd.end, sd.y] }])); return; }
      const pcs = sd.pieces.slice(2);   // line lead..A1, the C1 curve, the diagonal, its own curve, its straight
      const last = sd.isTT ? { t: "line", a: pcs[4].a, b: [sd.pit.x + sd.pit.r - 2, sd.y] } : pcs[4];
      ds.push(pathD([pcs[3], last]));
      if (sd === lower[lower.length - 1]) ds.push(pathD([pcs[1], pcs[2]]));
    });
    s += track(ds, id("rails"));
    // the bays: dashed outlines showing how many cars fit, a buffer stop and the siding's number at the end
    geo.sidings.forEach((sd) => {
      if (sd.isTT) return;
      s += `<g class="bays" data-s="${sd.i}" style="transform-box:fill-box">`;
      for (let k = 0; k < sd.cap; k++) { const p = sd.route.at(sd.slot(k)); s += `<rect class="bay" data-s="${sd.i}" x="${f1(p.x - 20)}" y="${f1(p.y - 13)}" width="40" height="26" rx="4.5" fill="none" stroke="${TH.bay}" stroke-width="1.6" stroke-dasharray="4 3.4"/>`; }
      s += `</g>`;
      s += `<g transform="translate(${f1(sd.end - 4)} ${sd.y})">${bufferStop()}</g>`;
      s += plaque(sd.end - 21, sd.y, sd.i + 1);
    });
    return s;
  }
  // the turntable's round pit (the theme may draw its own lining)
  function pit(x, y, r) {
    if (TH.pitDraw) return TH.pitDraw(x, y, r);
    const P = TH.pit;
    return `<circle cx="${x}" cy="${y}" r="${r + 2}" fill="${P.floor}" stroke="${O}" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="${r - 4}" fill="none" stroke="${P.ring}" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="5" fill="${P.hub}" stroke="${O}" stroke-width="1.4"/>`;
  }
  // a buffer stop at the end of a siding, facing right (its face at x = 2)
  function bufferStop() {
    if (TH.buffer) return TH.buffer();
    return `<rect x="-6" y="-14" width="8" height="28" rx="2" fill="#e8655c" stroke="${O}" stroke-width="1.8"/><circle cx="2.5" cy="-7" r="2.6" fill="#ffd36b" stroke="${O}" stroke-width="1.2"/><circle cx="2.5" cy="7" r="2.6" fill="#ffd36b" stroke="${O}" stroke-width="1.2"/>`;
  }
  // a little number plate for a siding
  function plaque(x, y, n) {
    const P = TH.plaque;
    return `<g transform="translate(${f1(x)} ${f1(y)})"><rect x="-8.5" y="-9" width="17" height="18" rx="${P.rx == null ? 4 : P.rx}" fill="${P.bg}" stroke="${P.edge}" stroke-width="1.8"/>` + (P.inner ? `<rect x="-6.6" y="-7.1" width="13.2" height="14.2" rx="${P.rx == null ? 2.6 : Math.max(0, P.rx - 1.4)}" fill="none" stroke="${P.inner}" stroke-width="0.9"/>` : "") +
      `<text x="0" y="5" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="13" fill="${P.ink}">${n}</text></g>`;
  }
  // the turntable's bridge (it turns): a wooden deck with its own two rails
  function bridge(len) {
    const h = len / 2, B = TH.bridge;
    return `<rect x="${-h}" y="-11" width="${len}" height="22" rx="3" fill="${B.deck}" stroke="${O}" stroke-width="2"/>` + (B.planks ? `<path d="${Array.from({ length: Math.floor(len / 6) }, (_, k) => `M${f1(-h + 4 + k * 6)} -10 V10`).join(" ")}" stroke="${B.planks}" stroke-width="1"/>` : "") +
      `<path d="M${-h + 2} -5 H${h - 2} M${-h + 2} 5 H${h - 2}" stroke="${B.rail}" stroke-width="2.2"/>` +
      `<rect x="${-h - 3}" y="-13" width="5" height="26" rx="1.5" fill="${B.end}" stroke="${O}" stroke-width="1.6"/><rect x="${h - 2}" y="-13" width="5" height="26" rx="1.5" fill="${B.end}" stroke="${O}" stroke-width="1.6"/>`;
  }
  // the turntable's button: a round brass plate with two curved arrows
  function turnButton() {
    const B = TH.button;
    return `<circle r="17" fill="${B.plate}" stroke="${O}" stroke-width="2.4"/><circle r="12.5" fill="none" stroke="${B.ring}" stroke-width="1.6"/>` +
      `<path d="M-8 -3 A8.5 8.5 0 0 1 6.5 -5.5 M8 3 A8.5 8.5 0 0 1 -6.5 5.5" fill="none" stroke="${B.ink}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M3.5 -9.5 L8.5 -5 L2.5 -2.5 Z M-3.5 9.5 L-8.5 5 L-2.5 2.5 Z" fill="${B.ink}" stroke="${B.ink}" stroke-width="1" stroke-linejoin="round"/>`;
  }
  // a puff of steam (the yard's and the countryside's)
  const puff = (r) => `<circle r="${r}" fill="${TH.puff}" stroke="${O}" stroke-width="1.4"/>`;

  /* ---------- the station board's tiles ---------- */
  function badge(ci, size = 30) {
    const k = look(ci);
    return `<svg viewBox="-17 -15 34 30" width="${size}" height="${f1(size * 30 / 34)}" aria-hidden="true"><rect x="-15.5" y="-13.5" width="31" height="27" rx="6" fill="${k.c}" stroke="${O}" stroke-width="2.2"/>` +
      `<g>${tileMark(ci, 8.2, 1.6)}</g></svg>`;
  }
  // a tiny side view of the engine for the board's left end
  function boardEngine(size = 34) { return `<svg viewBox="-25 -34 50 36" width="${size}" height="${f1(size * 36 / 50)}" aria-hidden="true">${sideEngine("idle")}</svg>`; }
  // the side-view engine facing left (the theme's own, or Choo-Choo Circuit's toy engine)
  const sideEngine = (pose) => (TH.side ? TH.side(pose) : toyL(pose));

  /* ---------- the countryside (the win) and the side-view train ---------- */
  // Choo-Choo Circuit's wooden toy engine (slitherlink/js/art.js), with Baba in the open cab: facing right, wheels on
  // y = 0, about 46 wide and 34 tall, in its own units
  const ow = 0.7;
  const bearIn = (pose, x, y, w) => (window.MASCOTS ? MASCOTS.build(MASCOTS.A.conductor, pose, { mood: pose === "tada" ? "happy" : "idle" }) : "").replace(/viewBox="[^"]*"/, 'viewBox="0 14 200 196"')
    .replace("<svg ", `<svg x="${x}" y="${y}" width="${w}" height="${w * 12.25 / 12.5}" overflow="visible" `);
  const tface = (x, y) =>
    `<ellipse cx="${x}" cy="${y}" rx=".9" ry="1.3" fill="${O}"/><ellipse cx="${x + 4.2}" cy="${y}" rx=".9" ry="1.3" fill="${O}"/>` +
    `<ellipse cx="${x - 1.5}" cy="${y + 2.6}" rx="1.4" ry=".85" fill="#ffb0c0"/><ellipse cx="${x + 5.7}" cy="${y + 2.6}" rx="1.4" ry=".85" fill="#ffb0c0"/>` +
    `<path d="M${x + 1.3},${y + 2.1} q.8,.95 1.7,0" fill="none" stroke="${O}" stroke-width=".63" stroke-linecap="round"/>`;
  const wheel = (x) => `<circle cx="${x}" cy="-4.4" r="4.4" fill="#4f4466" stroke="${O}" stroke-width="${ow}"/><circle cx="${x}" cy="-4.4" r="1.6" fill="#ffd36b" stroke="${O}" stroke-width=".5"/>`;
  function toy(pose) {
    return `<rect x="11" y="-25" width="5" height="8" rx="1" fill="#4f4466" stroke="${O}" stroke-width="${ow}"/>` +
      `<rect x="9.8" y="-27.6" width="7.4" height="3" rx="1.3" fill="#ffd36b" stroke="${O}" stroke-width="${ow}"/>` +
      `<rect x="-19" y="-26" width="2.2" height="17" fill="#3f9e90" stroke="${O}" stroke-width=".5"/>` +
      `<rect x="-4.2" y="-26" width="2.2" height="17" fill="#3f9e90" stroke="${O}" stroke-width=".5"/>` +
      bearIn(pose, -20, -25.4, 15.5) +
      `<rect x="-20" y="-13.2" width="18.6" height="6" rx="1.4" fill="#3f9e90" stroke="${O}" stroke-width="${ow}"/>` +
      `<rect x="-16.6" y="-11.3" width="11.6" height="2.1" rx="1" fill="#ffd36b"/>` +
      `<rect x="-22" y="-29.6" width="22.6" height="4" rx="1.8" fill="#ff7a6b" stroke="${O}" stroke-width="${ow}"/>` +
      `<path d="M-2.4,-18 H12.8 a5.4,5.4 0 0 1 0,10.8 H-2.4 Z" fill="#ff7a6b" stroke="${O}" stroke-width="${ow}"/>` +
      `<rect x="1.6" y="-17.8" width="1.8" height="10.4" fill="#ffd36b"/>` +
      tface(8.6, -13.6) +
      `<circle cx="19.6" cy="-12.6" r="2.4" fill="#ffd36b" stroke="${O}" stroke-width="${ow}"/>` +
      `<rect x="-21.5" y="-8.6" width="43" height="4.4" rx="2" fill="#3f9e90" stroke="${O}" stroke-width="${ow}"/>` +
      `<circle cx="-22.6" cy="-6.4" r="1.6" fill="#4f4466" stroke="${O}" stroke-width=".5"/>` +
      wheel(-14) + wheel(-4.5) + wheel(5.5) + wheel(15);
  }
  // the same toy engine drawn facing left (every part placed again on the other side by hand, Baba himself unchanged,
  // so nothing is a mirror image): the side-view train always heads left, the way it leaves the yard
  function toyL(pose) {
    return `<rect x="-16" y="-25" width="5" height="8" rx="1" fill="#4f4466" stroke="${O}" stroke-width="${ow}"/>` +
      `<rect x="-17.2" y="-27.6" width="7.4" height="3" rx="1.3" fill="#ffd36b" stroke="${O}" stroke-width="${ow}"/>` +
      `<rect x="16.8" y="-26" width="2.2" height="17" fill="#3f9e90" stroke="${O}" stroke-width=".5"/>` +
      `<rect x="2" y="-26" width="2.2" height="17" fill="#3f9e90" stroke="${O}" stroke-width=".5"/>` +
      bearIn(pose, 4.5, -25.4, 15.5) +
      `<rect x="1.4" y="-13.2" width="18.6" height="6" rx="1.4" fill="#3f9e90" stroke="${O}" stroke-width="${ow}"/>` +
      `<rect x="5" y="-11.3" width="11.6" height="2.1" rx="1" fill="#ffd36b"/>` +
      `<rect x="-0.6" y="-29.6" width="22.6" height="4" rx="1.8" fill="#ff7a6b" stroke="${O}" stroke-width="${ow}"/>` +
      `<path d="M2.4,-18 H-12.8 a5.4,5.4 0 0 0 0,10.8 H2.4 Z" fill="#ff7a6b" stroke="${O}" stroke-width="${ow}"/>` +
      `<rect x="-3.4" y="-17.8" width="1.8" height="10.4" fill="#ffd36b"/>` +
      tface(-12.8, -13.6) +
      `<circle cx="-19.6" cy="-12.6" r="2.4" fill="#ffd36b" stroke="${O}" stroke-width="${ow}"/>` +
      `<rect x="-21.5" y="-8.6" width="43" height="4.4" rx="2" fill="#3f9e90" stroke="${O}" stroke-width="${ow}"/>` +
      `<circle cx="22.6" cy="-6.4" r="1.6" fill="#4f4466" stroke="${O}" stroke-width=".5"/>` +
      wheel(14) + wheel(4.5) + wheel(-5.5) + wheel(-15);
  }
  // a freight car from the side, in the toy engine's units (wheels on y = 0, 40 long): a box van with a sliding door
  function sideCar(ci) {
    const k = look(ci);
    if (TH.sideCar) return TH.sideCar(k);
    return `<rect x="-20.5" y="-8.4" width="41" height="3.6" rx="1.4" fill="#4f4466" stroke="${O}" stroke-width="${ow}"/>` +
      `<rect x="-19" y="-27" width="38" height="19" rx="1.6" fill="${k.c}" stroke="${O}" stroke-width="${ow}"/>` +
      `<rect x="-20.4" y="-29.6" width="40.8" height="3.4" rx="1.5" fill="${k.d}" stroke="${O}" stroke-width="${ow}"/>` +
      `<rect x="-17" y="-24.6" width="7" height="14" rx="0.8" fill="none" stroke="${k.d}" stroke-width="0.8"/><rect x="10" y="-24.6" width="7" height="14" rx="0.8" fill="none" stroke="${k.d}" stroke-width="0.8"/>` +
      (marksOn() ? `<g transform="translate(0 -17.4)">${mark(k.mark, 5.6, CREAM, 0.8)}</g>`
        : `<rect x="-6" y="-24.6" width="12" height="14" rx="0.8" fill="${k.l}" stroke="${k.d}" stroke-width="0.8"/><path d="M0 -24.6 V-10.6" stroke="${k.d}" stroke-width="0.7"/><circle cx="-2" cy="-17.4" r="0.9" fill="${k.d}"/><circle cx="2" cy="-17.4" r="0.9" fill="${k.d}"/>`) +   // the sliding doors
      `<rect x="-23" y="-7.6" width="3" height="2" rx="0.6" fill="#5a4a5e"/><rect x="20" y="-7.6" width="3" height="2" rx="0.6" fill="#5a4a5e"/>` +
      wheel(-12) + wheel(12);
  }
  // the whole train from the side, engine at x = 0 facing left, the cars trailing to the right (in toy units), in the
  // board's order reading left to right
  const SIDE_P = 44.5;
  function sideTrain(cars, pose = "tada") {
    let s = `<g class="side-engine">${sideEngine(pose)}</g>`;
    cars.forEach((ci, k) => { s += `<g class="side-car" transform="translate(${f1(23.6 + 21.5 + k * SIDE_P)} 0)">${sideCar(ci)}</g>`; });
    return s;
  }
  // the countryside: sky, a sun, clouds, far and near hills, trees, the line across a little bridge over a stream, and the
  // town station at the right where the train comes to rest
  const CLOUD = "M-17 9C-26 9-26-3-16-3.5-16-13-3-15 1-8 6-14 18-11 16-2.5 25-2 25 9 17 9Z";   // Bath Time's: one bumpy shape, flat bottom
  const RAIL_Y = 262;
  function countryside(h = H) {
    const CY = cyOf(h);
    let s = `<rect x="-40" y="-40" width="${W + 80}" height="${H + 80}" fill="${TH.country.sky}"/><g transform="translate(0 ${CY})">`;
    // a theme may draw its own countryside (the rail at RAIL_Y, the town station on the left where the train stops)
    if (TH.countryArt) return s + TH.countryArt(RAIL_Y, CY, h) + `</g>`;
    s += `<circle cx="318" cy="66" r="26" fill="#ffd36b" stroke="${O}" stroke-width="2"/>`;
    s += `<g class="clouds">` + [[70, 54, 1.4], [196, 34, 1.1], [372, 110, 1.2]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="${CLOUD}" fill="${CREAM}" stroke="${O}" stroke-width="${f1(1.6 / k)}"/>`).join("") + `</g>`;
    s += `<path d="M-40 196 C20 150 90 160 140 178 C190 140 270 146 320 172 C360 150 410 160 440 170 L440 400 L-40 400 Z" fill="#b8d993" stroke="${O}" stroke-width="2"/>`;
    s += `<path d="M-40 236 C40 210 120 222 200 230 C270 214 340 222 440 232 L440 400 L-40 400 Z" fill="#a3cf80" stroke="${O}" stroke-width="2"/>`;
    if (window.HOUSE_TREES) [[34, 214, "pine", 0.2], [62, 220, "oak", 0.6], [236, 222, "apple", 0.4], [262, 218, "pine", 0.75], [150, 176, "oak", 0.85], [300, 166, "pine", 0.1]].forEach(([x, y, k, l]) => { s += HOUSE_TREES.svg(k, x, y, k === "pine" ? 0.9 : 0.95, l, { line: 2.2 }); });
    // the stream and its little bridge
    s += `<path d="M120 400 C128 330 104 300 130 268 L176 268 C196 300 170 330 186 400 Z" fill="#8cc6df" stroke="${O}" stroke-width="2"/>`;
    s += `<path d="M138 300 C146 296 152 304 160 300 M134 330 C144 326 150 334 162 330" fill="none" stroke="#d9eef6" stroke-width="2.2" stroke-linecap="round"/>`;
    // the line: an embankment, sleepers and the rail
    s += `<rect x="-40" y="${RAIL_Y}" width="${W + 80}" height="12" fill="#d9c39a" stroke="${O}" stroke-width="2"/>`;
    s += `<path d="M-40 ${RAIL_Y + 5} H${W + 40}" stroke="#b07f55" stroke-width="7" stroke-dasharray="4 6"/>`;
    s += `<path d="M-40 ${RAIL_Y} H${W + 40}" stroke="#86766c" stroke-width="2.6"/>`;
    // the bridge over the stream: a stone arch under the line
    s += `<path d="M114 ${RAIL_Y + 12} L192 ${RAIL_Y + 12} L192 ${RAIL_Y + 40} L180 ${RAIL_Y + 40} C178 ${RAIL_Y + 22} 128 ${RAIL_Y + 22} 126 ${RAIL_Y + 40} L114 ${RAIL_Y + 40} Z" fill="#cbb99a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`;
    // the town station on the left: a platform, the station house and its sign (the train stops here, heading left)
    s += `<rect x="-40" y="${RAIL_Y - 5}" width="250" height="7" fill="#e2cfae" stroke="${O}" stroke-width="1.8"/>`;
    s += `<g transform="translate(16 ${RAIL_Y - 56})"><rect x="0" y="6" width="58" height="46" fill="#f6e7cc" stroke="${O}" stroke-width="2"/>` +
      `<path d="M-6 9 L29 -13 L64 9 Z" fill="#b8704a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
      `<circle cx="29" cy="-1" r="4.4" fill="${CREAM}" stroke="${O}" stroke-width="1.4"/><path d="M29 -3.4 V-1 H31" stroke="${O}" stroke-width="1.1" fill="none" stroke-linecap="round"/>` +
      `<rect x="9" y="14" width="40" height="13" rx="3" fill="${CREAM}" stroke="${O}" stroke-width="1.6"/>` +
      `<text x="29" y="24" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="9.2" fill="#5a3a22">Town</text>` +
      `<rect x="9" y="31" width="13" height="21" fill="#8a5c3c" stroke="${O}" stroke-width="1.6"/><rect x="34" y="31" width="15" height="11" fill="#bfe0ea" stroke="${O}" stroke-width="1.5"/></g>`;
    // a few flowers and a low fence along the front
    s += `<path d="M222 300 H306 M222 310 H306" stroke="#a9744f" stroke-width="2.4" stroke-linecap="round"/>` + [226, 244, 262, 280, 298].map((x) => `<rect x="${x - 2}" y="293" width="4" height="22" rx="1.5" fill="#c08a5e" stroke="${O}" stroke-width="1.4"/>`).join("");
    [[30, 318, "#fffaf3"], [52, 330, "#ffd36b"], [80, 312, "#f7a8a0"], [224, 332, "#fffaf3"], [330, 316, "#ffd36b"], [356, 334, "#f7a8a0"], [384, 310, "#fffaf3"]].forEach(([x, y, c]) => {
      s += `<g transform="translate(${x} ${y})"><path d="M0 0 V10" stroke="#4f9a50" stroke-width="2"/>` + [0, 72, 144, 216, 288].map((a) => `<circle cx="${f1(Math.cos(a * Math.PI / 180) * 3.2)}" cy="${f1(Math.sin(a * Math.PI / 180) * 3.2)}" r="2.6" fill="${c}" stroke="${O}" stroke-width="1"/>`).join("") + `<circle r="1.8" fill="#f2c24f"/></g>`;
    });
    return s + `</g>`;
  }
  // where the side-view train stops: its engine at x 36 on the rail (at the town platform), at scale 1.2; it comes in
  // from the right
  const cyOf = (h) => Math.round((h - 350) * 0.55);   // the countryside sits a little lower on the taller board
  const CY = cyOf(H);
  const SIDE = { y: RAIL_Y + CY, k: 1.2, stopX: 96, fromX: 470 };
  // the side-view train's size and stopping place for n cars: as big as fits (at most 1.2), its engine's nose just
  // past the town station's door, its last car clear of the right edge
  function sideFit(n, h = H) {
    const k = Math.min(1.2, 316 / (47.6 + 44.5 * n));
    return { k, stopX: 78 + 25 * k, y: RAIL_Y + cyOf(h), fromX: SIDE.fromX + 25 * k };
  }

  /* ---------- small pictures ---------- */
  // a railway ticket for the win card; stamped (a round ink stamp with a little star) once that yard is solved (any finish since 2026-12-30)
  function ticket(got, ci = 0) {
    const ink = look(ci).d;
    let s = `<path d="M4 2 H58 A4 4 0 0 0 62 6 V12 A5 5 0 0 0 62 22 V28 A4 4 0 0 0 58 32 H4 A4 4 0 0 0 0 28 V22 A5 5 0 0 0 0 12 V6 A4 4 0 0 0 4 2 Z" transform="translate(0 0)" fill="${got ? "#f6e3b4" : "#efe4d2"}" stroke="${got ? O : "#a98b6f"}" stroke-width="1.6" ${got ? "" : 'stroke-dasharray="3 2.4"'}/>`;
    s += `<path d="M10 11 H30 M10 17 H26 M10 23 H30" stroke="${got ? "#c9a777" : "#d3c2a8"}" stroke-width="2" stroke-linecap="round"/>`;
    if (got) s += `<g transform="translate(46 17) rotate(-12)"><circle r="11" fill="none" stroke="${ink}" stroke-width="2.2"/><circle r="7.6" fill="none" stroke="${ink}" stroke-width="1.2"/>` + mark("star", 5, ink, 0.01).replace('stroke="#7a4e32"', `stroke="${ink}"`) + `</g>`;
    return `<svg viewBox="-1 0 64 34" aria-hidden="true">${s}</svg>`;
  }
  function ornament() {
    // a little engine puffing on the plate's corner
    if (TH.side) return `<svg viewBox="-26 -40 52 44" aria-hidden="true"><g class="orn-bob">${TH.side("idle")}</g><g class="orn-puff">${`<g transform="translate(-14 -33)">${puff(3.4)}</g><g transform="translate(-20 -38)">${puff(2.4)}</g>`}</g></svg>`;
    return `<svg viewBox="-26 -40 52 44" aria-hidden="true"><g class="orn-bob">${toy("idle")}</g><g class="orn-puff">${`<g transform="translate(14 -33)">${puff(3.4)}</g><g transform="translate(20 -38)">${puff(2.4)}</g>`}</g></svg>`;
  }
  // the win card's picture: the finished train from the side
  function thumb(cars) {
    const n = cars.length, w = 50 + n * SIDE_P;
    return `<svg viewBox="-27 -36 ${f1(w + 4)} 40" aria-hidden="true"><path d="M-27 0.4 H${f1(w - 23)}" stroke="${TH.country.rail}" stroke-width="1.6"/>${sideTrain(cars, "tada")}</svg>`;
  }

  return { theme: THEME_ID, THEMES, pal: TH.how, country: TH.country, pageWall: TH.page || null, sideEngine, trackSvg: (ds) => track(ds, id("how")), yardBay: TH.bay, pit, bufferStop, O, W, H, P, CAR, ENG, GAP, Y0, CAR_LOOK, look, geometry, carOffset, trainLen, car, carMark, mark, tileMark, marksOn, setMarks, engine, babaHead, yardGround, tunnel, signal, bridge, turnButton, plaque, puff, badge, boardEngine, toy, sideCar, sideTrain, SIDE_P, countryside, SIDE, sideFit, ticket, ornament, thumb, sampler, f1, toyL, CAB_X };
})();
