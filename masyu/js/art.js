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
      lineCore: "#fffaf0",       // the trail's dots
      lineWin: "#ffd45e",        // the dots turn gold when the round trip is finished
      lightBead: "#fffdf8",      // white cloud
      darkBead: "#9b95b4",       // rain cloud
      blimp: "#ff9f87",          // coral
      blimpFin: "#8fd0c8",       // the blimp's fins and portholes
      blimpTrim: "#fff3e4",      // its band, gondola and propeller
      good: "#bfe8b4",           // a cloud that is happy (its rule is met)
      bad: "#ffb0c0",            // a rule break, when "Show rule breaks" is on
      hint: "#ffd45e",
    },

    // the flight path for an SVG path string d (board units: one cell is 40, so 4 dots a cell)
    trail(d, done, w = 1) {
      const c = ART.colors;
      return `<path d="${d}" fill="none" stroke="${O}" stroke-width="${7 * w}" stroke-linecap="round" stroke-dasharray="0.01 ${10 * w}"/>` +
        `<path class="core" d="${d}" fill="none" stroke="${done ? c.lineWin : c.lineCore}" stroke-width="${5.3 * w}" stroke-linecap="round" stroke-dasharray="0.01 ${10 * w}"/>`;
    },

    // one cloud at (x, y), r = size (13 in a 40 cell). type 1 white cloud (straight), 2 rain cloud (turn)
    bead(type, x, y, r) {
      const s = r / 11.6;
      return cloud(x, y, s, type === 1 ? ART.colors.lightBead : ART.colors.darkBead, true);   // every cloud has a sleepy face
    },
    // the glow behind a happy or broken cloud
    halo(x, y, r, fill) {
      return `<circle cx="${x}" cy="${y}" r="${(r * 1.4).toFixed(1)}" fill="${fill}"/>`;   // a round glow that just fits the cell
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

    // the win card picture: the blimp on its dotted trail between two clouds (both with the board clouds' sleepy face)
    winArt() {
      const d = "M8 40 C 20 10, 60 10, 72 40";
      return `<svg viewBox="0 0 80 50" aria-hidden="true">${ART.trail(d, true, 0.7)}
        ${cloud(12, 36, 0.75, ART.colors.lightBead, true)}${cloud(68, 36, 0.75, ART.colors.darkBead, true)}
        <g transform="translate(41 17)">${blimp(1.1, ART.colors.blimp)}</g></svg>`;
    },
  };

  // SNOWBALL, Breezy Blimp's friend (Jaime, 2026-12-24): the white pig exactly as the Dress-Up Closet draws him, on the
  // house body (200-unit cast box): his own round head, ears with the tips tilted forward, a curly tail, a brass bell
  // on a mustard ribbon, and his paper pinwheel in his paw (the stick tucks behind the paw). He stands by the hint
  // line. His happy eyes show while the win card is up (CSS swaps .d-eyes / .d-happy).
  ART.host = function () {
    const FUR = "#fcf5e9", PEACH = "#f5c9b1", BROW = "#e9dcc8", CHEEK = "#ffb0c0";
    const mirror = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(200 - x).toFixed(1)},${y}`);
    const BODY = "M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z";
    const ARML = "M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z";
    const HEAD = "M100,52 C150,52 177,78 177,115 C177,153 147,171 100,171 C53,171 23,153 23,115 C23,78 50,52 100,52 Z";
    const EAR = "M35,90 C17,76 11,56 22,41 C29,32 42,27 54,30 C51,35 51,40 55,44 C66,51 76,61 78,72 Z";
    const TAIL = "M136,225 C149,216 172,215 176,226 C179,236 165,240 162,231.5 C160.5,225.5 167,223 170.5,227";
    const T = ` transform="translate(0,-6)"`;
    const ears = `<path d="${EAR}"${T}/><path d="${mirror(EAR)}"${T}/>`;
    const rest = `<path d="${BODY}"/><path d="${ARML}"/><path d="${mirror(ARML)}"/><path d="${HEAD}"${T}/>`;
    const eye = (x) => `<ellipse cx="${x}" cy="107" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${x}" cy="107" rx="5.33" ry="10.4" fill="${O}"/><circle cx="${x + 1.82}" cy="102.3" r="1.71" fill="#fff"/>`;
    const sails = [["#ebb54a", 0], ["#8fd3bd", 90], ["#7fb6e8", 180], ["#ff7a6b", 270]].map(([c, a]) => `<path d="M0,0 L0,-19 C9,-19 15,-13 12,-5 Z" fill="${c}" transform="rotate(${a})"/>`).join("");
    return `<svg class="host-svg" viewBox="-14 28 204 218" aria-hidden="true">
      <defs><clipPath id="bbh-b"><path d="${BODY}"/></clipPath><clipPath id="bbh-o"><path d="M-60,-60 H260 V320 H-60 Z ${HEAD}" clip-rule="evenodd"${T}/></clipPath>
        <clipPath id="bbh-l"><rect x="-60" y="120" width="320" height="200"/></clipPath></defs>
      <ellipse cx="100" cy="238" rx="52" ry="7" fill="#000" opacity=".08"/>
      <path d="${TAIL}" fill="none" stroke="${O}" stroke-width="10.5" stroke-linecap="round"/><path d="${TAIL}" fill="none" stroke="${PEACH}" stroke-width="4.6" stroke-linecap="round"/>
      <path d="M9,166 L37,208" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M9,166 L37,208" stroke="#c99a66" stroke-width="2.2" stroke-linecap="round"/>
      <g transform="translate(9 166)"><g class="pw" transform="rotate(12)" stroke="${O}" stroke-width="2.6" stroke-linejoin="round">${sails}<circle r="3" fill="#fffaf2" stroke-width="2.2"/></g></g>
      <g stroke="${O}" stroke-width="10" stroke-linejoin="round" fill="${O}">${ears}${rest}</g><g fill="${FUR}">${ears}</g>
      <g fill="${PEACH}"><path d="${EAR}" transform="translate(0,-6) translate(45 64) scale(.56) translate(-45 -64)"/><path d="${mirror(EAR)}" transform="translate(0,-6) translate(155 64) scale(.56) translate(-155 -64)"/></g>
      <g fill="${FUR}">${rest}</g>
      <g clip-path="url(#bbh-b)"><circle cx="100" cy="204" r="24" fill="#fffdf8"/></g>
      <path d="M61,159 Q100,183 139,159 L140,167 Q100,193 60,167 Z" fill="#ebb54a" stroke="${O}" stroke-width="4" stroke-linejoin="round"/>
      <path d="${HEAD}" fill="${FUR}"${T}/>
      <g clip-path="url(#bbh-o)"><g clip-path="url(#bbh-l)"><path d="${HEAD}" fill="none" stroke="${O}" stroke-width="10" stroke-linejoin="round"${T}/></g></g>
      <g${T}><ellipse cx="75" cy="84" rx="6.5" ry="3.6" fill="${BROW}"/><ellipse cx="125" cy="84" rx="6.5" ry="3.6" fill="${BROW}"/>
        <g class="d-eyes">${eye(75)}${eye(125)}</g>
        <path class="d-happy" d="M67,109 Q75,99 83,109 M117,109 Q125,99 133,109" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="53" cy="135" rx="11" ry="6.5" fill="${CHEEK}"/><ellipse cx="147" cy="135" rx="11" ry="6.5" fill="${CHEEK}"/>
        <path d="M100,119 C113,119 121,125 121,133 C121,142 112,147 100,147 C88,147 79,142 79,133 C79,125 87,119 100,119 Z" fill="${PEACH}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="92.5" cy="132" rx="2.9" ry="4.4" fill="${O}"/><ellipse cx="107.5" cy="132" rx="2.9" ry="4.4" fill="${O}"/>
        <path d="M92,153 Q100,159 108,153" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/></g>
      <circle cx="100" cy="184" r="9.5" fill="#d99a2e" stroke="${O}" stroke-width="3.6"/><path d="M91.5,182 H108.5" stroke="${O}" stroke-width="2.2"/>
      <circle cx="100" cy="186.5" r="1.9" fill="${O}"/><path d="M100,187 V192.5" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`;
  };
  window.ART = ART;
})();
