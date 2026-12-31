/* The garden behind the game by day: "Cottage veg patch" (Jaime's pick B of the daytime polish, 2026-12-31: "I love
 * how it mirrors the nighttime"). The Pumpkin Patch scene (js/night.js), scene for scene, by day: the sun where the
 * moon is, far hills with hedges and little trees, the honey rail fence, the friendly scarecrow and his straw bale,
 * the brown shed by day (geranium box, sage door, a rake), the apple tree and sunflowers behind the raised bed; in
 * front of it, tilled beds of carrots, lettuces and cabbages (a caterpillar on one), seed-packet row markers, the
 * stone path, the wheelbarrow of carrots, the watering can, a pot of chives, and the cream picket fence.
 * The scene is placed around the board itself, so it follows the bed when the screen turns or the patch changes
 * size: on a phone or a tall tablet the back row stands just behind the bed (hidden when the bed leaves no room
 * above it), on a wide screen everything stands beside it. Art only: nothing here takes a tap, and the win is
 * untouched. The watering can, the wheelbarrow and the seed crate are also in the house library
 * (house/js/props-more.js); this game keeps its own copies so it doesn't load that file. */
(function () {
  "use strict";
  const OL = "#7a4e32";
  const f = (n) => Math.round(n * 10) / 10;
  function sm(pts, t = 1, closed = true) {
    const n = pts.length, g = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      d += `C${f(p1[0] + ((p2[0] - p0[0]) / 6) * t)} ${f(p1[1] + ((p2[1] - p0[1]) / 6) * t)} ${f(p2[0] - ((p3[0] - p1[0]) / 6) * t)} ${f(p2[1] - ((p3[1] - p1[1]) / 6) * t)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d + (closed ? "Z" : "");
  }
  const shp = (d, c, w = 2, line = OL) => `<path d="${d}" fill="${c}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const ln = (d, c, w = 1.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fl = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const g = (x, y, k, inner, flip = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k * flip * 100) / 100} ${f(k * 100) / 100})">${inner}</g>`;
  const P = () => window.HOUSE_PROPS;
  const prop = (n, x, y, size, variant = 0, palette) => (P() ? P().svg(n, { x, y, size, variant, palette }) : "");

  // ---------- the sun: a flat disc, a lighter cap, two rings of rounded rays (two tones) ----------
  function sun(x, y, r) {
    let t = "";
    for (let i = 0; i < 12; i++) {
      const a = (i * 30) * Math.PI / 180, long = i % 2 === 0, r0 = r * 1.18, r1 = r * (long ? 1.62 : 1.42), w = long ? 0.2 : 0.16;
      const p = (rr, da) => `${f(x + Math.cos(a + da) * rr)} ${f(y + Math.sin(a + da) * rr)}`;
      t += `<path d="M${p(r0, -w)}L${p(r1, 0)}L${p(r0, w)}Z" fill="${long ? "#f7c95a" : "#f9d77e"}" stroke="#e0a23a" stroke-width="1" stroke-linejoin="round"/>`;
    }
    t += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 1.08)}" fill="#fbe3a0"/>`;
    t += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#f7c64e" stroke="#e0a23a" stroke-width="1.4"/>`;
    t += fl(`M${f(x - r * 0.62)} ${f(y - r * 0.2)}A${f(r * 0.66)} ${f(r * 0.66)} 0 0 1 ${f(x + r * 0.2)} ${f(y - r * 0.64)}`, "none") + ln(`M${f(x - r * 0.62)} ${f(y - r * 0.18)}A${f(r * 0.66)} ${f(r * 0.66)} 0 0 1 ${f(x + r * 0.18)} ${f(y - r * 0.64)}`, "#fde9b0", r * 0.16);
    return t;
  }
  // a flat puffy cloud: cream top, a soft blue-grey underside, a thin pale outline (it is far away)
  function cloud(x, y, w) {
    const k = w / 100;
    const d = `M${f(x + 8 * k)} ${f(y + 36 * k)}C${f(x + 1 * k)} ${f(y + 36 * k)} ${f(x + 2 * k)} ${f(y + 25 * k)} ${f(x + 10 * k)} ${f(y + 25 * k)}C${f(x + 10 * k)} ${f(y + 15 * k)} ${f(x + 22 * k)} ${f(y + 12 * k)} ${f(x + 29 * k)} ${f(y + 18 * k)}C${f(x + 32 * k)} ${f(y + 5 * k)} ${f(x + 52 * k)} ${f(y + 2 * k)} ${f(x + 58 * k)} ${f(y + 14 * k)}C${f(x + 64 * k)} ${f(y + 8 * k)} ${f(x + 78 * k)} ${f(y + 10 * k)} ${f(x + 79 * k)} ${f(y + 21 * k)}C${f(x + 90 * k)} ${f(y + 19 * k)} ${f(x + 98 * k)} ${f(y + 28 * k)} ${f(x + 92 * k)} ${f(y + 36 * k)}Z`;
    return `<path d="${d}" fill="#fdf7ea" stroke="#c9dbe6" stroke-width="1.2" stroke-linejoin="round"/>` +
      fl(`M${f(x + 6 * k)} ${f(y + 35 * k)}C${f(x + 20 * k)} ${f(y + 31 * k)} ${f(x + 70 * k)} ${f(y + 31 * k)} ${f(x + 94 * k)} ${f(y + 33 * k)}C${f(x + 94 * k)} ${f(y + 35 * k)} ${f(x + 93 * k)} ${f(y + 36 * k)} ${f(x + 92 * k)} ${f(y + 36 * k)}L${f(x + 8 * k)} ${f(y + 36 * k)}Z`, "#dfeaf1");
  }
  // a little grass tuft
  const tuft = (x, y, s, c = "#6fae5a", c2 = "#8fc46e") => ln(`M${f(x - 4 * s)} ${f(y)}q${f(-1 * s)} ${f(-5 * s)} ${f(-3 * s)} ${f(-8 * s)}M${f(x)} ${f(y)}q0 ${f(-6 * s)} ${f(1 * s)} ${f(-10 * s)}M${f(x + 4 * s)} ${f(y)}q${f(1 * s)} ${f(-4 * s)} ${f(4 * s)} ${f(-7 * s)}`, c, 1.5 * Math.min(1.3, s)) + ln(`M${f(x - 1.6 * s)} ${f(y)}q${f(-0.6 * s)} ${f(-3.5 * s)} ${f(-1.6 * s)} ${f(-5.5 * s)}`, c2, 1.1);
  // a little five-petal daisy
  const daisy = (x, y, s, c = "#fdf3dc", eye = "#f2b134") => {
    let t = "";
    for (let i = 0; i < 5; i++) { const a = (i * 72 - 90) * Math.PI / 180; t += `<ellipse cx="${f(x + Math.cos(a) * 2.6 * s)}" cy="${f(y + Math.sin(a) * 2.6 * s)}" rx="${f(1.9 * s)}" ry="${f(1.4 * s)}" transform="rotate(${i * 72 - 90} ${f(x + Math.cos(a) * 2.6 * s)} ${f(y + Math.sin(a) * 2.6 * s)})" fill="${c}" stroke="${OL}" stroke-width="0.7"/>`; }
    return t + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.5 * s)}" fill="${eye}" stroke="${OL}" stroke-width="0.6"/>`;
  };

  // ---------- the watering can ----------
  // A painted tin can seen side-on: a barrel body with a rolled rim and two raised seams, a loop handle over the top,
  // a back grip, a long spout rising to a round rose with a pierced face; a light side (left, the sun) and a shade
  // side; story: a chipped patch of paint showing bare tin, and a drip falling from the rose. Base point = feet centre.
  function wateringCan(x, gy, k, paint = "#5fa39a", flip = 1) {
    const L = { "#5fa39a": ["#7fbdb2", "#4a8a82"], "#d9734e": ["#e8956f", "#b85c3c"], "#8fb8d8": ["#acd0e6", "#6f9cc0"] }[paint] || ["#7fbdb2", "#4a8a82"];
    let t = `<ellipse cx="2" cy="0.6" rx="30" ry="3.6" fill="#5a3e2a" opacity=".18"/>`;
    // the spout (behind the body), the rose
    t += shp("M10 -10L34 -34L38 -30L14 -5Z", L[1], 1.8);
    t += ln("M15 -12L33 -30", L[0], 1.2);
    // the rose: a brass cone widening to a round pierced face, seen a little from the side
    t += shp("M33 -36L38 -41L44 -31L38 -29Z", "#c9a050", 1.6);
    t += `<ellipse cx="42" cy="-36" rx="3.6" ry="6.4" transform="rotate(-36 42 -36)" fill="#e0bd72" stroke="${OL}" stroke-width="1.6"/>`;
    [[41.2, -38.4], [43.4, -36.6], [40.6, -35.6], [42.8, -34], [44, -38.8]].forEach(([a, b]) => { t += `<circle cx="${a}" cy="${b}" r="0.7" fill="#8a6a34"/>`; });
    t += `<path d="M46 -30q-1.6 3 0 4.2q1.6 -1.2 0 -4.2Z" fill="#9fd3ea" stroke="${OL}" stroke-width="0.8"/>`;
    // the loop handle over the top and the back grip
    t += ln("M-17 -30Q-4 -48 12 -30", OL, 5.6) + ln("M-17 -30Q-4 -48 12 -30", L[1], 3.2) + ln("M-14 -32.5Q-4 -44.5 8 -33", L[0], 1);
    t += ln("M-22 -26Q-34 -22 -24 -8", OL, 5.2) + ln("M-22 -26Q-34 -22 -24 -8", L[1], 2.8);
    // the body: a barrel, the shade side on the right
    t += shp("M-22 0L-23 -29Q-1 -33 21 -29L20 0Q-1 2 -22 0Z", paint, 2.2);
    t += fl("M8 -31L20.6 -29L19.8 -0.4Q14 0.6 8 0.9Z", L[1]);
    t += fl("M-20 -27L-14 -28L-14.6 -2L-20.4 -2.2Z", L[0]);
    // the rolled rim and the two seams
    t += shp("M-24 -29Q-1 -34 22 -29L22 -26.6Q-1 -31 -24 -26.6Z", L[0], 1.5);
    t += ln("M-22.6 -12Q-1 -15 20.4 -12", OL, 1.2) + ln("M-22.4 -10.6Q-1 -13.6 20.2 -10.6", L[0], 0.9);
    t += ln("M-22.2 -3Q-1 -5.4 20 -3", OL, 1.1);
    // rivets on the handle joins, the chipped paint (bare tin)
    [[-15, -29.4], [10, -29.4], [-21.6, -24]].forEach(([a, b]) => { t += `<circle cx="${a}" cy="${b}" r="0.9" fill="${OL}"/>`; });
    t += shp("M-6 -21q3 -2 5 0q1 3 -2 4q-4 0 -3 -4Z", "#c9cfc8", 0.9);
    return g(x, gy, k, t, flip);
  }

  // ---------- the wheelbarrow ----------
  // A wooden barrow side-on: a plank tray (three boards, nail heads, a metal corner strap) on two shafts that run back
  // to the handles, one back leg standing on the ground, a front wheel with a tyre, hub and spokes under the nose.
  // It is heaped with fresh-pulled carrots (leafy tops) and a little soil. Base point = ground under its middle.
  function wheelbarrow(x, gy, k, load = "carrots") {
    let t = `<ellipse cx="2" cy="0.8" rx="44" ry="3.8" fill="#5a3e2a" opacity=".18"/>`;
    // the back leg and the shafts to the handles
    t += ln("M-14 -14L-20 0", OL, 4.6) + ln("M-14 -14L-20 0", "#6a4a34", 2.6);
    t += ln("M-46 -26L-30 -22L28 -16", OL, 5) + ln("M-46 -26L-30 -22L28 -16", "#9a6a44", 3);
    t += shp("M-52 -28.4L-44 -26.6L-44.8 -23.4L-52.6 -25.2Z", "#5c3a2a", 1.2);
    // the load: soil heap, carrots poking out, then leafy tops
    if (load === "carrots") {
      t += shp("M-28 -36Q-4 -48 24 -36Z", "#8a5a3a", 1.4);
      const carrot = (a, b, r, len) => g(a, b, 1, `<g transform="rotate(${r})">` + shp(`M-3.4 0Q0 ${len} 0.6 ${len}Q3.4 2 3.4 0Q0 -1.6 -3.4 0Z`, "#f08a3a", 1.3) + ln(`M-1.8 ${f(len * 0.3)}h2.4M-1 ${f(len * 0.55)}h1.8`, "#c9652a", 0.9) + `</g>`);
      const top = (a, b, r) => g(a, b, 1, `<g transform="rotate(${r})">` + shp("M0 0Q-6 -6 -4 -13Q-1 -8 0 0Q0 -9 3 -14Q4 -7 0 0Q5 -5 9 -8Q7 -2 0 0Z", "#5fa04e", 1.1) + ln("M0 0L-2.4 -8M0 0L2 -9", "#3f7a3a", 0.8) + `</g>`);
      [[-22, -37, 120, 15], [-12, -41, 100, 15], [-2, -43, 80, 14], [8, -42, 60, 15], [17, -39, 40, 14]].forEach(([a, b, r, l]) => { t += carrot(a, b, r, l); });
      [[-21, -40, -36], [-12, -44, -18], [-3, -46, -4], [7, -45, 14], [16, -42, 30], [-8, -45, -10], [11, -44, 22]].forEach(([a, b, r]) => { t += top(a, b, r); });
      [[-24, -39, 160, 13], [-6, -43, 150, 12], [12, -42, 20, 13], [22, -39, 10, 12]].forEach(([a, b, r, l]) => { t += carrot(a, b, r, l); });
    }
    // the tray: a deep wooden box, wider at the top, three boards
    t += shp("M-30 -38L26 -38L20 -14L-24 -14Z", "#c48e58", 2.2);
    t += fl("M14 -38L26 -38L20 -14L10 -14Z", "#a8743f");
    t += fl("M-29 -37L-22 -37L-17.8 -15L-23.4 -15Z", "#d8a874");
    t += ln("M-28.4 -30H24M-26.4 -22H22", "#8a5a3a", 1.3);
    [[-22, -34], [16, -34], [-20, -26], [14, -26], [-18, -18], [13, -18]].forEach(([a, b]) => { t += `<circle cx="${a}" cy="${b}" r="0.9" fill="#5c3a2a"/>`; });
    t += ln("M-6 -37l1.6 2.6M3 -29l-2 2", "#9a6a44", 0.9);   // wood grain
    t += shp("M18 -38.6H27V-35.8L22.4 -35.6Z", "#7a7a74", 1);   // the metal corner strap
    t += `<circle cx="24.4" cy="-37" r="0.7" fill="#3e3a44"/>`;
    // the wheel under the nose: tyre, rim, hub, spokes
    t += `<circle cx="24" cy="-9" r="9" fill="#4a4a48" stroke="${OL}" stroke-width="2"/>` + `<circle cx="24" cy="-9" r="6" fill="#d9a441" stroke="${OL}" stroke-width="1.2"/>`;
    t += ln("M24 -15V-3M18 -9H30M19.8 -13.2L28.2 -4.8M28.2 -13.2L19.8 -4.8", "#a8823a", 1);
    t += `<circle cx="24" cy="-9" r="1.8" fill="#6a5434" stroke="${OL}" stroke-width="0.8"/>`;
    t += ln("M19.6 -15.6A9 9 0 0 1 27 -17.4", "#6a6a66", 1.2);
    t += ln("M20 -16L24 -9", "#8a6a44", 2.4);   // the fork to the axle
    return g(x, gy, k, t);
  }

  // ---------- the seed packet ----------
  // A paper packet: a crimped top seam, a folded-down flap with a shadow, a framed picture window of the crop, a
  // coloured name band (tiny lines, no letters), a dog-eared corner (story). On a stick as a row marker, or loose.
  const SEEDS = [
    { paper: "#f3e2bf", band: "#d9734e", sky: "#cfe6ee", crop: "carrot" },
    { paper: "#e9eecf", band: "#6e9a52", sky: "#f6e3b8", crop: "pea" },
    { paper: "#f6e0d4", band: "#c8453c", sky: "#e6efd2", crop: "radish" },
    { paper: "#e6eef3", band: "#e8a33a", sky: "#cfe0ea", crop: "sunflower" },
  ];
  function cropPic(crop) {
    if (crop === "carrot") return shp("M-2.6 -6Q0 4 0.6 5Q2.8 -5 2.6 -6Z", "#f08a3a", 0.8) + shp("M0 -6Q-3 -9 -2 -12Q0 -9 0 -6Q1 -10 3 -11Q2 -8 0 -6Z", "#5fa04e", 0.7);
    if (crop === "pea") return shp("M-6 2Q0 -8 6 -2Q0 6 -6 2Z", "#7fb35a", 0.8) + `<circle cx="-2" cy="-0.6" r="1.6" fill="#a6d07a"/><circle cx="1.6" cy="-1.6" r="1.6" fill="#a6d07a"/>` + ln("M5 -3q3 -3 1 -6", "#5f8f45", 0.8);
    if (crop === "radish") return shp("M0 -4Q5 -4 4.6 1Q3.6 5 0 6Q-3.6 5 -4.6 1Q-5 -4 0 -4Z", "#d9574a", 0.8) + ln("M0 6V9", OL, 0.6) + shp("M0 -4Q-3 -8 -1.6 -11Q0 -8 0 -4Q1.6 -9 3.4 -10Q2.4 -6 0 -4Z", "#5fa04e", 0.7) + fl("M-2.6 -1.6q1 -1.4 2 -1.2", "#ec8a7a");
    return `<circle cx="0" cy="-1" r="5.4" fill="#f2b134" stroke="${OL}" stroke-width="0.8"/><circle cx="0" cy="-1" r="2.6" fill="#8a5a3a" stroke="${OL}" stroke-width="0.6"/>`;
  }
  function seedPacket(x, y, k, v = 0, stick = true, rot = 0) {
    const S = SEEDS[v % SEEDS.length];
    let t = "";
    if (stick) t += shp("M-1.6 -2L-1.6 22L0 25L1.6 22L1.6 -2Z", "#c99b6d", 1.2) + ln("M0 3V20", "#a87b52", 0.6);
    t += shp("M-11 -34L11 -34L11 -1Q0 0.4 -11 -1Z", S.paper, 1.6);
    t += fl("M6 -33L10.2 -33L10.2 -1.4Q8 -1 6 -0.8Z", "#00000014");
    // the crimped seam at the top
    let cr = "M-11 -34"; for (let i = 0; i < 11; i++) cr += `L${f(-11 + i * 2 + 1)} -36L${f(-11 + i * 2 + 2)} -34`;
    t += `<path d="${cr}" fill="${S.paper}" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>`;
    t += ln("M-11 -31.4H11", "#c9b48a", 0.9);
    // the picture window
    t += `<rect x="-8" y="-28.6" width="16" height="15" rx="1.6" fill="${S.sky}" stroke="${OL}" stroke-width="1"/>`;
    t += fl("M-8 -16.2Q0 -19 8 -16.2V-15.2Q8 -13.6 6.4 -13.6H-6.4Q-8 -13.6 -8 -15.2Z", "#b7d68f");
    t += g(0, -20, 0.95, cropPic(S.crop));
    // the name band, two tiny lines of print
    t += `<rect x="-11" y="-10.6" width="22" height="5.6" fill="${S.band}" stroke="${OL}" stroke-width="0.9"/>`;
    t += ln("M-7 -7.8H5", "#fdf3dc", 1) + ln("M-6 -3H3", "#a8936a", 0.8);
    // a dog-eared corner
    t += shp("M11 -6L6.4 -1.2L11 -1Z", "#e2cfa6", 0.9);
    return g(x, y, k, rot ? `<g transform="rotate(${rot})">${t}</g>` : t);
  }

  // ---------- the day shed (from the night shed: same build, by day) ----------
  // plank walls with nail heads, a shingled roof with a stovepipe, a window with sky in its panes and a little
  // flower box of red geraniums, a sage plank door with a Z brace, propped open a crack, a rake leaning on the wall,
  // a stone step; the sun-side (left) is lighter, the far side in shade.
  function shedDay(x, gy, opts = {}) {
    const WD = "#8a5a3a", WL = "#b07e52", RO = "#9a5a3c", RD = "#7a4430";
    let t = `<ellipse cx="${x + 34}" cy="${gy + 1}" rx="40" ry="3.4" fill="#5a3e2a" opacity=".16"/>`;
    t += shp(`M${x} ${gy}V${gy - 44}H${x + 58}V${gy}Z`, "#a06e46", 2.2);
    t += fl(`M${x + 1} ${gy - 43}H${x + 12}V${gy - 1}H${x + 1}Z`, WL);
    t += fl(`M${x + 48} ${gy - 43}H${x + 57}V${gy - 1}H${x + 48}Z`, "#8a5a3a");
    t += ln(`M${x + 12} ${gy - 42}V${gy}M${x + 24} ${gy - 42}V${gy}M${x + 36} ${gy - 42}V${gy}M${x + 48} ${gy - 42}V${gy}`, WD, 1.2);
    [6, 18, 30, 42, 53].forEach((dx) => { t += `<circle cx="${x + dx}" cy="${gy - 40}" r="0.8" fill="#5c3a2a"/><circle cx="${x + dx}" cy="${gy - 4}" r="0.8" fill="#5c3a2a"/>`; });
    t += ln(`M${x + 16} ${gy - 12}l1.8 -3M${x + 40} ${gy - 36}l-1.4 2.6`, "#8a5a3a", 0.8);
    // stovepipe and a thin wisp
    t += shp(`M${x + 41} ${gy - 54}V${gy - 66}H${x + 47}V${gy - 54}Z`, "#6a6a70", 1.6) + shp(`M${x + 39.6} ${gy - 66}H${x + 48.4}V${gy - 69}H${x + 39.6}Z`, "#55555c", 1.4);
    t += ln(`M${x + 44} ${gy - 71}c-3 -3 3 -5 0 -8c-3 -3 3 -5 1 -8`, "#d6dde0", 2);
    // the roof: sunlit left slope tint, scalloped shingles, ridge cap, eave
    t += shp(`M${x - 6} ${gy - 42}L${x + 29} ${gy - 67}L${x + 64} ${gy - 42}Z`, RO, 2.2);
    t += fl(`M${x - 3} ${gy - 43.5}L${x + 29} ${gy - 66}L${x + 29} ${gy - 43.5}Z`, "#b06a48");
    [-61, -55.5, -50, -44.5].forEach((yy, n) => {
      const hw = (35 * (yy + 67)) / 25 - 2.4, x0 = x + 29 - hw, step = 6;
      let d = "";
      for (let xx = x0 + (n % 2 ? step / 2 : 0); xx + step <= x + 29 + hw + 0.1; xx += step) d += `M${f(xx)} ${gy + yy}q${step / 2} 3.2 ${step} 0`;
      t += ln(d, RD, 1.1);
    });
    t += shp(`M${x - 8} ${gy - 43.6}H${x + 66}V${gy - 40}H${x - 8}Z`, "#7a4a30", 1.6);
    t += `<circle cx="${x + 29}" cy="${gy - 66.4}" r="2.4" fill="${RO}" stroke="${OL}" stroke-width="1.4"/>`;
    // the window: frame, sky panes with a flat glint, a curtain tie inside, the sill and a box of geraniums
    t += `<rect x="${x + 5}" y="${gy - 36}" width="20" height="18" rx="2" fill="#efe3c8" stroke="${OL}" stroke-width="1.8"/>`;
    t += `<rect x="${x + 7.6}" y="${gy - 33.4}" width="14.8" height="12.8" rx="1" fill="#bfe0ee"/>`;
    t += fl(`M${x + 7.6} ${gy - 33.4}H${x + 11}V${gy - 20.6}H${x + 7.6}Z`, "#e7b9a0");
    t += fl(`M${x + 13} ${gy - 33.4}L${x + 16} ${gy - 33.4}L${x + 11} ${gy - 20.6}H${x + 8}Z`, "#e3f2f7");
    t += ln(`M${x + 15} ${gy - 33.4}V${gy - 20.6}M${x + 7.6} ${gy - 27}H${x + 22.4}`, "#efe3c8", 1.6);
    t += shp(`M${x + 3} ${gy - 18.6}H${x + 27}V${gy - 13.4}H${x + 3}Z`, "#8a5a3a", 1.4);
    [6.4, 11, 15.6, 20.2, 24].forEach((dx, i) => { t += `<circle cx="${x + dx}" cy="${gy - 20.4 - (i % 2) * 1.6}" r="2.1" fill="${i % 2 ? "#e8604f" : "#d9473f"}" stroke="${OL}" stroke-width="0.8"/>`; });
    t += ln(`M${x + 5} ${gy - 18.6}q2 -2.4 4 -0.4M${x + 19} ${gy - 18.6}q2 -2.4 4 0`, "#5fa04e", 1.3);
    // the door: sage planks, a Z brace, hinges, latch, a stone step
    t += `<rect x="${x + 31}" y="${gy - 31}" width="17" height="31" rx="2" fill="#7fa88a" stroke="${OL}" stroke-width="1.8"/>`;
    t += fl(`M${x + 43} ${gy - 30}H${x + 47}V${gy - 0.6}H${x + 43}Z`, "#6a937a");
    t += ln(`M${x + 36.6} ${gy - 30}V${gy}M${x + 42.2} ${gy - 30}V${gy}`, "#5f8a6c", 1);
    t += ln(`M${x + 33} ${gy - 25}H${x + 46}L${x + 33} ${gy - 7}H${x + 46}`, "#a3c4ac", 2.2);
    t += ln(`M${x + 31} ${gy - 26}h4M${x + 31} ${gy - 6}h4`, "#3e3a44", 1.6);
    t += `<circle cx="${x + 45}" cy="${gy - 15}" r="1.6" fill="#d9a441" stroke="${OL}" stroke-width="0.8"/>`;
    t += shp(`M${x + 28} ${gy + 0.5}Q${x + 39.5} ${gy - 3.5} ${x + 51} ${gy + 0.5}Z`, "#b9b2a2", 1.2);
    // a rake leaning on the right wall
    if (opts.rake !== false) {
      t += ln(`M${x + 52} ${gy}L${x + 61} ${gy - 46}`, OL, 3.4) + ln(`M${x + 52} ${gy}L${x + 61} ${gy - 46}`, "#c99b6d", 1.8);
      t += shp(`M${x + 55.4} ${gy - 48.6}L${x + 67} ${gy - 46}L${x + 66.4} ${gy - 44.2}L${x + 55} ${gy - 46.8}Z`, "#7a7a74", 1.1);
      t += ln(`M${x + 57} ${gy - 46}l-0.6 2.6M${x + 60} ${gy - 45.4}l-0.6 2.6M${x + 63} ${gy - 44.8}l-0.6 2.6M${x + 66} ${gy - 44.2}l-0.6 2.4`, "#5a5a56", 1);
    }
    return t;
  }

  // ---------- a day rail-and-post fence (the night's crooked fence, by day: honey wood, straighter) ----------
  function fenceDay(x0, x1, gy, h, seed, wood = "#c99b6d", woodD = "#a87b52", woodL = "#dcb488") {
    const r = rng(seed); let t = "";
    const rail = (yy) => ln(`M${f(x0)} ${f(yy)}Q${f((x0 + x1) / 2)} ${f(yy + 2)} ${f(x1)} ${f(yy - 1)}`, OL, 5.4) + ln(`M${f(x0)} ${f(yy)}Q${f((x0 + x1) / 2)} ${f(yy + 2)} ${f(x1)} ${f(yy - 1)}`, wood, 3.4) +
      ln(`M${f(x0)} ${f(yy - 0.8)}Q${f((x0 + x1) / 2)} ${f(yy + 1.2)} ${f(x1)} ${f(yy - 1.8)}`, woodL, 1);
    t += rail(gy - h * 0.66);
    for (let x = x0; x <= x1; x += 24) {
      const lean = (r() - 0.5) * 4, hh = h * (0.92 + r() * 0.14), round = r() < 0.3;
      const top = round ? `Q${f(x + lean)} ${f(gy - hh - 3)} ${f(x + 5 + lean)} ${f(gy - hh + 4)}` : `L${f(x + lean)} ${f(gy - hh)}L${f(x + 5 + lean)} ${f(gy - hh + 6)}`;
      t += shp(`M${f(x - 5)} ${f(gy)}L${f(x - 5 + lean)} ${f(gy - hh + (round ? 4 : 6))}${top}L${f(x + 5)} ${f(gy)}Z`, wood, 1.9);
      t += ln(`M${f(x - 2.6 + lean * 0.9)} ${f(gy - hh + 9)}L${f(x - 2.6)} ${f(gy - 3)}`, woodL, 1.3);
      t += ln(`M${f(x + 2.4 + lean * 0.6)} ${f(gy - hh + 10)}L${f(x + 2.4)} ${f(gy - 4)}`, woodD, 1.2);
      [0.66, 0.3].forEach((q) => { t += `<circle cx="${f(x + lean * q)}" cy="${f(gy - h * q + 0.6)}" r="0.9" fill="#5c3a2a"/>`; });
    }
    t += rail(gy - h * 0.3);
    return t;
  }

  // ---------- a picket fence (warm cream, never white): pointed pickets with grain and a shade edge, two rails ----------
  function pickets(x0, x1, gy, h, step = 16, paint = "#f6ead2", shade = "#e2cfae") {
    let t = shp(`M${x0} ${f(gy - h * 0.68)}H${x1}V${f(gy - h * 0.68 + 6)}H${x0}Z`, "#ead9ba", 1.4) + shp(`M${x0} ${f(gy - h * 0.3)}H${x1}V${f(gy - h * 0.3 + 6)}H${x0}Z`, "#ead9ba", 1.4);
    for (let x = x0; x < x1 + step; x += step) {
      const w = step * 0.62;
      t += shp(`M${f(x)} ${gy}V${f(gy - h + 6)}L${f(x + w / 2)} ${f(gy - h)}L${f(x + w)} ${f(gy - h + 6)}V${gy}Z`, paint, 1.6);
      t += fl(`M${f(x + w * 0.66)} ${f(gy - h + 5)}L${f(x + w - 0.8)} ${f(gy - h + 6.4)}V${gy - 0.8}H${f(x + w * 0.66)}Z`, shade);
      t += ln(`M${f(x + w * 0.32)} ${f(gy - h + 9)}v4`, "#d8c3a0", 0.9);
      t += `<circle cx="${f(x + w / 2)}" cy="${f(gy - h * 0.68 + 3)}" r="0.8" fill="#a8936a"/><circle cx="${f(x + w / 2)}" cy="${f(gy - h * 0.3 + 3)}" r="0.8" fill="#a8936a"/>`;
    }
    return t;
  }

  // ---------- veg ----------
  function cabbage(x, y, s, cat = false) {
    let t = `<ellipse cx="${f(x)}" cy="${f(y + 0.6)}" rx="${f(12 * s)}" ry="${f(2.4 * s)}" fill="#5a3e2a" opacity=".16"/>`;
    const Q = (pts) => pts.map(([a, b]) => [x + a * s, y + b * s]);
    t += shp(sm(Q([[-12, 0], [-13, -6], [-8, -11], [-2, -8], [0, -13], [6, -9], [12, -10], [13, -4], [11, 0]])), "#6e9a52", 1.6);
    t += shp(sm(Q([[-7, -2], [-7, -9], [0, -12], [7, -9], [7, -2], [0, -0.6]])), "#a6d07a", 1.5);
    t += fl(sm(Q([[-5, -4], [-5, -9], [-1, -10.6], [-2, -6]])), "#c4e09a");
    t += ln(`M${f(x)} ${f(y - 1)}L${f(x)} ${f(y - 10 * s)}M${f(x - 4 * s)} ${f(y - 2 * s)}Q${f(x - 6 * s)} ${f(y - 7 * s)} ${f(x - 3 * s)} ${f(y - 10 * s)}M${f(x + 4 * s)} ${f(y - 2 * s)}Q${f(x + 6 * s)} ${f(y - 7 * s)} ${f(x + 3 * s)} ${f(y - 10 * s)}`, "#7fae5e", 0.9);
    t += ln(`M${f(x - 11 * s)} ${f(y - 3 * s)}l${f(4 * s)} ${f(-2 * s)}M${f(x + 11 * s)} ${f(y - 4 * s)}l${f(-4 * s)} ${f(-1 * s)}`, "#4f7a45", 0.9);
    if (cat) t += caterpillar(x + 5 * s, y - 10.6 * s, 0.7 * s);
    return t;
  }
  // a little green caterpillar (allowed): five round segments, a smiling head, two tiny feelers
  function caterpillar(x, y, s) {
    let t = "";
    [[-9, 0.6], [-6.4, -1.4], [-3.6, -2.2], [-0.8, -1.4]].forEach(([a, b], i) => { t += `<circle cx="${f(x + a * s)}" cy="${f(y + b * s)}" r="${f(2.2 * s)}" fill="${i % 2 ? "#a6cf5a" : "#93c24c"}" stroke="${OL}" stroke-width="0.8"/>`; });
    t += `<circle cx="${f(x + 2.4 * s)}" cy="${f(y - 2.2 * s)}" r="${f(2.7 * s)}" fill="#b5d86a" stroke="${OL}" stroke-width="0.9"/>`;
    t += `<circle cx="${f(x + 3.2 * s)}" cy="${f(y - 2.8 * s)}" r="${f(0.55 * s)}" fill="${OL}"/>` + `<circle cx="${f(x + 3.6 * s)}" cy="${f(y - 1.2 * s)}" r="${f(0.6 * s)}" fill="#f2a0a0"/>`;
    t += ln(`M${f(x + 1.6 * s)} ${f(y - 4.6 * s)}l-0.6 ${f(-2 * s)}M${f(x + 3.4 * s)} ${f(y - 4.8 * s)}l0.8 ${f(-1.8 * s)}`, OL, 0.7);
    return t;
  }
  // a row of carrot tops poking out of a ridge
  function carrotTops(x0, x1, y, s, R) {
    let t = "";
    for (let x = x0; x < x1; x += 11 * s) {
      const r = (R() - 0.5) * 20;
      t += `<path d="M${f(x - 3 * s)} ${f(y + 0.6)}Q${f(x - 3 * s)} ${f(y - 3.6 * s)} ${f(x)} ${f(y - 3.6 * s)}Q${f(x + 3 * s)} ${f(y - 3.6 * s)} ${f(x + 3 * s)} ${f(y + 0.6)}Z" fill="#f08a3a" stroke="${OL}" stroke-width="0.9"/>` + ln(`M${f(x - 1.6 * s)} ${f(y - 1.4 * s)}h${f(1.4 * s)}`, "#c9652a", 0.8);
      t += g(x, y - 3.2 * s, s * 0.8, `<g transform="rotate(${f(r)})">` + shp("M0 0Q-6 -6 -4 -12Q-1 -8 0 0Q0 -9 3 -13Q4 -7 0 0Q5 -5 8 -7Q6 -2 0 0Z", "#5fa04e", 1.1) + `</g>`);
    }
    return t;
  }
  function lettuce(x, y, s) {
    let t = `<ellipse cx="${f(x)}" cy="${f(y + 0.6)}" rx="${f(10 * s)}" ry="${f(2 * s)}" fill="#5a3e2a" opacity=".16"/>`;
    const Q = (pts) => pts.map(([a, b]) => [x + a * s, y + b * s]);
    t += shp(sm(Q([[-10, 0], [-11, -5], [-7, -9], [-3, -7], [0, -11], [4, -7], [8, -9], [11, -4], [9, 0]])), "#8fc46e", 1.4);
    t += shp(sm(Q([[-5, -1], [-5, -6], [0, -8], [5, -6], [5, -1]])), "#b5dc8a", 1.2);
    t += ln(`M${f(x)} ${f(y - 1)}V${f(y - 7 * s)}`, "#6fae5a", 0.8);
    return t;
  }
  // a terracotta pot with a herb: rim, a light side, a chip on the rim
  function pot(x, gy, s, herb = "#6e9a52") {
    let t = `<ellipse cx="${f(x)}" cy="${f(gy + 0.6)}" rx="${f(11 * s)}" ry="${f(2.2 * s)}" fill="#5a3e2a" opacity=".18"/>`;
    const Q = (a, b) => `${f(x + a * s)} ${f(gy + b * s)}`;
    // herb
    for (let i = -3; i <= 3; i++) t += shp(`M${Q(i * 1.4, -14)}Q${Q(i * 3 - 2, -22 - Math.abs(3 - Math.abs(i)) * 2)} ${Q(i * 3.4, -26 + Math.abs(i) * 2)}Q${Q(i * 3 + 2, -20)} ${Q(i * 1.4, -14)}Z`, i % 2 ? herb : "#8fb86a", 1);
    t += shp(`M${Q(-8, -14)}L${Q(-6.4, 0)}H${Q(6.4, 0).split(" ")[0]}L${Q(8, -14)}Z`, "#c9774f", 1.6);
    t += fl(`M${Q(3, -13.6)}L${Q(7.4, -13.6)}L${Q(6, -0.6)}L${Q(2.6, -0.6)}Z`, "#a95f3c");
    t += shp(`M${Q(-9.6, -18)}H${Q(9.6, -18).split(" ")[0]}V${Q(0, -13.4).split(" ")[1]}H${Q(-9.6, 0).split(" ")[0]}Z`, "#dd9670", 1.5);
    t += fl(`M${Q(4, -18)}h${f(2.6 * s)}l${f(-1 * s)} ${f(1.8 * s)}Z`, "#a95f3c");
    return t;
  }
  // a flat stepping stone
  const stone = (x, y, w) => `<ellipse cx="${f(x)}" cy="${f(y + 1.4)}" rx="${f(w / 2)}" ry="${f(w / 5)}" fill="#9a8a72"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w / 2)}" ry="${f(w / 5)}" fill="#e6dccb" stroke="${OL}" stroke-width="1.2"/>` +
    ln(`M${f(x - w * 0.28)} ${f(y - w * 0.05)}q${f(w * 0.1)} ${f(-w * 0.06)} ${f(w * 0.2)} 0`, "#f4ecdd", 1.2) + `<circle cx="${f(x + w * 0.2)}" cy="${f(y + w * 0.04)}" r="0.9" fill="#c4b49a"/>`;
  // a straw bale
  function bale(x, gy, k) {
    const Q = (a, b) => `${f(x + a * k)} ${f(gy + b * k)}`;
    let t = `<ellipse cx="${f(x)}" cy="${f(gy + 0.6)}" rx="${f(18 * k)}" ry="${f(2.6 * k)}" fill="#5a3e2a" opacity=".18"/>`;
    t += shp(`M${Q(-15, 0)}L${Q(-15, -14)}Q${Q(0, -16)} ${Q(15, -14)}L${Q(15, 0)}Q${Q(0, 1.4)} ${Q(-15, 0)}Z`, "#e8c46a", 1.8);
    t += fl(`M${Q(6, -14.6)}Q${Q(11, -14.4)} ${Q(15, -14)}L${Q(15, 0)}Q${Q(11, 0.8)} ${Q(6, 0.8)}Z`, "#d4ab52");
    t += ln(`M${Q(-12, -4)}H${Q(12, -4).split(" ")[0]}M${Q(-12, -9)}H${Q(12, -9).split(" ")[0]}`, "#c49a44", 1);
    t += ln(`M${Q(-6, -14.6)}V${Q(-6, 0.4).split(" ")[1]}M${Q(6, -14.6)}V${Q(6, 0.4).split(" ")[1]}`, "#8a5a3a", 1.6);
    t += ln(`M${Q(-15, -12)}l${f(-3 * k)} ${f(-2 * k)}M${Q(-15, -6)}l${f(-3.4 * k)} ${f(0.4 * k)}M${Q(15, -10)}l${f(3 * k)} ${f(-1.6 * k)}M${Q(-2, -15)}l${f(-1 * k)} ${f(-3 * k)}M${Q(3, -15)}l${f(1.4 * k)} ${f(-2.6 * k)}`, "#f0d488", 1.4);
    return t;
  }
  // a day apple tree: forked trunk with bark lines, a lobed canopy with a light side, red apples, one fallen apple
  function appleTree(x, gy, h) {
    const k = h / 100, Q = (pts) => pts.map(([a, b]) => [x + a * k, gy + b * k]);
    let t = `<ellipse cx="${f(x)}" cy="${f(gy + 1)}" rx="${f(30 * k)}" ry="${f(4 * k)}" fill="#5a3e2a" opacity=".16"/>`;
    t += shp(sm(Q([[-7, 0], [-5, -30], [-16, -52], [-10, -54], [0, -38], [8, -56], [14, -52], [5, -30], [7, 0]]), 0.6), "#a8784e", 2);
    t += ln(`M${f(x - 1 * k)} ${f(gy - 4 * k)}V${f(gy - 24 * k)}M${f(x + 3 * k)} ${f(gy - 10 * k)}l${f(-1 * k)} ${f(-8 * k)}`, "#8a5a3a", 1.2);
    t += shp(sm(Q([[-40, -52], [-44, -70], [-32, -86], [-16, -100], [4, -102], [22, -96], [38, -84], [44, -66], [36, -50], [18, -44], [0, -48], [-20, -44]])), "#6faa58", 2.2);
    t += fl(sm(Q([[-34, -60], [-36, -74], [-24, -88], [-8, -96], [0, -90], [-14, -80], [-24, -68]])), "#8fc46e");
    t += ln(`M${f(x - 20 * k)} ${f(gy - 56 * k)}q${f(6 * k)} ${f(-4 * k)} ${f(12 * k)} 0M${f(x + 14 * k)} ${f(gy - 66 * k)}q${f(6 * k)} ${f(-4 * k)} ${f(12 * k)} 0M${f(x - 4 * k)} ${f(gy - 80 * k)}q${f(5 * k)} ${f(-3 * k)} ${f(10 * k)} 0`, "#4f8a45", 1.2);
    [[-26, -66], [-6, -60], [12, -80], [28, -60], [-14, -86], [24, -76], [2, -72]].forEach(([a, b]) => {
      t += `<circle cx="${f(x + a * k)}" cy="${f(gy + b * k)}" r="${f(4.2 * k)}" fill="#e0544a" stroke="${OL}" stroke-width="1.1"/>` + `<circle cx="${f(x + (a - 1.4) * k)}" cy="${f(gy + (b - 1.4) * k)}" r="${f(1.2 * k)}" fill="#f28a7c"/>`;
    });
    t += `<circle cx="${f(x + 16 * k)}" cy="${f(gy - 2 * k)}" r="${f(4 * k)}" fill="#e0544a" stroke="${OL}" stroke-width="1.1"/>` + ln(`M${f(x + 16 * k)} ${f(gy - 6 * k)}l${f(1 * k)} ${f(-2 * k)}`, "#6a4a34", 1);
    return t;
  }

  // a wooden crate holding seed packets upright (the library's seed-crate)
  function seedCrate(x, gy, k) {
    let t = `<ellipse cx="0" cy="1" rx="34" ry="3.4" fill="#5a3e2a" opacity=".18"/>`;
    t += seedPacket(-18, -12, 0.62, 0, false, -8) + seedPacket(-4, -14, 0.62, 3, false, 2) + seedPacket(10, -12, 0.62, 2, false, 8) + seedPacket(22, -10, 0.6, 1, false, 14);
    t += shp("M-30 -18H30V0H-30Z", "#c48e58", 1.8) + fl("M16 -17H29V-1H16Z", "#a8743f");
    t += ln("M-29 -9H29", "#8a5a3a", 1.2) + ln("M-22 -17V-1M22 -17V-1", "#8a5a3a", 1);
    [[-26, -14], [26, -14], [-26, -4], [26, -4]].forEach(([a, b]) => { t += `<circle cx="${a}" cy="${b}" r="0.8" fill="#5c3a2a"/>`; });
    t += shp("M-10 -15h20v4h-20Z", "#efe3c8", 0.9) + ln("M-7 -13h12", "#a8936a", 0.8);
    return g(x, gy, k, t);
  }
  // a little field pumpkin (the Pumpkin Patch's npumpkin, js/night.js, by day): three outlined lobes, a stem, a tendril
  const PK = [["#e8893a", "#c96a26", "#f6b06a"], ["#f2b45a", "#d99436", "#f8cf88"]];
  function pumpkin(x, by, w, v = 0, flip = 1) {
    const c = PK[v], h = w * 0.7, cy = by - h / 2, sw = Math.max(1.2, Math.min(2.2, w / 22));
    const el = (dx, rx, ry, fill) => `<ellipse cx="${f(x + dx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" stroke="${OL}" stroke-width="${f(sw)}"/>`;
    let s = `<ellipse cx="${f(x)}" cy="${f(by + 0.4)}" rx="${f(w * 0.48)}" ry="${f(w * 0.07)}" fill="#5a3e2a" opacity=".16"/>`;
    s += el(-w * 0.2, w * 0.3, h * 0.48, c[0]) + el(w * 0.2, w * 0.3, h * 0.48, c[0]);
    s += ln(`M${f(x - w * 0.36)} ${f(cy - h * 0.3)}Q${f(x - w * 0.44)} ${f(cy)} ${f(x - w * 0.36)} ${f(cy + h * 0.3)}M${f(x + w * 0.36)} ${f(cy - h * 0.3)}Q${f(x + w * 0.44)} ${f(cy)} ${f(x + w * 0.36)} ${f(cy + h * 0.3)}`, c[1], sw * 0.8);
    s += el(0, w * 0.22, h * 0.5, c[0]);
    s += ln(`M${f(x + w * 0.04)} ${f(cy - h * 0.36)}Q${f(x + w * 0.09)} ${f(cy)} ${f(x + w * 0.04)} ${f(cy + h * 0.36)}`, c[1], sw * 0.7);
    s += ln(`M${f(x - w * 0.14)} ${f(cy - h * 0.26)}Q${f(x - w * 0.17)} ${f(cy - h * 0.08)} ${f(x - w * 0.15)} ${f(cy + h * 0.06)}`, c[2], sw * 0.9);
    const st = by - h * 0.92, fx = (d) => f(x + d * flip);
    s += shp(`M${fx(-w * 0.05)} ${f(st + h * 0.06)}C${fx(-w * 0.05)} ${f(st - h * 0.14)} ${fx(w * 0.02)} ${f(st - h * 0.26)} ${fx(w * 0.12)} ${f(st - h * 0.3)}L${fx(w * 0.15)} ${f(st - h * 0.2)}C${fx(w * 0.08)} ${f(st - h * 0.16)} ${fx(w * 0.06)} ${f(st - h * 0.06)} ${fx(w * 0.06)} ${f(st + h * 0.06)}Z`, "#7a7a44", sw * 0.8);
    return s;
  }
  // a tilled bed (freshly watered dark soil, Jaime 12-31, so it never blends with the board): a soil shape with a lighter top edge, a furrow every `step`, crumbs and little stones
  function soilBed(x0, x1, y0, y1, step, R) {
    let t = shp(`M${f(x0 - 4)} ${f(y0 + 6)}Q${f((x0 + x1) / 2)} ${f(y0 - 2)} ${f(x1 + 4)} ${f(y0 + 6)}V${f(y1)}H${f(x0 - 4)}Z`, "#6e4a32", 1.6);
    t += fl(`M${f(x0 - 2)} ${f(y0 + 7)}Q${f((x0 + x1) / 2)} ${f(y0 - 0.5)} ${f(x1 + 2)} ${f(y0 + 7)}V${f(y0 + 11)}Q${f((x0 + x1) / 2)} ${f(y0 + 4)} ${f(x0 - 2)} ${f(y0 + 11)}Z`, "#82593c");
    for (let yy = y0 + step - 2; yy < y1 - 4; yy += step) {
      t += ln(`M${f(x0 + 4)} ${f(yy + 3)}Q${f((x0 + x1) / 2)} ${f(yy)} ${f(x1 - 4)} ${f(yy + 3)}`, "#4a2f20", 2.2);
      t += ln(`M${f(x0 + 6)} ${f(yy + 6)}Q${f((x0 + x1) / 2)} ${f(yy + 3)} ${f(x1 - 6)} ${f(yy + 6)}`, "#87603f", 1.2);
    }
    const n = Math.round(((x1 - x0) * (y1 - y0)) / 560);
    for (let i = 0; i < n; i++) { const x = x0 + 6 + R() * (x1 - x0 - 12), y = y0 + 12 + R() * (y1 - y0 - 16); t += R() < 0.75 ? `<path d="M${f(x - 2)} ${f(y)}q2 -2.4 4 0Z" fill="${R() < 0.5 ? "#94694a" : "#553724"}"/>` : `<ellipse cx="${f(x)}" cy="${f(y)}" rx="2" ry="1.4" fill="#d8cdb8" stroke="#8a5a3a" stroke-width="0.6"/>`; }
    return t;
  }
  // the raised bed's plank face under the board: nail heads at each plank join, corner posts, a soft shadow
  function bedFace(L, Rr, y) {
    let t = `<ellipse cx="${f((L + Rr) / 2)}" cy="${f(y + 22)}" rx="${f((Rr - L) / 2 + 6)}" ry="5" fill="#5a3e2a" opacity=".16"/>`;
    t += shp(`M${f(L + 2)} ${f(y)}H${f(Rr - 2)}V${f(y + 20)}H${f(L + 2)}Z`, "#c48e58", 2);
    t += ln(`M${f(L + 4)} ${f(y + 10)}H${f(Rr - 4)}`, "#8a5a3a", 1.3) + ln(`M${f(L + 4)} ${f(y + 3)}H${f(Rr - 4)}`, "#d8a874", 1.2);
    for (let x = L + 60; x < Rr - 20; x += 64) t += ln(`M${f(x)} ${f(y + 1)}V${f(y + 19)}`, "#8a5a3a", 1.1) + `<circle cx="${f(x - 3)}" cy="${f(y + 6)}" r="0.9" fill="#5c3a2a"/><circle cx="${f(x - 3)}" cy="${f(y + 15)}" r="0.9" fill="#5c3a2a"/>`;
    t += ln(`M${f(L + 120)} ${f(y + 14)}q4 -1.4 8 0M${f(Rr - 90)} ${f(y + 6)}q3 1.4 7 0`, "#a8743f", 0.9);
    t += shp(`M${f(L)} ${f(y - 4)}H${f(L + 12)}V${f(y + 22)}H${f(L)}Z`, "#a8743f", 1.8) + shp(`M${f(Rr - 12)} ${f(y - 4)}H${f(Rr)}V${f(y + 22)}H${f(Rr - 12)}Z`, "#a8743f", 1.8);
    return t;
  }
  // rows of veg across a bed: carrot tops (with seed-packet row markers) or lettuces and cabbages, one with a caterpillar
  function carrotRows(x0, x1, top, bot, step, sc, R) {
    let t = "", i = 0;
    for (let yy = top + step - 2; yy <= bot - 4; yy += step, i++) {
      t += carrotTops(x0 + 18 * sc + (i % 2) * 6 * sc, x1 - 16 * sc, yy, 1.35 * sc, R);
      if (i < 2) t += seedPacket(i % 2 ? x1 - 6 * sc : x0 + 10 * sc, yy - 8 * sc, 0.62 * sc, i % 2 ? 2 : 0, true, i % 2 ? 5 : -4);
    }
    return t;
  }
  function vegRows(x0, x1, top, bot, step, sc) {
    let t = "", i = 0, cat = false;
    for (let yy = top + step - 2; yy <= bot - 4; yy += step, i++) {
      const gap = 38 * sc;
      let n = 0;
      for (let x = x0 + 18 * sc + (i % 2) * 6 * sc; x < x1 - 14 * sc; x += gap, n++) {
        if ((n + i) % 2) t += lettuce(x, yy, 1.28 * sc);
        else { t += cabbage(x, yy + 2 * sc, 1.36 * sc, !cat && n >= 1); if (n >= 1) cat = true; }
      }
      if (i === 1 || (i === 0 && bot - top < 2 * step)) t += seedPacket(x1 - 8 * sc, yy - 10 * sc, 0.62 * sc, 1, true, -6);
    }
    return t;
  }

  // ---------- the tiles' little polish, by day (the night has its own, js/night.js) ----------
  // grass squares get a light highlight and a few blades; the soil between squares is a darker brown. The square
  // colours, numbers, signs and carrots are untouched.
  (function () {
    const hl = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" preserveAspectRatio="none"><path d="M5 14 C5 7 9 4.6 16 4.6 L22 4.6 C14 6.4 9.6 9 8.4 15 Z" fill="#a9e394"/><path d="M4 31 l1.4 -4 M7 31.6 l0.4 -3.6 M33 31 l1.6 -3.4 M30.6 31.8 l-0.2 -3" stroke="#6dbd5e" stroke-width="1.3" stroke-linecap="round"/><circle cx="31" cy="9" r="1.1" fill="#b9e9a6"/></svg>`);
    const D = "html:not([data-theme='night'])";
    const st = document.createElement("style");
    st.textContent = `${D} .board, ${D} .board[data-diff] { background: #9a6a44; box-shadow: none; }
${D} .cell:not(.open):not(.flag):not(.mole):not(.boom) .t { background-image: url("data:image/svg+xml,${hl}"); background-size: 100% 100%; }`;
    document.head.appendChild(st);
  })();

  // ---------- the scene, placed around the bed (the Pumpkin Patch scene's layout, by day) ----------
  const layer = document.createElement("div");
  layer.className = "garden";
  layer.setAttribute("aria-hidden", "true");
  document.body.prepend(layer);
  const board = document.getElementById("board"), wrap = document.getElementById("wrap");
  const isNight = () => document.documentElement.dataset.theme === "night";
  const box = (e) => (e ? e.getBoundingClientRect() : null);
  let raf = 0, lastKey = "";
  function draw() {
    raf = 0;
    if (isNight() || !board) return;
    const r0 = board.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    if (!r0.width) return;
    // the part of the bed on screen (a big patch scrolls inside its frame on a small phone)
    const wr = box(wrap) || r0;
    const r = { left: Math.max(r0.left, wr.left, 0), right: Math.min(r0.right, wr.right, W), top: Math.max(r0.top, wr.top), bottom: Math.min(r0.bottom, wr.bottom) };
    r.width = r.right - r.left; r.height = r.bottom - r.top;
    const foot = r0.bottom <= wr.bottom + 1, head = r0.top >= wr.top - 1;
    const pills = box(document.querySelector(".hs-strip")), pb = pills ? pills.bottom : 0;
    const rs = [...document.querySelectorAll(".controls > *")].map(box).filter((q) => q && q.width);
    const cr = rs.length ? { left: Math.min(...rs.map((q) => q.left)), right: Math.max(...rs.map((q) => q.right)), top: Math.min(...rs.map((q) => q.top)), bottom: Math.max(...rs.map((q) => q.bottom)) } : null;
    const key = [W, H, r0.left, r0.top, r0.width, r0.height, wr.top, wr.bottom, cr ? cr.left + cr.right * 7 + cr.top * 13 : 0].map(Math.round).join(",");
    if (key === lastKey) return;
    lastKey = key;
    const fh = H <= 480 ? 24 : 34, fenceTop = H - fh + 2;
    const side = Math.min(r.left, W - r.right), roomy = side >= 230, short = H <= 480;
    const R = rng(7);
    let s = "";
    // ----- the sky, the far hills and the lawn -----
    let horizon, k = 1, X, Y;
    if (roomy) {
      horizon = Math.max(60, r.top - 20);
    } else {
      k = Math.min(1.8, r.width / 360, (r.top - pb + 4) / 100);
      // the back row spans the bed; when there's little room above a very wide bed it gathers in the middle instead
      const span = Math.min(r.width, 360 * Math.max(k, 0.55) * 1.8), x0 = (r.left + r.right - span) / 2;
      X = (mx) => x0 + ((mx - 15) / 360) * span; Y = r.top + 3;
      horizon = r.top + 24;
    }
    const hk = roomy ? Math.min(1.6, Math.max(1, side / 190)) : Math.max(1, Math.min(1.6, k));
    s += `<rect width="${W}" height="${H}" fill="#b6e29c"/><rect width="${W}" height="${f(horizon)}" fill="#cfe8f5"/>`;
    s += fl(`M0 ${f(horizon - 46 * hk)}Q${f(W * 0.3)} ${f(horizon - 54 * hk)} ${f(W * 0.6)} ${f(horizon - 46 * hk)}T${W} ${f(horizon - 48 * hk)}V${f(horizon)}H0Z`, "#dcf0f4");
    s += fl(`M0 ${f(horizon - 30 * hk)}Q${f(W * 0.18)} ${f(horizon - 46 * hk)} ${f(W * 0.4)} ${f(horizon - 34 * hk)}T${f(W * 0.78)} ${f(horizon - 40 * hk)}T${W} ${f(horizon - 30 * hk)}V${f(horizon + 20)}H0Z`, "#b9dca0");
    s += fl(`M0 ${f(horizon - 18 * hk)}Q${f(W * 0.3)} ${f(horizon - 30 * hk)} ${f(W * 0.55)} ${f(horizon - 20 * hk)}T${W} ${f(horizon - 24 * hk)}V${f(horizon + 20)}H0Z`, "#a3d08a");
    const nb = Math.ceil(W / 44) + 1;
    for (let i = 0; i < nb; i++) { const x = 20 + i * 44 + R() * 10, y = horizon - 22 * hk - Math.sin(i) * 4; s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f((5 + R() * 2) * hk)}" fill="#8cc275"/><circle cx="${f(x + 6 * hk)}" cy="${f(y + 1)}" r="${f((4 + R() * 2) * hk)}" fill="#8cc275"/>`; }
    [0.47, 0.83].forEach((q, i) => { s += g(W * q, horizon - (30 - i * 4) * hk, hk * (1 - i * 0.2), `<path d="M-1.4 0L-1 -7H1L1.4 0Z" fill="#a8825e"/><path d="M-8 -6C-11 -9 -9 -15 -4 -14C-4 -20 4 -21 5 -15C9 -16 11 -10 8 -6Z" fill="#7fb868"/>`); });

    if (roomy) {
      // ----- a wide screen: the back row and the beds stand on the lawn beside the patch -----
      const q = hk, kk = 1.25 * q;
      const sunR = 20 * Math.min(1.3, q), sy = Math.max(sunR * 1.7 + 8, Math.min(horizon * 0.45, horizon - 60 * q));
      // the sun keeps clear of the buttons at the top
      const hb = box(document.querySelector(".hf-l")), sx = Math.min(side * 0.3, (hb ? hb.left : W) - sunR * 1.9);
      if (sx > sunR * 1.8) s += sun(sx, sy, sunR);
      s += cloud(side * 0.55, sy - sunR * 0.6, 70 * q) + cloud(W - side * 0.6, sy - 6, 84 * q) + cloud(W - side * 0.25, sy + 26 * q, 52 * q);
      const back = Math.min(r.top + r.height * 0.36, r.bottom - 150 * q), Lw = r.left, Rw = W - r.right;
      // left: the apple tree, the fence, the shed and the sunflowers by the bed
      s += appleTree(Lw * 0.14, back + 2, 110 * kk);
      s += fenceDay(Lw * 0.02, Lw - 14, back - 1, 24 * kk, 7);
      s += g(Lw * 0.3, back - 2, kk, shedDay(0, 0));
      s += prop("sunflower", Lw - 34 * q, back - 1, 50 * kk) + prop("sunflower", Lw - 16 * q, back, 40 * kk);
      s += tuft(Lw * 0.24, back, kk) + tuft(Lw * 0.8, back, 0.9 * kk);
      // right: the scarecrow, his straw bale and pumpkins
      s += prop("scarecrow", r.right + Rw * 0.38, back, 72 * kk);
      s += bale(r.right + Rw * 0.62, back, kk) + pumpkin(r.right + Rw * 0.8, back + 1, 22 * kk, 0) + pumpkin(r.right + Rw * 0.12, back + 2, 16 * kk, 1, -1);
      s += tuft(r.right + Rw * 0.9, back - 1, kk) + tuft(r.right + Rw * 0.2, back - 1, 0.9 * kk);
      // the beds either side, rows of carrots on the left, lettuces and cabbages on the right
      const top = back + 16 * q, bot = Math.min(r.bottom + 6, (cr ? cr.top : fenceTop) - 8), step = 30 * Math.min(1.3, q), sc = Math.min(1.3, q);
      if (bot - top > 36 && !short) {
        s += soilBed(-6, Lw - 22, top, bot, step, R) + soilBed(r.right + 22, W + 6, top, bot, step, R);
        s += carrotRows(0, Lw - 22, top, bot, step, sc, R) + vegRows(r.right + 22, W, top, bot, step, sc);
      }
      if (foot) s += bedFace(r.left, r.right, r.bottom - 6);
      // in front: the wheelbarrow of carrots, the seed crate, the watering can and a pot of chives
      // (each side stays clear of the Dig and Sign row and its hint; a short screen has no room for them)
      const fy = Math.min(fenceTop - 6, Math.max(bot + 46 * q, (cr ? cr.bottom : r.bottom + 60) + 2));
      const Lf = Math.min(Lw, cr ? cr.left : Lw) - 10, Rf = Math.max(r.right, cr ? cr.right : 0) + 10, Rr = W - Rf;
      const bk = Math.min(0.95 * q, (Lf - 30) / 90);
      if (!short && bk >= 0.45) {
        const crate = Lf > 90 * bk + 80 * q;
        s += wheelbarrow(crate ? Lf * 0.36 : Lf / 2 + 10 * bk, fy, bk) + tuft(Lf * 0.08, fy - 2, q);
        if (crate) s += seedCrate(Lf - 30 * q, fy - 2, 0.8 * q) + tuft(Lf * 0.6, fy, q);
      }
      const ck = Math.min(0.85 * q, (Rr - 40) / 82);
      if (!short && ck >= 0.45) s += wateringCan(Rf + Rr * 0.44, fy, ck, "#5fa39a", -1) + pot(W - Rr * 0.18, fy + 1, 0.9 * q) + tuft(Rf + Rr * 0.08, fy - 1, q) + tuft(W - Rr * 0.34, fy, 0.9 * q);
    } else {
      // ----- a phone or a tall tablet: the back row stands just behind the patch, the beds in front of it -----
      if (k >= 0.55 && head) {
        s += sun(X(46), Math.max(pb + 26 * k, Y - 59 * k), 15 * k);
        s += cloud(X(150), Math.max(pb + 4, Y - 90 * k), 64 * k) + cloud(X(270), Math.max(pb + 16, Y - 76 * k), 46 * k);
        s += appleTree(X(372), Y + 2, 96 * k);
        s += fenceDay(X(6), X(236), Y - 1, 24 * k, 7);
        s += prop("sunflower", X(14), Y - 2, 46 * k) + prop("sunflower", X(30), Y - 1, 38 * k);
        s += prop("scarecrow", X(104), Y, 66 * k);
        s += bale(X(150), Y, 0.95 * k) + pumpkin(X(176), Y + 1, 18.7 * k, 0) + pumpkin(X(190), Y + 2, 12.8 * k, 1);
        s += g(X(246), Y - 2, k, shedDay(0, 0));
        s += wateringCan(X(232), Y - 2, 0.36 * k, "#5fa39a");
        s += tuft(X(60), Y - 1, 0.9 * k) + tuft(X(218), Y - 1, 0.8 * k);
      }
      // a tablet on its side: beds beside the patch too
      if (side >= 90 && r.height > 160) {
        const sc2 = Math.min(1.3, side / 140), st2 = 30 * sc2, t2 = Y + 26, b2 = r.bottom + 6;
        s += soilBed(-6, r.left - 16, t2, b2, st2, R) + soilBed(r.right + 16, W + 6, t2, b2, st2, R);
        s += carrotRows(0, r.left - 16, t2, b2, st2, sc2, R) + vegRows(r.right + 16, W, t2, b2, st2, sc2);
      }
      if (foot) s += bedFace(r.left, r.right, r.bottom - 6);
      const fs = Math.max(0.85, Math.min(1.6, r.width / 360));
      const top = r.bottom + (foot ? 14 : 4), bot = (cr ? cr.top : fenceTop - 50) + 4;
      const sc = Math.min(1.3, fs, (bot - top - 6) / 30), step = 30 * sc;
      if (bot - top >= 32 && sc >= 0.8) {
        const cx = (r.left + r.right) / 2, pw = 30 * sc;
        s += soilBed(0, cx - pw, top, bot, step, R) + soilBed(cx + pw, W, top, bot, step, R);
        for (let y = top + 10 * sc, i = 0; y < bot - 8 * sc; y += 30 * sc, i++) s += stone(cx + [0, 4, -2, 3][i % 4] * sc, y, [40, 36, 38, 37][i % 4] * sc);
        s += carrotRows(0, cx - pw, top, bot, step, sc, R) + vegRows(cx + pw, W, top, bot, step, sc);
      }
      // beside the Dig and Sign row: the wheelbarrow of carrots on the left, the watering can and a pot of chives on the right
      if (cr) {
        const by = Math.min(cr.bottom + 2, fenceTop + 6), big = Math.min(1.4, fs), L = cr.left, Rt = W - cr.right;
        const bk = Math.min(0.74 * big, (L - 10) / 90);
        if (bk >= 0.4) s += wheelbarrow(L / 2 + 10 * bk, by, bk) + (L > 100 ? tuft(L - 10, by + 2, big) : "");
        const ck = Math.min(0.72 * big, (Rt - 16) / 82);
        if (ck >= 0.4) {
          const canX = Math.min(cr.right + 10 + 47 * ck + (Rt - 100) * 0.3, W - 34 * ck - 8);
          s += wateringCan(canX, by, ck, "#5fa39a", -1);
          const pk = 0.7 * big;
          if (W - (canX + 34 * ck) > 26 * pk) s += pot(W - 14 * pk, by + 2, pk);
          if (Rt > 110) s += tuft(cr.right + 12, by + 2, big);
        }
      }
    }
    // ----- the picket fence along the bottom, daisies at its feet -----
    s += fl(`M0 ${H - 10}H${W}V${H}H0Z`, "#a3d08a") + pickets(-4, W + 10, H + 2, fh, 17);
    for (let x = 22, i = 0; x < W; x += 48 + ((i * 37) % 3) * 16, i++) s += tuft(x + 6, H - 3 - (i % 3), 0.9) + daisy(x, H - 6 - (i % 3), 0.9, i % 2 ? "#fdf3dc" : "#f6c9d0");
    layer.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${s}</svg>`;
  }
  const later = () => { if (!raf) raf = requestAnimationFrame(draw); };
  addEventListener("resize", later);
  addEventListener("scroll", later, { passive: true, capture: true });   // the page or the patch scrolling
  if (window.ResizeObserver && board) new ResizeObserver(later).observe(board);
  // the day/night switch (js/night.js): redraw on coming back to the day
  new MutationObserver(() => { lastKey = ""; later(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  later();
  window.GARDEN = { place: () => { lastKey = ""; later(); } };
})();
