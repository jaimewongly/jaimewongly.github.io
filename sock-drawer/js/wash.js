// Sock Drawer's win surprise: the big wash. Once the win card is up, a front-loader washing machine
// springs up below it with socks tumbling in its window. It hops twice, the door pops open, and suds
// and happy socks fly out over the whole screen. Then it sits there, DONE, with foam on top.
// Flat house style, drawn in code with the game's own socks (js/art.js). It never catches a tap.
//   SD_WASH.start(overlay, card, { calm, sound })   // overlay: the win overlay; card: the win card
//   SD_WASH.stop()
window.SD_WASH = (() => {
  const A = window.ART, O = "#7a4e32", NS = "http://www.w3.org/2000/svg";
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const easeIn = (k) => k * k * k;
  const back = (k, s = 1.70158) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const ring = (t, t0, freq = 5, damp = 6) => t < t0 ? 0 : Math.exp(-damp * (t - t0)) * Math.cos((t - t0) * freq * 2 * Math.PI);
  const squash = (t, t0, amt, freq, damp) => { const r = ring(t, t0, freq, damp) * amt; return [1 + r, 1 - r]; };

  // The show is drawn on a 375-wide stage (a phone screen). The machine's top edge is TOP; the stage is
  // scaled and moved so that edge sits just under the win card and the machine stands on the bottom of
  // the screen. Times are in seconds from the card opening.
  const CX = 187.5, TOP = 552, DOOR_Y = 700, DOOR_R = 84;
  const T_UP = 0.5, T_HOP1 = 1.3, T_HOP2 = 1.75, T_BURST = 2.3, T_END = 6;

  // suds: a plain white bubble with the house outline and one flat pale-blue crescent
  const bub = (x, y, r) => r < 0.6 ? "" : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#f8fcfa" stroke="${O}" stroke-width="2"/>` +
    (r > 5 ? `<path d="M${(x - r * 0.5).toFixed(1)} ${(y - r * 0.1).toFixed(1)} q${(r * 0.08).toFixed(1)} ${(-r * 0.42).toFixed(1)} ${(r * 0.46).toFixed(1)} ${(-r * 0.46).toFixed(1)}" fill="none" stroke="#bfe1f8" stroke-width="2" stroke-linecap="round"/>` : "");

  function machine(t) {
    // rise from below the screen with an overshoot
    const up = seg(t, T_UP, T_UP + 0.5);
    let dy = up <= 0 ? 330 : lerp(330, 0, back(up, 1.4));
    // two hops, then one big kick as the door bursts
    const hop = (t0, h, d) => { const k = seg(t, t0, t0 + d); return k > 0 && k < 1 ? -h * 4 * k * (1 - k) : 0; };
    dy += hop(T_HOP1, 30, 0.3) + hop(T_HOP2, 42, 0.34) + hop(T_BURST, 16, 0.22);
    let sx = 1, sy = 1;
    for (const [t0, a] of [[T_UP + 0.42, 0.05], [T_HOP1 + 0.3, 0.09], [T_HOP2 + 0.34, 0.12], [T_BURST + 0.22, 0.1]]) { const q = squash(t, t0, a, 5, 8); sx *= q[0]; sy *= q[1]; }
    // crouch just before each hop
    for (const t0 of [T_HOP1, T_HOP2, T_BURST]) { const k = seg(t, t0 - 0.16, t0); if (k > 0 && k < 1) { const c = Math.sin(k * Math.PI) * 0.07; sx *= 1 + c; sy *= 1 - c; } }
    // the wash: a steady side-to-side shimmy, growing until the burst, then still
    const shim = t > T_UP + 0.5 && t < T_BURST ? Math.sin((t - T_UP) * 2 * Math.PI * 3) * lerp(1.5, 4.5, seg(t, T_UP + 0.5, T_BURST)) : 0;
    const open = seg(t, T_BURST, T_BURST + 0.18);
    const done = t >= T_BURST;
    // drum: the socks tumble round, faster and faster
    const ang = t < T_BURST ? 60 * Math.pow(Math.max(0, t - T_UP), 2.3) * 6 : 0;
    const drumSocks = done ? "" : [[0, 3], [120, 0], [240, 6]].map(([a, p], i) => {
      const r = (ang + a) * Math.PI / 180, x = CX + 36 * Math.cos(r), y = DOOR_Y + 36 * Math.sin(r);
      return `<g transform="rotate(${(ang * 1.4 + a).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})">${A.sock(x, y, 52, { pair: A.PAIRS[p], mood: "happy", flip: i == 1 })}</g>`;
    }).join("");
    const drumBubs = done ? "" : [0, 1, 2, 3, 4].map((i) => { const r = (-ang * 0.7 + i * 72) * Math.PI / 180; return bub(CX + (30 + i * 9) * Math.cos(r), DOOR_Y + (30 + i * 9) * Math.sin(r), 6 + i % 3 * 2); }).join("");
    const wave = `<path d="M${CX - 80} ${DOOR_Y + 14} q13 -14 26 0 t26 0 t26 0 t26 0 t26 0 t26 0 V${DOOR_Y + 90} H${CX - 80}Z" fill="#6fb9ec" transform="translate(${(Math.sin(t * 9) * 6).toFixed(1)} 0)"/>`;
    let s = `<g transform="translate(${shim.toFixed(1)} ${dy.toFixed(1)}) translate(${CX} 812) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-CX} -812)">`;
    // body, panel, dial, lights, display
    s += `<rect x="24" y="${TOP}" width="327" height="330" rx="26" fill="#fffaf3" stroke="${O}" stroke-width="4"/>
    <path d="M24 ${TOP + 56} V${TOP + 26} a26 26 0 0 1 26 -26 H325 a26 26 0 0 1 26 26 V${TOP + 56}Z" fill="#bfe1f8" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="64" cy="${TOP + 28}" r="14" fill="#ffd86a" stroke="${O}" stroke-width="3"/>
    <path d="M64 ${TOP + 28} L${(64 + 9 * Math.sin(ang / 40)).toFixed(1)} ${(TOP + 28 - 9 * Math.cos(ang / 40)).toFixed(1)}" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="106" cy="${TOP + 28}" r="7.5" fill="${done ? "#fffaf3" : "#ff9e8c"}" stroke="${O}" stroke-width="3"/><circle cx="130" cy="${TOP + 28}" r="7.5" fill="${done ? "#a5d98c" : "#fffaf3"}" stroke="${O}" stroke-width="3"/>
    <rect x="236" y="${TOP + 14}" width="92" height="28" rx="9" fill="#fffaf3" stroke="${O}" stroke-width="3"/>
    <text x="282" y="${TOP + 34.5}" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="17" font-weight="600" fill="${O}">${done ? "DONE" : "WASH"}</text>`;
    // door ring and the drum window
    s += `<circle cx="${CX}" cy="${DOOR_Y}" r="${DOOR_R + 20}" fill="#e7b57e" stroke="${O}" stroke-width="4"/>
    <clipPath id="washDoor"><circle cx="${CX}" cy="${DOOR_Y}" r="${DOOR_R}"/></clipPath>
    <circle cx="${CX}" cy="${DOOR_Y}" r="${DOOR_R}" fill="${done ? "#7fa9c9" : "#9ccdf2"}"/>
    <g clip-path="url(#washDoor)">${done ? "" : wave}${drumSocks}${drumBubs}${done ? `<g transform="rotate(${(-18 + ring(t, T_BURST + 0.3, 1.6, 2.2) * 16).toFixed(1)} ${CX - 22} ${DOOR_Y + 84})">${A.sock(CX - 22, DOOR_Y + 60, 58, { pair: A.PAIRS[6], mood: "happy" })}</g>` : ""}</g>
    <circle cx="${CX}" cy="${DOOR_Y}" r="${DOOR_R}" fill="none" stroke="${O}" stroke-width="4"/>`;
    // the door: closed it is a glass ring on the drum; open it swings out to the right edge
    if (open > 0) {
      const k = back(open, 2), rx = lerp(60, 26, k);
      s += `<g transform="translate(${lerp(CX + 60, 318, k).toFixed(1)} ${DOOR_Y}) rotate(${(6 * k + ring(t, T_BURST + 0.18, 3, 5) * 10).toFixed(1)})"><ellipse cx="0" cy="0" rx="${rx.toFixed(1)}" ry="${DOOR_R + 12}" fill="#f9dfb0" stroke="${O}" stroke-width="4"/><ellipse cx="2" cy="0" rx="${(rx * 0.56).toFixed(1)}" ry="${DOOR_R - 14}" fill="#dff0fb" stroke="${O}" stroke-width="3"/></g>`;
    }
    // foam spilling over the top once it bursts
    const foam = [[34, -2, 15], [62, -9, 18], [96, -5, 15], [128, -11, 18], [162, -6, 15], [194, -10, 17], [228, -5, 14], [258, -11, 17], [292, -6, 15], [322, -9, 17], [346, -1, 13], [80, -26, 11], [180, -27, 12], [276, -26, 10]];
    const bob = Math.min(t, T_END);
    foam.forEach(([x, y, r], i) => { const k = seg(t, T_BURST + 0.02 * i, T_BURST + 0.3 + 0.02 * i); if (k > 0) s += bub(x, TOP + y - 4 + Math.sin(bob * 2 + i) * 1.2, r * back(k, 2.4)); });
    return s + `</g>`;
  }

  // what flies out of the open door: socks and suds. Each one is made once and then only moved.
  function makeFlyers(layer) {
    const P = [];
    for (let i = 0; i < 44; i++) P.push({ i, t0: T_BURST + rnd(i + 101) * 0.8, vx: (rnd(i + 120) - 0.5) * 560, vy: -(380 + rnd(i + 140) * 620), r: 5 + rnd(i + 160) * 12 });
    for (let i = 0; i < 26; i++) P.push({ sock: true, i, t0: T_BURST + 0.02 + rnd(i + 1) * 0.55, vx: (rnd(i + 20) - 0.5) * 520, vy: -(640 + rnd(i + 40) * 420), spin: (rnd(i + 60) - 0.5) * 700, size: 46 + rnd(i + 80) * 16 });
    for (const p of P) {
      p.el = document.createElementNS(NS, "g");
      p.el.innerHTML = p.sock ? A.sock(0, 0, p.size, { pair: A.PAIRS[p.i % 8], mood: "happy", flip: p.i % 2 == 1 }) : bub(0, 0, p.r);
      p.el.style.display = "none";
      layer.appendChild(p.el);
    }
    return P;
  }
  // moves every flyer to where it is at time t; returns true while any is still on its way
  function fly(P, t, floor) {
    let busy = false;
    for (const p of P) {
      if (p.gone) continue;
      const u = t - p.t0;
      if (u <= 0) { busy = true; continue; }
      let x, y, sc, rot = 0;
      if (p.sock) {
        x = CX + p.vx * u; y = DOOR_Y + p.vy * u + 0.5 * 900 * u * u;
        sc = 0.5 + 0.5 * clamp(u / 0.12); rot = p.spin * u;
        if (y > floor && p.vy + 900 * u > 0) { p.gone = true; p.el.remove(); continue; }
      } else {
        // suds shoot out, slow down in the air, then drift up and shrink away
        const d = 1 - Math.exp(-u * 2.6), life = 1.3 + rnd(p.i + 300) * 1.5;
        x = CX + p.vx * d / 2.6 + Math.sin(u * 2.2 + p.i) * 8; y = DOOR_Y + p.vy * d / 2.6 - 16 * u;
        sc = clamp(u / 0.1) * (1 - easeIn(clamp((u - life + 0.5) / 0.5)));
        if (u > life) { p.gone = true; p.el.remove(); continue; }
      }
      busy = true;
      p.el.style.display = "";
      p.el.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${Math.max(sc, 0.01).toFixed(3)})`);
    }
    return busy;
  }

  let svg = null, raf = 0, onResize = null;
  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    if (onResize) { removeEventListener("resize", onResize); onResize = null; }
    if (svg) { svg.remove(); svg = null; }
  }
  function start(overlay, card, o = {}) {
    stop();
    if (!A || !overlay || !card) return;
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "wash"); svg.setAttribute("aria-hidden", "true");
    const stage = document.createElementNS(NS, "g"), mach = document.createElementNS(NS, "g"), air = document.createElementNS(NS, "g");
    stage.append(mach, air); svg.appendChild(stage);
    overlay.appendChild(svg);
    // fit the stage: no wider than the screen (a little bigger on iPads), the machine's top just under the card (or lower, when
    // there is more room than it needs), centred under the card
    let floor = 900;
    const place = () => {
      const W = innerWidth, H = innerHeight, c = card.getBoundingClientRect();
      if (!c.width) return;
      const k = Math.min(W >= 700 && H >= 700 ? 1.3 : 1, W / 375), top = Math.max(c.bottom + 32 * k, H - 260 * k);
      const tx = c.left + c.width / 2 - CX * k, ty = top - TOP * k;
      stage.setAttribute("transform", `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k.toFixed(4)})`);
      floor = (H - ty) / k + 60;
    };
    place();
    onResize = place; addEventListener("resize", onResize);
    if (o.calm) { mach.innerHTML = machine(99); return; }   // reduced motion: the machine is simply there, done
    const P = makeFlyers(air), t0 = performance.now();
    let sounded = false;
    const frame = (now) => {
      if (!svg) return;
      if (overlay.hidden) { stop(); return; }
      const t = (now - t0) / 1000;
      if (!sounded && t >= T_UP - 0.05) { sounded = true; if (o.sound) o.sound(); }
      mach.innerHTML = t > T_UP ? machine(t) : "";
      const busy = fly(P, t, floor);
      if (t < T_END || busy) raf = requestAnimationFrame(frame);
      else { mach.innerHTML = machine(T_END); raf = 0; }
    };
    raf = requestAnimationFrame(frame);
  }
  return { start, stop, T: { up: T_UP, hop1: T_HOP1 + 0.3, hop2: T_HOP2 + 0.34, burst: T_BURST } };
})();
