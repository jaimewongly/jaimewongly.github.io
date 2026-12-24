// The seabed behind the Fishies board: wave-edged water bands getting deeper downward
// (the same family as Little Lagoons' sea), sea grass and coral in the bottom corners,
// a sandy floor and three pale fish shadows drifting past. Flat shapes only.
// It only shows in the fish theme (see .sea-scene in the CSS); the cupcake theme is CSS only.
// Everything moves slowly and stops with reduced motion, leaving each piece where it rests.
(function () {
  "use strict";
  let seed = 7;
  const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

  // a wavy band from y down to the bottom of a W x H box
  function waveBand(W, H, y, amp, len) {
    let d = `M0 ${H} L0 ${y}`;
    for (let x = 0; x <= W + len; x += len / 2) {
      const k = Math.round(x / (len / 2)) % 2 ? -1 : 1;
      d += ` Q${x + len / 4} ${y + amp * k} ${x + len / 2} ${y}`;
    }
    return d + ` L${W + len} ${H} Z`;
  }
  const band = (topVh, fill, amp, len, bt) =>
    `<svg class="${bt ? "sea-bob" : ""}" style="left:-4%;top:${topVh}vh;width:108%;height:${102 - topVh}vh;--bt:${bt}s" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMin slice">
      <path d="${waveBand(1700, 1000, amp + 2, amp, len)}" fill="${fill}"/></svg>`;

  // a sea-grass blade: one tapered curve from (0,0) up to height h
  const blade = (h, w, lean) => `M${-w / 2} 0 Q${-w / 2 + lean * 0.4} ${-h * 0.55} ${lean} ${-h} Q${w / 2 + lean * 0.45} ${-h * 0.5} ${w / 2} 0 Z`;
  const grass = (x0, n) => [...Array(n)].map((_, i) => {
    const h = 60 + r() * 80, x = x0 + i * 14 + r() * 6;
    return `<g transform="translate(${x.toFixed(1)} 150)"><path class="sea-sway" style="--t:${(5 + r() * 3).toFixed(1)}s;--d:-${(r() * 5).toFixed(1)}s;--a:${(3 + r() * 3).toFixed(1)}deg" d="${blade(h, 9, (r() - 0.5) * 30)}" fill="#5dbb98" fill-opacity=".28"/></g>`;
  }).join("");
  const coral = (x, s) => `<g transform="translate(${x} 152) scale(${s})" fill="none" stroke="#ff9d8a" stroke-opacity=".32" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
    <path d="M0 0 C0 -30 -4 -50 -20 -70 M0 -30 C10 -46 24 -52 30 -76 M-10 -52 C-24 -60 -34 -70 -38 -88 M18 -50 C28 -56 40 -60 46 -64 M-20 -70 C-18 -84 -10 -94 -6 -104"/></g>`;

  // pale shadows in the shape of the game's own fish (round body, forked tail), facing right
  const FISH = "M22 52 C16 46 10 40 4 38 C7 46 7 58 4 66 C10 64 16 58 22 52 Z M20 52 C28 32 74 31 86 53 C74 73 28 72 20 52 Z";
  const shadows = [{ x: 8, y: 20, w: 70, t: 110, dir: 1 }, { x: 80, y: 40, w: 96, t: 140, dir: -1 }, { x: 14, y: 64, w: 50, t: 90, dir: 1 }].map(({ x, y, w, t, dir }) => {
    // it rests at x (vw) and loops across the screen from there
    const from = dir > 0 ? -(x + 15) : 115 - x, to = dir > 0 ? 115 - x : -(x + 15);
    const d = -((Math.abs(0 - from) / Math.abs(to - from)) * t).toFixed(1);
    const flip = dir < 0 ? ' transform="translate(90 0) scale(-1 1)"' : "";
    return `<svg class="sea-swim" style="left:${x}vw;top:${y}vh;width:${w}px;height:${w * 0.6}px;--from:${from}vw;--to:${to}vw;--t:${t}s;--d:${d}s" viewBox="0 25 90 54">
      <path class="sea-bobf" d="${FISH}" fill="#2b7fa6" fill-opacity=".08"${flip}/></svg>`;
  }).join("");

  const H = 200;
  const layer = document.createElement("div");
  layer.className = "sea-scene";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = band(30, "#d8f2fa", 5, 260) + band(52, "#cdeef8", 7, 320, 8) + band(72, "#c3e9f5", 8, 380, 10) + shadows +
    `<svg style="left:0;bottom:0;width:260px;height:${H}px" viewBox="0 0 260 ${H}">${grass(18, 6)}${coral(150, 0.9)}</svg>
     <svg style="right:0;bottom:0;width:260px;height:${H}px" viewBox="0 0 260 ${H}">${coral(70, 1.1)}${grass(150, 7)}</svg>
     <svg style="left:0;bottom:0;width:100%;height:70px" viewBox="0 130 1600 70" preserveAspectRatio="xMidYMax slice">
       <path d="${waveBand(1600, 200, 150, 8, 360)}" fill="#f4ecd8"/><path d="${waveBand(1600, 200, 176, 5, 240)}" fill="#efe3c9"/></svg>`;
  document.body.prepend(layer);
})();
