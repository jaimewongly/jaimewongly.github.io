/* Let's Go Fishing! - the lake behind everything, as one flat SVG picture.
 * Side view: sky with streak clouds, two soft far hills with little pines, then the lake in
 * wave-edged bands getting deeper downward, reeds on the left and lily pads on the right.
 * Flat fills only, no outlines on the background (so the characters stay the stars).
 * LGF_SCENE.build(w, h, surfaceY) returns an image URL; LGF_SCENE.wave(...) is the band edge.
 */
(function () {
  "use strict";
  const f = (n) => (+n).toFixed(1);
  // a gently wavy horizontal edge from x0 to x1 at y, then closed down to the bottom
  function wave(x0, x1, y, amp, len, bottom) {
    let d = `M${f(x0)} ${f(y)}`;
    for (let x = x0; x < x1; x += len) d += ` q${f(len / 4)} ${f(-amp)} ${f(len / 2)} 0 q${f(len / 4)} ${f(amp)} ${f(len / 2)} 0`;
    return d + ` L${f(x1 + len)} ${f(bottom)} L${f(x0)} ${f(bottom)} Z`;
  }
  // a streak cloud: one smooth path, flat bottom, two soft humps
  const cloud = (x, y, w) => { const h = w * 0.13;
    return `M${f(x)} ${f(y)} C${f(x + w * 0.06)} ${f(y - h * 0.9)} ${f(x + w * 0.22)} ${f(y - h * 1.1)} ${f(x + w * 0.36)} ${f(y - h)} C${f(x + w * 0.46)} ${f(y - h * 2.1)} ${f(x + w * 0.72)} ${f(y - h * 2)} ${f(x + w * 0.78)} ${f(y - h * 0.9)} C${f(x + w * 0.9)} ${f(y - h)} ${f(x + w)} ${f(y - h * 0.5)} ${f(x + w)} ${f(y)} Z`; };
  const pine = (x, y, s, col) => `<path d="M${f(x)} ${f(y - s * 1.6)} C${f(x + s * 0.3)} ${f(y - s)} ${f(x + s * 0.7)} ${f(y - s * 0.4)} ${f(x + s * 0.6)} ${f(y)} L${f(x - s * 0.6)} ${f(y)} C${f(x - s * 0.7)} ${f(y - s * 0.4)} ${f(x - s * 0.3)} ${f(y - s)} ${f(x)} ${f(y - s * 1.6)} Z" fill="${col}"/>`;
  const pad = (x, y, r, col) => `<path d="M${f(x)} ${f(y)} L${f(x + r * 0.95)} ${f(y - r * 0.18)} C${f(x + r)} ${f(y + r * 0.35)} ${f(x + r * 0.5)} ${f(y + r * 0.42)} ${f(x)} ${f(y + r * 0.42)} C${f(x - r * 0.6)} ${f(y + r * 0.42)} ${f(x - r)} ${f(y + r * 0.2)} ${f(x - r)} ${f(y)} C${f(x - r)} ${f(y - r * 0.25)} ${f(x - r * 0.6)} ${f(y - r * 0.42)} ${f(x)} ${f(y - r * 0.42)} C${f(x + r * 0.4)} ${f(y - r * 0.42)} ${f(x + r * 0.7)} ${f(y - r * 0.35)} ${f(x + r * 0.9)} ${f(y - r * 0.28)} Z" fill="${col}"/>`;
  const flower = (x, y, r) => { let d = ""; for (let i = 0; i < 5; i++) { const a = Math.PI + (i / 4) * Math.PI;
      d += `<path d="M${f(x)} ${f(y)} Q${f(x + Math.cos(a - 0.3) * r)} ${f(y + Math.sin(a - 0.3) * r)} ${f(x + Math.cos(a) * r * 1.1)} ${f(y + Math.sin(a) * r * 1.1)} Q${f(x + Math.cos(a + 0.3) * r)} ${f(y + Math.sin(a + 0.3) * r)} ${f(x)} ${f(y)} Z" fill="#ffc8d6"/>`; }
    return d + `<path d="M${f(x - r * 0.3)} ${f(y)} Q${f(x)} ${f(y - r * 0.5)} ${f(x + r * 0.3)} ${f(y)} Z" fill="#ffe39a"/>`; };
  const reed = (x, y, h, col) => `<path d="M${f(x - 1.4)} ${f(y)} C${f(x - 1.6)} ${f(y - h * 0.6)} ${f(x + 2)} ${f(y - h * 0.9)} ${f(x + 3)} ${f(y - h)} C${f(x + 1.4)} ${f(y - h * 0.7)} ${f(x + 1.6)} ${f(y - h * 0.4)} ${f(x + 1.6)} ${f(y)} Z" fill="${col}"/>`;
  const cattail = (x, y, h, c = ["#9fcf8f", "#c79a74"]) => reed(x, y, h, c[0]) + `<path d="M${f(x - 2.4)} ${f(y - h * 0.62)} C${f(x - 2.4)} ${f(y - h * 0.86)} ${f(x + 3.4)} ${f(y - h * 0.86)} ${f(x + 3.4)} ${f(y - h * 0.62)} L${f(x + 3.2)} ${f(y - h * 0.48)} C${f(x + 3)} ${f(y - h * 0.44)} ${f(x - 2.2)} ${f(y - h * 0.44)} ${f(x - 2.4)} ${f(y - h * 0.48)} Z" fill="${c[1]}"/>`;

  // the lake's clock: each palette is flat colours only (no gradients)
  const PAL = {
    dawn: { sky: ["#ffe1d2", "#fff1e0"], cloud: "#fff7f0", hill: ["#d9e6c4", "#c4d9b2"], pine: "#a9c99a", water: ["#bfe2ea", "#a9d5e1", "#95c7d8", "#84b8ce", "#75a9c3"], glint: "#fff4ec", sand: "#efdcbc", sun: "#ffc29a" },
    day: { sky: ["#dff4fb", "#eefaf8"], cloud: "#ffffff", hill: ["#cfe8c6", "#b7dcb0"], pine: "#9fcd9a", water: ["#a9e0ec", "#93d3e4", "#7fc5da", "#6db6cf", "#5fa7c4"], glint: "#e9f8fc", sand: "#f1dfb8" },
    dusk: { sky: ["#ffcfae", "#ffe6c6"], cloud: "#fff1e4", hill: ["#e6c9cf", "#d4b2c3"], pine: "#c09fb8", water: ["#c4d0ec", "#adbde6", "#98abdc", "#8698d0", "#7888c4"], glint: "#ffeede", sand: "#dccabf", sun: "#ff9f7a" },
    night: { sky: ["#34406e", "#3f4c7c"], cloud: "#56659a", hill: ["#425d70", "#395263"], pine: "#30495a", water: ["#4d6c98", "#44628f", "#3c5884", "#344e79", "#2d466e"], glint: "#8ea6d4", sand: "#67657e", moon: "#fff1c2", stars: true, plant: ["#6f9c7c", "#5f8c6e", "#a7928c"] },
  };
  PAL.sunset = PAL.dusk;
  const star = (x, y, r) => `<path d="M${f(x)} ${f(y - r)} Q${f(x + r * 0.2)} ${f(y - r * 0.2)} ${f(x + r)} ${f(y)} Q${f(x + r * 0.2)} ${f(y + r * 0.2)} ${f(x)} ${f(y + r)} Q${f(x - r * 0.2)} ${f(y + r * 0.2)} ${f(x - r)} ${f(y)} Q${f(x - r * 0.2)} ${f(y - r * 0.2)} ${f(x)} ${f(y - r)} Z" fill="#fff6d8"/>`;

  function build(w, h, sy, time = "day") {
    const p = PAL[time] || PAL.day;
    let s = `<rect width="${w}" height="${h}" fill="${p.sky[0]}"/><rect y="${f(sy * 0.55)}" width="${w}" height="${f(sy)}" fill="${p.sky[1]}"/>`;
    // night: stars and a moon; dawn and dusk: a big low sun behind the hills
    if (p.stars) { let k = 7; for (let i = 0; i < 22; i++) { k = (k * 9301 + 49297) % 233280; const x = (k / 233280) * w; k = (k * 9301 + 49297) % 233280; s += star(x, (k / 233280) * sy * 0.62 + 6, 1.6 + (i % 3)); } }
    if (p.moon) s += `<circle cx="${f(w * 0.74)}" cy="${f(sy * 0.26)}" r="${f(Math.min(46, w * 0.09) * 1.5)}" fill="${p.moon}" opacity=".1"/><circle cx="${f(w * 0.74)}" cy="${f(sy * 0.26)}" r="${f(Math.min(46, w * 0.09))}" fill="${p.moon}"/>` +
      `<circle cx="${f(w * 0.74 - 12)}" cy="${f(sy * 0.26 - 6)}" r="6" fill="#f3e2ad"/><circle cx="${f(w * 0.74 + 10)}" cy="${f(sy * 0.26 + 9)}" r="4" fill="#f3e2ad"/>`;
    if (p.sun) s += `<circle cx="${f(w * 0.66)}" cy="${f(sy - 34)}" r="${f(Math.min(70, w * 0.13))}" fill="${p.sun}"/>`;
    s += `<path d="${cloud(w * 0.08, sy * 0.3, Math.min(150, w * 0.3))}" fill="${p.cloud}" opacity=".9"/><path d="${cloud(w * 0.62, sy * 0.2, Math.min(120, w * 0.24))}" fill="${p.cloud}" opacity=".85"/><path d="${cloud(w * 0.86, sy * 0.46, Math.min(80, w * 0.16))}" fill="${p.cloud}" opacity=".8"/>`;
    // far hills sitting on the waterline
    s += `<path d="M0 ${f(sy)} L0 ${f(sy - 34)} C${f(w * 0.16)} ${f(sy - 70)} ${f(w * 0.34)} ${f(sy - 58)} ${f(w * 0.5)} ${f(sy - 26)} C${f(w * 0.6)} ${f(sy - 10)} ${f(w * 0.62)} ${f(sy)} ${f(w * 0.62)} ${f(sy)} Z" fill="${p.hill[0]}"/>`;
    s += `<path d="M${f(w * 0.36)} ${f(sy)} C${f(w * 0.5)} ${f(sy - 52)} ${f(w * 0.72)} ${f(sy - 66)} ${f(w * 0.88)} ${f(sy - 42)} C${f(w * 0.94)} ${f(sy - 34)} ${f(w)} ${f(sy - 34)} ${f(w)} ${f(sy - 30)} L${f(w)} ${f(sy)} Z" fill="${p.hill[1]}"/>`;
    for (const [t, k] of [[0.12, 1], [0.17, 0.8], [0.7, 1.1], [0.76, 0.8], [0.82, 0.95]]) s += pine(w * t, sy - (t < 0.5 ? 42 : 48) + 8, 10 * k, p.pine);
    // the lake: wave-edged bands, lighter on top
    const bands = p.water, deep = h - sy;
    bands.forEach((c, j) => { const y = sy + (j === 0 ? 0 : deep * (0.06 + j * 0.2)); s += `<path d="${wave(-20, w + 20, y, j ? 3 : 2.4, j ? 60 : 36, h)}" fill="${c}"/>`; });
    // a few light glints on the surface
    for (const t of [0.2, 0.45, 0.78]) s += `<path d="M${f(w * t)} ${f(sy + 10)} q8 -3 16 0 q-8 1.4 -16 0 Z" fill="${p.glint}" opacity=".9"/>`;
    // reeds on the left edge, lily pads on the right
    const pl = p.plant || ["#a6d68f", "#93cb7e", "#c79a74"];
    for (const [x, hh] of [[6, 46], [14, 62], [22, 40]]) s += cattail(x, sy + 6, hh, p.plant ? [pl[1], pl[2]] : undefined);
    s += reed(30, sy + 6, 30, p.plant ? pl[1] : "#8fc47f") + reed(2, sy + 6, 34, p.plant ? pl[1] : "#8fc47f");
    s += pad(w - 40, sy + 3, 22, pl[0]) + pad(w - 82, sy + 6, 14, pl[1]) + flower(w - 44, sy - 1, 7);
    // a sandy lakebed with two weeds
    if (p.moon) s += `<path d="M${f(w * 0.74 - 40)} ${f(sy + 14)} q40 -4 80 0 q-40 3 -80 0 Z M${f(w * 0.74 - 24)} ${f(sy + 26)} q24 -3 48 0 q-24 2 -48 0 Z" fill="${p.moon}" opacity=".55"/>`;
    s += `<path d="${wave(-20, w + 20, h - 26, 4, 90, h)}" fill="${p.sand}"/>`;
    s += reed(w * 0.16, h - 22, 50, "#7fb98c") + reed(w * 0.19, h - 22, 34, "#7fb98c") + reed(w * 0.84, h - 22, 42, "#7fb98c");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${s}</svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  window.LGF_SCENE = { build, wave, PAL };
})();
