/* The typewriter page: Comfy Clues' win surprise, drawn to its win sound "Typewriter Ding" (js/winsound.js).
 * A sheet of paper rolls up from a typewriter roller at the bottom of the screen, "ALL FILLED IN!" types
 * across it with the key clacks, the roller feeds a line on the carriage zip (the letters ride up with the
 * paper), the little brass bell wobbles on the DING, and the page whips up and away.
 * Flat house style: plain fills, #7a4e32 outlines. It never takes a tap (pointer-events: none).
 *   const tw = Typewriter.run({ text })
 *     tw.soundAt  ms after run() when the win sound should start (the paper is up by then)
 *     tw.dingAt   ms after run() of the DING
 *     tw.end      ms after run() when the page has gone (the win card can open)
 *   Typewriter.stop()   takes it off the screen at once (tap-to-skip, a new puzzle)
 */
(function () {
  "use strict";
  const O = "#7a4e32";
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const easeOut = (k) => 1 - Math.pow(1 - k, 3);
  const easeIn = (k) => k * k * k;
  const easeIO = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const ring = (t, t0, freq, damp) => (t < t0 ? 0 : Math.exp(-damp * (t - t0)) * Math.cos((t - t0) * freq * 2 * Math.PI));

  // the sound's own times (seconds after it starts): ten key clacks, the zip, the thump, the DING
  const KEYS = [0, 0.09, 0.17, 0.24, 0.3, 0.355, 0.405, 0.45, 0.49, 0.525];
  const T0 = 0.6;                                   // the sound starts here, once the paper is up
  const T_ZIP = T0 + 0.6, T_THUMP = T0 + 0.88, T_DING = T0 + 0.9, T_FLY = T0 + 1.15, T_END = T0 + 1.75;
  const W = 375, CW = 16.2, FEED = 20;
  const PAPER_UP = 96;                              // how much paper shows above the roller before the line feed
  const LINE = 62;                                  // the typed line's baseline, down from the paper's top edge

  const style = document.createElement("style");
  style.textContent = `
@font-face { font-family: "Special Elite"; src: url("fonts/special-elite.woff2") format("woff2"); font-display: block; }
.typewriter { position: fixed; inset: 0; z-index: 45; pointer-events: none; overflow: hidden; }
.typewriter svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: hidden; }`;
  document.head.appendChild(style);

  let layer = null, raf = 0;
  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    if (layer) { layer.remove(); layer = null; }
  }

  function frame(t, text, X0) {
    // the 14 letters share the 10 clacks
    let k = 0, jolt = 0;
    KEYS.forEach((at) => {
      if (t >= T0 + at) k++;
      const j = (t - T0 - at) / 0.07;
      if (j > 0 && j < 1) jolt = 2.2 * Math.sin(j * Math.PI);
    });
    const n = Math.min(text.length, Math.ceil(k * text.length / KEYS.length));
    const up = seg(t, 0.05, 0.55), away = seg(t, T_FLY, T_FLY + 0.42), down = seg(t, T_FLY + 0.25, T_FLY + 0.58);
    if (down >= 1) return "";
    const zip = seg(t, T_ZIP, T_ZIP + 0.26);
    const feed = FEED * easeOut(zip);
    // everything is drawn up from the roller's top edge at y = 0
    // the page: rolls up out of the roller, jumps a hair on every key, feeds a line on the zip, then whips away
    const top = lerp(30, -PAPER_UP, easeOut(up)) - feed - 1000 * easeIn(away), rot = -7 * easeIn(away);
    const f1 = (x) => x.toFixed(1);
    let s = `<g transform="rotate(${f1(rot)} ${W / 2} ${f1(top + 100)}) translate(0 ${f1(-jolt)})">` +
      `<path d="M52 ${f1(top)} H311 L323 ${f1(top + 12)} V${f1(top + 330)} H52Z" fill="#fffdf6" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M311 ${f1(top)} V${f1(top + 12)} H323" fill="#efe2c8" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`;
    // the typed line sits on the paper, so it rides up with it on the line feed and flies off with it
    if (n) s += `<text x="${f1(X0)}" y="${f1(top + LINE)}" font-family="'Special Elite', 'Courier New', monospace" font-size="27" fill="#4a3526" textLength="${f1(n * CW)}" lengthAdjust="spacing">${text.slice(0, n)}</text>`;
    s += `</g>`;
    // the roller, with a knob at each end, the type guide and the little brass bell
    const ry = lerp(60, 0, easeOut(seg(t, 0, 0.5))) + 80 * easeIn(down);
    const guideX = t < T_ZIP ? X0 + n * CW : lerp(X0 + text.length * CW, X0, easeIO(zip));
    const thump = ring(t, T_THUMP, 6, 12) * 3;
    s += `<g transform="translate(${f1(thump)} ${f1(ry)})" stroke="${O}" stroke-width="3" stroke-linejoin="round">` +
      `<rect x="-6" y="-2" width="24" height="30" rx="8" fill="#3d6e6c"/><rect x="357" y="-2" width="24" height="30" rx="8" fill="#3d6e6c"/>` +
      `<rect x="14" y="0" width="347" height="26" rx="13" fill="#5b8f8c"/>` +
      `<path d="M${f1(guideX - 9)} -3 h18 v12 l-9 7 l-9 -7Z" fill="#fffaf0"/>` +
      `<g transform="translate(346 -4) rotate(${f1(ring(t, T_DING, 5, 3.2) * 24)} 0 -8)"><path d="M0 0 V-10" stroke-width="3.5" stroke-linecap="round"/>` +
      `<path d="M-15 -8 C-15 -30 15 -30 15 -8 Z" fill="#f1c24b"/><circle cx="0" cy="-27" r="3" fill="#f1c24b"/><circle cx="0" cy="-5.5" r="3.4" fill="#d99a2b"/></g></g>`;
    return s;
  }

  function run(opts = {}) {
    stop();
    const text = opts.text || "ALL FILLED IN!";
    const X0 = W / 2 - text.length * CW / 2;
    layer = document.createElement("div");
    layer.className = "typewriter";
    layer.setAttribute("aria-hidden", "true");
    layer.innerHTML = `<svg><g></g></svg>`;
    document.body.appendChild(layer);
    const g = layer.querySelector("g"), mine = layer;
    // drawn 375 wide, scaled to the screen (never wider than a big phone; a bit wider on iPads), centred, roller along the bottom
    const place = () => {
      const vw = innerWidth, vh = innerHeight, sc = Math.min(vw, vw >= 700 && vh >= 700 ? 680 : 480) / W; // bigger on iPads
      g.setAttribute("transform", `translate(${((vw - W * sc) / 2).toFixed(1)} ${(vh - 34 * sc).toFixed(1)}) scale(${sc.toFixed(4)})`);
    };
    place();
    const t0 = performance.now();
    const tick = (now) => {
      if (layer !== mine) return;
      const t = (now - t0) / 1000;
      if (t > T_END + 0.2) { stop(); return; }
      place();
      g.innerHTML = frame(Math.max(0, t), text, X0);
      raf = requestAnimationFrame(tick);
    };
    g.innerHTML = frame(0, text, X0);
    raf = requestAnimationFrame(tick);
    return { soundAt: T0 * 1000, dingAt: T_DING * 1000, end: T_END * 1000, stop };
  }
  window.Typewriter = { run, stop };
})();
