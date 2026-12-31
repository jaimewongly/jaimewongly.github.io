/* Carrot Patch by night: "Pumpkin Patch" (Jaime's pick from the spooky mock-ups, option B "Misty Midnight", 2026-12-31).
 * Cute by day, spooky by night. The sunny garden stays the default; the little day/night switch at the end of the size
 * row turns the patch into a moonlit pumpkin patch in blue-teal fog: covered squares are pumpkin leaves, dug squares
 * are warm dark soil with glowing pastel numbers, little pumpkins instead of carrots and sleepy little ghosts instead of
 * moles. The scene: the moon, bare trees, the brown shed (never a barn), a crooked fence, a lantern on a post, the Prize
 * Gourds scarecrow and his crow (copied from weigh-in/themes/gourds.js), a jack-o'-lantern and a ghost or two.
 * The puzzle, the saves and the win's beats are the same in both looks; only the art and the words change.
 * House rule for theme toggles (handbook style-guide.md): the first visit opens the day; after that the last pick,
 * kept in its own key (carrot-patch-theme), never in the game's save.
 *   NIGHT.on() -> true by night        NIGHT.popped(rise, sing, lookX) / NIGHT.hat(x, y, rot): the win's pop-up ghosts
 * ART.carrot / carrotTop / sprout / mole follow the look (getters over js/art.js). */
