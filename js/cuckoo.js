/* The cuckoo clock: the win surprise, drawn to the win sound "Grandfather Clock" (js/winsound.js).
 * A little clock house drops in at the top of the board and rocks to the chime while its hands run round
 * to twelve. On the hour bell the doors swing open and a round little bird shoots out on a spring,
 * overshoots, bobs, gives one proud chirp, and is pulled back in; the doors snap shut and the clock hops away.
 *
 * It is one self-contained piece, so it carries over to any look of the game:
 *   - it needs only the board element (it sits at the board's top edge and sizes itself to the board);
 *   - its colours are CSS variables, each with a fallback, set on :root by the theme:
 *       --cuckoo-wood  --cuckoo-roof  --cuckoo-door  --cuckoo-hole  --cuckoo-face  --cuckoo-bird
 *       --cuckoo-wing  --cuckoo-beak  --cuckoo-note  --cuckoo-ink (the outline)  --cuckoo-z (its layer)
 *   - flat house style: plain fills and outlines only. It never takes a tap (pointer-events: none).
 *
 *   const c = Cuckoo.run({ board, chimeAt })   // chimeAt: ms from now when the win sound starts
 *     c.hourAt   ms from now of the hour bell (the bird pops out)
 *     c.end      ms from now when the clock has gone (the win card can open)
 *   Cuckoo.stop()   takes it off the screen at once (tap-to-skip, a new puzzle)
 */
