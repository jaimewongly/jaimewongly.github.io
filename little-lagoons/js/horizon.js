// The view behind the game: a far-off island with a palm on the horizon, flat wave
// bands down to a sandy edge, long streak clouds and a few gulls. Flat shapes only,
// pale and low contrast so the board stays the focus. Motion stops for reduced motion.
(() => {
  const r1 = n => +n.toFixed(1);
  // a wavy band from y down to the bottom of a W x H box
  function waveBand(W, H, y, amp, len) {
    let d = `M0 ${H} L0 ${y}`;
    for (let x = 0; x <= W + len; x += len / 2) {
      const k = Math.round(x / (len / 2)) % 2 ? -1 : 1;
      d += ` Q${x + len / 4} ${y + amp * k} ${x + len / 2} ${y}`;
    }
    return d + ` L${W + len} ${H} Z`;
  }
  // a long flat streak cloud: one lens shape with a flat bottom
  const streak = (w, h) => `M0 ${r1(h * 1.1)} C${r1(w * 0.2)} ${r1(h * 0.1)} ${r1(w * 0.75)} 0 ${w} ${r1(h * 1.1)} Z`;
  // A cloud sits at x (vw) when still; when moving it drifts right and loops from there.
  function cloud(y, w, h, t, x) {
    const d = -(((x + 30) / 160) * t).toFixed(1);
    return `<svg class="hz-drift" style="left:${x}vw;top:${y}vh;width:${w}px;height:${r1(h * 1.2)}px;--from:${-30 - x}vw;--to:${130 - x}vw;--t:${t}s;--d:${d}s" viewBox="0 0 ${w} ${r1(h * 1.2)}">` +
      `<path d="${streak(w, h)}" fill="#ffffff" fill-opacity=".75"/></svg>`;
  }
  const gull = (x, y, s, t) =>
    `<svg class="hz-bob" style="left:${x}vw;top:${y}vh;width:${s * 3}px;height:${s * 2}px;--dy:4px;--t:${t}s" viewBox="${-s * 1.5} ${-s} ${s * 3} ${s * 2}">` +
    // the arcade's far-bird mark (two wing arcs and a small body), drawn 10 units to a wing and scaled to s
    `<g transform="translate(0 ${r1(s * 0.1)}) scale(${s / 10})" opacity=".35"><path d="M-10 -2.6Q-5.4 -6.4 -1.2 -1.2Q0 0.4 1.2 -1.2Q5.4 -6.4 10 -2.6" fill="none" stroke="#7a4e32" stroke-width="${r1(22 / s)}" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-0.4" r="1.7" fill="#7a4e32"/></g></svg>`;
  // a sea band starting dy below the horizon
  const band = (dy, fill, amp, len, bob = 0) =>
    `<svg class="${bob ? "hz-bob" : ""}" style="left:-4%;top:calc(var(--hz) + ${dy}vh);width:108%;height:calc(102vh - var(--hz) - ${dy}vh);--dy:3px;--t:${bob}s" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMin slice">` +
    `<path d="${waveBand(1700, 1000, amp + 2, amp, len)}" fill="${fill}"/></svg>`;

  const island =
    `<svg class="hz-island" style="right:7vw;top:calc(var(--hz) - 54px);width:190px;height:58px" viewBox="0 0 190 58">` +
    `<path d="M6 56 C40 38 70 30 104 32 C140 34 166 44 186 56 Z" fill="#c6e6d8"/>` +
    `<path d="M102 34 C100 22 104 12 112 4 L115 5 C109 13 106 22 107 34 Z" fill="#b5dcca"/>` +
    `<path d="M113 5 C104 0 94 2 86 9 C96 6 104 6 113 6 Z M113 5 C122 -1 133 1 140 8 C131 5 122 5 113 6 Z M113 5 C108 8 103 14 101 21 C106 15 110 11 113 6 Z M113 5 C120 9 125 15 127 22 C122 16 117 11 113 6 Z" fill="#b5dcca"/></svg>` +
    `<svg style="left:9vw;top:calc(var(--hz) - 16px);width:90px;height:18px" viewBox="0 0 90 18"><path d="M2 17 C24 6 60 4 88 17 Z" fill="#cfe9df"/></svg>`;

  // a little sailboat bobbing out on the water (glow-up 2026-12-25), soft like the rest of the view
  const boat =
    `<svg class="hz-bob hz-boat" style="left:5vw;top:calc(var(--hz) + 3vh);width:46px;height:40px;--dy:3px;--t:4.6s" viewBox="0 0 46 40">` +
    `<g stroke="#9a7660" stroke-width="2" stroke-linejoin="round" opacity=".8">` +
    `<path d="M22 4 V29" fill="none"/><path d="M24 6 C32 12 36 20 37 27 H24 Z" fill="#fffaf0"/><path d="M20 9 C15 14 12 21 11 27 H20 Z" fill="#ffd9c8"/>` +
    `<path d="M5 29 H41 C39 35 34 37 23 37 C12 37 7 35 5 29 Z" fill="#f4a58a"/></g>` +
    `<path d="M2 38 q5 -3 10 0 t10 0 t10 0 t10 0" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".8"/></svg>`;

  // the shallows (glow-up pass 2, Jaime: the lower sea was "too plain"): soft, irregular blocks of deeper and
  // shallower water, a pale sandbar, sea-grass tufts, ripple marks, two pebbly rocks and a fish's shadow.
  // Curved shapes only (never straight stripes), all low contrast behind the board and Capy's bar.
  const shallows =
    `<svg style="left:-4%;top:56vh;width:108%;height:36vh" viewBox="0 0 1000 360" preserveAspectRatio="none">` +
    `<path d="M70 70 C170 20 370 30 460 85 C530 128 420 175 290 168 C160 160 10 140 70 70 Z" fill="#a9d7e0"/>` +
    `<path d="M610 40 C750 0 960 30 990 95 C1012 150 880 168 760 150 C650 136 530 80 610 40 Z" fill="#a3d3dd"/>` +
    `<path d="M380 150 C450 128 560 132 610 160 C650 184 560 205 480 198 C400 190 330 172 380 150 Z" fill="#b4dde4"/>` +
    `<path d="M-20 245 C110 205 320 210 460 236 C600 262 760 246 880 222 C960 206 1030 222 1030 248 V360 H-20 Z" fill="#bfeae0"/>` +
    `<path d="M120 300 C250 268 470 266 610 292 C660 302 640 318 590 316 C450 302 280 304 160 322 C110 330 88 310 120 300 Z" fill="#f3e3c2"/>` +
    `<path d="M700 280 C780 262 900 270 960 292 C900 306 780 306 700 280 Z" fill="#d3f2ea"/></svg>`;
  const tuft = (x, y, s, o = 1) =>
    `<svg style="left:${x}vw;top:${y}vh;width:${s}px;height:${s}px" viewBox="0 0 30 30"><g fill="none" stroke="#97cdb5" stroke-width="2.6" stroke-linecap="round" opacity="${o}">` +
    `<path d="M15 29 C14 20 10 14 6 10"/><path d="M15 29 C15 19 17 11 20 5"/><path d="M15 29 C17 22 22 18 27 16"/><path d="M15 29 C12 24 7 22 3 22"/></g></svg>`;
  const ripple = (x, y, w) =>
    `<svg style="left:${x}vw;top:${y}vh;width:${w}px;height:${r1(w * 0.3)}px" viewBox="0 0 60 18"><path d="M4 13 Q30 1 56 13 M14 16 Q30 9 46 16" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".6"/></svg>`;
  const rock = (x, y, w) =>
    `<svg style="left:${x}vw;top:${y}vh;width:${w}px;height:${r1(w * 0.55)}px" viewBox="0 0 44 24"><path d="M3 20 C2 12 9 6 18 6 C24 3 34 5 38 11 C43 14 43 20 40 22 C28 24 12 24 3 20 Z" fill="#c4d5d2"/>` +
    `<path d="M9 13 C13 9 19 9 22 10" fill="none" stroke="#e1ece9" stroke-width="2" stroke-linecap="round"/><path d="M0 22 q6 -3 12 0 t12 0 t12 0 t10 0" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity=".7"/></svg>`;
  const fish =
    `<svg class="hz-bob" style="left:26vw;top:73vh;width:44px;height:20px;--dy:2px;--t:6s" viewBox="0 0 44 20"><path d="M4 10 C10 2 24 2 32 10 C24 18 10 18 4 10 Z M31 10 L42 3 C40 8 40 12 42 17 Z" fill="#a9d4dc" opacity=".75"/></svg>`;
  const shallowBits = tuft(4, 79, 30) + tuft(9, 82, 22, 0.8) + tuft(86, 75, 28) + tuft(64, 85, 24, 0.85) +
    ripple(40, 80, 54) + ripple(74, 69, 44) + ripple(14, 66, 40) + rock(78, 82, 44) + rock(2, 71, 30) + fish;

  const view = document.createElement("div");
  view.className = "horizon";
  view.setAttribute("aria-hidden", "true");
  view.innerHTML =
    cloud(6, 260, 18, 200, 8) + cloud(15, 180, 13, 170, 62) + cloud(24, 140, 10, 150, 30) +
    island +
    band(0, "#d4eff2", 5, 260) + band(16, "#cbeaee", 7, 320, 7) + band(36, "#c3e6eb", 8, 380, 9) +
    shallows + shallowBits +
    `<svg style="left:-4%;top:90vh;width:108%;height:12vh" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMin slice"><path d="${waveBand(1700, 1000, 8, 6, 300)}" fill="#fbf0dc"/></svg>` +
    gull(20, 12, 10, 5) + gull(25, 16, 7, 6) + gull(74, 9, 8, 5.5) + boat;
  document.body.prepend(view);
})();
