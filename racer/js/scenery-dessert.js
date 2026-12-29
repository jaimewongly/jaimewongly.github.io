// Toot Toot Rally: the beauty layer for Dessert Mountain (js/track-dessert.js), a sweet mountain climb made of puddings.
// No green grass anywhere: strawberry-frosting ground in the Cupcake Village, custard over the gumdrop hills, biscuit
// crumbs by the chocolate river, frosting-snow on the slopes, and the far view's depth ladder of pale frosting peaks,
// bright gumdrop hills and a near frosting rise with little lollipops.
// THE SHOWSTOPPER: the giant layer-cake mountain with a cherry on top, seen far off from the start of the lap and
// growing as you come; then you climb it, round and round (its layers going by on your left: chocolate, strawberry,
// vanilla), and the world sinks away on your right as you rise, till you're up among the cotton-candy clouds. At the top:
// Cake Stacks' BLACK FOREST CAKE, huge, growing out of the frosting with the big cherry on top (the Strawberry and Honey Cake across
// the road), and birthday candles flickering round the edge. THE CAKE CANYON: all five Cake Stacks win cakes lining the S
// (borrowed by js/tieins.js; the giant cherry on its cream swirl stands in if they can't be read).
// By the road: cupcake houses (smoke from their candle chimneys), the village clock tower (real time, a swinging bell),
// candy-cane lamps, candy flags flapping and bunting swaying over the road, the lollipop windmill turning, gumdrops,
// lollipop trees swaying, ice-cream cone trees, marshmallow fences, the chocolate river with marshmallows bobbing,
// THE CHOCOLATE WATERFALL pouring off the wafer cliffs, steaming mugs of hot cocoa, wafer stacks in the Cake Canyon, and the
// biscuit suspension bridge over the caramel gorge (rolled-wafer towers, red liquorice cables, drawn live far to near).
// In the air all race long: a sprinkle-snow of little coloured sprinkles. On the road: rolling gumballs and chocolate
// puddles (js/track-dessert.js).
// Same house look as the other tracks: flat fills, the chunky brown outline, big pieces baked once (the biggest at 1x,
// none over 2000 px). Big pieces near the camera fade out smoothly rather than popping.
window.DESSERT = (() => {
  "use strict";
  const A = window.ART, O = A.O, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  // (art round 3, clip audit) bake with a margin, pt on top and pl each side, so a puff, cherry or glow that bulges past
  // the old edge isn't cut flat; the art keeps its size and place (WORLD_W grows with pl, see bakeAll)
  const PADS = {};
  function padBake(key, pl, pt, w, h, fn, res) { if (key) PADS[key] = [pl, w]; return bake(w + 2 * pl, h + pt, (g) => { g.translate(pl, pt); fn(g, w, h); }, res); }
  const CREAM = "#fffaf3", FROST = "#fff1e8", PINK = "#ff9fc4", PINKD = "#f27aa8", PINKL = "#ffd1e3", CHOC = "#8f5638",
    CHOCD = "#6e3f2a", CHOCL = "#b8805a", CARA = "#f4a845", CARAD = "#d98a2a", CARAL = "#ffd48a", LEMON = "#ffe17a",
    LILAC = "#c9a9f2", LILACD = "#a98ad9", SKY = "#8fd0f0", CHERRY = "#ec3a4e", CHERRYD = "#c22a3d", CHERRYL = "#ff7d8c",
    WAFER = "#f5cd8e", WAFERD = "#dca964", BISC = "#eab46c", BISCD = "#c98f4a", BISCL = "#f7d59c", VAN = "#fff2c9",
    STRAW = "#ff94b4", STRAWD = "#ee7398", GOLD = "#ffcf4d", RED = "#f0574a", TEAL = "#6cc8e0", ORANGE = "#ffa04a";
  const SPR_COLS = ["#ff6f91", "#ffd45e", "#6fc3ff", "#b78cff", "#ff9a3c", "#fffaf3"];
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(110,60,50,.16)"; g.fill(); };
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  // sprinkles scattered over a shape (call inside a clip): little rounded rods in the sprinkle colours
  function sprinkles(g, x, y, w, h, n, len, sd) {
    seed = sd || 7;
    for (let k = 0; k < n; k++) {
      const px = x + rnd() * w, py = y + rnd() * h, a = rnd() * Math.PI;
      g.save(); g.translate(px, py); g.rotate(a); rr(g, -len / 2, -len * 0.18, len, len * 0.36, len * 0.18); g.fillStyle = SPR_COLS[k % 6]; g.fill(); g.restore();
    }
  }
  // a frosting swirl: stacked rounded tiers, each a little narrower, with a curl on top (soft-serve style)
  function swirl(g, cx, base, w, h, col, dk, lw, tiers) {
    const n = tiers || 3;
    for (let k = 0; k < n; k++) {
      const tw = w * (1 - k * 0.24), th = h / n * 1.25, y = base - k * h / n;
      g.beginPath(); g.moveTo(cx - tw / 2, y); g.quadraticCurveTo(cx - tw / 2 - th * 0.15, y - th, cx, y - th * 1.02); g.quadraticCurveTo(cx + tw / 2 + th * 0.15, y - th, cx + tw / 2, y); g.closePath(); fs(g, col, lw);
      g.beginPath(); g.moveTo(cx - tw * 0.36, y - th * 0.3); g.quadraticCurveTo(cx, y - th * 0.55, cx + tw * 0.3, y - th * 0.75); g.strokeStyle = dk; g.lineWidth = lw * 0.9; g.stroke();
    }
    const ty = base - h + h / n * 0.1;
    g.beginPath(); g.moveTo(cx - w * 0.12, ty); g.quadraticCurveTo(cx - w * 0.02, ty - h * 0.3, cx + w * 0.14, ty - h * 0.22); g.quadraticCurveTo(cx + w * 0.02, ty - h * 0.12, cx + w * 0.1, ty); g.closePath(); fs(g, col, lw);
  }
  // a glossy cherry: round, a darker side, a big shine, a stem with a leaf
  function cherry(g, x, y, r, lw, stem) {
    if (stem !== false) {
      g.beginPath(); g.moveTo(x, y - r * 0.8); g.quadraticCurveTo(x + r * 0.2, y - r * 1.8, x + r * 0.9, y - r * 2.3); g.strokeStyle = O; g.lineWidth = lw * 2.4; g.stroke(); g.strokeStyle = "#8fbf4a"; g.lineWidth = lw * 1.1; g.stroke();
    }
    circ(g, x, y, r); g.fillStyle = CHERRY; g.fill();
    g.save(); circ(g, x, y, r); g.clip(); ell(g, x + r * 0.45, y + r * 0.45, r * 1.0, r * 0.9); g.fillStyle = CHERRYD; g.fill(); g.restore();
    circ(g, x, y, r); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    ell(g, x - r * 0.38, y - r * 0.36, r * 0.26, r * 0.16, -0.7); g.fillStyle = "rgba(255,255,255,.75)"; g.fill();
    circ(g, x + r * 0.05, y - r * 0.55, r * 0.07); g.fill();
  }
  // a candy-cane stick: curved hook, red and cream bands
  function caneShape(g, x, top, bot, r, lw) {
    const path = () => { g.beginPath(); g.moveTo(x, bot); g.lineTo(x, top + r); g.arc(x - r, top + r, r, 0, Math.PI, true); };
    path(); g.strokeStyle = O; g.lineWidth = r * 0.9 + lw * 2; g.stroke();
    path(); g.strokeStyle = CREAM; g.lineWidth = r * 0.9; g.stroke();
    g.save(); path(); g.lineWidth = r * 0.9; g.setLineDash([r * 0.7, r * 0.7]); g.strokeStyle = RED; g.lineCap = "butt"; g.stroke(); g.restore();
  }
  // (prop audit 2026-12-28) a chunky candy cane: one filled shape (stick, hook and a round end), cream with red barber
  // stripes twisting round it and a thin mint stripe beside each, a flat shade down its right side; a bow at the crook
  function caneArt(g, x, top, bot, r, sw, lw, bow) {
    const cx = x - r, cy = top + r, h = sw / 2;
    const shape = () => { g.beginPath(); g.moveTo(x + h, bot); g.lineTo(x + h, cy); g.arc(cx, cy, r + h, 0, Math.PI, true); g.arc(cx - r, cy, h, Math.PI, 0, true); g.arc(cx, cy, r - h, Math.PI, 0, false); g.lineTo(x - h, bot); g.closePath(); };
    shape(); g.fillStyle = CREAM; g.fill();
    g.save(); shape(); g.clip();
    const x0 = cx - r - sw, span = bot - top + sw * 4, P = sw * 1.15;
    g.lineCap = "butt";
    for (let d = 0; d < span; d += P) { g.beginPath(); g.moveTo(x0, top - sw + d); g.lineTo(x0 + span, top - sw + d - span * 0.7); g.strokeStyle = RED; g.lineWidth = sw * 0.42; g.stroke();
      g.beginPath(); g.moveTo(x0, top - sw + d + P * 0.55); g.lineTo(x0 + span, top - sw + d + P * 0.55 - span * 0.7); g.strokeStyle = "#8fdcb8"; g.lineWidth = sw * 0.14; g.stroke(); }
    g.fillStyle = "rgba(120,50,40,.14)"; g.fillRect(x + h * 0.3, cy, h, bot - cy);
    g.beginPath(); g.arc(cx, cy, r + h, Math.PI * 1.5, Math.PI * 2); g.arc(cx, cy, r + h * 0.3, Math.PI * 2, Math.PI * 1.5, true); g.closePath(); g.fill();
    g.restore();
    shape(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    if (bow) {   // a pink ribbon bow tied at the crook, its tails hanging
      const by = cy + sw * 0.5, s = Math.min(sw * 0.62, 20);
      for (const k of [-1, 1]) {
        g.beginPath(); g.moveTo(x + k * s * 0.15, by + s * 0.2); g.quadraticCurveTo(x + k * s * 0.5, by + s * 1.6, x + k * s * 0.9, by + s * 1.9); g.lineTo(x + k * s * 0.55, by + s * 2.0); g.quadraticCurveTo(x + k * s * 0.3, by + s * 1.2, x, by + s * 0.3); g.closePath(); fs(g, PINK, lw * 0.8);
        g.beginPath(); g.moveTo(x, by); g.bezierCurveTo(x + k * s * 0.7, by - s * 1.1, x + k * s * 1.5, by - s * 0.5, x + k * s * 1.25, by + s * 0.25); g.bezierCurveTo(x + k * s * 1.05, by + s * 0.7, x + k * s * 0.5, by + s * 0.45, x, by); g.closePath(); fs(g, PINK, lw * 0.8);
        g.beginPath(); g.moveTo(x + k * s * 0.3, by - s * 0.1); g.quadraticCurveTo(x + k * s * 0.8, by - s * 0.45, x + k * s * 1.0, by); g.strokeStyle = PINKD; g.lineWidth = lw * 0.7; g.stroke();
      }
      ell(g, x, by, s * 0.32, s * 0.36); fs(g, PINKD, lw * 0.8);
    }
  }
  // ---- the house props (house/js/props.js), drawn here on canvas: the racer bakes synchronously, so the SVG can't be
  // loaded. HP makes the same SVG fragments as props.js (copied from its cake-slice and cupcake); paintSvg draws such
  // a fragment with Path2D at bake time (path / ellipse / g, fill, stroke, stroke-width, opacity, transform)
  function paintSvg(g, svg) {
    const re = /<(\/?)(g|path|ellipse)\b([^>]*?)(\/?)>/g, at = /([\w-]+)="([^"]*)"/g; let m;
    while ((m = re.exec(svg))) {
      if (m[1]) { g.restore(); continue; }
      const a = {}; let q; at.lastIndex = 0; while ((q = at.exec(m[3]))) a[q[1]] = q[2];
      g.save();
      if (a.transform) a.transform.replace(/(translate|scale|rotate)\(([^)]*)\)/g, (_, f, s) => { const n = s.trim().split(/[\s,]+/).map(Number);
        if (f === "translate") g.translate(n[0], n[1] || 0); else if (f === "scale") g.scale(n[0], n.length > 1 ? n[1] : n[0]);
        else { const r = n[0] * Math.PI / 180; if (n.length > 2) { g.translate(n[1], n[2]); g.rotate(r); g.translate(-n[1], -n[2]); } else g.rotate(r); } return ""; });
      if (a.opacity) g.globalAlpha *= +a.opacity;
      if (m[2] !== "g") {
        let p; if (m[2] === "path") p = new Path2D(a.d); else { p = new Path2D(); p.ellipse(+a.cx || 0, +a.cy || 0, +a.rx, +a.ry, 0, 0, Math.PI * 2); }
        const f = a.fill == null ? "#000" : a.fill; if (f !== "none") { g.fillStyle = f; g.fill(p); }
        if (a.stroke && a.stroke !== "none") { g.strokeStyle = a.stroke; g.lineWidth = +(a["stroke-width"] || 1); g.lineCap = a["stroke-linecap"] || "butt"; g.lineJoin = a["stroke-linejoin"] || "miter"; g.stroke(p); }
        g.restore();
      } else if (m[4]) g.restore();
    }
  }
  // a house prop standing on (x, y), its 40-unit box drawn size px wide
  function houseProp(g, svg, x, y, size) { g.save(); g.translate(x, y); g.scale(size / 40, size / 40); paintSvg(g, svg); g.restore(); g.lineJoin = "round"; g.lineCap = "round"; }
  const HP = (() => {
    const f2 = (n) => Math.round(n * 100) / 100, GLEAM = "#fffaf0", OLIVE = "#8a9a4a";
    const ol = (w) => `stroke="${O}" stroke-width="${f2(w)}" stroke-linejoin="round" stroke-linecap="round"`;
    const ink = (c, w) => `fill="none" stroke="${c}" stroke-width="${f2(w)}" stroke-linecap="round" stroke-linejoin="round"`;
    function crescent(cx, cy, rx, ry, a1, a2, k = 1.35) {
      const p = (a) => [cx + rx * Math.cos(a * Math.PI / 180), cy + ry * Math.sin(a * Math.PI / 180)];
      const [x1, y1] = p(a1), [x2, y2] = p(a2), big = (a2 - a1) > 180 ? 1 : 0;
      return `M${f2(x1)},${f2(y1)} A${f2(rx)},${f2(ry)} 0 ${big} 1 ${f2(x2)},${f2(y2)} A${f2(rx * k)},${f2(ry * k)} 0 0 0 ${f2(x1)},${f2(y1)}Z`;
    }
    const CH = { c: "#b8363c", d: "#8e2630", l: "#d6564e" };
    function cherryBall(x, y, r, sw = 1) {
      const B = `M${f2(x)},${f2(y - r * .82)} C${f2(x + r * .5)},${f2(y - r * 1.12)} ${f2(x + r * 1.06)},${f2(y - r * .7)} ${f2(x + r * 1.04)},${f2(y)} C${f2(x + r * 1.02)},${f2(y + r * .72)} ${f2(x + r * .5)},${f2(y + r)} ${f2(x)},${f2(y + r)} C${f2(x - r * .5)},${f2(y + r)} ${f2(x - r * 1.02)},${f2(y + r * .72)} ${f2(x - r * 1.04)},${f2(y)} C${f2(x - r * 1.06)},${f2(y - r * .7)} ${f2(x - r * .5)},${f2(y - r * 1.12)} ${f2(x)},${f2(y - r * .82)}Z`;
      return `<path d="${B}" fill="${CH.c}"/>` +
        `<path d="${crescent(x, y + r * .02, r * 1.02, r * .97, -20, 130, 1.3)}" fill="${CH.d}"/>` +
        `<path d="${crescent(x, y, r * .8, r * .78, 195, 250, 1.6)}" fill="${CH.l}"/>` +
        `<ellipse cx="${f2(x - r * .42)}" cy="${f2(y - r * .38)}" rx="${f2(r * .2)}" ry="${f2(r * .12)}" transform="rotate(-40 ${f2(x - r * .42)} ${f2(y - r * .38)})" fill="${GLEAM}" opacity=".8"/>` +
        `<path d="${B}" fill="none" ${ol(1.6 * sw)}/>` +
        `<path d="M${f2(x - r * .28)},${f2(y - r * .78)} Q${f2(x)},${f2(y - r * .6)} ${f2(x + r * .28)},${f2(y - r * .78)}" ${ink(CH.d, 1 * sw)}/>`;
    }
    const stem = (d, sw = 1, c = OLIVE) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${f2(3.3 * sw)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${f2(1.5 * sw)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    // props.js cake-slice, variant 1 (chocolate black forest, a cherry on its cream)
    function cakeSlice() {
      const c = { sp: ["#8a5a3a", "#6e4630", "#9e6c48"], fill: ["#f4e6cf", "#8e2630"], fr: ["#f4e6cf", "#ddcba8", GLEAM], crumb: "#6a4430" };
      const A = [-19, -15.6], N = [12.4, -19], F = [17.6, -26.6], A2 = [-19, -1.4], N2 = [12.4, 0];
      const at = (t) => [[A[0], A[1] + (A2[1] - A[1]) * t], [N[0], N[1] + (N2[1] - N[1]) * t]];
      const band = (t0, t1, col) => { const [a0, n0] = at(t0), [a1, n1] = at(t1); return `<path d="M${f2(a0[0])},${f2(a0[1])} L${f2(n0[0])},${f2(n0[1])} L${f2(n1[0])},${f2(n1[1])} L${f2(a1[0])},${f2(a1[1])}Z" fill="${col}"/>`; };
      const FRONT = `M${A[0]},${A[1]} L${N[0]},${N[1]} L${N2[0]},${N2[1]} L${A2[0]},${A2[1]}Z`;
      const CRUST = `M${N[0]},${N[1]} C15.6,-20.6 17.8,-23.2 ${F[0]},${F[1]} L17.6,-10.4 C17.4,-6 15.4,-2 ${N2[0]},${N2[1]}Z`;
      const TOP = `M${A[0]},${A[1]} L${N[0]},${N[1]} C15.6,-20.6 17.8,-23.2 ${F[0]},${F[1]}Z`;
      let s = `<path d="${FRONT}" fill="${c.sp[0]}"/>` + band(.30, .40, c.fill[0]) + band(.40, .45, c.fill[1]) + band(.64, .74, c.fill[0]) + band(.74, .79, c.fill[1]);
      for (const [x, t] of [[-12, .2], [-4, .24], [5, .2], [-8, .55], [1, .58], [8, .52], [-14, .88], [-5, .9], [4, .87]]) {
        const [a, n] = at(t), u = (x - A[0]) / (N[0] - A[0]), y = a[1] + (n[1] - a[1]) * u;
        s += `<path d="M${x - .6},${f2(y)} l1.2,.3" ${ink(c.crumb, .9)}/>`;
      }
      s += band(0, .13, c.fr[0]);
      { const [a, n] = at(.13); const yAt = (x) => a[1] + (n[1] - a[1]) * ((x - A[0]) / (N[0] - A[0]));
        for (const [x, h] of [[-10, 2.4], [-1, 3.4], [7, 2]]) s += `<path d="M${x - 2},${f2(yAt(x - 2) - .4)} L${x - 2},${f2(yAt(x - 2) + h - 1.2)} Q${x},${f2(yAt(x) + h + 1)} ${x + 2},${f2(yAt(x + 2) + h - 1.2)} L${x + 2},${f2(yAt(x + 2) - .4)}Z" fill="${c.fr[0]}"/>`; }
      s += `<path d="${FRONT}" fill="none" ${ol(1.6)}/>` + `<path d="${CRUST}" fill="${c.fr[1]}" ${ol(1.6)}/>` +
        `<path d="M14.6,-18 C16.4,-19.6 17,-21 17.2,-22.4 M15.6,-12.6 C16.6,-13.6 17,-15 17.2,-16.4" ${ink("#c9b690", 1)}/>` +
        `<path d="${TOP}" fill="${c.fr[0]}" ${ol(1.6)}/>` + `<path d="M-14,-16.6 L6,-19 M2,-21.4 C6,-22.4 10,-23.8 13.4,-25.4" ${ink(c.fr[2], 1.2)} opacity=".9"/>`;
      s += `<path d="M5.6,-20.6 C4.6,-23.6 7,-26 9.6,-25.2 C11,-28 15.4,-27 15,-23.6 C16.6,-22.6 15.6,-20 13.6,-20.2 C11,-19.2 8,-19.4 5.6,-20.6Z" fill="${c.fr[0]}" ${ol(1.2)}/>` +
        `<path d="M7,-22.4 C8.6,-21.4 11.6,-21.4 14,-22" ${ink(c.fr[1], 1)}/>`;
      return s + stem("M10.2,-29.4 C10.6,-33 12.6,-35.4 15.6,-36.6", .85) + cherryBall(10.2, -26.4, 4.2, .8);
    }
    // props.js cupcake, variant 0 (madder liner, vanilla three-tier swirl, a cherry)
    function cupcake() {
      const s = .545, W = (w) => ol(w / s), l = { c: "#c98478", d: "#ad6a5f" }, f = { c: "#f2e6c8", d: "#d8c8a0" }, hiC = GLEAM;
      let pl = "";
      for (let i = 0; i < 6; i++) { const t0 = -23 + i * 46 / 6, t1 = t0 + 46 / 6, b0 = -19 + i * 38 / 6, b1 = b0 + 38 / 6; if (i % 2) pl += `<path d="M${f2(t0)},-23.5 L${f2(t1)},-23.5 L${f2(b1)},-.5 L${f2(b0)},-.5Z" fill="${l.d}" opacity=".55"/>`; }
      let g = `<path d="M-19,0 L-23,-24 H23 L19,0Z" fill="${l.c}"/>${pl}` +
        `<path d="M-14.7,-1 L-17.3,-23 M-8.3,-1 L-9.7,-23 M-2,-1 L-2.2,-23 M4.3,-1 L4.9,-23 M10.6,-1 L12.3,-23" ${ink(l.d, 1.5)} opacity=".8"/>` +
        `<path d="M10,-23.4 H22.6 L18.8,-.6 H8.8Z" fill="#3a2a1a" opacity=".12"/>` + `<path d="M-19,0 L-23,-24 H23 L19,0Z" fill="none" ${W(1.6)}/>`;
      const hi = `${ink(hiC, 2.2)} opacity=".7"`, sh = (d) => `<path d="${d}" fill="${f.d}" opacity=".8"/>`;
      g += `<path d="M-26,-24 C-30,-34 -20,-38 -14,-36 C-12,-42 12,-42 14,-36 C20,-38 30,-34 26,-24Z" fill="${f.c}"/>` + sh("M-26,-24 C-27,-28 -25,-30 -22,-30 C-10,-27 10,-27 22,-30 C25,-30 27,-28 26,-24Z") +
        sh("M26,-24 C30,-34 20,-38 16,-36.5 C22,-34 23,-29 20,-25Z") +
        `<path d="M-21,-33 C-18,-36 -15,-36 -13,-35" ${hi}/><path d="M-26,-24 C-30,-34 -20,-38 -14,-36 C-12,-42 12,-42 14,-36 C20,-38 30,-34 26,-24Z" fill="none" ${W(1.6)}/>` +
        `<path d="M-19,-36 C-22,-45 -12,-49 -6,-46 C-2,-51 8,-50 10,-45 C18,-47 22,-40 18,-35 C8,-37 -8,-37 -19,-36Z" fill="${f.c}"/>` + sh("M-19,-36 C-20,-39 -18,-41 -15,-40 C-5,-38 7,-38 16,-40 C19,-40 19,-37 18,-35 C8,-37 -8,-37 -19,-36Z") +
        `<path d="M-15,-43 C-12,-46 -9,-46 -7,-45" ${hi}/><path d="M-19,-36 C-22,-45 -12,-49 -6,-46 C-2,-51 8,-50 10,-45 C18,-47 22,-40 18,-35" fill="none" ${W(1.6)}/>` +
        `<path d="M-10,-46 C-12,-55 -2,-60 2,-56 C8,-58 12,-52 9,-46 C3,-47 -4,-47 -10,-46Z" fill="${f.c}"/>` + sh("M-10,-46 C-10,-48 -8,-50 -6,-49 C-1,-48 4,-48 7,-49 C9,-49 9,-47 9,-46 C3,-47 -4,-47 -10,-46Z") +
        `<path d="M-6,-53 C-4,-55 -2,-55 -1,-54" ${hi}/><path d="M2,-56 C4,-60 1,-63 -1,-62" fill="none" ${W(1.4)}/><path d="M-10,-46 C-12,-55 -2,-60 2,-56 C8,-58 12,-52 9,-46" fill="none" ${W(1.6)}/>`;
      return `<g transform="scale(${s})">${g}</g>` + stem("M0,-33.6 C.4,-36 2,-37.6 4.4,-38.4", .8) + cherryBall(0, -30.6, 3.6, .8);
    }
    return { cakeSlice, cupcake };
  })();
  // a lollipop swirl disc
  function lollyDisc(g, x, y, r, c1, c2, lw) {
    circ(g, x, y, r); g.fillStyle = c1; g.fill();
    g.save(); circ(g, x, y, r); g.clip();
    g.beginPath(); for (let a = 0; a < Math.PI * 7; a += 0.12) { const q = a / (Math.PI * 7) * r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    g.strokeStyle = c2; g.lineWidth = r * 0.16; g.stroke();
    g.restore();
    circ(g, x, y, r); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    ell(g, x - r * 0.4, y - r * 0.42, r * 0.22, r * 0.12, -0.7); g.fillStyle = "rgba(255,255,255,.7)"; g.fill();
  }
  // a gumdrop: a domed sugar sweet, sugar sparkles
  function gumdrop(g, x, base, w, h, col, dk, lw) {
    const path = () => { g.beginPath(); g.moveTo(x - w / 2, base); g.bezierCurveTo(x - w / 2, base - h * 0.9, x - w * 0.22, base - h, x, base - h); g.bezierCurveTo(x + w * 0.22, base - h, x + w / 2, base - h * 0.9, x + w / 2, base); g.closePath(); };
    path(); g.fillStyle = col; g.fill();
    g.save(); path(); g.clip(); ell(g, x + w * 0.32, base - h * 0.2, w * 0.4, h * 0.9); g.fillStyle = dk; g.fill(); g.restore();
    path(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    ell(g, x - w * 0.2, base - h * 0.66, w * 0.08, h * 0.14, 0.4); g.fillStyle = "rgba(255,255,255,.7)"; g.fill();
    for (const [dx, dy] of [[-0.1, 0.4], [0.12, 0.55], [0.02, 0.25], [-0.25, 0.25], [0.25, 0.3]]) { circ(g, x + dx * w, base - dy * h, Math.max(1.5, w * 0.022)); g.fillStyle = "rgba(255,255,255,.85)"; g.fill(); }
  }
  // a pleated cupcake wrapper (a trapezium with folds)
  function wrapper(g, x, top, w0, w1, h, col, dk, lw) {
    const path = () => { g.beginPath(); g.moveTo(x - w0 / 2, top); g.lineTo(x + w0 / 2, top); g.lineTo(x + w1 / 2, top + h); g.lineTo(x - w1 / 2, top + h); g.closePath(); };
    path(); g.fillStyle = col; g.fill();
    g.save(); path(); g.clip(); const n = 9;
    for (let k = 0; k <= n; k++) { const u = k / n; g.beginPath(); g.moveTo(x - w0 / 2 + w0 * u, top); g.lineTo(x - w1 / 2 + w1 * u, top + h); g.strokeStyle = dk; g.lineWidth = lw * 1.6; g.stroke(); }
    g.fillStyle = "rgba(120,50,40,.1)"; g.fillRect(x + w0 * 0.2, top, w0, h);
    g.restore(); path(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  // ---------- the Cupcake Village ----------
  const HOUSE = [[PINK, PINKD, VAN, "#f2dca0"], [SKY, "#62b4e0", LILAC, LILACD], [LEMON, "#f0c650", STRAW, STRAWD]];
  // a cupcake house (560 x 660): a pleated wrapper for the walls (a round door, two windows), a frosting swirl roof
  // with sprinkles, a cherry on top, a little candle chimney (smoke drawn live from CH_SMOKE)
  const CH_SMOKE = [392, 120];
  function cupHouse(v) {
    const [wc, wd, fc, fd] = HOUSE[v];
    return bake(560, 660, (g) => {
      shadow(g, 280, 650, 240, 12);
      wrapper(g, 280, 380, 420, 340, 270, wc, wd, 7);
      // the door and windows
      g.beginPath(); g.moveTo(240, 650); g.lineTo(240, 560); g.arc(280, 560, 40, Math.PI, 0); g.lineTo(320, 650); g.closePath(); fs(g, CHOC, 6);
      circ(g, 306, 608, 6); fs(g, GOLD, 3);
      for (const x of [170, 390]) { circ(g, x, 470, 34); fs(g, "#ffe9a0", 6); g.beginPath(); g.moveTo(x - 34, 470); g.lineTo(x + 34, 470); g.moveTo(x, 436); g.lineTo(x, 504); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); rr(g, x - 40, 504, 80, 18, 8); fs(g, CREAM, 4); }
      // the frosting roof: a big soft swirl, drips over the wrapper's edge
      g.beginPath(); g.moveTo(54, 392);
      for (const [x, d] of [[100, 40], [160, 20], [220, 52], [290, 26], [350, 46], [420, 22], [480, 40]]) { g.quadraticCurveTo(x - 20, 392 + d, x, 392 + d * 0.4); }
      g.lineTo(506, 392); g.quadraticCurveTo(540, 300, 470, 270); g.lineTo(90, 270); g.quadraticCurveTo(20, 300, 54, 392); g.closePath(); fs(g, fc, 7);
      swirl(g, 280, 300, 400, 210, fc, fd, 7, 3);
      g.save(); g.beginPath(); g.moveTo(60, 380); g.quadraticCurveTo(280, 60, 500, 380); g.closePath(); g.clip(); sprinkles(g, 70, 90, 420, 300, 34, 22, 13 + v * 5); g.restore();
      // the candle chimney and the cherry on top
      rr(g, CH_SMOKE[0] - 16, CH_SMOKE[1] + 10, 32, 96, 8); fs(g, [TEAL, PINK, LILAC][v], 5);
      g.beginPath(); g.moveTo(CH_SMOKE[0] - 16, CH_SMOKE[1] + 40); g.lineTo(CH_SMOKE[0] + 16, CH_SMOKE[1] + 24); g.moveTo(CH_SMOKE[0] - 16, CH_SMOKE[1] + 70); g.lineTo(CH_SMOKE[0] + 16, CH_SMOKE[1] + 54); g.strokeStyle = CREAM; g.lineWidth = 6; g.stroke();
      cherry(g, 268, 92, 34, 5);
    }, 1.5);
  }
  // the village clock tower (600 x 1700, at 1x): a cream-and-pink sponge tower with cream bands, arched windows, a
  // clock stage (dial baked, hands live), an open belfry (the bell swings live), a soft-serve roof with a cherry on top
  const CT = { w: 600, h: 1700, clock: [300, 700, 104], bell: [300, 452] };
  function clockTower() {
    return bake(CT.w, CT.h, (g) => {
      shadow(g, 300, 1690, 250, 12);
      // the body: sponge layers with cream between
      const body = () => { g.beginPath(); g.moveTo(130, 1690); g.lineTo(150, 840); g.lineTo(450, 840); g.lineTo(470, 1690); g.closePath(); };
      body(); g.fillStyle = PINKL; g.fill();
      g.save(); body(); g.clip();
      for (let y = 860, k = 0; y < 1700; y += 150, k++) { g.fillStyle = k % 2 ? "#ffc0d6" : VAN; g.fillRect(0, y, 600, 120); g.fillStyle = CREAM; g.fillRect(0, y + 120, 600, 30); }
      g.fillStyle = "rgba(120,50,60,.1)"; g.fillRect(380, 800, 200, 900);
      g.restore(); body(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      // the door, windows
      g.beginPath(); g.moveTo(240, 1690); g.lineTo(240, 1560); g.arc(300, 1560, 60, Math.PI, 0); g.lineTo(360, 1690); g.closePath(); fs(g, CHOC, 7);
      for (const y of [1050, 1300]) { g.beginPath(); g.moveTo(262, y + 110); g.lineTo(262, y + 40); g.arc(300, y + 40, 38, Math.PI, 0); g.lineTo(338, y + 110); g.closePath(); fs(g, "#ffe9a0", 6); rr(g, 250, y + 108, 100, 18, 8); fs(g, CREAM, 4); }
      // the clock stage: wider, gold corners, a frosting drip edge
      rr(g, 120, 560, 360, 290, 24); fs(g, CREAM, 9);
      g.beginPath(); g.moveTo(120, 600); for (let x = 120; x < 480; x += 45) g.quadraticCurveTo(x + 22, 640 + ((x / 45) % 2) * 26, x + 45, 600); g.lineTo(480, 584); g.lineTo(120, 584); g.closePath(); fs(g, PINK, 6);
      for (const x of [140, 460]) { circ(g, x, 830, 18); fs(g, GOLD, 5); }
      circ(g, CT.clock[0], CT.clock[1], CT.clock[2] + 22); fs(g, GOLD, 8);
      // the belfry: four wafer posts, an open arch, a candy-cane rail
      rr(g, 160, 360, 280, 210, 14); fs(g, "#ffe3b5", 8);
      g.beginPath(); g.moveTo(205, 570); g.lineTo(205, 440); g.arc(300, 440, 95, Math.PI, 0); g.lineTo(395, 570); g.closePath(); fs(g, "#8a5a6a", 6);
      for (const x of [175, 425]) { rr(g, x - 14, 360, 28, 210, 10); fs(g, WAFER, 5); }
      rr(g, 160, 540, 280, 22, 10); fs(g, RED, 5);
      // the roof: a big soft-serve swirl in strawberry, a cherry and a flagpole on top
      swirl(g, 300, 380, 380, 300, STRAW, STRAWD, 8, 3);
      g.save(); g.beginPath(); g.moveTo(110, 380); g.quadraticCurveTo(300, 20, 490, 380); g.closePath(); g.clip(); sprinkles(g, 120, 90, 360, 290, 30, 24, 3); g.restore();
      cherry(g, 300, 110, 42, 6);
      rr(g, 334, 4, 10, 56, 4); fs(g, GOLD, 3);
      // a sign under the clock
      rr(g, 170, 900, 260, 70, 18); fs(g, CREAM, 6); words(g, "Cupcake Village", 300, 936, 230, 34, O);
    }, 1);
  }
  function caneLamp() {   // a chunky candy-cane lamp post, a brass candle lantern with a gumdrop on its cap hanging from the hook
    return bake(160, 560, (g) => {
      shadow(g, 112, 554, 40, 5);
      caneArt(g, 124, 30, 556, 38, 42, 5, true);
      const lx = 48, ly = 122;   // the lantern's middle-top (the hook's end is at x 48)
      g.beginPath(); g.moveTo(lx, 90); g.lineTo(lx, ly - 14); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      g.save(); g.translate(lx, ly - 18); g.scale(1.15, 1.15); g.translate(-lx, -(ly - 18));
      circ(g, lx, ly - 18, 7); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      // the glass: warm candlelight, a darker right pane, four brass ribs, a candle and its flame
      rr(g, lx - 28, ly + 12, 56, 70, 10); g.fillStyle = "#ffeaa8"; g.fill();
      g.save(); rr(g, lx - 28, ly + 12, 56, 70, 10); g.clip(); g.fillStyle = "#f6cf7a"; g.fillRect(lx + 10, ly + 10, 30, 80);
      rr(g, lx - 6, ly + 52, 12, 30, 3); g.fillStyle = CREAM; g.fill();
      g.beginPath(); g.moveTo(lx, ly + 24); g.quadraticCurveTo(lx - 10, ly + 40, lx, ly + 50); g.quadraticCurveTo(lx + 10, ly + 40, lx, ly + 24); g.closePath(); g.fillStyle = ORANGE; g.fill();
      g.beginPath(); g.moveTo(lx, ly + 34); g.quadraticCurveTo(lx - 5, ly + 43, lx, ly + 48); g.quadraticCurveTo(lx + 5, ly + 43, lx, ly + 34); g.closePath(); g.fillStyle = LEMON; g.fill();
      g.restore();
      rr(g, lx - 28, ly + 12, 56, 70, 10); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      for (const dx of [-12, 12]) { rr(g, lx + dx - 3.5, ly + 12, 7, 70, 3); fs(g, GOLD, 3); }
      // the cap and the tray in brass, a gumdrop finial, a drop under it
      g.beginPath(); g.moveTo(lx - 34, ly + 16); g.lineTo(lx - 20, ly - 4); g.lineTo(lx + 20, ly - 4); g.lineTo(lx + 34, ly + 16); g.closePath(); fs(g, GOLD, 5);
      g.beginPath(); g.moveTo(lx - 24, ly + 8); g.lineTo(lx - 16, ly - 1); g.strokeStyle = "#ffe9a0"; g.lineWidth = 4; g.stroke();
      gumdrop(g, lx, ly - 2, 30, 24, PINK, PINKD, 4);
      rr(g, lx - 34, ly + 80, 68, 14, 6); fs(g, GOLD, 5);
      g.beginPath(); g.moveTo(lx - 9, ly + 94); g.quadraticCurveTo(lx, ly + 116, lx + 9, ly + 94); g.closePath(); fs(g, "#e0a83a", 4);
      g.restore();
    });
  }
  // candy bunting over the road: little scalloped pennants on a liquorice rope between candy-cane posts (3 frames)
  function bunting(f) {
    return bake(1200, 560, (g) => {
      // (prop audit) chunky candy-stick poles, a fat liquorice rope
      for (const s of [-1, 1]) { const x = s < 0 ? 56 : 1158; ell(g, x, 552, 30, 6); g.fillStyle = "rgba(90,60,40,.14)"; g.fill(); caneArt(g, x, 34, 556, 18, 26, 4, false); }
      const sag = [70, 78, 74][f];
      const yAt = (x) => 56 + Math.sin((x - 30) / 1140 * Math.PI) * sag;
      g.beginPath(); for (let x = 30; x <= 1170; x += 20) g.lineTo(x, yAt(x)); g.strokeStyle = O; g.lineWidth = 15; g.stroke(); g.strokeStyle = "#e0405a"; g.lineWidth = 8; g.stroke();
      const cols = [PINK, LEMON, SKY, LILAC, ORANGE];
      for (let i = 0; i < 16; i++) {
        const x = 70 + i * 68, y = yAt(x), sw = [0, 8, -7][(f + i) % 3];
        g.beginPath(); g.moveTo(x - 25, y); g.lineTo(x + 25, yAt(x + 25)); g.quadraticCurveTo(x + 22 + sw, y + 46, x + sw, y + 62); g.quadraticCurveTo(x - 22 + sw, y + 46, x - 25, y); g.closePath(); fs(g, cols[i % 5], 4.5);
        circ(g, x + sw * 0.5, y + 26, 6); g.fillStyle = CREAM; g.fill();
      }
    }, 1);
  }
  function signBoard(a, b, w, h, deco) {
    return padBake(null, 0, 40, w, h, (g) => {
      shadow(g, w / 2, h - 6, w * 0.42, 6);
      for (const x of [w * 0.22, w * 0.78]) { rr(g, x - 9, h * 0.4, 18, h * 0.6 - 4, 8); fs(g, WAFER, 5); }
      rr(g, 12, 18, w - 24, h * 0.52, 22); fs(g, CREAM, 7);
      g.save(); rr(g, 12, 18, w - 24, h * 0.52, 22); g.clip();
      g.beginPath(); g.moveTo(12, 18); for (let x = 12; x < w; x += 36) g.quadraticCurveTo(x + 18, 52, x + 36, 30); g.lineTo(w, 0); g.lineTo(0, 0); g.closePath(); g.fillStyle = PINK; g.fill();
      g.restore();
      rr(g, 12, 18, w - 24, h * 0.52, 22); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      words(g, a, w / 2, 18 + h * 0.24, w - 70, h * 0.14, O);
      if (b) words(g, b, w / 2, 18 + h * 0.4, w - 80, h * 0.1, CHOC);
      if (deco) deco(g);
    });
  }

  // ---------- the gumdrop hills ----------
  const GUMS = [[RED, "#cf3e3a"], [LEMON, "#f0c040"], [LILAC, LILACD], [SKY, "#62b4e0"], [ORANGE, "#e88a30"]];
  function gums(v) {   // a little cluster of gumdrops
    return bake(320, 220, (g) => {
      shadow(g, 160, 212, 140, 9);
      const L = [[[100, 210, 140, 150, 0], [220, 212, 120, 120, 1], [160, 214, 90, 80, 4]], [[110, 212, 150, 170, 2], [230, 212, 110, 110, 3]], [[160, 212, 170, 180, 3], [70, 214, 90, 86, 1], [258, 214, 84, 80, 0]]][v];
      for (const [x, b, w, h, c] of L) gumdrop(g, x, b, w, h, GUMS[c][0], GUMS[c][1], 6);
    });
  }
  const LOLLY = [[PINK, CREAM], [SKY, CREAM], [ORANGE, LEMON]];
  function lolly(v) {   // a lollipop tree: a tall stick, a big swirl, a ribbon bow
    const [c1, c2] = LOLLY[v], h = [620, 560, 600][v];
    return bake(320, h, (g) => {
      shadow(g, 160, h - 8, 80, 9);
      rr(g, 148, 230, 24, h - 238, 10); fs(g, CREAM, 6);
      lollyDisc(g, 160, 140, 128, c1, c2, 8);
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(160, 290); g.quadraticCurveTo(160 + s * 40, 260, 160 + s * 56, 296); g.quadraticCurveTo(160 + s * 40, 320, 160, 290); g.closePath(); fs(g, [RED, LILAC, PINK][v], 4.5); }
      circ(g, 160, 292, 9); fs(g, [RED, LILAC, PINK][v], 4);
    });
  }
  function cane() { return bake(160, 520, (g) => { shadow(g, 108, 514, 46, 6); caneArt(g, 110, 32, 516, 38, 44, 5, true); }); }
  const CONES = [[STRAW, STRAWD], [VAN, "#f2dca0"], [CHOCL, CHOC]];
  function cone(v) {   // an ice-cream cone tree: a waffle cone trunk, two scoops, a cherry on the top one
    const h = [640, 600, 660][v];
    return bake(340, h, (g) => {
      shadow(g, 170, h - 8, 90, 10);
      g.beginPath(); g.moveTo(100, 290); g.lineTo(240, 290); g.lineTo(170, h - 10); g.closePath(); fs(g, WAFER, 7);
      g.save(); g.beginPath(); g.moveTo(100, 290); g.lineTo(240, 290); g.lineTo(170, h - 10); g.closePath(); g.clip();
      g.strokeStyle = WAFERD; g.lineWidth = 5; for (let k = -6; k < 10; k++) { g.beginPath(); g.moveTo(80 + k * 34, 290); g.lineTo(80 + k * 34 + 220, 290 + 330); g.stroke(); g.beginPath(); g.moveTo(260 - k * 34, 290); g.lineTo(260 - k * 34 - 220, 290 + 330); g.stroke(); }
      g.restore();
      const [c, d] = CONES[v], c2 = CONES[(v + 1) % 3];
      for (const [y, r, cc] of [[270, 92, [c, d]], [160, 80, c2]]) {
        g.beginPath(); g.arc(170, y, r, Math.PI * 0.95, Math.PI * 2.05); for (let k = 0; k <= 6; k++) { const x = 170 + r - k * r / 3; g.quadraticCurveTo(x - r / 6, y + 26 + (k % 2) * 16, x - r / 3, y + 6); } g.closePath(); fs(g, cc[0], 7);
        ell(g, 170 - r * 0.4, y - r * 0.4, r * 0.2, r * 0.12, -0.6); g.fillStyle = "rgba(255,255,255,.55)"; g.fill();
      }
      g.save(); circ(g, 170, 160, 78); g.clip(); sprinkles(g, 100, 80, 140, 110, 10, 18, 31 + v); g.restore();
      cherry(g, 172, 76, 26, 4);
    });
  }
  // (prop audit) a marshmallow fence: soft cream marshmallow posts with closed, toasted domed tops and sugar dots, pink
  // candy-twist ropes between them
  const TOAST = "#f2c68c", TOASTD = "#dca468";
  function mallowPost(g, x, top, bot, w, lw) {
    const body = () => { g.beginPath(); g.moveTo(x - w / 2, bot); g.lineTo(x - w / 2, top + w * 0.3); g.quadraticCurveTo(x - w / 2, top, x, top); g.quadraticCurveTo(x + w / 2, top, x + w / 2, top + w * 0.3); g.lineTo(x + w / 2, bot); g.closePath(); };
    body(); g.fillStyle = CREAM; g.fill();
    g.save(); body(); g.clip();
    g.fillStyle = "#f1e2d2"; g.fillRect(x + w * 0.2, top, w, bot - top);
    ell(g, x, top + w * 0.08, w * 0.62, w * 0.3); g.fillStyle = TOAST; g.fill();
    ell(g, x + w * 0.3, top + w * 0.16, w * 0.3, w * 0.2); g.fillStyle = TOASTD; g.fill();
    for (const [dx, dy] of [[-0.22, 0.75], [0.05, 1.3], [-0.18, 1.85], [0.1, 2.3]]) { circ(g, x + dx * w, top + dy * w, w * 0.06); g.fillStyle = "#ead6c0"; g.fill(); }
    g.restore(); body(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  function twistRope(g, x0, y0, cx, cy, x1, y1, t) {
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.strokeStyle = O; g.lineWidth = t + 6; g.stroke(); g.strokeStyle = PINK; g.lineWidth = t; g.stroke();
    g.save(); g.setLineDash([t * 0.5, t * 0.7]); g.lineCap = "butt"; g.strokeStyle = CREAM; g.lineWidth = t * 0.45; g.stroke(); g.restore();
  }
  function mfence() {
    return bake(320, 160, (g) => {
      shadow(g, 160, 154, 150, 5);
      for (const y of [70, 112]) twistRope(g, 14, y, 160, y + 14, 306, y, 11);
      for (const x of [34, 160, 286]) mallowPost(g, x, 34, 154, 54, 5);
    });
  }
  // the lollipop windmill: a gingerbread tower (420 x 1100, at 1x) with icing trims; its sails (four lollipops on a hub)
  // turn live in front of it (LW.hub)
  const LW = { w: 420, h: 1100, hub: [210, 250], sail: 380 };
  function lwTower() {
    return bake(LW.w, LW.h, (g) => {
      shadow(g, 210, 1092, 180, 10);
      const body = () => { g.beginPath(); g.moveTo(60, 1090); g.lineTo(120, 260); g.lineTo(300, 260); g.lineTo(360, 1090); g.closePath(); };
      body(); g.fillStyle = "#c98a52"; g.fill();
      g.save(); body(); g.clip(); g.fillStyle = "#b07440"; g.fillRect(260, 200, 200, 900); g.restore();
      body(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      // icing trims: squiggles across, dots
      for (const y of [420, 640, 860]) { g.beginPath(); const x0 = lerp(120, 60, (y - 260) / 830), x1 = lerp(300, 360, (y - 260) / 830); g.moveTo(x0 + 4, y); for (let x = x0; x < x1; x += 24) g.quadraticCurveTo(x + 12, y + 18, x + 24, y); g.strokeStyle = CREAM; g.lineWidth = 9; g.stroke(); }
      for (const [x, y] of [[170, 520], [250, 520], [160, 750], [260, 750]]) { circ(g, x, y, 9); g.fillStyle = PINK; g.fill(); }
      g.beginPath(); g.moveTo(170, 1090); g.lineTo(170, 990); g.arc(210, 990, 40, Math.PI, 0); g.lineTo(250, 1090); g.closePath(); fs(g, PINK, 6);
      g.beginPath(); g.moveTo(186, 470); g.lineTo(186, 420); g.arc(210, 420, 24, Math.PI, 0); g.lineTo(234, 470); g.closePath(); fs(g, "#ffe9a0", 5);
      // the cap: a frosting dome with a gumdrop on top
      g.beginPath(); g.moveTo(90, 280); g.quadraticCurveTo(210, 110, 330, 280); g.closePath(); fs(g, CREAM, 8);
      g.beginPath(); g.moveTo(90, 280); for (let x = 90; x < 330; x += 40) g.quadraticCurveTo(x + 20, 320 + ((x / 40) % 2) * 20, x + 40, 280); g.closePath(); fs(g, CREAM, 6);
      gumdrop(g, 210, 176, 70, 60, RED, "#cf3e3a", 5);
      circ(g, LW.hub[0], LW.hub[1], 30); fs(g, GOLD, 6);
    }, 1);
  }
  function lwSails() {   // four lollipops on long candy sticks (980 x 980, at 1x), turned live round the hub
    const S = 980, c = S / 2, R = LW.sail;
    return bake(S, S, (g) => {
      const cols = [[PINK, CREAM], [SKY, CREAM], [LEMON, ORANGE], [LILAC, CREAM]];
      for (let k = 0; k < 4; k++) {
        g.save(); g.translate(c, c); g.rotate(k * Math.PI / 2);
        rr(g, -12, -R + 40, 24, R - 40, 10); fs(g, CREAM, 6);
        lollyDisc(g, 0, -R + 30, 120, cols[k][0], cols[k][1], 8);
        g.restore();
      }
      circ(g, c, c, 40); fs(g, GOLD, 7); circ(g, c - 10, c - 10, 9); g.fillStyle = "#fff6c4"; g.fill();
    }, 1);
  }

  // ---------- the chocolate river and the waterfall ----------
  function mallow(c) {   // a marshmallow bobbing in the chocolate (pink, cream or lilac)
    // (prop audit, second pass: plain domes with a grey shadow) a little stack of two: a tall marshmallow cylinder with a
    // flat lit top, a shaded right side, a sugar dusting and a toasted golden foot where it sits in the chocolate, and a
    // smaller one in the next colour leaning on top with a toasted top; a warm chocolate-brown shadow
    const PAL = [["#ffc6dc", "#ffe2ed", "#f4a8c5"], ["#fbefe2", CREAM, "#ecd9c4"], ["#e0d0ff", "#f1e9ff", "#c4adf0"]];
    const cyl = (g, x, yt, w, h, ry, [col, lt, dk], foot, topToast) => {
      const cxm = x + w / 2, yb = yt + h;
      const body = () => { g.beginPath(); g.moveTo(x, yt); g.quadraticCurveTo(x - w * 0.05, (yt + yb) / 2, x, yb); g.ellipse(cxm, yb, w / 2, ry, 0, Math.PI, 0, true); g.quadraticCurveTo(x + w * 1.05, (yt + yb) / 2, x + w, yt); g.ellipse(cxm, yt, w / 2, ry, 0, 0, Math.PI, true); g.closePath(); };
      body(); g.fillStyle = col; g.fill();
      g.save(); body(); g.clip();
      g.beginPath(); g.rect(x + w * 0.72, yt - ry, w * 0.3, h + ry * 2.2); g.fillStyle = dk; g.fill();
      if (foot) { g.beginPath(); g.ellipse(cxm, yb - 13, w / 2 + 2, ry, 0, Math.PI, 0, true); g.lineTo(x + w + 4, yb + ry + 4); g.lineTo(x - 4, yb + ry + 4); g.closePath(); g.fillStyle = TOAST; g.fill();
        g.beginPath(); g.ellipse(cxm, yb - 3, w / 2 + 2, ry, 0, Math.PI, 0, true); g.lineTo(x + w + 4, yb + ry + 4); g.lineTo(x - 4, yb + ry + 4); g.closePath(); g.fillStyle = TOASTD; g.fill(); }
      for (const [u, v] of [[0.2, 0.3], [0.42, 0.55], [0.3, 0.75], [0.6, 0.35], [0.82, 0.6], [0.55, 0.8]]) { if (foot && v > 0.7) continue; circ(g, x + w * u, yt + h * v, w * 0.035); g.fillStyle = u > 0.7 ? col : lt; g.fill(); }
      g.restore();
      body(); g.lineJoin = "round"; g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      // the soft top: a lighter face with no rim line of its own (a rim line made it read as a tin), toasted on the
      // top one: golden with a paler crown, browner at the front edge
      g.save(); body(); g.clip();
      ell(g, cxm, yt, w / 2 - 3, ry - 2); g.fillStyle = topToast ? TOASTD : lt; g.fill();
      if (topToast) { ell(g, cxm - w * 0.04, yt - ry * 0.3, w * 0.42, ry * 0.72); g.fillStyle = TOAST; g.fill(); ell(g, cxm - w * 0.2, yt - ry * 0.4, w * 0.14, ry * 0.28); g.fillStyle = "#f8dcae"; g.fill(); }
      else { for (const [u, v] of [[-0.25, -0.2], [0.05, 0.25], [0.28, -0.25], [-0.05, -0.45]]) { circ(g, cxm + w * u, yt + ry * v * 2 * 0.8, w * 0.03); g.fillStyle = c === 1 ? "#f3e2cc" : CREAM; g.fill(); } }
      g.restore();
    };
    return bake(200, 150, (g) => {
      ell(g, 98, 138, 90, 11); g.fillStyle = "rgba(120,62,30,.38)"; g.fill();
      cyl(g, 26, 76, 116, 50, 17, PAL[c], true, false);
      g.save(); g.translate(122, 74); g.rotate(-0.2); cyl(g, -38, -40, 76, 32, 11, PAL[(c + 1) % 3], false, true); g.restore();
    });
  }
  function cocoa() {   // a giant mug of hot cocoa with marshmallows on top (the steam drawn live)
    return bake(440, 400, (g) => {   // (440 wide: the handle used to poke past the edge)
      shadow(g, 200, 392, 180, 10);
      g.beginPath(); g.arc(352, 240, 64, -Math.PI / 2, Math.PI / 2); g.strokeStyle = O; g.lineWidth = 34; g.stroke(); g.strokeStyle = TEAL; g.lineWidth = 20; g.stroke();
      g.beginPath(); g.moveTo(50, 110); g.lineTo(350, 110); g.lineTo(334, 370); g.quadraticCurveTo(200, 400, 66, 370); g.closePath(); fs(g, TEAL, 8);
      g.save(); g.beginPath(); g.moveTo(50, 110); g.lineTo(350, 110); g.lineTo(334, 370); g.quadraticCurveTo(200, 400, 66, 370); g.closePath(); g.clip();
      g.fillStyle = "#56b2cc"; g.fillRect(270, 100, 100, 300);
      for (const [x, y] of [[110, 200], [190, 260], [250, 190], [140, 320], [290, 300]]) { circ(g, x, y, 14); g.fillStyle = CREAM; g.fill(); }
      g.restore();
      ell(g, 200, 112, 152, 30); fs(g, CHOC, 7);
      for (const [x, y, c] of [[150, 100, PINKL], [210, 92, CREAM], [258, 108, "#e6d6ff"], [190, 116, CREAM]]) { rr(g, x - 26, y - 20, 52, 40, 12); fs(g, c, 4.5); }
    });
  }
  // THE CHOCOLATE WATERFALL (1500 x 1300, at 1x): wafer-cookie cliffs, the chocolate pouring from a notch at the top
  // into a frothy pool; live: light streaks running down the fall, cream splash puffs at its foot, a marshmallow
  // tumbling over now and then (FALLS.x0..x1 is the falling sheet, FALLS.top / FALLS.foot its ends)
  const FALLS = { w: 1500, h: 1300, x0: 600, x1: 900, top: 250, foot: 1150 };
  function waferBlock(g, x, y, w, h, lw) {   // a wafer slab: wafer layers with cream between (all running across), a row of waffle dimples on each layer
    rr(g, x, y, w, h, 18); g.fillStyle = WAFER; g.fill();
    g.save(); rr(g, x, y, w, h, 18); g.clip();
    const step = 110;
    for (let yy = y, k = 0; yy < y + h; yy += step, k++) {
      const lh = Math.min(step - 24, y + h - yy);   // the wafer layer, then its cream
      if (k % 2) { g.fillStyle = "#f9d79f"; g.fillRect(x, yy, w, lh); }
      for (let xx = x + 22 + (k % 2) * 20; xx < x + w - 20; xx += 40) { rr(g, xx, yy + lh * 0.3, 22, lh * 0.4, 6); g.fillStyle = WAFERD; g.fill(); }
      g.fillStyle = CREAM; g.fillRect(x, yy + step - 24, w, 18); g.fillStyle = "#e9c98f"; g.fillRect(x, yy + step - 6, w, 6);
    }
    g.fillStyle = "rgba(120,70,30,.13)"; g.fillRect(x + w * 0.74, y, w, h);
    g.restore();
    rr(g, x, y, w, h, 18); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  function falls() {
    return bake(FALLS.w, FALLS.h, (g) => {
      // the cliffs: stacked wafer blocks either side of the notch, a frosting snow-cap with drips, sprinkles
      for (const [x, y, w, h] of [[40, 380, 600, 920], [140, 180, 480, 260], [880, 300, 580, 1000], [900, 140, 420, 220], [260, 520, 360, 780], [880, 560, 300, 740]]) waferBlock(g, x, y, w, h, 9);
      for (const [x0, x1, y] of [[130, 630, 186], [890, 1330, 146]]) {
        g.beginPath(); g.moveTo(x0, y + 20); g.quadraticCurveTo((x0 + x1) / 2, y - 60, x1, y + 20);
        for (let x = x1; x > x0; x -= 50) g.quadraticCurveTo(x - 25, y + 40 + ((x / 50) % 3) * 22, x - 50, y + 20);
        g.closePath(); fs(g, CREAM, 8);
        g.save(); g.beginPath(); g.moveTo(x0, y + 20); g.quadraticCurveTo((x0 + x1) / 2, y - 60, x1, y + 20); g.closePath(); g.clip(); sprinkles(g, x0, y - 60, x1 - x0, 80, 16, 22, x0); g.restore();
      }
      // the fall itself: a wide chocolate sheet from the notch, flaring at the foot
      g.beginPath(); g.moveTo(FALLS.x0, FALLS.top); g.quadraticCurveTo(FALLS.x0 - 30, 700, FALLS.x0 - 70, FALLS.foot); g.lineTo(FALLS.x1 + 70, FALLS.foot); g.quadraticCurveTo(FALLS.x1 + 30, 700, FALLS.x1, FALLS.top); g.closePath(); fs(g, CHOC, 9);
      g.save(); g.beginPath(); g.moveTo(FALLS.x0, FALLS.top); g.quadraticCurveTo(FALLS.x0 - 30, 700, FALLS.x0 - 70, FALLS.foot); g.lineTo(FALLS.x1 + 70, FALLS.foot); g.quadraticCurveTo(FALLS.x1 + 30, 700, FALLS.x1, FALLS.top); g.closePath(); g.clip();
      for (let k = 0; k < 6; k++) {   // ribbons of lighter chocolate running down the fall, a glossy streak
        const x = FALLS.x0 + 20 + k * 52; g.beginPath(); g.moveTo(x, FALLS.top); g.quadraticCurveTo(x - 20 - k * 4, 700, x - 40 + k * 10, FALLS.foot);
        g.strokeStyle = k % 2 ? "#a86a46" : CHOCL; g.lineWidth = k % 2 ? 14 : 22; g.stroke();
      }
      g.beginPath(); g.moveTo(FALLS.x0 + 50, FALLS.top); g.quadraticCurveTo(FALLS.x0 + 20, 700, FALLS.x0 + 10, FALLS.foot); g.strokeStyle = "rgba(255,240,225,.55)"; g.lineWidth = 12; g.stroke();
      g.restore();
      g.beginPath(); g.moveTo(FALLS.x0 - 10, FALLS.top); g.quadraticCurveTo(750, FALLS.top - 50, FALLS.x1 + 10, FALLS.top); g.lineTo(FALLS.x1 + 10, FALLS.top + 30); g.quadraticCurveTo(750, FALLS.top + 10, FALLS.x0 - 10, FALLS.top + 30); g.closePath(); fs(g, CHOCL, 7);
      // the pool and its creamy froth
      ell(g, 750, 1210, 520, 80); fs(g, CHOC, 9);
      ell(g, 750, 1196, 430, 46); g.fillStyle = CHOCL; g.fill();
      for (let k = 0; k < 9; k++) { circ(g, 470 + k * 70, 1160 + (k % 2) * 16, 34 + (k % 3) * 8); fs(g, CREAM, 5); }
      // a sign on the cliff
      rr(g, 1000, 980, 300, 90, 20); fs(g, CREAM, 6); words(g, "Chocolate Falls", 1150, 1025, 270, 40, CHOC);
    }, 1);
  }
  // a wafer stack (the Cake Canyon, between the big cakes): three or four wafer slabs piled up a little askew, narrower
  // to the top, frosting dripping off the top one and a topping; free-standing, so the sky shows round it (Jaime,
  // 2026-12-25: the old wall of wafer panels read as "overly vertically striped")
  function waferWall(v) {
    return bake(600, 760, (g) => {
      shadow(g, 300, 748, 250, 10);
      const sl = v ? [[60, 610, 480, 140], [110, 470, 400, 140], [90, 330, 360, 140]] : [[50, 620, 500, 130], [96, 490, 420, 130], [140, 360, 330, 130], [118, 230, 300, 130]];
      for (const [x, y, w, h] of sl) waferBlock(g, x, y, w, h, 8);
      const [tx, ty, tw] = sl[sl.length - 1];
      g.beginPath(); g.moveTo(tx - 8, ty + 14); g.quadraticCurveTo(tx + tw / 2, ty - 40, tx + tw + 8, ty + 14);
      for (let x = tx + tw, k = 0; x > tx; x -= tw / 6, k++) g.quadraticCurveTo(x - tw / 12, ty + 30 + [40, 14, 56, 22, 46, 18][k % 6], x - tw / 6, ty + 18);
      g.closePath(); fs(g, v ? PINKL : CREAM, 7);
      g.save(); g.beginPath(); g.moveTo(tx, ty + 14); g.quadraticCurveTo(tx + tw / 2, ty - 40, tx + tw, ty + 14); g.closePath(); g.clip(); sprinkles(g, tx, ty - 40, tw, 56, 9, 20, 50 + v); g.restore();
      cherry(g, tx + tw * 0.5, ty - 26, 30, 5);
    }, 1.5);
  }
  // ---------- the Cake Stacks cakes (js/tieins.js borrows them from Cake Stacks' win show) ----------
  // Its five win cakes, each with its own topper: 0 Strawberry, 1 Black Forest (the big cherry on top), 2 Blueberry,
  // 3 Lemon, 4 Honey Cake. Here they have no cake stands (Jaime, 2026-12-25: they should feel like they're "growing out of
  // the landscape"): each sits right on the ground in a soft skirt of its own frosting, sprinkles on it, and gumdrops and
  // cherries round its foot. The summit's showpiece is the Black Forest; the Cake Canyon is lined with all five.
  // Baked here (740 x 930, at 1x) only while Dessert Mountain is raced. If its drawings come later than this world's bake
  // (the very first start), the canvases are filled in when they arrive; if they never come (offline before they were
  // kept), the canyon has its wafer stacks and the summit keeps its giant cherry.
  // The cake picture (its own units x 4..36, y -5.5..36.5, its foot at y = 35) sits CK.x px in, at the top of the canvas.
  const DC = { w: 740, h: 930 }, CK = { x: 50, w: 640, h: 840, u0: 4, v0: -5.5, uw: 32, vh: 42 };
  DC.at = (x, y) => [CK.x + (x - CK.u0) / CK.uw * CK.w, (y - CK.v0) / CK.vh * CK.h];   // a point in the cake's own units, in the canvas
  const SKIRT = [["#ffd6e0", "#f4b3c6"], ["#fffaf3", "#efdfcf"], ["#a8d8fa", "#86bfee"], ["#ffe48f", "#f3cf62"], ["#ffd48a", "#efb55e"]];
  // the frosting skirt round a cake's foot (drawn over the bottom of the cake, so it grows out of the ground)
  function skirt(g, v) {
    const [col, dk] = SKIRT[v], foot = DC.at(20, 35)[1], L = DC.at(6.6, 35)[0], R = DC.at(33.4, 35)[0], cx = DC.w / 2;
    shadow(g, cx, DC.h - 12, 330, 10);
    const mound = () => {
      g.beginPath(); g.moveTo(34, DC.h - 16);
      g.bezierCurveTo(40, foot + 40, L - 40, foot - 22, L + 20, foot - 18);
      for (let k = 0, n = 9; k < n; k++) { const x0 = L + 20 + (R - L - 40) * k / n, x1 = L + 20 + (R - L - 40) * (k + 1) / n; g.quadraticCurveTo((x0 + x1) / 2, foot - 44 - (k % 2) * 10, x1, foot - 18); }
      g.bezierCurveTo(R + 40, foot - 22, DC.w - 40, foot + 40, DC.w - 34, DC.h - 16);
      g.quadraticCurveTo(cx, DC.h - 2, 34, DC.h - 16); g.closePath();
    };
    mound(); fs(g, col, 8);
    g.save(); mound(); g.clip();
    g.beginPath(); g.moveTo(60, DC.h - 40); g.quadraticCurveTo(cx, DC.h - 10, DC.w - 60, DC.h - 40); g.strokeStyle = dk; g.lineWidth = 10; g.stroke();   // a soft fold near the ground
    for (const [x, y] of [[0.3, 0.45], [0.62, 0.5]]) { g.beginPath(); g.moveTo(L + (R - L) * x - 50, foot + 30 * y + 20); g.quadraticCurveTo(L + (R - L) * x, foot + 30 * y, L + (R - L) * x + 60, foot + 30 * y + 26); g.strokeStyle = dk; g.lineWidth = 7; g.stroke(); }
    sprinkles(g, 50, foot - 50, DC.w - 100, DC.h - foot + 30, 30, 22, 31 + v * 7);
    g.restore();
    // candies round its foot, inside the canvas (nothing pokes past the edge)
    gumdrop(g, 96, DC.h - 14, 84, 70, [PINK, SKY, LEMON, LILAC, ORANGE][v], [PINKD, "#62b4e0", "#f0c040", LILACD, "#e8862a"][v], 5);
    gumdrop(g, DC.w - 110, DC.h - 12, 96, 80, [LILAC, LEMON, PINK, SKY, PINK][v], [LILACD, "#f0c040", PINKD, "#62b4e0", PINKD][v], 5);
    gumdrop(g, 178, DC.h - 8, 58, 48, [LEMON, PINK, LILAC, PINK, SKY][v], ["#f0c040", PINKD, LILACD, PINKD, "#62b4e0"][v], 4);
    cherry(g, DC.w - 200, DC.h - 34, 26, 4);
    cherry(g, 250, DC.h - 30, 22, 4);
  }
  let cakeOK = false, cakeWait = null;
  function fillMips(m, img, v) {
    const c = m[0], g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height); g.drawImage(img, CK.x, 0, CK.w, CK.h);
    g.save(); g.lineJoin = "round"; g.lineCap = "round"; skirt(g, v); g.restore();
    for (let k = 1; k < m.length; k++) { const n = m[k], q = n.getContext("2d"); q.imageSmoothingQuality = "high"; q.clearRect(0, 0, n.width, n.height); q.drawImage(m[k - 1], 0, 0, n.width, n.height); }
  }
  function bakeCakes(SP) {
    const C = window.TIEINS && TIEINS.CAKES, imgs = C && C.imgs;
    cakeOK = !!imgs; cakeWait = null;
    for (let v = 0; v < 5; v++) { const m = A.mips(A.bake(DC.w, DC.h, () => {}, 1)); if (imgs) fillMips(m, imgs[v], v); SP["dcake" + v] = m; }
    if (imgs || !C) return;
    const mine = [0, 1, 2, 3, 4].map((v) => SP["dcake" + v]);
    cakeWait = (list) => {   // they came after the bake: fill in this world's canvases (unless it's been let go since)
      cakeWait = null;
      if (!SPR || SPR.dcake0 !== mine[0]) return;
      mine.forEach((m, v) => fillMips(m, list[v], v));
      if (window.SCENE && SCENE.vividAll && !/[?&]soft\b/.test(location.search)) { const o = {}; mine.forEach((m, v) => { o["c" + v] = m; }); SCENE.vividAll(o); }
      cakeOK = true;
    };
    C.ready = (list) => { if (cakeWait) cakeWait(list); };
  }

  // ---------- the biscuit bridge ----------
  // a bridge tower (760 x 1250, at 1x, for 4940 world): two giant rolled wafers with biscuit cross beams, a gumdrop on
  // each; the liquorice cables rest on gold saddles at x 104 and 656, y 296 (6200 up)
  // (prop audit: the thin twisted sticks read as a ladder) two chunky wafer pillars (wafer-grid dimples, cream filling
  // between the wafer layers, a flat shade down the right), a big cream sign board on a biscuit beam, a docked biscuit
  // beam lower down, gold saddles for the cables and a gumdrop with a cherry on top of each pillar. The pillars' inner
  // edges stay where the old ones were (the road's opening is the same)
  function waferPillar(g, x0, x1, y0, y1) {
    const w = x1 - x0, shape = () => rr(g, x0, y0, w, y1 - y0, 20);
    shape(); g.fillStyle = WAFER; g.fill();
    g.save(); shape(); g.clip();
    for (let y = y0 + 40, k = 0; y < y1; y += 46, k++) for (let x = x0 + 14 + (k % 2) * 17; x < x1 - 14; x += 34) { rr(g, x, y, 20, 26, 6); g.fillStyle = WAFERD; g.fill(); }
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(x1, y0 + 60); for (let k = 4; k > 0; k--) { const xa = x0 + w * k / 4, xb = x0 + w * (k - 1) / 4; g.quadraticCurveTo((xa + xb) / 2, y0 + 60 + (k % 2 ? 56 : 30), xb, y0 + 60); } g.closePath(); g.fillStyle = CREAM; g.fill();
    g.fillStyle = "rgba(120,70,30,.15)"; g.fillRect(x0 + w * 0.7, y0, w, y1 - y0);
    g.restore(); shape(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
  }
  function dtower() {
    return bake(760, 1250, (g) => {
      // the sign board on its beam
      rr(g, 120, 520, 520, 64, 18); fs(g, BISC, 7);
      for (let x = 166; x < 610; x += 52) { circ(g, x, 556, 7); g.fillStyle = BISCD; g.fill(); }
      rr(g, 160, 334, 440, 180, 30); g.fillStyle = CREAM; g.fill();
      g.save(); rr(g, 160, 334, 440, 180, 30); g.clip();
      g.beginPath(); g.moveTo(150, 334); for (let x = 160; x < 600; x += 44) g.quadraticCurveTo(x + 22, 392 + ((x / 44) % 2) * 14, x + 44, 368); g.lineTo(610, 324); g.closePath(); g.fillStyle = PINK; g.fill();
      g.restore();
      rr(g, 160, 334, 440, 180, 30); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      words(g, "Biscuit Bridge", 380, 446, 390, 68, CHOC);
      for (const x of [214, 546]) { rr(g, x - 12, 504, 24, 22, 6); fs(g, WAFERD, 5); }
      // the pillars (centred a little out from the cable saddles at 104 and 656)
      for (const [x, a, b] of [[104, 16, 146], [656, 614, 744]]) {
        const m = (a + b) / 2;
        waferPillar(g, a, b, 300, 1250);
        g.beginPath(); g.moveTo(a, 330); g.lineTo(b, 330); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
        rr(g, a - 8, 278, b - a + 16, 38, 14); fs(g, GOLD, 6);
        g.fillStyle = "#ffe9a0"; g.fillRect(a + 6, 286, (b - a) * 0.5, 8);
        gumdrop(g, m, 282, 120, 104, x < 300 ? RED : LILAC, x < 300 ? "#cf3e3a" : LILACD, 6);
        cherry(g, m + 4, 170, 24, 5);
      }
    }, 1);
  }
  // (prop audit: it read as a red ball tied on a yellow block) the post a cable is tied round at each end: a jam-sandwich
  // biscuit with a scalloped edge and a heart cut-out showing the red jam, standing in a ridged, docked biscuit block,
  // a thick twisted liquorice rope wrapped twice round it and knotted at the front
  function danchor() {
    return bake(200, 190, (g) => {
      shadow(g, 100, 184, 86, 6);
      // the jam biscuit: scalloped edge, sugar dots, a heart window
      g.beginPath(); for (let k = 0; k <= 56; k++) { const a = k / 56 * Math.PI * 2, r = 52 + Math.abs(Math.sin(a * 8)) * 6; g.lineTo(100 + Math.cos(a) * r, 74 + Math.sin(a) * r); } g.closePath(); fs(g, BISCL, 6);
      circ(g, 100, 74, 44); g.fillStyle = "#f1c47e"; g.fill();
      circ(g, 100, 74, 40); g.fillStyle = BISCL; g.fill();
      const heart = () => { g.beginPath(); g.moveTo(100, 96); g.bezierCurveTo(78, 82, 70, 68, 76, 58); g.bezierCurveTo(82, 48, 96, 50, 100, 60); g.bezierCurveTo(104, 50, 118, 48, 124, 58); g.bezierCurveTo(130, 68, 122, 82, 100, 96); g.closePath(); };
      heart(); g.fillStyle = CHERRY; g.fill();
      g.save(); heart(); g.clip(); ell(g, 116, 82, 20, 24); g.fillStyle = CHERRYD; g.fill(); ell(g, 86, 62, 6, 4, -0.6); g.fillStyle = CHERRYL; g.fill(); g.restore();
      heart(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + 0.3; circ(g, 100 + Math.cos(a) * 49, 74 + Math.sin(a) * 49, 3.2); g.fillStyle = CREAM; g.fill(); }
      // the ridged biscuit block
      const blk = () => rr(g, 36, 116, 128, 70, 14);
      blk(); g.fillStyle = BISC; g.fill();
      g.save(); blk(); g.clip();
      g.fillStyle = BISCL; g.fillRect(36, 116, 128, 12);
      for (let x = 52; x < 160; x += 16) { g.fillStyle = BISCD; g.fillRect(x, 116, 5, 10); }
      for (const [x, y] of [[58, 146], [88, 176], [116, 146], [146, 174], [62, 176]]) { circ(g, x, y, 4.5); g.fillStyle = BISCD; g.fill(); }
      g.fillStyle = "rgba(120,70,30,.14)"; g.fillRect(132, 116, 40, 70);
      g.restore(); blk(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      // the liquorice rope, twice round, knotted
      for (const y of [146, 166]) {
        g.beginPath(); g.moveTo(30, y - 6); g.quadraticCurveTo(100, y + 10, 170, y - 6); g.strokeStyle = O; g.lineWidth = 19; g.stroke(); g.strokeStyle = LIQ; g.lineWidth = 12; g.stroke();
        for (let t = 0.08; t < 0.95; t += 0.09) { const u = 1 - t, px = u * u * 30 + 2 * u * t * 100 + t * t * 170, py = u * u * (y - 6) + 2 * u * t * (y + 10) + t * t * (y - 6); g.beginPath(); g.moveTo(px - 3, py + 4); g.lineTo(px + 3, py - 4); g.strokeStyle = "#b52a42"; g.lineWidth = 4; g.stroke(); }
      }
      circ(g, 100, 160, 11); fs(g, LIQ, 5);
      g.beginPath(); g.moveTo(96, 168); g.quadraticCurveTo(90, 178, 84, 184); g.moveTo(104, 168); g.quadraticCurveTo(112, 178, 116, 184); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = LIQ; g.lineWidth = 6; g.stroke();
    });
  }

  // ---------- the spiral and the summit ----------
  // a panel of the giant cake (the wall on your left round the spiral): sponge layers with cream between, a cream drip
  // edge at the top and berries; tier 0 chocolate, 1 strawberry, 2 vanilla. 600 x 900 (at 1.2x) for 2300 world
  const TIERS = [
    { s: [CHOC, "#7c4a30"], c: CREAM, top: "#5e3524", berry: "#ff5a6e" },
    { s: [STRAW, STRAWD], c: CREAM, top: PINKL, berry: CHERRY },
    { s: [VAN, "#f4dfa4"], c: PINKL, top: CREAM, berry: "#8c6ad8" },
  ];
  function cakePanel(v) {
    const T = TIERS[v];
    return padBake(null, 0, 14, 600, 800, (g) => {
      // (Mr. Picky round 1: the panels read as flat blocks side by side, so they run edge to edge now, no side outlines
      // or side shading; the cream layers wave a little, the sponge has crumb holes and berry bits, jam seeps down)
      g.fillStyle = T.s[0]; g.fillRect(0, 40, 600, 760);
      const wv = (x, y) => y + Math.sin(x * 0.021 + y * 0.01 + v) * 7;
      for (let y = 150; y < 800; y += 200) {
        const band = (o, h, col) => { g.beginPath(); for (let x = 0; x <= 600; x += 20) g.lineTo(x, wv(x, y + o)); for (let x = 600; x >= 0; x -= 20) g.lineTo(x, wv(x, y + o + h)); g.closePath(); g.fillStyle = col; g.fill(); };
        band(0, 40, T.c); band(0, 8, "rgba(255,255,255,.35)"); band(40, 14, T.s[1]);
        for (const x of [70, 250, 430, 560]) { const xx = x + ((y * 3 + v * 40) % 60); g.beginPath(); g.moveTo(xx - 10, wv(xx, y + 38)); g.quadraticCurveTo(xx, wv(xx, y + 80), xx + 10, wv(xx, y + 38)); g.closePath(); g.fillStyle = T.berry; g.fill(); }
      }
      seed = 77 + v; for (let k = 0; k < 60; k++) { const x = rnd() * 600, y = 60 + rnd() * 720; ell(g, x, y, 3 + rnd() * 5, 2 + rnd() * 4); g.fillStyle = k % 4 ? T.s[1] : "rgba(255,255,255,.3)"; g.fill(); }   // the sponge's crumb
      g.beginPath(); g.moveTo(0, 800); g.lineTo(600, 800); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      // a piped cream border with berries along the wall at eye height, and another where it meets the road
      for (const [y, r] of [[560, 30], [780, 26]]) {
        for (let x = 0; x <= 600; x += r * 1.5) { circ(g, x, y, r); fs(g, T.c === CREAM ? CREAM : PINKL, 5); g.beginPath(); g.arc(x, y, r * 0.5, 0, Math.PI * 1.5); g.strokeStyle = "rgba(160,100,90,.4)"; g.lineWidth = 4; g.stroke(); }
      }
      for (const x of [90, 300, 510]) { circ(g, x, 524, 24); fs(g, T.berry, 5); ell(g, x - 8, 516, 7, 4, -0.6); g.fillStyle = "rgba(255,255,255,.6)"; g.fill(); }
      g.save(); g.beginPath(); g.rect(0, 240, 600, 280); g.clip(); sprinkles(g, 0, 250, 600, 260, 18, 20, 60 + v); g.restore();
      // the frosting on top, dripping down; berries and sprinkles sitting in it
      g.beginPath(); g.moveTo(0, 30); g.lineTo(600, 30);
      for (const [x, d] of [[560, 90], [470, 40], [380, 120], [290, 60], [200, 100], [110, 44], [40, 80]]) { g.lineTo(x + 26, 66); g.quadraticCurveTo(x, 66 + d * 1.5, x - 26, 66); }
      g.lineTo(0, 66); g.closePath(); g.fillStyle = T.top; g.fill();
      g.beginPath(); g.moveTo(0, 30); g.lineTo(600, 30); g.moveTo(600, 66); for (const [x, d] of [[560, 90], [470, 40], [380, 120], [290, 60], [200, 100], [110, 44], [40, 80]]) { g.lineTo(x + 26, 66); g.quadraticCurveTo(x, 66 + d * 1.5, x - 26, 66); } g.lineTo(0, 66); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      for (const x of [120, 300, 480]) { circ(g, x, 31, 26); fs(g, T.berry, 5); ell(g, x - 8, 23, 7, 4, -0.6); g.fillStyle = "rgba(255,255,255,.6)"; g.fill(); }
      g.save(); g.beginPath(); g.rect(10, 30, 580, 36); g.clip(); sprinkles(g, 20, 30, 560, 36, 14, 18, 90 + v); g.restore();
    }, 1.2);
  }
  function frail() {   // the spiral's outside railing: piped cream on candy posts, a little gumdrop on each post
    return bake(360, 220, (g) => {
      for (const y of [86, 140]) { g.beginPath(); g.moveTo(10, y); g.quadraticCurveTo(180, y + 16, 350, y); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = CREAM; g.lineWidth = 14; g.stroke(); for (let x = 24; x < 350; x += 28) { circ(g, x, y + 3 + Math.sin(x / 57 * Math.PI) * 6, 6); g.fillStyle = "#ffe9f1"; g.fill(); } }
      for (const x of [24, 336]) { rr(g, x - 14, 70, 28, 146, 10); fs(g, PINK, 5); gumdrop(g, x, 74, 48, 40, x < 100 ? LEMON : SKY, x < 100 ? "#f0c040" : "#62b4e0", 4); }
    });
  }
  function tsign(v) {   // a sign as you reach each new layer of the cake
    return signBoard(v === 1 ? "Strawberry Layer" : "Vanilla Layer", v === 1 ? "keep climbing!" : "nearly at the top!", 420, 320, (g) => { cherry(g, 52, 64, 24, 4); cherry(g, 368, 64, 24, 4); });
  }
  // THE GIANT CHERRY (1300 x 1400, at 1x): a huge glossy cherry sitting in a whipped-cream swirl on the cake top, its
  // stem curling up with a leaf; live: a gleam sweeping round it and twinkles (CH.c, CH.r: the cherry's middle)
  const CH = { w: 1300, h: 1400, c: [650, 700], r: 360 };
  function giantCherry() {
    return bake(CH.w, CH.h, (g) => {
      shadow(g, 650, 1380, 600, 22);
      // the whipped-cream mound it sits in: a big soft swirl, tier on tier
      for (const [y, w, hh] of [[1390, 1240, 200], [1230, 1060, 190], [1090, 860, 170]]) {
        const yv = y - hh * 0.5;
        g.beginPath(); g.moveTo(650 - w / 2, y); g.quadraticCurveTo(650 - w / 2 - 20, yv + 20, 650 - w / 2 + 10, yv);
        for (let k = 0; k < 6; k++) { const x = 650 - w / 2 + 10 + k * (w - 20) / 6; g.quadraticCurveTo(x + (w - 20) / 12, yv - hh * 0.75 - (k % 2) * 24, x + (w - 20) / 6, yv); }
        g.quadraticCurveTo(650 + w / 2 + 20, yv + 20, 650 + w / 2, y); g.closePath(); fs(g, CREAM, 10);
        g.beginPath(); g.moveTo(650 - w * 0.4, y - hh * 0.3); g.quadraticCurveTo(650, y - hh * 0.7, 650 + w * 0.38, y - hh * 0.45); g.strokeStyle = "#f0dccc"; g.lineWidth = 9; g.stroke();
      }
      g.save(); g.beginPath(); g.rect(0, 900, 1300, 500); g.clip(); sprinkles(g, 100, 940, 1100, 440, 40, 34, 9); g.restore();
      // the stem and leaf
      g.beginPath(); g.moveTo(650, 430); g.bezierCurveTo(660, 260, 760, 120, 900, 50); g.strokeStyle = O; g.lineWidth = 44; g.stroke(); g.strokeStyle = "#8fbf4a"; g.lineWidth = 28; g.stroke();
      g.save(); g.translate(820, 120); g.rotate(-0.4);
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(110, -90, 240, 0); g.quadraticCurveTo(110, 80, 0, 0); g.closePath(); fs(g, "#7fc95a", 9);
      g.beginPath(); g.moveTo(20, 0); g.lineTo(220, 0); g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 8; g.stroke();
      g.restore();
      // the cherry
      const [cx, cy] = CH.c, r = CH.r;
      g.beginPath(); g.moveTo(cx, cy - r * 0.82); g.bezierCurveTo(cx + r * 0.7, cy - r * 1.25, cx + r * 1.12, cy - r * 0.4, cx + r * 0.98, cy + r * 0.2); g.bezierCurveTo(cx + r * 0.9, cy + r * 0.8, cx + r * 0.4, cy + r * 1.02, cx, cy + r);
      g.bezierCurveTo(cx - r * 0.4, cy + r * 1.02, cx - r * 0.9, cy + r * 0.8, cx - r * 0.98, cy + r * 0.2); g.bezierCurveTo(cx - r * 1.12, cy - r * 0.4, cx - r * 0.7, cy - r * 1.25, cx, cy - r * 0.82); g.closePath();
      g.fillStyle = CHERRY; g.fill();
      g.save(); g.clip();
      ell(g, cx + r * 0.55, cy + r * 0.5, r * 1.05, r * 0.95); g.fillStyle = CHERRYD; g.fill();
      ell(g, cx - r * 0.35, cy - r * 0.2, r * 0.55, r * 0.6); g.fillStyle = "#f5566a"; g.fill();
      g.restore();
      g.lineWidth = 12; g.strokeStyle = O; g.stroke();
      // the front lip of the cream, curling up round the cherry's foot
      g.beginPath(); g.moveTo(cx - r * 0.95, cy + r * 0.78); for (let k = 0; k < 5; k++) { const x = cx - r * 0.95 + k * r * 0.38; g.quadraticCurveTo(x + r * 0.19, cy + r * (0.52 + (k % 2) * 0.08), x + r * 0.38, cy + r * 0.78); }
      g.quadraticCurveTo(cx + r * 0.6, cy + r * 1.05, cx - r * 0.95, cy + r * 0.78); g.closePath(); fs(g, CREAM, 10);
      ell(g, cx - r * 0.45, cy - r * 0.42, r * 0.22, r * 0.12, -0.75); g.fillStyle = "rgba(255,255,255,.85)"; g.fill();
      ell(g, cx - r * 0.66, cy - r * 0.05, r * 0.07, r * 0.14, -0.3); g.fill();
      g.beginPath(); g.moveTo(cx - r * 0.1, cy - r * 0.74); g.quadraticCurveTo(cx, cy - r * 0.6, cx + r * 0.1, cy - r * 0.74); g.strokeStyle = CHERRYD; g.lineWidth = 10; g.stroke();
    }, 1);
  }
  function candle(v) {   // a birthday candle with a swirl of colour (the flame is drawn live, flickering)
    // (prop audit: a thin lone stick) a chunky candle with a twisted barber spiral, wax dripping over its top, a wick
    // (the flame is live, at y 48), standing in a piped frosting dollop
    const col = [PINK, SKY, LEMON][v], dk = [PINKD, "#62b4e0", "#e8b830"][v], fr = [[CREAM, "#efd9c6"], [PINKL, PINK], ["#dff3ff", "#9fd2ef"]][v];
    return bake(120, 500, (g) => {
      shadow(g, 60, 494, 54, 5);
      const body = () => rr(g, 32, 84, 56, 380, 10);
      body(); g.fillStyle = CREAM; g.fill();
      g.save(); body(); g.clip();
      g.lineCap = "butt"; g.strokeStyle = col; g.lineWidth = 22; for (let y = 10; y < 540; y += 64) { g.beginPath(); g.moveTo(20, y); g.lineTo(100, y + 60); g.stroke(); }
      g.fillStyle = "rgba(120,60,40,.14)"; g.fillRect(70, 80, 30, 400);
      g.restore(); body(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      // the wick, then the wax pooled on top and dripping down
      g.beginPath(); g.moveTo(60, 80); g.quadraticCurveTo(57, 62, 61, 50); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.moveTo(28, 92); g.quadraticCurveTo(28, 76, 44, 76); g.lineTo(76, 76); g.quadraticCurveTo(92, 76, 92, 92);
      for (const [x, d] of [[82, 26], [70, 8], [58, 40], [46, 12], [36, 22]]) { g.lineTo(x + 6, 96); g.quadraticCurveTo(x, 96 + d * 1.6, x - 6, 96); }
      g.lineTo(28, 96); g.closePath(); fs(g, col, 5);
      ell(g, 60, 82, 22, 5); g.fillStyle = dk; g.fill();
      // the frosting dollop it stands in
      swirl(g, 60, 496, 112, 66, fr[0], fr[1], 5, 2);
    });
  }
  function macs(v) {   // a little tower of pastel macarons, the top one with a cherry
    const cols = [[PINK, PINKD], [SKY, "#62b4e0"], [LEMON, "#f0c040"], [LILAC, LILACD]];
    return bake(240, 420, (g) => {
      g.translate(0, 20);   // (room on top for the cherry's stem)
      shadow(g, 120, 392, 100, 8);
      for (let k = 0; k < 4; k++) {
        const [c, d] = cols[(k + v) % 4], y = 380 - k * 84, w = 190 - k * 18;
        rr(g, 120 - w / 2, y - 34, w, 34, 17); fs(g, c, 6);
        rr(g, 120 - w / 2 + 8, y - 46, w - 16, 14, 7); fs(g, CREAM, 4);
        rr(g, 120 - w / 2, y - 80, w, 36, 18); fs(g, c, 6);
        g.beginPath(); g.moveTo(120 - w / 2 + 10, y - 44); g.lineTo(120 + w / 2 - 10, y - 44); g.strokeStyle = d; g.lineWidth = 4; g.stroke();
        ell(g, 120 - w * 0.25, y - 70, w * 0.1, 5, -0.2); g.fillStyle = "rgba(255,255,255,.6)"; g.fill();
      }
      cherry(g, 124, 50, 26, 4);
    });
  }
  // (prop audit: they read as white mountains) three piped meringue kisses on a square of baking paper: a round base,
  // ridges spiralling up to a tip that curls over, cream with a pale pink or lilac swirl, toasted a little at the foot
  function meringue() {
    return bake(300, 220, (g) => {
      shadow(g, 150, 212, 136, 7);
      g.beginPath(); g.moveTo(18, 200); g.lineTo(62, 150); g.lineTo(290, 156); g.lineTo(262, 214); g.closePath(); fs(g, "#f6e4c4", 5);
      g.beginPath(); g.moveTo(40, 176); g.lineTo(276, 184); g.strokeStyle = "#e6cc9e"; g.lineWidth = 4; g.stroke();
      const kiss = (x, b, s, sw) => {
        const w = 108 * s, h = 120 * s;
        const shape = () => { g.beginPath(); g.moveTo(x - w / 2, b - h * 0.06);
          g.bezierCurveTo(x - w * 0.58, b - h * 0.42, x - w * 0.22, b - h * 0.62, x - w * 0.08, b - h * 0.86);
          g.quadraticCurveTo(x + w * 0.02, b - h * 1.04, x + w * 0.2, b - h * 0.96);
          g.quadraticCurveTo(x + w * 0.1, b - h * 0.9, x + w * 0.08, b - h * 0.78);
          g.bezierCurveTo(x + w * 0.24, b - h * 0.58, x + w * 0.58, b - h * 0.42, x + w / 2, b - h * 0.06);
          g.quadraticCurveTo(x, b + h * 0.08, x - w / 2, b - h * 0.06); g.closePath(); };
        shape(); g.fillStyle = "#fff4e8"; g.fill();
        g.save(); shape(); g.clip();
        ell(g, x + w * 0.42, b - h * 0.2, w * 0.36, h * 0.6); g.fillStyle = "#f2dfd0"; g.fill();
        g.beginPath(); g.moveTo(x - w * 0.6, b - h * 0.02); g.quadraticCurveTo(x, b + h * 0.1, x + w * 0.6, b - h * 0.02); g.lineTo(x + w * 0.6, b + 20); g.lineTo(x - w * 0.6, b + 20); g.closePath(); g.fillStyle = "#f3d3a8"; g.fill();
        for (const [y0, y1, c, t] of [[0.16, 0.36, sw, 0.09], [0.44, 0.62, sw, 0.075], [0.7, 0.84, sw, 0.06]]) {
          g.beginPath(); g.moveTo(x - w * 0.56, b - h * y0); g.quadraticCurveTo(x, b - h * (y0 - 0.06), x + w * 0.56, b - h * y1);
          g.strokeStyle = "#ead3c4"; g.lineWidth = w * t + 5; g.stroke(); g.strokeStyle = c; g.lineWidth = w * t; g.stroke();
        }
        g.restore(); shape(); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      };
      kiss(92, 184, 0.86, "#ffc9dc"); kiss(214, 188, 0.82, "#dccbff"); kiss(150, 206, 1.08, "#ffc9dc");
    });
  }
  // the cake mountain far off (900 x 1260, at 1x): three tiers with the spiral road wrapping round them, candles and the
  // giant cherry on top; drawn in the sky (CAKE_FAR.c / .r: the cherry; .flames: the candle tips for the live flames)
  // (prop audit: the scratchy cream zig-zags are gone) flat sponge tiers with cream filling lines, a clean scalloped
  // frosting top on each with even drips, a piped bead border round each foot, striped candles standing on the tiers
  const CF = { w: 900, h: 1260, c: [450, 190], r: 90, flames: [[226, 494], [330, 298], [570, 298], [674, 494]] };
  function cakeFar() {
    return bake(CF.w, CF.h, (g) => {
      const tiers = [[70, 830, 760, 420, TIERS[0]], [170, 560, 560, 280, TIERS[1]], [260, 360, 380, 210, TIERS[2]]];
      for (const [x, y, w, h, T] of tiers) {
        rr(g, x, y, w, h, 30); g.fillStyle = T.s[0]; g.fill();
        g.save(); rr(g, x, y, w, h, 30); g.clip();
        for (const f of [0.42, 0.7]) { g.fillStyle = T.c; g.fillRect(x, y + h * f, w, 24); g.fillStyle = T.s[1]; g.fillRect(x, y + h * f + 24, w, 12); }
        g.fillStyle = "rgba(90,40,30,.12)"; g.fillRect(x + w * 0.72, y, w, h);
        g.restore();
        rr(g, x, y, w, h, 30); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
        // the piped bead border round its foot
        const bc = T.c === CREAM ? CREAM : PINKL, n = Math.round(w / 38);
        for (let k = 0; k <= n; k++) { circ(g, x + 14 + k * (w - 28) / n, y + h - 8, 19); fs(g, bc, 5); }
        // the frosting: a soft dome over the top, even scalloped drips
        g.beginPath(); g.moveTo(x - 8, y + 26); g.quadraticCurveTo(x + w / 2, y - 22, x + w + 8, y + 26);
        const m = 8;
        for (let k = 0; k < m; k++) { const xa = x + w + 8 - k * (w + 16) / m, xb = xa - (w + 16) / m, d = k % 2 ? 34 : 62; g.quadraticCurveTo(xa, y + 26 + d * 0.9, (xa + xb) / 2, y + 26 + d); g.quadraticCurveTo(xb, y + 26 + d * 0.9, xb, y + 26); }
        g.closePath(); fs(g, T.top, 7);
      }
      CF.flames.forEach(([x, y], k) => { const base = k === 0 || k === 3 ? 572 : 372, c = [PINK, SKY, LEMON, LILAC][k];
        rr(g, x - 14, y, 28, base - y, 6); g.fillStyle = CREAM; g.fill();
        g.save(); rr(g, x - 14, y, 28, base - y, 6); g.clip(); g.strokeStyle = c; g.lineWidth = 12; for (let yy = y - 20; yy < base + 20; yy += 26) { g.beginPath(); g.moveTo(x - 20, yy); g.lineTo(x + 20, yy + 22); g.stroke(); } g.restore();
        rr(g, x - 14, y, 28, base - y, 6); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); });
      // the cream swirl and the cherry on top
      for (let k = 0; k < 5; k++) { circ(g, 360 + k * 45, 340 - (k % 2) * 10, 34); fs(g, CREAM, 5); }
      cherry(g, CF.c[0], CF.c[1] + 40, CF.r, 8);
    }, 1);
  }

  // ---------- Mr. Picky round 1 (picky-f): the donut arch, and a fuller sweet midground ----------
  // THE DONUT ARCH (1560 x 800, at 1): a giant glazed donut half sunk in the frosting, the road running through its hole;
  // the dough toasted at its edges, the glaze dripping, sprinkles all over it, a cherry on the top (v 1: chocolate glaze)
  const DA = { w: 1560, h: 800, cx: 780, cy: 790, R: 660, r: 390 };
  function donutArch(v) {
    const { cx, cy, R, r } = DA, GL = v ? [CHOC, CHOCD, CHOCL] : [PINK, PINKD, PINKL];
    return bake(DA.w, DA.h, (g) => {
      const ring = (ro, ri) => { g.beginPath(); g.arc(cx, cy, ro, Math.PI, 0); g.lineTo(cx + ri, cy); g.arc(cx, cy, ri, 0, Math.PI, true); g.closePath(); };
      ring(R, r); g.fillStyle = "#f2b36a"; g.fill();
      g.save(); ring(R, r); g.clip();
      ring(R, R - 40); g.fillStyle = "#e09a52"; g.fill();   // toasted outer edge
      ring(r + 34, r); g.fillStyle = "#cf8644"; g.fill();   // the hole's inner wall
      ring(r + 40, r + 34); g.fillStyle = "rgba(255,240,210,.5)"; g.fill();
      g.restore();
      ring(R, r); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      // the glaze: a wavy outer edge with drips, a wavy inner edge
      const N = 120, outR = (a) => R - 46 + Math.sin(a * 23) * 8 + Math.max(0, Math.sin(a * 9 + 1)) ** 6 * 34, inR = (a) => r + 54 + Math.sin(a * 19 + 2) * 7;
      g.beginPath();
      for (let k = 0; k <= N; k++) { const a = Math.PI + k / N * Math.PI, rr0 = outR(a); g.lineTo(cx + Math.cos(a) * rr0, cy + Math.sin(a) * rr0); }
      for (let k = N; k >= 0; k--) { const a = Math.PI + k / N * Math.PI, rr0 = inR(a); g.lineTo(cx + Math.cos(a) * rr0, cy + Math.sin(a) * rr0); }
      g.closePath(); fs(g, GL[0], 7);
      g.save(); g.clip();
      g.beginPath(); g.arc(cx, cy, (R + r) / 2 + 40, Math.PI * 1.12, Math.PI * 1.42); g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 26; g.stroke();
      g.beginPath(); g.arc(cx, cy, (R + r) / 2 - 40, Math.PI * 1.55, Math.PI * 1.85); g.strokeStyle = GL[1]; g.lineWidth = 18; g.stroke();
      seed = 51 + v;
      for (let k = 0; k < 150; k++) { const a = Math.PI + rnd() * Math.PI, d = r + 60 + rnd() * (R - r - 110), px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d, ang = rnd() * Math.PI; g.save(); g.translate(px, py); g.rotate(ang); rr(g, -13, -4.5, 26, 9, 4.5); g.fillStyle = SPR_COLS[k % 6]; g.fill(); g.restore(); }
      g.restore();
      cherry(g, cx + 40, cy - R + 12, 40, 6);
      for (const s of [-1, 1]) { const x = cx + s * (R + 4), y = cy - 6; ell(g, x, y, 70, 14); fs(g, FROST, 5); }   // frosting banked round its feet
    }, 0.8);
  }
  // cake pops: a bouquet on sticks in a striped cup... a polka-dot cup (260 x 420, at 1.5)
  function pops() {
    return bake(260, 420, (g) => {
      shadow(g, 130, 412, 100, 8);
      const P = [[70, 120, PINK, PINKD], [130, 80, CHOCL, CHOC], [190, 116, SKY, "#62b4e0"], [100, 170, LEMON, "#f0c040"], [166, 168, LILAC, LILACD]];
      for (const [x, y] of P) { g.beginPath(); g.moveTo(x, y + 30); g.lineTo(130 + (x - 130) * 0.3, 330); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = CREAM; g.lineWidth = 5; g.stroke(); }
      for (const [x, y, c, d] of P) {
        circ(g, x, y, 36); g.fillStyle = c; g.fill();
        g.save(); circ(g, x, y, 36); g.clip(); ell(g, x + 14, y + 16, 34, 30); g.fillStyle = d; g.fill(); sprinkles(g, x - 30, y - 34, 60, 30, 8, 12, x); g.restore();
        circ(g, x, y, 36); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        ell(g, x - 12, y - 14, 9, 5, -0.6); g.fillStyle = "rgba(255,255,255,.7)"; g.fill();
      }
      g.beginPath(); g.moveTo(66, 300); g.lineTo(194, 300); g.lineTo(178, 410); g.lineTo(82, 410); g.closePath(); fs(g, CREAM, 6);
      g.save(); g.beginPath(); g.moveTo(66, 300); g.lineTo(194, 300); g.lineTo(178, 410); g.lineTo(82, 410); g.closePath(); g.clip();
      for (const [x, y] of [[90, 326], [140, 330], [176, 324], [112, 366], [160, 372], [96, 398], [140, 400]]) { circ(g, x, y, 9); g.fillStyle = PINK; g.fill(); }
      g.restore();
      rr(g, 58, 292, 144, 20, 8); fs(g, PINKD, 5);
    }, 1.25);
  }
  // a stack of giant cookies, chocolate chips, one leaning against the stack with a bite out of it (360 x 300, at 1.5)
  function cookies() {
    return bake(360, 300, (g) => {
      shadow(g, 180, 290, 160, 9);
      const ck = (x, y, rx, ry, col, dk) => {
        ell(g, x, y + ry * 0.5, rx, ry); fs(g, dk, 6); ell(g, x, y, rx, ry); fs(g, col, 6);
        seed = (x * 7 + y) | 0; for (let k = 0; k < 9; k++) { const a = rnd() * 6.28, d = rnd() * 0.75; ell(g, x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, 9, 6); g.fillStyle = CHOCD; g.fill(); }
        for (let k = 0; k < 6; k++) { const a = rnd() * 6.28, d = rnd() * 0.8; circ(g, x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, 3); g.fillStyle = "rgba(255,245,220,.6)"; g.fill(); }
      };
      ck(150, 250, 120, 30, BISC, BISCD); ck(150, 206, 116, 28, CHOCL, CHOC); ck(150, 164, 112, 28, BISC, BISCD); ck(150, 124, 108, 26, BISCL, BISC);
      g.save(); g.translate(286, 190); g.rotate(0.3);
      g.beginPath(); g.arc(0, 0, 70, -1.2, 4.6); g.arc(-16, -64, 22, 0.9, -1.9, true); g.closePath(); fs(g, BISC, 6);
      seed = 5; for (let k = 0; k < 8; k++) { const a = rnd() * 6.28, d = rnd() * 50; ell(g, Math.cos(a) * d, Math.sin(a) * d, 9, 7); g.fillStyle = CHOCD; g.fill(); }
      g.restore();
    }, 1.25);
  }
  // a stack of glazed donuts with sprinkles, a cream filling peeking out (300 x 300, at 1.5)
  function donuts() {
    return bake(300, 300, (g) => {
      shadow(g, 150, 290, 130, 9);
      const dn = (y, rx, ry, gl, gd, sd) => {
        ell(g, 150, y + 10, rx, ry); fs(g, "#e09a52", 6);
        g.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * Math.PI * 2, w = 1 + Math.max(0, Math.sin(a * 5 + sd)) ** 4 * 0.12 * (Math.sin(a) > 0 ? 1 : 0); g.lineTo(150 + Math.cos(a) * rx * 0.94, y + Math.sin(a) * ry * 0.86 * w); } g.closePath(); fs(g, gl, 5);
        g.save(); ell(g, 150, y, rx * 0.9, ry * 0.8); g.clip(); sprinkles(g, 150 - rx, y - ry, rx * 2, ry * 2, 14, 12, sd); g.restore();
        ell(g, 150, y - 2, rx * 0.3, ry * 0.3); fs(g, "#cf8644", 4); ell(g, 136, y - ry * 0.45, rx * 0.22, ry * 0.12); g.fillStyle = "rgba(255,255,255,.45)"; g.fill();
      };
      dn(244, 120, 40, LILAC, LILACD, 3); dn(186, 112, 38, PINK, PINKD, 9); dn(130, 104, 36, LEMON, "#f0c040", 17);
    }, 1.25);
  }
  // broken chocolate-bar blocks, one bar half in its gold-foil wrapper (380 x 260, at 1.5)
  function chocs() {
    return bake(380, 260, (g) => {
      shadow(g, 190, 250, 170, 9);
      const block = (x, y, w, h, a) => {
        g.save(); g.translate(x, y); g.rotate(a);
        rr(g, -w / 2, -h, w, h, 10); fs(g, CHOC, 6);
        for (let gx = 0; gx < 3; gx++) for (let gy = 0; gy < 2; gy++) { const cw = (w - 20) / 3, ch = (h - 20) / 2; rr(g, -w / 2 + 10 + gx * cw + 3, -h + 10 + gy * ch + 3, cw - 6, ch - 6, 6); fs(g, CHOCL, 3); rr(g, -w / 2 + 10 + gx * cw + 9, -h + 10 + gy * ch + 9, cw - 18, ch - 18, 4); g.fillStyle = CHOC; g.fill(); }
        g.restore();
      };
      block(110, 244, 160, 110, -0.04); block(270, 246, 150, 104, 0.05); block(196, 150, 140, 96, 0.12);
      g.save(); g.translate(300, 140); g.rotate(-0.25);
      rr(g, -40, -30, 80, 120, 8); fs(g, GOLD, 5); rr(g, -46, 24, 92, 60, 8); fs(g, PINK, 5); words(g, "Choc", 0, 54, 70, 24, CREAM);
      g.restore();
    }, 1.25);
  }
  // (prop audit, second pass: the tall star-piped swirl read as a poop swirl) a piped buttercream ROSE seen a little from
  // above, low and wide on a lace doily: three rings of cupped petals stepping up to a tight curled bud, each ring a
  // scalloped edge with a petal lip in the darker tone, a lit upper-left; two piped leaves poking out at the sides.
  // Pink, mint, butter and lilac
  const ROSE = [["#ffbcd5", "#ffe0ec", "#f08fb3"], ["#cdeedb", "#ecfaf1", "#8fcfad"], ["#ffe6a0", "#fff4cf", "#f2cd76"], ["#ddcbff", "#f1e9ff", "#b094e6"]];
  function rosette(v) {
    const [c, l, d] = ROSE[v], cx = 150;
    return bake(300, 300, (g) => {
      shadow(g, 150, 292, 134, 7);
      // the doily: a scalloped lace round lying flat, a ring of little holes
      g.beginPath(); for (let k = 0; k <= 96; k++) { const a = k / 96 * Math.PI * 2, r = 1 + Math.max(0, Math.cos(a * 16)) * 0.07; g.lineTo(cx + Math.cos(a) * 124 * r, 270 + Math.sin(a) * 22 * r); } g.closePath(); fs(g, CREAM, 5);
      for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; ell(g, cx + Math.cos(a) * 106, 270 + Math.sin(a) * 17, 5, 2.4); g.fillStyle = "#ead8c2"; g.fill(); }
      // two piped leaves tucked under the rose, pointing out left and right
      const leaf = (x, y, dir, a) => {
        g.save(); g.translate(x, y); g.rotate(a); g.scale(dir, 1);
        const p = () => { g.beginPath(); g.moveTo(0, -20); g.bezierCurveTo(30, -34, 62, -20, 82, 2); g.bezierCurveTo(58, 18, 26, 22, 0, 16); g.closePath(); };
        p(); g.fillStyle = "#9fd88a"; g.fill();
        g.save(); p(); g.clip(); g.beginPath(); g.moveTo(-4, 2); g.bezierCurveTo(26, 10, 56, 16, 90, 4); g.lineTo(90, 40); g.lineTo(-4, 40); g.closePath(); g.fillStyle = "#6fb86a"; g.fill();
        ell(g, 30, -14, 18, 6, 0.1); g.fillStyle = "#cdeeb8"; g.fill(); g.restore();
        g.beginPath(); g.moveTo(6, 0); g.quadraticCurveTo(40, -4, 70, 2); g.lineCap = "round"; g.strokeStyle = "#5a9e58"; g.lineWidth = 5; g.stroke();
        p(); g.lineJoin = "round"; g.strokeStyle = O; g.lineWidth = 5; g.stroke(); g.restore();
      };
      leaf(96, 238, -1, 0.1); leaf(204, 236, 1, -0.1);
      // a ring of petals round the centre: the hollow between them in the shaded tone, then each cupped petal (a
      // crescent with a rounded outer edge and a rolled lip that catches the light), the back ones first
      const ring = (cy, rx, ry, n, rot) => {
        ell(g, cx, cy, rx * 0.92, ry * 0.92); g.fillStyle = d; g.fill();
        const P = (ang, rad) => [cx + Math.cos(ang) * rx * rad, cy + Math.sin(ang) * ry * rad];
        const order = []; for (let i = 0; i < n; i++) order.push(rot + i / n * Math.PI * 2);
        order.sort((p, q) => Math.sin(p) - Math.sin(q));
        const h = Math.PI / n * 1.22;
        for (const a of order) {
          const edge = (k0, k1) => { g.beginPath();
            for (let t = 0; t <= 16; t++) { const [x, y] = P(a - h + 2 * h * t / 16, k0 + 0.2 * Math.sin(Math.PI * t / 16)); if (t) g.lineTo(x, y); else g.moveTo(x, y); }
            for (let t = 16; t >= 0; t--) { const [x, y] = P(a - h + 2 * h * t / 16, k1 + 0.16 * Math.sin(Math.PI * t / 16)); g.lineTo(x, y); }
            g.closePath(); };
          edge(1, 0.5); g.fillStyle = c; g.fill();
          g.save(); edge(1, 0.5); g.clip();
          edge(1, 0.86); g.fillStyle = Math.sin(a) < 0.35 ? l : c; g.fill();
          edge(0.68, 0.4); g.fillStyle = d; g.fill();
          g.restore();
          edge(1, 0.5); g.lineJoin = "round"; g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        }
      };
      ring(216, 100, 54, 7, 0.25);
      ring(200, 68, 38, 6, -0.3);
      ring(187, 42, 24, 5, 0.6);
      // the tight bud in the middle: a closed swirl of piping
      ell(g, cx, 181, 21, 13); g.fillStyle = c; g.fill(); g.lineWidth = 5; g.strokeStyle = O; g.stroke();
      ell(g, cx - 7, 176, 8, 4, -0.2); g.fillStyle = l; g.fill();
      g.beginPath(); for (let k = 0; k <= 40; k++) { const a = Math.PI * 0.6 + k / 40 * Math.PI * 3, r = 2 + k / 40 * 14; g.lineTo(cx + Math.cos(a) * r, 181 + Math.sin(a) * r * 0.62); }
      g.lineCap = "round"; g.strokeStyle = d; g.lineWidth = 5; g.stroke();
    }, 1.25);
  }
  // sweet bits lying on the frosting by the road (300 x 130, at 1.25). (prop audit: scattered specks read as litter) Each
  // is now a small deliberate vignette of a few big outlined pieces: 0 a fallen macaron, two chocolate chips and chunky
  // sprinkles; 1 the house cake slice (props.js cake-slice, black forest) with a candy heart; 2 the house cupcake
  // (props.js cupcake) beside a wrapped bonbon and a peppermint
  function dbits(v) {
    return bake(300, 130, (g) => {
      const chip = (x, y, s) => { g.beginPath(); g.moveTo(x - 12 * s, y); g.quadraticCurveTo(x - 7 * s, y - 10 * s, x, y - 22 * s); g.quadraticCurveTo(x + 7 * s, y - 10 * s, x + 12 * s, y); g.quadraticCurveTo(x, y + 4 * s, x - 12 * s, y); g.closePath(); fs(g, CHOCD, 4); ell(g, x - 3.5 * s, y - 8 * s, 2.6 * s, 4.4 * s, 0.35); g.fillStyle = CHOCL; g.fill(); };
      const spr = (x, y, a, c) => { g.save(); g.translate(x, y); g.rotate(a); rr(g, -13, -5, 26, 10, 5); fs(g, c, 3.5); g.restore(); };
      const heart = (x, y, s, c, d) => { const p = () => { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 22 * s, y - 8 * s, x - 24 * s, y - 24 * s, x - 12 * s, y - 27 * s); g.bezierCurveTo(x - 5 * s, y - 29 * s, x - 1 * s, y - 25 * s, x, y - 21 * s); g.bezierCurveTo(x + 1 * s, y - 25 * s, x + 5 * s, y - 29 * s, x + 12 * s, y - 27 * s); g.bezierCurveTo(x + 24 * s, y - 24 * s, x + 22 * s, y - 8 * s, x, y); g.closePath(); };
        p(); g.fillStyle = c; g.fill(); g.save(); p(); g.clip(); ell(g, x + 14 * s, y - 6 * s, 14 * s, 16 * s); g.fillStyle = d; g.fill(); g.restore(); p(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
        rr(g, x - 9 * s, y - 18 * s, 18 * s, 5 * s, 2.5 * s); g.fillStyle = d; g.fill(); };
      if (v === 0) {
        shadow(g, 150, 124, 120, 6);
        chip(58, 122, 1.1); chip(244, 120, 0.95);
        // the macaron, fallen on its side a little: two shells, their frilly feet, the cream
        const mx = 150;
        rr(g, mx - 54, 92, 108, 30, 15); fs(g, PINK, 5);
        rr(g, mx - 50, 84, 100, 12, 6); fs(g, PINKD, 4);
        rr(g, mx - 48, 70, 96, 16, 8); fs(g, CREAM, 4);
        rr(g, mx - 50, 60, 100, 12, 6); fs(g, PINKD, 4);
        rr(g, mx - 54, 28, 108, 36, 18); fs(g, PINK, 5);
        rr(g, mx - 40, 36, 44, 10, 5); g.fillStyle = PINKL; g.fill();
        spr(30, 108, 0.6, LEMON); spr(272, 98, -0.5, SKY); spr(208, 124, 1.3, LILAC); spr(94, 124, -0.2, "#9be38d");
      }
      if (v === 1) {
        shadow(g, 150, 124, 124, 6);
        houseProp(g, HP.cakeSlice(), 118, 125, 122);
        heart(232, 122, 1.25, PINK, PINKD);
        spr(36, 116, 0.5, LEMON); spr(272, 92, -0.8, SKY); spr(196, 126, 1.2, "#9be38d");
      }
      if (v === 2) {
        shadow(g, 150, 124, 124, 6);
        // a peppermint lying flat: red and cream sectors
        const px = 42, py = 112;
        ell(g, px, py + 4, 28, 13); fs(g, "#d8c4b4", 4);
        ell(g, px, py, 28, 13); g.fillStyle = CREAM; g.fill();
        g.save(); ell(g, px, py, 28, 13); g.clip(); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; g.beginPath(); g.moveTo(px, py); g.ellipse(px, py, 30, 15, 0, a, a + Math.PI / 6); g.closePath(); g.fillStyle = RED; g.fill(); } g.restore();
        ell(g, px, py, 28, 13); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
        houseProp(g, HP.cupcake(), 120, 125, 116);
        // a wrapped bonbon: a round sweet, its wrapper twisted into a frill at each end
        const bx = 228, by = 104;
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(bx + s * 22, by - 6); g.lineTo(bx + s * 52, by - 20); g.quadraticCurveTo(bx + s * 46, by, bx + s * 52, by + 20); g.lineTo(bx + s * 22, by + 6); g.closePath(); fs(g, LILAC, 4);
          g.beginPath(); g.moveTo(bx + s * 30, by - 4); g.lineTo(bx + s * 46, by - 12); g.moveTo(bx + s * 30, by + 4); g.lineTo(bx + s * 46, by + 12); g.strokeStyle = LILACD; g.lineWidth = 4; g.stroke(); }
        ell(g, bx, by, 28, 22); g.fillStyle = LEMON; g.fill();
        g.save(); ell(g, bx, by, 28, 22); g.clip(); ell(g, bx + 12, by + 8, 24, 20); g.fillStyle = "#f0c040"; g.fill(); for (const dx of [-14, 0, 14]) { circ(g, bx + dx, by - 4 + Math.abs(dx) * 0.3, 4); g.fillStyle = PINK; g.fill(); } g.restore();
        ell(g, bx, by, 28, 22); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
        spr(280, 124, 0.4, PINK); spr(178, 126, -0.9, SKY);
      }
    }, 1.25);
  }

  // ---------- the far view: a pastel sky, frosting peaks, gumdrop hills, the cake mountain ----------
  const CLOUD_H = 0.6, CLOUD_Y = 0.05;   // a cloud's canvas: its height and where the puffs sit, in cloud widths
  let sky = null, now = 0, TR = null, WW = {}, SPR = null, DPRn = 1, alt = 0;
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.3);
    const grad = A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      gr.addColorStop(0, "#7fc4f2"); gr.addColorStop(0.5, "#b9dcf7"); gr.addColorStop(0.82, "#ffd6e6"); gr.addColorStop(1, "#ffe6c8");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    const layer = (top, fill, line, extra, lw) => A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, top(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = lw || 2; c.stroke();
    }, 1);
    const TAU = Math.PI * 2;
    // far: pale frosting peaks with pink-tinged snowcaps
    const farTop = (x) => h * 0.46 - Math.abs(Math.sin(x / w * TAU * 3.5 + 0.4)) * h * 0.26 - (Math.sin(x / w * TAU * 9) * 0.5 + 0.5) * h * 0.04;
    // (prop audit: flat and washed out) a deeper pink shade low down, cream frosting caps with drips
    const far = layer(farTop, "#f5dce8", "rgba(170,110,130,.4)", (c) => {
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, farTop(x) + h * 0.15 + Math.sin(x * 0.031) * h * 0.03); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = "#edc8da"; c.fill();
      c.beginPath(); for (let x = 0; x <= w; x += 4) c.lineTo(x, farTop(x)); for (let x = w; x >= 0; x -= 4) c.lineTo(x, farTop(x) + h * 0.045 + Math.sin(x * 0.07) * h * 0.01 + Math.max(0, Math.sin(x * 0.105 + 1)) ** 12 * h * 0.05); c.closePath(); c.fillStyle = CREAM; c.fill();
      c.beginPath(); for (let x = 0; x <= w; x += 4) c.lineTo(x, farTop(x) + h * 0.045 + Math.sin(x * 0.07) * h * 0.01 + Math.max(0, Math.sin(x * 0.105 + 1)) ** 12 * h * 0.05); c.strokeStyle = "rgba(200,140,165,.55)"; c.lineWidth = 1.5; c.stroke();
    });
    seed = 3;
    // mid: round gumdrop hills in bright sugar colours, with sugar sparkles
    const humps = []; for (let x = -40; x < w + 80; x += 70 + rnd() * 70) humps.push([x, 60 + rnd() * 70, 0.22 + rnd() * 0.18, (rnd() * 5) | 0]);
    const midTop = (x) => { let m = h * 0.78; for (const [hx, r, hh] of humps) { const d = (x - hx) / r; if (Math.abs(d) < 1) m = Math.min(m, h * 0.78 - Math.sqrt(1 - d * d) * h * hh); } return m; };
    const mid = A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round";
      for (const [hx, r, hh, k] of humps) {
        c.beginPath(); c.ellipse(hx, h * 0.78, r, h * hh, 0, Math.PI, 0); c.lineTo(hx + r, h + 2); c.lineTo(hx - r, h + 2); c.closePath();
        c.fillStyle = GUMS[k][0]; c.fill(); c.strokeStyle = "rgba(122,78,50,.65)"; c.lineWidth = 2; c.stroke();
        c.beginPath(); c.ellipse(hx - r * 0.35, h * 0.78 - h * hh * 0.6, r * 0.1, h * hh * 0.12, -0.5, 0, TAU); c.fillStyle = "rgba(255,255,255,.6)"; c.fill();
      }
      c.fillStyle = "#ffd9e6"; c.fillRect(0, h * 0.78, w, h);
    }, 1);
    // near: a frosting rise with little lollipops and cupcakes
    const nearTop = (x) => h * 0.88 + Math.sin(x / w * TAU * 5 + 2) * h * 0.035 + Math.sin(x / w * TAU * 13) * h * 0.01;
    const near = layer(nearTop, "#ffc9da", O, null);
    const nc = near.getContext("2d"); nc.setTransform(DPR, 0, 0, DPR, 0, 0); nc.lineJoin = "round"; nc.lineCap = "round";
    let nearMin = h;
    for (let x = 30; x < w - 30; x += 60 + rnd() * 90) {
      const y = nearTop(x) + 2, s = h * (0.07 + rnd() * 0.05);
      nearMin = Math.min(nearMin, y - s * 2);
      if (rnd() < 0.55) {   // a little lollipop
        nc.beginPath(); nc.moveTo(x, y); nc.lineTo(x, y - s * 1.3); nc.strokeStyle = O; nc.lineWidth = 2.6; nc.stroke(); nc.strokeStyle = CREAM; nc.lineWidth = 1.2; nc.stroke();
        nc.beginPath(); nc.arc(x, y - s * 1.5, s * 0.42, 0, TAU); nc.fillStyle = [PINK, SKY, LEMON, LILAC][(rnd() * 4) | 0]; nc.fill(); nc.strokeStyle = O; nc.lineWidth = 1.6; nc.stroke();
        nc.beginPath(); nc.arc(x, y - s * 1.5, s * 0.2, 0, Math.PI * 1.4); nc.strokeStyle = CREAM; nc.lineWidth = 1.4; nc.stroke();
      } else {   // a little cupcake
        nc.beginPath(); nc.moveTo(x - s * 0.4, y - s * 0.5); nc.lineTo(x + s * 0.4, y - s * 0.5); nc.lineTo(x + s * 0.3, y); nc.lineTo(x - s * 0.3, y); nc.closePath(); nc.fillStyle = [LILAC, LEMON, SKY][(rnd() * 3) | 0]; nc.fill(); nc.strokeStyle = O; nc.lineWidth = 1.5; nc.stroke();
        nc.beginPath(); nc.arc(x, y - s * 0.5, s * 0.46, Math.PI, 0); nc.closePath(); nc.fillStyle = CREAM; nc.fill(); nc.stroke();
        nc.beginPath(); nc.arc(x, y - s * 1.05, s * 0.13, 0, TAU); nc.fillStyle = CHERRY; nc.fill();
      }
    }
    const hh = Math.round(H * 0.12), haze = A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR);
      gr.addColorStop(0, "rgba(255,236,244,0)"); gr.addColorStop(0.4, "rgba(255,236,244,.55)"); gr.addColorStop(1, "rgba(255,236,244,0)");
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    const span = (f, k) => { let v = k > 0 ? -1e9 : 1e9; for (let x = 0; x <= w; x += 3) v = k > 0 ? Math.max(v, f(x)) : Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => {
      y0 = Math.max(0, Math.floor(y0 - 3)); y1 = Math.min(h, Math.ceil(y1 + 3));
      const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -y0 * DPR); return { img: out, y: y0, h: y1 - y0 };
    };
    const layers = [crop(far, span(farTop, -1), h), crop(mid, span(midTop, -1), h), crop(near, Math.min(nearMin, span(nearTop, -1)), h)];
    // cotton-candy clouds: round puffy pink and lilac clouds (up high you're among them)
    // (baked CLOUD_H tall, the puffs moved down CLOUD_Y: the top puff used to poke out of the canvas and was cut flat)
    const puffy = (cw, col) => A.bake(Math.ceil(cw * DPR), Math.ceil(cw * CLOUD_H * DPR), (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.translate(0, cw * CLOUD_Y);
      const blobs = [[0.25, 0.62, 0.2], [0.45, 0.45, 0.26], [0.68, 0.55, 0.22], [0.82, 0.7, 0.14], [0.14, 0.75, 0.12]];
      c.beginPath(); for (const [x, y, r] of blobs) { c.moveTo(cw * x + cw * r, cw * 0.5 * y); c.arc(cw * x, cw * 0.5 * y, cw * r, 0, TAU); }
      c.fillStyle = col; c.fill();
      c.strokeStyle = "rgba(170,100,140,.45)"; c.lineWidth = Math.max(1, cw * 0.012);
      for (const [x, y, r] of blobs) { c.beginPath(); c.arc(cw * x, cw * 0.5 * y, cw * r, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); }
      c.beginPath(); c.ellipse(cw * 0.4, cw * 0.5 * 0.35, cw * 0.08, cw * 0.03, -0.3, 0, TAU); c.fillStyle = "rgba(255,255,255,.7)"; c.fill();
    }, 1);
    sky = { key: W + "x" + H + "x" + DPR, grad, layers, w, h, haze, hh,
      sun: SC.sunArt(H * 0.4 * DPR / 200),
      clouds: [0, 1, 2, 3].map((k) => { const cw = W * [0.12, 0.15, 0.2, 0.26][k]; return { img: puffy(cw, ["#ffd3e6", "#ecd9ff", "#ffe0ec", "#f3e3ff"][k]), w: cw }; }) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000; DPRn = DPR;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    const R = window.__racer, me = R && R.player && R.player();
    if (me && TR) { const s = TR.at(me.z); alt += (s.alt - alt) * 0.05; }
    g.drawImage(sky.grad, 0, 0, sky.grad.width, (horizon + 20) * DPR, -20, -20, W + 40, horizon + 20);
    const sr = H * 0.2, sunX = mod(W * 0.78 - skyX * 0.05, W * 1.6) - W * 0.3;
    g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.28 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
    // the far clouds (up high, more of them, and the nearer ones drift down past you as you climb)
    for (let i = 0; i < 5; i++) {
      const farC = i < 3, cl = sky.clouds[farC ? i % 2 : 2 + (i % 2)], cw = cl.w, sp = farC ? 0.05 : 0.12;
      const x = mod(i * W * 0.53 + 60 - skyX * sp + t * (farC ? 3 : 6), W + cw * 2) - cw;
      const y = horizon * (farC ? 0.08 + (i % 3) * 0.1 : 0.04 + (i % 2) * 0.15) + alt * horizon * (farC ? 0.35 : 0.75);
      g.globalAlpha = farC ? 0.92 : 1; g.drawImage(cl.img, px(x, DPR), px(y, DPR), cl.img.width / DPR, cl.img.height / DPR);
    }
    g.globalAlpha = 1;
    KIT().birds(g, W, H, horizon + alt * horizon * 0.5, t, skyX, 2, "rgba(120,80,110,.6)");
    // the far view sinks as you climb the cake: you rise above the gumdrop hills and the frosting peaks
    const sink = alt * sky.h * 0.85, hy = horizon - sky.h + 2;
    [0.08, 0.2, 0.4].forEach((sp, li) => {
      const L = sky.layers[li], off = px(mod(-skyX * sp, sky.w), DPR), dy = sink * (0.45 + li * 0.4);
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, hy + L.y + dy, sky.w, L.h); }
      if (li >= 1) farCake(g, W, H, horizon, t, skyX, li);
    });
    g.fillStyle = groundFar(); g.fillRect(-20, horizon, W + 40, H - horizon + 20);
    // up high: a soft mist of cotton candy far below, round the foot of the view
    if (alt > 0.05) { g.globalAlpha = alt * 0.85; g.drawImage(sky.clouds[3].img, px(mod(-skyX * 0.3, W * 1.4) - W * 0.4, DPR), horizon - sky.clouds[3].w * (0.22 + 0.55 * 2 * CLOUD_Y), sky.clouds[3].w * 2.2, sky.clouds[3].w * 0.55 * 2 * CLOUD_H); g.drawImage(sky.clouds[2].img, px(mod(-skyX * 0.3 + W * 0.7, W * 1.4) - W * 0.4, DPR), horizon - sky.clouds[2].w * (0.2 + 0.6 * 2 * CLOUD_Y), sky.clouds[2].w * 2.4, sky.clouds[2].w * 0.6 * 2 * CLOUD_H); g.globalAlpha = 1; }
  }
  const groundFar = () => (alt > 0.15 ? "#ffd9e8" : "#ffc9da");
  function drawHaze(g, W, H, horizon) { if (sky) g.drawImage(sky.haze, -20, horizon - H * 0.035, W + 40, sky.hh); }
  const KIT = () => window.SCENE.kit;
  // the cake mountain far off: it stands on the horizon from the start of the lap, growing as you come, and slides over to
  // the foot of the spiral's road as you near it; it fades away as you start up it (you're on it), and comes back as you
  // reach the village again
  const FC = { x: null, h: 0, b: 0, t: 0, near: false };
  function farCake(g, W, H, horizon, t, skyX, layer) {
    const R = window.__racer, me = R && R.player && R.player();
    if (!me || !TR || !SPR || !SPR.cakefar) return;
    const st = TR.stretch, N = TR.N, i = TR.at(me.z).i, dA = mod(st.spiral - i, N);
    if ((dA < 400) !== (layer === 2)) return;   // far off it stands behind the near frosting rise; close up, in front of it
    let a;
    if (i >= st.spiral && i < st.home) a = 0;
    else if (i >= st.home) a = clamp((i - st.home) / 80, 0, 1);
    else a = clamp(dA / 30, 0, 1);
    if (a <= 0.01) { FC.x = null; return; }
    const farX = mod(W * 0.62 - skyX * 0.05, W * 1.6) - W * 0.3;
    const th = dA > 205 ? horizon * (0.7 + 0.3 * clamp(1 - (dA - 205) / 1000, 0, 1)) : horizon * lerp(2.5, 1, ((dA / 205) ** 1.5)), wid0 = th * CF.w / CF.h;
    const w = clamp((420 - dA) / 220, 0, 1);
    // (bgfix: Jaime saw it jump sideways like the high castle and the Great Tree. The target switched from "the middle"
    // to "on the road" in one step at 205 pieces out, with no speed limit on the chase: now the road's pull blends in
    // smoothly and the glide is speed-limited)
    let tx = farX, tb = horizon + th * 0.03;
    if (w > 0) {   // close: it stands on the road where the spiral starts, just to the left of it
      const s = TR.segs[(i + Math.min(dA, 205)) % N], ok = s.p1.camera.z > 1, pull = clamp((300 - dA) / 120, 0, 1);
      const road = ok ? clamp(s.p1.screen.x - wid0 * 0.22, -W * 0.6, W * 1.6) : W * 0.45;
      tx = lerp(farX, lerp(W * 0.45, road, pull), w * (0.5 + 0.5 * pull));
      if (ok && dA < 205) tb = lerp(tb, Math.max(horizon, s.p1.screen.y), w * pull);
    }
    const dt = clamp(t - FC.t, 0, 0.2); FC.t = t;
    if (FC.x == null || dt === 0 || (w === 0 && Math.abs(tx - FC.x) > W * 0.9)) { FC.x = tx; FC.h = th; FC.b = tb; }   // (the far drift wraps off-screen)
    else { const lim = W * (w > 0 ? 0.22 : 0.5) * dt, k = Math.min(1, dt * 3); FC.x += clamp((tx - FC.x) * Math.min(1, dt * (w > 0 ? 2 : 6)), -lim, lim); FC.h += (th - FC.h) * k; FC.b += (tb - FC.b) * k; }
    const hgt = FC.h, wid = hgt * CF.w / CF.h, base = FC.b + alt * sky.h * 0.6, x0 = FC.x - wid / 2, y0 = base - hgt, u = wid / CF.w;
    if (x0 > W || x0 + wid < 0) return;
    g.globalAlpha = a;
    g.drawImage(A.pick(SPR.cakefar, wid * 1.5), px(x0, 1), px(y0, 1), wid, hgt);
    // the candles flicker, the cherry gleams
    for (const [fx, fy] of CF.flames) flame(g, x0 + fx * u, y0 + fy * u, 26 * u, t, fx);
    const q = Math.sin(t * 1.3); if (q > 0.4) { const r = (30 + 60 * (q - 0.4)) * u; g.drawImage(SPR.dtw, x0 + (CF.c[0] - 30) * u - r, y0 + (CF.c[1] + 10) * u - r, r * 2, r * 2); }
    g.globalAlpha = 1;
  }
  // a candle flame: a teardrop of gold with an orange heart, flickering, a soft glow round it
  function flame(g, x, y, s, t, ph) {
    if (s < 1) return;
    const f = 1 + Math.sin(t * 13 + ph) * 0.12 + Math.sin(t * 21 + ph * 2) * 0.08, sw = Math.sin(t * 7 + ph) * s * 0.12;
    g.fillStyle = "rgba(255,226,140,.35)"; g.beginPath(); g.arc(x, y - s * 0.9, s * 1.6, 0, Math.PI * 2); g.fill();
    const tear = (k, col) => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - s * 0.55 * k, y - s * 0.3 * k, x + sw, y - s * 1.7 * f * k); g.quadraticCurveTo(x + s * 0.55 * k, y - s * 0.3 * k, x, y); g.closePath(); g.fillStyle = col; g.fill(); };
    tear(1, "#ffc93c"); tear(0.55, "#ff8a3c");
    if (s > 4) { g.lineWidth = Math.max(1, s * 0.12); g.strokeStyle = O; tear(1, "#ffc93c"); g.stroke(); tear(0.55, "#ff8a3c"); }
  }

  // ---------- the road ----------
  const PINKG = ["#ffc2d6", "#ffb8cf"], CUSTARD = ["#ffe39c", "#ffdc8a"], CRUMB = ["#eebf84", "#e6b578"], SNOW = ["#fff4f6", "#ffe5ee"],
    FOOTG = ["#f7d7b8", "#f1cdab"], ROAD = ["#dcb59c", "#d3aa90"], KERB = ["#ff6f91", "#fffaf3"], PAINT = "#fffaf3",
    PLANK = ["#ecbb76", "#e2ae68"], BEAM = "#b07c48", CHOCR = ["#8f5638", "#83492e"], CARAR = ["#f4a845", "#eb9b38"], BANK = "#b8805a";
  const GROUND = { village: PINKG, gumdrop: CUSTARD, river: CRUMB, wafer: CRUMB, foot: FOOTG, summit: SNOW, ramp: SNOW, ski: SNOW, slopes: SNOW };
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath();
    g.fill();
  }
  function band(g, x1, y1, w1, x2, y2, w2, side, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 + side * w1 * a, y1); g.lineTo(x1 + side * w1 * b, y1); g.lineTo(x2 + side * w2 * b, y2); g.lineTo(x2 + side * w2 * a, y2); g.closePath(); g.fill();
  }
  // the chocolate river: flowing bands (they slide along with time), a biscuit-crumb bank at its edge, creamy swirls
  const flow = (i, C) => C[mod(Math.floor(i / 3 - now * 4), 2)];
  function river(g, x1, y1, w1, x2, y2, w2, side, r, i) {
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    band(g, x1, y1, w1, x2, y2, w2, side, r[0] - 0.14, r[0], BANK);
    band(g, x1, y1, w1, x2, y2, w2, side, r[0], r[0] + o * 2, O);
    band(g, x1, y1, w1, x2, y2, w2, side, r[0] + o * 2, r[1], flow(i, CHOCR));
    if (mod(i, 7) === 0) band(g, x1, y1, w1, x2, y2, w2, side, r[0] + 0.5 + mod(i * 0.37, 1.5), r[0] + 0.9 + mod(i * 0.37, 1.5), "rgba(255,235,215,.45)");
  }
  // a few sprinkles lying on the frosting ground, fixed to their road piece
  function groundSprinkles(g, s, x1, y1, w1, x2, y2, w2) {
    if (y1 - y2 < 1.2 || w1 < 30) return;
    for (let k = 0; k < 4; k++) {
      const u = 1.25 + mod(s.i * 0.61 + k * 1.37, 3.2), sd = (s.i + k) % 2 ? 1 : -1, x = lerp(x1, x2, 0.5) + sd * u * lerp(w1, w2, 0.5), y = lerp(y1, y2, 0.5), L = Math.max(1.5, w1 * 0.035);
      g.fillStyle = SPR_COLS[(s.i * 3 + k) % 5]; g.fillRect(x - L / 2, y - Math.max(0.8, (y1 - y2) * 0.25), L, Math.max(0.8, (y1 - y2) * 0.35));
    }
  }
  // Mr. Picky round 1 (picky-f): the ground's texture (it read as flat pink, custard and white). Rows three pieces deep
  // of colour-blocked frosting patches in each zone's sweet colours, and on them piped frosting rosettes, sprinkles,
  // cookie crumbs and chocolate chips (the crumb and wafer banks), sugar sparkles on the snow. Patches stay inside their
  // own piece (as js/scenery-volcano.js), stop short of the chocolate river, and are skipped far off.
  // (the patches are gathered by colour and filled once per colour per piece: far cheaper than a fill each)
  const BATCH = new Map();
  const BKEYS = [], BLISTS = [];   // (the same batches in the same order, walked without making entry pairs each frame: the heat pass)
  // (tune-up) each batch is a growing Float64Array with a count, kept from frame to frame: an emptied plain array lets
  // its storage go and grows it again (and boxes its numbers), which made the dessert's ground the most garbage per frame
  function qpoly(x1, y1, x2, y2, x3, y3, x4, y4, col) {
    let L = BATCH.get(col); if (!L) { BATCH.set(col, (L = { a: new Float64Array(256), n: 0 })); BKEYS.push(col); BLISTS.push(L); }
    if (L.n + 8 > L.a.length) { const b = new Float64Array(L.a.length * 2); b.set(L.a); L.a = b; }
    const a = L.a, n = L.n; a[n] = x1; a[n + 1] = y1; a[n + 2] = x2; a[n + 3] = y2; a[n + 4] = x3; a[n + 5] = y3; a[n + 6] = x4; a[n + 7] = y4; L.n = n + 8;
  }
  function flush(g) { for (let b = 0; b < BKEYS.length; b++) { const col = BKEYS[b], L = BLISTS[b], a = L.a, n = L.n; if (!n) continue; g.fillStyle = col; g.beginPath(); for (let k = 0; k < n; k += 8) { g.moveTo(a[k], a[k + 1]); g.lineTo(a[k + 2], a[k + 3]); g.lineTo(a[k + 4], a[k + 5]); g.lineTo(a[k + 6], a[k + 7]); g.closePath(); } g.fill(); L.n = 0; } }
  function quad(g, x1, y1, w1, x2, y2, w2, pa, pb, ua, ub, col) {
    const ya = lerp(y1, y2, pa), yb = lerp(y1, y2, pb), xa = lerp(x1, x2, pa), xb = lerp(x1, x2, pb), wa = lerp(w1, w2, pa), wb = lerp(w1, w2, pb);
    qpoly(xa + ua * wa, ya, xa + ub * wa, ya, xb + ub * wb, yb, xb + ua * wb, yb, col);
  }
  const hsh = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  const sh = (q) => 0.25 + 0.75 * Math.sin(Math.PI * q);
  const FT = {
    pink: { tones: ["#ffd6e4", "#ff9fbf", "#ffe6ee", "#f78fb2", "#ffc0d6", "#fff2f6"], rose: "#ffeef4", roseD: "#f27aa8" },
    custard: { tones: ["#fff0bc", "#f5c766", "#fff7d8", "#efbd58", "#ffe39a"], rose: "#fffaf0", roseD: "#e8b04a" },
    crumb: { tones: ["#f7d3a0", "#d9a062", "#fbe2bc", "#cf9456", "#efc48a"], crumbs: true },
    foot: { tones: ["#fde6d0", "#ecc09a", "#fff1e4", "#e6b48c"], rose: "#fffaf3", roseD: "#e6b48c" },
    snow: { tones: ["#ffffff", "#ffe3ee", "#fff5e6", "#efe2ff", "#e2f3ff", "#ffeaf3"], rose: "#ffffff", roseD: "#f0c8d8", sugar: true },
  };
  const FTZ = { village: FT.pink, gumdrop: FT.custard, river: FT.crumb, wafer: FT.crumb, foot: FT.foot, summit: FT.snow, ski: FT.snow, slopes: FT.snow };
  function groundTex(g, s, x1, y1, w1, x2, y2, w2, W, P) {
    const dy = y1 - y2; if (dy < 0.9) return;
    const i = s.i, row = Math.floor(i / 3), ri = i % 3;
    const uL = (x1 + 20) / Math.max(1, w1), uR = (W - x1 + 20) / Math.max(1, w1);
    for (let sd = -1; sd <= 1; sd += 2) {
      const rv = sd > 0 ? s.rivR : s.rivL, uMax = Math.min(sd < 0 ? uL : uR, 8, rv ? rv[0] - 0.2 : 99);
      let u = 1.22 + hsh(row * 3.7 + sd) * 0.4, k = 0;
      while (u < uMax && k < 9) {
        const h = hsh(row * 13.1 + k * 7.7 + sd * 3.3), wid = (0.5 + h * 1.1) * (1 + u * 0.16), a = u, b = Math.min(u + wid, uMax);
        u += wid; k++;
        if (hsh(row * 5.3 + k * 2.1 + sd) < 0.36) continue;
        const ua = sd < 0 ? -b : a, ub = sd < 0 ? -a : b;
        const qa = ri / 3, qb = (ri + 1) / 3, inA = (b - a) * (1 - sh(qa)) * 0.5, inB = (b - a) * (1 - sh(qb)) * 0.5;
        qpoly(x1 + (ua + inA) * w1, y1, x1 + (ub - inA) * w1, y1, x2 + (ub - inB) * w2, y2, x2 + (ua + inB) * w2, y2, P.tones[(h * 97 | 0) % P.tones.length]);
        if (dy < 1.3) continue;
        const c = (ua + ub) / 2, hw = (ub - ua) / 2;
        if (P.rose && h > 0.8 && ri === 1) {   // a piped frosting rosette: a ring, a lighter middle, a dot on top
          const hr = Math.min(0.4, hw * 0.45);
          quad(g, x1, y1, w1, x2, y2, w2, 0, 1, c - hr, c + hr, P.roseD);
          quad(g, x1, y1, w1, x2, y2, w2, 0.1, 0.9, c - hr * 0.78, c + hr * 0.78, P.rose);
          quad(g, x1, y1, w1, x2, y2, w2, 0.35, 0.65, c - hr * 0.3, c + hr * 0.3, P.roseD);
        } else if (P.crumbs && h > 0.7) for (let j = 0; j < 3; j++) {   // cookie crumbs and chocolate chips
          const q = hsh(row * 9 + k * 5 + j * 1.7 + ri), cc = lerp(ua, ub, 0.12 + q * 0.76), r2 = 0.04 + q * 0.04, pa = 0.1 + hsh(q * 77 + j) * 0.45;
          quad(g, x1, y1, w1, x2, y2, w2, pa, pa + 0.4, cc - r2, cc + r2, j === 0 ? CHOCD : j === 1 ? BISCD : BISCL);
        } else if (h > 0.25) for (let j = 0; j < 2; j++) {   // sprinkles (and sugar sparkles on the snow)
          const q = hsh(row * 7 + k * 3 + j * 1.3 + ri), cc = lerp(ua, ub, 0.12 + q * 0.76), r2 = 0.03 + q * 0.03, pa = 0.1 + hsh(q * 91 + j) * 0.45;
          quad(g, x1, y1, w1, x2, y2, w2, pa, pa + 0.35, cc - r2, cc + r2, P.sugar && j ? "#ffffff" : SPR_COLS[(j * 2 + k + row) % 5]);
        }
      }
    }
    flush(g);
  }
  let padAt = new Map();
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone, k5 = Math.floor(i / 5) % 2;
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    if (s.deck) {   // the bridge: the caramel gorge flowing right across underneath, biscuit planks, a gold rail line
      g.fillStyle = flow(i, CARAR); g.fillRect(0, y2, W, y1 - y2);
      if (mod(i, 5) === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 + mod(i * 0.41, 3), 2.5 + mod(i * 0.41, 3), "rgba(255,236,190,.6)");
      pair(g, x1, y1, w1, x2, y2, w2, 1.2, 1.28, BEAM);
      pair(g, x1, y1, w1, x2, y2, w2, 1.28, 1.28 + o, O);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.2, PLANK[(i + 1) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.05, "#e0405a");
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, PLANK[i % 2]);
      if (i % 2 === 0) poly(g, x1 - w1, y1, x1 + w1, y1, x1 + w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), x1 - w1, y1 - Math.max(0.6, (y1 - y2) * 0.12), BISCD);
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, "rgba(255,250,243,.85)");
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    if (z === "spiral") {   // round the cake: the sky far below on the right, the cake's sponge on the left, a frosting ledge
      const T = TIERS[s.tier];
      g.fillStyle = mistCol(s.alt, k5); g.fillRect(0, y2, W, y1 - y2);
      band(g, x1, y1, w1, x2, y2, w2, -1, 1.12, 3.2, T.s[k5]);
      band(g, x1, y1, w1, x2, y2, w2, 1, 1.12, 1.34, CREAM);
      band(g, x1, y1, w1, x2, y2, w2, 1, 1.34, 1.34 + o, O);
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.12, KERB[Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.12, 1.12 + o, O);
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, ROAD[Math.floor(i / 3) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
      if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
      window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
      return;
    }
    const G = GROUND[z] || PINKG;
    g.fillStyle = G[k5]; g.fillRect(0, y2, W, y1 - y2);
    if (FTZ[z]) groundTex(g, s, x1, y1, w1, x2, y2, w2, W, FTZ[z]);
    if (z === "slopes" || z === "ski" || z === "summit" || z === "village") groundSprinkles(g, s, x1, y1, w1, x2, y2, w2);
    if (s.rivR) river(g, x1, y1, w1, x2, y2, w2, 1, s.rivR, i);
    if (s.rivL) river(g, x1, y1, w1, x2, y2, w2, -1, s.rivL, i);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, z === "slopes" || z === "ski" || z === "summit" || z === "ramp" ? "#f3dcd2" : "#f2a6bf");
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, O);
    const startLine = i === START || i === START + 1;
    if (z === "ramp") {   // the meringue ramp: white swirled meringue, a gold lip at the top
      const lip = TR && i === TR.stretch.lip;
      poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, lip ? GOLD : (i % 2 ? "#fffaf6" : "#f6ebe6"));
      if (!lip) {   // (audit 2026-12-25: washed out) piped ridges swaying side to side, toasted golden edges, a soft pink shade by the kerbs
        pair(g, x1, y1, w1, x2, y2, w2, 0.78, 1, i % 2 ? "#f6e2da" : "#efd6cd");
        const wv = Math.sin(i * 0.55) * 0.08;
        pair(g, x1, y1, w1, x2, y2, w2, 0.2 + (i % 3) * 0.15 + wv, 0.3 + (i % 3) * 0.15 + wv, "#efd5ca");
        if (i % 4 === 0) pair(g, x1, y1, w1, x2, y2, w2, 0.86, 0.95, "#f2cf9c");
        if (i % 6 === 3) poly(g, x1 - w1 * 0.08, y1, x1 + w1 * 0.08, y1, x2 + w2 * 0.06, y2, x2 - w2 * 0.06, y2, "#f7dcc8");
      }
      return;
    }
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    puddles(g, s, x1, y1, w1, x2, y2, w2);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
    pads(g, s, x1, y1, w1, x2, y2, w2);
  }
  // up the spiral: the ground beyond the railing fades into the pink-lilac mist far below
  const MIST = [["#ffd2e2", "#ffcade"], ["#f3dcff", "#eed4fc"]];
  const mistCol = (a, k) => MIST[a > 0.5 ? 1 : 0][k];
  // a chocolate puddle on the road: a glossy brown patch with a lighter rim and a shine, lying across a few road pieces
  function puddles(g, s, x1, y1, w1, x2, y2, w2) {
    const L = TR && TR.obstacles && TR.obstacles.list; if (!L) return;
    const z0 = s.i * TR.SEG, z1 = z0 + TR.SEG;
    for (const o of L) {
      if (o.kind !== "puddle" || !o.on) continue;
      const zs = o.z - o.len / 2;
      let a = (z0 - zs) / o.len, b = (z1 - zs) / o.len;
      if (b <= 0 || a >= 1) { const LEN = TR.LEN; a = (z0 + LEN - zs) / o.len; b = (z1 + LEN - zs) / o.len; if (b <= 0 || a >= 1) { a = (z0 - LEN - zs) / o.len; b = (z1 - LEN - zs) / o.len; if (b <= 0 || a >= 1) continue; } }
      const sh = (u) => Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.35);   // round, plump ends
      const ua = clamp(a, 0, 1), ub = clamp(b, 0, 1), pa = (ua - a) / (b - a), pb = (ub - a) / (b - a);
      const ya = lerp(y1, y2, pa), yb = lerp(y1, y2, pb), xa = lerp(x1, x2, pa), xb = lerp(x1, x2, pb), wa = lerp(w1, w2, pa), wb = lerp(w1, w2, pb);
      const ha = o.w * 0.5 * sh(ua), hb = o.w * 0.5 * sh(ub);
      const wob = 0.04 * Math.sin(now * 2 + o.ph + s.i);
      poly(g, xa + (o.x - ha - 0.03) * wa, ya, xa + (o.x + ha + 0.03) * wa, ya, xb + (o.x + hb + 0.03) * wb, yb, xb + (o.x - hb - 0.03) * wb, yb, O);
      poly(g, xa + (o.x - ha) * wa, ya, xa + (o.x + ha) * wa, ya, xb + (o.x + hb) * wb, yb, xb + (o.x - hb) * wb, yb, CHOC);
      poly(g, xa + (o.x - ha * 0.82) * wa, ya, xa + (o.x + ha * 0.82) * wa, ya, xb + (o.x + hb * 0.82) * wb, yb, xb + (o.x - hb * 0.82) * wb, yb, CHOCD);
      poly(g, xa + (o.x - ha * 0.55 + wob) * wa, ya, xa + (o.x - ha * 0.2 + wob) * wa, ya, xb + (o.x - hb * 0.2 + wob) * wb, yb, xb + (o.x - hb * 0.55 + wob) * wb, yb, "rgba(255,226,200,.45)");
    }
  }
  // the boost pads: a raspberry pad, cream chevrons lighting up one after another
  const PADC = [GOLD, PINK, SKY, LILAC];
  function pads(g, s, x1, y1, w1, x2, y2, w2) {
    const list = padAt.get(s.i); if (!list) return;
    for (const { p, k } of list) {
      const P = (pc, off) => [lerp(x1, x2, pc) + (p.x + off) * lerp(w1, w2, pc), lerp(y1, y2, pc)];
      const q = (pa, pb, xa, xb, col) => { const a = P(pa, xa), b = P(pa, xb), c = P(pb, xb), d = P(pb, xa); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], col); };
      const hw = 0.26, e = Math.max(0.012, 0.9 / Math.max(1, w1));
      q(0, 1, -hw - e, hw + e, O);
      q(k === 0 ? 0.06 : 0, k === p.len - 1 ? 0.94 : 1, -hw, hw, "#d8366a");
      const lit = Math.floor(now * 9) % p.len === k;
      g.fillStyle = lit ? "#fffbe6" : PADC[k % 4]; g.beginPath();
      [[-0.17, 0.12], [0, 0.55], [0.17, 0.12], [0.17, 0.42], [0, 0.88], [-0.17, 0.42]].forEach(([u, v], n) => { const pt = P(v, u); n ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.closePath(); g.fill();
    }
  }

  // ---------- the cables (drawn from the sprite pass, far to near) ----------
  const LIQ = "#e0405a", HANG = "#ff8aa6";
  let cT = -1; const prev = [];
  function cable(g, sp, sx, sy, ww, clip, t, draw, SP) {
    const Wv = g.canvas.width / DPRn, LWX = Wv * 0.011;   // (art round 3: no gigantic cables right by the camera)
    if (t !== cT) { cT = t; prev.length = 0; }
    const B = TR.bridges[sp.b], rw = ww * 1300 / WW[sp.kind], vk = ww / WW[sp.kind], P = prev[sp.b];
    if (!sp.tower && !sp.anchor && rw < 4 && sp.n % 6 !== 1) return;
    if (sp.tower) {   // the towers fade out smoothly as you pass under them (no pop)
      const a = nearFade(sp, 3, 9);
      if (a > 0) { g.globalAlpha = a; draw(SP.dtower, sx, sy, ww, clip); g.globalAlpha = 1; }
    }
    const wob = !sp.tower && !sp.anchor ? Math.sin(t * 1.4 + sp.n * 0.25) * 40 : 0;
    const off = B.cx * rw, yT = sy - (sp.h + wob) * vk, yR = sy - B.rail * vk, xl = sx - off, xr = sx + off;
    const clipIt = clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPRn + 40, clip + 20); g.clip(); }
    g.lineCap = "round"; const fadeA = Math.max(0, Math.min(1, (Wv * 2.4 - rw) / (Wv * 1.1))); if (fadeA <= 0) { if (clipIt) g.restore(); return; } g.globalAlpha = fadeA;   // fades out over the last few road pieces
    if (!sp.tower && !sp.anchor && rw > 2.5) {   // the hangers: thin liquorice laces
      g.beginPath(); g.moveTo(xl, sy); g.lineTo(xl, yT); g.moveTo(xr, sy); g.lineTo(xr, yT);
      g.strokeStyle = HANG; g.lineWidth = Math.min(Math.max(0.7, rw * 0.022), LWX); g.stroke();
    }
    if (P) {   // the main cables: fat red liquorice with a brown outline
      const lw = Math.min(Wv * 0.0062, Math.max(1.2, (rw + P.rw) / 2 * 0.07));
      g.beginPath(); g.moveTo(P.xl, P.yT); g.lineTo(xl, yT); g.moveTo(P.xr, P.yT); g.lineTo(xr, yT);
      g.strokeStyle = O; g.lineWidth = Math.min(lw + Math.max(1, lw * 0.6), LWX); g.stroke();
      g.strokeStyle = LIQ; g.lineWidth = Math.min(lw, LWX); g.stroke();
      if (!sp.tower && !P.tower) {   // the hand rail: a rolled wafer
        g.beginPath(); g.moveTo(P.xl, P.yR); g.lineTo(xl, yR); g.moveTo(P.xr, P.yR); g.lineTo(xr, yR);
        g.strokeStyle = O; g.lineWidth = Math.min(Math.max(1.2, rw * 0.05), LWX); g.stroke(); g.strokeStyle = WAFER; g.lineWidth = Math.min(Math.max(0.8, rw * 0.032), LWX); g.stroke();
      }
    }
    if (!sp.tower && !sp.anchor && rw > 2) for (const x of [xl, xr]) { g.beginPath(); g.moveTo(x, sy); g.lineTo(x, yR); g.strokeStyle = BISCD; g.lineWidth = Math.min(Math.max(0.8, rw * 0.03), LWX); g.stroke(); }
    if (sp.anchor) for (const x of [xl, xr]) draw(SP.danchor, x, sy, rw * 520 / 1300, clip);
    if (!sp.tower && !sp.anchor && sp.n % 8 === 3 && rw > 3) {   // a gumdrop hanging off the cable here and there, swaying
      const s = Math.max(3, rw * 0.12), sw = Math.sin(t * 1.6 + sp.n) * s * 0.15;
      for (const x of [xl, xr]) {
        g.beginPath(); g.moveTo(x, yT); g.lineTo(x + sw, yT + s * 0.6); g.strokeStyle = HANG; g.lineWidth = Math.min(Math.max(0.8, s * 0.06), LWX); g.stroke();
        g.drawImage(A.pick(SPR.gball, s * DPRn), x + sw - s / 2, yT + s * 0.5, s, s);
      }
    }
    g.globalAlpha = 1; if (clipIt) g.restore();
    prev[sp.b] = { xl, xr, yT, yR, rw, tower: !!sp.tower };
  }

  // ---------- moving things by the road (returns true if it drew the sprite itself) ----------
  // how far ahead of you a sprite's road piece is (negative: just behind, still in view)
  function ahead(sp) {
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR || sp.seg == null) return 999;
    const d = mod(sp.seg - TR.at(me.z).i, TR.N); return d > TR.N / 2 ? d - TR.N : d;
  }
  // a big piece close to the camera eases out over a few road pieces instead of vanishing in one frame
  const nearFade = (sp, d0, d1) => clamp((ahead(sp) - d0) / (d1 - d0), 0, 1);
  function sway(g, m, sx, sy, w, clip, k) {
    const h = w * m[0].height / m[0].width;
    if (sy - h > clip || w < 1.5 || sx + w < 0 || sx - w > g.canvas.width / DPRn) return;
    const clipIt = clip < sy; if (clipIt) { g.save(); g.beginPath(); g.rect(sx - w * 2, sy - h * 2, w * 4, clip - sy + h * 2); g.clip(); }
    g.save(); g.translate(sx, sy); g.transform(1, 0, k, 1, 0, 0); g.drawImage(A.pick(m, w * DPRn), -w / 2, -h, w, h); g.restore();
    if (clipIt) g.restore();
  }
  function puffAt(g, x, y, r, a) { g.globalAlpha = a; g.drawImage(SPR.ppuff, x - r, y - r * 0.87, r * 2, r * 1.75); g.globalAlpha = 1; }
  function steam(g, x, y, s, t, ph, n) {   // steam curling up out of a mug or a pot, rising, swelling and fading
    for (let j = 0; j < (n || 3); j++) { const q = mod(t * 0.45 + j / (n || 3) + ph, 1); puffAt(g, x + Math.sin(q * 5 + j + ph) * s * 0.4, y - q * s * 3.2, s * (0.35 + q * 0.7), 0.85 * (1 - q)); }
  }
  // (fence sweep) roadside fences run ALONG the road's edge, post to post (js/scenery.js KIT.fence), not as pictures facing you
  const FENCES = { mfence: { kinds: ["mfence"], W: 900, h: 300, pw: 130, post: CREAM, cap: "round", capC: TOAST, every: 3, rails: [[245, 26, PINK, 40], [124, 26, PINK, 40]] },
    frail: { kinds: ["frail"], W: 900, h: 360, pw: 70, post: PINK, cap: "ball", capC: [LEMON, SKY], every: 3, rails: [[325, 36, CREAM, 40], [190, 36, CREAM, 40]] } };
  // (r3-d2, Jaime: "the cakes... it's all a bunch of like flat images kind of lined up together") the spiral's inside
  // wall of cake as ONE continuous wall round the climb (SCENE.kit.wall): sponge with cream layers and jam, a piped
  // cream border with berries, frosting dripping over the top; drawn piece to piece in the road's own perspective.
  // (heights in world units from the ground: the old panel's px from its foot x 3.83)
  // (Jaime 2026-12-27: the cake wall "is meant to feel very tall", but its top sat low on the screen with the sky over
  // it, so it looked cut off) the wall now stands UP more panels tall: the sponge and cream layers carry on up, a
  // piped border with berries rings each panel, and the frosting drips over the new top, far up the screen
  const UP = 2, CKU = 2300 / 600, CKH = (y) => (800 - y) * CKU, TOPY = -800 * UP, CKT = (y) => CKH(y + TOPY);   // CKT: a height on the top panel
  const hh = (n) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); };
  const CAKEW = {
    // (r3-d3) the cake's detail, at a scale that never streaks: thin layer lines along each layer's edges, round crumb
    // holes and berry bits, short sprinkles: round or short marks placed IN the piece, sized by its middle (never stretched)
    // (r3-d3: Jaime: up close the cakes were "a wall of brown") the piped borders are back as ropes of round cream
    // swirls like the old art: how many swirls a piece is set by how long the piece is ON SCREEN, so they always
    // overlap into one rope, each one round (sized by the wall's height there), never squeezed or stretched
    rope(g, q, y, r, u1, u2, col, lw) {
      const a = q(0, CKH(y)), b = q(1, CKH(y)), len = Math.hypot(b[0] - a[0], b[1] - a[1]), rm = r * CKU * Math.max(u1, u2);
      if (rm < 1.2) return;
      const n = Math.min(70, Math.max(1, Math.ceil(len / (rm * 1.3))));
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, [x, yy] = q(t, CKH(y)), rr = r * CKU * lerp(u1, u2, t);
        g.beginPath(); g.arc(x, yy, rr, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
        if (rr > 4) { g.beginPath(); g.arc(x + rr * 0.08, yy + rr * 0.05, rr * 0.5, 0.4, Math.PI * 1.7); g.strokeStyle = "rgba(160,100,90,.5)"; g.lineWidth = Math.max(0.7, lw * 0.7); g.stroke(); } }
    },
    cherries(g, sp, q, u1, u2, T, lw) {   // cherries sat on the upper rope and along the top, round, sized by height
      for (const [y, ry, m] of CAKEW.berryRows) { const a = q(0, CKH(y)), b = q(1, CKH(y)), len = Math.abs(b[0] - a[0]), rm = ry * CKU * Math.max(u1, u2), n = Math.max(1, Math.min(6, Math.round(len / (rm * 6))));
        if (n === 1 && sp._seg % m) continue;
        for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, [x, yy] = q(t, CKH(y)), r = ry * CKU * lerp(u1, u2, t); if (r < 1.2) continue;
          g.beginPath(); g.arc(x, yy, r, 0, Math.PI * 2); g.fillStyle = T.berry; g.fill(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
          if (r > 4) { g.beginPath(); g.arc(x - r * 0.35, yy - r * 0.35, r * 0.25, 0, Math.PI * 2); g.fillStyle = "rgba(255,255,255,.6)"; g.fill(); } } }
    },
    drips(g, sp, q, u1, u2, T, lw) {   // frosting drips hanging from the top, each one round-ended and sized by height (never by the piece's width)
      const a = q(0, CKT(66)), b = q(1, CKT(66)), len = Math.abs(b[0] - a[0]), rm = 34 * CKU * Math.max(u1, u2), n = Math.max(1, Math.min(8, Math.round(len / (rm * 3.2))));
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, [x, y] = q(t, CKT(66)), r = 34 * CKU * lerp(u1, u2, t), l = r * [2.6, 1.3, 3.4, 1.8, 2.9, 1.2, 2.2][(sp._seg * 3 + k) % 7]; if (r < 1 || y + l < 0) continue;
        g.beginPath(); g.moveTo(x - r, y - 1); g.lineTo(x - r, y + l - r); g.arc(x, y + l - r, r, Math.PI, 0, true); g.lineTo(x + r, y - 1); g.closePath(); g.fillStyle = T.top; g.fill();
        if (r > 2.5) { g.beginPath(); g.moveTo(x - r, y + 1); g.lineTo(x - r, y + l - r); g.arc(x, y + l - r, r, Math.PI, 0, true); g.lineTo(x + r, y + 1); g.strokeStyle = O; g.lineWidth = lw; g.stroke(); } }
    },
    detail(g, sp, q, um, lw, T) {
      const n = sp._seg, e = 0.004;
      g.strokeStyle = "rgba(90,50,40,.42)"; g.lineWidth = Math.max(0.8, 5 * um);
      g.beginPath(); for (let y = 150 + TOPY; y < 800; y += 200) for (const o of [0, 54]) { const a = q(-e, CKH(y + o)), b = q(1 + e, CKH(y + o)); if (a[1] < -1 && b[1] < -1) continue; g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } g.stroke();
      const r0 = (r) => r * CKU * um;
      for (const m of [1, 0]) {   // the crumb holes, then the light flecks (one fill each)
        g.beginPath();
        for (let k = 0; k < 16; k++) { if (!(k % 4) === !!m) continue; const t = hh(n * 13 + k), h = CKH(90 + TOPY + hh(n * 17 + k * 3) * (660 - TOPY)), [x, y] = q(t, h), r = r0(4 + 7 * hh(n + k * 7)); if (r < 0.8 || y < -r) continue;
          g.moveTo(x + r, y); g.ellipse(x, y, r, r * 0.7, 0, 0, Math.PI * 2); }
        g.fillStyle = m ? "rgba(90,50,40,.22)" : "rgba(255,255,255,.4)"; g.fill();
      }
      const SPR = ["#ff7fa8", "#7fd0ff", "#ffd86b", "#9be38d", "#c49bff"];
      for (let k = 0; k < 6; k++) { const t = hh(n * 29 + k * 5), h = CKH(120 + TOPY + hh(n * 31 + k) * (600 - TOPY)), [x, y] = q(t, h), l = r0(12), a = hh(n * 7 + k * 11) * Math.PI; if (l < 1) continue;
        g.strokeStyle = SPR[(n + k) % 5]; g.lineWidth = Math.max(0.8, l * 0.45); g.beginPath(); g.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    },
    // the sponge's layers, all the way up: each colour's bands of the piece go in ONE path and one fill (the taller wall
    // has three times the layers; one fill a colour keeps it as quick to draw as the short one was). parts: [[lo, hi, col]]
    // in panel px above each layer line; a band all above the top of the screen is left out
    layers(g, q, e, parts) {
      for (const [o1, o2, col] of parts) {
        let any = false; g.beginPath();
        for (let y = 150 + TOPY; y < 800; y += 200) {
          const a = q(-e, CKH(y + o1)), b = q(1 + e, CKH(y + o1)); if (a[1] < -1 && b[1] < -1) continue;
          const c = q(1 + e, CKH(y + o2)), d = q(-e, CKH(y + o2)); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); any = true;
        }
        if (any) { g.fillStyle = col; g.fill(); }
      }
    },
    // the berries: on the piped border at eye height, and along the very top in the frosting
    berryRows: [[524, 24, 2], [31 + TOPY, 26, 3]], ropes: [[560, 30], [780, 26]],
    kinds: ["cake0", "cake1", "cake2"], W: 2300, h: CKT(30), d: 260, style: "cake", gap: 8, every: 0, inset: 900,
    face: TIERS.map((T) => T.s[0]), top: TIERS.map((T) => T.top),
    tex(g, st, sp, P, u1, u2, h1) {
      const T = TIERS[sp._v || 0], q = (t, h) => P(t, h), e = st._e || 0, band = (ha, hb, col) => { const a = q(-e, ha), b = q(1 + e, ha); if (a[1] < -1 && b[1] < -1) return; const c = q(1 + e, hb), d = q(-e, hb);   // (a hair wider than the piece: no seams; a band all above the screen is skipped)
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fillStyle = col; g.fill(); };
      // (r3-d2 review: where a stretch runs nearly toward the camera (its near end much bigger than its far end) the
      // per-piece details stretched into streaks; there it is plain layers and a continuous piped band instead)
      const skew = u1 / Math.max(1e-6, u2), flat = skew > 1.1, um = (u1 + u2) / 2;
      // (the detail comes in at the same on-screen size as on the short wall: h0 is what the old wall's height would be here,
      // so a far piece is still plain sponge and the taller wall costs no more pieces' worth of drawing)
      const h0 = h1 * CKH(30) / st.h; if (h0 <= 5) return;
      const big = h0 > 60 && !flat;
      if (flat) {
        CAKEW.layers(g, q, e, [[40, 0, T.c], [54, 40, T.s[1]]]);
        const lw0 = Math.max(0.8, 5 * um);
        CAKEW.detail(g, sp, q, um, lw0, T);
        for (const [y, r] of CAKEW.ropes) { band(CKH(y + r * 0.6), CKH(y - r * 0.6), T.c === CREAM ? CREAM : PINKL); CAKEW.rope(g, q, y, r, u1, u2, T.c === CREAM ? CREAM : PINKL, lw0); }
        CAKEW.cherries(g, sp, q, u1, u2, T, lw0);
        band(CKT(30), CKT(66), T.top); CAKEW.drips(g, sp, q, u1, u2, T, lw0); return;
      }
      CAKEW.layers(g, q, e, big ? [[40, 0, T.c], [8, 0, "rgba(255,255,255,.35)"], [54, 40, T.s[1]]] : [[40, 0, T.c], [54, 40, T.s[1]]]);
      const lw = Math.max(0.8, 5 * um), r1 = (r) => r * CKU * um;
      if (big) CAKEW.detail(g, sp, q, um, lw, T);
      if (big) {   // the jam seeping down from a cream layer, now and then
        for (let y = 150 + TOPY; y < 800; y += 200) if (hh(sp._seg * 3 + y) < 0.35) { const t = 0.3 + 0.4 * hh(sp._seg + y), [x, yy] = q(t, CKH(y + 38)), r = r1(10), l = r1(20 + 30 * hh(sp._seg * 7 + y)); g.beginPath(); g.moveTo(x - r, yy); g.quadraticCurveTo(x, yy + l * 2, x + r, yy); g.closePath(); g.fillStyle = T.berry; g.fill(); }
        // the crumb
        g.fillStyle = T.s[1]; for (let k = 0; k < 3; k++) { const [x, y] = q(hh(sp._seg * 5 + k), CKH(80 + TOPY + hh(sp._seg * 9 + k) * (680 - TOPY))), r = r1(4); g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0, 0, Math.PI * 2); g.fill(); }
      }
      // the piped cream borders: a continuous rope of cream along the wall (outlined along its edges), with a swirl a piece
      // only where the piece is wide enough on screen for a round swirl (no squeezed ovals where the wall turns away)
      const wpx = Math.abs(q(1, 0)[0] - q(0, 0)[0]);
      for (const [y, r] of CAKEW.ropes) {
        band(CKH(y + r * 0.6), CKH(y - r * 0.6), T.c === CREAM ? CREAM : PINKL); CAKEW.rope(g, q, y, r, u1, u2, T.c === CREAM ? CREAM : PINKL, lw);
      }
      CAKEW.cherries(g, sp, q, u1, u2, T, lw);
      // the frosting over the top, one drip a piece (longer and shorter in turn)
      band(CKT(30), CKT(66), T.top);
      CAKEW.drips(g, sp, q, u1, u2, T, lw);
    } };
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind;
    if (FENCES[sp.kind]) return window.SCENE.kit.fence(g, sp, sx, sy, ww, clip, FENCES[sp.kind]);
    if (sp.kind === "cake0" || sp.kind === "cake1" || sp.kind === "cake2") { if (window.SCENE.kit.wall(g, sp, sx, sy, ww, clip, CAKEW) !== false) return true; }
    DPRn = DPR;
    if (k.startsWith("dp_bits")) { if (ww > 7) draw(SP[k], sx, sy, ww, clip); return true; }   // far off they'd be specks: skip them
    if (k === "dhang" || k === "danchor" || k === "dtower") { cable(g, sp, sx, sy, ww, clip, t, draw, SP); return true; }
    if (k === "dp_arch") {   // the donut arch over the road: easing in from the haze, its cherry twinkling; solid all the way as you drive under it (no see-through fade near you)
      const a = KIT().fade(sp); if (a <= 0) return true;
      g.globalAlpha = a; draw(SP["dp_arch" + (sp.v || 0)], sx, sy, ww, clip);
      const tw = SP.dtw, u = ww / DA.w, top = sy - ww * DA.h / DA.w;
      if (tw && ww > 60 && top < clip) { const cl = KIT().clipTo(g, clip); for (let j = 0; j < 3; j++) { const q = Math.sin(t * 1.9 + j * 2.1 + (sp.ph || 0)); if (q < 0.5) continue; const r = (40 + 70 * (q - 0.5)) * u, ang = Math.PI * (1.15 + j * 0.33); g.drawImage(tw, sx + Math.cos(ang) * (DA.R - 80) * u - r, top + (DA.cy + Math.sin(ang) * (DA.R - 80)) * u - r, r * 2, r * 2); } if (cl) g.restore(); }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "ctower") {   // the clock tower: the real time on its clock, the bell swinging, a pennant on top
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * CT.h / CT.w, top = sy - h, u = ww / CT.w;
      g.globalAlpha = a; draw(SP.ctower, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      KIT().clock(g, SP.dclk, sx + (CT.clock[0] - CT.w / 2) * u, top + CT.clock[1] * u, CT.clock[2] * u);
      const bw = 130 * u, sw = Math.sin(t * 2.4) * 0.35;
      g.save(); g.translate(sx + (CT.bell[0] - CT.w / 2) * u, top + CT.bell[1] * u); g.rotate(sw); g.drawImage(A.pick(SP.dbell, bw * 2), -bw / 2, 0, bw, bw * 130 / 120); g.restore();
      KIT().penAt(g, SP.dpen, Math.floor(t * 6 + 2), sx + 39 * u, top + 60 * u, u * 0.9);
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "lwmill") {   // the lollipop windmill: four lollipop sails turning
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * LW.h / LW.w, top = sy - h, u = ww / LW.w;
      g.globalAlpha = a; draw(SP.lwtower, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      const sr = 490 * u, im = A.pick(SP.lwsails, sr * 2 * DPR);
      g.save(); g.translate(sx + (LW.hub[0] - LW.w / 2) * u, top + LW.hub[1] * u); g.rotate(t * 0.5 + sp.ph); g.drawImage(im, -sr, -sr, sr * 2, sr * 2); g.restore();
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "falls") {   // the chocolate waterfall: light running down it, cream splashes at its foot, a marshmallow now and then
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * FALLS.h / FALLS.w, top = sy - h, u = ww / FALLS.w, x0 = sx - ww / 2;
      g.globalAlpha = a; draw(SP.falls, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      const fl = (FALLS.foot - FALLS.top) * u;
      for (let j = 0; j < 7; j++) {
        const q = mod(t * 0.9 + j / 7, 1), lx = x0 + (FALLS.x0 + 30 + (j * 37) % (FALLS.x1 - FALLS.x0 - 60)) * u, ly = top + FALLS.top * u + q * fl * 0.92;
        g.fillStyle = j % 2 ? "rgba(225,175,135,.9)" : "rgba(250,225,200,.75)"; rr(g, lx, ly, 26 * u, fl * 0.16, 13 * u); g.fill();
      }
      const mq = mod(t * 0.25, 1);   // a marshmallow going over the top and down
      if (mq < 0.7) { const p = mq / 0.7, mx = x0 + (FALLS.x0 + 100 + p * 60) * u, my = top + (FALLS.top - 10 + p * p * (FALLS.foot - FALLS.top)) * u, ms = 70 * u; g.save(); g.translate(mx, my); g.rotate(p * 5); g.drawImage(A.pick(SP.mallow0, ms * DPR), -ms / 2, -ms * 0.4, ms, ms * 0.75); g.restore(); }
      for (let j = 0; j < 7; j++) { const q = mod(t * 0.7 + j / 7, 1); puffAt(g, x0 + (560 + j * 60 + Math.sin(j * 2.3) * 40) * u, top + (FALLS.foot - 10 - q * 190) * u, (50 + q * 90) * u, 0.92 * (1 - q)); }
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "cherry" && cakeOK) return true;   // the summit has the Black Forest cake instead (the giant cherry is its stand-in)
    if (k === "dcake") {   // a Cake Stacks cake: easing in out of the haze, its topper twinkling
      const a = KIT().fade(sp); if (a <= 0 || !cakeOK) return true;
      const v = sp.v || 0, w = ww * (sp.sc || 1), u = w / DC.w, top = sy - w * DC.h / DC.w;
      g.globalAlpha = a; draw(SP["dcake" + v], sx, sy, w, clip);
      const tw = SP.dtw;
      if (tw && w > 40 && top < clip) {
        const cl = KIT().clipTo(g, clip), [cx, cy] = DC.at(20, v === 1 ? 1.1 : 2);
        for (let j = 0; j < 3; j++) {
          const q = Math.sin(t * 1.8 + j * 2.1 + (sp.ph || 0)); if (q < 0.55) continue;
          const r = w * (0.035 + 0.05 * (q - 0.55)), ox = [-0.07, 0.08, 0.0][j] * w, oy = [-0.02, 0.03, -0.07][j] * w;
          g.drawImage(tw, sx - w / 2 + cx * u + ox - r, top + cy * u + oy - r, r * 2, r * 2);
        }
        if (cl) g.restore();
      }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "cherry") {   // the giant cherry: a gleam sweeping round it, twinkles
      const a = KIT().fade(sp); if (a <= 0) return true;
      const h = ww * CH.h / CH.w, top = sy - h, u = ww / CH.w;
      g.globalAlpha = a; draw(SP.gcherry, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      const cx = sx + (CH.c[0] - CH.w / 2) * u, cy = top + CH.c[1] * u, r = CH.r * u;
      const ga = t * 0.7, gx = cx + Math.cos(ga) * r * 0.62, gy = cy + Math.sin(ga) * r * 0.35 - r * 0.2;
      if (Math.cos(ga) < 0.3) { g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.ellipse(gx, gy, r * 0.16, r * 0.08, -0.6, 0, Math.PI * 2); g.fill(); }
      const tw = SP.dtw;
      if (tw) for (let j = 0; j < 3; j++) { const q = Math.sin(t * 2 + j * 2.1); if (q < 0.5) continue; const s = r * (0.12 + 0.18 * (q - 0.5)); g.drawImage(tw, cx + [-0.55, 0.5, -0.1][j] * r - s, cy + [-0.5, -0.1, -0.78][j] * r - s, s * 2, s * 2); }
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "candle") {   // a birthday candle, its flame flickering
      const v = Math.floor(Math.abs(sp.ph * 7)) % 3, m = SP["candle" + v];
      draw(m, sx, sy, ww, clip);
      const h = ww * 500 / 120;
      if (sy - h < clip) flame(g, sx, sy - h * (452 / 500), ww * 0.2, t, sp.ph);
      return true;
    }
    if (k === "cocoa") {   // a mug of hot cocoa, steaming
      draw(SP.cocoa, sx, sy, ww, clip);
      const h = ww * 400 / 440, u = ww / 440;
      if (sy - h < clip && ww > 6) steam(g, sx - 10 * u, sy - h + 90 * u, 70 * u, t, sp.ph || 0, 3);
      return true;
    }
    if (k === "chouse0" || k === "chouse1" || k === "chouse2") {   // a cupcake house: smoke from its candle chimney
      draw(SP[k], sx, sy, ww, clip);
      const h = ww * 660 / 560, u = ww / 560;
      if (ww > 20 && sy - h < clip) KIT().smoke(g, sx + (CH_SMOKE[0] - 280) * u, sy - h + CH_SMOKE[1] * u, ww * 0.05, t, sp.ph || 0);
      return true;
    }
    if (k === "mallow") {   // a marshmallow bobbing in the chocolate river, drifting a little
      const b = Math.sin(t * 2 + sp.ph) * ww * 0.05, r = Math.sin(t * 1.3 + sp.ph) * 0.1, m = SP["mallow" + (sp.c || 0)];
      const h = ww * 150 / 200; if (sy - h > clip || ww < 1.5) return true;
      if (ww < 14) { draw(m, sx, sy + b, ww, clip); return true; }
      const clipIt = clip < sy; if (clipIt) { g.save(); g.beginPath(); g.rect(sx - ww * 2, sy - h * 3, ww * 4, clip - sy + h * 3); g.clip(); }
      g.save(); g.translate(sx, sy + b); g.rotate(r); g.drawImage(A.pick(m, ww * DPR), -ww / 2, -h, ww, h); g.restore();
      if (clipIt) g.restore();
      return true;
    }
    if (k === "lolly0" || k === "lolly1" || k === "lolly2") { sway(g, SP[k], sx, sy, ww, clip, Math.sin(t * 1.4 + sp.ph) * 0.06); return true; }
    if (k === "cane") { sway(g, SP.cane, sx, sy, ww, clip, Math.sin(t * 1.2 + (sp.ph || 0)) * 0.03); return true; }
    if (k === "flag0" || k === "flag1" || k === "flag2") { const fr = SP["dflag" + k[4] + "_" + mod(Math.floor(t * 6 + (sp.ph || 0)), 3)]; draw(fr, sx, sy, ww, clip); return true; }
    if (k === "topflag") { draw(SP["dflag0_" + mod(Math.floor(t * 7), 3)], sx, sy, ww, clip); return true; }
    if (k === "dbunt") {   // bunting over the road: swaying, and easing out as you pass under it
      const a = nearFade(sp, 1, 8); if (a <= 0) return true;
      g.globalAlpha = a; draw(SP["dbunt_" + mod(Math.floor(t * 6 + sp.ph), 3)], sx, sy, ww, clip); g.globalAlpha = 1;
      return true;
    }
    if (k === "cloudp") {   // a cotton-candy cloud drifting past at your height, up the spiral
      if (!sky) return true;
      const cl = sky.clouds[2 + ((sp.ph * 10) | 0) % 2], cw = ww, hgt = cw * 0.5, dx = Math.sin(t * 0.2 + sp.ph) * ww * 0.08;
      if (sy - hgt * 3 > clip) return true;
      g.globalAlpha = 0.95; g.drawImage(cl.img, sx - cw / 2 + dx, sy - hgt * 2.6 - cw * CLOUD_Y, cw, cw * CLOUD_H); g.globalAlpha = 1;
      return true;
    }
    return false;
  }
  // a gumball rolling across the road (js/track-dessert.js): a big shiny ball with its shadow, rolling and bouncing a
  // little; a chocolate puddle's splash when someone drives through it
  const GBALL = [RED, SKY, LEMON, LILAC, ORANGE];
  function obstacle(g, o, ox, oy, sc, clip, DPR, SP) {
    if (o.kind === "puddle") {
      if (!o.on) return;
      const rb = 1300 * o.w * sc;
      if (rb > 2 && oy - rb < clip) for (let j = 0; j < 3; j++) {   // slow glossy bubbles rising and popping on it
        const q = mod(now * 0.7 + j / 3 + o.ph, 1), bx = ox + (j - 1) * rb * 0.28, by = oy - rb * 0.04 - q * rb * 0.08, br = rb * (0.035 + q * 0.05);
        g.globalAlpha = q < 0.85 ? 1 : (1 - q) / 0.15; circ(g, bx, by, br); g.fillStyle = CHOCL; g.fill(); g.lineWidth = Math.max(1, br * 0.25); g.strokeStyle = O; g.stroke();
        circ(g, bx - br * 0.35, by - br * 0.35, br * 0.25); g.fillStyle = "rgba(255,240,225,.8)"; g.fill();
      }
      g.globalAlpha = 1;
      if (o.splash <= 0) return;
      const r = 300 * sc, q = 1 - o.splash; if (r < 1 || oy - r > clip) return;
      g.globalAlpha = o.splash; g.fillStyle = CHOC;
      for (let j = 0; j < 7; j++) { const a = Math.PI + j / 6 * Math.PI; circ(g, ox + (o.sx - o.x) * sc * 1300 + Math.cos(a) * r * (0.4 + q), oy + Math.sin(a) * r * (0.6 + q) * 0.8 - Math.sin(q * Math.PI) * r * 0.5, r * 0.11); g.fill(); }
      g.globalAlpha = 1;
      return;
    }
    if (o.kind !== "gumball") return;
    const r = 1300 * 0.3 * sc, hy = o.bounce * r * 0.35;
    if (r < 0.8 || oy - r * 2 - hy > clip + 2) return;
    const clipIt = clip < oy + 2;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, g.canvas.width / DPR + 40, clip + 20); g.clip(); }
    g.fillStyle = "rgba(90,40,40,.22)"; g.beginPath(); g.ellipse(ox, oy, r * (0.9 - o.bounce * 0.15), r * 0.18, 0, 0, Math.PI * 2); g.fill();
    const d = r * 2, im = A.pick(SP["gball" + o.c], d * DPR);
    g.save(); g.translate(ox, oy - hy - r); g.rotate(o.rot); g.drawImage(im, -r, -r, d, d); g.restore();
    // the shine stays on top as it rolls
    { const cy = oy - hy - r; g.fillStyle = "rgba(255,250,243,.85)"; g.beginPath(); g.arc(ox, cy, r * 0.7, Math.PI * 1.06, Math.PI * 1.44); g.arc(ox + r * 0.08, cy + r * 0.08, r * 0.6, Math.PI * 1.42, Math.PI * 1.08, true); g.closePath(); g.fill(); }
    if (clipIt) g.restore();
  }
  // (prop audit) a gumball: a round bright ball, a flat darker crescent of shade, a few sugar flecks; the one crisp
  // highlight crescent is drawn live on top, upper-left, so it stays put as it rolls
  const GBALLD = ["#cf3e3a", "#5aaedc", "#f0c040", LILACD, "#e8862a"];
  function gumball(c) {
    return bake(200, 200, (g) => {
      circ(g, 100, 100, 90); g.fillStyle = GBALL[c]; g.fill();
      g.save(); circ(g, 100, 100, 90); g.clip(); ell(g, 136, 136, 104, 96); g.fillStyle = GBALLD[c]; g.fill(); circ(g, 92, 92, 70); g.fillStyle = GBALL[c]; g.fill(); g.restore();
      for (const [x, y, r] of [[62, 104, 7], [112, 58, 6], [138, 118, 8], [92, 146, 5.5], [100, 96, 4.5]]) { circ(g, x, y, r); g.fillStyle = "rgba(255,250,243,.7)"; g.fill(); }
      circ(g, 100, 100, 90); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
    });
  }

  // ---------- atmosphere over the view: a sprinkle-snow drifting down ----------
  let fxSeed = 17; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const flakes = [];
  let last = 0, FLAKES = null;
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H;
    if (o.live) {
      while (flakes.length < 34) flakes.push({ x: rand() * W, y: -rand() * H, v: 22 + rand() * 30, ph: rand() * 6, s: H * (0.008 + rand() * 0.008), c: (rand() * 6) | 0, rot: rand() * 6, vr: (rand() - 0.5) * 4 });
      for (const p of flakes) {
        p.ph += dt * 1.5; p.rot += p.vr * dt; p.y += p.v * dt * (1 + o.speed * 0.6); p.x += (Math.sin(p.ph) * 16 - o.curve * o.speed * 120) * dt;
        if (p.y > H + 10 || p.x < -20 || p.x > W + 20) { p.y = -10; p.x = rand() * W; }
      }
    }
    for (const p of flakes) { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = 0.9; g.drawImage(FLAKES[p.c], -p.s, -p.s * 0.4, p.s * 2, p.s * 0.8); g.restore(); }
    g.globalAlpha = 1;
  }

  // ---------- the menu card's little picture ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.55); gr.addColorStop(0, "#7fc4f2"); gr.addColorStop(0.75, "#ffd6e6"); gr.addColorStop(1, "#ffe6c8"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.lineJoin = "round"; g.lineCap = "round";
      for (const [x, r, c] of [[0.1, 0.12, 0], [0.3, 0.09, 1], [0.86, 0.13, 2], [0.7, 0.08, 3]]) { g.beginPath(); g.ellipse(w * x, h * 0.55, w * r, h * r * 1.6, 0, Math.PI, 0); g.fillStyle = GUMS[c][0]; g.fill(); }
      g.fillStyle = PINKG[0]; g.fillRect(0, h * 0.54, w, h * 0.46);
      const m = SP.cakefar[0], mh = h * 0.72, mw = mh * m.width / m.height; g.drawImage(m, w * 0.5 - mw / 2, h * 0.6 - mh, mw, mh);
      g.fillStyle = KERB[0]; g.beginPath(); g.moveTo(w * 0.45, h * 0.6); g.lineTo(w * 0.55, h * 0.6); g.lineTo(w * 0.85, h); g.lineTo(w * 0.15, h); g.fill();
      g.fillStyle = ROAD[0]; g.beginPath(); g.moveTo(w * 0.465, h * 0.6); g.lineTo(w * 0.535, h * 0.6); g.lineTo(w * 0.8, h); g.lineTo(w * 0.2, h); g.fill();
      const c0 = SP.chouse0[0], cw = w * 0.2; g.drawImage(c0, w * 0.0, h * 0.8 - cw * c0.height / c0.width, cw, cw * c0.height / c0.width);
      const l = SP.lolly0[0], lw = w * 0.08; g.drawImage(l, w * 0.86, h * 0.75 - lw * l.height / l.width, lw, lw * l.height / l.width);
      for (let k = 0; k < 14; k++) { g.save(); g.translate(w * ((k * 0.37) % 1), h * ((k * 0.53) % 0.5)); g.rotate(k); g.fillStyle = SPR_COLS[k % 6]; g.fillRect(-2.5, -1, 5, 2); g.restore(); }
    }, 2);
  }

  function setTrack(T) {
    TR = T; flakes.length = 0; FC.x = null; alt = 0;
    padAt = new Map();
    for (const p of T.pads || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
  }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips, K = KIT();
    for (let v = 0; v < 3; v++) {
      SP["chouse" + v] = M(cupHouse(v)); SP["gum" + v] = M(gums(v)); SP["lolly" + v] = M(lolly(v)); SP["cone" + v] = M(cone(v));
      SP["cake" + v] = M(cakePanel(v)); SP["mallow" + v] = M(mallow(v)); SP["candle" + v] = M(candle(v));
      for (let f = 0; f < 3; f++) SP["dflag" + v + "_" + f] = M(K.pennant([PINK, SKY, LEMON][v], f));
    }
    for (let c = 0; c < 5; c++) SP["gball" + c] = M(gumball(c));
    SP.gball = SP.gball0;
    for (let f = 0; f < 3; f++) SP["dbunt_" + f] = M(bunting(f));
    SP.dpen = [SP.dflag0_0, SP.dflag0_1, SP.dflag0_2];
    SP.ctower = M(clockTower()); SP.dclk = M(K.clockFace(110)); SP.dbell = M(K.bellArt());
    SP.lwtower = M(lwTower()); SP.lwsails = M(lwSails());
    bakeCakes(SP);
    SP.falls = M(falls()); SP.cakefar = M(cakeFar());
    if (!cakeOK) SP.gcherry = M(giantCherry());   // only needed while the Black Forest cake isn't here
    SP.dtower = M(dtower()); SP.danchor = M(danchor());
    for (let v = 0; v < 2; v++) SP["wafer" + v] = M(waferWall(v));
    SP.ksign = M(signBoard("Cake Canyon", "the Cake Stacks cakes!", 420, 320, (g) => { cherry(g, 52, 64, 24, 4); cherry(g, 368, 64, 24, 4); }));
    SP.clamp = M(caneLamp()); SP.cane = M(cane()); SP.mfence = M(mfence()); SP.frail = M(frail()); SP.mering = M(meringue()); SP.cocoa = M(cocoa()); SP.macs0 = M(macs(0)); SP.macs1 = M(macs(2));
    SP.tsign1 = M(tsign(1)); SP.tsign2 = M(tsign(2));
    SP.dsign = M(signBoard("Dessert Mountain", "this way!", 420, 320, (g) => { cherry(g, 52, 68, 26, 4); cherry(g, 368, 68, 26, 4); }));
    SP.csign = M(signBoard("Up the cake!", "round and round", 340, 300, (g) => cherry(g, 170, 50, 18, 4)));
    SP.rsign = M(signBoard("Chocolate River", "and the falls", 380, 300, null));
    SP.jsign = M(signBoard("Meringue jump!", "hold on tight", 340, 300, null));
    SP.gsign = M(signBoard("Gumballs", "rolling ahead!", 320, 300, (g) => { circ(g, 160, 26, 20); fs(g, RED, 4); }));
    SP.dp_arch0 = M(donutArch(0)); SP.dp_arch1 = M(donutArch(1));
    SP.dp_pops = M(pops()); SP.dp_cookies = M(cookies()); SP.dp_donuts = M(donuts()); SP.dp_chocs = M(chocs());
    for (let v = 0; v < 4; v++) SP["dp_rose" + v] = M(rosette(v));
    for (let v = 0; v < 3; v++) SP["dp_bits" + v] = M(dbits(v));
    SP.ppuff = A.puff();
    SP.dtw = A.bake(40, 40, (g) => { window.SCENE.parts.twinkle(g, 20, 20, 17); fs(g, "#fffbe6", 3); });
    Object.assign(WORLD_W, { dp_arch: 6900, dp_pops: 640, dp_cookies: 900, dp_donuts: 760, dp_chocs: 900, dp_rose0: 720, dp_rose1: 720, dp_rose2: 720, dp_rose3: 720,
      dp_bits0: 680, dp_bits1: 680, dp_bits2: 680,
      chouse0: 2000, chouse1: 2000, chouse2: 2000, ctower: 2100, clamp: 420, dbunt: 3300, flag0: 520, flag1: 520, flag2: 520, topflag: 700, dsign: 1100,
      gum0: 900, gum1: 900, gum2: 900, lolly0: 900, lolly1: 840, lolly2: 880, cane: 420, cone0: 1000, cone1: 960, cone2: 1020, mfence: 900,
      lwmill: 2400, mallow: 520, cocoa: 1467, falls: 11000, rsign: 900, wafer0: 2300, wafer1: 2300,
      dtower: 4940, danchor: 1300, dhang: 1300, cake0: 2300, cake1: 2300, cake2: 2300, frail: 900, cloudp: 3600, tsign1: 1100, tsign2: 1100, csign: 850,
      cherry: 6400, dcake: 3000, ksign: 1100, candle: 300, macs0: 700, macs1: 700, mering: 700, jsign: 850, gsign: 800 });
    WW = WORLD_W; SPR = SP;
    FLAKES = SPR_COLS.map((c) => A.bake(20, 8, (g) => { rr(g, 1, 1, 18, 6, 3); g.fillStyle = c; g.fill(); g.strokeStyle = "rgba(122,78,50,.5)"; g.lineWidth = 1; g.stroke(); }, 1));
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card };
})();