(function () {
  "use strict";
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const easeIn = (k) => k * k * k;
  const easeIO = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const back = (k, s = 1.70158) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);
  const ring = (t, t0, freq, damp) => (t < t0 ? 0 : Math.exp(-damp * (t - t0)) * Math.cos((t - t0) * freq * 2 * Math.PI));
  const pulse = (t, at, len) => { const k = (t - at) / len; return k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0; };
  const f1 = (x) => x.toFixed(1);

  // the sound's own times, in seconds after it starts: two chime phrases of four notes, then the deep hour bell
  const NOTES = [0, 0.17, 0.34, 0.51, 0.8, 0.97, 1.14, 1.31];
  const HOUR = 1.65, CHIRP = HOUR + 0.5, BACK = HOUR + 1.05, SHUT = BACK + 0.22, OFF = SHUT + 0.15, END = OFF + 0.27;
  const LEAD = 0.5;                       // the clock drops in this long before the chime
  // drawn in the board's own units (a board 351 wide), from the middle of the board's top edge
  const HY = 58;                          // the door
  const OUTX = 70, OUTY = HY + 116;       // where the bird ends up, out over the board

  const style = document.createElement("style");
  style.textContent = `
.cuckoo { position: fixed; inset: 0; z-index: var(--cuckoo-z, 30); pointer-events: none; overflow: hidden; }
.cuckoo svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
.cuckoo .ck { stroke: var(--cuckoo-ink, #7a4e32); stroke-linejoin: round; stroke-linecap: round; }
.cuckoo .ck-wood { fill: var(--cuckoo-wood, #e7b57e); }
.cuckoo .ck-roof { fill: var(--cuckoo-roof, #f47a9e); }
.cuckoo .ck-door { fill: var(--cuckoo-door, #fff1d6); }
.cuckoo .ck-hole { fill: var(--cuckoo-hole, #6b4630); }
.cuckoo .ck-face { fill: var(--cuckoo-face, #fffaf3); }
.cuckoo .ck-bird { fill: var(--cuckoo-bird, #ffd45e); }
.cuckoo .ck-wing { fill: var(--cuckoo-wing, #f7b733); }
.cuckoo .ck-beak { fill: var(--cuckoo-beak, #ff9a4d); }
.cuckoo .ck-note { fill: var(--cuckoo-note, #f47a9e); }
.cuckoo .ck-ink { fill: var(--cuckoo-ink, #7a4e32); stroke: none; }
.cuckoo .ck-coil { fill: none; stroke: #d8d0c2; }
.cuckoo .ck-none { fill: none; }
.cuckoo .ck-flat { stroke: none; }`;
  document.head.appendChild(style);

  function bird(x, y, rot, open, sc) {
    const b = open * 5;
    return `<g class="ck" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${sc.toFixed(3)})" stroke-width="2.5">
  <path class="ck-bird" d="M-4 -23 q-3 -9 4 -10 q-1 5 3 9"/>
  <circle class="ck-bird" r="24"/>
  <path class="ck-flat" d="M-15 8 C-10 22 10 22 15 8 C8 2 -8 2 -15 8Z" fill="#fff6dc"/>
  <path class="ck-wing" d="M-25 2 C-36 -2 -36 14 -22 13Z"/>
  <path class="ck-beak" d="M20 -6 L37 ${f1(-1 - b)} L21 1Z"/><path class="ck-beak" d="M21 1 L35 ${f1(2 + b)} L19 7Z"/>
  <ellipse class="ck-ink" cx="8" cy="-8" rx="3.2" ry="4.6"/><circle class="ck-flat" cx="9.2" cy="-10" r="1.2" fill="#fff"/>
  <ellipse class="ck-flat" cx="3" cy="3" rx="5.5" ry="3.4" fill="#ffb0c0"/></g>`;
  }
  // t: seconds after the chime starts (negative while the clock drops in)
  function house(t) {
    const inn = seg(t, -LEAD, -LEAD + 0.35), out = seg(t, OFF, END);
    if (inn <= 0 || out >= 1) return "";
    const y = lerp(-190, 0, back(inn, 1.5)) - 280 * easeIn(out);
    let rock = 0;
    NOTES.forEach((n, i) => { rock += ring(t, n, 4, 9) * (i % 2 ? 3 : -3); });
    rock += ring(t, HOUR, 5, 6) * 5 + ring(t, SHUT, 7, 9) * 4;
    const sq = ring(t, -LEAD + 0.33, 5, 9) * 0.1;
    // the doors swing open on the hour and snap shut behind the bird
    const open = t < HOUR ? 0 : t < SHUT - 0.08 ? back(seg(t, HOUR, HOUR + 0.14), 2) : 1 - seg(t, SHUT - 0.08, SHUT);
    const dw = 15 * (1 - 0.82 * open);
    // the hands run round to twelve during the chime
    const hand = lerp(-150, 0, easeIO(seg(t, 0, 1.4)));
    return `<g class="ck" transform="translate(0 ${f1(HY + 78 + y)}) rotate(${rock.toFixed(2)}) scale(${(1 + sq).toFixed(3)} ${(1 - sq).toFixed(3)}) translate(0 ${-(HY + 78)})" stroke-width="3">
  <path class="ck-wood" d="M-44 ${HY - 22} V${HY + 78} H44 V${HY - 22} L0 ${HY - 60}Z"/>
  <path class="ck-roof" d="M-58 ${HY - 14} L0 ${HY - 68} L58 ${HY - 14} L50 ${HY - 4} L0 ${HY - 50} L-50 ${HY - 4}Z"/>
  <path class="ck-hole" d="M-17 ${HY + 18} V${HY - 8} a17 17 0 0 1 34 0 V${HY + 18}Z"/>
  <path class="ck-door" stroke-width="2.5" d="M-17 ${HY + 18} V${HY - 8} a17 17 0 0 1 ${f1(dw)} -15.5 V${HY + 18}Z"/>
  <path class="ck-door" stroke-width="2.5" d="M17 ${HY + 18} V${HY - 8} a17 17 0 0 0 ${f1(-dw)} -15.5 V${HY + 18}Z"/>
  <circle class="ck-face" cx="0" cy="${HY + 50}" r="19"/>
  <path class="ck-none" d="M0 ${HY + 50} V${HY + 37}" transform="rotate(${f1(hand)} 0 ${HY + 50})"/><path class="ck-none" stroke-width="3.4" d="M0 ${HY + 50} V${HY + 41}" transform="rotate(${f1(hand / 12)} 0 ${HY + 50})"/>
  <circle class="ck-ink" cx="0" cy="${HY + 50}" r="2.4"/></g>`;
  }
  function cuckoo(t) {
    if (t < HOUR || t >= SHUT - 0.06) return "";
    // out on the spring with an overshoot and a bob; then yanked back in
    let k;
    if (t < BACK) { const u = t - HOUR; k = 1 - Math.exp(-u * 9) * Math.cos(u * 21); }
    else k = 1 - easeIn(seg(t, BACK, SHUT - 0.06));
    const x = lerp(0, OUTX, k), y = lerp(HY + 4, OUTY, k);
    const chirp = pulse(t, CHIRP, 0.34);
    // the spring: a zigzag from the door to the bird
    const n = 9, dx = x, dy = y - (HY + 4), len = Math.hypot(dx, dy) || 1, px = -dy / len, py = dx / len;
    let d = `M0 ${HY + 4}`;
    for (let i = 1; i < n; i++) { const a = i / n, w = (i % 2 ? 9 : -9) * Math.min(1, 26 / (len / n + 1) + 0.5); d += `L${f1(dx * a + px * w)} ${f1(HY + 4 + dy * a + py * w)}`; }
    d += `L${f1(x)} ${f1(y)}`;
    let s = len > 12 ? `<path class="ck ck-none" d="${d}" stroke-width="6.5"/><path class="ck-coil" d="${d}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>` : "";
    const sc = clamp(len / 60, 0.35, 1) * (1 + 0.1 * chirp);
    s += bird(x, y, 18 - chirp * 16, chirp, sc);
    // one proud chirp: a single flat note pops up from the beak
    const nk = seg(t, CHIRP + 0.04, CHIRP + 0.55);
    if (nk > 0 && nk < 1) {
      const ns = Math.sqrt(Math.sin(nk * Math.PI));
      s += `<g class="ck" transform="translate(${f1(x + 44 + nk * 14)} ${f1(y - 22 - nk * 26)}) scale(${ns.toFixed(2)}) rotate(12)" stroke-width="2.2"><ellipse class="ck-note" cx="-4" cy="8" rx="7" ry="5.4" transform="rotate(-20 -4 8)"/><path class="ck-note" d="M2 7 V-14 L13 -9 V-3 L2 -8"/></g>`;
    }
    return s;
  }

  let layer = null, raf = 0;
  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    if (layer) { layer.remove(); layer = null; }
  }
  function run(opts) {
    stop();
    const board = opts.board, chimeAt = Math.max(opts.chimeAt || 0, LEAD * 1000) / 1000;
    layer = document.createElement("div");
    layer.className = "cuckoo";
    layer.setAttribute("aria-hidden", "true");
    layer.innerHTML = "<svg><g></g></svg>";
    document.body.appendChild(layer);
    const g = layer.querySelector("g"), mine = layer;
    const t0 = performance.now();
    const tick = (now) => {
      if (layer !== mine) return;
      const t = (now - t0) / 1000 - chimeAt;
      if (t > END + 0.05) { stop(); return; }
      const b = board.getBoundingClientRect(), sc = Math.min(1.5, b.width / 351);
      g.setAttribute("transform", `translate(${f1(b.left + b.width / 2)} ${f1(b.top)}) scale(${sc.toFixed(4)})`);
      g.innerHTML = house(t) + cuckoo(t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return { hourAt: (chimeAt + HOUR) * 1000, end: (chimeAt + END) * 1000, stop };
  }
  window.Cuckoo = { run, stop };
})();
