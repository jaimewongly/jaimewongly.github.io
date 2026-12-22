// Theme: the name, colours and drawings. PLACEHOLDER art (Phase 1): flat fills, house-brown outline,
// no gradients. Everything a theme would change lives here and in the colour variables in css/style.css.
window.THEME = (() => {
  "use strict";
  const O = "#7a4e32";

  // one colour per rainbow band (outside in: coral, gold, mint, blue)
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

  // a whole little carousel horse on a striped pole, facing right, in a 62-unit-tall box round 0,0:
  // big head (house proportions), small pear body, front legs tucked up in the carousel prance, a saddle
  function horse(c, opts = {}) {
    const C = COLOURS[c], w = opts.w || 2;
    const st = `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    return `<g class="hz">` +
      `<rect x="-2" y="-31" width="4" height="62" rx="2" fill="#ffe9a8" ${st}/>` +
      `<path d="M-2 -22l4 -3M-2 -12l4 -3M-2 20l4 -3M-2 28l4 -3" stroke="#e9a63c" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M-13 6C-19 2-24 6-23 13-21 10-18 9-15 11Z" fill="${C.mane}" ${st}/>` +
      `<path d="M-10 13L-14 21C-15 23.5-12 25-10.5 23L-6 15Z" fill="${C.body}" ${st}/>` +
      `<path d="M-15 8C-15 1-9-2-1-2 7-2 12 2 12 8 12 14 7 17-1 17-9 17-15 14-15 8Z" fill="${C.body}" ${st}/>` +
      `<path d="M4 13C9 15 13 13 14 9.5 15 7.6 17.4 8.4 16.8 10.6 15.6 15.4 10.6 19 4.4 17.6Z" fill="${C.body}" ${st}/>` +
      `<path d="M-9 -1.2C-6 -4.2 2 -4.4 5 -1.4L4 4.2C0 5.6-5 5.6-8 4.2Z" fill="#fff3d6" ${st}/>` +
      `<path d="M3.6 -21.6L5.8 -28.4 9.6 -21Z" fill="${C.body}" ${st}/>` +
      `<path d="M-3 1C-6 -6-5-15 1-19.6 6-23.4 13-22 16.4-16 19-11.6 19.6-6.4 15.6-4.6 13-3.6 10.6-4.6 8.6-3.6 7-2.8 6.6-.4 5.8 1.2Z" fill="${C.body}" ${st}/>` +
      `<path d="M1.6 -21C-4 -19.6-8 -12.6-7.4 -5.4-7 -1.4-5.6 1.4-4 2.4-5.2-3-5-9.4-1.6-14.6 0-17 2-18.8 4-19.8Z" fill="${C.mane}" ${st}/>` +
      `<path d="M2.6 -20.6C5 -23.4 8.4-23.6 10.6-22.2 8.6-20.6 6.2-19.8 3.4-19.4Z" fill="${C.mane}" ${st}/>` +
      `<circle cx="10.4" cy="-13" r="1.7" fill="${O}"/><ellipse cx="12.6" cy="-8.2" rx="2.4" ry="1.5" fill="#ffb0c0"/><circle cx="17.2" cy="-8.8" r=".85" fill="${O}"/>` +
      mark(c, -2, 1, 0.5, "#fffaf3") +
      `</g>`;
  }

  // the plate ornament: a tiny horse head that bobs
  const ornament = () => `<svg viewBox="-32 -32 64 64"><g class="bob">${horse(0, { w: 2.6 })}</g></svg>`;
  const ribbonArt = () => `<svg viewBox="-66 -34 132 68">` +
    [0, 3, 2].map((c, i) => `<g transform="translate(${(i - 1) * 40} ${i === 1 ? -2 : 3}) scale(${i === 1 ? 1.08 : 0.92})"><g class="hop" style="animation-delay:${i * 0.18}s">${horse(c, { w: 2 })}</g></g>`).join("") + `</svg>`;
  const favicon = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-32 -32 64 64">${horse(0, { w: 3 })}</svg>`);

  return {
    name: "Merry Rounds",                 // working name (placeholder): change it here only
    tag: "a rainbow carousel puzzle",
    COLOURS, MARKS, mark, horse, ornament, ribbonArt, favicon,
  };
})();
