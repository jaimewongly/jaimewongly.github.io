/* Snowfall Stars win surprise: "one, two, three, snowman" (Jaime's pick from the win mock-ups, 2026-12-23).
 * Three snowballs roll in from the right, one landing on each beat of the Snowflake Waltz, and stack up with a
 * squash: big, middle, small. Then a scarf wraps on (and his twig arms pop out, the house snowman's from house/js/props.js;
 * Jaime 2026-12-27: he had none), a carrot nose pokes out, and one of the window's stars hops
 * over and lands on top as a hat. He stands in the bottom left corner, clear of the win card, swaying a little.
 * Times are in seconds from Snowman.start(); the game starts the waltz at BEAT[0].
 *   Snowman.start({ left, star: () => ({ x, y, size }), onHat() })   left: the page column's left edge (px)
 *   Snowman.finish()  jump to the finished snowman      Snowman.sink()  he slides away      Snowman.stop()
 */
window.Snowman = (() => {
  "use strict";
  const O = "#7a4e32";
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const easeOut = (k) => 1 - Math.pow(1 - k, 3);
  const back = (k, s = 1.70158) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);
  const ring = (t, t0, freq = 5, damp = 6) => t < t0 ? 0 : Math.exp(-damp * (t - t0)) * Math.cos((t - t0) * freq * 2 * Math.PI);
  const squash = (t, t0, amt = 0.2, freq = 4.5, damp = 7) => { const r = ring(t, t0, freq, damp) * amt; return [1 + r, 1 - r]; };

  // Snowflake Waltz: its three bars start 0.6 s apart; a ball takes 0.85 s to roll in, so the first lands at 0.85 s
  const ROLL = 0.85, BEAT = [ROLL, ROLL + 0.6, ROLL + 1.2];
  const T_SCARF = BEAT[0] + 1.45, T_NOSE = BEAT[0] + 1.7, T_HAT = BEAT[0] + 1.98, T_HATTED = T_HAT + 0.3, T_DONE = T_HAT + 0.9;
  // drawn on a 375 x 812 phone page (the mock-up's own numbers), then scaled and moved to the real corner
  const CX = 66, FLOOR = 806, R = [37, 28, 21];
  const REST = [FLOOR - R[0], FLOOR - 2 * R[0] - R[1] + 11, FLOOR - 2 * R[0] - 2 * R[1] - R[2] + 20];

  // a snowball: white, the house outline, one flat pale-blue shade and two dents that show it rolling
  function snowball(x, y, r, rot, sx = 1, sy = 1) {
    return `<g transform="translate(${x.toFixed(1)} ${(y + r).toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(0 ${-r})"><circle r="${r}" fill="#ffffff" stroke="${O}" stroke-width="2.5"/>
  <g transform="rotate(${rot.toFixed(1)})"><path d="M${(-r * 0.78).toFixed(1)} ${(r * 0.3).toFixed(1)} A${(r * 0.84).toFixed(1)} ${(r * 0.84).toFixed(1)} 0 0 0 ${(r * 0.5).toFixed(1)} ${(r * 0.67).toFixed(1)} A${r} ${r} 0 0 1 ${(-r * 0.78).toFixed(1)} ${(r * 0.3).toFixed(1)}Z" fill="#cbdcf1"/>
  <ellipse cx="${(r * 0.3).toFixed(1)}" cy="${(-r * 0.42).toFixed(1)}" rx="${(r * 0.16).toFixed(1)}" ry="${(r * 0.1).toFixed(1)}" fill="#cbdcf1"/><ellipse cx="${(-r * 0.45).toFixed(1)}" cy="${(-r * 0.2).toFixed(1)}" rx="${(r * 0.1).toFixed(1)}" ry="${(r * 0.07).toFixed(1)}" fill="#cbdcf1"/></g></g>`;
  }
  const face = (x, y, s, nose) => {
    let o = `<ellipse cx="${x - 12.5 * s}" cy="${y + 5.5 * s}" rx="${4 * s}" ry="${2.6 * s}" fill="#ffb7c5"/><ellipse cx="${x + 12.5 * s}" cy="${y + 5.5 * s}" rx="${4 * s}" ry="${2.6 * s}" fill="#ffb7c5"/>` +
      `<ellipse cx="${x - 7.5 * s}" cy="${y - 2 * s}" rx="${2.1 * s}" ry="${3 * s}" fill="${O}"/><ellipse cx="${x + 7.5 * s}" cy="${y - 2 * s}" rx="${2.1 * s}" ry="${3 * s}" fill="${O}"/>` +
      `<path d="M${x - 4.5 * s} ${y + 7.5 * s} q${4.5 * s} ${4.6 * s} ${9 * s} 0" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>`;
    if (nose > 0) o += `<path d="M${x - 1} ${y + 0.5} L${(x + 1 + 15 * nose).toFixed(1)} ${y + 4} L${x - 1} ${y + 6.2}Z" fill="#ff9a4d" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`;
    return o;
  };
  function scarf(x, y, k) {                         // Pudding's own red scarf with white stripes
    const w = 25 * k;
    return `<g transform="translate(${x} ${y})"><path d="M${-w} -5 Q0 4 ${w} -5 L${w} 5 Q0 14 ${-w} 5Z" fill="#e8576b" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>` +
      (k > 0.9 ? `<path d="M6 8 L12 32 L1 33 L-2 10Z" fill="#e8576b" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/><path d="M2.6 18.5 l5.4 -0.6 M4.2 26 l5.4 -0.6 M-14 1 l-0.8 5 M-6.5 3.2 l-0.4 5 M15 0.6 l0.8 5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>` : "") + `</g>`;
  }

  let run = null;
  // where the corner is on this screen: the drawing is scaled to the screen and stands at the page column's left
  function fit(r) {
    const W = window.innerWidth, H = window.innerHeight;
    r.s = clamp(Math.min(W / 375, H / 812), 0.62, 1.15);
    r.cx = Math.max(0, r.o.left || 0) + CX * r.s; r.fy = H - 6 * r.s;
    r.right = (W - r.cx) / r.s + CX;                 // the screen's right edge, in drawing units
    r.box.setAttribute("transform", `translate(${r.cx.toFixed(1)} ${r.fy.toFixed(1)}) scale(${r.s.toFixed(4)}) translate(${-CX} ${-FLOOR})`);
    r.sway.style.transformOrigin = `${r.cx.toFixed(1)}px ${r.fy.toFixed(1)}px`;
  }
  // where ball i is at time t: rolls in from the right along the ground, the 2nd and 3rd hop up onto the stack
  function ballAt(r, i, t) {
    const land = BEAT[i], start = land - ROLL, rad = R[i];
    if (t < start) return null;
    if (t >= land) return { x: CX, y: REST[i], rot: 0, landed: true };
    const k = (t - start) / ROLL, x0 = r.right + rad + 10, x = lerp(x0, CX, k * (2 - k) * 0.55 + k * 0.45);
    let y = FLOOR - rad;
    if (i > 0) { const j = seg(t, land - 0.3, land); if (j > 0) y = lerp(FLOOR - rad, REST[i], j) - Math.sin(j * Math.PI) * (26 + i * 10); }
    return { x, y, rot: -(x0 - x) / rad * 57.3 };
  }
  function render(r, t) {
    let sx = 1, sy = 1, stack = "", loose = "";
    // the whole stack squashes on every landing, and nods when the hat lands
    for (const [t0, a] of [[BEAT[0], 0.16], [BEAT[1], 0.14], [BEAT[2], 0.12], [T_HATTED, 0.07]]) { const q = squash(t, t0, a, 5, 9); sx *= q[0]; sy *= q[1]; }
    for (let i = 0; i < 3; i++) { const b = ballAt(r, i, t); if (!b) continue; if (b.landed) stack += snowball(b.x, b.y, R[i], 0); else loose += snowball(b.x, b.y, R[i], b.rot); }
    if (t >= BEAT[2]) {
      const hy = REST[2], nk = seg(t, T_NOSE, T_NOSE + 0.22), sk = seg(t, T_SCARF, T_SCARF + 0.2);
      stack += face(CX, hy, 1, nk > 0 ? back(nk, 3) : 0);
      if (sk > 0) stack += scarf(CX, hy + R[2] - 1, back(sk, 2));
      // his twig arms (the house snowman's, house/js/props.js) pop out from behind the middle ball with the scarf
      if (sk > 0 && window.HOUSE_PROPS && HOUSE_PROPS.snowmanArms) {
        const k = back(sk, 2).toFixed(3);
        stack = `<g transform="translate(${CX} ${REST[1]}) scale(${k}) translate(${-CX} ${-REST[1]})">${HOUSE_PROPS.snowmanArms(CX, REST[1], R[1], { line: 2.5 })}</g>` + stack;
      }
    }
    // the hat: a star hops off the window and lands on top
    if (t >= T_HAT) {
      if (!r.from) {
        const p = (r.o.star && r.o.star()) || { x: r.cx + 80 * r.s, y: r.fy - 170 * r.s, size: 52 * r.s };
        r.from = { x: (p.x - r.cx) / r.s + CX, y: (p.y - r.fy) / r.s + FLOOR, size: p.size / r.s };
        if (r.o.onHat) r.o.onHat();
      }
      const k = seg(t, T_HAT, T_HATTED), tx = CX + 3, ty = REST[2] - R[2] - 9;
      const x = lerp(r.from.x, tx, k), y = lerp(r.from.y, ty, k) - Math.sin(k * Math.PI) * 46, sc = lerp(r.from.size, 44, k);
      const st = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(lerp(-160, 10, easeOut(k))).toFixed(1)}) scale(${sc.toFixed(1)})">${window.Art.star("joy", { sw: 0.05 })}</g>`;
      if (k < 1) loose += st; else stack += st;
    }
    let s = `<g transform="translate(${CX} ${FLOOR}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-CX} ${-FLOOR})">${stack}</g>` + loose;
    // a puff of snow at each landing
    BEAT.forEach((b, i) => { const u = t - b; if (u < 0 || u > 0.4) return; for (let j = 0; j < 4; j++) { const a = Math.PI * (j < 2 ? 1.06 + j * 0.1 : 1.84 + (j - 2) * 0.1), d = (R[i] + 6) + 60 * (1 - Math.exp(-u * 8)); s += `<circle cx="${(CX + Math.cos(a) * d).toFixed(1)}" cy="${(REST[i] + R[i] - 4 + Math.sin(a) * d * 0.35 + 90 * u * u).toFixed(1)}" r="${(3.6 * (1 - u / 0.4)).toFixed(1)}" fill="#fff" stroke="${O}" stroke-width="1.6"/>`; } });
    r.box.innerHTML = s;
  }
  function frame(now) {
    const r = run;
    if (!r || r.done) return;
    const t = (now - r.t0) / 1000;
    if (t >= T_DONE) { settle(r); return; }
    render(r, t);
    r.raf = requestAnimationFrame(frame);
  }
  // finished: one last drawing, and from here he only sways a little (CSS), so nothing is redrawn any more
  function settle(r) {
    r.done = true; cancelAnimationFrame(r.raf);
    render(r, T_DONE + 5);
    r.sway.classList.add("on");
  }

  function stop() {
    if (!run) return;
    cancelAnimationFrame(run.raf); clearTimeout(run.gone);
    window.removeEventListener("resize", run.refit);
    run.svg.remove(); run = null;
  }
  function start(o = {}) {
    stop();
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "snowman"); svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = `<g class="sm-sway"><g class="sm-box"></g></g>`;
    document.body.appendChild(svg);
    const r = run = { o, svg, sway: svg.firstChild, box: svg.firstChild.firstChild, t0: performance.now(), raf: 0, done: false, from: null, gone: 0 };
    r.refit = () => fit(r);
    fit(r);
    window.addEventListener("resize", r.refit);
    r.raf = requestAnimationFrame(frame);
  }
  function finish() { if (run && !run.done) settle(run); }
  // "Admire it": he slides down out of the way of the buttons under the window
  function sink() {
    const r = run;
    if (!r) return;
    r.svg.classList.add("away");
    r.gone = setTimeout(() => { if (run === r) stop(); }, 600);
  }
  // the top of his head when finished (px from the top of the screen; the star hat may poke a little higher), and
  // his right edge: the game checks the card's buttons against it
  function reach() { return run ? { top: run.fy - (FLOOR - (REST[2] - R[2])) * run.s, right: run.cx + (R[0] + 4) * run.s } : null; }
  // nudge him down so he peeks up from the bottom edge instead (small screens, where he would cover the card's buttons)
  function lower(px) { if (run) run.svg.style.setProperty("--sm-low", Math.max(0, Math.round(px)) + "px"); }

  return { start, finish, sink, stop, reach, lower, BEAT, T_HATTED, T_CARD: BEAT[0] + 2.5 };
})();
