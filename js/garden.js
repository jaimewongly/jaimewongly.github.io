// The view behind the game: long streak clouds, two soft rolling hills, a sandy
// path across the middle field with little tufts of grass, and a white picket
// fence in its own strip under the buttons, so the board never covers it.
// Flat shapes only. Clouds drift and tufts sway; both stop with reduced motion.
(function () {
  "use strict";
  const FH = 46; // fence strip height (smaller on short screens, see the CSS)

  function streak(x, y, w, h) {
    return `M${x} ${y} C${x + w * 0.2} ${y - h} ${x + w * 0.75} ${y - h * 1.1} ${x + w} ${y} Z`;
  }

  // [top in vh, width, height, seconds per crossing, resting left in vw]
  const clouds = [[5, 240, 20, 210, 4], [12, 170, 14, 180, 70], [22, 130, 10, 160, 38]].map(([y, w, h, t, x]) => {
    const d = -(((x + 30) / 160) * t).toFixed(1);
    return `<svg class="gd-drift" style="left:${x}vw;top:${y}vh;width:${w}px;height:${h * 1.2}px;--from:${-(x + 30)}vw;--to:${130 - x}vw;--t:${t}s;--d:${d}s" viewBox="0 0 ${w} ${h * 1.2}">
      <path d="${streak(0, h * 1.1, w, h)}" fill="#ffffff" fill-opacity=".9"/></svg>`;
  }).join("");

  const hills = `<svg style="left:0;bottom:0;width:100%;height:62vh" viewBox="0 0 1600 620" preserveAspectRatio="xMidYMax slice">
    <path d="M0 620 L0 170 C180 110 360 100 560 150 C760 200 900 120 1100 110 C1300 100 1460 150 1600 170 L1600 620 Z" fill="#e3f2d6"/>
    <path d="M0 620 L0 300 C220 262 420 272 640 306 C860 340 1060 270 1280 270 C1420 270 1520 288 1600 298 L1600 620 Z" fill="#d9edc9"/>
    <path d="M0 412 C260 380 520 392 800 404 C1080 416 1340 380 1600 388 L1600 448 C1340 440 1080 470 800 462 C520 452 260 440 0 470 Z" fill="#f3e6cf"/>
    <path d="M0 470 C260 440 520 452 800 462 C1080 470 1340 440 1600 448 L1600 620 L0 620 Z" fill="#d3e9c1"/>
  </svg>`;

  const tuft = (x, b, w = 20) => `<svg class="gd-sway" style="left:${x}vw;bottom:${b};width:${w}px;height:${w * 0.8}px" viewBox="-11 -16 22 16">
    <path d="M-6 0 C-7 -5 -9 -9 -11 -11 C-6 -8 -4 -4 -3 0 Z M-2 0 C-2 -6 -1 -11 1 -15 C2 -10 2 -5 2 0 Z M3 0 C4 -5 7 -9 10 -11 C8 -7 6 -3 6 0 Z" fill="#8fcf7a" fill-opacity=".6"/></svg>`;
  // along the path (about a quarter of the way up), plus two on the lower field
  const tufts = [[4, "25vh"], [13, "25.6vh"], [23, "26vh"], [79, "25.6vh"], [88, "25vh"], [95, "24.8vh"],
    [8, `calc(12vh + ${FH}px)`, 16], [91, `calc(13vh + ${FH}px)`, 16]].map(([x, b, w]) => tuft(x, b, w)).join("");

  const pickets = [...Array(80)].map((_, i) =>
    `<path d="M${i * 22 + 4} ${FH} L${i * 22 + 4} 12 L${i * 22 + 11} 4 L${i * 22 + 18} 12 L${i * 22 + 18} ${FH} Z"/>`).join("");
  const fence = `<svg class="gd-fence" style="left:0;bottom:0;width:100%" viewBox="0 0 1600 ${FH}" preserveAspectRatio="xMinYMax slice">
    <rect x="0" y="${FH - 10}" width="1800" height="12" fill="#cfe6bb"/>
    <g fill="#fffaf0" stroke="#e4d6bf" stroke-width="1.5" stroke-linejoin="round"><rect x="0" y="17" width="1800" height="6"/><rect x="0" y="31" width="1800" height="6"/>${pickets}</g>
  </svg>`;

  const layer = document.createElement("div");
  layer.className = "garden";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = clouds + hills + tufts + fence;
  document.body.prepend(layer);
})();
