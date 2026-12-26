// Breezy Blimp art: EVERYTHING the game looks like lives here (plus the colours in css/style.css :root).
// Theme: a little smiling blimp follows a dotted flight path through the sky. It sails straight
// through fluffy white clouds and turns at grey rain clouds.
// House style: flat fills, warm-brown #7a4e32 outlines, pastel colours. No gradients, gloss or blur.
(function () {
  "use strict";
  const O = "#7a4e32";

  // a puffy cloud centred on (x, y). s = scale (1 is about 26 x 14 units). sleepy = closed eyes and blushes.
  // Glow-up (2026-12-25): five round puffs on a flat base, with a soft shade along the bottom and a light lump on top.
  function cloud(x, y, s, fill, sleepy) {
    y += 1.75 * s;   // the shape sits a little high, so nudge it to look centred
    const f = (v) => +v.toFixed(2);
    const P = (pts) => pts.map(([a, b]) => `${f(x + a * s)},${f(y + b * s)}`);
    const [p0, c1, c2, p1, c3, c4, p2, c5, c6, p3, c7, c8, p4, c9, c10, p5, c11, c12, p6] = P([
      [-9.5, 5.2], [-14, 5.2], [-14.2, -1.6], [-9.6, -1.4],
      [-10.4, -6.4], [-4.6, -8.6], [-1.8, -5.2],
      [0, -9.8], [7.4, -9.4], [7.2, -4.6],
      [10.4, -6.4], [14.2, -2.6], [11.4, 0.4],
      [14.6, 1.2], [13.8, 5.2], [9.8, 5.2],
      [5, 6.1], [-5, 6.1], [-9.5, 5.2]]);
    const body = `M${p0} C${c1} ${c2} ${p1} C${c3} ${c4} ${p2} C${c5} ${c6} ${p3} C${c7} ${c8} ${p4} C${c9} ${c10} ${p5} C${c11} ${c12} ${p6} Z`;
    const shade = fill === ART.colors.lightBead ? "#e6eef7" : "#847ea3";
    const lift = fill === ART.colors.lightBead ? "#ffffff" : "#b3aecb";
    let g = `<path d="${body}" fill="${fill}"/>` +
      `<path d="M${f(x - 11.6 * s)},${f(y + 3.2 * s)} Q${f(x)},${f(y + 6.8 * s)} ${f(x + 12 * s)},${f(y + 3.2 * s)} L${f(x + 10 * s)},${f(y + 5.2 * s)} Q${f(x)},${f(y + 6.4 * s)} ${f(x - 9.5 * s)},${f(y + 5.2 * s)} Z" fill="${shade}"/>` +
      `<path d="M${f(x - 0.2 * s)},${f(y - 6.6 * s)} q${f(2.6 * s)},${f(-1.6 * s)} ${f(4.6 * s)},${f(0.2 * s)}" fill="none" stroke="${lift}" stroke-width="${f(1.5 * s)}" stroke-linecap="round"/>` +
      `<path d="${body}" fill="none" stroke="${O}" stroke-width="${f(1.7 * s)}" stroke-linejoin="round"/>`;
    if (sleepy) {
      g += `<path d="M${f(x - 4.4 * s)},${f(y + 0.6 * s)} q${f(1.2 * s)},${f(1.3 * s)} ${f(2.4 * s)},0 M${f(x + 2 * s)},${f(y + 0.6 * s)} q${f(1.2 * s)},${f(1.3 * s)} ${f(2.4 * s)},0" ` +
        `fill="none" stroke="${O}" stroke-width="${f(0.65 * s)}" stroke-linecap="round"/>` +
        `<ellipse cx="${f(x - 6.2 * s)}" cy="${f(y + 2.8 * s)}" rx="${f(1.5 * s)}" ry="${f(0.9 * s)}" fill="#ffb0c0"/>` +
        `<ellipse cx="${f(x + 6.6 * s)}" cy="${f(y + 2.8 * s)}" rx="${f(1.5 * s)}" ry="${f(0.9 * s)}" fill="#ffb0c0"/>`;
    }
    return g;
  }

  // a distant hot-air balloon (no outline, faded by the caller): envelope, a band, ropes and a basket
  function balloon(x, y, s, a, b) {
    const f = (v) => +v.toFixed(2);
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">` +
      `<path d="M0 -14 C9 -14 12 -6 9 1 C7 5 3 8 2 10 H-2 C-3 8 -7 5 -9 1 C-12 -6 -9 -14 0 -14 Z" fill="${a}"/>` +
      `<path d="M-10.4 -3 Q0 0 10.4 -3 L9.4 1 Q0 3.6 -9.4 1 Z" fill="${b}"/>` +
      `<path d="M-2 10 L-1.6 14 M2 10 L1.6 14" stroke="#b98a64" stroke-width=".8"/><rect x="-2.4" y="14" width="4.8" height="3.4" rx=".8" fill="#c98a52"/></g>`;
  }

  // the board's sky (glow-up 2026-12-25): W = board width in units (40 a cell), S = one cell.
  // A sky going lighter towards the horizon, big soft cloud banks, faint map lines through the cell centres
  // with a compass rose, two far-off hot-air balloons, the hills along the bottom with a windsock, and the
  // blimp itself cruising far behind everything while you play (it hides when the real one sails the win).
  function sky(W, S) {
    const c = ART.colors, n = Math.round(W / S), f = (v) => +v.toFixed(1), k = W / 240;
    let g = `<defs><linearGradient id="bb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d6f2"/><stop offset=".6" stop-color="#cfe8f6"/><stop offset="1" stop-color="#eef6f4"/></linearGradient></defs>` +
      `<rect x="0" y="0" width="${W}" height="${W}" fill="url(#bb-sky)"/>`;
    // soft cloud banks: wide puffy shapes, no outlines, white at low opacity
    const bank = (x, y, w, o) => { const h = w * 0.28; return `<path d="M${f(x)} ${f(y)} q${f(w * .08)} ${f(-h)} ${f(w * .26)} ${f(-h * .55)} q${f(w * .12)} ${f(-h * .9)} ${f(w * .3)} ${f(-h * .35)} q${f(w * .2)} ${f(-h * .5)} ${f(w * .3)} ${f(h * .35)} q${f(w * .12)} ${f(h * .1)} ${f(w * .14)} ${f(h * .55)} Z" fill="#fff" opacity="${o}"/>`; };
    g += bank(-W * .05, W * .2, W * .55, .5) + bank(W * .55, W * .34, W * .5, .42) + bank(W * .1, W * .58, W * .6, .38) + bank(W * .5, W * .8, W * .62, .5);
    // map lines through the cell centres (where the path goes), faint and dashed, like a flight chart
    let d = "";
    for (let i = 0; i < n; i++) { const m = i * S + S / 2; d += `M${m} ${S * .2}V${W - S * .2}M${S * .2} ${m}H${W - S * .2}`; }
    g += `<path d="${d}" stroke="${c.gridLine}" stroke-width="1.1" stroke-dasharray="3 4" stroke-linecap="round" fill="none" opacity=".85"/>`;
    // the compass rose, very faint, in the top right corner
    const cr = S * 0.62, cxr = W - S * .78, cyr = S * .78;
    g += `<g opacity=".32" transform="translate(${f(cxr)} ${f(cyr)})"><circle r="${f(cr)}" fill="none" stroke="#6f9cc0" stroke-width="1.2"/>` +
      `<path d="M0 ${f(-cr * 1.15)} L${f(cr * .2)} 0 L0 ${f(cr * 1.15)} L${f(-cr * .2)} 0 Z M${f(-cr * 1.15)} 0 L0 ${f(cr * .2)} L${f(cr * 1.15)} 0 L0 ${f(-cr * .2)} Z" fill="#6f9cc0"/>` +
      `<path d="M0 ${f(-cr * 1.15)} L${f(cr * .2)} 0 L${f(-cr * .2)} 0 Z" fill="#e07a48"/></g>`;
    // two far-off hot-air balloons
    g += `<g opacity=".5">${balloon(W * .18, W * .36, k * 1.1, "#ffb8a4", "#ffe08a")}${balloon(W * .8, W * .55, k * .8, "#b9e3c6", "#fff3e4")}</g>`;
    // the blimp, far away and slow
    g += `<g id="bb-drift" opacity=".55"><g class="bb-drift"><g transform="translate(${f(W * .3)} ${f(W * .12)})">${blimp(k * 0.9, c.blimp)}</g></g></g>`;
    // the hills along the bottom, with a windsock on the right-hand one
    const hy = W - S * .45;
    g += `<path d="M0 ${f(hy + S * .1)} Q${f(W * .2)} ${f(hy - S * .35)} ${f(W * .45)} ${f(hy + S * .05)} T${f(W)} ${f(hy - S * .15)} V${W} H0 Z" fill="#c7e6b0" opacity=".9"/>` +
      `<path d="M0 ${f(hy + S * .3)} Q${f(W * .3)} ${f(hy + S * .05)} ${f(W * .6)} ${f(hy + S * .3)} T${f(W)} ${f(hy + S * .2)} V${W} H0 Z" fill="#addb95" opacity=".9"/>`;
    const wx = W * .86, wy = hy - S * .1, ws = k;
    g += `<g transform="translate(${f(wx)} ${f(wy)}) scale(${f(ws)})" opacity=".9"><path d="M0 0 V-22" stroke="#9a7458" stroke-width="1.6" stroke-linecap="round"/>` +
      `<g class="bb-sock"><path d="M0 -22 L14 -20 L13 -15 L0 -16 Z" fill="#ff9f87"/><path d="M5 -21.3 L9 -20.8 L8.6 -15.5 L5 -15.7 Z" fill="#fff3e4"/></g></g>`;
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
      const s = (r / 11.6) * 1.22;   // glow-up: about a fifth bigger, filling the cell (bigger would spill over the trail)
      return cloud(x, y, s, type === 1 ? ART.colors.lightBead : ART.colors.darkBead, true);   // every cloud has a sleepy face
    },
    // the glow behind a happy or broken cloud
    halo(x, y, r, fill) {
      return `<circle cx="${x}" cy="${y}" r="${(r * 1.4).toFixed(1)}" fill="${fill}"/>`;   // a round glow that just fits the cell
    },

    // the board's sky scene, under everything
    sky(W, S) { return sky(W, S); },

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
      <path d="${TAIL}" fill="none" stroke="${O}" stroke-width="14.5" stroke-linecap="round"/><path d="${TAIL}" fill="none" stroke="${PEACH}" stroke-width="5" stroke-linecap="round"/>
      <path d="M9,166 L37,208" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M9,166 L37,208" stroke="#c99a66" stroke-width="2.6" stroke-linecap="round"/>
      <g transform="translate(9 166)"><g class="pw" transform="rotate(12)" stroke="${O}" stroke-width="4.6" stroke-linejoin="round">${sails}<circle r="3.4" fill="#fffaf2" stroke-width="3.6"/></g></g>
      <g stroke="${O}" stroke-width="14" stroke-linejoin="round" fill="${O}">${ears}${rest}</g><g fill="${FUR}">${ears}</g>
      <g fill="${PEACH}"><path d="${EAR}" transform="translate(0,-6) translate(45 64) scale(.56) translate(-45 -64)"/><path d="${mirror(EAR)}" transform="translate(0,-6) translate(155 64) scale(.56) translate(-155 -64)"/></g>
      <g fill="${FUR}">${rest}</g>
      <g clip-path="url(#bbh-b)"><circle cx="100" cy="204" r="24" fill="#fffdf8"/></g>
      <path d="M61,159 Q100,183 139,159 L140,167 Q100,193 60,167 Z" fill="#ebb54a" stroke="${O}" stroke-width="6" stroke-linejoin="round"/>
      <path d="${HEAD}" fill="${FUR}"${T}/>
      <g clip-path="url(#bbh-o)"><g clip-path="url(#bbh-l)"><path d="${HEAD}" fill="none" stroke="${O}" stroke-width="14" stroke-linejoin="round"${T}/></g></g>
      <g${T}><ellipse cx="75" cy="84" rx="6.5" ry="3.6" fill="${BROW}"/><ellipse cx="125" cy="84" rx="6.5" ry="3.6" fill="${BROW}"/>
        <g class="d-eyes">${eye(75)}${eye(125)}</g>
        <path class="d-happy" d="M67,109 Q75,99 83,109 M117,109 Q125,99 133,109" fill="none" stroke="${O}" stroke-width="6.5" stroke-linecap="round"/>
        <ellipse cx="53" cy="135" rx="11" ry="6.5" fill="${CHEEK}"/><ellipse cx="147" cy="135" rx="11" ry="6.5" fill="${CHEEK}"/>
        <path d="M100,119 C113,119 121,125 121,133 C121,142 112,147 100,147 C88,147 79,142 79,133 C79,125 87,119 100,119 Z" fill="${PEACH}" stroke="${O}" stroke-width="5.5" stroke-linejoin="round"/>
        <ellipse cx="92.5" cy="132" rx="2.9" ry="4.4" fill="${O}"/><ellipse cx="107.5" cy="132" rx="2.9" ry="4.4" fill="${O}"/>
        <path d="M92,153 Q100,159 108,153" fill="none" stroke="${O}" stroke-width="5.5" stroke-linecap="round"/></g>
      <circle cx="100" cy="184" r="9.5" fill="#d99a2e" stroke="${O}" stroke-width="5.6"/><path d="M91.5,182 H108.5" stroke="${O}" stroke-width="3"/>
      <circle cx="100" cy="186.5" r="1.9" fill="${O}"/><path d="M100,187 V192.5" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  };
  window.ART = ART;
})();