(function () {
  "use strict";
  const KEY = "carrot-patch-theme";
  const root = document.documentElement;
  const on = () => root.dataset.theme === "night";
  const OL = "#7a4e32";
  const f = (n) => Math.round(n * 10) / 10;
  // a smooth closed curve through points (from weigh-in/themes/gourd-kit.js)
  function sm(pts, t = 1, closed = true) {
    const n = pts.length, g = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      d += `C${f(p1[0] + ((p2[0] - p0[0]) / 6) * t)} ${f(p1[1] + ((p2[1] - p0[1]) / 6) * t)} ${f(p2[0] - ((p3[0] - p1[0]) / 6) * t)} ${f(p2[1] - ((p3[1] - p1[1]) / 6) * t)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d + (closed ? "Z" : "");
  }
  const shp = (d, c, w = 2.2, line = OL) => `<path d="${d}" fill="${c}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const ln = (d, c, w = 1.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fl = (d, c) => `<path d="${d}" fill="${c}"/>`;

  // ---------- the night palette (Misty Midnight) ----------
  const C = {
    sky0: "#1f3442", sky1: "#28455a", sky2: "#355a70", hill: "#1d313c", hill2: "#243a46", mist: "#5f8494", mistLow: "#2a4048",
    ground: "#1d2e34", groundD: "#182730", tree: "#14242c", treeFar: "#1a2e38", moon: "#efe2c2", moonD: "#ddcca6", cloud: "#28455a", bat: "#3f6472",
    fence: "#6a5a50", fenceD: "#4e4038", stone: "#2e4248", glow: "#2e3a38", glow2: "#3a4642", lit: "#ffd36a",
    ghost: "#c4d8df", ghostShade: "#a6c0ca", ghostFar: "#6f95a3", ghostInk: "#3a4a58",
    leafBase: "#163230", leaf: "#356552", leafL: "#4a7c62", leafLine: "#0f2420", vein: "#1f4438", tendril: "#6f8f60",
    dug: "#6e5646", dugD: "#5e4838", dugL: "#7d6452", hole: "#2c211c", holeD: "#1c1512",
  };

  // ---------- the tiles' art: little pumpkins, sleepy ghosts ----------
  const P = () => window.HOUSE_PROPS;
  const pumpkin = (x, y, size, v = 0) => (P() ? P().svg("pumpkin", { x, y, size, variant: v }) : "");
  // the dig button, the card and the confetti: a little round pumpkin
  const pumpkinIcon = (extra = "") => `<svg viewBox="-21 -34 42 40" ${extra} aria-hidden="true">${pumpkin(0, 2, 40)}</svg>`;
  // what pops up out of every dug square at the win: a pumpkin rising out of a mound of night soil
  const pumpkinTop = `<svg viewBox="0 0 40 40" aria-hidden="true">${pumpkin(20, 34, 34)}<path d="M5 37 C8 31 32 31 35 37 Z" fill="${C.dugD}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/></svg>`;
  // a dug square sometimes turns up a little butter pumpkin
  const smallPumpkin = `<svg viewBox="0 0 40 40" aria-hidden="true">${pumpkin(20, 35, 30, 1)}</svg>`;

  // a little sheet ghost in the 40 box, its head top at y 8.5 like the mole's (so the win's hat lands right);
  // asleep: closed-eye smiles and a tiny round mouth (the .m-nose, which twitches on the beats of the win);
  // woken: open oval eyes, a little "o" and pink cheeks (cute, never scary)
  const GHOST = sm([[20, 8.5], [29, 11.5], [32.5, 20], [33, 29], [34.5, 35.5], [30, 33.5], [25.5, 36], [20, 33.6], [14.5, 36], [10, 33.5], [5.5, 35.5], [7, 29], [7.5, 20], [11, 11.5]], 0.9);
  function ghostTile(awake) {
    let s = `<svg viewBox="0 0 40 40" aria-hidden="true">`;
    s += `<ellipse cx="20" cy="35.6" rx="15" ry="3.4" fill="${C.hole}"/>`;
    s += shp(GHOST, C.ghost, 2.2);
    s += fl(sm([[27.5, 13.5], [31, 19], [31.6, 28], [33, 34], [29.6, 32.4], [29.4, 24]], 0.8), C.ghostShade);
    if (awake) {
      s += `<ellipse cx="11.5" cy="23.5" rx="2.8" ry="1.9" fill="#f2b8c8"/><ellipse cx="28.5" cy="23.5" rx="2.8" ry="1.9" fill="#f2b8c8"/>`;
      s += `<ellipse cx="15.4" cy="17.6" rx="1.9" ry="2.7" fill="${C.ghostInk}"/><ellipse cx="24.6" cy="17.6" rx="1.9" ry="2.7" fill="${C.ghostInk}"/>`;
      s += ln("M12.4 13 L16.4 14.4 M27.6 13 L23.6 14.4", C.ghostInk, 1.5);
      s += `<ellipse class="m-nose" cx="20" cy="23.4" rx="2" ry="2.6" fill="${C.ghostInk}"/>`;
    } else {
      s += `<ellipse cx="12" cy="22.4" rx="2.6" ry="1.7" fill="#e8c4d0"/><ellipse cx="28" cy="22.4" rx="2.6" ry="1.7" fill="#e8c4d0"/>`;
      s += ln("M13.2 17.4 C14.4 19.4 16.6 19.4 17.8 17.4 M22.2 17.4 C23.4 19.4 25.6 19.4 26.8 17.4", C.ghostInk, 1.6);
      s += `<ellipse class="m-nose" cx="20" cy="21.6" rx="1.3" ry="1.6" fill="${C.ghostInk}"/>`;
    }
    return s + `</svg>`;
  }

  // ---------- the win's pop-up ghosts (js/twobits.js asks for these by night) ----------
  // a ghost rising straight up out of its square: its tail stretches down into the soil, eyes open, singing its note
  function popped(r, sing, lookX) {
    const y = (v) => f(v - r);
    const body = `M7 36 C7.4 ${y(26)} 7 ${y(18)} 11 ${y(11.5)} C14 ${y(9.2)} 17 ${y(8.5)} 20 ${y(8.5)} C23 ${y(8.5)} 26 ${y(9.2)} 29 ${y(11.5)} C33 ${y(18)} 32.6 ${y(26)} 33 36 Z`;
    let s = shp(body, C.ghost, 2.2);
    s += `<ellipse cx="20" cy="36.2" rx="15.5" ry="3" fill="${C.hole}" stroke="${OL}" stroke-width="1.8"/>`;
    s += `<g transform="translate(0 ${f(-r)})"><ellipse cx="11.5" cy="23.4" rx="2.8" ry="1.9" fill="#f2b8c8"/><ellipse cx="28.5" cy="23.4" rx="2.8" ry="1.9" fill="#f2b8c8"/>`;
    s += `<ellipse cx="${f(15.4 + lookX)}" cy="17.6" rx="1.8" ry="2.6" fill="${C.ghostInk}"/><ellipse cx="${f(24.6 + lookX)}" cy="17.6" rx="1.8" ry="2.6" fill="${C.ghostInk}"/>`;
    s += sing > 0.15 ? `<ellipse cx="20" cy="24" rx="${f(1.6 + sing * 1.3)}" ry="${f(1.3 + sing * 2.2)}" fill="${C.ghostInk}"/>` : `<ellipse cx="20" cy="22.4" rx="1.3" ry="1.6" fill="${C.ghostInk}"/>`;
    return s + `</g>`;
  }
  // a tiny witch's hat (the scarecrow's hat, small): a floppy brim, a crooked crown, an orange band
  const hat = (x, y, rot = 0) => `<g class="m-hat" transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round">` +
    `<ellipse cx="0" cy="0" rx="12" ry="3" fill="#3a3550"/><path d="M-6.4 -0.8 L-3.2 -10 L1.6 -15.5 L6 -16 L3.2 -12.4 L6.4 -0.8 C3 0.6 -3 0.6 -6.4 -0.8Z" fill="#3a3550"/>` +
    `<path d="M-6 -2.6 C-2.6 -1.4 2.6 -1.4 6 -2.6 L6.4 -0.8 C3 0.6 -3 0.6 -6.4 -0.8Z" fill="#f0a04a" stroke-width="1.2"/></g>`;

  // ---------- scenery (the Prize Gourds pieces from weigh-in/themes/gourds.js, in this game's night colours) ----------
  const cloud = (x, y, k, c) => `<path transform="translate(${f(x)} ${f(y)}) scale(${k})" d="M-30 0Q-30 -14 -14 -13Q-6 -28 10 -20Q30 -20 30 0Z" fill="${c}"/>`;
  const bat = (x, y, k, flap = 0) => `<path transform="translate(${f(x)} ${f(y)}) scale(${k})" fill="${C.bat}" d="M0 -2C1.6 -2 2.2 -0.6 2.4 0C4 ${-3 - flap} 8 ${-5 - flap} 12 ${-3 - flap}C10.6 -1 11 1 11.6 2.6C10 1.4 8.4 1.6 7.4 3C6.4 1.8 5 1.8 4 3C3.2 2 2 2.2 0 4.4C-2 2.2 -3.2 2 -4 3C-5 1.8 -6.4 1.8 -7.4 3C-8.4 1.6 -10 1.4 -11.6 2.6C-11 1 -10.6 -1 -12 ${-3 - flap}C-8 ${-5 - flap} -4 ${-3 - flap} -2.4 0C-2.2 -0.6 -1.6 -2 0 -2Z"/>`;
  const moon = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${C.moon}"/>` +
    [[-0.3, -0.25, 0.22], [0.32, 0.1, 0.16], [-0.05, 0.42, 0.12], [0.2, -0.45, 0.09]].map(([a, b, c]) => `<circle cx="${f(x + a * r)}" cy="${f(y + b * r)}" r="${f(c * r)}" fill="${C.moonD}"/>`).join("");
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
  function bareTree(x, gy, h, R, c, lean = 0) {
    const out = [], w = h * 0.07;
    out.push(`M${f(x - w * 1.9)} ${f(gy)}Q${f(x - w)} ${f(gy - h * 0.08)} ${f(x - w)} ${f(gy - h * 0.2)}Q${f(x - w * 1.1 + lean)} ${f(gy - h * 0.38)} ${f(x - w * 0.55 + lean)} ${f(gy - h * 0.46)}L${f(x + w * 0.55 + lean)} ${f(gy - h * 0.46)}Q${f(x + w * 0.9 + lean)} ${f(gy - h * 0.3)} ${f(x + w)} ${f(gy - h * 0.2)}Q${f(x + w)} ${f(gy - h * 0.08)} ${f(x + w * 1.9)} ${f(gy)}Z`);
    const tx = x + lean, ty = gy - h * 0.44;
    limb(tx, ty, h * 0.34, -112 + (R() - 0.5) * 10, w * 0.62, 3, R, out);
    limb(tx, ty, h * 0.3, -62 + (R() - 0.5) * 10, w * 0.58, 3, R, out);
    limb(tx - w * 0.2, gy - h * 0.3, h * 0.24, -150, w * 0.42, 2, R, out);
    return `<path d="${out.join("")}" fill="${c}"/>`;
  }
  const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const crowSil = (x, y, k, face = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${face * k} ${k})" fill="${C.tree}"><path d="M-6 0C-7 -6 -3 -9 1 -8C3 -12 8 -12 9 -8L13 -7L9 -5C10 -1 7 2 2 2L-10 4L-6 0Z"/></g>`;
  function crow(x, y, k) {
    const Q = (pts) => pts.map(([a, b]) => [x + a * k, y + b * k]);
    let s = shp(sm(Q([[10, -4], [24, 2], [26, 5], [12, 4]]), 0.6), "#34313f", 1.6);
    s += shp(sm(Q([[-8, -12], [-2, -16], [8, -12], [14, -4], [8, 3], [-4, 3], [-10, -4]])), "#433f52", 2);
    s += shp(sm(Q([[-2, -8], [6, -9], [12, -4], [6, 0], [-1, -2]])), "#34313f", 1.4);
    s += `<circle cx="${f(x - 9 * k)}" cy="${f(y - 17 * k)}" r="${f(7.5 * k)}" fill="#433f52" stroke="${OL}" stroke-width="2"/>`;
    s += shp(sm(Q([[-15, -19], [-25, -16], [-15, -14]]), 0.4), "#e8a83a", 1.4);
    s += `<circle cx="${f(x - 10.5 * k)}" cy="${f(y - 19 * k)}" r="${f(2.4 * k)}" fill="#f2c94c" stroke="${OL}" stroke-width="1"/><circle cx="${f(x - 11 * k)}" cy="${f(y - 19 * k)}" r="${f(1.1 * k)}" fill="${OL}"/>`;
    s += ln(`M${f(x - 2 * k)} ${f(y + 3 * k)}v${f(4 * k)}M${f(x + 3 * k)} ${f(y + 3 * k)}v${f(4 * k)}`, "#e8a83a", 1.8);
    return s;
  }
  // the Prize Gourds scarecrow: sack head with stitched X eyes and grin, a crooked hat, a red flannel shirt (plaid is
  // clothing, not a background), straw at the cuffs and hem, a rope belt, on his post, his crow on one arm.
  // Ground at (0, 0), about 100 wide and 180 tall.
  let scId = 0;
  function scarecrow(x, gy, k) {
    const id = "cp-flannel-" + (++scId);
    const straw = "#d9b85a", sack = "#d9c290", sackD = "#bfa774", thread = "#3a2a2e";
    let s = `<defs><pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(4)">` +
      `<rect width="12" height="12" fill="#b4443c"/><rect width="5" height="12" fill="#933332"/><rect width="12" height="5" fill="#933332"/><rect width="5" height="5" fill="#76282a"/>` +
      `<path d="M8.6 0V12M0 8.6H12" stroke="#e2b04f" stroke-width="0.9"/></pattern></defs>`;
    const plaid = `url(#${id})`;
    s += `<rect x="-3.6" y="-120" width="7.2" height="120" fill="#7a5236" stroke="${OL}" stroke-width="2"/>` + ln("M-1 -112V-6", "#5e3e28", 1.4);
    [[-15, -54, -19, -38], [-8, -54, -10, -36], [0, -54, 1, -37], [8, -54, 10, -38], [15, -54, 18, -40]].forEach(([a, b, c, d]) => { s += ln(`M${a} ${b}L${c} ${d}`, straw, 3); });
    [-1, 1].forEach((dd) => {
      s += shp(sm([[dd * 14, -101], [dd * 47, -99], [dd * 49, -84], [dd * 14, -82]], 0.3), plaid, 2.2);
      s += ln(`M${dd * 49} ${-97}L${dd * 58} ${-101}M${dd * 50} ${-91}L${dd * 60} ${-91}M${dd * 49} ${-86}L${dd * 57} ${-82}`, straw, 3);
      s += ln(`M${dd * 33} -99V-83`, "#6e2224", 1.4);
    });
    s += shp(sm([[-16, -103], [16, -103], [19, -77], [21, -57], [14, -52], [7, -57], [0, -51], [-7, -57], [-14, -52], [-21, -57], [-19, -77]], 0.35), plaid, 2.3);
    s += ln("M0 -101V-60", "#6e2224", 1.5);
    [-93, -83, -73].forEach((b) => { s += `<circle cx="3.6" cy="${b}" r="1.9" fill="#e8d4a0" stroke="${OL}" stroke-width="0.9"/>`; });
    s += `<g transform="rotate(-8 -10 -75)"><rect x="-16" y="-81" width="11" height="11" rx="1.5" fill="#5e6f8c" stroke="${OL}" stroke-width="1.4"/>` +
      ln("M-14.6 -79.6l2 2M-14.6 -77.6l2 -2M-8.6 -73.6l2 2M-8.6 -71.6l2 -2", "#e8d4a0", 1) + `</g>`;
    s += ln("M-20 -64H20", "#c9a05a", 3.6) + ln("M-20 -64H20", "#a8803a", 1) + ln("M-3 -64L-6 -55M1 -64L3 -55", "#c9a05a", 2.4);
    s += ln("M-7 -104L-10 -110M7 -104L10 -110M0 -104V-109", straw, 3);
    s += shp(sm([[0, -144], [16, -138], [21, -123], [15, -109], [0, -105], [-15, -109], [-21, -123], [-16, -138]], 1), sack, 2.3);
    s += fl(sm([[12, -134], [18, -126], [16, -114], [9, -109], [14, -120]], 1), sackD);
    s += ln("M-12 -109.5H12", "#8a5a34", 2.6) + `<circle cx="10" cy="-109.5" r="1.9" fill="#8a5a34" stroke="${OL}" stroke-width="1"/>` + ln("M10 -108L12 -103M10 -108L8 -103.5", "#8a5a34", 1.4);
    [-7.5, 7.5].forEach((dx) => { s += ln(`M${dx - 3.4} -129.4l6.8 6.8M${dx + 3.4} -129.4l-6.8 6.8`, thread, 2.2); });
    s += ln("M-11 -116Q-1 -110 10 -117.5", thread, 1.8);
    [-8, -4, 0, 4, 8].forEach((dx) => { const yy = -114.4 + Math.abs(dx) * 0.08 + (dx > 0 ? -dx * 0.12 : 0); s += ln(`M${dx - 0.4} ${f(yy - 2.6)}l0.8 5.2`, thread, 1.3); });
    s += `<g transform="rotate(-9 0 -140)">`;
    s += shp(sm([[-28, -139], [0, -145], [28, -139], [0, -133]], 0.6), "#2f2c3c", 2.2);
    s += shp(sm([[-13, -141], [-8, -161], [0, -175], [11, -182], [20, -178], [12, -172], [7, -160], [13, -141]], 0.6), "#2f2c3c", 2.2);
    s += `<path d="${sm([[-13, -142], [13, -142], [12, -148.5], [-12.4, -148.5]], 0.2)}" fill="#e8963a" stroke="${OL}" stroke-width="1.5"/>`;
    s += `<g transform="rotate(8 2 -158)"><rect x="-2" y="-162" width="8" height="7" rx="1" fill="#6a5a7a" stroke="${OL}" stroke-width="1.2"/></g>` + ln("M-1 -161l2 2M-1 -159l2 -2", "#e8d4a0", 0.9);
    s += `</g>` + crow(-40, -101, 0.95);
    return `<g transform="translate(${f(x)} ${f(gy)}) scale(${f(k * 100) / 100})">${s}</g>`;
  }
  // a little sheet ghost for the scene: round head, wavy hem; asleep (closed eyes) or peeking (dot eyes)
  function sceneGhost(x, y, k, body, eye, sleep) {
    const Q = (pts) => pts.map(([a, b]) => [x + a * k, y + b * k]);
    let s = shp(sm(Q([[-10, -14], [-4, -21], [4, -21], [10, -14], [11, -2], [12, 8], [8, 6], [4, 9], [0, 6], [-4, 9], [-8, 6], [-12, 8], [-11, -2]]), 0.8), body, 1.8);
    const ey = y - 11 * k;
    if (sleep) s += ln(`M${f(x - 6 * k)} ${f(ey - 0.6 * k)}Q${f(x - 3.8 * k)} ${f(ey + 2.2 * k)} ${f(x - 1.6 * k)} ${f(ey - 0.6 * k)}M${f(x + 1.6 * k)} ${f(ey - 0.6 * k)}Q${f(x + 3.8 * k)} ${f(ey + 2.2 * k)} ${f(x + 6 * k)} ${f(ey - 0.6 * k)}`, eye, 1.4 * k);
    else s += `<ellipse cx="${f(x - 3.6 * k)}" cy="${f(ey)}" rx="${f(1.7 * k)}" ry="${f(2.4 * k)}" fill="${eye}"/><ellipse cx="${f(x + 3.6 * k)}" cy="${f(ey)}" rx="${f(1.7 * k)}" ry="${f(2.4 * k)}" fill="${eye}"/>`;
    return s;
  }
  // the little brown shed (never a barn): plank walls, a dark roof, one warm window lit, a door
  function shed(x, gy) {
    let t = shp(`M${x} ${gy}V${gy - 44}H${x + 58}V${gy}Z`, "#8a5a3a", 2.2);
    t += ln(`M${x + 12} ${gy - 42}V${gy}M${x + 24} ${gy - 42}V${gy}M${x + 36} ${gy - 42}V${gy}M${x + 48} ${gy - 42}V${gy}`, "#74482d", 1.2);
    t += shp(`M${x - 6} ${gy - 42}L${x + 29} ${gy - 66}L${x + 64} ${gy - 42}Z`, "#5c3a2a", 2.2);
    t += `<rect x="${x + 7}" y="${gy - 34}" width="16" height="14" rx="2" fill="${C.lit}" stroke="${OL}" stroke-width="1.8"/>` + ln(`M${x + 15} ${gy - 34}V${gy - 20}M${x + 7} ${gy - 27}H${x + 23}`, OL, 1.3);
    t += `<rect x="${x + 33}" y="${gy - 30}" width="16" height="30" rx="2" fill="#74482d" stroke="${OL}" stroke-width="1.8"/><circle cx="${x + 45}" cy="${gy - 15}" r="1.6" fill="#d9a441"/>`;
    return t;
  }
  // a crooked wooden fence: posts that lean a little each, two wobbly rails
  function fence(x0, x1, gy, h, seed, gapAt) {
    const r = rng(seed); let t = "";
    const rails = (yy) => ln(`M${f(x0)} ${f(yy)}Q${f((x0 + x1) / 2)} ${f(yy + 4)} ${f(x1)} ${f(yy - 2)}`, OL, 5) + ln(`M${f(x0)} ${f(yy)}Q${f((x0 + x1) / 2)} ${f(yy + 4)} ${f(x1)} ${f(yy - 2)}`, C.fence, 3);
    t += rails(gy - h * 0.65);
    for (let x = x0; x <= x1; x += 26) {
      const lean = (r() - 0.5) * 10, hh = h * (0.85 + r() * 0.3);
      t += shp(`M${f(x - 5)} ${f(gy)}L${f(x - 5 + lean)} ${f(gy - hh + 6)}L${f(x + lean)} ${f(gy - hh)}L${f(x + 5 + lean)} ${f(gy - hh + 6)}L${f(x + 5)} ${f(gy)}Z`, C.fence, 2);
      t += ln(`M${f(x + 2 + lean * 0.6)} ${f(gy - hh + 10)}L${f(x + 2)} ${f(gy - 4)}`, C.fenceD, 1.2);
    }
    t += rails(gy - h * 0.3);
    return t;
  }
  // the jack-o'-lantern: the house pumpkin, big, its carved face lit from inside
  function jack(x, by, size) {
    const k = (size / 40) * 1.9;
    return pumpkin(x, by, size) + `<g transform="translate(${f(x)} ${f(by)}) scale(${f(k * 100) / 100})" stroke="${OL}" stroke-width="0.7" stroke-linejoin="round" fill="${C.lit}">` +
      `<path d="M-6.2 -5.2 L-3.6 -8.6 L-1.2 -5.2Z M1.2 -5.2 L3.6 -8.6 L6.2 -5.2Z"/>` +
      `<path d="M-6.6 -3.4 Q0 1.4 6.6 -3.4 L4.4 -2.4 L2.8 -3.6 L1.2 -1.8 L-1.2 -1.8 L-2.8 -3.6 L-4.4 -2.4Z"/></g>`;
  }
  const lanternPost = (x, gy, k) => `<g transform="translate(${f(x)} ${f(gy)}) scale(${f(k * 100) / 100})">` +
    ln("M0 0V-44", OL, 4) + ln("M0 0V-44", C.fence, 2.4) + ln("M0 -42H14", OL, 3) +
    `<circle cx="12" cy="-18" r="17" fill="#2e4a52"/><circle cx="12" cy="-18" r="11" fill="#4a6060"/>` +
    (P() ? P().svg("lantern", { x: 12, y: -6, size: 26, variant: 1 }) : "") + `</g>`;

  // ---------- the scene, placed around the bed like the day garden (js/garden.js) ----------
  const layer = document.createElement("div");
  layer.className = "night-scene";
  layer.setAttribute("aria-hidden", "true");
  document.body.prepend(layer);
  const board = document.getElementById("board");
  let raf = 0, lastKey = "";
  function draw() {
    raf = 0;
    if (!on() || !board) return;
    const r = board.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    if (!r.width) return;
    const key = [W, H, r.left, r.top, r.width, r.height].map(Math.round).join(",");
    if (key === lastKey) return;
    lastKey = key;
    const fenceTop = H - (H <= 480 ? 30 : 46);
    const side = Math.min(r.left, W - r.right), roomy = side >= 150;
    const pills = document.querySelector(".hs-strip"), pb = pills ? pills.getBoundingClientRect().bottom : 0, gap = r.top - pb;
    const s = roomy ? Math.min(1.5, Math.max(1, side / 180)) : Math.max(0.5, Math.min(Math.min(2.2, Math.max(1.05, r.width / 360)), (gap + 6) / 112));
    const snug = !roomy && gap < 40;
    const horizon = Math.max(60, r.top + (roomy ? -20 : 26));
    const R = rng(23);
    let g = `<rect width="${W}" height="${H}" fill="${C.ground}"/><rect width="${W}" height="${f(horizon)}" fill="${C.sky0}"/>`;
    const band = (y, c, a = 8) => fl(`M0 ${f(y)}Q${f(W * 0.25)} ${f(y - a)} ${f(W * 0.5)} ${f(y)}T${W} ${f(y)}V${f(horizon + 2)}H0Z`, c);
    g += band(horizon - Math.max(120, (horizon - pb) * 0.75 + 30), C.sky1) + band(horizon - Math.max(60, (horizon - pb) * 0.42 + 12), C.sky2, 6);
    // the moon low on the left with a cloud across it, two bats; on a wide screen the moon sits higher and bigger
    const mr = roomy ? 34 : 24 * Math.max(0.8, Math.min(1, s));
    const mx = roomy ? Math.max(60, r.left * 0.4) : Math.max(mr + 12, r.left + r.width * 0.12);
    const my = roomy ? Math.max(pb + 50, horizon * 0.45) : Math.max(pb + mr + 6, horizon - 82 * s);
    g += moon(mx, my, mr) + cloud(mx + mr * 0.85, my + mr * 1.05, 0.9 * Math.max(0.8, s), C.cloud);
    g += bat(mx + mr * 2.6, my - mr * 0.3, 0.7, 1) + bat(mx + mr * 3.8, my + mr * 0.5, 0.5, 2);
    if (roomy) g += bat(W - side * 0.5, my - 20, 0.8, 0) + bat(W - side * 0.3, my + 14, 0.6, 2);
    // far hills, the near tree on the right (a crow on a branch), the mist lying along the hills
    g += fl(`M0 ${f(horizon - 30)}Q${f(W * 0.2)} ${f(horizon - 44)} ${f(W * 0.42)} ${f(horizon - 34)}T${f(W * 0.8)} ${f(horizon - 38)}T${W} ${f(horizon - 34)}V${f(horizon + 40)}H0Z`, C.hill);
    const tx = roomy ? W - side * 0.25 : Math.min(W - 18, r.right - 10), th = roomy ? 260 * s * 0.8 : 120 * s;
    g += bareTree(tx, horizon - 8, th, R, C.tree, -3) + crowSil(tx - th * 0.18, horizon - 8 - th * 0.62, 0.9 * Math.max(0.8, s), -1);
    if (roomy) g += bareTree(Math.max(30, r.left * 0.15), horizon - 8, th * 0.85, R, C.treeFar, 3);
    g += fl(`M0 ${f(horizon - 22)}Q${f(W * 0.23)} ${f(horizon - 32)} ${f(W * 0.49)} ${f(horizon - 24)}T${W} ${f(horizon - 28)}V${f(horizon - 12)}Q${f(W * 0.75)} ${f(horizon - 18)} ${f(W * 0.5)} ${f(horizon - 10)}T0 ${f(horizon - 14)}Z`, C.mist);
    g += fl(`M0 ${f(horizon - 12)}H${W}V${H}H0Z`, C.ground);

    // things standing behind the bed (narrow) or beside it on the ground (wide)
    if (roomy) {
      const feet = Math.min(r.bottom - 6, fenceTop - 30), k = 1.5 * s;
      g += fence(r.left - 260 * s, r.left - 20, feet - 40 * s, 22 * k, 7);
      g += `<g transform="translate(${f(r.left - 230 * s)} ${f(feet)}) scale(${f(k)})">${shed(0, 0)}</g>`;
      g += lanternPost(r.left - 60 * s, feet, k);
      g += scarecrow(r.right + 110 * s, feet, 0.58 * k);
      g += `<g class="nt-bob">${sceneGhost(r.right + 220 * s, feet - 14 * k, 0.9 * k, C.ghostFar, C.groundD, true)}</g>`;
    } else if (!snug) {
      const X = (mx) => r.left + ((mx - 15) / 360) * r.width, Y = r.top + 2, k = s;
      g += fence(X(10), X(230), Y - 2 * k, 22 * k, 7);
      g += `<g transform="translate(${f(X(248))} ${f(Y - 4 * k)}) scale(${f(k)})">${shed(0, 0)}</g>`;
      g += `<g class="nt-bob">${sceneGhost(X(326), Y - 8 * k, 0.8 * k, C.ghostFar, C.sky0, true)}</g>`;
      g += lanternPost(X(200), Y - 4 * k, k);
      g += scarecrow(X(112), Y, 0.58 * k);
    }
    // in front of the bed: low mist, stepping stones, the jack-o'-lantern, a ghost peeking from behind two pumpkins
    if (roomy) {
      const feet = Math.min(r.bottom - 6, fenceTop - 30), k = 1.4 * s;
      g += `<circle cx="${f(r.left - 120 * s)}" cy="${f(feet + 10 * k - 20 * k)}" r="${f(24 * k)}" fill="${C.glow}"/>` + jack(r.left - 120 * s, feet + 10 * k, 46 * k);
      g += `<g class="nt-bob">${sceneGhost(r.right + 60 * s, feet + 2 * k, 1.1 * k, C.ghostFar, C.groundD, false)}</g>` + pumpkin(r.right + 42 * s, feet + 20 * k, 40 * k) + pumpkin(r.right + 80 * s, feet + 22 * k, 28 * k, 1);
    } else {
      const fs = Math.min(Math.max(1.3, Math.min(2, r.width / 600)), Math.max(0.8, (W - r.width) / 300 + 0.85, (fenceTop - r.bottom) / 200)), front = Math.min(fenceTop - 4, r.bottom + 74 * fs);
      const sx = (mx) => r.left + ((mx - 15) / 360) * r.width, Yf = (my) => front + (my - 718) * fs;
      g += fl(`M0 ${f(r.bottom + 14)}Q${f(W * 0.25)} ${f(r.bottom + 4)} ${f(W * 0.5)} ${f(r.bottom + 14)}T${W} ${f(r.bottom + 10)}V${f(r.bottom + 30)}Q${f(W * 0.75)} ${f(r.bottom + 24)} ${f(W * 0.5)} ${f(r.bottom + 32)}T0 ${f(r.bottom + 28)}Z`, C.mistLow);
      g += `<ellipse cx="${f(r.left + r.width / 2)}" cy="${f(Math.min(fenceTop - 8, r.bottom + 34))}" rx="20" ry="6" fill="${C.stone}"/><ellipse cx="${f(r.left + r.width / 2 - 5)}" cy="${f(Math.min(fenceTop - 4, r.bottom + 60))}" rx="18" ry="6" fill="${C.stone}"/>`;
      // the jack-o'-lantern stays left of the Dig and Sign row (and its hint), the ghost and its pumpkins right of it
      const rs = [...document.querySelectorAll(".controls > *")].map((e) => e.getBoundingClientRect()).filter((q) => q.width);
      const cr = rs.length ? { left: Math.min(...rs.map((q) => q.left)), right: Math.max(...rs.map((q) => q.right)), top: Math.min(...rs.map((q) => q.top)), bottom: Math.max(...rs.map((q) => q.bottom)), width: 1 } : null;
      const hit = cr && cr.width && Yf(730) > cr.top - 10 && Yf(690) < cr.bottom + 10;
      const jx = hit ? Math.min(sx(56), cr.left - 30 * fs) : sx(56);
      const gx = hit ? Math.max(sx(312), cr.right + 26 * fs) : sx(312);
      if (jx > 20 * fs) g += `<circle cx="${f(jx)}" cy="${f(Yf(698))}" r="${f(24 * fs)}" fill="${C.glow}"/>` + jack(jx, Yf(718), 46 * fs);
      if (gx + 48 * fs < W) g += `<g class="nt-bob">${sceneGhost(gx + 18 * fs, Yf(712), 1.1 * fs, C.ghostFar, C.ground, false)}</g>` + pumpkin(gx, Yf(730), 40 * fs) + pumpkin(gx + 38 * fs, Yf(732), 28 * fs, 1);
    }
    // the crooked fence along the bottom, under the buttons
    const fh = H <= 480 ? 24 : 36;
    g += fl(`M0 ${H - 8}H${W}V${H}H0Z`, C.groundD) + fence(-6, W + 30, H + 2, fh, 9);
    layer.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}</svg>`;
  }
  const later = () => { if (!raf) raf = requestAnimationFrame(draw); };
  addEventListener("resize", later);
  addEventListener("scroll", later, { passive: true, capture: true });
  if (window.ResizeObserver && board) new ResizeObserver(later).observe(board);

  // ---------- the tiles' CSS: pumpkin leaves, warm soil, the hole a ghost sleeps in ----------
  const url = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  // a pumpkin leaf filling a square: five round lobes, veins, sometimes a curly tendril (v turns it)
  function leaf(v) {
    const m = 20, n = 20, R = 18.2, rot = [0, 25, -20, 50][v];
    const pts = [], tips = [];
    for (let i = 0; i < 5; i++) {
      const a0 = (-90 + rot + i * 72) * Math.PI / 180, Pp = (da, rr) => [m + Math.cos(a0 + da * Math.PI / 180) * rr, n + Math.sin(a0 + da * Math.PI / 180) * rr];
      pts.push(Pp(-36, R * 0.7), Pp(-20, R * 0.92), Pp(0, R * (i === 0 ? 1.02 : 0.98)), Pp(20, R * 0.92));
      tips.push(Pp(0, R * 0.98));
    }
    let t = shp(sm(pts, 1), C.leaf, 1.7, C.leafLine);
    t += fl(sm([[m - R * 0.75, n - R * 0.2], [m - R * 0.5, n - R * 0.62], [m - R * 0.1, n - R * 0.72], [m - R * 0.35, n - R * 0.35]], 1), C.leafL);
    t += ln(tips.map((p) => `M${f(m)} ${f(n)}L${f(m + (p[0] - m) * 0.7)} ${f(n + (p[1] - n) * 0.7)}`).join(""), C.vein, 1.3);
    if (v === 1 || v === 3) t += ln("M33 34q-5 -2 -3 -6q3 -3 5 0q1 3 -2 3", C.tendril, 1.3);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">${t}</svg>`;
  }
  const crumbs = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" preserveAspectRatio="none"><path d="M3 34 C4.5 30 10.5 30 12 34 Z" fill="${C.dugL}"/><path d="M29 9 C30 6.8 34 6.8 35 9 Z" fill="${C.dugL}"/><path d="M31 35 C31.6 33 34.6 33 35.4 35 Z" fill="${C.dugD}"/><path d="M5 10 C6 7 11 7 12 10 Z" fill="${C.dugD}"/></svg>`;
  const N = "html[data-theme='night']";
  const css = `
${N} { --mound: ${C.leafBase}; --mound-2: ${C.leafBase}; --mound-ledge: #0e221f; --dug: ${C.dug}; }
${N} body { background: ${C.ground}; }
${N} .garden { display: none; }
${N} .night-scene { display: block; }
${N} .board, ${N} .board[data-diff] { background: #1a1512; box-shadow: inset 0 0 0 6px #5c4030, 0 5px 0 #0f1c22, 0 12px 0 rgba(0,0,0,.12); }
${N} .cell .t, ${N} .cell.alt .t { background: ${C.leafBase}; border-color: #0b1a18; box-shadow: inset 0 -4px 0 #0e221f; }
${N} .cell .t::after { left: 2%; top: 2%; width: 96%; height: 96%; background: no-repeat center/contain ${url(leaf(0))}; }
${N} .cell.v1 .t::after { background-image: ${url(leaf(1))}; }
${N} .cell.v2 .t::after { background-image: ${url(leaf(2))}; }
${N} .cell.v3 .t::after { background-image: ${url(leaf(3))}; }
${N} .cell.flag .t, ${N} .cell.flag.alt .t { background: ${C.leafBase}; box-shadow: inset 0 -4px 0 #0e221f; }
${N} .cell.flag .t::after { display: block; opacity: .55; }
${N} .cell.flag .t svg { position: relative; z-index: 1; }
${N} .cell.open .t, ${N} .cell.open.alt .t { background: center/100% 100% no-repeat ${url(crumbs)}, var(--dug); border-color: #3a2a20; box-shadow: inset 0 4px 0 rgba(40,24,16,.28);
  text-shadow: 2px 0 #2a1d16, -2px 0 #2a1d16, 0 2px #2a1d16, 0 -2px #2a1d16, 1.5px 1.5px #2a1d16, -1.5px 1.5px #2a1d16, 1.5px -1.5px #2a1d16, -1.5px -1.5px #2a1d16; }
${N} .cell.mole .t { background: var(--dug); border-color: #3a2a20; box-shadow: inset 0 4px 0 rgba(40,24,16,.28); }
${N} .cell.boom .t { background: #7a4458; border-color: #3a2a20; box-shadow: inset 0 0 0 3px #c97a92; }
${N} .cell.pop .t { animation-name: pop-n; }
@keyframes pop-n { 0% { transform: scale(.7); } 60% { transform: scale(1.06); } 100% { transform: scale(1); } }
${N} .n1 { color: #8fd0ec; } ${N} .n2 { color: #a6dc84; } ${N} .n3 { color: #f4a25a; } ${N} .n4 { color: #e2a6e0; }
${N} .n5 { color: #f2d36a; } ${N} .n6 { color: #7fd6c8; } ${N} .n7 { color: #f2e6cc; } ${N} .n8 { color: #c9c0d0; }
${N} .icon-btn { background: #f2e6cc; color: #5a6f78; }
${N} .tab.active { background: #2c5a6a; color: #f2e6cc; box-shadow: 0 3px 0 #163038; }
${N} .mode { background: #f2e6cc; }
${N} .mode-btn { color: #5a6f78; }
${N} .hint { color: #b8ccd4; }
${N} .bubble { color: #c9d8f0; text-shadow: 0 1px 0 #1d2e34, 0 0 3px #1d2e34; }
${N} .bubble.yawn { color: #b8c8e0; }
${N} .bubble.hi { color: #f4a25a; }
${N} .hf { --hf-title: #d9742e; }
`;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  // ---------- the art the game draws follows the look ----------
  const A = window.ART, DAY = { carrot: A.carrot, carrotTop: A.carrotTop, sprout: A.sprout, mole: A.mole };
  const NA = { carrot: pumpkinIcon, carrotTop: pumpkinTop, sprout: smallPumpkin, mole: ghostTile };
  Object.keys(DAY).forEach((k) => Object.defineProperty(A, k, { configurable: true, enumerable: true, get: () => (on() ? NA[k] : DAY[k]) }));

  // ---------- the words ----------
  const WORDS = {
    day: { title: "Carrot Patch", tag: "dig up carrots, don't wake the moles", color: "#eaf7e2",
      how: ["<b>Dig</b> a patch of grass to pull up carrots. Your first dig is always safe.",
        "A <b>number</b> tells you how many sleeping moles are in the 8 squares around it.",
        "Think a mole is napping somewhere? Plant a <b>\"shh\" sign</b> on it: right-click, long-press, or switch to <b>Sign</b> mode.",
        "Tap a number whose moles are all signed to dig everything else around it.",
        "Dig up every carrot without waking a mole to win!"] },
    night: { title: "Pumpkin Patch", tag: "pick pumpkins, don't wake the ghosts", color: C.ground,
      how: ["<b>Dig</b> under a pumpkin leaf to pick a pumpkin. Your first dig is always safe.",
        "A <b>number</b> tells you how many sleeping ghosts are in the 8 squares around it.",
        "Think a ghost is dozing somewhere? Plant a <b>\"shh\" sign</b> on it: right-click, long-press, or switch to <b>Sign</b> mode.",
        "Tap a number whose ghosts are all signed to dig everything else around it.",
        "Pick every pumpkin without waking a ghost to win!"] },
  };
  function words() {
    const w = WORDS[on() ? "night" : "day"];
    const q = (s) => document.querySelector(s);
    q(".hf-name").textContent = w.title;
    q(".hf-tag").textContent = w.tag;
    document.title = w.title;
    const mc = q('meta[name="theme-color"]'); if (mc) mc.content = w.color;
    const ul = q("#how ul"); if (ul) ul.innerHTML = w.how.map((t) => `<li>${t}</li>`).join("");
  }

  // ---------- the switch: a two-button pill at the end of the size row, a drawn carrot and a drawn pumpkin ----------
  const seg = document.createElement("div");
  seg.className = "theme-seg";
  seg.setAttribute("role", "radiogroup");
  seg.setAttribute("aria-label", "Day or night");
  seg.innerHTML = `<button type="button" role="radio" data-look="day" aria-label="Carrot Patch, the sunny day" title="Carrot Patch">${DAY.carrot()}</button>` +
    `<button type="button" role="radio" data-look="night" aria-label="Pumpkin Patch, the misty night" title="Pumpkin Patch">${pumpkinIcon()}</button>`;
  const tabs = document.querySelector("nav.tabs");
  if (tabs) tabs.appendChild(seg);
  function mark() { seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", String((b.dataset.look === "night") === on()))); }
  function set(look, keep) {
    if (look === "night") root.dataset.theme = "night"; else delete root.dataset.theme;
    if (!keep) try { localStorage.setItem(KEY, look); } catch (e) { /* private mode */ }
    mark(); words(); lastKey = "";
    if (on()) later();
    if (window.CP_restyle) window.CP_restyle();
  }
  seg.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || (b.dataset.look === "night") === on()) return;
    set(b.dataset.look);
  });
  // the first visit is the day; after that, the last pick (the page's head already set it, so nothing flashes)
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* private mode */ }
  set(saved === "night" ? "night" : "day", true);

  window.NIGHT = { on, set, popped, hat, redraw: () => { lastKey = ""; later(); } };
})();
