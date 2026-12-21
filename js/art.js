// Breezy Blimp art: EVERYTHING the game looks like lives here (plus the colours in css/style.css :root).
// Theme: a little smiling blimp follows a dotted flight path through the sky. It sails straight
// through fluffy white clouds and turns at grey rain clouds.
// House style: flat fills, warm-brown #7a4e32 outlines, pastel colours. No gradients, gloss or blur.
(function () {
  "use strict";
  const O = "#7a4e32";

  // a puffy cloud centred on (x, y). s = scale (1 is about 26 x 14 units). sleepy = closed eyes and blushes
  function cloud(x, y, s, fill, sleepy) {
    y += 1.75 * s;   // the shape sits a little high, so nudge it to look centred
    const f = (v) => +v.toFixed(2);
    let g = `<path d="M${f(x - 9 * s)},${f(y + 5 * s)} C${f(x - 13 * s)},${f(y + 5 * s)} ${f(x - 13 * s)},${f(y - 2 * s)} ${f(x - 8 * s)},${f(y - 1.5 * s)} ` +
      `C${f(x - 8 * s)},${f(y - 7 * s)} ${f(x - 1 * s)},${f(y - 8.5 * s)} ${f(x + 1.5 * s)},${f(y - 4.5 * s)} ` +
      `C${f(x + 4 * s)},${f(y - 8.5 * s)} ${f(x + 11 * s)},${f(y - 6 * s)} ${f(x + 9 * s)},${f(y - 0.5 * s)} ` +
      `C${f(x + 13 * s)},${f(y - 0.5 * s)} ${f(x + 13 * s)},${f(y + 5 * s)} ${f(x + 9 * s)},${f(y + 5 * s)} Z" ` +
      `fill="${fill}" stroke="${O}" stroke-width="${f(1.7 * s)}" stroke-linejoin="round"/>`;
    if (sleepy) {
      g += `<path d="M${f(x - 4.4 * s)},${f(y + 0.6 * s)} q${f(1.2 * s)},${f(1.3 * s)} ${f(2.4 * s)},0 M${f(x + 2 * s)},${f(y + 0.6 * s)} q${f(1.2 * s)},${f(1.3 * s)} ${f(2.4 * s)},0" ` +
        `fill="none" stroke="${O}" stroke-width="${f(1 * s)}" stroke-linecap="round"/>` +
        `<ellipse cx="${f(x - 6.2 * s)}" cy="${f(y + 2.8 * s)}" rx="${f(1.5 * s)}" ry="${f(0.9 * s)}" fill="#ffb0c0"/>` +
        `<ellipse cx="${f(x + 6.6 * s)}" cy="${f(y + 2.8 * s)}" rx="${f(1.5 * s)}" ry="${f(0.9 * s)}" fill="#ffb0c0"/>`;
    }
    return g;
  }

  // the blimp, centred on (0, 0) and facing right. s = scale (1 is about 31 units long, fins included)
  function blimp(s, col) {
    const f = (v) => +(v * s).toFixed(2);
    return `<path d="M${f(-12)},${f(-1)} L${f(-17)},${f(-7)} L${f(-14)},0 L${f(-17)},${f(7)} L${f(-12)},${f(1)} Z" fill="#8fd0c8" stroke="${O}" stroke-width="${f(1.4)}" stroke-linejoin="round"/>` +
      `<rect x="${f(-3.5)}" y="${f(5.5)}" width="${f(8)}" height="${f(4)}" rx="${f(1.5)}" fill="#fffaf0" stroke="${O}" stroke-width="${f(1.3)}"/>` +
      `<ellipse cx="0" cy="0" rx="${f(14)}" ry="${f(7.2)}" fill="${col}" stroke="${O}" stroke-width="${f(1.7)}"/>` +
      `<path d="M${f(-4)},${f(-6.6)} Q${f(-6)},0 ${f(-4)},${f(6.6)}" fill="none" stroke="#fffaf0" stroke-width="${f(2)}"/>` +
      `<ellipse cx="${f(6)}" cy="${f(-1)}" rx="${f(0.9)}" ry="${f(1.4)}" fill="${O}"/>` +
      `<ellipse cx="${f(10)}" cy="${f(-1)}" rx="${f(0.9)}" ry="${f(1.4)}" fill="${O}"/>` +
      `<ellipse cx="${f(4.6)}" cy="${f(2)}" rx="${f(1.5)}" ry="${f(0.9)}" fill="#ffb0c0"/>` +
      `<path d="M${f(7)},${f(1.6)} q${f(1)},${f(1.1)} ${f(2)},0" fill="none" stroke="${O}" stroke-width="${f(0.8)}" stroke-linecap="round"/>`;
  }

  const ART = {
    // the game's display name: the one place to change it (page title and title plate read it)
    NAME: "Breezy Blimp",
    TAG: "a cloud loop logic puzzle",
    // words the game uses for its pieces
    words: { light: "white cloud", dark: "rain cloud", lights: "white clouds", darks: "rain clouds",
      bead: "cloud", beads: "clouds", loop: "flight path" },
    winTitle: "Round trip complete!",
    loading: "Puffing up new clouds…",

    colors: {
      outline: O,
      board: "#cfe8f6",          // the sky
      gridLine: "#bddcef",
      dot: "#fffaf0",
      trail: "#e4f2fb",          // a soft pale band under the dotted trail, so the path reads at a glance
      lineCore: "#fffaf0",       // the trail's dots
      lineWin: "#ffd45e",        // the dots turn gold when the round trip is finished
      lightBead: "#fffdf8",      // white cloud
      darkBead: "#9b95b4",       // rain cloud
      blimp: "#ffbe85",
      good: "#bfe8b4",           // a cloud that is happy (its rule is met)
      bad: "#ffb0c0",            // a rule break, when "Show rule breaks" is on
      hint: "#ffd45e",
    },

    // the flight path for an SVG path string d (board units: one cell is 40, so 4 dots a cell)
    trail(d, done, w = 1) {
      const c = ART.colors;
      return `<path d="${d}" fill="none" stroke="${c.trail}" stroke-width="${12 * w}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>` +
        `<path d="${d}" fill="none" stroke="${O}" stroke-width="${7 * w}" stroke-linecap="round" stroke-dasharray="0.01 ${10 * w}"/>` +
        `<path class="core" d="${d}" fill="none" stroke="${done ? c.lineWin : c.lineCore}" stroke-width="${3.9 * w}" stroke-linecap="round" stroke-dasharray="0.01 ${10 * w}"/>`;
    },

    // one cloud at (x, y), r = size (13 in a 40 cell). type 1 white cloud (straight), 2 rain cloud (turn)
    bead(type, x, y, r) {
      const s = r / 11.6;
      return type === 1 ? cloud(x, y, s, ART.colors.lightBead, false) : cloud(x, y, s, ART.colors.darkBead, true);
    },
    // the glow behind a happy or broken cloud
    halo(x, y, r, fill) {
      return `<ellipse cx="${x}" cy="${y}" rx="${(r * 1.5).toFixed(1)}" ry="${(r * 1.08).toFixed(1)}" fill="${fill}"/>`;
    },

    // the blimp that sails the finished loop, centred on (0, 0) facing right
    blimp(s = 1) { return blimp(s, ART.colors.blimp); },

    // a "no line here" mark
    cross(x, y) {
      const k = 4.2;
      return `<path d="M${x - k} ${y - k}L${x + k} ${y + k}M${x + k} ${y - k}L${x - k} ${y + k}" stroke="${O}" stroke-width="2" stroke-linecap="round" opacity=".55"/>`;
    },

    // the title plate's small ornament: a little blimp bobbing on the breeze
    ornament() {
      return `<svg viewBox="0 0 40 40"><g class="orn-swing"><g transform="translate(21 21) rotate(-10)">${blimp(1.05, ART.colors.blimp)}</g></g></svg>`;
    },

    // the win card picture: the blimp on its dotted trail between two clouds
    winArt() {
      const d = "M8 40 C 20 10, 60 10, 72 40";
      return `<svg viewBox="0 0 80 50" aria-hidden="true">${ART.trail(d, true, 0.7)}
        ${cloud(12, 36, 0.75, ART.colors.lightBead, false)}${cloud(68, 36, 0.75, ART.colors.darkBead, true)}
        <g transform="translate(41 17)">${blimp(1.1, ART.colors.blimp)}</g></svg>`;
    },
  };
  window.ART = ART;
})();
