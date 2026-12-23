// Bath Time: the name and all the PLACEHOLDER art live here, so a real theme can drop in later
// by replacing this one file (and the colour variables at the top of css/style.css).
// House rules: flat fills, the warm-brown outline #7a4e32, round joins, no gradients, gloss or blur.
window.THEME = (() => {
  "use strict";
  const NAME = "Bath Time";
  const TAGLINE = "a toy-finding logic puzzle";

  const O = "#7a4e32";
  const PAL = {
    duck: "#ffd45e", wing: "#f2bb38", beak: "#ffad5c", cheek: "#ffb0c0",
    hull: "#ff9f8f", deck: "#fffaf3", porthole: "#bfe3f5",
    bubble: "#ffffff", toyBit: "#ffc2b8",
  };
  const sw = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

  // a sideways boat end (left = the round back, right = the pointy front) and a middle; upright ones are turned
  const hullL = `<path d="M40 11H17C10 11 5 15 5 20s5 9 12 9h23Z" fill="${PAL.hull}"/><path d="M40 11H17C10 11 5 15 5 20s5 9 12 9h23" fill="none" ${sw(2.4)}/>` +
    `<path d="M40 16.5H19" stroke="${PAL.deck}" stroke-width="2.6" stroke-linecap="round"/>`;
  const hullR = `<path d="M0 11h23c6 0 11 4.5 13 9-2 4.5-7 9-13 9H0Z" fill="${PAL.hull}"/><path d="M0 11h23c6 0 11 4.5 13 9-2 4.5-7 9-13 9H0" fill="none" ${sw(2.4)}/>` +
    `<path d="M0 16.5h21" stroke="${PAL.deck}" stroke-width="2.6" stroke-linecap="round"/>`;
  const hullM = `<path d="M0 11h40v18H0Z" fill="${PAL.hull}"/><path d="M0 11h40M0 29h40" ${sw(2.4)}/>` +
    `<circle cx="20" cy="21" r="3.6" fill="${PAL.porthole}" ${sw(1.8)}/>`;
  // a middle whose direction isn't known yet: a square block
  const hullBlock = `<rect x="7" y="7" width="26" height="26" rx="4" fill="${PAL.hull}" ${sw(2.4)}/><circle cx="20" cy="20" r="4" fill="${PAL.porthole}" ${sw(1.8)}/>`;
  const turn = (s) => `<g transform="rotate(90 20 20)">${s}</g>`;

  // the duck: still a bath toy, drawn as one of the house bird family (Mr. Picky, 2026-12-23): the songbird's head tuft,
  // beak with a mouth line, tall oval eye with a glint, cheek, and a soft wing (a flat shape, no line)
  const duck = `<g class="duck-body"><path d="M19.9 9.4q-1.6-2.8.6-3.4 0 1.2.7 1.9.3-2.5 2.5-2.2-1 1.3-.3 3.3" fill="${PAL.duck}" ${sw(1.8)}/>` +
    `<path d="M5.6 19.6C7.6 21.6 10.6 22 13.4 21 13 19.8 12.8 18.4 12.8 17 12.8 12.4 16.4 8.8 21 8.8S29.2 12.4 29.2 17C29.2 18.6 28.8 20 28 21.2 31.8 22 33.8 24.6 32.6 27.2 31.2 30.6 27 32.4 22 32.4H15.6C9.4 32.4 4.6 27 5.6 19.6Z" fill="${PAL.duck}" ${sw(2)}/>` +
    `<path d="M12.2 23.2c2.2-2 6.4-1.6 7.8 1-.9 3.2-5 4.4-7.4 2.8.8-1.2.6-2.6-.4-3.8Z" fill="${PAL.wing}"/>` +
    `<path d="M28.3 13.4l6 2.9-5.8 2.9Z" fill="${PAL.beak}" ${sw(1.6)}/><path d="M29.4 16.3h3.6" fill="none" ${sw(1.1)}/>` +
    `<ellipse cx="24.3" cy="14.2" rx="1.35" ry="1.95" fill="${O}"/><circle cx="24.8" cy="13.3" r=".55" fill="#fff"/>` +
    `<ellipse cx="22.3" cy="18.9" rx="2.3" ry="1.5" fill="${PAL.cheek}"/></g>`;
  // a toy square whose shape isn't known yet: a round toy bit
  const toyBit = `<circle cx="20" cy="20" r="11" fill="${PAL.toyBit}" ${sw(2.4)}/>`;
  // bubbles: the "no toy here" mark
  const bubbles = `<circle cx="14" cy="24" r="5.2" fill="${PAL.bubble}" ${sw(1.5)}/><circle cx="25.5" cy="15" r="4" fill="${PAL.bubble}" ${sw(1.5)}/><circle cx="26.5" cy="27" r="2.8" fill="${PAL.bubble}" ${sw(1.5)}/>`;

  const SHAPES = {
    w: bubbles, c: duck, L: hullL, R: hullR, T: turn(hullL), B: turn(hullR),
    MH: hullM, MV: turn(hullM), M: hullBlock, toy: toyBit,
  };
  // one piece, sized to fill its square
  const piece = (kind) => `<svg class="pc pc-${kind}" viewBox="0 0 40 40" aria-hidden="true">${SHAPES[kind] || ""}</svg>`;

  // a little picture of a whole toy, for the "toys to find" list
  function toyPicture(len) {
    if (len === 1) return `<svg class="fleet-pic" viewBox="0 0 40 40" aria-hidden="true">${duck}</svg>`;
    let s = "";
    for (let k = 0; k < len; k++) s += `<g transform="translate(${k * 40} 0)">${k === 0 ? hullL : k === len - 1 ? hullR : hullM}</g>`;
    return `<svg class="fleet-pic" viewBox="0 0 ${len * 40} 40" aria-hidden="true">${s}</svg>`;
  }

  // the title plate ornament: a duck bobbing on the plate's corner
  const ornament = () => `<svg viewBox="0 0 40 40" aria-hidden="true"><g class="orn-duck">${duck}</g></svg>`;

  // the browser tab icon
  const favicon = () => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">${duck}</svg>`);

  return { NAME, TAGLINE, PAL, piece, toyPicture, ornament, favicon };
})();
