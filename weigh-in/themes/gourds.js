/* Best in Show theme: Gourds, the autumn harvest fair at misty, spooky dusk (Jaime's pick 2026-12-31, "even more spooky":
 * the arcade's first spooky game). The last orange light low in the sky, a big pale moon with layered clouds and a few
 * bats, bare twisted trees with the mist BEHIND them, a plum-and-cream harvest tent hung with paper lanterns, straw
 * bales, a jack-o'-lantern and the scarecrow (stitched X eyes, a flannel shirt, his crow; scenery, not a host).
 * The gourds are the 30-variety library in themes/gourd-kit.js, a fresh mix every puzzle (the golden gourd is rare).
 * They sit on a deep indigo velvet cloth so the oranges and yellows glow.
 * Win: a small stepped podium at dusk. The gourds roll in, lightest first, and hop onto weathered wooden steps (2nd left,
 * 3rd right, the rest lower) as strings of lanterns light one by one; the champion hops onto the grand stand in the
 * middle, under a plum velvet canopy with a harvest garland, grows GIANT there in a ring of warm light, and the red
 * 1st-prize rosette is pinned onto the giant itself as the moon brightens and the leaves come down.
 * The fields are the same as themes/beetles.js (its header lists them); items may carry rare: true (seldom picked). */
