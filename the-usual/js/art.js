// The tea shop's drawings, all in code: tins, cups, the kettle, the scoop, steam and the small icons.
// Flat fills, the one brown outline, round joins. No ids anywhere, so any number of copies can share a page.
// The star, heart and flower are the shared house-icon shapes; the leaf is Tile Garden's.
window.ART = (() => {
  "use strict";
  const O = "#7a4e32";
  const LID = { blue: "#8fb8ea", coral: "#f39a8b", butter: "#f7d774", green: "#a9d18c", pink: "#f7b2cc", cocoa: "#c99a6e" };
  const BODY = "#fff9ec", LABEL = "#fffdf8";
  const star5 = (cx, cy, r, ri = r * 0.48) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? ri : r; d += (i ? "L" : "M") + (cx + q * Math.cos(a)).toFixed(2) + " " + (cy + q * Math.sin(a)).toFixed(2); } return d + "Z"; };
  // the leaf both tea games share (the Tile Garden style leaf, as the sister game draws it)
  const leaf = (x, y, rot, sc) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})"><path d="M-6,4.5 C-7,-4 0,-7.5 6.5,-6.5 C7.5,1 3,6.5 -6,4.5 Z" fill="#7cc46a" stroke="${O}" stroke-width="${(1.5 / sc).toFixed(2)}"/><path d="M-4,3 L4,-4" stroke="${O}" stroke-width="${(1.1 / sc).toFixed(2)}" stroke-linecap="round" opacity=".55"/></g>`;
  // the label pictures, drawn about a centre of 0,0 and no wider than 20
  const MOTIF = {
    leaf: () => leaf(0, 0.4, 0, 1.55),
    twin: () => leaf(-4.4, 2.6, -38, 1.02) + leaf(4.6, -1.6, 14, 1.02),
    flower: () => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-5.2" rx="3.1" ry="4.1" fill="#fffaf3" stroke="${O}" stroke-width="1.3" transform="rotate(${a})"/>`).join("") + `<circle r="2.9" fill="#ffd45e" stroke="${O}" stroke-width="1.3"/>`,   // the house flower
    dot: () => `<circle r="6.6" fill="#f39a8b" stroke="${O}" stroke-width="1.6"/>`,
    star: () => `<path d="${star5(0, 0.6, 9.6)}" fill="#ffd45e" stroke="${O}" stroke-width="1.5"/>`,
    heart: () => `<path transform="translate(-10.8 -11.2) scale(.9)" d="M12 20.2C6 16.4 3.4 13.4 3.4 10a4.3 4.3 0 0 1 8.6-1.4A4.3 4.3 0 0 1 20.6 10c0 3.4-2.6 6.4-8.6 10.2Z" fill="#ff9fb2" stroke="${O}" stroke-width="1.7"/>`,
  };
  const scallop = (() => { const R = 14.6, r = 6.1, p = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.push([(R * Math.cos(a)).toFixed(2), (R * Math.sin(a)).toFixed(2)]); } return "M" + p[0].join(" ") + p.slice(1).concat([p[0]]).map((q) => `A${r} ${r} 0 0 1 ${q.join(" ")}`).join("") + "Z"; })();
  const LABELS = {
    round: `<circle r="16.5" fill="${LABEL}" stroke="${O}" stroke-width="1.8"/>`,
    square: `<rect x="-15.5" y="-15.5" width="31" height="31" rx="2.5" fill="${LABEL}" stroke="${O}" stroke-width="1.8"/>`,   // crisp corners, so it never reads as round
    scallop: `<path d="${scallop}" fill="${LABEL}" stroke="${O}" stroke-width="1.8"/>`,
  };
  // one tin, standing on 0,0 (x from -30.5 to 30.5, the lid's top at -71). Each part has a class, for the hint wiggle
  // and the lid pop: t-lid, t-band, t-label, t-motif, t-bow.
  function tinParts(t) {
    const lid = LID[t.lid] || LID.blue, band = LID[t.band] || lid;
    return `<g stroke-linejoin="round" stroke-linecap="round">` +
      `<rect x="-28" y="-58" width="56" height="58" rx="8" fill="${BODY}"/>` +
      `<g class="t-band"><rect x="-27" y="-13.5" width="54" height="7.5" fill="${band}"/></g>` +
      `<rect x="-28" y="-58" width="56" height="58" rx="8" fill="none" stroke="${O}" stroke-width="2"/>` +
      `<g transform="translate(0 -33)"><g class="t-label">${LABELS[t.shape] || LABELS.round}</g><g class="t-motif">${(MOTIF[t.motif] || MOTIF.leaf)()}</g></g>` +
      `<g class="t-lid"><rect x="-30.5" y="-71" width="61" height="16" rx="6" fill="${lid}" stroke="${O}" stroke-width="2"/>` +
      (t.bow ? `<g class="t-bow" stroke="${O}" stroke-width="1.5" fill="#fffaf3"><path d="M0,-57.6 L-8.2,-62.2 V-53Z"/><path d="M0,-57.6 L8.2,-62.2 V-53Z"/><circle cx="0" cy="-57.6" r="2.4"/></g>` : "") + `</g></g>`;
  }
  const TIN_BOX = "-34 -76 68 78";
  const tin = (t, cls) => `<svg class="tin${cls ? " " + cls : ""}" viewBox="${TIN_BOX}" aria-hidden="true">${tinParts(t)}</svg>`;
  // two tins side by side in one picture, for "one for me, one for a friend"
  const tinPair = (a, b) => `<svg class="tin pair" viewBox="-70 -76 140 78" aria-hidden="true"><g class="pair-a" transform="translate(-35 0)">${tinParts(a)}</g><g class="pair-b" transform="translate(35 0)">${tinParts(b)}</g></svg>`;

  const mix = (hex, to, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const a = p(hex), b = p(to); return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, "0")).join(""); };

  // Rosie's cup shape, seen a little from above so the tea shows. c-liq is the tea, c-leaf the scooped heap.
  // Stands on 0,0 (the saucer); the rim is at y -27.
  function cup(band) {
    return `<svg class="cup" viewBox="-30 -40 60 46" aria-hidden="true"><g stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">` +
      `<ellipse cx="0" cy="0" rx="25" ry="4.6" fill="#fffdf8"/>` +
      `<path d="M17,-19 c9,-2 12,10 -3,13" fill="none" stroke-width="6"/><path d="M17,-19 c9,-2 12,10 -3,13" fill="none" stroke="#fffdf8" stroke-width="2.4"/>` +
      `<path d="M-18,-27 H18 C18,-9 11,-1 0,-1 C-11,-1 -18,-9 -18,-27Z" fill="#fffdf8"/>` +
      `<path class="c-band" d="M-16.6,-17.4 C-6,-14.6 6,-14.6 16.6,-17.4" fill="none" stroke="${band || "#8fb8ea"}" stroke-width="3.4"/>` +
      `<ellipse cx="0" cy="-27" rx="18" ry="6.2" fill="#fffdf8"/>` +
      `<ellipse class="c-liq" cx="0" cy="-26.6" rx="15.4" ry="4.6" fill="#fffdf8" stroke="none"/>` +
      `<path class="c-leaf" d="M-7,-25 C-6,-31 6,-31 7,-25 Z" fill="#7aa85e" stroke-width="1.4"/>` +
      `</g></svg>`;
  }
  // the sleepy butter kettle: stands on its mat at 0,0, spout to the left
  function kettle() {
    return `<svg class="kettle-art" viewBox="-56 -92 104 96" aria-hidden="true"><g stroke="${O}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">` +
      `<rect class="k-mat" x="-36" y="-5" width="70" height="8" rx="3" fill="#b98352" stroke-width="2"/>` +
      `<g class="k-body">` +
      `<path d="M-29,-28 C-41,-32 -47,-42 -51,-51 L-42,-56 C-38,-47 -32,-42 -25,-40 Z" fill="#ffd97a"/>` +
      `<path d="M-20,-54 C-22,-88 20,-88 18,-54" fill="none" stroke-width="10"/><path d="M-20,-54 C-22,-88 20,-88 18,-54" fill="none" stroke="#d79a5a" stroke-width="5"/>` +
      `<path d="M-33,-5 C-41,-38 -24,-60 -1,-60 C22,-60 39,-38 31,-5 Z" fill="#ffd97a"/>` +
      `<path d="M-30,-14 C-22,-10 20,-10 28,-14" fill="none" stroke="#f4b94a" stroke-width="3"/>` +
      `<ellipse cx="-1" cy="-58" rx="17" ry="5.5" fill="#ffd97a"/><circle cx="-1" cy="-67" r="5.5" fill="#f39a8b"/>` +
      `<g fill="none" stroke-width="2.2"><path d="M-16,-33 q4,-5 8,0 M6,-33 q4,-5 8,0 M-5,-26 q4,4 8,0"/></g>` +
      `<g stroke="none" fill="#ffb0c0"><ellipse cx="-20" cy="-25" rx="6" ry="4"/><ellipse cx="18" cy="-25" rx="6" ry="4"/></g>` +
      `</g></g></svg>`;
  }
  // a house steam curl: a cream tube with the brown outline
  const steam = () => `<svg class="steam" viewBox="0 0 16 26" aria-hidden="true"><path d="M8,24 C2,19 13,14 8,9 C5,6 7,3 9,2" fill="none" stroke="${O}" stroke-width="5.4" stroke-linecap="round"/><path d="M8,24 C2,19 13,14 8,9 C5,6 7,3 9,2" fill="none" stroke="#fffdf8" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  // the wooden scoop with a little heap of leaves
  const spoon = (leafCol) => `<svg class="spoon" viewBox="-22 -14 44 28" aria-hidden="true"><g stroke="${O}" stroke-linejoin="round" stroke-linecap="round"><path d="M-2,2 L18,-8" stroke-width="6"/><path d="M-2,2 L18,-8" stroke="#e9b98c" stroke-width="2.6"/><path d="M-18,0 C-18,10 2,10 2,0 Z" fill="#e9b98c" stroke-width="1.8"/><path d="M-15,0 C-13,-8 -3,-8 -1,0 Z" fill="${leafCol || "#7aa85e"}" stroke-width="1.5"/></g></svg>`;
  // small pictures that drift up at closing time (the label pictures)
  const mote = (m) => `<svg class="mote" viewBox="-13 -13 26 26" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">${(MOTIF[m] || MOTIF.leaf)()}</g></svg>`;
  // a tiny cup for the "cups served" row: state is "todo", "now" or "done"
  function pip(state) {
    const fill = state === "done" ? "#9bd583" : state === "now" ? "#ffd45e" : "#fffaf3", line = state === "todo" ? "#d9c3a5" : O;
    return `<svg class="pip ${state}" viewBox="0 0 18 18" aria-hidden="true"><g stroke="${line}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="M13.2,7.2 c3.4,-.6 3.6,4 -.8,4.2" fill="none"/><path d="M3,5 H13.4 C13.4,11.2 11.4,14 8.2,14 C5,14 3,11.2 3,5Z" fill="${fill}"/><path d="M2.4,16 H14" fill="none"/></g></svg>`;
  }
  // the three brew steps, drawn small
  const STEP = {
    scoop: `<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="${O}" stroke-linejoin="round" stroke-linecap="round"><path d="M12,13 L20,7" stroke-width="4.6"/><path d="M12,13 L20,7" stroke="#e9b98c" stroke-width="1.8"/><path d="M3.4,12 C3.4,19 13.4,19 13.4,12 Z" fill="#e9b98c" stroke-width="1.6"/><path d="M5.4,12 C6.4,7.6 10.4,7.6 11.4,12 Z" fill="#8fcf7a" stroke-width="1.4"/></g></svg>`,
    pour: `<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="${O}" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6"><path d="M8,5 C8,2.6 16,2.6 16.6,5 L18.4,11 H6.6Z" fill="#ffd97a" transform="rotate(-22 12 8)"/><path d="M6.4,10.4 l-3.4,2.4" transform="rotate(-22 12 8)"/><path d="M6,14.6 c-2.2,3 -2.2,6 0,6 c2.2,0 2.2,-3 0,-6Z" fill="#8fb8ea" stroke-width="1.4"/><path d="M12.4,17 c-1.5,2.1 -1.5,4.2 0,4.2 c1.5,0 1.5,-2.1 0,-4.2Z" fill="#8fb8ea" stroke-width="1.3"/></g></svg>`,
    steep: `<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="${O}" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6"><path d="M5,11.4 H19 C19,18 16.2,20.6 12,20.6 C7.8,20.6 5,18 5,11.4Z" fill="#fffdf8"/><path d="M9.4,8.4 c-2.2,-2.2 2.2,-3 0,-5.4 M14.6,8.4 c-2.2,-2.2 2.2,-3 0,-5.4" fill="none" stroke-width="1.5"/></g></svg>`,
  };
  // the shop door, for "back to the shop front"
  const door = () => `<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="${O}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M5.4,21 V5.6 C5.4,3.8 18.6,3.8 18.6,5.6 V21 Z" fill="#a9d18c"/><path d="M8.4,11 V7.6 C8.4,6.6 15.6,6.6 15.6,7.6 V11 Z" fill="#fffdf8" stroke-width="1.3"/><circle cx="15.4" cy="14.6" r="1.1" fill="#ffd45e" stroke-width="1.2"/><path d="M3,21 H21" fill="none"/></g></svg>`;
  const book = () => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.2 C9.6 4.6 6 4.4 2.6 5 V19 C6 18.4 9.6 18.6 12 20.2 C14.4 18.6 18 18.4 21.4 19 V5 C18 4.4 14.4 4.6 12 6.2 Z" fill="#fffaf3" stroke="${O}" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 6.2 V20.2" stroke="${O}" stroke-width="1.4"/><path d="M5 9.4 H9.4 M5 12.4 H9.4 M14.4 9.4 H19 M14.4 12.4 H19 M14.4 15.4 H17.4" stroke="#e9b98c" stroke-width="1.5" stroke-linecap="round"/></svg>`;
  // quiet things for an empty shelf board when only six tins are out: a sprig in a pot, two stacked cups, the regulars' book
  const DECO = {
    plant: `<path d="M0,-22 C-2,-36 -12,-40 -16,-38 C-15,-30 -9,-24 0,-22 Z M0,-22 C2,-40 12,-46 17,-43 C16,-33 10,-25 0,-22 Z M0,-22 C-1,-34 1,-44 0,-50" fill="#a9d18c" stroke="${O}" stroke-width="1.8"/><path d="M-13,-24 H13 L10,-2 C10,-0.6 9,0 8,0 H-8 C-9,0 -10,-0.6 -10,-2 Z" fill="#f39a8b" stroke="${O}" stroke-width="2"/><path d="M-12.2,-17 H12.2" stroke="${O}" stroke-width="1.6" fill="none"/>`,
    cups: `<path d="M12,-12 c7,-1 7,8 -1,8" fill="none" stroke="${O}" stroke-width="2"/><path d="M-14,-16 H14 C14,-6 9,0 0,0 C-9,0 -14,-6 -14,-16 Z" fill="#fffdf8" stroke="${O}" stroke-width="2"/><path d="M-13,-10 C-5,-8 5,-8 13,-10" fill="none" stroke="#8fb8ea" stroke-width="2.6"/><path d="M11,-27 c7,-1 7,8 -1,8" fill="none" stroke="${O}" stroke-width="2"/><path d="M-13,-31 H13 C13,-22 9,-17 0,-17 C-9,-17 -13,-22 -13,-31 Z" fill="#fffdf8" stroke="${O}" stroke-width="2"/><path d="M-12,-25.4 C-5,-23.6 5,-23.6 12,-25.4" fill="none" stroke="#f7d774" stroke-width="2.6"/>`,
    book: `<rect x="-20" y="-12" width="40" height="12" rx="3" fill="#f39a8b" stroke="${O}" stroke-width="2"/><path d="M-16,-9 H17 V-3 H-16 Z" fill="#fffdf8" stroke="${O}" stroke-width="1.3"/><rect x="-17" y="-23" width="36" height="11" rx="3" fill="#a9d18c" stroke="${O}" stroke-width="2"/><path d="M-13,-20 H16 V-15 H-13 Z" fill="#fffdf8" stroke="${O}" stroke-width="1.3"/>`,
  };
  const deco = (name) => `<svg class="deco" viewBox="-34 -76 68 78" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">${DECO[name] || ""}</g></svg>`;
  // the tab icon: a blue-lidded tin
  const favicon = () => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${TIN_BOX}">${tinParts({ lid: "blue", band: "blue", shape: "round", motif: "leaf", bow: 0 })}</svg>`);

  return { O, LID, tin, tinPair, tinParts, TIN_BOX, cup, kettle, steam, spoon, mote, pip, STEP, door, book, deco, favicon, mix };
})();
