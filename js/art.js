// Theme: the name, colours and drawings. PLACEHOLDER art (Phase 1): flat fills, house-brown outline,
// no gradients. Everything a theme would change lives here and in the colour variables in css/style.css.
window.THEME = (() => {
  "use strict";
  const O = "#7a4e32";

  // one colour per carousel, plus gold for the star horses that live on the shared spots
  // body = the horse, mane = its mane, pole = the ribbon on the pole where it belongs (lighter), deck = the carousel floor
  const COLOURS = [
    { name: "coral", body: "#ff9f8a", mane: "#e8705a", pole: "#ffd9cf", deck: "#ffeee8", mark: "heart" },
    { name: "blue",  body: "#8fc6f0", mane: "#5b9fd6", pole: "#d6ebfa", deck: "#eaf4fc", mark: "drop" },
    { name: "mint",  body: "#8fdc9a", mane: "#55b36a", pole: "#d4f3d8", deck: "#e8f8ea", mark: "leaf" },
    { name: "gold",  body: "#ffd45e", mane: "#eda32b", pole: "#fff0bf", deck: "#fff7dc", mark: "star" },
  ];

  // little shapes on each pole and horse, so colours never rely on colour alone (centred on 0,0, about 10 across)
  const star5 = (r, ri) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? ri : r; d += (i ? "L" : "M") + (q * Math.cos(a)).toFixed(2) + " " + (q * Math.sin(a)).toFixed(2); } return d + "Z"; };
  const MARKS = {
    heart: "M0 4.2C-3.4 2-5 .3-5-1.6a2.6 2.6 0 0 1 5-.9 2.6 2.6 0 0 1 5 .9C5 .3 3.4 2 0 4.2Z",
    drop: "M0-5C2.4-1.8 4-.2 4 1.8a4 4 0 0 1-8 0C-4-.2-2.4-1.8 0-5Z",
    leaf: "M-4.4 4.4C-4.8-1.6-1.2-4.8 4.6-4.6 4.8 1.4 1.4 4.8-4.4 4.4ZM-4.4 4.4L1 -1",
    star: star5(5.2, 2.4),
  };
  const mark = (c, x, y, s, fill) => `<path d="${MARKS[COLOURS[c].mark]}" transform="translate(${x} ${y}) scale(${s})" fill="${fill || COLOURS[c].mane}" stroke="${O}" stroke-width="${1.1 / s}" stroke-linejoin="round" stroke-linecap="round"/>`;

  // a placeholder carousel horse: a chibi head and mane on a striped pole, facing right, in a 44-unit box round 0,0
  function horse(c, opts = {}) {
    const C = COLOURS[c], w = opts.w || 1.6;
    const st = `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    return `<g class="hz">` +
      // the pole, behind the horse
      `<rect x="-2.2" y="-21" width="4.4" height="42" rx="2.2" fill="#fff3d6" ${st}/>` +
      `<path d="M-2.2 -13l4.4 -3M-2.2 -5l4.4 -3M-2.2 11l4.4 -3M-2.2 19l4.4 -3" stroke="#e9a63c" stroke-width="1.4" stroke-linecap="round"/>` +
      // ear behind the head
      `<path d="M-1 -10.5L1.6 -18.6 6 -10.2Z" fill="${C.body}" ${st}/>` +
      // head and neck, one smooth shape
      `<path d="M-9 15.5C-13 6-12-5-4-10.6 2-14.6 9.4-12.6 13.4-5.4 16.8.4 17.8 6.4 12.4 8.6 8.6 10 5.4 8.2 3.4 9.6 1.8 11 2.8 13.4 4 15.5Z" fill="${C.body}" ${st}/>` +
      // the mane, tucked along the back of the head and neck
      `<path d="M-3.6 -11.4C-9.6 -10.6-14.6-3.4-13.8 4.4-13.2 10-11.6 13.4-10 15.5L-7.2 15.5C-9 9-9.4 1.6-6.4-4.6-5 -7.4-3.8-9-1.4-10.8Z" fill="${C.mane}" ${st}/>` +
      `<path d="M-2.4 -10.8C0 -13.6 3-14 5.2-12.8 3.6-11 1.4-10-1.4-9.6Z" fill="${C.mane}" ${st}/>` +
      // face: dot eye, pink cheek, nostril
      `<circle cx="5.6" cy="-3.6" r="1.75" fill="${O}"/>` +
      `<ellipse cx="8.2" cy="2.6" rx="2.5" ry="1.6" fill="#ffb0c0"/>` +
      `<circle cx="14" cy="2.2" r=".9" fill="${O}"/>` +
      // its colour's little shape on the neck
      mark(c, -3.4, 9.4, 0.62, "#fffaf3") +
      `</g>`;
  }

  // the plate ornament: a tiny horse head that bobs
  const ornament = () => `<svg viewBox="-24 -24 48 48"><g class="bob">${horse(0, { w: 2.2 })}</g></svg>`;
  const ribbonArt = () => `<svg viewBox="-60 -26 120 50">` +
    [0, 3, 1].map((c, i) => `<g transform="translate(${(i - 1) * 38} ${i === 1 ? -2 : 3}) scale(${i === 1 ? 1.08 : 0.92})"><g class="hop" style="animation-delay:${i * 0.18}s">${horse(c, { w: 2 })}</g></g>`).join("") + `</svg>`;
  const favicon = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -24 48 48">${horse(0, { w: 2.4 })}</svg>`);

  return {
    name: "Merry Rounds",                 // working name (placeholder): change it here only
    tag: "a carousel spinning puzzle",
    COLOURS, MARKS, mark, horse, ornament, ribbonArt, favicon,
  };
})();