(function () {
  "use strict";
  const OL = "#7a4e32";
  const T = (window.WEIGH_THEMES = window.WEIGH_THEMES || {});
  const LIST = window.GOURD_KIT.LIST;
  const BY = {}; LIST.forEach((g) => { BY[g.src] = g; });
  const load = () => Promise.resolve(LIST);
  const f = (n) => Math.round(n * 10) / 10;
  const sm = window.GOURD_KIT.sm;
  const shp = (d, c, w = 2.2, extra = "") => `<path d="${d}" fill="${c}" stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
  const ln = (d, c, w = 1.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fl = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const PAL = { sky0: "#38335a", sky1: "#48426e", sky2: "#5d5684", glowR: "#b4767e", glowO: "#e39a62", moon: "#efe2c2", moonD: "#ddcca6",
    cloud: "#6d6693", cloudD: "#544d7c", hill: "#433d66", tree: "#2c2846", mist: "#7a749d", field: "#4e4a6c", fieldD: "#433f60", bat: "#26223a",
    plum: "#5b3f73", plumD: "#46305c", canvas: "#e8dcc0", orange: "#f0a04a", straw: "#d8b062", strawD: "#b08a3a", strawB: "#9a722a" };

  // ---------- scenery ----------
  // a cloud: Wobble Rock's shape (one bumpy top, flat bottom), flat, no outline (it is far back)
  const cloud = (x, y, k, c) => `<path transform="translate(${f(x)} ${f(y)}) scale(${k})" d="M-30 0Q-30 -14 -14 -13Q-6 -28 10 -20Q30 -20 30 0Z" fill="${c}"/>`;
  // a bat: a little flat silhouette with scalloped wings
  const bat = (x, y, k, flap = 0) => `<path transform="translate(${f(x)} ${f(y)}) scale(${k})" fill="${PAL.bat}" d="M0 -2C1.6 -2 2.2 -0.6 2.4 0C4 ${-3 - flap} 8 ${-5 - flap} 12 ${-3 - flap}C10.6 -1 11 1 11.6 2.6C10 1.4 8.4 1.6 7.4 3C6.4 1.8 5 1.8 4 3C3.2 2 2 2.2 0 4.4C-2 2.2 -3.2 2 -4 3C-5 1.8 -6.4 1.8 -7.4 3C-8.4 1.6 -10 1.4 -11.6 2.6C-11 1 -10.6 -1 -12 ${-3 - flap}C-8 ${-5 - flap} -4 ${-3 - flap} -2.4 0C-2.2 -0.6 -1.6 -2 0 -2Z"/>`;
  // the moon: big, full and pale, a few soft craters
  const moon = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${PAL.moon}"/>` +
    [[-0.3, -0.25, 0.22], [0.32, 0.1, 0.16], [-0.05, 0.42, 0.12], [0.2, -0.45, 0.09]].map(([a, b, c]) => `<circle cx="${f(x + a * r)}" cy="${f(y + b * r)}" r="${f(c * r)}" fill="${PAL.moonD}"/>`).join("");
  // a bare spooky tree: a tapering trunk that forks into crooked limbs and twigs, one flat silhouette (no outline: far back)
  function limb(x, y, len, ang, w, depth, R, out) {
    const a = (ang * Math.PI) / 180, bend = (R() - 0.5) * 30;
    const mx = x + Math.cos(a + (bend * Math.PI) / 360) * len * 0.55, my = y + Math.sin(a + (bend * Math.PI) / 360) * len * 0.55;
    const ex = x + Math.cos(a + (bend * Math.PI) / 180) * len, ey = y + Math.sin(a + (bend * Math.PI) / 180) * len;
    const nx = -Math.sin(a), ny = Math.cos(a), w2 = Math.max(0.7, w * 0.42);
    out.push(`M${f(x + nx * w)} ${f(y + ny * w)}Q${f(mx + nx * (w + w2) / 2)} ${f(my + ny * (w + w2) / 2)} ${f(ex + nx * w2)} ${f(ey + ny * w2)}L${f(ex - nx * w2)} ${f(ey - ny * w2)}Q${f(mx - nx * (w + w2) / 2)} ${f(my - ny * (w + w2) / 2)} ${f(x - nx * w)} ${f(y - ny * w)}Z`);
    if (depth <= 0) return;
    const ea = ang + bend;
    limb(ex, ey, len * (0.62 + R() * 0.12), ea - 24 - R() * 16, w2 * 1.05, depth - 1, R, out);
    limb(ex, ey, len * (0.55 + R() * 0.15), ea + 20 + R() * 18, w2, depth - 1, R, out);
    if (depth > 1 && R() < 0.6) limb(mx, my, len * 0.45, ang + (R() < 0.5 ? -50 : 50), w2 * 0.8, depth - 2, R, out);
  }
  function bareTree(x, gy, h, R, c = PAL.tree, lean = 0) {
    const out = [], w = h * 0.07;
    // the trunk, with a flared foot and a crook
    out.push(`M${f(x - w * 1.9)} ${gy}Q${f(x - w)} ${f(gy - h * 0.08)} ${f(x - w)} ${f(gy - h * 0.2)}Q${f(x - w * 1.1 + lean)} ${f(gy - h * 0.38)} ${f(x - w * 0.55 + lean)} ${f(gy - h * 0.46)}L${f(x + w * 0.55 + lean)} ${f(gy - h * 0.46)}Q${f(x + w * 0.9 + lean)} ${f(gy - h * 0.3)} ${f(x + w)} ${f(gy - h * 0.2)}Q${f(x + w)} ${f(gy - h * 0.08)} ${f(x + w * 1.9)} ${gy}Z`);
    const tx = x + lean, ty = gy - h * 0.44;
    limb(tx, ty, h * 0.34, -112 + (R() - 0.5) * 10, w * 0.62, 3, R, out);
    limb(tx, ty, h * 0.3, -62 + (R() - 0.5) * 10, w * 0.58, 3, R, out);
    limb(tx - w * 0.2, gy - h * 0.3, h * 0.24, -150, w * 0.42, 2, R, out);
    return `<path d="${out.join("")}" fill="${c}"/>`;
  }
  // a seeded random just for the scenery (so the trees keep their shapes)
  const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // a straw bale with its twine and a few straws
  function bale(x, y, w, h) {
    let t = `<rect x="${f(x)}" y="${f(y)}" width="${w}" height="${h}" rx="7" fill="${PAL.straw}" stroke="${OL}" stroke-width="2.2"/>`;
    t += `<path d="M${f(x + 3)} ${f(y + h * 0.3)}H${f(x + w - 3)}" stroke="#e4c27a" stroke-width="2" stroke-linecap="round"/>`;
    [[0.1, 0.55], [0.36, 0.72], [0.58, 0.5], [0.84, 0.7], [0.48, 0.28]].forEach(([a, b]) => { t += ln(`M${f(x + a * w)} ${f(y + b * h)}l8 -2`, PAL.strawD, 1.7); });
    return t + `<rect x="${f(x + w * 0.22)}" y="${f(y + 1.2)}" width="4" height="${h - 2.4}" fill="${PAL.strawB}"/><rect x="${f(x + w * 0.74)}" y="${f(y + 1.2)}" width="4" height="${h - 2.4}" fill="${PAL.strawB}"/>`;
  }
  // a falling leaf: a soft teardrop with a stalk and a midrib (round, never pointy like a star)
  const fallLeaf = (x, y, r, rot, c) => `<g transform="rotate(${rot} ${f(x)} ${f(y)})">${shp(`M${f(x - r)} ${f(y)}Q${f(x - r * 0.2)} ${f(y - r * 0.95)} ${f(x + r * 1.1)} ${f(y)}Q${f(x - r * 0.2)} ${f(y + r * 0.95)} ${f(x - r)} ${f(y)}Z`, c, 1.3)}${ln(`M${f(x - r * 1.5)} ${f(y)}H${f(x + r * 0.7)}`, OL, 1.1)}</g>`;
  // the jack-o'-lantern: the orange pumpkin from the library, carved, its face lit from inside
  const PUMPKIN = LIST.find((g) => g.id === "pumpkin");
  function jack(cx, by, s) {
    const k = s / 100, X = (v) => f(cx + (v - 50) * k), Y = (v) => f(by + (v - 95) * k), lit = "#ffd36a";
    return `<image href="${PUMPKIN.src}" x="${f(cx - s / 2)}" y="${f(by - s * 0.95)}" width="${s}" height="${s}"/>` +
      shp(`M${X(32)} ${Y(66)}L${X(39)} ${Y(57)}L${X(45)} ${Y(66)}Z M${X(55)} ${Y(66)}L${X(61)} ${Y(57)}L${X(68)} ${Y(66)}Z`, lit, 1.4) +
      shp(`M${X(29)} ${Y(74)}Q${X(50)} ${Y(92)} ${X(71)} ${Y(74)}L${X(63)} ${Y(78)}L${X(58)} ${Y(74)}L${X(50)} ${Y(80)}L${X(42)} ${Y(74)}L${X(37)} ${Y(78)}Z`, lit, 1.4);
  }
  // a paper lantern (the house lantern prop, its red paper one) on a string
  const lantern = (x, y, size) => window.HOUSE_PROPS ? HOUSE_PROPS.svg("lantern", { x, y: y + size, size, variant: 0 }) : "";

  /* the scarecrow: charmingly spooky. A sack head with stitched X eyes and a stitched grin, a tall crooked hat with a
   * patch, a red flannel shirt (plaid is clothing, not a background), straw at the cuffs, the hem and the collar, a
   * rope belt, on his post, and his crow on one arm. Local units: ground at (0, 0), about 100 wide and 180 tall. */
  let scId = 0;
  function scarecrow(x, gy, k, noCrow) {
    const id = "wi-flannel-" + (++scId);
    const straw = "#d9b85a", strawD = "#b9963a", sack = "#d9c290", sackD = "#bfa774", thread = "#3a2a2e";
    const L = (d, c, w) => ln(d, c, w);
    let s = `<defs><pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(4)">` +
      `<rect width="12" height="12" fill="#b4443c"/><rect width="5" height="12" fill="#933332"/><rect width="12" height="5" fill="#933332"/><rect width="5" height="5" fill="#76282a"/>` +
      `<path d="M8.6 0V12M0 8.6H12" stroke="#e2b04f" stroke-width="0.9"/></pattern></defs>`;
    const plaid = `url(#${id})`;
    // the post and the cross-bar
    s += `<rect x="-3.6" y="-120" width="7.2" height="120" fill="#7a5236" stroke="${OL}" stroke-width="2"/>`;
    s += L("M-1 -112V-6", "#5e3e28", 1.4);
    // straw under the hem
    [[-15, -54, -19, -38], [-8, -54, -10, -36], [0, -54, 1, -37], [8, -54, 10, -38], [15, -54, 18, -40]].forEach(([a, b, c, d]) => { s += L(`M${a} ${b}L${c} ${d}`, straw, 3); });
    // the sleeves straight out along the bar, straw at the cuffs
    [-1, 1].forEach((dd) => {
      s += shp(sm([[dd * 14, -101], [dd * 47, -99], [dd * 49, -84], [dd * 14, -82]], 0.3), plaid, 2.2);
      s += L(`M${dd * 49} ${-97}L${dd * 58} ${-101}M${dd * 50} ${-91}L${dd * 60} ${-91}M${dd * 49} ${-86}L${dd * 57} ${-82}`, straw, 3);
      s += L(`M${dd * 33} -99V-83`, "#6e2224", 1.4);
    });
    // the shirt body, ragged points along the hem
    s += shp(sm([[-16, -103], [16, -103], [19, -77], [21, -57], [14, -52], [7, -57], [0, -51], [-7, -57], [-14, -52], [-21, -57], [-19, -77]], 0.35), plaid, 2.3);
    s += L("M0 -101V-60", "#6e2224", 1.5);
    [-93, -83, -73].forEach((b) => { s += `<circle cx="3.6" cy="${b}" r="1.9" fill="#e8d4a0" stroke="${OL}" stroke-width="0.9"/>`; });
    // a patch with cross stitches
    s += `<g transform="rotate(-8 -10 -75)"><rect x="-16" y="-81" width="11" height="11" rx="1.5" fill="#5e6f8c" stroke="${OL}" stroke-width="1.4"/>` +
      L("M-14.6 -79.6l2 2M-14.6 -77.6l2 -2M-8.6 -73.6l2 2M-8.6 -71.6l2 -2", "#e8d4a0", 1) + `</g>`;
    // the rope belt, knotted
    s += L("M-20 -64H20", "#c9a05a", 3.6) + L("M-20 -64H20", "#a8803a", 1) + L("M-3 -64L-6 -55M1 -64L3 -55", "#c9a05a", 2.4);
    // straw at the collar, then the sack head tied with twine
    s += L("M-7 -104L-10 -110M7 -104L10 -110M0 -104V-109", straw, 3);
    s += shp(sm([[0, -144], [16, -138], [21, -123], [15, -109], [0, -105], [-15, -109], [-21, -123], [-16, -138]], 1), sack, 2.3);
    s += fl(sm([[12, -134], [18, -126], [16, -114], [9, -109], [14, -120]], 1), sackD);
    s += L("M-12 -109.5H12", "#8a5a34", 2.6) + `<circle cx="10" cy="-109.5" r="1.9" fill="#8a5a34" stroke="${OL}" stroke-width="1"/>` + L("M10 -108L12 -103M10 -108L8 -103.5", "#8a5a34", 1.4);
    // stitched X eyes
    [-7.5, 7.5].forEach((dx) => { s += L(`M${dx - 3.4} -129.4l6.8 6.8M${dx + 3.4} -129.4l-6.8 6.8`, thread, 2.2); });
    // the stitched grin: a long thread with cross stitches, one end tucked up
    s += L("M-11 -116Q-1 -110 10 -117.5", thread, 1.8);
    [-8, -4, 0, 4, 8].forEach((dx) => { const yy = -114.4 + Math.abs(dx) * 0.08 + (dx > 0 ? -dx * 0.12 : 0); s += L(`M${dx - 0.4} ${f(yy - 2.6)}l0.8 5.2`, thread, 1.3); });
    // the tall crooked hat: a wide floppy brim, a crown bent over at the tip, a band and a patch
    s += `<g transform="rotate(-9 0 -140)">`;
    s += shp(sm([[-28, -139], [0, -145], [28, -139], [0, -133]], 0.6), "#2f2c3c", 2.2);
    s += shp(sm([[-13, -141], [-8, -161], [0, -175], [11, -182], [20, -178], [12, -172], [7, -160], [13, -141]], 0.6), "#2f2c3c", 2.2);
    s += `<path d="${sm([[-13, -142], [13, -142], [12, -148.5], [-12.4, -148.5]], 0.2)}" fill="#e8963a" stroke="${OL}" stroke-width="1.5"/>`;
    s += `<g transform="rotate(8 2 -158)"><rect x="-2" y="-162" width="8" height="7" rx="1" fill="#6a5a7a" stroke="${OL}" stroke-width="1.2"/></g>` + L("M-1 -161l2 2M-1 -159l2 -2", "#e8d4a0", 0.9);
    s += `</g>`;
    // his crow on the left arm
    if (!noCrow) s += crow(-40, -101, 0.95);
    return `<g transform="translate(${f(x)} ${f(gy)}) scale(${k})">${s}</g>`;
  }
  function crow(x, y, k) {
    const P = (pts) => pts.map(([a, b]) => [x + a * k, y + b * k]);
    let s = shp(sm(P([[10, -4], [24, 2], [26, 5], [12, 4]]), 0.6), "#34313f", 1.6);
    s += shp(sm(P([[-8, -12], [-2, -16], [8, -12], [14, -4], [8, 3], [-4, 3], [-10, -4]])), "#433f52", 2);
    s += shp(sm(P([[-2, -8], [6, -9], [12, -4], [6, 0], [-1, -2]])), "#34313f", 1.4);
    s += `<circle cx="${f(x - 9 * k)}" cy="${f(y - 17 * k)}" r="${f(7.5 * k)}" fill="#433f52" stroke="${OL}" stroke-width="2"/>`;
    s += shp(sm(P([[-15, -19], [-25, -16], [-15, -14]]), 0.4), "#e8a83a", 1.4);
    s += `<circle cx="${f(x - 10.5 * k)}" cy="${f(y - 19 * k)}" r="${f(2.4 * k)}" fill="#f2c94c" stroke="${OL}" stroke-width="1"/><circle cx="${f(x - 11 * k)}" cy="${f(y - 19 * k)}" r="${f(1.1 * k)}" fill="${OL}"/>`;
    s += ln(`M${f(x - 2 * k)} ${f(y + 3 * k)}v${f(4 * k)}M${f(x + 3 * k)} ${f(y + 3 * k)}v${f(4 * k)}`, "#e8a83a", 1.8);
    return s;
  }
  // a crow perched on a branch (a far silhouette, no outline)
  const crowSil = (x, y, k, face = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${face * k} ${k})" fill="${PAL.tree}"><path d="M-6 0C-7 -6 -3 -9 1 -8C3 -12 8 -12 9 -8L13 -7L9 -5C10 -1 7 2 2 2L-10 4L-6 0Z"/></g>`;

  // the harvest tent along the top of the page, behind the title: bowed plum-and-cream canvas panels, an orange trim
  // with brass studs, a scalloped valance with tassels, a finial and pennant, and a string of paper lanterns each side
  function topTent(w) {
    const W = Math.min(w * 0.96, 480), cx = w / 2, peak = -6, eave = 60, n = 8, seg = W / n, L = cx - W / 2;
    let s = ln(`M${cx} ${peak + 6}V${peak - 30}`, OL, 2.4) + shp(`M${cx} ${peak - 30}L${cx + 18} ${peak - 25}L${cx} ${peak - 20}Z`, PAL.orange, 1.6);
    for (let i = 0; i < n; i++) {
      const a = L + i * seg, b = a + seg, mx = (a + b) / 2;
      // each panel sags a little between its seams
      s += `<path d="M${cx} ${peak}L${f(a)} ${eave}Q${f(mx)} ${eave + 5} ${f(b)} ${eave}Z" fill="${i % 2 ? PAL.canvas : PAL.plum}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
      if (i % 2 === 0) s += ln(`M${f(cx + (a - cx) * 0.25 + 2)} ${f(peak + (eave - peak) * 0.25)}L${f(a + 6)} ${eave - 2}`, PAL.plumD, 1.6);
    }
    // the trim band along the eave with studs
    s += `<path d="M${L - 4} ${eave - 1}H${L + W + 4}V${eave + 8}H${L - 4}Z" fill="${PAL.orange}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
    for (let i = 0; i <= n * 2; i++) s += `<circle cx="${f(L + (i * W) / (n * 2))}" cy="${eave + 3.5}" r="1.9" fill="#f6dc9a" stroke="${OL}" stroke-width="0.9"/>`;
    // the valance: scallops in plum and cream, a tassel at every point
    for (let i = 0; i < n * 2; i++) {
      const x0 = L + (i * W) / (n * 2), x1 = x0 + W / (n * 2), m = (x0 + x1) / 2;
      s += `<path d="M${f(x0)} ${eave + 8}Q${f(m)} ${eave + 26} ${f(x1)} ${eave + 8}Z" fill="${i % 2 ? PAL.canvas : PAL.plum}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>`;
      if (i) s += ln(`M${f(x0)} ${eave + 8}V${eave + 16}`, OL, 1.2) + `<path d="M${f(x0 - 2.2)} ${eave + 16}h4.4l-0.8 6h-2.8Z" fill="${PAL.orange}" stroke="${OL}" stroke-width="1"/>`;
    }
    s += `<circle cx="${cx}" cy="${peak + 2}" r="5.5" fill="${PAL.orange}" stroke="${OL}" stroke-width="1.8"/>`;
    // paper lanterns strung from the eaves out to the edges
    [-1, 1].forEach((d) => {
      const x0 = cx + (d * W) / 2, x1 = d < 0 ? -10 : w + 10, mid = (x0 + x1) / 2;
      s += ln(`M${f(x0)} ${eave - 2}Q${f(mid)} ${eave + 26} ${f(x1)} ${eave - 16}`, OL, 1.3);
      for (let i = 1; i <= 3; i++) {
        const t = i / 4, u = 1 - t, lx = u * u * x0 + 2 * u * t * mid + t * t * x1, ly = u * u * (eave - 2) + 2 * u * t * (eave + 26) + t * t * (eave - 16);
        if (lx < -10 || lx > w + 10) continue;
        s += lantern(lx, ly - 2, 20);
      }
    });
    return s;
  }
  function horizonY(w) { return w < 700 ? 162 : 214; }
  // the page wall: the dusk sky in flat bands, the moon, clouds and bats, the far hills, mist, then bare trees in front
  // of the mist, the field with leaves, and at the bottom the scarecrow and a bale with the jack-o'-lantern
  function wall(w, h, R) {
    const HZ = horizonY(w), r = rng(4711);
    const band = (y, c, a = 6) => fl(`M0 ${f(y)}Q${f(w * 0.25)} ${f(y - a)} ${f(w * 0.5)} ${f(y)}T${w} ${f(y)}V${HZ + 20}H0Z`, c);
    let s = `<rect width="${w}" height="${h}" fill="${PAL.field}"/><rect width="${w}" height="${HZ}" fill="${PAL.sky0}"/>`;
    s += band(HZ * 0.42, PAL.sky1, 8) + band(HZ * 0.68, PAL.sky2, 7) + band(HZ - 18, PAL.glowR, 5) + band(HZ - 9, PAL.glowO, 4);
    // the moon, with clouds drifting across its lower edge, and bats
    const mx = w < 700 ? w * 0.78 : w - 66, my = HZ * 0.34, mr = w < 700 ? 24 : 34;
    s += moon(mx, my, mr);
    s += cloud(mx - mr * 0.6, my + mr * 0.95, w < 700 ? 0.9 : 1.2, PAL.cloud) + cloud(mx + mr * 1.6, my + mr * 0.55, 0.7, PAL.cloudD);
    s += cloud(w * 0.18, HZ * 0.36, 0.8, PAL.cloudD) + cloud(w * 0.42, HZ * 0.5, 1.1, PAL.cloud) + cloud(w * 0.06, HZ * 0.6, 0.9, PAL.cloud);
    [[mx - mr * 1.7, my - mr * 0.3, 0.9, 1], [mx - mr * 2.4, my + mr * 0.4, 0.7, 0], [mx + mr * 1.5, my - mr * 0.7, 0.75, 2], [w * 0.3, HZ * 0.24, 0.6, 1]].forEach(([x, y, k, fp]) => { s += bat(x, y, k, fp); });
    // far hills, and the mist lying along them (behind the trees)
    s += fl(`M0 ${HZ - 6}Q${f(w * 0.12)} ${HZ - 22} ${f(w * 0.3)} ${HZ - 10}T${f(w * 0.62)} ${HZ - 12}T${w} ${HZ - 14}V${HZ + 40}H0Z`, PAL.hill);
    s += fl(`M0 ${HZ - 4}Q${f(w * 0.2)} ${HZ - 12} ${f(w * 0.42)} ${HZ - 4}T${f(w * 0.8)} ${HZ - 6}T${w} ${HZ - 6}V${HZ + 6}Q${f(w * 0.6)} ${HZ + 2} ${f(w * 0.3)} ${HZ + 7}T0 ${HZ + 4}Z`, PAL.mist);
    s += fl(`M0 ${HZ + 2}H${w}V${h}H0Z`, PAL.field);
    // bare trees standing on the horizon, in front of the mist: two each side, the near one taller; a crow on a branch
    const th = HZ * (w < 700 ? 0.9 : 0.95);
    s += bareTree(w * 0.11, HZ + 6, th * 0.72, r, "#3a3558", 3) + bareTree(w * 0.9, HZ + 6, th * 0.68, r, "#3a3558", -3);
    s += bareTree(Math.max(16, w * 0.035), HZ + 10, th, r, PAL.tree, 6) + bareTree(Math.min(w - 16, w * 0.965), HZ + 10, th * 0.94, r, PAL.tree, -6);
    s += crowSil(w * 0.965 - th * 0.2, HZ + 10 - th * 0.62, 1.1, -1);
    // the near field: a darker band, scattered leaves
    s += fl(`M0 ${f(h * 0.82)}Q${f(w * 0.3)} ${f(h * 0.8)} ${f(w * 0.55)} ${f(h * 0.82)}T${w} ${f(h * 0.815)}V${h}H0Z`, PAL.fieldD);
    const cols = ["#e8963a", "#c8702c", "#e0b13a", "#b9692e"];
    for (let y = HZ + 40; y < h - 20; y += 78) for (let x = 0; x < w + 60; x += 92) {
      const jx = x + (R() - 0.5) * 40 + ((y / 78) % 2 ? 46 : 0), jy = y + (R() - 0.5) * 30;
      s += fallLeaf(jx, jy, 5.5 + R() * 2, R() * 360, cols[Math.floor(R() * cols.length)]);
    }
    s += topTent(w);
    // the scarecrow at the bottom left, a bale with the jack-o'-lantern and a ghost pumpkin at the bottom right
    // (only where there is room to see them: on a phone the card and buttons cover the bottom, and he is in the win)
    if (w < 600) return s;
    s += scarecrow(66, h - 14, 0.9);
    const bw = 130, bh = 36, bx = w - bw - 20, byy = h - 16 - bh;
    s += bale(bx, byy, bw, bh) + jack(bx + bw * 0.32, byy + 2, bw * 0.5) + `<image href="${LIST.find((g) => g.id === "white").src}" x="${f(bx + bw * 0.6)}" y="${f(byy + 2 - bw * 0.4)}" width="${f(bw * 0.42)}" height="${f(bw * 0.42)}"/>`;
    return s;
  }

  // the prize: a big RED rosette with gold "1st" lettering (Sunville's first prize is red, a nod to Canadian fairs)
  // rot tilts the head (the tails still hang straight down); tl shortens the tails; label "small" letters it from r 11
  function rosette(x, y, r, label = true, rot = 0, tl = 1) {
    const k = r / 17, red = "#d23f3a", redD = "#a92e2e", gold = "#f6c84c";
    const tail = (sg) => `<path d="M${f(x + sg * 3 * k)} ${f(y + r * 0.4)}L${f(x + sg * 17 * k)} ${f(y + r + 40 * k * tl)}L${f(x + sg * 9 * k)} ${f(y + r + 33 * k * tl)}L${f(x + sg * 3 * k)} ${f(y + r + 44 * k * tl)}L${f(x - sg * 4 * k)} ${f(y + r * 0.4)}Z" fill="${sg < 0 ? red : redD}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
    let s = tail(-1) + tail(1), p = "";
    if (rot) s += `<g transform="rotate(${rot} ${f(x)} ${f(y)})">`;
    for (let i = 0; i < 32; i++) { const a = (i * Math.PI) / 16, rr = i % 2 ? r : r * 0.86; p += (i ? "L" : "M") + f(x + Math.cos(a) * rr) + " " + f(y + Math.sin(a) * rr); }
    s += `<path d="${p}Z" fill="${red}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.7)}" fill="${redD}" stroke="${OL}" stroke-width="1.6"/>`;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.56)}" fill="${red}" stroke="${gold}" stroke-width="${f(Math.max(1.4, r * 0.07))}"/>`;
    if (label && r >= (label === "small" ? 11 : 14)) s += `<text x="${f(x)}" y="${f(y + r * 0.2)}" text-anchor="middle" font-size="${f(r * 0.56)}" font-weight="700" fill="${gold}" stroke="${OL}" stroke-width="${f(Math.max(0.6, r * 0.035))}" paint-order="stroke">1st</text>`;
    if (rot) s += `</g>`;
    return s;
  }
  // where the rosette pins onto each giant: [x, y] of its centre in the gourd's 100 x 100 box, its radius in stage px,
  // the tilt of its head and how long its tails hang (made by weigh-in/tools/ribbon-fit.html, which fits the whole
  // rosette inside each body, clear of the outline and any leaf or curl in front, near chest height a little off-centre)
  const PIN = {
    pumpkin: [59.5, 55, 16, 9, 1], white: [59, 60.5, 16, -10, 0.8], golden: [52, 54.5, 16, -10, 1], jarrahdale: [54.5, 62, 16, 9, 0.8], cinderella: [60, 66.5, 16, -10, 0.62],
    knucklehead: [58, 51.5, 16, -10, 1], jackbelittle: [59, 70, 14, 9, 0.62], turban: [55, 57.5, 16, 9, 1], acorn: [57, 53, 16, -10, 1], delicata: [59.5, 69, 13, 9, 0.62],
    butternut: [49.5, 51.5, 14, 9, 1], spaghetti: [59, 63.5, 16, -10, 0.8], hubbard: [56.5, 48, 16, 9, 1], kabocha: [59, 60.5, 16, -10, 0.8], carnival: [55.5, 54, 16, -10, 1],
    red: [57.5, 48.5, 16, 9, 1], cheese: [60, 66.5, 16, -10, 0.62], crookneck: [46.5, 58.5, 14, -10, 1], swan: [40, 64, 12, -10, 1], bottle: [50, 38, 16, 9, 1],
    apple: [58.5, 57.5, 16, -10, 1], pear: [50.5, 46.5, 16, 9, 1], spoon: [50, 54, 16, -10, 1], lunar: [55.5, 61.5, 16, 9, 0.8], spinning: [52.5, 54, 16, -10, 1],
    wartyyellow: [56, 56, 16, -10, 1], bicolor: [51, 45.5, 16, 9, 1], dumpling: [52, 62, 16, 9, 0.8], egg: [56, 53, 16, -10, 1], warty: [57.5, 54, 16, -10, 1]
  }, PIN_ANY = [56, 55, 14, -8, 0.8];
  // the champion's show stand: a low wooden plinth with a plum velvet skirt, a gold braid and a scalloped hem
  function stand(cx, top, foot, w = 150) {
    const L = cx - w / 2, wood = "#8a5a3c", woodL = "#a8714a", gold = "#e2b04f";
    let t = `<rect x="${f(L + 8)}" y="${f(top + 8)}" width="${w - 16}" height="${f(foot - top - 8)}" fill="${wood}" stroke="${OL}" stroke-width="2.2"/>`;
    t += `<rect x="${f(L + 2)}" y="${f(foot - 7)}" width="${w - 4}" height="9" rx="2" fill="${wood}" stroke="${OL}" stroke-width="2.2"/>`;
    t += ln(`M${f(L + 14)} ${f(foot - 10)}V${f(top + 12)}M${f(L + w - 14)} ${f(foot - 10)}V${f(top + 12)}`, woodL, 1.5);
    // the velvet skirt over the front, scalloped along its hem
    const sb = top + 34, n = 7, sw = (w - 28) / n;
    let d = `M${f(L + 14)} ${f(top + 7)}H${f(L + w - 14)}V${f(sb)}`;
    for (let i = n - 1; i >= 0; i--) d += `Q${f(L + 14 + (i + 0.5) * sw)} ${f(sb + 7)} ${f(L + 14 + i * sw)} ${f(sb)}`;
    t += shp(d + "Z", PAL.plum, 2);
    t += ln(`M${f(L + 16)} ${f(top + 13)}H${f(L + w - 16)}`, gold, 2.4);
    for (let i = 0; i < n; i++) t += `<circle cx="${f(L + 14 + (i + 0.5) * sw)}" cy="${f(sb + 4.6)}" r="1.8" fill="${gold}" stroke="${OL}" stroke-width="0.8"/>`;
    // the top slab, its front edge lit
    t += `<rect x="${f(L)}" y="${f(top)}" width="${w}" height="9" rx="3" fill="${woodL}" stroke="${OL}" stroke-width="2.2"/>` + ln(`M${f(L + 4)} ${f(top + 6)}H${f(L + w - 4)}`, wood, 1.4);
    return t;
  }
  const orn = `<svg viewBox="0 0 100 100"><image href="${PUMPKIN.src}" x="0" y="0" width="100" height="100"/></svg>`;

  /* ---------- the win show: the harvest podium and the giant ----------
   * Same contract as the beetles' win (themes/beetles.js). A small stepped podium at dusk: weathered wooden steps for
   * the runners-up (2nd left, 3rd right, the rest lower and further out) and, in the middle, the champion's grand stand
   * under a plum velvet canopy hung with lanterns. The gourds roll in, lightest first, and hop up onto their steps; the
   * champion hops onto the grand stand, then grows GIANT there, settles with a wobble, and the red rosette is pinned onto
   * the giant itself. The scarecrow (and his crow) stands on his own at the back left; hay bales, jack-o'-lanterns,
   * mist, bare trees and falling leaves round it all. No numbers on the podium. */
  // a weathered wooden step: grey-brown planks, a lit cap, nail heads, a dark skirting at its foot
  function crate(x, top, w, ground) {
    const wood = "#8b7262", woodD = "#6c5546", woodL = "#a8907c", h = ground - top;
    let t = `<rect x="${f(x)}" y="${f(top)}" width="${f(w)}" height="${f(h + 8)}" fill="${wood}" stroke="${OL}" stroke-width="2.2"/>`;
    for (let y = top + 10; y < ground - 2; y += 9) t += ln(`M${f(x + 2.5)} ${f(y)}H${f(x + w - 2.5)}`, woodD, 1.3);
    if (h > 22) t += ln(`M${f(x + w * 0.62)} ${f(top + 14)}q4 3 0 7`, woodD, 1);
    t += `<rect x="${f(x)}" y="${ground - 1}" width="${f(w)}" height="9" fill="${woodD}" stroke="${OL}" stroke-width="2"/>`;
    t += `<rect x="${f(x - 2)}" y="${f(top - 5)}" width="${f(w + 4)}" height="7" rx="2.5" fill="${woodL}" stroke="${OL}" stroke-width="2"/>`;
    t += [x + 4.5, x + w - 4.5].map((sx) => `<circle cx="${f(sx)}" cy="${f(top - 1.5)}" r="1.3" fill="${woodD}"/>`).join("");
    return t;
  }
  // a little fair ribbon (no number) for the 2nd and 3rd steps: blue and cream, as Canadian fairs give them
  const smallRibbon = (x, y, c, cD) => shp(`M${f(x - 2)} ${f(y + 3)}L${f(x - 6)} ${f(y + 15)}L${f(x - 3)} ${f(y + 13)}L${f(x - 1)} ${f(y + 16)}L${f(x + 1)} ${f(y + 3)}Z`, c, 1.3) +
    shp(`M${f(x + 2)} ${f(y + 3)}L${f(x + 6)} ${f(y + 15)}L${f(x + 3)} ${f(y + 13)}L${f(x + 1)} ${f(y + 16)}L${f(x - 1)} ${f(y + 3)}Z`, cD, 1.3) +
    `<circle cx="${f(x)}" cy="${f(y)}" r="6" fill="${c}" stroke="${OL}" stroke-width="1.5"/><circle cx="${f(x)}" cy="${f(y)}" r="3" fill="${cD}" stroke="${OL}" stroke-width="1"/>`;
  // the plum velvet canopy over the grand stand: two posts, a bar with a scalloped swag, curtains tied back with gold rope
  function canopyBack(cx, top, foot, half) {
    const L = cx - half, R = cx + half;
    let t = fl(`M${f(L)} ${top + 4}H${f(R)}V${foot}H${f(L)}Z`, PAL.plumD);
    for (let i = 1; i < 6; i++) t += ln(`M${f(L + (i * 2 * half) / 6)} ${top + 34}V${foot}`, "#3b2850", 2);
    return t;
  }
  // mini gourds for the garland (the house drawings, small)
  const MINI = ["acorn", "jackbelittle", "golden", "red", "delicata"].map((id) => LIST.find((g) => g.id === id)).filter(Boolean);
  function canopy(cx, top, foot, half) {
    const post = "#6f4a32", gold = "#e2b04f", L = cx - half, R = cx + half;
    let t = "";
    // the curtains hang outside the posts, gathered at the tie-backs
    [-1, 1].forEach((d) => {
      const px = cx + d * half, o = px + d * 16, mid = top + 66;
      t += shp(`M${f(px - d * 2)} ${top + 6}L${f(o + d * 6)} ${top + 6}Q${f(o + d * 2)} ${mid - 20} ${f(o - d * 4)} ${mid}Q${f(o + d * 8)} ${mid + 40} ${f(o + d * 12)} ${foot}L${f(px + d * 2)} ${foot}L${f(px + d * 2)} ${mid}Z`, PAL.plum, 2);
      t += ln(`M${f(o)} ${top + 10}Q${f(o - d * 2)} ${mid - 22} ${f(o - d * 6)} ${mid - 2}M${f(o + d * 2)} ${mid + 6}Q${f(o + d * 6)} ${mid + 40} ${f(o + d * 8)} ${foot - 4}`, PAL.plumD, 1.6);
      t += shp(`M${f(px)} ${mid - 3}Q${f(o)} ${mid - 6} ${f(o + d * 3)} ${mid + 1}Q${f(o)} ${mid + 4} ${f(px)} ${mid + 3}Z`, gold, 1.3);
      t += ln(`M${f(o + d * 2)} ${mid + 2}l${d * 2} 9M${f(o + d * 2)} ${mid + 2}l${d * -1} 9`, gold, 1.6);
    });
    // the posts, each with a round finial
    [L, R].forEach((px) => {
      t += `<rect x="${f(px - 3.5)}" y="${top}" width="7" height="${foot - top}" fill="${post}" stroke="${OL}" stroke-width="2"/>`;
      t += `<circle cx="${f(px)}" cy="${top - 4}" r="5" fill="${gold}" stroke="${OL}" stroke-width="1.6"/>`;
    });
    // the bar and the swag: three plum scallops with a gold braid and tassels
    t += `<rect x="${f(L - 8)}" y="${top}" width="${2 * half + 16}" height="7" rx="3" fill="${post}" stroke="${OL}" stroke-width="2"/>`;
    const n = 3, sw = (2 * half) / n;
    let d = `M${f(L)} ${top + 6}H${f(R)}`;
    for (let i = n - 1; i >= 0; i--) d += `Q${f(L + (i + 0.5) * sw)} ${top + 42} ${f(L + i * sw)} ${top + 6}`;
    t += shp(d + "Z", PAL.plum, 2);
    for (let i = 0; i < n; i++) t += ln(`M${f(L + i * sw + 3)} ${top + 11}Q${f(L + (i + 0.5) * sw)} ${top + 37} ${f(L + (i + 1) * sw - 3)} ${top + 11}`, gold, 2.2);
    for (let i = 1; i < n; i++) t += ln(`M${f(L + i * sw)} ${top + 7}V${top + 14}`, gold, 1.4) + `<path d="M${f(L + i * sw - 2.2)} ${top + 14}h4.4l-0.8 7h-2.8Z" fill="${gold}" stroke="${OL}" stroke-width="1"/>`;
    // the harvest garland along the bar: autumn leaves all the way, mini gourds tucked in, a trailing end each side
    const lc = ["#e8963a", "#c8582c", "#e2b04f", "#b9692e", "#8a9a4a"];
    for (let i = 0, gx = L - 14; gx <= R + 14; i++, gx += 8) t += fallLeaf(gx, top + 2 + (i % 2 ? -2 : 2), 5.2, (i * 67) % 360, lc[i % lc.length]);
    [-1, 1].forEach((d) => { for (let j = 0; j < 3; j++) t += fallLeaf(cx + d * (half + 12) + d * j, top + 12 + j * 9, 4.8, 90 + d * 20 + j * 30, lc[(j + 2) % lc.length]); });
    [[-0.78, 0], [-0.4, 1], [0, 2], [0.4, 3], [0.78, 4]].forEach(([u, k]) => {
      const m = MINI[k % MINI.length]; if (!m) return;
      const z = k === 2 ? 20 : 16;
      t += `<image href="${m.src}" x="${f(cx + u * half - z / 2)}" y="${f(top + 5 - z)}" width="${z}" height="${z}"/>`;
    });
    return t;
  }
  // a little paper lantern on a string, unlit (dusky) or lit (warm, with a flat glow ring behind it)
  function lamp(x, y, lit) {
    const body = lit ? "#f2b84a" : "#6a5878", rib = lit ? "#d98a2e" : "#54445f";
    let t = lit ? `<circle class="wv-halo" cx="${f(x)}" cy="${f(y + 10)}" r="11" fill="#7d5f7a"/><circle cx="${f(x)}" cy="${f(y + 10)}" r="7.5" fill="#a8707a"/>` : "";
    t += ln(`M${f(x)} ${f(y - 3)}V${f(y + 1)}`, OL, 1.2);
    t += `<rect x="${f(x - 3)}" y="${f(y + 1)}" width="6" height="2.6" rx="1" fill="#3a2a2e"/>`;
    t += `<rect x="${f(x - 6)}" y="${f(y + 3.4)}" width="12" height="13" rx="5.5" fill="${body}" stroke="${OL}" stroke-width="1.4"/>`;
    t += ln(`M${f(x - 2)} ${f(y + 4.5)}V${f(y + 15.5)}M${f(x + 2)} ${f(y + 4.5)}V${f(y + 15.5)}`, rib, 1);
    t += `<rect x="${f(x - 3)}" y="${f(y + 16.2)}" width="6" height="2.6" rx="1" fill="#3a2a2e"/>` + ln(`M${f(x)} ${f(y + 19)}v4`, lit ? "#d23f3a" : "#54445f", 1.6);
    return t;
  }
  function win(stage, items, at, motion) {
    const n = items.length, W = 360, ground = 266, r = rng(99);
    let s = `<rect x="-300" y="-300" width="${W + 600}" height="900" fill="${PAL.sky0}"/>`;   // past the viewBox, so a tall table is filled too
    // the dusk sky in flat bands, the last orange light low down; the moon with clouds across it, bats
    s += fl(`M-300 104Q90 94 180 104T660 102V600H-300Z`, PAL.sky1) + fl(`M-300 160Q90 152 180 160T660 158V600H-300Z`, PAL.sky2) + fl(`M-300 196Q90 190 180 196T660 194V600H-300Z`, PAL.glowR) + fl(`M-300 208Q90 204 180 208T660 206V600H-300Z`, PAL.glowO);
    s += cloud(150, 128, 1.3, PAL.cloudD) + cloud(30, 150, 0.9, PAL.cloud);
    const MX = 322, MY = 64, MR = 21;
    s += moon(MX, MY, MR);
    s += `<g class="wv-moon" style="opacity:0"><circle cx="${MX}" cy="${MY}" r="${MR + 17}" fill="#5d5684"/><circle cx="${MX}" cy="${MY}" r="${MR + 9}" fill="#7a749d"/><circle cx="${MX}" cy="${MY}" r="${MR + 4}" fill="#a29ec0"/>` +
      `<circle cx="${MX}" cy="${MY}" r="${MR + 1}" fill="#f8eed4"/>` + [[-0.3, -0.25, 0.22], [0.32, 0.1, 0.16], [-0.05, 0.42, 0.12]].map(([a, c, z]) => `<circle cx="${f(MX + a * MR)}" cy="${f(MY + c * MR)}" r="${f(z * MR)}" fill="#ecdcb4"/>`).join("") + `</g>`;
    s += cloud(306, 90, 0.8, PAL.cloud) + cloud(344, 80, 0.55, PAL.cloudD) + cloud(54, 98, 0.8, PAL.cloudD);
    s += bat(262, 58, 0.8, 1) + bat(284, 96, 0.6, 0) + bat(64, 62, 0.6, 2) + bat(88, 80, 0.45, 1);
    // far hills, far trees, the mist lying along them, then the near bare trees (each with a crow)
    s += fl(`M-300 222Q60 204 140 216T360 212T660 216V600H-300Z`, PAL.hill);
    s += bareTree(96, 226, 74, r, "#3a3558", 2) + bareTree(272, 226, 66, r, "#3a3558", -2);
    s += fl(`M-300 220Q40 212 120 220T300 216T660 220V232Q300 228 120 234T-300 230Z`, PAL.mist);
    s += bareTree(6, 236, 176, r, PAL.tree, 5) + bareTree(356, 236, 164, r, PAL.tree, -5);
    s += crowSil(342, 140, 1, -1);
    s += fl(`M-300 230H660V900H-300Z`, PAL.field);
    // a low wisp of mist across the field behind the podium
    s += fl(`M-300 244Q20 238 90 243T220 241T660 243V249Q220 247 90 250T-300 249Z`, PAL.mist);
    // at the back right, a stack of hay bales with a jack-o'-lantern on top
    s += bale(300, 222, 56, 22) + bale(286, 200, 48, 22) + bale(332, 200, 44, 22) + jack(318, 202, 34);
    // the scarecrow and his crow, on his own at the back left
    const SX = 26, SK = 0.52;
    s += scarecrow(SX, 246, SK, true);
    s += `<g><path d="M62 10H298L288 27L298 44H62L72 27Z" fill="${PAL.plum}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<text x="180" y="33" text-anchor="middle" font-size="17" font-weight="600" fill="#f3e7cc">Giant Gourd Prize</text></g>`;
    // the podium: ranks laid out 6 4 2 1 3 5 (as many as there are gourds); 1st is the grand stand in the middle
    const order = [1]; for (let rk = 2; rk <= n; rk++) { if (rk % 2 === 0) order.unshift(rk); else order.push(rk); }
    const H = { 1: 62, 2: 42, 3: 33, 4: 25, 5: 19, 6: 14 };
    const w1 = 112, bw = Math.min(52, 180 / Math.max(1, n - 1)), total = w1 + bw * (n - 1);
    const gx = 180, standTop = ground - H[1];
    s += canopyBack(gx, 66, standTop + 2, 64);
    // the warm glow behind the champion: a scalloped ring of light (flat), it blooms as the giant grows
    const gcy = standTop - 70;
    let ring = "";
    for (let i = 0; i < 28; i++) { const a = (i * Math.PI) / 14, rr = i % 2 ? 56 : 61; ring += (i ? "L" : "M") + f(gx + Math.cos(a) * rr) + " " + f(gcy + Math.sin(a) * rr); }
    s += `<g class="wv-glow" style="opacity:0"><path d="${ring}Z" fill="${PAL.glowR}"/><circle cx="${gx}" cy="${gcy}" r="47" fill="${PAL.glowO}"/><circle cx="${gx}" cy="${gcy}" r="34" fill="#f0b46a"/></g>`;
    s += canopy(gx, 66, standTop + 2, 64);
    // two strings of paper lanterns from the canopy out to the trees: they light one by one as the gourds arrive,
    // from the outside in, the last as the champion lands
    const lamps = [];
    [-1, 1].forEach((d) => {
      const x0 = gx + d * 72, y0 = 69, x1 = gx + d * 196, y1 = 92, mx = gx + d * 134, my = 132;
      s += ln(`M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}`, OL, 1.2);
      [0.25, 0.5, 0.75].forEach((u) => {
        const v = 1 - u, lx = v * v * x0 + 2 * u * v * mx + u * u * x1, ly = v * v * y0 + 2 * u * v * my + u * u * y1;
        lamps.push({ u, d, h: `<g transform="translate(${f(lx)} ${f(ly)})">${lamp(0, 0, false)}<g class="wv-lamp" style="opacity:0">${lamp(0, 0, true)}</g></g>` });
      });
    });
    lamps.sort((a, c) => c.u - a.u || a.d - c.d);
    s += lamps.map((l) => l.h).join("");
    let x = gx - total / 2;
    const place = {};
    s += `<rect x="${f(x - 8)}" y="${ground + 3}" width="${f(total + 16)}" height="11" rx="5.5" fill="${PAL.fieldD}"/>`;
    order.forEach((rank) => {
      const w = rank === 1 ? w1 : bw, top = ground - H[rank];
      if (rank === 1) s += stand(gx, top, ground + 4, w1);
      else {
        s += crate(x, top, w, ground);
        if (rank === 2) s += smallRibbon(x + w / 2, top + 13, "#5b8fd6", "#40699f");
        if (rank === 3) s += smallRibbon(x + w / 2, top + 12, "#efe2c6", "#cdbb94");
      }
      place[rank] = { x: x + w / 2, top: top - 5, side: x + w / 2 < gx ? -1 : 1 };
      x += w;
    });
    // the ground in front: straw strewn about, fallen leaves, and a bale with a jack-o'-lantern at the front left
    const strawLn = [[60, 284, 9, -2], [128, 280, 8, 2], [214, 286, 9, -3], [262, 279, 7, 2], [312, 290, 9, -1], [170, 294, 8, 3]];
    strawLn.forEach(([a, b, c, d2]) => { s += ln(`M${a} ${b}l${c} ${d2}`, PAL.straw, 2); });
    const gcols = ["#c8702c", "#b9692e", "#e0b13a", "#a85a2a"];
    [[96, 286, 30], [150, 300, 200], [238, 296, 110], [292, 282, 300], [340, 302, 60], [118, 312, 150]].forEach(([lx, ly, rot], i) => { s += fallLeaf(lx, ly, 5.5, rot, gcols[i % 4]); });
    s += bale(-16, 282, 74, 26) + jack(22, 284, 36);
    s += bale(312, 288, 64, 24);
    // the crow: on the scarecrow's left arm at the end; it flaps up there from the front bale while the gourds arrive
    const CX = f(SX - 40 * SK), CY = f(246 - 101 * SK);
    s += `<g transform="translate(${CX} ${CY}) scale(${SK})"><g class="wv-crow">${crow(0, 0, 0.95)}` +
      `<path class="wv-wing" style="opacity:0" d="M-2 -10Q8 -34 24 -30Q18 -20 10 -6Z" fill="#34313f" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/></g></g>`;
    // the gourds: each parked on its step (lightest = lowest rank)
    const size = Math.min(54, bw * 0.98);
    for (let i = 0; i < n - 1; i++) {
      const p = place[n - i];
      s += `<g transform="translate(${f(p.x)} ${f(p.top + 2)})"><g class="wv-in" style="opacity:0"><image href="${items[i].src}" x="${f(-size / 2)}" y="${f(-size)}" width="${f(size)}" height="${f(size)}"/></g></g>`;
    }
    const p1 = place[1], cS = 52, last = items[n - 1];
    s += `<g transform="translate(${gx} ${f(p1.top + 3)})"><g class="wv-champ" style="opacity:0"><image href="${last.src}" x="${-cS / 2}" y="${-cS}" width="${cS}" height="${cS}"/></g></g>`;
    // the giant: the champion again, drawn big (with a finer outline), standing on the grand stand; it grows out of
    // the small one in the same spot
    const G = 168, big = (BY[last.src] && BY[last.src].big) || last.src;
    s += `<g transform="translate(${gx} ${f(p1.top + 3)})"><g class="wv-giant" style="opacity:0"><image href="${big}" x="${-G / 2}" y="${f(-G * 0.97)}" width="${G}" height="${G}"/></g></g>`;
    // the rosette is pinned onto the giant itself, on its front at chest height (Jaime, 2026-12-31: "since the gourd is
    // getting so large, let's put the ribbon right on it"); PIN says where it fits wholly inside each gourd's body
    const pin = PIN[(BY[last.src] || {}).id] || PIN_ANY, [pu, pv, pr, prot, ptl] = pin;
    const rx = gx + ((pu - 50) * G) / 100, ry = p1.top + 3 - G * 0.97 + (pv * G) / 100, rk = pr / 16;
    s += `<g transform="translate(${f(rx)} ${f(ry)})"><g class="wv-ros" style="opacity:0">` +
      `<circle cx="1.6" cy="2.4" r="${f(pr * 1.02)}" fill="#3a2418" opacity="0.28"/>${rosette(0, 0, pr, "small", prot, ptl)}` +
      `<circle cx="${f(Math.sin((prot * Math.PI) / 180) * 14.8 * rk)}" cy="${f(-Math.cos((prot * Math.PI) / 180) * 14.8 * rk)}" r="${f(2.3 * Math.max(0.8, rk))}" fill="#f6c84c" stroke="${OL}" stroke-width="1.1"/></g></g>`;
    // leaves: a few drifting down all along, then a flurry for the finale
    const cols = ["#e8963a", "#c8582c", "#e2b04f", "#b9692e"];
    const tRos0 = 0.35 + n * (3.0 / n) + 0.55 + 1.75;
    for (let i = 0; i < 14; i++) {
      const d = f(tRos0 * Math.sqrt(i / 14) - 0.4), lx = 20 + ((i * 97) % 320);
      s += `<g transform="translate(${lx} -14)"><g class="wv-drift" style="animation-delay:${Math.max(0, d)}s;opacity:0">${fallLeaf(0, 0, 6.5, i * 77, cols[(i + 1) % 4])}</g></g>`;
    }
    for (let i = 0; i < 16; i++) {
      const lx = 12 + ((i * 53) % 336), d = (i % 5) * 0.23;
      s += `<g transform="translate(${lx} -14)"><g class="wv-leaf" style="animation-delay:${d}s">${fallLeaf(0, 0, 7, (i * 47) % 360, cols[i % cols.length])}</g></g>`;
    }
    stage.innerHTML = s;
    const q = (sel) => [...stage.querySelectorAll(sel)];
    const gs = q(".wv-in"), champ = stage.querySelector(".wv-champ"), giant = stage.querySelector(".wv-giant"), ros = stage.querySelector(".wv-ros");
    const drift = q(".wv-drift"), lampEls = q(".wv-lamp"), glow = stage.querySelector(".wv-glow"), moonB = stage.querySelector(".wv-moon");
    const crowEl = stage.querySelector(".wv-crow"), wing = stage.querySelector(".wv-wing");
    const step = 3.0 / n, beats = [];
    if (motion) at(0.05, () => drift.forEach((l) => l.classList.add("wv-leaf", "fall")));
    // the line-up: each gourd rolls in along the ground from its nearer side, then hops up onto its step
    const roll = (el, p, sz, t) => {
      beats.push(t + 0.55);
      at(t, () => {
        el.style.opacity = "1";
        if (motion) {
          const dx = p.side < 0 ? -(p.x + 40) : W - p.x + 40, dy = ground - p.top - 2, spin = Math.round((dx / (sz / 2)) * 40);
          el.style.transformOrigin = `0px ${-sz / 2}px`;
          el.animate([{ transform: `translate(${dx}px, ${dy}px) rotate(${spin}deg)` },
            { transform: `translate(${f(dx * 0.22)}px, ${dy}px) rotate(${Math.round(spin * 0.18)}deg)`, offset: 0.55 },
            { transform: `translate(${f(dx * 0.08)}px, ${Math.min(-18, -dy * 0.5)}px) rotate(0deg)`, offset: 0.76 },
            { transform: "translate(0, 3px) scale(1.1, 0.88)", offset: 0.9 }, { transform: "translate(0, 0)" }], { duration: 760, easing: "cubic-bezier(.3,.65,.45,1)" });
        }
      });
    };
    gs.forEach((el, i) => roll(el, place[n - i], size, 0.35 + i * step));
    roll(champ, p1, cS, 0.35 + (n - 1) * step);
    // the lanterns light one by one, outside in, the last as the champion lands
    const tLit0 = 0.95, tLit1 = 0.35 + (n - 1) * step + 0.6;
    lampEls.forEach((el, j) => at(tLit0 + (j * (tLit1 - tLit0)) / (lampEls.length - 1), () => {
      el.style.opacity = "1";
      if (motion) el.animate([{ transform: "scale(0.6)", opacity: 0 }, { transform: "scale(1.15)", opacity: 1, offset: 0.6 }, { transform: "none", opacity: 1 }], { duration: 380, easing: "ease-out" });
    }));
    // the crow flaps up from the front bale onto the scarecrow's arm
    const fdx = (52 - CX) / SK, fdy = (280 - CY) / SK;
    if (motion) crowEl.style.transform = `translate(${f(fdx)}px, ${f(fdy)}px)`;
    at(1.5, () => {
      crowEl.style.transform = "";
      if (!motion) return;
      crowEl.animate([{ transform: `translate(${f(fdx)}px, ${f(fdy)}px)` }, { transform: `translate(${f(fdx * 0.6)}px, ${f(fdy * 0.2 - 60)}px) rotate(-8deg)`, offset: 0.55 },
        { transform: "translate(0, -14px) rotate(4deg)", offset: 0.85 }, { transform: "none" }], { duration: 1200, easing: "ease-in-out" });
      wing.style.transformOrigin = "0px -10px";
      wing.animate([0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => ({ opacity: k < 8 ? 1 : 0, transform: `scaleY(${k % 2 ? -0.5 : 1})` })), { duration: 1150 });
    });
    // the champion grows GIANT on its grand stand, wobbles, and the rosette is pinned onto it
    const tGrow = 0.35 + n * step + 0.55, tRos = tGrow + 1.75, end = tRos + 2.0;
    beats.push(tGrow + 1.3);
    at(tGrow, () => {
      champ.style.opacity = "0"; giant.style.opacity = "1"; glow.style.opacity = "1";
      if (motion) {
        glow.style.transformOrigin = `${gx}px ${gcy}px`;
        glow.animate([{ transform: "scale(0.1)", opacity: 0 }, { transform: "scale(1.08)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }], { duration: 1500, easing: "ease-out" });
        const k0 = cS / G;
        giant.animate([
          { transform: `scale(${k0})` },
          { transform: "scale(0.45)", offset: 0.32 },
          { transform: "scale(1.1, 0.92)", offset: 0.7 },
          { transform: "scale(0.95, 1.06)", offset: 0.82 },
          { transform: "scale(1.03, 0.98)", offset: 0.92 },
          { transform: "scale(1)" }], { duration: 1550, easing: "ease-out" });
      }
    });
    at(tRos, () => {
      ros.style.opacity = "1";
      // the moon brightens behind it all as the rosette goes on
      moonB.style.transition = motion ? "opacity 0.9s" : "none"; moonB.style.opacity = "1";
      if (motion) {
        ros.animate([{ transform: "translateY(-170px) scale(0.5) rotate(-24deg)" }, { transform: "translateY(8px) scale(1.12) rotate(5deg)", offset: 0.7 }, { transform: "none" }], { duration: 650, easing: "ease-out" });
        q(".wv-leaf").forEach((l) => { if (!l.classList.contains("wv-drift")) l.classList.add("fall"); });
      }
    });
    function finish() {
      [...gs, champ, giant, ros, glow, crowEl, wing, ...lampEls].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
      lampEls.forEach((el) => { el.style.opacity = "1"; });
      glow.style.opacity = "1"; moonB.style.transition = "none"; moonB.style.opacity = "1"; crowEl.style.transform = "";
      gs.forEach((el) => { el.style.opacity = "1"; });
      champ.style.opacity = "0"; giant.style.opacity = "1"; ros.style.opacity = "1";
      q(".wv-leaf").forEach((l) => l.classList.remove("fall"));
      drift.forEach((l) => l.classList.remove("wv-leaf"));
    }
    return { end, beats, champAt: tGrow, prizeAt: tRos, finish };
  }

  // the stitched velvet and the old wooden table round it (the scales stand straight on the velvet)
  const STITCH = "%23f0a04a";
  T.gourds = {
    id: "gourds", label: "Gourds", name: "Prize Gourds", tag: "a weighing puzzle", cardTitle: "Judge's Card",
    one: "gourd", many: "gourds", winTitle: "Giant gourd prize", nextWord: "Next weigh-day",
    help: {
      intro: "It's weigh-day at the Sunville harvest fair, just as the sun goes down. Every gourd has a secret weight, and the balance scales are the only way to tell.",
      looks: "Looks don't tell: a giant pumpkin can be hollow as a drum, and a tiny squash can be solid all the way through.",
    },
    colours: { felt: "#2f2e4c", rail: "#6b4e3e", line: "#4a4870", wall: PAL.sky0, title: "#5b3f73", shadow: "#d9c8e0", tagc: "#7a5a8a", panel: "#efe2c6",
      accent: "#f0a04a", accentLedge: "#b46a26", strip: "#3f3a62", stripPaper: "#efe2c6", stripLine: "#a29ec0", cardTitle: "#5b3f73", pager: "#f0a04a", pagerLedge: "#b46a26" },
    scale: { brass: "#dcab4c", brassD: "#a0742a", brassL: "#f0cc7a", pan: "#e6b85c", panD: "#bf8f36", chain: "#c9a066", shadow: "#1f1e36",
      tag: "#efe2c6", chip: "#f0a04a", chipEmpty: "#efe2c6", ring: "#f6d58a", ringLine: "#f0a04a", tick: "#efe2c6", tickLine: "#4f7d52" },
    css: [
      `#shelf { padding-bottom: 10px; background: #2f2e4c; border: 8px solid #6b4e3e; outline: 2.5px solid var(--ink); outline-offset: 0; box-shadow: inset 0 0 0 2px var(--ink), 0 5px 0 #3a2c24; }`,
      `#shelf::before { content: ""; position: absolute; inset: 6px; border: 1.8px dashed #f0a04a; border-radius: 8px; pointer-events: none; }`,
      `.fringe { display: none; }`,
      `.weigh-card { background: #efe2c6; margin-top: 12px; border-color: var(--ink); box-shadow: 0 4px 0 #2a2640; position: relative; }`,
      `.weigh-card::before { content: ""; position: absolute; inset: 5px; border: 1.5px dashed #d9c8a2; border-radius: 11px; pointer-events: none; }`,
      `.wc-title { display: inline-block; background: #5b3f73; color: #f3e7cc; font-style: normal; font-size: 1rem; padding: 1px 18px; margin-top: -17px; position: relative; clip-path: polygon(0 0, 100% 0, 94% 50%, 100% 100%, 0 100%, 6% 50%); }`,
      `.wc-sub { position: relative; color: #7a6a7a; }`,
      `.wi.has .slot { background: #f0a04a; box-shadow: 0 2px 0 #b46a26; }`,
      `.wi.sel .slot { border: 3px solid #e0702c; background: #efe2c6; box-shadow: 0 0 0 3px #f3c99a; }`,
      `.pad button.used { background: #5f5b7c; color: #c9c4e0; border-color: #a29ec0; box-shadow: 0 3px 0 #2a2640; }`,
      `.how-pic .felt { background: #2f2e4c; border-color: #6b4e3e; }`,
      `.page svg.scale.sc-t { border-top-color: #4a4870; } .page svg.scale.sc-l { border-left-color: #4a4870; }`,
    ].join("\n"),
    icon: PUMPKIN.src,
    load, wall, orn, win, scarecrow,
    prize: (x, y, k) => rosette(x, y, 17 * k),
    // the win card's picture: the champion with its rosette pinned on, as in the show (PIN, scaled to the card)
    cardPic(champ) {
      const S = 112, x0 = 19, y0 = 2, big = (BY[champ.src] && BY[champ.src].big) || champ.src;
      const [pu, pv, pr, prot, ptl] = PIN[(BY[champ.src] || {}).id] || PIN_ANY, r = Math.max(11, (pr * S) / 168), rk = r / 16;
      const rx = x0 + (pu * S) / 100, ry = y0 + (pv * S) / 100;
      return `<ellipse cx="75" cy="111" rx="48" ry="7" fill="#e6dccb"/><image href="${big}" x="${x0}" y="${y0}" width="${S}" height="${S}"/>` +
        `<g transform="translate(${f(rx)} ${f(ry)})"><circle cx="1.2" cy="1.8" r="${f(r * 1.02)}" fill="#3a2418" opacity="0.28"/>${rosette(0, 0, r, "small", prot, ptl)}` +
        `<circle cx="${f(Math.sin((prot * Math.PI) / 180) * 14.8 * rk)}" cy="${f(-Math.cos((prot * Math.PI) / 180) * 14.8 * rk)}" r="${f(2.3 * Math.max(0.8, rk))}" fill="#f6c84c" stroke="${OL}" stroke-width="1.1"/></g>`;
    },
  };
})();
