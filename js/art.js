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

  // A white carousel horse on a striped pole, facing right, in a 62-unit-tall box round 0,0 (Jaime's pick,
  // round 3 with the nose strap): body, arched neck, head and near legs as ONE outline, the band colour in a full
  // blown-back mane, a long tail and the forelock curl, and a saddle and nose strap a shade deeper with gold trim.
  let uid = 0;
  const BODY = "M-14 2C-9.6 -.4-3.4 -.2 3 .2 1 -5 1.6 -14 8.6 -18.8 11 -21 15.5 -21.5 18 -18.5L24.5 -11.5C26.5 -9.2 25.5 -5.6 22 -5.4L16.5 -5.8C15.2 -2.4 15.4 .8 15.6 4 16 7.4 15.4 9.6 14 11.4L18.6 14.8C20 15.8 20.2 17.6 19 18.6L16.8 22.4C15.8 24 13.4 23.4 13.8 21.6L15.4 18.2 10.4 15.6C6 17.2-1.6 17.6-6.8 16.2L-9.4 19.8-15.6 23.8C-17.4 25-19.6 23.4-18.4 21.8L-13.4 18C-15 15.6-16.4 12-16.2 8.4-16 5.6-15.4 3.2-14 2Z";
  const WHITE = "#fffdf8", FAR = "#efe6da", GOLD = "#ffd45e";
  function leg(pts, fill, w) {
    const d = "M" + pts.map((p) => p.join(" ")).join("L"), [hx, hy] = pts[pts.length - 1];
    return `<path d="${d}" fill="none" stroke="${O}" stroke-width="${4.6 + 2 * w}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="${fill}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="${hx}" cy="${hy}" r="2.5" fill="${GOLD}" stroke="${O}" stroke-width="${w * .8}"/>`;
  }
  function horse(c, opts = {}) {
    const C = COLOURS[c], w = opts.w || 2, hair = C.body, deep = C.mane, id = "mrh" + (++uid);
    const st = `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    const thin = `fill="none" stroke="${O}" stroke-width="${w * .7}" stroke-linecap="round" opacity=".55"`;
    let s = `<g class="hz">`;
    // pole: fill, stripes, then the outline on top
    s += `<rect x="-1.8" y="-31" width="3.6" height="62" rx="1.8" fill="#ffe9a8"/>` +
      `<path d="M-1.8 -19.4l3.6 -2.6M-1.8 -12.4l3.6 -2.6M-1.8 21.6l3.6 -2.6M-1.8 28.6l3.6 -2.6" stroke="#e9a63c" stroke-width="1.3"/>` +
      `<rect x="-1.8" y="-31" width="3.6" height="62" rx="1.8" fill="none" ${st}/>`;
    // far legs, tail, mane (all behind the body)
    s += leg([[6, 11], [13, 16.5], [10.8, 22]], FAR, w) + leg([[-10, 11], [-15, 18.5], [-21, 20.5]], FAR, w);
    s += `<path d="M-13.5 4.5C-20 1.5-27 5-28.5 13-29.5 19-27 25-23.5 28.5-25 23-24.5 18.5-22 15.5-22.5 20-20.5 24-17.5 26-19 20-18 13.5-14 9.5Z" fill="${hair}" ${st}/>` +
      `<path d="M-21.5 9C-24.5 13-25 18-23.5 23.5" ${thin}/>`;
    s += `<path d="M10 -20.4C5.4 -24.2-1.4 -23.4-5 -18.6-7.2 -15.6-9.6 -14.4-12.6 -14.8-10.4 -12.6-8 -11.4-6 -11.2-8.4 -8.6-11 -7.4-13.8 -7.6-11.2 -5-8 -4.2-5.4 -4.6-6.2 -2.6-7.6 -1.2-9.6 -.4-6.6 .6-3.4 .4-.8 -1L3 .2C1 -5 1.6 -14 8.6 -18.8Z" fill="${hair}" ${st}/>` +
      `<path d="M6.6 -20.6C1.6 -20.6-3 -17.6-7 -13.6M1.6 -13C-1.2 -10.4-4.4 -8-8.6 -6.6M.6 -5.6C-1.4 -3.8-3.6 -2.6-6 -1.8" ${thin}/>`;
    // the body in one piece, and its hooves
    s += `<path d="${BODY}" fill="${WHITE}" ${st}/>` +
      `<circle cx="15.6" cy="23.2" r="2.4" fill="${GOLD}" stroke="${O}" stroke-width="${w * .8}"/><circle cx="-17.6" cy="24" r="2.4" fill="${GOLD}" stroke="${O}" stroke-width="${w * .8}"/>`;
    // saddle: deeper band colour, gold trim inset from the edge, a gold button and a stirrup, and the band's shape
    s += `<path d="M-1.6 9.6V14.4" stroke="${O}" stroke-width="1.2"/><rect x="-3.4" y="13.6" width="3.6" height="2.4" rx=".8" fill="${GOLD}" stroke="${O}" stroke-width="1"/>` +
      `<path d="M-10.4 1.2C-9.4 -1.6-4.2 -2.6.6 -2.6 4.4 -2.6 6.6 -1.4 7.2 1.2L7 8.6C1 10.8-5 10.8-10.8 8.6Z" fill="${deep}" ${st}/>` +
      `<path d="M-9.4 6.6C-4.2 8.5 1 8.5 6 6.6" fill="none" stroke="${GOLD}" stroke-width="1.7" stroke-linecap="round"/>` +
      `<circle cx="5.2" cy="-.6" r="1.5" fill="${GOLD}" stroke="${O}" stroke-width="${w * .6}"/>` +
      mark(c, -1.8, 2.6, .6, "#fffaf3");
    // ear and the forelock curl
    s += `<path d="M9.8 -18.6L10.4 -26.2 14.4 -19.8Z" fill="${WHITE}" ${st}/>` +
      `<path d="M11.2 -20.6C12.4 -24 17.6 -24.4 19 -20.6 17.8 -21.6 15.8 -21.4 15.2 -20 16.2 -19 15.8 -17.2 14.2 -16.8 14.6 -18 13.8 -19.2 12.2 -19Z" fill="${hair}" ${st}/>`;
    // face: eye, blush, the nose strap over the blush (clipped to the head, its edges outlined), nostril
    s += `<circle cx="15.2" cy="-14" r="1.7" fill="${O}"/><circle cx="15.7" cy="-14.6" r=".55" fill="#fff"/>` +
      `<ellipse cx="18.2" cy="-9.8" rx="2.3" ry="1.4" fill="#ffb0c0" opacity=".85"/>` +
      `<clipPath id="${id}"><path d="${BODY}"/></clipPath><clipPath id="${id}r"><circle cx="19.4" cy="-10.3" r="8"/></clipPath>` +
      `<g clip-path="url(#${id})"><path d="M22 -15.6L16.4 -5" fill="none" stroke="${deep}" stroke-width="2.4"/>` +
      `<path d="M23.2 -15L17.6 -4.4M20.8 -16.2L15.2 -5.6" fill="none" stroke="${O}" stroke-width="${w * .8}"/></g>` +
      `<path d="${BODY}" fill="none" ${st} clip-path="url(#${id}r)"/>` +
      `<circle cx="23.3" cy="-8.4" r=".8" fill="${O}"/>`;
    return s + `</g>`;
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
