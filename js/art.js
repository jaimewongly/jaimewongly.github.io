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
        `fill="none" stroke="${O}" stroke-width="${f(0.65 * s)}" stroke-linecap="round"/>` +
        `<ellipse cx="${f(x - 6.2 * s)}" cy="${f(y + 2.8 * s)}" rx="${f(1.5 * s)}" ry="${f(0.9 * s)}" fill="#ffb0c0"/>` +
        `<ellipse cx="${f(x + 6.6 * s)}" cy="${f(y + 2.8 * s)}" rx="${f(1.5 * s)}" ry="${f(0.9 * s)}" fill="#ffb0c0"/>`;
    }
    return g;
  }

  // the blimp, centred on (0, 0) and facing right. s = scale (1 is about 34 units long, propeller included).
  // Real blimp fins (top, bottom and the side fin seen edge-on) and a little propeller at the tail; thin outlines.
  function blimp(s, col) {
    const c = ART.colors, fin = c.blimpFin, trim = c.blimpTrim;
    const finPath = (k) => `<path d="M-7 ${-5.5 * k}L-13.5 ${-10.2 * k}Q-16.6 ${-11.4 * k} -16.6 ${-8.4 * k}L-15.5 ${-2.5 * k}Z" fill="${fin}" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>`;
    return `<g transform="scale(${s})">` + finPath(1) + finPath(-1) +
      `<rect x="-17.4" y="-1.3" width="6" height="2.6" rx="1.3" fill="${fin}" stroke="${O}" stroke-width="1.1"/>` +
      `<path d="M-17.4 0H-19.6" stroke="${O}" stroke-width=".7"/>` +
      `<ellipse cx="-20" cy="-2.6" rx="1" ry="2.6" fill="${trim}" stroke="${O}" stroke-width=".9"/><ellipse cx="-20" cy="2.6" rx="1" ry="2.6" fill="${trim}" stroke="${O}" stroke-width=".9"/><circle cx="-20" cy="0" r=".9" fill="${O}"/>` +
      `<rect x="-5" y="5" width="11" height="5" rx="2.2" fill="${trim}" stroke="${O}" stroke-width="1"/>` +
      [-2.2, 0.5, 3.2].map((x) => `<circle cx="${x}" cy="7.9" r=".95" fill="${fin}"/>`).join("") +
      `<ellipse cx="0" cy="0" rx="14" ry="7" fill="${col}" stroke="${O}" stroke-width="1.15"/>` +
      `<path d="M-4 -6.4Q-6 0 -4 6.4" fill="none" stroke="${trim}" stroke-width="1.8"/>` +
      `<ellipse cx="6.4" cy="-1" rx=".9" ry="1.35" fill="${O}"/><ellipse cx="10.2" cy="-1" rx=".9" ry="1.35" fill="${O}"/>` +
      `<ellipse cx="5" cy="2" rx="1.5" ry=".9" fill="#ffb0c0"/><path d="M7.4 1.6q.9 1 1.8 0" fill="none" stroke="${O}" stroke-width=".6" stroke-linecap="round"/></g>`;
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
      blimpFin: "#8fd0c8",       // the blimp's fins and portholes
      blimpTrim: "#fffaf0",      // its band, gondola and propeller
      good: "#bfe8b4",           // a cloud that is happy (its rule is met)
      bad: "#ffb0c0",            // a rule break, when "Show rule breaks" is on
      hint: "#ffd45e",
    },

    // the flight path for an SVG path string d (board units: one cell is 40, so 4 dots a cell)
    trail(d, done, w = 1) {
      const c = ART.colors;
      return `<path d="${d}" fill="none" stroke="${c.trail}" stroke-width="${12 * w}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>` +
        `<path d="${d}" fill="none" stroke="${O}" stroke-width="${7 * w}" stroke-linecap="round" stroke-dasharray="0.01 ${10 * w}"/>` +
        `<path class="core" d="${d}" fill="none" stroke="${done ? c.lineWin : c.lineCore}" stroke-width="${5.3 * w}" stroke-linecap="round" stroke-dasharray="0.01 ${10 * w}"/>`;
    },

    // one cloud at (x, y), r = size (13 in a 40 cell). type 1 white cloud (straight), 2 rain cloud (turn)
    bead(type, x, y, r) {
      const s = r / 11.6;
      return cloud(x, y, s, type === 1 ? ART.colors.lightBead : ART.colors.darkBead, true);   // every cloud has a sleepy face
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
