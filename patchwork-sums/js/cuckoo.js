/* The cuckoo clock: the win surprise, drawn to the win sound "Grandfather Clock" (js/winsound.js).
 * A little Black Forest clock drops in at the top of the board: a chalet with a pitched roof and carved,
 * scalloped eaves, leaves on a carved vine, engraved scrolls, a round face, a gold pendulum that ticks to
 * the chime and two pine-cone weights on their chains. It rocks on its nail to the chime while its hands run
 * round to twelve. On the hour bell the little doors fly open and a plump bird springs out on its perch,
 * stretches, squashes, settles, bows twice ("cuck-oo", a note for each) and is pulled back in; the doors snap
 * shut and the clock hops away.
 *
 * It is one self-contained piece, so it carries over to any look of the game:
 *   - it needs only the board element (it hangs from the board's top edge and sizes itself to the board);
 *   - its colours are CSS variables, each with a fallback, set on :root by the theme:
 *       --cuckoo-wood  --cuckoo-roof  --cuckoo-door  --cuckoo-hole  --cuckoo-face  --cuckoo-bird
 *       --cuckoo-wing  --cuckoo-beak  --cuckoo-note  --cuckoo-ink (the outline)  --cuckoo-z (its layer)
 *     and, new with this drawing (each falls back to a tea-table colour, so the theme need not set them):
 *       --cuckoo-trim (the face ring)  --cuckoo-leaf  --cuckoo-cone  --cuckoo-eave  --cuckoo-cheek
 *       --cuckoo-gold (the pendulum, the hands' peg)  --cuckoo-carve (the engraving)
 *   - flat house style: plain fills and outlines only. It never takes a tap (pointer-events: none).
 *     It sits under the win burst (--cuckoo-z below .burst), so the stars and confetti fly out over it.
 *
 *   const c = Cuckoo.run({ board, chimeAt })   // chimeAt: ms from now when the win sound starts
 *     c.hourAt   ms from now of the hour bell (the bird pops out)
 *     c.end      ms from now when the clock has gone (the win card can open)
 *     c.landAt, c.cuckAt, c.ooAt, c.shutAt   ms from now when the clock lands on the board with a squash, the bird
 *                bows "cuck" and "oo", and the doors snap shut (the game's haptic taps)
 *     c.door()   where the bird's door is on the screen now, [x, y] (the win burst is thrown out of it)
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
  const HOUR = 1.65, CUCK = HOUR + 0.46, OO = HOUR + 0.8, BACK = HOUR + 1.2, SHUT = BACK + 0.22, OFF = SHUT + 0.15, END = OFF + 0.27;
  const LEAD = 0.5;                       // the clock drops in this long before the chime
  // drawn in the board's own units (a board 351 wide), from the middle of the board's top edge
  const TOP = 2;                          // the clock's own y = 0 (just above the ridge), against the board's top edge
  const NAIL = 12, FLOOR = 180;           // it rocks on its nail at the ridge, and squashes onto its floor
  const DX = 0, DY = 72;                  // the middle of the bird's door
  const OUTX = 11, OUTY = 66;             // where the bird perches: out in front of its door, on the sill
  const FY = 127;                         // the middle of the face
  const SWING = 0.68;                     // the pendulum's tick-tock: one phrase of the chime

  const style = document.createElement("style");
  style.textContent = `
.cuckoo { position: fixed; inset: 0; z-index: var(--cuckoo-z, 30); pointer-events: none; overflow: hidden; }
.cuckoo svg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
.cuckoo .ck { stroke: var(--cuckoo-ink, #7a4e32); stroke-linejoin: round; stroke-linecap: round; }
.cuckoo .ck-wood { fill: var(--cuckoo-wood, #e2ad6a); }
.cuckoo .ck-roof { fill: var(--cuckoo-roof, #ef7f6b); }
.cuckoo .ck-door { fill: var(--cuckoo-door, #fffaf3); }
.cuckoo .ck-hole { fill: var(--cuckoo-hole, #6b4630); }
.cuckoo .ck-face { fill: var(--cuckoo-face, #fffaf3); }
.cuckoo .ck-bird { fill: var(--cuckoo-bird, #f6cf62); }
.cuckoo .ck-wing { fill: var(--cuckoo-wing, #e8b440); }
.cuckoo .ck-beak { fill: var(--cuckoo-beak, #ef9f7a); }
.cuckoo .ck-note { fill: var(--cuckoo-note, #8fd0c4); }
.cuckoo .ck-trim { fill: var(--cuckoo-trim, #8fd0c4); }
.cuckoo .ck-leaf { fill: var(--cuckoo-leaf, #a9dd9a); }
.cuckoo .ck-cone { fill: var(--cuckoo-cone, #c98a4e); }
.cuckoo .ck-eave { fill: var(--cuckoo-eave, #fffaf3); }
.cuckoo .ck-gold { fill: var(--cuckoo-gold, #e2bf5a); }
.cuckoo .ck-cheek { fill: var(--cuckoo-cheek, #ffb0c0); stroke: none; }
.cuckoo .ck-ink { fill: var(--cuckoo-ink, #7a4e32); stroke: none; }
.cuckoo .ck-coil { fill: none; stroke: #d8d0c2; }
.cuckoo .ck-none { fill: none; }
.cuckoo .ck-flat { stroke: none; }`;
  document.head.appendChild(style);

  // ---- the carving -------------------------------------------------------------------------------------------
  // a leaf from its stalk at (x, y), pointing along rot
  const leaf = (x, y, rot, len, w, cls = "ck-leaf") =>
    `<g transform="translate(${x} ${y}) rotate(${rot})"><path class="${cls}" d="M0 0 C${f1(len * 0.25)} ${-w} ${f1(len * 0.8)} ${f1(-w * 0.75)} ${len} 0 C${f1(len * 0.8)} ${f1(w * 0.75)} ${f1(len * 0.25)} ${w} 0 0Z"/><path class="ck-none" stroke-width="1.5" d="M${f1(len * 0.18)} 0 H${f1(len * 0.72)}"/></g>`;
  // a carved eave: n scallops hanging under the line from (x0, y0) to (x1, y1)
  function eave(x0, y0, x1, y1, n) {
    const r = Math.hypot(x1 - x0, y1 - y0) / n / 2;
    let d = `M${x0} ${y0}`;
    for (let i = 1; i <= n; i++) d += `A${f1(r)} ${f1(r)} 0 0 1 ${f1(lerp(x0, x1, i / n))} ${f1(lerp(y0, y1, i / n))}`;
    return `<path class="ck-eave" stroke-width="2" d="${d}Z"/>`;
  }
  const both = (s) => s + `<g transform="scale(-1 1)">${s}</g>`;
  // a pine-cone weight hanging at (x, y) on its chain from the clock's floor
  const cone = (x, y) =>
    `<path class="ck-none" stroke-width="3" stroke-dasharray="0.1 4.6" d="M${x} ${FLOOR - 8} V${f1(y)}"/>
  <g transform="translate(${x} ${f1(y)})"><path class="ck-cone" d="M-7.5 8 C-8 -1 8 -1 7.5 8 C8.5 18 3.5 27 0 30 C-3.5 27 -8.5 18 -7.5 8Z"/><path class="ck-none" stroke-width="1.6" d="M-7 9 L0 14 L7 9 M-6.4 17 L0 22 L6.4 17"/><circle class="ck-eave" stroke-width="1.6" cy="0" r="2.6"/></g>`;
  // wood engraving, as on the Stuffy Sort bookcase: a leafy S-scroll cut into the wood, its curl at the outer end
  function scroll(cx, cy, dir, k) {
    const d = `M${-17 * dir} 1 c${4 * dir} -1 ${3 * dir} -6.5 ${-1 * dir} -6 c${-4 * dir} 0.6 ${-3.6 * dir} 7 ${2 * dir} 8.2 c${7 * dir} 1.3 ${11 * dir} -8 ${19 * dir} -8 c${5 * dir} 0 ${8 * dir} 2.6 ${12 * dir} 5.8`;
    return `<g transform="translate(${cx} ${cy}) scale(${k})" stroke-linecap="round"><path class="ck-none" d="${d}" transform="translate(0 1.5)" stroke="var(--cuckoo-carve-hi, #f3cd97)" stroke-width="2.4"/><path class="ck-none" d="${d}" stroke="var(--cuckoo-carve, #a06c3c)" stroke-width="2.4"/>` +
      `<path d="M${2 * dir} -3.6 q${3.6 * dir} -6.4 ${9 * dir} -5.2 q${-1.6 * dir} 5 ${-9 * dir} 5.2Z" fill="var(--cuckoo-scroll, #c98d55)" stroke="var(--cuckoo-carve, #a06c3c)" stroke-width="1.9"/></g>`;
  }
  const carveDot = (x, y) => `<circle cx="${x}" cy="${y}" r="1.9" fill="var(--cuckoo-carve, #a06c3c)" stroke="none"/>`;
  // the parts of the chalet that never change
  const ROOF = `<path class="ck-roof" d="M-67 73 L0 9 L67 73 L59 83 L0 27 L-59 83Z"/>` + both(eave(57, 81, 3, 30, 6));
  const APRON = both(scroll(21, 167, -1, 0.7)) + carveDot(0, 170);
  // the leaves grow on a carved vine that climbs each side of the case
  const VINE = both(`<path class="ck-none" stroke-width="5.2" d="M36 172 C54 160 54 136 48 122 C44 112 46 104 52 96"/><path class="ck-none" stroke="var(--cuckoo-vine, #c98a4e)" stroke-width="1.8" d="M36 172 C54 160 54 136 48 122 C44 112 46 104 52 96"/>` +
    leaf(50, 99, -52, 25, 8.5) + leaf(49, 124, -8, 25, 8.5) + leaf(50, 148, 30, 24, 8));
  // on the ridge: two leaves and a turned knob
  const CREST = both(leaf(4, 10, -38, 19, 6.5)) + `<circle class="ck-wood" cx="0" cy="9" r="5.2"/>`;
  const TICKS = (() => {
    let s = "";
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; s += `<circle class="ck-ink" cx="${f1(15.5 * Math.sin(a))}" cy="${f1(FY - 15.5 * Math.cos(a))}" r="${i % 3 ? 0.9 : 1.7}"/>`; }
    return s;
  })();

  function bird(x, y, rot, sx, sy, sing, sc) {
    const b = sing * 5.5, shut = sing > 0.35;
    return `<g class="ck" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${(sx * sc).toFixed(3)} ${(sy * sc).toFixed(3)})" stroke-width="2.2">
  <path class="ck-wing" d="M-15 2 L-30 -5 L-26 4 L-31 11 L-14 12Z"/>
  <path class="ck-bird" d="M-5 -17 q-5 -9 2 -11 q0 4 2 6 q1 -8 8 -7 q-3 4 -1 10"/>
  <ellipse class="ck-bird" rx="20" ry="19"/>
  <path class="ck-wing" transform="rotate(${f1(-38 * sing)} -12 1)" d="M-13 0 C-9 -4 0 -3 2 2 C0 9 -9 12 -13 9 C-11 6 -11 3 -13 0Z"/>
  <path class="ck-beak" d="M17.5 -6 L30 ${f1(-2 - b)} L19 1Z"/><path class="ck-beak" d="M19 1 L28 ${f1(2 + b)} L17 6Z"/>
  ${shut ? `<path class="ck-none" stroke-width="2.4" d="M4 -6 q4.5 -5.5 9 0"/>` : `<ellipse class="ck-ink" cx="8.5" cy="-6" rx="3.1" ry="4.5"/><circle class="ck-flat" cx="9.7" cy="-8" r="1.2" fill="#fff"/>`}
  <ellipse class="ck-cheek" cx="5" cy="4" rx="4.4" ry="2.9"/></g>`;
  }
  const note = (x, y, k, size) => {
    if (k <= 0 || k >= 1) return "";
    return `<g class="ck" transform="translate(${f1(x + k * 12)} ${f1(y - k * 22)}) scale(${(Math.sqrt(Math.sin(k * Math.PI)) * size).toFixed(2)}) rotate(12)" stroke-width="2.2"><ellipse class="ck-note" cx="-4" cy="8" rx="7" ry="5.4" transform="rotate(-20 -4 8)"/><path class="ck-note" d="M2 7 V-14 L13 -9 V-3 L2 -8"/></g>`;
  };

  // the bird, out on its spring: t is seconds after the chime starts
  const reach = (u) => 1 - Math.exp(-u * 9) * Math.cos(u * 21);
  function cuckoo(t) {
    if (t < HOUR || t >= SHUT - 0.05) return "";
    // out of the door at you with an overshoot: a stretch on the way, a squash as it lands on the sill, a wobble;
    // then it is yanked back in
    let k, v;
    if (t < BACK) { const u = t - HOUR; k = reach(u); v = (reach(u + 0.012) - k) / 0.012; }
    else { const q = seg(t, BACK, SHUT - 0.05); k = 1 - easeIn(q); v = -7 * q; }
    const cuck = pulse(t, CUCK, 0.26), oo = pulse(t, OO, 0.3), sing = Math.max(cuck, oo);
    const x = lerp(DX, OUTX, k) + 5 * sing, y = lerp(DY, OUTY, k) + 4 * sing;
    const st = clamp(v * 0.04, -0.2, 0.3) + 0.08 * sing;
    // "cuck-oo": it bows with each call, and a little note, then a bigger one, pops up from the beak
    return bird(x, y, -4 + 19 * sing, 1 + st, 1 - 0.8 * st, sing, lerp(0.4, 1, clamp(k, 0, 1.3))) +
      note(x + 36, y - 20, seg(t, CUCK + 0.03, CUCK + 0.42), 0.72) + note(x + 42, y - 26, seg(t, OO + 0.03, OO + 0.52), 1);
  }

  // the whole clock: t is seconds after the chime starts (negative while it drops in)
  function clock(t) {
    const inn = seg(t, -LEAD, -LEAD + 0.35), out = seg(t, OFF, END);
    if (inn <= 0 || out >= 1) return "";
    const y = lerp(-330, 0, back(inn, 1.5)) - 400 * easeIn(out);
    let rock = 0;
    NOTES.forEach((n, i) => { rock += ring(t, n, 4, 9) * (i % 2 ? 2.2 : -2.2); });
    rock += ring(t, HOUR, 5, 6) * 3.5 + ring(t, SHUT, 7, 9) * 3;
    // a squash as it lands, a crouch before the hour and a jump on the bell
    const sq = ring(t, -LEAD + 0.33, 5, 9) * 0.09 + pulse(t, HOUR - 0.14, 0.14) * 0.05 - ring(t, HOUR, 6, 10) * 0.05;
    // the doors swing open on the hour and snap shut behind the bird
    const open = t < HOUR ? 0 : t < SHUT - 0.08 ? back(seg(t, HOUR, HOUR + 0.14), 2) : 1 - seg(t, SHUT - 0.08, SHUT);
    const dw = 12 * (1 - 0.8 * open), kx = dw / 12;
    // the hands run round to twelve during the chime
    const hand = lerp(-150, 0, easeIO(seg(t, 0, 1.4)));
    // the pendulum ticks to the chime; the weights hang straight while the clock rocks, and jangle as it lands
    const tick = 11 * Math.sin((t * 2 * Math.PI) / SWING), hang = -rock + ring(t, -LEAD + 0.33, 2.6, 4) * 7 + ring(t, HOUR, 3, 5) * 4;
    const run = 7 * seg(t, 0, HOUR);       // the clock is running: one weight sinks as the other is wound up
    return `<g class="ck" transform="translate(0 ${f1(TOP + y)}) rotate(${rock.toFixed(2)} 0 ${NAIL}) translate(0 ${FLOOR}) scale(${(1 + sq).toFixed(3)} ${(1 - sq).toFixed(3)}) translate(0 ${-FLOOR})" stroke-width="2.6">
  <g transform="rotate(${f1(hang * 0.9)} -28 ${FLOOR - 8})">${cone(-28, 232 - run)}</g>
  <g transform="rotate(${f1(hang)} 28 ${FLOOR - 8})">${cone(28, 214 + run)}</g>
  <g transform="rotate(${f1(tick - rock)} 0 ${FLOOR - 10})"><path class="ck-none" stroke-width="5.6" d="M0 ${FLOOR - 10} V214"/><path class="ck-none" stroke="var(--cuckoo-gold, #e2bf5a)" stroke-width="2.2" d="M0 ${FLOOR - 10} V212"/><circle class="ck-gold" cx="0" cy="222" r="10.5"/><circle class="ck-none" stroke-width="1.5" cx="0" cy="222" r="5.6"/></g>
  ${VINE}
  <path class="ck-wood" d="M-42 72 V174 q7 8 14 0 q7 8 14 2 q14 12 28 0 q7 6 14 -2 q7 8 14 0 V72 L0 30Z"/>
  ${APRON}
  ${ROOF}
  ${CREST}
  <path class="ck-hole" d="M-12 87 V65 a12 12 0 0 1 24 0 V87Z"/>
  <path class="ck-door" stroke-width="2.2" d="M-12 87 V65 a12 12 0 0 1 ${f1(dw)} ${f1(-12 + 0.6 * (1 - kx))} V87Z"/>
  <path class="ck-door" stroke-width="2.2" d="M12 87 V65 a12 12 0 0 0 ${f1(-dw)} ${f1(-12 + 0.6 * (1 - kx))} V87Z"/>
  <circle class="ck-ink" cx="${f1(-12 + dw - 3.2 * kx)}" cy="75" r="${f1(1.3 * kx)}"/><circle class="ck-ink" cx="${f1(12 - dw + 3.2 * kx)}" cy="75" r="${f1(1.3 * kx)}"/>
  <path class="ck-eave" stroke-width="2.2" d="M-19 87 H19 l-3 6 H-16Z"/>
  <circle class="ck-trim" cx="0" cy="${FY}" r="25"/><circle class="ck-face" stroke-width="2" cx="0" cy="${FY}" r="20"/>${TICKS}
  <path class="ck-none" d="M0 ${FY} V${FY - 14}" transform="rotate(${f1(hand)} 0 ${FY})"/><path class="ck-none" stroke-width="3.4" d="M0 ${FY} V${FY - 9}" transform="rotate(${f1(hand / 12)} 0 ${FY})"/>
  <circle class="ck-gold" stroke-width="1.8" cx="0" cy="${FY}" r="3"/>
  ${cuckoo(t)}</g>`;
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
      g.innerHTML = clock(t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const door = () => { const b = board.getBoundingClientRect(), sc = Math.min(1.5, b.width / 351); return [b.left + b.width / 2 + DX * sc, b.top + (TOP + DY) * sc]; };
    const ms = (t) => (chimeAt + t) * 1000;
    return { hourAt: ms(HOUR), end: ms(END), landAt: ms(-LEAD + 0.33), cuckAt: ms(CUCK), ooAt: ms(OO), shutAt: ms(SHUT), door, stop };
  }
  window.Cuckoo = { run, stop };
})();
