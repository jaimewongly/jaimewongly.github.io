// Spot of Tea: Rosie the teapot in her Strawberry patch pattern (Jaime's favourite, 2026-12-24), and her matching teacup.
// The shapes are Rosie's own from Teacup Cryptics (cryptic-crosswords/js/art.js); the strawberries, the mint scalloped
// band and the colours are the Dress-Up Closet's "Strawberry patch" (dress-up/js/closet.js, pattern "berries"), copied
// so she matches the closet exactly. Re-copy if the closet's pattern is redrawn.
// House style: flat fills, #7a4e32 outline, tall-oval eyes with cream rings, one lash each, pink cheeks, small w mouth.
//   TEA_ROSIE.pot(pose, opt)   pose "idle" | "tada"; a whole <svg>, 200x250 drawing space; opt.attrs, opt.noSteam, opt.vb
//   TEA_ROSIE.face()           her little face for the speech bubble
//   TEA_ROSIE.cupInner(o)      her teacup, drawn about 0,0 (viewBox -30 -34 60 60); o.steam, o.rim, o.tea
//   TEA_ROSIE.cupGhost()       the same cup as an empty outline, for progress pips
(function () {
  "use strict";
  const O = "#7a4e32", CH = "#ffb0c0", SW = 5;
  const C = { pot: "#fff6ea", lid: "#ee6a6a", knob: "#9fd8a8", paw: "#9fd8a8", band: "#9fd8a8" };
  let uid = 0;
  const nid = (p) => "sot-" + p + (++uid);

  const BODY = "M100,96 C152,96 178,126 178,166 C178,208 148,232 100,232 C52,232 22,208 22,166 C22,126 48,96 100,96 Z";
  const SPOUT = "M40,178 C22,172 14,152 8,128 C6,120 14,115 19,121 C27,138 34,146 46,148 Z";
  const ARM_L = "M44,196 C32,198 22,204 20,212 C18,221 28,226 35,221 C40,217 46,212 52,208 Z";
  const ARM_R = "M156,196 C168,198 178,204 180,212 C182,221 172,226 165,221 C160,217 154,212 148,208 Z";
  const LID = "M60,100 C60,76 80,64 100,64 C120,64 140,76 140,100 Z";
  const RIM = "M52,96 C52,90 58,88 64,88 H136 C142,88 148,90 148,96 C148,102 142,104 136,104 H64 C58,104 52,102 52,96 Z";
  const HANDLE = "M166,132 C196,124 206,180 172,196";

  // the closet's strawberry: a red berry, four butter seeds, a green leafy cap
  const berry = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,-6 C7,-8 11,-3 10,3 C9,8 4,12 0,14 C-4,12 -9,8 -10,3 C-11,-3 -7,-8 0,-6 Z" fill="#ee6a6a"/>` +
    `<g fill="#ffe7a3"><circle cx="-4" cy="1" r="1"/><circle cx="3" cy="-1" r="1"/><circle cx="0" cy="6" r="1"/><circle cx="5" cy="5" r="1"/></g>` +
    `<path d="M-7,-6 L-2,-4 L0,-9 L2,-4 L7,-6 L4,-2 Q0,0 -4,-2 Z" fill="#7cc46a"/></g>`;
  const PATTERN = [[52, 124, 1], [148, 124, 1], [100, 112, 0.9], [36, 166, 1], [164, 166, 1], [64, 208, 1.1], [136, 208, 1.1]].map((b) => berry(b[0], b[1], b[2])).join("") +
    `<path d="M0,226 Q10,218 20,226 Q30,218 40,226 Q50,218 60,226 Q70,218 80,226 Q90,218 100,226 Q110,218 120,226 Q130,218 140,226 Q150,218 160,226 Q170,218 180,226 Q190,218 200,226 V240 H0 Z" fill="${C.band}"/>`;

  function face(pose) {
    const y = 156, dx = 24;
    let s;
    if (pose === "tada") s = `<path d="M${100 - dx - 8},${y + 1} Q${100 - dx},${y - 9} ${100 - dx + 8},${y + 1} M${100 + dx - 8},${y + 1} Q${100 + dx},${y - 9} ${100 + dx + 8},${y + 1}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M${100 - dx - 7},${y - 1} L${100 - dx - 12},${y - 4} M${100 + dx + 7},${y - 1} L${100 + dx + 12},${y - 4}" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`;
    else {
      const cy = y - 1, l = 100 - dx, r = 100 + dx;
      s = `<g class="r-eyes"><ellipse cx="${l}" cy="${cy}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${l}" cy="${cy}" rx="5.33" ry="10.4" fill="${O}"/><ellipse cx="${r}" cy="${cy}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${r}" cy="${cy}" rx="5.33" ry="10.4" fill="${O}"/>` +
        `<circle cx="${l + 1.82}" cy="${cy - 4.68}" r="1.71" fill="#fff"/><circle cx="${r + 1.82}" cy="${cy - 4.68}" r="1.71" fill="#fff"/>` +
        `<path d="M${l - 4.52},${cy - 5.51} L${l - 9.28},${cy - 7.04} M${r + 4.52},${cy - 5.51} L${r + 9.28},${cy - 7.04}" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/></g>`;
    }
    s += `<ellipse cx="58" cy="${y + 16}" rx="11" ry="6.5" fill="${CH}"/><ellipse cx="142" cy="${y + 16}" rx="11" ry="6.5" fill="${CH}"/>`;
    const my = y + 16;
    s += pose === "tada" ? `<path d="M90,${my} Q100,${my + 14} 110,${my} Z" fill="#e8687f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
      : `<path d="M91,${my} Q95.5,${my + 5} 100,${my} Q104.5,${my + 5} 109,${my}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    return s;
  }
  const steam = (x, y) => `<g fill="none" stroke="#d9b8a6" stroke-width="4" stroke-linecap="round" class="r-steam">${[0, 1].map((i) => `<path class="st${i + 1}" d="M${x + i * 11},${y} c-6,-7 6,-11 0,-19"/>`).join("")}</g>`;

  function pot(pose = "idle", opt = {}) {
    const up = pose === "tada";
    const vb = opt.vb || "-6 10 212 236";
    const armL = up ? `transform="rotate(52 48 202)"` : "", armR = up ? `transform="rotate(-52 152 202)"` : "";
    const bc = nid("b"), ac = nid("a");
    let s = `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg"${opt.attrs ? " " + opt.attrs : ""}>`;
    if (!opt.noShadow) s += `<ellipse cx="100" cy="240" rx="62" ry="7" fill="#000" opacity=".08"/>`;
    s += [80, 120].map((x) => `<ellipse cx="${x}" cy="233" rx="14" ry="8" fill="${C.paw}" stroke="${O}" stroke-width="4"/>`).join("");
    s += `<path d="${HANDLE}" fill="none" stroke="${O}" stroke-width="20" stroke-linecap="round"/><path d="${HANDLE}" fill="none" stroke="${C.pot}" stroke-width="10" stroke-linecap="round"/>`;
    const parts = [`<path d="${SPOUT}"/>`, `<path d="${BODY}"/>`, `<path d="${ARM_L}" ${armL}/>`, `<path d="${ARM_R}" ${armR}/>`];
    s += `<g stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" fill="${O}">${parts.join("")}</g><g fill="${C.pot}">${parts.join("")}</g>`;
    s += `<defs><clipPath id="${bc}"><path d="${BODY}"/></clipPath><clipPath id="${ac}"><path d="${ARM_L}" ${armL}/><path d="${ARM_R}" ${armR}/></clipPath></defs>`;
    s += `<g clip-path="url(#${bc})">${PATTERN}</g>`;
    s += `<g clip-path="url(#${ac})" fill="${C.paw}"><ellipse cx="25" cy="216" rx="12" ry="10" ${armL}/><ellipse cx="175" cy="216" rx="12" ry="10" ${armR}/></g>`;
    const lidT = up ? `transform="translate(4 -16) rotate(-10 100 96)"` : "";
    s += `<g class="r-lid" ${lidT}><path d="${LID}" fill="${C.lid}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>` +
      `<circle cx="100" cy="58" r="10" fill="${C.knob}" stroke="${O}" stroke-width="${SW - 0.6}"/>` +
      `<path d="${RIM}" fill="${C.lid}" stroke="${O}" stroke-width="${SW - 0.6}" stroke-linejoin="round"/></g>`;
    s += face(pose);
    if (!opt.noSteam) s += steam(4, 106);
    return s + `</svg>`;
  }

  // her teacup (Rosie's cup shape, the house teacup): cream, a strawberry, the mint scalloped band, a red rim and saucer
  const CUP = "M-17,-14 L17,-14 C17,1 10,10 0,10 C-10,10 -17,1 -17,-14 Z";
  const HAND = "M14,-10 C26,-11 26,4 12,4";
  function cupInner(o = {}) {
    const c = nid("c"), rim = o.rim || C.lid;
    return (o.steam ? `<g class="c-steam" fill="none" stroke="#d9b8a6" stroke-width="2.6" stroke-linecap="round"><path d="M-6,-20 c-4,-5 4,-8 0,-12"/><path d="M4,-20 c-4,-5 4,-8 0,-12"/></g>` : "") +
      `<path d="${HAND}" fill="none" stroke="${O}" stroke-width="7.6" stroke-linecap="round"/><path d="${HAND}" fill="none" stroke="${C.pot}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<defs><clipPath id="${c}"><path d="${CUP}"/></clipPath></defs><path d="${CUP}" fill="${C.pot}"/>` +
      `<g clip-path="url(#${c})"><path d="M-17,3 Q-12.75,-1 -8.5,3 Q-4.25,-1 0,3 Q4.25,-1 8.5,3 Q12.75,-1 17,3 V12 H-17 Z" fill="${C.band}"/>${berry(0, -7, 0.52)}</g>` +
      `<path d="M-17,-11.4 L17,-11.4" stroke="${rim}" stroke-width="3.6" clip-path="url(#${c})"/>` +
      (o.tea ? `<path d="M-15,-14 L15,-14" stroke="#c98a4b" stroke-width="2.4" stroke-linecap="round"/>` : "") +
      `<path d="${CUP}" fill="none" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>` +
      `<path d="M-23,10 C-12,16 12,16 23,10 C19,6 -19,6 -23,10 Z" fill="${rim}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`;
  }
  // an empty pip: the cup's outline only, cream with a pale line (critique: fill #fffaf3, outline #d9c3a5)
  function cupGhost() {
    const L = "#d9c3a5";
    return `<path d="${HAND}" fill="none" stroke="${L}" stroke-width="3.4" stroke-linecap="round"/><path d="${CUP}" fill="#fffaf3" stroke="${L}" stroke-width="3.4" stroke-linejoin="round"/>` +
      `<path d="M-23,10 C-12,16 12,16 23,10 C19,6 -19,6 -23,10 Z" fill="#fffaf3" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`;
  }

  window.TEA_ROSIE = {
    pot, cupInner, cupGhost, berry, C,
    face: () => pot("idle", { noSteam: true, noShadow: true, vb: "4 50 192 196", attrs: 'aria-hidden="true" focusable="false"' }),
  };
})();
