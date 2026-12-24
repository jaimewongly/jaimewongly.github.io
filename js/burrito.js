// Yarn Paws' win surprise: Mochi the yarn burrito. On the win sound's tumbling run a big ball of yarn
// rolls across the bottom of the screen. Mochi trots in after it and pounces on the collar bells, there
// is a quick whirl, and she ends up wound round and round with only her face and ears out, purring,
// while little balls roll off to the edges. Flat house style, drawn with the game's own yarn (js/art.js)
// and mascot (js/mascots.js). It sits over the page and never catches a tap.
//   YarnWin.start({ calm })   // call it as the win sound starts; calm: reduced motion, no movement
//   YarnWin.stop()
window.YarnWin = (() => {
  "use strict";
  const A = window.Art, M = window.MASCOTS, O = "#7a4e32", NS = "http://www.w3.org/2000/svg";
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const easeOut = (k) => 1 - Math.pow(1 - k, 3);
  const easeIn = (k) => k * k * k;
  const ring = (t, t0, freq, damp) => t < t0 ? 0 : Math.exp(-damp * (t - t0)) * Math.cos((t - t0) * freq * 2 * Math.PI);
  const squash = (t, t0, amt, freq, damp) => { const r = ring(t, t0, freq, damp) * amt; return [1 + r, 1 - r]; };

  // Times are seconds from the start of the win sound (Unrolling Yarn, js/winsound.js): the ball tumbles
  // away (0 to 0.75), the collar bells are the pounce, and the purr is on by the time she is wrapped.
  const T_LEAP = 1.0, T_LAND = 1.24, T_WRAP = 1.75, T_STILL = 6.4, T_END = 7.4;
  // The stage is 812 tall with its floor at the bottom of the screen, and as wide as the screen (W).
  const FLOOR = 802, S = 0.66, R = 40;   // S: Mochi's size (about 150 from feet to ear tips); R: the big ball
  let W = 375, CX = 187.5, PINK, Y;

  // ---- the game's own yarn ball, painted once per colour and size, used as a picture ----
  const ballCache = {};
  function ballImg(color, r) {
    const key = color + r; if (ballCache[key]) return ballCache[key];
    const k = r / 13.2, px = Math.ceil(40 * k * 2), cv = document.createElement("canvas"); cv.width = cv.height = px;
    const g = cv.getContext("2d"); g.scale(px / 40, px / 40); A.ball(g, color, -1, 2.6 / k, false);
    return (ballCache[key] = cv.toDataURL());
  }
  const ball = (x, y, r, color, rot) => { const w = 40 * r / 13.2; return `<image href="${ballImg(color, r)}" x="${(x - w / 2).toFixed(1)}" y="${(y - w * 20.5 / 40).toFixed(1)}" width="${w.toFixed(1)}" height="${w.toFixed(1)}" transform="rotate(${rot.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; };
  // ---- a yarn strand in the board's style: brown outline, colour, pale twist ticks ----
  const strand = (d, color, w = 9) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${A.tint(color)}" stroke-width="${(w * 0.3).toFixed(1)}" stroke-linecap="round" stroke-dasharray="1.5 ${(w * 0.95).toFixed(1)}"/>`;
  const floorLine = (xa, xb) => { let d = ""; for (let x = xa; x <= xb; x += 6) d += (d ? "L" : "M") + x.toFixed(1) + " " + (797 + 4.5 * Math.sin(x / 21)).toFixed(1); return d; };
  const floorStrand = (xa, xb) => xb - xa < 6 ? "" : strand(floorLine(xa, xb), PINK, 8);

  // ---- Mochi, from the game's mascot sheet. Placed by the body's centre line and the feet ----
  let mochiRun, mochiSpin, BURRITO;
  function makeArt() {
    if (BURRITO) return;
    PINK = A.YARN[0][1]; Y = (i) => A.YARN[i][1];
    // every id in the mascot's drawing gets its own name here, so it can never clash with the card's Mochi
    const strip = (svg, tag) => svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace('<ellipse cx="100" cy="238" rx="52" ry="7" fill="#000" opacity=".08"/>', "")
      .replace(/id="([^"]+)"/g, `id="yw${tag}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#yw${tag}-$1)`).replace(/href="#([^"]+)"/g, `href="#yw${tag}-$1"`);
    const VB = "0 -40 200 290";
    mochiRun = strip(M.build(M.A.mochi, "tada", { mood: "happy", vb: VB }), "r");
    mochiSpin = strip(M.build(M.A.mochi, "idle", { mood: "worried", vb: VB }), "s");
    const purrSpec = { ...M.A.mochi, tail: "", face: (o) => M.A.mochi.face({ ...o, happy: true, open: false }) };
    const mochiPurr = strip(M.build(purrSpec, "idle", { mood: "idle", vb: VB }), "p");
    // the burrito: a plump bundle wound round and round, taller and wider than the body inside it; the head sits on top
    const HW = [45, 57, 65, 70, 72, 71, 67, 59, 46], LIFT = 34;
    let s = `<clipPath id="ywHead"><rect x="-20" y="-60" width="240" height="208"/><path transform="translate(100 104) scale(1.05) translate(-100 -110)" d="M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z"/></clipPath>` +
      `<g transform="translate(100 0) scale(1.2 1) translate(-100 0)"><path d="M52,116 C26,150 26,214 50,234 C70,247 130,247 150,234 C174,214 174,150 148,116 Z" fill="${PINK}" stroke="${O}" stroke-width="5"/>`;
    for (let i = HW.length - 1; i >= 0; i--) { const y = 124 + i * 13.6, tl = i % 2 ? 4 : -4, d = `M${100 - HW[i]},${y + tl} Q100,${y + 9 - tl * 0.3} ${100 + HW[i]},${y - tl}`; s += `<path d="${d}" fill="none" stroke="${O}" stroke-width="17.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${PINK}" stroke-width="12.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${A.tint(PINK)}" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="2 12"/>`; }
    BURRITO = s + `</g><g transform="translate(0 ${-LIFT})"><g clip-path="url(#ywHead)">${mochiPurr}</g></g>`;
  }
  // x, y = where the feet stand (body centre line); s = pixels per mascot unit
  const place = (inner, x, y, s, rot = 0, sx = 1, sy = 1, pivotY = 236) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${(s * sx).toFixed(4)} ${(s * sy).toFixed(4)}) translate(-100 ${-pivotY})">${inner}</g>`;
  const heart = (x, y, s, fill) => `<path d="M${x} ${y + s * 0.9} C${x - s * 1.3} ${y + s * 0.1} ${x - s} ${y - s * 0.9} ${x} ${y - s * 0.35} C${x + s} ${y - s * 0.9} ${x + s * 1.3} ${y + s * 0.1} ${x} ${y + s * 0.9}Z" fill="${fill}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`;

  function ballPath(u) {                // rolls in from the left, bumps the right edge, trundles back
    let x;
    if (u < 0.75) x = lerp(-60, W - 50, easeOut(clamp(u / 0.75)) * 0.96 + 0.04 * clamp(u / 0.75));
    else x = lerp(W - 70, CX + 34.5, easeOut(clamp((u - 0.75) / 0.5)));
    let hop = 0; for (const at of [0, 0.2, 0.38, 0.53, 0.67]) { const k = (u - at) / 0.16; if (k > 0 && k < 1) hop = 12 * Math.sin(k * Math.PI); }
    return { x, y: FLOOR - R - hop, rot: (x + 60) / R * 57.3 };
  }
  function render(t, calm) {
    let s = "";
    const whirl = seg(t, T_LAND, T_WRAP);
    // the unrolled strand on the floor; the whirl reels it in
    if (whirl < 1) { const b = ballPath(Math.min(t, 0.75)); s += floorStrand(lerp(-12, CX, easeIn(whirl)), lerp(Math.min(b.x, W - 70), CX, easeIn(whirl))); }
    if (t < T_LAND) { const b = ballPath(t); s += ball(b.x, b.y, R, PINK, b.rot); }
    // Mochi trots in after it, crouches, pounces
    if (t >= 0.5 && t < T_LAND) {
      const x0 = CX - 135.5;
      if (t < T_LEAP) {
        const k = seg(t, 0.5, T_LEAP - 0.14), c = Math.sin(seg(t, T_LEAP - 0.16, T_LEAP) * Math.PI / 2);
        const x = lerp(-70, x0, easeOut(k)), bob = Math.abs(Math.sin(k * Math.PI * 3)) * 9 * (1 - c);
        s += place(mochiRun, x, FLOOR - bob, S, 10 - 14 * c, 1 + 0.12 * c, 1 - 0.16 * c);
      } else {
        const k = seg(t, T_LEAP, T_LAND), x = lerp(x0, CX + 17.5, k), y = FLOOR - 150 * 4 * k * (1 - k) * 0.62 - 36 * k;
        s += place(mochiRun, x, y, S, lerp(-18, 52, k), 0.94, 1.1);
      }
    }
    // the whirl: Mochi going round inside a spin of yarn loops
    if (whirl > 0 && whirl < 1) {
      const cx = lerp(CX + 26.5, CX, easeOut(whirl)), cy = 736, grow = Math.sin(whirl * Math.PI) * 0.5 + 0.5 * easeOut(whirl);
      s += place(mochiSpin, cx, cy, S * 0.9, whirl * 540, 1, 1, 150);
      for (let i = 0; i < 6; i++) { const a = whirl * 620 + i * 61, rx = 44 + 34 * grow + (i % 3) * 7, ry = 16 + 12 * grow + (i % 2) * 8; const d = `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0`; s += `<g transform="rotate(${a.toFixed(1)} ${cx.toFixed(1)} ${cy})">${strand(d, PINK, 8)}</g>`; }
    }
    if (t >= T_WRAP) {
      const u = t - T_WRAP;
      // one loose end, still joined to the bundle, trails off along the floor to the right edge
      const k = easeOut(clamp(u / 0.5));
      s += strand(`M${CX + 48} 786L` + floorLine(CX + 56, CX + 56 + (W - CX - 40) * k).slice(1), PINK, 8);
      // little balls bounce out and roll off to the edges
      [[Y(4), 17, 38, 0.0], [Y(1), 15, W - 23, 0.06], [Y(6), 13, -40, 0.12], [Y(3), 12, W + 45, 0.03]].forEach(([c, r, tx, d], i) => {
        const v = u - d; if (v <= 0) return; const q = easeOut(clamp(v / 1.3)), x = lerp(CX, tx, q), hop = v < 0.45 ? Math.sin(v / 0.45 * Math.PI) * (46 - i * 6) : (v < 0.75 ? Math.sin((v - 0.45) / 0.3 * Math.PI) * 12 : 0);
        if (x > -30 && x < W + 30) s += ball(x, FLOOR - r - hop, r, c, (x - CX) / r * 57.3);
      });
      // the burrito pops out of the whirl with a squash, then purrs: a slow, happy sway that settles
      const [qx, qy] = squash(t, T_WRAP, 0.2, 3.6, 5.5), still = calm ? 0 : 1 - seg(t, T_STILL, T_END), purr = Math.sin(u * 2 * Math.PI * 0.9) * still;
      s += place(BURRITO, CX, FLOOR, S, purr * 2.2 * clamp(u), qx * (1 + 0.012 * purr), qy * (1 - 0.012 * purr));
      // little hearts drift up while the purr lasts
      if (!calm) for (let i = 0; i < 5; i++) { const v = (u - 0.45 - i * 0.62); if (v <= 0 || v >= 1.5) continue; const kx = CX + (i % 2 ? 70 : -70) + Math.sin(v * 4 + i) * 6, sz = 9 * Math.sin(Math.min(1, v / 1.5) * Math.PI) ** 0.6; s += heart(kx, 672 - v * 34, sz, i % 2 ? "#ff8fb8" : "#ffc2d0"); }
    }
    return s;
  }

  let svg = null, raf = 0, fit = null;
  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    if (fit) { removeEventListener("resize", fit); fit = null; }
    if (svg) { svg.remove(); svg = null; }
  }
  function start(o = {}) {
    stop();
    if (!A || !M) return;
    makeArt();
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "yarnwin"); svg.setAttribute("aria-hidden", "true");
    const stage = document.createElementNS(NS, "g");
    svg.appendChild(stage); document.body.appendChild(svg);
    // a phone-sized stage: smaller on small screens so the bundle stays under the win card
    fit = () => {
      const k = Math.min(1, innerWidth / 375, Math.max(0.6, innerHeight / 812));
      W = innerWidth / k; CX = W / 2;
      stage.setAttribute("transform", `translate(0 ${(innerHeight - 812 * k).toFixed(1)}) scale(${k.toFixed(4)})`);
      if (!raf) stage.innerHTML = render(T_END, o.calm);
    };
    addEventListener("resize", fit);
    if (o.calm) { fit(); return; }
    raf = 1; fit();
    const t0 = performance.now();
    const frame = (now) => {
      if (!svg) return;
      const t = Math.max(0, (now - t0) / 1000);
      stage.innerHTML = render(Math.min(t, T_END));
      raf = t < T_END ? requestAnimationFrame(frame) : 0;
    };
    raf = requestAnimationFrame(frame);
  }
  return { start, stop, T_LAND, T_WRAP };   // the times are read for the win's buzzes (js/game.js)
})();
