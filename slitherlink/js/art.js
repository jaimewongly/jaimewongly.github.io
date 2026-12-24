// All the look-and-words of the theme, in one place: Choo-Choo Circuit, a wooden toy train track.
// House style: flat fills, the warm brown outline, dot eyes and pink cheeks; no gradients or gloss.
// The game's name lives here once (also update <title> and the og tags in index.html if it changes).
window.THEME = (() => {
  "use strict";
  const O = "#7a4e32";

  // the wooden toy engine (Jaime's pick, round 3): chunky blocks in red, teal and yellow, peg wheels,
  // an open cab with the conductor bear, and puffs of steam trailing back from the chimney.
  // Drawn in its own units: facing right, wheels resting on y = 0, about 46 wide and 37 tall with the steam.
  const ow = 0.7;
  const bear = (pose, attrs = "") => window.MASCOTS ? MASCOTS.build(MASCOTS.A.conductor, pose, { attrs }) : "";
  const bearIn = (pose, x, y, w) => bear(pose).replace(/viewBox="[^"]*"/, 'viewBox="0 14 200 196"')
    .replace("<svg ", `<svg x="${x}" y="${y}" width="${w}" height="${w * 12.25 / 12.5}" `);
  const face = (x, y) =>
    `<ellipse cx="${x}" cy="${y}" rx=".9" ry="1.3" fill="${O}"/><ellipse cx="${x + 4.2}" cy="${y}" rx=".9" ry="1.3" fill="${O}"/>` +
    `<ellipse cx="${x - 1.5}" cy="${y + 2.6}" rx="1.4" ry=".85" fill="#ffb0c0"/><ellipse cx="${x + 5.7}" cy="${y + 2.6}" rx="1.4" ry=".85" fill="#ffb0c0"/>` +
    `<path d="M${x + 1.3},${y + 2.1} q.8,.95 1.7,0" fill="none" stroke="${O}" stroke-width=".63" stroke-linecap="round"/>`;
  const puff = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${O}" stroke-width=".6"/>`;
  const wheel = x => `<circle cx="${x}" cy="-4.4" r="4.4" fill="#4f4466" stroke="${O}" stroke-width="${ow}"/><circle cx="${x}" cy="-4.4" r="1.6" fill="#ffd36b" stroke="${O}" stroke-width=".5"/>`;
  const toy = (pose, steam = true) =>
    (steam ? puff(-0.8, -33.4, 2.2) + puff(5, -33, 3) + puff(10.6, -30.6, 2.2) : "") +
    `<rect x="11" y="-25" width="5" height="8" rx="1" fill="#4f4466" stroke="${O}" stroke-width="${ow}"/>` +
    `<rect x="9.8" y="-27.6" width="7.4" height="3" rx="1.3" fill="#ffd36b" stroke="${O}" stroke-width="${ow}"/>` +
    `<rect x="-19" y="-26" width="2.2" height="17" fill="#3f9e90" stroke="${O}" stroke-width=".5"/>` +
    `<rect x="-4.2" y="-26" width="2.2" height="17" fill="#3f9e90" stroke="${O}" stroke-width=".5"/>` +
    bearIn(pose, -20, -25.4, 15.5) +
    `<rect x="-20" y="-13.2" width="18.6" height="6" rx="1.4" fill="#3f9e90" stroke="${O}" stroke-width="${ow}"/>` +
    `<rect x="-16.6" y="-11.3" width="11.6" height="2.1" rx="1" fill="#ffd36b"/>` +
    `<rect x="-22" y="-29.6" width="22.6" height="4" rx="1.8" fill="#ff7a6b" stroke="${O}" stroke-width="${ow}"/>` +
    `<path d="M-2.4,-18 H12.8 a5.4,5.4 0 0 1 0,10.8 H-2.4 Z" fill="#ff7a6b" stroke="${O}" stroke-width="${ow}"/>` +
    `<rect x="1.6" y="-17.8" width="1.8" height="10.4" fill="#ffd36b"/>` +
    face(8.6, -13.6) +
    `<circle cx="19.6" cy="-12.6" r="2.4" fill="#ffd36b" stroke="${O}" stroke-width="${ow}"/>` +
    `<rect x="-21.5" y="-8.6" width="43" height="4.4" rx="2" fill="#3f9e90" stroke="${O}" stroke-width="${ow}"/>` +
    `<circle cx="-22.6" cy="-6.4" r="1.6" fill="#4f4466" stroke="${O}" stroke-width=".5"/>` +
    wheel(-14) + wheel(-4.5) + wheel(5.5) + wheel(15);
  // on the board: size 1 is about 9.4 board units wide, wheels a touch below the line so they sit on the rails
  const onBoard = (size, pose, steam) => `<g transform="translate(0 1) scale(${0.2 * size})">${toy(pose, steam)}</g>`;

  return {
    name: "Choo-Choo Circuit",
    tag: "a loop logic puzzle",
    words: {
      winTitle: "All aboard!",
      winSubs: ["The loop is closed and the engine is off.", "One neat circuit, all the way round.", "Every number is happy.", "Choo choo, right on time."],
      startTip: "Tap between two pegs to lay a piece of track. Drag along the pegs to lay several.",
    },

    // the engine waiting at the end of the track while you play (no steam: it's resting)
    engine(size = 1) { return onBoard(size, "idle", false); },
    // the win ride: the bear leans out of the cab and waves. No drawn steam: in the game the puffs are
    // animated now (Jaime); the win-card picture, cover and share art keep their drawn steam.
    engineBear(size = 1) { return onBoard(size, "tada", false); },

    // the background, "Country line: meadow": pale sky, two soft clouds, low hills with little round trees.
    // Drawn to the window's size so nothing stretches; flat fills only.
    meadow(w, h) {
      const cloud = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0,0 c0,-3 4,-4 6,-2 c1,-3 6,-3 7,0 c3,0 4,4 0,4 h-11 c-2,0 -2,-2 -2,-2 Z" fill="#fff"/>`;
      const tree = (x, y, s) => `<path d="M${x},${y + 2 * s} V${y - 5 * s}" stroke="#b08a63" stroke-width="${1.3 * s}" stroke-linecap="round"/><circle cx="${x}" cy="${y - 7.5 * s}" r="${3.8 * s}" fill="#a9cf92"/>`;
      // a gentle row of hills: a few soft bumps across the width
      const hills = (y0, amp, bumps, phase) => {
        let d = `M0,${y0}`; const step = w / bumps;
        for (let i = 0; i < bumps; i++) {
          const x = i * step, up = ((i + phase) % 2 ? 0.55 : 1) * amp;
          d += ` C${x + step * .3},${y0 - up} ${x + step * .7},${y0 - up} ${x + step},${y0}`;
        }
        return d + ` V${h} H0 Z`;
      };
      const yFar = Math.round(h * 0.6), yNear = Math.round(h * 0.86);
      const bumpsFar = Math.max(2, Math.round(w / 260)), bumpsNear = Math.max(2, Math.round(w / 340));
      // trees stand along the far hills, a little irregular, the same every time
      let trees = "", seed = 7;
      const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      const ts = Math.min(1.6, Math.max(1, w / 700)) * 2.2;
      for (let x = 10 + rnd() * 20; x < w; x += 46 + rnd() * 70) {
        const step = w / bumpsFar, i = Math.floor(x / step), f = (x - i * step) / step;
        const up = ((i) % 2 ? 0.55 : 1) * 22, y = yFar - up * 0.75 * (1 - Math.pow(2 * f - 1, 2)) + 3;
        trees += tree(x, y, ts * (0.8 + rnd() * 0.35));
      }
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
        <rect width="${w}" height="${h}" fill="#e6f1f5"/>
        ${cloud(w * 0.06, h * 0.12, 3)}${cloud(w * 0.8, h * 0.09, 2.4)}${w > 700 ? cloud(w * 0.16, h * 0.3, 2) + cloud(w * 0.86, h * 0.34, 2.6) : ""}
        <path d="${hills(yFar, 22, bumpsFar, 0)}" fill="#d9e9c9"/>
        ${trees}
        <path d="${hills(yNear, 14, bumpsNear, 1)}" fill="#c9e0b6"/>
      </svg>`;
    },

    // "Rocky Mountain meadow" (trial): snowy peaks, a turquoise lake and evergreens.
    // Phone first: given the board's top (and the top of the open sky above it), the peaks rise into that band.
    scenery(w, h, at = {}) {
      const bt = at.boardTop != null ? at.boardTop : h * 0.5;      // where the board starts
      const st = at.skyTop != null ? at.skyTop : bt - 90;           // the top of the clear band above it
      const band = Math.max(30, bt - st);
      const wide = w > 600;
      let seed = 5;
      const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      const cloud = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0,0 c0,-3 4,-4 6,-2 c1,-3 6,-3 7,0 c3,0 4,4 0,4 h-11 c-2,0 -2,-2 -2,-2 Z" fill="#fff"/>`;
      const pine = (x, y, k, col) =>
        `<rect x="${x - .9 * k}" y="${y - 2.4 * k}" width="${1.8 * k}" height="${2.6 * k}" fill="#b08a63"/>` +
        `<path d="M${x},${y - 15 * k} L${x + 4 * k},${y - 9.5 * k} H${x + 2.4 * k} L${x + 5.6 * k},${y - 5.4 * k} H${x + 3.6 * k} L${x + 7 * k},${y - 2 * k} H${x - 7 * k} L${x - 3.6 * k},${y - 5.4 * k} H${x - 5.6 * k} L${x - 2.4 * k},${y - 9.5 * k} H${x - 4 * k} Z" fill="${col}"/>`;
      // a range of peaks: valley, peak, valley... Each snow cap follows its own mountain's two slopes
      // down to the same depth, with a gently jagged lower edge.
      const range = (base, top, low, n, col, snow) => {
        const pts = [[-w * 0.05, low + (base - low) * 0.4]];
        const step = w * 1.1 / n;
        for (let i = 0; i < n; i++) {
          const x = -w * 0.05 + step * (i + 0.5) + (rnd() - .5) * step * .25;
          pts.push([x, top + rnd() * (low - top) * 0.45]);                       // a peak
          pts.push([x + step * (0.45 + rnd() * .1), low + (base - low) * (0.2 + rnd() * .3)]);   // the valley after it
        }
        let d = `M${pts[0][0]},${base} L${pts[0][0]},${pts[0][1]}`, caps = "";
        pts.slice(1).forEach(p => d += ` L${p[0]},${p[1]}`);
        if (snow) for (let i = 1; i < pts.length - 1; i += 2) {
          const [px, py] = pts[i], L = pts[i - 1], R = pts[i + 1];
          const depth = Math.min(L[1], R[1]) - py, f = 0.3, cy = py + depth * f;
          // where the cap's edge meets each slope, at the same height on both sides
          const lx = px + (L[0] - px) * ((cy - py) / (L[1] - py)), rx = px + (R[0] - px) * ((cy - py) / (R[1] - py));
          // the edge between snow and stone, drawn like a kid would: a few small zigzag teeth pointing down
          const teeth = 3, tw = (rx - lx) / teeth, dz = Math.abs(tw) * 0.55;
          let edge = "";
          for (let j = teeth - 1; j >= 0; j--) edge += ` L${lx + tw * (j + 0.5)},${cy + dz} L${lx + tw * j},${cy}`;
          caps += `<path d="M${px},${py} L${rx},${cy}${edge} Z" fill="#fff" stroke-linejoin="round"/>`;
        }
        return `<path d="${d} L${w * 1.05},${base} Z" fill="${col}"/>${caps}`;
      };
      // phone: the far peaks reach most of the way up the band, the nearer ones stop just above the board
      const farTop = bt - band * 0.88, nearTop = bt - band * 0.42;
      const lake = wide ? h * 0.6 : bt + band * 0.6, meadowY = lake + (wide ? h * 0.04 : 12);
      let s = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><rect width="${w}" height="${h}" fill="#e6f1f5"/>`;
      s += cloud(w * .06, Math.min(h * .12, st + 10), wide ? 3 : 2) + cloud(w * .8, Math.min(h * .09, st), wide ? 2.4 : 1.6);
      if (wide) s += range(lake, h * 0.28, h * 0.5, Math.max(4, Math.round(w / 220)), "#cfdbe6", true) + range(lake, h * 0.4, h * 0.54, Math.max(5, Math.round(w / 170)), "#bccbd9", true);
      else s += range(lake, farTop, bt + 10, 3, "#cfdbe6", true) + range(lake, nearTop, bt + 26, 4, "#bccbd9", true);
      // phone: a row of evergreens peeking up over the board's top edge, at the foot of the mountains
      if (!wide) for (let x = 4 + rnd() * 8; x < w; x += 15 + rnd() * 22) s += pine(x, bt + 8, 1.35 + rnd() * .5, rnd() < .45 ? "#77ad85" : "#86b98f");
      s += `<rect x="0" y="${lake - 2}" width="${w}" height="${meadowY - lake + 6}" fill="#a9ddd5"/>`;
      s += `<path d="M0,${meadowY} C${w * .25},${meadowY - 6} ${w * .5},${meadowY - 4} ${w * .7},${meadowY} S${w},${meadowY - 3} ${w},${meadowY - 3} V${h} H0 Z" fill="#d9e9c9"/>`;
      const ps = Math.max(1.2, Math.min(2.2, w / 300));
      for (let x = 6 + rnd() * 10; x < w; x += 16 * ps + rnd() * 26 * ps) s += pine(x, meadowY + 6 + rnd() * 6, ps * (.85 + rnd() * .4), rnd() < .4 ? "#77ad85" : "#86b98f");
      const yNear = Math.round(h * 0.9);
      s += `<path d="M0,${yNear} C${w * .3},${yNear - 10} ${w * .6},${yNear - 8} ${w},${yNear - 2} V${h} H0 Z" fill="#c9e0b6"/>`;
      for (let x = 10 + rnd() * 20; x < w; x += 40 + rnd() * 60) s += pine(x, yNear + 6 + rnd() * 4, 1.1 + rnd() * .3, "#77ad85");
      return s + `</svg>`;
    },

    // title plate ornament: the engine on a little piece of track
    ornament() {
      // the conductor bear waving from the plate's corner
      return `<span class="bear-wave">${bear("tada", 'aria-hidden="true"').replace(/viewBox="[^"]*"/, 'viewBox="0 10 200 240"')}</span>`;
    },

    // the win ribbon picture
    ribbonArt() {
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M1 43.4H47M1 46.6H47" stroke="${O}" stroke-width="1.8"/><path d="M1 43.4H47M1 46.6H47" stroke="#b9c0cf" stroke-width=".8"/>
        ${[6, 18, 30, 42].map(x => `<rect x="${x - 1.4}" y="41.2" width="2.8" height="7.6" rx=".6" fill="#c99560" stroke="${O}" stroke-width=".7"/>`).join("")}
        <g class="chug"><g transform="translate(24 41.6) scale(.86)">${toy("tada")}</g></g>
      </svg>`;
    },

    favicon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect x='6' y='6' width='28' height='28' rx='9' fill='none' stroke='%237a4e32' stroke-width='7.5'/%3E%3Crect x='6' y='6' width='28' height='28' rx='9' fill='none' stroke='%23e2b47c' stroke-width='4'/%3E%3Ccircle cx='20' cy='20' r='5' fill='%23ff7a6b' stroke='%237a4e32' stroke-width='2.4'/%3E%3C/svg%3E",
  };
})();
