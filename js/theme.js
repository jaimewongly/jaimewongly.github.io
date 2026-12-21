// Bath Time: the name and all the PLACEHOLDER art live here, so a real theme can drop in later
// by replacing this one file (and the colour variables at the top of css/style.css).
// House rules: flat fills, the warm-brown outline #7a4e32, round joins, no gradients, gloss or blur.
window.THEME = (() => {
  "use strict";
  const NAME = "Bath Time";
  const TAGLINE = "a toy-finding logic puzzle";

  const O = "#7a4e32";
  const PAL = {
    duck: "#ffd45e", beak: "#ffad5c", cheek: "#ffb0c0",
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

  // the duck: one silhouette for body and head, a beak and a dot eye
  const duck = `<g class="duck-body"><path d="M6 21c3 1.5 5.5 1.5 8 .5-.5-1.5-1-3-1-4.5 0-4.6 3.6-8 8-8s8 3.4 8 8c0 1.4-.4 2.6-1 3.6 2.4.2 4.4-.6 5.8-2.2 1.4 6.6-3.6 12.6-12.4 12.6h-6C9.6 31 6 27 6 21Z" fill="${PAL.duck}" ${sw(2.2)}/>` +
    `<path d="M28.6 15.4l5.4 1.4-4.8 2.6" fill="${PAL.beak}" ${sw(1.8)}/>` +
    `<circle cx="24.2" cy="14.6" r="1.6" fill="${O}"/><ellipse cx="22.4" cy="18.8" rx="2" ry="1.3" fill="${PAL.cheek}"/>` +
    `<path d="M14 23.4c2.4 2 5.4 2 7.4.2" fill="none" ${sw(1.6)}/></g>`;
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
