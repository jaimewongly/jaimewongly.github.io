/* Vine Weaver: the drawings. A greenhouse (glass, honey timber bars, ivy, a potting bench; the old brick wall is ?bg=brick), a wooden trellis of pegs on a plaster
 * panel, the vine (a tapered stem with heart leaves), knots, the bud, and the pieces of the win show.
 * Everything is flat SVG in the house plant style (house/js/plant-kit.js): one outline #7a4e32, no gradients.
 * window.VW_ART = { KNOT, knot, geo, wall, back, pegs, front, bud, vine, glows, hintMark, trail, winPieces, bloom, plantSvg, icon } */
(function () {
  "use strict";
  const INK = "#7a4e32";
  let K = null;
  const kit = () => K || (K = window.PLANT_KIT.hand({}));
  const n = (v) => +(+v).toFixed(1);
  const G = () => window.PLANT_KIT.G;
  // ?burst=new: the new climax burst on trial (a whirl of leaves and tendrils); read once at load, old petal ring by default
  const NEW_BURST = !/[?&]burst=old(&|$)/.test(location.search);   // Jaime chose the new burst 2026-12-30; ?burst=old shows the retired poof

  // ---------------------------------------------------------------- board geometry
  const S = 64, PADX = 46, PADT = 44, PADB = 92;
  function geo(P) {
    const X = (c) => PADX + c * S, Y = (r) => PADT + r * S;
    const W = PADX * 2 + (P.C - 1) * S, H = PADT + (P.R - 1) * S + PADB;
    const at = (i) => [X(i % P.C), Y((i / P.C) | 0)];
    const sc = P.start % P.C, right = sc === P.C - 1;
    const potX = X(sc) + (right ? -8 : 8), potY = Y(P.R - 1) + 38;
    return { S, X, Y, W, H, at, potX, potY, right };
  }

  // a polyline through P with rounded corners (radius r), as dense points (from the mock-up)
  function rounded(P, r) {
    const out = [P[0]];
    for (let i = 1; i < P.length - 1; i++) {
      const a = P[i - 1], b = P[i], c = P[i + 1];
      const d1 = Math.hypot(b[0] - a[0], b[1] - a[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
      const u1 = [(b[0] - a[0]) / d1, (b[1] - a[1]) / d1], u2 = [(c[0] - b[0]) / d2, (c[1] - b[1]) / d2];
      if (Math.abs(u1[0] * u2[1] - u1[1] * u2[0]) < 1e-3) { out.push(b); continue; }
      const rr = Math.min(r, d1 / 2, d2 / 2);
      const p0 = [b[0] - u1[0] * rr, b[1] - u1[1] * rr], p2 = [b[0] + u2[0] * rr, b[1] + u2[1] * rr];
      out.push(p0);
      for (let k = 1; k < 6; k++) { const t = k / 6, s = 1 - t; out.push([s * s * p0[0] + 2 * s * t * b[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * b[1] + t * t * p2[1]]); }
      out.push(p2);
    }
    out.push(P[P.length - 1]);
    return out;
  }

  // a heart-shaped leaf at p, pointing ang degrees, L long (the vine's own leaf)
  function heartLeaf(p, ang, L, g) {
    const k = kit(), a = ang * Math.PI / 180, e = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L];
    const m = [p[0] + Math.cos(a) * L * .5 + Math.sin(a) * L * .06, p[1] + Math.sin(a) * L * .5 - Math.cos(a) * L * .06];
    return k.leaf([p, m, e], L * .42, g[0], { shape: "heart", light: g[1], vein: g[2], veins: 3, tex: false });
  }
  const leafCol = (i) => { const g = G(); return [g.leaf, g.deep, g.lime, g.leaf][((i % 4) + 4) % 4]; };

  // ---------------------------------------------------------------- the wall behind everything
  // warm garden brick, ivy along the top corners, a potting bench at the foot with two plants on it
  function wall(w, h, plants) {
    const k = kit();
    let s = `<rect width="${w}" height="${h}" fill="#9c4f39"/>`;
    const bh = 17, bw = 38, cols = ["#b8664b", "#ad5d44", "#bf7152", "#b2614a"];
    for (let r = 0, y = 0; y < h; r++, y += bh) for (let x = -(r % 2) * bw / 2; x < w; x += bw) {
      const c = cols[Math.abs(Math.round(x * 3 + r * 7)) % 4];
      s += `<rect x="${n(x + 1.5)}" y="${y + 1.5}" width="${bw - 3}" height="${bh - 3}" rx="2.5" fill="${c}"/>`;
    }
    // a few worn bricks with a darker chip, for calm texture
    for (let i = 0; i < Math.round(w * h / 9000); i++) {
      const r = (i * 37) % Math.ceil(h / bh), x = ((i * 151) % Math.ceil(w / bw)) * bw - (r % 2) * bw / 2;
      s += `<path d="M${n(x + 6)},${r * bh + 6} q4,-2 8,1" fill="none" stroke="#9a4d38" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    const ivy = (pts, n0, flip) => {
      let o = k.stem(pts, 3.4, 2.2, "#5a7d3e"); const A = k.along(pts);
      for (let i = 1; i <= n0; i++) { const a = A.at(i / (n0 + 1)), side = i % 2 ? 1 : -1; o += heartLeaf(a.p, a.ang + side * 70 + (flip ? 10 : -10), 17 + (i % 3) * 3, i % 3 ? G().leaf : G().deep); }
      return o;
    };
    s += ivy([[-6, 116], [30, 108], [56, 128], [70, 168], [64, 210]], 7);
    s += ivy([[w + 6, 120], [w - 28, 104], [w - 56, 126], [w - 64, 170], [w - 54, 214], [w - 62, 250]], 8, 1);
    if (w > 700) s += ivy([[w * .3, -6], [w * .28, 30], [w * .31, 62], [w * .27, 90]], 5) + ivy([[w * .72, -6], [w * .74, 34], [w * .7, 70]], 4, 1);
    // the potting bench
    const by = h - 76;
    s += `<rect x="0" y="${by}" width="${w}" height="16" fill="#9b6a43"/><path d="M0,${by} H${w} M0,${by + 16} H${w}" stroke="${INK}" stroke-width="2.5"/>
          <path d="M8,${by + 8} H${w - 8}" stroke="#ad7b50" stroke-width="2" stroke-dasharray="40 26"/>
          <rect x="0" y="${by + 16}" width="${w}" height="80" fill="#7b4a33" opacity=".35"/>
          <rect x="22" y="${by + 16}" width="14" height="86" fill="#8a5c3a" stroke="${INK}" stroke-width="2.5"/><rect x="${w - 36}" y="${by + 16}" width="14" height="86" fill="#8a5c3a" stroke="${INK}" stroke-width="2.5"/>`;
    const spread = Math.min(w / 2 - 50, 330);
    (plants || []).slice(0, 2).forEach((id, i) => {
      const x = w / 2 + (i ? spread : -spread) + (i ? 2 : 0), ht = w > 700 ? 120 : 90;
      s += plantG(id, x, by + 2, ht);
    });
    return s;
  }

  // ---------------------------------------------------------------- backdrop options (?bg=a|b|c|d, 2026-12-30 try-out)
  // Each is a scene the trellis is fixed to, with the vine's own ivy climbing out from behind the board.
  // box = the board's rect on screen ({ x0, y0, x1, y1 }) so the climbers and fixings line up with it.
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const BG = {
    a: { page: "#a77a4c", theme: "#a77a4c" },   // honey stone garden wall
    b: { page: "#7db3ad", theme: "#b07a4c" },   // greenhouse glass
    c: { page: "#8cc3d6", theme: "#5f8f4e" },   // sunny pergola
    d: { page: "#33466a", theme: "#33466a" },   // dusk garden, fireflies
  };
  function climber(pts, nl, seed, w0) {
    if (!pts || pts.length < 2) return "";   // no room for this vine (a short sideways screen): leave it out
    const k = kit(); let o = k.stem(pts, w0 || 3.4, 2, "#5a7d3e"); const A = k.along(pts);
    for (let i = 1; i <= nl; i++) { const a = A.at(i / (nl + 1)), side = (i + seed) % 2 ? 1 : -1;
      o += heartLeaf(a.p, a.ang + side * 72, 15 + ((i + seed) % 3) * 3, leafCol(i + seed)); }
    return o;
  }
  // ivy coming up from behind the board's top corners and hugging its sides (the board is what it climbs)
  function boardIvy(w, h, box, top) {
    if (!box) return "";
    const { x0, y0, x1, y1 } = box, t = top == null ? 0 : top;
    let s = "";
    const up = (x, dir) => { const pts = []; for (let y = y0 + 24, i = 0; y > t - 10; y -= 34, i++) pts.push([x + dir * (i % 2 ? 16 : 2) + dir * i * 2.4, y]); return pts; };
    s += climber(up(x0 + 22, 1), 7, 0) + climber(up(x1 - 22, -1), 7, 1);
    // along each side, mostly hidden behind the frame, leaves peeking out
    const side = (x, dir, sd) => { const pts = []; for (let y = y1 - 10, i = 0; y > y0 + 10; y -= 40, i++) pts.push([x + dir * (i % 2 ? 4 : -6), y]); return pts; };
    s += climber(side(x0 + 2, -1, 0), 9, 2, 3) + climber(side(x1 - 2, 1, 1), 9, 3, 3);
    return s;
  }
  // the bench at the foot, with the last two plants found (style: wood | stone | lawn | dusk)
  function benchArt(w, h, plants, style, box) {
    let s = "";
    const by = h - 76;
    if (style === "lawn") {
      s += `<path d="M0,${by + 6} Q${w * .25},${by - 4} ${w * .5},${by + 4} T${w},${by} V${h} H0Z" fill="#7aa852" stroke="${INK}" stroke-width="2.5"/>`;
      for (let i = 0; i < w / 26; i++) { const x = i * 26 + rnd(i) * 12, y = by + 22 + rnd(i + 9) * (h - by - 30); s += `<path d="M${n(x)},${n(y)} l3,-7 l2,6 l3,-8 l2,9" fill="none" stroke="#5f8a40" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`; }
      [[w * .5 - 40, by + 40], [w * .5 + 18, by + 58]].forEach(([x, y]) => { s += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="26" ry="9" fill="#cdbb98" stroke="${INK}" stroke-width="2.2"/><path d="M${n(x - 14)},${n(y - 2)} q8,-4 16,-2" fill="none" stroke="#e0d2b2" stroke-width="2" stroke-linecap="round"/>`; });
    } else if (style === "stone") {
      s += `<rect x="0" y="${by}" width="${w}" height="18" fill="#c9a774" stroke="${INK}" stroke-width="2.5"/><path d="M8,${by + 6} H${w - 8}" stroke="#dcc08e" stroke-width="2" stroke-dasharray="54 30"/>
            <rect x="0" y="${by + 18}" width="${w}" height="${h - by}" fill="#8f6a46"/><path d="M0,${by + 18} H${w}" stroke="${INK}" stroke-width="2.5"/>`;
      for (let x = -20, i = 0; x < w; x += 62, i++) s += `<rect x="${x + 3 + (i % 2) * 10}" y="${by + 24}" width="54" height="22" rx="5" fill="#9e7850" stroke="${INK}" stroke-width="1.4" opacity=".8"/>`;
    } else {   // wood, glass (the greenhouse's honey-timber bench) or dusk
      const top = style === "dusk" ? "#6e4c3a" : "#9b6a43", leg = style === "dusk" ? "#5e4030" : "#8a5c3a", hi = style === "dusk" ? "#82604a" : "#ad7b50";
      s += `<rect x="0" y="${by}" width="${w}" height="16" fill="${top}"/><path d="M0,${by} H${w} M0,${by + 16} H${w}" stroke="${INK}" stroke-width="2.5"/>
          <path d="M8,${by + 8} H${w - 8}" stroke="${hi}" stroke-width="2" stroke-dasharray="40 26"/>
          <rect x="0" y="${by + 16}" width="${w}" height="80" fill="#3a2a22" opacity=".3"/>
          <rect x="22" y="${by + 16}" width="14" height="86" fill="${leg}" stroke="${INK}" stroke-width="2.5"/><rect x="${w - 36}" y="${by + 16}" width="14" height="86" fill="${leg}" stroke="${INK}" stroke-width="2.5"/>`;
    }
    const spread = Math.min(w / 2 - 50, 330);
    if (style === "glass" && box) {
      // the greenhouse floor plants stand where they can be seen: in the side margins beside the board when there is
      // room (tablets), else hard against the screen edges so they peek out round the legend chips (phones)
      const mL = box.x0, mR = w - box.x1, wide = Math.min(mL, mR) >= 80;
      const ht = wide ? Math.min(170, Math.max(120, Math.min(mL, mR) * 1.3)) : (w < 360 ? 84 : 96);
      const xs = wide ? [mL / 2, w - mR / 2] : [w < 360 ? 22 : 28, w - (w < 360 ? 22 : 28)];
      (plants || []).slice(0, 2).forEach((id, i) => { s += plantG(id, xs[i], by + 2, ht); });
      if (wide && window.HOUSE_PROPS) s += HOUSE_PROPS.svg("cactus", { x: Math.min(mL - 14, mL / 2 + ht * .42), y: by + 3, size: 44 }) + HOUSE_PROPS.svg("cactus", { x: Math.max(box.x1 + 14, w - mR / 2 - ht * .42), y: by + 3, size: 38, variant: 1 });
      return s;
    }
    (plants || []).slice(0, 2).forEach((id, i) => { s += plantG(id, w / 2 + (i ? spread : -spread), by + (style === "lawn" ? 12 : 2), w > 700 ? 120 : 90); });
    return s;
  }

  // a) an old honey-stone garden wall: irregular coursed stones, moss in a few joints
  function wallStone(w, h, plants, box) {
    let s = `<rect width="${w}" height="${h}" fill="#86603a"/>`;
    const tones = ["#b98a55", "#ad7f4c", "#c0945e", "#a97a48", "#b5875a"];
    for (let y = 0, r = 0; y < h; r++) {
      const rh = 30 + Math.round(rnd(r * 7) * 14);
      for (let x = -rnd(r * 3 + 1) * 46, j = 0; x < w; j++) {
        const sw = 46 + rnd(r * 31 + j * 7) * 48, c = tones[Math.floor(rnd(r * 13 + j * 5) * 5)];
        const dy = Math.round((rnd(r * 5 + j * 11) - .5) * 6);
        s += `<rect x="${n(x + 2.5)}" y="${y + 2.5 + Math.max(0, dy)}" width="${n(sw - 5)}" height="${rh - 5 - Math.abs(dy)}" rx="13" fill="${c}" stroke="${INK}" stroke-width="1.3"/>`;
        s += `<path d="M${n(x + 8)},${y + rh - 11} V${y + 9} H${n(x + sw * .55)}" fill="none" stroke="#c9a06c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`;
        if (rnd(r * 17 + j * 3) > .8) s += `<path d="M${n(x + 6)},${y + rh - 1} q5,-6 10,-1 q5,-5 10,1 q4,-4 7,1Z" fill="#7f9d4e" stroke="${INK}" stroke-width="1.2"/>`;
        x += sw;
      }
      y += rh;
    }
    return s + boardIvy(w, h, box) + benchArt(w, h, plants, "wood");
  }

  // b) a greenhouse wall: deep green glazing bars, arched panes, the garden outside, a potting bench
  function wallGlass(w, h, plants, box) {
    let s = `<rect width="${w}" height="${h}" fill="#7db3ad"/>`;
    // outside: clouds high up, a hedge and fruit trees low down
    [[w * .14, 122, 30], [w * .9, 128, 34]].forEach(([x, y, r]) => { s += `<path d="M${n(x - r)},${y} a${r * .5},${r * .42} 0 0 1 ${n(r * .8)},-${n(r * .3)} a${r * .5},${r * .55} 0 0 1 ${n(r * .9)},-${n(r * .1)} a${r * .4},${r * .4} 0 0 1 ${n(r * .5)},${n(r * .4)}Z" fill="#c6e0d8"/>`; });
    const hy = box ? box.y0 + 40 : h * .3;
    // fruit trees over the hedge in the side margins (when there are margins to see them in)
    if (box && Math.min(box.x0, w - box.x1) >= 70) [box.x0 / 2, w - (w - box.x1) / 2].forEach((x, i) => {
      const ty0 = hy - 70 - i * 14, r = Math.min(52, box.x0 * .45);
      s += `<rect x="${n(x - 5)}" y="${n(ty0)}" width="10" height="80" fill="#8a6a4a"/><circle cx="${n(x)}" cy="${n(ty0)}" r="${n(r)}" fill="#6aa56e"/><circle cx="${n(x - r * .5)}" cy="${n(ty0 + r * .25)}" r="${n(r * .62)}" fill="#6aa56e"/><circle cx="${n(x + r * .5)}" cy="${n(ty0 + r * .2)}" r="${n(r * .6)}" fill="#6aa56e"/>`;
      for (let j = 0; j < 7; j++) s += `<circle cx="${n(x + (rnd(j + i * 9) - .5) * r * 1.6)}" cy="${n(ty0 + (rnd(j + 30 + i * 9) - .55) * r * 1.1)}" r="4.2" fill="${i ? "#e8a33a" : "#e0705a"}"/>`;
    });
    s += `<path d="M0,${hy} ${Array.from({ length: Math.ceil(w / 40) + 1 }, (_, i) => `q20,-${16 + (i % 3) * 5} 40,0`).join(" ")} V${h} H0Z" fill="#5d9a72"/>`;
    // blossom dots and leaf ticks in the hedge
    for (let i = 0; i < w / 30 * Math.max(1, (h - hy) / 300); i++) { const x = 10 + (i * 30) % w + rnd(i + 70) * 14, y = hy + 10 + rnd(i + 80) * (h - hy - 100); s += `<circle cx="${n(x)}" cy="${n(y)}" r="3.6" fill="${["#f1dfbd", "#e8a3a0", "#f0c66a"][i % 3]}"/>`; }
    for (let i = 0; i < w / 26 * Math.max(1, (h - hy) / 300); i++) { const x = 6 + (i * 26) % w + rnd(i + 120) * 12, y = hy + 16 + rnd(i + 140) * (h - hy - 100); s += `<path d="M${n(x)},${n(y)} q5,-6 10,0" fill="none" stroke="#4d8762" stroke-width="2" stroke-linecap="round"/>`; }
    // glints on the glass
    for (let i = 0; i < w / 60; i++) { const x = 20 + i * 60 + rnd(i) * 20, y = 80 + rnd(i + 3) * 60; s += `<path d="M${n(x)},${n(y)} l12,-22 l5,0 l-12,22Z M${n(x + 10)},${n(y + 4)} l6,-11 l3,0 l-6,11Z" fill="#9ccbc4" opacity=".6"/>`; }
    // the iron-and-wood glazing: mullions, a transom, arches at the top
    const pitch = w < 520 ? 98 : 120, cols = Math.max(2, Math.round(w / pitch)), pw = w / cols, ty = 58;
    let bars = "";
    for (let i = 0; i <= cols; i++) bars += `<rect x="${n(i * pw - 6)}" y="-4" width="12" height="${h + 8}" rx="2" fill="#b07a4c" stroke="${INK}" stroke-width="2.2"/>`;
    for (let i = 0; i < cols; i++) bars += `<path d="M${n(i * pw + 6)},${ty + 10} Q${n(i * pw + pw / 2)},${ty - 50} ${n(i * pw + pw - 6)},${ty + 10}" fill="none" stroke="${INK}" stroke-width="11"/><path d="M${n(i * pw + 6)},${ty + 10} Q${n(i * pw + pw / 2)},${ty - 50} ${n(i * pw + pw - 6)},${ty + 10}" fill="none" stroke="#b07a4c" stroke-width="6.6"/>`;
    [ty + 10, h * .52].forEach((y) => { bars += `<rect x="-4" y="${n(y)}" width="${w + 8}" height="10" fill="#b07a4c" stroke="${INK}" stroke-width="2.2"/>`; });
    for (let i = 0; i <= cols; i++) bars += `<circle cx="${n(i * pw)}" cy="${ty + 15}" r="3" fill="#8a5a3a"/>`;
    s += bars;
    // brackets holding the trellis to the bars
    if (box) [box.x0 + 30, box.x1 - 30].forEach((x) => { s += `<rect x="${n(x - 9)}" y="${n(box.y0 - 26)}" width="18" height="36" rx="4" fill="#4a4a48" stroke="${INK}" stroke-width="2"/><circle cx="${n(x)}" cy="${n(box.y0 - 15)}" r="3" fill="#8a8478"/>`; });
    return s + boardIvy(w, h, box) + benchArt(w, h, plants, "glass", box);
  }

  // c) a sunny garden: sky, a clipped hedge with roses, a wooden pergola the trellis hangs from, the lawn
  function wallPergola(w, h, plants, box) {
    const k = kit();
    let s = `<rect width="${w}" height="${h}" fill="#8cc3d6"/>`;
    [[w * .86, 112, 40], [w * .5, 20, 30]].forEach(([x, y, r]) => { s += `<path d="M${n(x - r)},${y} a${r * .5},${r * .42} 0 0 1 ${n(r * .8)},-${n(r * .3)} a${r * .5},${r * .55} 0 0 1 ${n(r * .9)},-${n(r * .1)} a${r * .4},${r * .4} 0 0 1 ${n(r * .5)},${n(r * .4)}Z" fill="#f4eedc" stroke="${INK}" stroke-width="2"/>`; });
    const hy = box ? Math.max(110, box.y0 - 104) : h * .2;
    s += `<path d="M-4,${hy} ${Array.from({ length: Math.ceil(w / 34) + 1 }, (_, i) => `q17,-${12 + (i % 2) * 6} 34,0`).join(" ")} V${h} H-4Z" fill="#4f8a55" stroke="${INK}" stroke-width="2.5"/>`;
    for (let i = 0; i < w / 34; i++) { const x = 8 + i * 34 + rnd(i) * 14, y = hy + 14 + rnd(i + 5) * 60, c = ["#d9574a", "#e88a7a", "#e8a33a", "#f1dfbd"][i % 4]; s += `<circle cx="${n(x)}" cy="${n(y)}" r="4.6" fill="${c}" stroke="${INK}" stroke-width="1.4"/><circle cx="${n(x)}" cy="${n(y)}" r="1.6" fill="#7a4e32" opacity=".5"/>`; }
    for (let i = 0; i < w / 30; i++) { const x = 12 + i * 30 + rnd(i + 2) * 14, y = hy + 8 + rnd(i + 11) * 80; s += `<path d="M${n(x)},${n(y)} q5,-6 10,0" fill="none" stroke="#3f7550" stroke-width="2" stroke-linecap="round"/>`; }
    s += benchArt(w, h, [], "lawn");
    // the pergola: two posts, a beam with shaped ends, rafter ends on top
    const bm = box ? box.y0 - 22 : h * .25, pL = box ? Math.max(4, box.x0 - 22) : 6, pR = box ? Math.min(w - 22, box.x1 + 4) : w - 24;
    const wood = "#b07a4c", woodL = "#c8935f";
    [pL, pR].forEach((x) => { s += `<rect x="${n(x)}" y="${n(bm)}" width="18" height="${n(h - 76 + 30 - bm)}" fill="${wood}" stroke="${INK}" stroke-width="2.5"/><path d="M${n(x + 5)},${n(bm + 22)} V${h - 60}" stroke="${woodL}" stroke-width="2.4" stroke-linecap="round"/>`; });
    for (let x = 14; x < w; x += 46) s += `<rect x="${x}" y="${n(bm - 16)}" width="13" height="18" fill="${wood}" stroke="${INK}" stroke-width="2"/>`;
    s += `<path d="M-6,${n(bm)} H${w + 6} V${n(bm + 16)} H-6Z" fill="${wood}" stroke="${INK}" stroke-width="2.5"/><path d="M6,${n(bm + 5)} H${w - 6}" stroke="${woodL}" stroke-width="2.4" stroke-dasharray="70 30" stroke-linecap="round"/>`;
    // the trellis hangs from the beam on two ropes
    if (box) [box.x0 + 34, box.x1 - 34].forEach((x) => { s += `<path d="M${n(x)},${n(bm + 14)} V${n(box.y0 + 14)}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${n(x)},${n(bm + 14)} V${n(box.y0 + 14)}" stroke="#d9bc86" stroke-width="2.6" stroke-linecap="round"/><circle cx="${n(x)}" cy="${n(bm + 10)}" r="4" fill="#d9bc86" stroke="${INK}" stroke-width="1.8"/>`; });
    // the vine winds round the posts and runs along the beam
    const wind = (x) => { const pts = []; for (let y = h - 70, i = 0; y > bm; y -= 26, i++) pts.push([x + 9 + (i % 2 ? 11 : -11), y]); pts.push([x + 9, bm + 4]); return pts; };
    s += climber(wind(pL), 14, 0, 3.2) + climber(wind(pR), 14, 1, 3.2);
    const beamV = []; for (let x = -6, i = 0; x < w + 10; x += 30, i++) beamV.push([x, bm + (i % 2 ? 2 : 14)]);
    s += climber(beamV, Math.round(w / 22), 2, 3);
    // a few leaves hanging down off the beam
    for (let x = 30; x < w - 20; x += 70) s += k.stem([[x, bm + 14], [x + 4, bm + 30], [x - 2, bm + 46]], 2.2, 1.4, "#5a7d3e") + heartLeaf([x - 2, bm + 44], 95, 15, leafCol(x));
    const spread = Math.min(w / 2 - 50, 330), by = h - 76;
    (plants || []).slice(0, 2).forEach((id, i) => { s += plantG(id, w / 2 + (i ? spread : -spread), by + 12, w > 700 ? 120 : 90); });
    return s;
  }

  // d) a dusk garden: an evening sky, a stone garden wall, lanterns on a line, fireflies
  function wallDusk(w, h, plants, box) {
    let s = `<rect width="${w}" height="${h}" fill="#33466a"/>`;
    for (let i = 0; i < w * h / 7000; i++) { const x = rnd(i) * w, y = rnd(i + 50) * h * .35, r = 1.4 + rnd(i + 9) * 1.4; s += `<path d="M${n(x)},${n(y - r * 2)} L${n(x + r * .5)},${n(y - r * .5)} L${n(x + r * 2)},${n(y)} L${n(x + r * .5)},${n(y + r * .5)} L${n(x)},${n(y + r * 2)} L${n(x - r * .5)},${n(y + r * .5)} L${n(x - r * 2)},${n(y)} L${n(x - r * .5)},${n(y - r * .5)}Z" fill="#f3dca0"/>`; }
    // the old garden wall, its coping, darker stones
    const wy = box ? Math.max(150, box.y0 - 60) : h * .25;
    s += `<path d="M${n(w < 500 ? w - 40 : w * .64)},${w < 500 ? 80 : 40} a17,17 0 1 0 20,23 a13,13 0 1 1 -20,-23Z" fill="#f4e6cf" stroke="${INK}" stroke-width="2"/>`;
    s += `<rect x="0" y="${n(wy)}" width="${w}" height="${n(h - wy)}" fill="#4f4a62"/>`;
    for (let y = wy + 18, r = 0; y < h; r++) {
      const rh = 30 + Math.round(rnd(r * 7) * 12);
      for (let x = -rnd(r * 3 + 1) * 40, j = 0; x < w; j++) { const sw = 46 + rnd(r * 31 + j * 7) * 44, c = ["#6c6680", "#625c78", "#746d86", "#5d5873"][Math.floor(rnd(r * 13 + j * 5) * 4)];
        s += `<rect x="${n(x + 2)}" y="${n(y + 2)}" width="${n(sw - 4)}" height="${rh - 4}" rx="8" fill="${c}" stroke="#3a344c" stroke-width="1.3"/>`; x += sw; }
      y += rh;
    }
    s += `<rect x="-4" y="${n(wy - 4)}" width="${w + 8}" height="22" rx="6" fill="#857c95" stroke="${INK}" stroke-width="2.5"/><path d="M8,${n(wy + 2)} H${w - 8}" stroke="#9d95ad" stroke-width="2.4" stroke-dasharray="50 22" stroke-linecap="round"/>`;
    // a line of hanging lanterns between two poles above the wall
    const ly = 60, sag = 22, pts = [];
    for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push([t * w, ly + Math.sin(t * Math.PI) * sag]); }
    s += `<path d="M${pts.map((p) => `${n(p[0])},${n(p[1])}`).join(" L")}" fill="none" stroke="#2a2438" stroke-width="2"/>`;
    const nL = w > 700 ? 9 : 4;
    for (let i = 0; i < nL; i++) { const t = (w > 700 ? .1 : .22) + (w > 700 ? .8 : .56) * i / (nL - 1), x = t * w, y = ly + Math.sin(t * Math.PI) * sag;
      s += window.HOUSE_PROPS ? HOUSE_PROPS.svg("lantern", { x, y: y + 36, size: 36, variant: 2 }) : `<circle cx="${n(x)}" cy="${n(y + 18)}" r="8" fill="#f3c766" stroke="${INK}" stroke-width="2"/>`; }
    // fireflies
    for (let i = 0; i < w * h / 6000; i++) { const fr = 1.6 + rnd(i + 700) * 1.8; const x = rnd(i + 200) < .5 ? rnd(i + 400) * 26 : w - rnd(i + 400) * 26, y = 170 + rnd(i + 300) * (h - 170); s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(fr * 2.6)}" fill="#f6dd7a" opacity=".2"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(fr)}" fill="#f8e48e"/>`; }
    return s + boardIvy(w, h, box, wy) + benchArt(w, h, plants, "dusk");
  }
  function scene(bg, w, h, plants, box) {
    if (bg === "a") return wallStone(w, h, plants, box);
    if (bg === "b") return wallGlass(w, h, plants, box);
    if (bg === "c") return wallPergola(w, h, plants, box);
    if (bg === "d") return wallDusk(w, h, plants, box);
    return wall(w, h, plants);
  }

  // ---------------------------------------------------------------- plants (the Conservatory collection)
  // a plant from PLANTS (house/js/plants.js) or, while the collection files are still on their way, the plant study
  function plantBox(id) {
    const p = window.PLANTS && window.PLANTS.get(id);
    if (p && p.box) return p.box;
    if (window.PLANT_STUDY && window.PLANT_STUDY.list.some((q) => q.id === id)) return window.PLANT_STUDY.box(id);
    return null;
  }
  function plantInner(id, mini) {
    try {
      const p = window.PLANTS && window.PLANTS.get(id);
      if (p && p.box) return window.PLANTS.draw(id, { mini: !!mini });
      if (window.PLANT_STUDY && window.PLANT_STUDY.list.some((q) => q.id === id)) return window.PLANT_STUDY.inner(id, !!mini);
    } catch (e) { /* a plant that can't draw shows nothing */ }
    return "";
  }
  // a plant standing on y, centred on x, ht tall (inside another SVG)
  function plantG(id, x, y, ht) {
    const b = plantBox(id); if (!b) return "";
    const kk = ht / b[1];
    return `<g transform="translate(${n(x - b[0] * kk / 2)},${n(y - b[1] * kk)}) scale(${kk.toFixed(4)})">${plantInner(id, false)}</g>`;
  }
  // a whole <svg> of a plant fitting w x h
  function plantSvg(id, w, h, mini) {
    const b = plantBox(id); if (!b) return "";
    return `<svg viewBox="0 0 ${b[0]} ${b[1]}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${plantInner(id, mini)}</svg>`;
  }

  // ---------------------------------------------------------------- the trellis
  function slat(x1, y1, x2, y2) {
    return `<path d="M${x1},${y1} L${x2},${y2}" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/><path d="M${x1},${y1} L${x2},${y2}" stroke="#e2c394" stroke-width="3.6" stroke-linecap="round"/>`;
  }
  // the frame, the plaster panel, the cedar slats (gaps left out) and the pot's soil
  function back(P, g) {
    const k = kit(), { W, H, X, Y } = g, nC = P.C * P.R;
    let s = `<rect x="4" y="4" width="${W - 8}" height="${H - 8}" rx="18" fill="#8a5a3a" stroke="${INK}" stroke-width="3"/>
      <rect x="14" y="14" width="${W - 28}" height="${H - 28}" rx="11" fill="#f1dfbd" stroke="${INK}" stroke-width="2.5"/>`;
    s += k.clip(`M14,14 H${W - 14} V${H - 14} H14Z`, k.speckle(16, W - 16, 16, H - 16, 13, "#e4cca2", 1.3, .8));
    [[12, 12], [W - 12, 12], [12, H - 12], [W - 12, H - 12]].forEach(([x, y]) => { s += k.Co(x, y, 4, "#c9a26a", 1.8); });
    const gap = new Set((P.gaps || []).map(([a, b]) => a * nC + b));
    for (let r = 0; r < P.R; r++) for (let c = 0; c < P.C; c++) {
      const i = r * P.C + c;
      if (c < P.C - 1 && !gap.has(i * nC + i + 1)) s += slat(X(c), Y(r), X(c + 1), Y(r));
      if (r < P.R - 1 && !gap.has(i * nC + i + P.C)) s += slat(X(c), Y(r), X(c), Y(r + 1));
    }
    // a gap: the slat is sawn off short at both pegs, each stub ending in a dark nail head, and the plaster between
    // is clear (no fleck), so the missing slat reads at a glance
    (P.gaps || []).forEach(([a, b]) => {
      const pa = g.at(a), pb = g.at(b), dx = Math.sign(pb[0] - pa[0]), dy = Math.sign(pb[1] - pa[1]);
      const mx = (pa[0] + pb[0]) / 2, my = (pa[1] + pb[1]) / 2;
      s += `<rect x="${mx - (dx ? 18 : 9)}" y="${my - (dy ? 18 : 9)}" width="${dx ? 36 : 18}" height="${dy ? 36 : 18}" fill="#f1dfbd"/>`;
      [[pa, 1], [pb, -1]].forEach(([p, sg]) => {
        const ex = p[0] + dx * sg * 17, ey = p[1] + dy * sg * 17;
        s += `<path d="M${p[0]},${p[1]} L${ex},${ey}" stroke="${INK}" stroke-width="7.4" stroke-linecap="butt"/><path d="M${p[0]},${p[1]} L${ex - dx * sg * 1.2},${ey - dy * sg * 1.2}" stroke="#e2c394" stroke-width="3.6" stroke-linecap="butt"/>`
          + `<circle cx="${ex + dx * sg * 4}" cy="${ey + dy * sg * 4}" r="2.6" fill="${INK}"/>`;
      });
    });
    const pot = k.pot(g.potX, g.potY, 62, 40, "terracotta");
    g.pot = pot;
    s += pot.soil;
    return s;
  }
  // the pegs: a wooden knob each; knots get a twine tie with two loose ends
  function peg(x, y) {
    const k = kit();
    return `<circle cx="${x}" cy="${y + 2}" r="10" fill="#5a3a26" opacity=".18"/>` + k.Co(x, y, 9.5, "#8b5a3c", 2.4) + `<circle cx="${n(x - 2.4)}" cy="${n(y - 2.6)}" r="4.2" fill="#a8714b"/>`;
  }
  // a knot (Jaime 2026-12-30: no bigger than a plain peg). Two looks, picked by KNOT.style (?knot=1|2):
  //  1) the peg itself in twine tan, bound with a crossed twine wrap (the cross carries it without colour)
  //  2) a plain peg with a small twine bow tied on its side
  const KNOT = { style: 1 };   // K1 shipped (both reviewers 2026-12-30)
  const twine = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 2.4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#efd59a" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  function knot(x, y, style) {
    const st = style || KNOT.style, k = kit();
    if (st === 1) {
      return `<circle cx="${x}" cy="${y + 2}" r="10" fill="#5a3a26" opacity=".18"/>` + k.Co(x, y, 9.5, "#c08a3c", 2.4)
        + `<circle cx="${n(x - 2.4)}" cy="${n(y - 2.6)}" r="3.4" fill="#d6a456"/>`
        + twine(`M${n(x - 6.2)},${n(y - 6.2)} L${n(x + 6.2)},${n(y + 6.2)} M${n(x + 6.2)},${n(y - 6.2)} L${n(x - 6.2)},${n(y + 6.2)}`, 2.8);
    }
    const bx = x + 8, by = y - 1;
    return peg(x, y)
      + twine(`M${n(x + 3)},${n(y - 8.6)} A9 9 0 0 1 ${bx},${by}`, 2)
      + twine(`M${bx},${by} q7.5,-7.5 8.5,0 q-1,6 -8.5,0 M${bx},${by} q-7.5,-7.5 -8.5,0 q1,6 8.5,0 M${bx},${by} l-3,9 M${bx},${by} l4.5,8.5`, 2.2)
      + `<circle cx="${bx}" cy="${by}" r="2.8" fill="#efd59a" stroke="${INK}" stroke-width="1.5"/>`;
  }
  function pegs(P, g) {
    let s = "";
    for (let i = 0; i < P.C * P.R; i++) { if (i === P.end) continue; const [x, y] = g.at(i); s += peg(x, y); }
    (P.knots || []).forEach((i) => { const [x, y] = g.at(i); s += knot(x, y); });
    return s;
  }
  const front = (P, g) => g.pot ? g.pot.front : "";

  // ---------------------------------------------------------------- the bud and the bloom
  // the bud peg: a closed coral bud on its own little stalk, and the bloom it will open into, ghosted behind it
  function bud(P, g) {
    const k = kit(), [x, y0] = g.at(P.end), y = y0 - 2;
    let s = `<circle cx="${x}" cy="${y0 + 2}" r="10" fill="#5a3a26" opacity=".18"/>` + k.Co(x, y0 + 8, 6, "#8b5a3c", 2.2);
    s += `<circle cx="${x}" cy="${y}" r="27" fill="#fbe7bd"/>`;
    s += [0, 1, 2, 3, 4].map((i) => k.petal([x, y], -90 + i * 72, 27, 13, "#f6cfae", { shape: "round", ow: 1.6, edge: false })).join("").replace(/<path /g, '<path stroke-dasharray="5 4" ');
    let rays = ""; for (let i = 0; i < 5; i++) { const a = (-90 + i * 72) * Math.PI / 180; rays += `M${x},${y} L${n(x + Math.cos(a) * 24)},${n(y + Math.sin(a) * 24)} `; }
    s += `<path d="${rays}" stroke="#f8dcbc" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="7" fill="#f4e4c4"/>`;
    s += k.stem([[x, y + 14], [x + 1, y + 2]], 4.6, 3.6, "#5f8a45");
    s += k.petal([x + 1, y + 6], -90, 27, 8.5, "#e0684a", { shape: "lance", band: "#f0946a" });
    s += k.petal([x + 1, y + 8], -124, 11, 4.6, "#5f8a45", { shape: "lance" }) + k.petal([x + 1, y + 8], -56, 11, 4.6, "#5f8a45", { shape: "lance" });
    s += `<path d="M${x - 2},${y - 16} q5,5 1,12" fill="none" stroke="#b04a34" stroke-width="1.5" stroke-linecap="round"/>`;
    return s;
  }
  // an open morning glory: five broad petals joined into a round face, a pale star, a cream throat
  const BLOOMS = [["#e0684a", "#f0946a", "#f7c8a0"], ["#6f9bd1", "#98bbe3", "#dbe8f4"], ["#e8964e", "#f3b877", "#f8dcb2"], ["#6f9bd1", "#98bbe3", "#dbe8f4"]];
  function bloom(x, y, R, ci) {
    const k = kit(), [c0, c1, c2] = BLOOMS[(((ci | 0) % BLOOMS.length) + BLOOMS.length) % BLOOMS.length];
    let s = "";
    for (let i = 0; i < 5; i++) s += k.petal([x, y], -90 + i * 72, R, R * .62, c0, { shape: "round", band: c1, bandK: .7, bandW: .62, edge: false, ow: R > 14 ? 2 : 1.6 });
    let rays = ""; for (let i = 0; i < 5; i++) { const a = (-54 + i * 72) * Math.PI / 180; rays += `M${x},${y} L${n(x + Math.cos(a) * R * .82)},${n(y + Math.sin(a) * R * .82)} `; }
    s += `<path d="${rays}" stroke="${c2}" stroke-width="${n(Math.max(1.4, R * .1))}" stroke-linecap="round"/>`;
    s += `<circle cx="${x}" cy="${y}" r="${n(R * .3)}" fill="#f6e3c8" stroke="${INK}" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="${n(R * .12)}" fill="#e8c04a"/>`;
    return s;
  }

  // ---------------------------------------------------------------- the vine
  // pts: the soil, the stalk under the first peg, then every peg on the path
  function vinePts(P, g, path) {
    const [sx, sy] = g.at(P.start);
    return [[g.potX + (g.right ? 4 : -4), g.potY + 2], [sx, sy + 24]].concat(path.map((i) => g.at(i)));
  }
  // the leaves of segment i (from point i to i + 1 of the vine points), the same every time it's drawn
  function segLeaves(a, b, i) {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, sd = i % 2 ? 1 : -1;
    const off = [[.35, 50], [.6, 66], [.45, 40]][i % 3], mm = [a[0] + (b[0] - a[0]) * off[0], a[1] + (b[1] - a[1]) * off[0]];
    let s = heartLeaf(mm, ang + sd * off[1], 16 + (i * 5 % 7), leafCol(i));
    if (i % 4 === 2) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; s += `<path d="M${n(m[0])},${n(m[1])} q${-sd * 10},-8 ${-sd * 4},-16 q${sd * 6},-6 ${sd * 2},-10" fill="none" stroke="#5f8a45" stroke-width="2" stroke-linecap="round"/>`; }
    return s;
  }
  // the whole vine as it stands: stem, a coil round every peg, leaves, the growing tip
  function vine(P, g, path, o = {}) {
    const k = kit(), pts = vinePts(P, g, path);
    let s = k.stem(rounded(pts, 18), 14, 11, "#5f8a45", { band: "#7ea95a" });
    path.forEach((c) => { const [x, y] = g.at(c); const d = `M${x - 9},${y + 5} q9,-13 18,-10`;
      s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#4d7a3a" stroke-width="3.6" stroke-linecap="round"/>`; });
    for (let i = 0; i < pts.length - 1; i++) { if (i === 0) continue; s += segLeaves(pts[i], pts[i + 1], i); }
    if (!o.done) {
      // the growing tip: a fresh curl and a small new leaf, pointing on the way the vine was going
      const h = pts[pts.length - 1], p = pts[pts.length - 2], ang = Math.atan2(h[1] - p[1], h[0] - p[0]);
      const fx = Math.cos(ang), fy = Math.sin(ang), side = path.length % 2 ? 1 : -1, nx = -fy * side, ny = fx * side;
      const t0 = [h[0] + fx * 6 + nx * 3, h[1] + fy * 6 + ny * 3];
      s += heartLeaf(t0, ang * 180 / Math.PI - side * 40, 15, G().lime);
      s += `<path d="M${n(t0[0])},${n(t0[1])} q${n(fx * 10 + nx * 4)},${n(fy * 10 + ny * 4)} ${n(fx * 13 + nx * 10)},${n(fy * 13 + ny * 10)} q${n(nx * 5 - fx * 3)},${n(ny * 5 - fy * 3)} ${n(-fx * 5 + nx * 2)},${n(-fy * 5 + ny * 2)}" fill="none" stroke="#6f9a4a" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    return s;
  }
  // the soft halo on the pegs the vine can reach next
  function glows(g, cells) {
    return cells.map((i) => { const [x, y] = g.at(i); return `<circle cx="${x}" cy="${y}" r="18" fill="#fde49a" stroke="#e0b24e" stroke-width="2.4"/>`; }).join("");
  }
  // the hint: a dashed green ring and a little arrow from the tip
  function hintMark(g, from, to) {
    const [x, y] = g.at(to), [fx, fy] = g.at(from), dx = Math.sign(x - fx), dy = Math.sign(y - fy);
    const ax = fx + dx * 22, ay = fy + dy * 22, bx = x - dx * 22, by = y - dy * 22;
    const head = `M${bx - dx * 8 - dy * 6},${by - dy * 8 - dx * 6} L${bx},${by} L${bx - dx * 8 + dy * 6},${by - dy * 8 + dx * 6}`;
    return `<g class="hint-mark"><circle cx="${x}" cy="${y}" r="20" fill="none" stroke="#4f8a3d" stroke-width="3.6" stroke-dasharray="6 5"/>
      <path d="M${ax},${ay} L${bx},${by}" stroke="#4f8a3d" stroke-width="3.4" stroke-dasharray="2 7" stroke-linecap="round"/>
      <path d="${head}" fill="none" stroke="#4f8a3d" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }
  // while dragging: a thin dotted tendril from the tip to the finger
  function trail(a, b) {
    return `<path d="M${n(a[0])},${n(a[1])} L${n(b[0])},${n(b[1])}" stroke="#5f8a45" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" opacity=".85"/>`;
  }

  // ---------------------------------------------------------------- the win show's pieces
  // Built once when the show starts (a fixed pool). Each piece is a <g> that keeps its place (translate) with an
  // inner <g class="wp"> that the CSS animates (grow, sway); a delay per piece sets the order.
  // step: seconds between pegs (the same total at every size). Returns { svg, pieces }.
  function winPieces(P, g, path, step, burstAt) {
    const pts = vinePts(P, g, path), out = [];
    const piece = (x, y, inner, delay, cls) => out.push(`<g transform="translate(${n(x)},${n(y)})"><g class="wp ${cls || ""}" style="animation-delay:${delay.toFixed(2)}s">${inner}</g></g>`);
    // extra leaves along every segment, and blooms on every third peg (never the bud)
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], t = (i - 1) * step, ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, sd = i % 2 ? -1 : 1;
      const m = [a[0] + (b[0] - a[0]) * .7, a[1] + (b[1] - a[1]) * .7];
      piece(m[0], m[1], heartLeaf([0, 0], ang + sd * 58, 17, leafCol(i + 1)), t + step * .5, "leaf");
      const m2 = [a[0] + (b[0] - a[0]) * .2, a[1] + (b[1] - a[1]) * .2];
      piece(m2[0], m2[1], heartLeaf([0, 0], ang - sd * 64, 14, leafCol(i + 2)), t + step * .2, "leaf");
    }
    let bi = 0;
    for (let j = 1; j < path.length - 1; j++) {
      if ((j + (P.seed || 0)) % 3) continue;
      const [x, y] = g.at(path[j]), off = j % 2 ? [-12, -14] : [13, -12];
      piece(x + off[0], y + off[1], bloom(0, 0, 13, bi++), (j + 0.6) * step, "flower");
    }
    // the bud bursts open
    const [ex, ey] = g.at(P.end);
    piece(ex, ey - 2, bloom(0, 0, 30, 0), burstAt, "burst");
    // the new climax: a whirl of leaves (and a few curly tendrils) whipping off the vine, spiralling out of the bud
    if (NEW_BURST) for (let i = 0; i < 30; i++) {
      const a = (i / 30) * 360 + (i % 2) * 7, tendril = i % 5 === 2, d = 70 + (i * 37 % 7) * 16;
      const gc = G(), col = [gc.lime, gc.leaf, gc.lime, gc.sage][i % 4];
      const inner = tendril ? `<g transform="scale(1.5)">${tendrilCurl(i % 4 < 2 ? 1 : -1)}</g>` : heartLeaf([0, 0], -90 + (i * 47 % 60) - 30, 17 + (i * 13 % 3) * 3, col);
      out.push(`<g transform="translate(${ex},${ey - 2})"><g class="wp puff whirl" style="--a:${a}deg;--d:${d}px;--w:${200 + (i % 4) * 25}deg;--s:${(i % 2 ? 1 : -1) * (320 + (i % 3) * 100)}deg;animation-delay:${(burstAt + .02 + (i % 5) * .03).toFixed(2)}s">${inner}</g></g>`);
    }
    // a big ring of petals blown out of the burst (the climax)
    else for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 360, k = kit();
      out.push(`<g transform="translate(${ex},${ey - 2})"><g class="wp puff" style="--a:${a}deg;--d:${i % 2 ? 74 : 54}px;animation-delay:${(burstAt + .04 + (i % 3) * .04).toFixed(2)}s">${k.petal([0, 0], -90, 12, 6, ["#f0946a", "#f6c9a8", "#98bbe3"][i % 3], { shape: "round", ow: 1.4, edge: false })}</g></g>`);
    }
    // blossoms drift down across the trellis from early on, more and more of them as the climax nears
    const drift0 = Math.min(0.9, burstAt * 0.25), NF = 22;
    for (let i = 0; i < NF; i++) {
      const x = 24 + ((i * 53) % (g.W - 48)), k = kit(), d = drift0 + (burstAt - 0.3 - drift0) * Math.sqrt((i + 0.5) / NF);
      out.push(`<g transform="translate(${n(x)},${-14})"><g class="wp fall" style="--fall:${g.H + 30}px;--sway:${i % 2 ? 18 : -18}px;animation-delay:${d.toFixed(2)}s">${k.petal([0, 0], -90 + i * 40, 11, 6.5, ["#f0946a", "#98bbe3", "#f3b877"][i % 3], { shape: "round", ow: 1.4, edge: false })}</g></g>`);
    }
    return out.join("");
  }

  // a loose curl of tendril for the new climax whirl: a short green stem that winds into a spiral (sd: which way)
  function tendrilCurl(sd) {
    const d = `M0,12 C${sd * 2},4 ${sd * 9},-2 ${sd * 12},-8 C${sd * 14},-13 ${sd * 9},-16 ${sd * 6},-13 C${sd * 4},-11 ${sd * 6},-8 ${sd * 8},-9.5`;
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#6f9a46" stroke-width="2.2" stroke-linecap="round"/>`;
  }

  // ---------------------------------------------------------------- small pictures
  function icon(kind) {
    const k = kit(), sv = (inner) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${inner}</svg>`;
    if (kind === "knot") return `<svg viewBox="-3 -3 30 30" width="22" height="22" aria-hidden="true">${knot(12, 12)}</svg>`;
    if (kind === "bud") return sv(k.petal([12, 21.5], -90, 18, 6.2, "#e0684a", { shape: "lance", band: "#f0946a" }));
    if (kind === "gap") return sv(`<path d="M1,12 H8 M16,12 H23" stroke="${INK}" stroke-width="5.4" stroke-linecap="butt"/><path d="M1,12 H7.4 M16.6,12 H23" stroke="#e2c394" stroke-width="2.4"/><circle cx="10" cy="12" r="1.6" fill="${INK}"/><circle cx="14" cy="12" r="1.6" fill="${INK}"/>`);
    if (kind === "next") return sv(`<circle cx="12" cy="12" r="10" fill="#fde49a" stroke="#e0b24e" stroke-width="1.6"/><circle cx="12" cy="12" r="6" fill="#8b5a3c" stroke="${INK}" stroke-width="2"/>`);
    if (kind === "leaf") return `<svg viewBox="0 0 34 34" width="34" height="34" aria-hidden="true">${heartLeaf([6, 28], -50, 26, G().leaf)}</svg>`;
    if (kind === "plant") return `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">${heartLeaf([12, 21], -120, 15, G().leaf)}${heartLeaf([12, 21], -60, 14, G().lime)}</svg>`;
    return "";
  }

  window.VW_ART = { KNOT, knot, geo, rounded, heartLeaf, wall, scene, BG, back, pegs, front, bud, bloom, vine, vinePts, glows, hintMark, trail, winPieces, plantSvg, plantG, plantBox, icon };
})();
