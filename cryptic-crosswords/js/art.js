// eye rings: a cream oval behind every open eye, as Tumble has (Jaime, 2026-12-21)
// Teacup Cryptics: Rosie the teapot in her Strawberry patch (since 2026-12-29; the Rosebud pink before), and her matching teacup.
// House style: flat fills, #7a4e32 outline, dot eyes, pink cheeks, small w mouth. Drawn by the Cozy Kitchen session, round 3.
// teapot(key, pose, opt): pose "idle" | "tada" | "think". 200x250 drawing space.
// cup(key, size): the matching teacup (same pattern and colours), used in the title plate, the win burst and the wallpaper
// (the wallpaper tile is baked into img/wallpaper-tile.svg).
(function () {
  "use strict";
  const O = "#7a4e32", CH = "#ffb0c0", SW = 5;
  let uid = 0;
  const nid = (p) => p + "tp" + (++uid);

  // ---- shapes ----
  const BODY = "M100,96 C152,96 178,126 178,166 C178,208 148,232 100,232 C52,232 22,208 22,166 C22,126 48,96 100,96 Z";
  const SPOUT = "M40,178 C22,172 14,152 8,128 C6,120 14,115 19,121 C27,138 34,146 46,148 Z";
  const ARM_L = "M44,196 C32,198 22,204 20,212 C18,221 28,226 35,221 C40,217 46,212 52,208 Z";
  const ARM_R = "M156,196 C168,198 178,204 180,212 C182,221 172,226 165,221 C160,217 154,212 148,208 Z";
  const LID = "M60,100 C60,76 80,64 100,64 C120,64 140,76 140,100 Z";
  const RIM = "M52,96 C52,90 58,88 64,88 H136 C142,88 148,90 148,96 C148,102 142,104 136,104 H64 C58,104 52,102 52,96 Z";
  const HANDLE = "M166,132 C196,124 206,180 172,196";

  // a little rose: two pointed leaves, a round pink head with a spiral of petals (inner details: no outline)
  function rose(x, y, k = 1, c = ["#ef93b3", "#c75585"]) {
    const LEAF = "#86c497", RIB = "#5fa673";
    return `<g transform="translate(${x} ${y}) scale(${k})">` +
      `<path d="M-1,3 C-6,2 -12,4 -16,8 C-10,11 -4,9 -1,3 Z" fill="${LEAF}"/><path d="M1,3 C6,2 12,4 16,8 C10,11 4,9 1,3 Z" fill="${LEAF}"/>` +
      `<path d="M-3,4.4 L-12.5,7.6 M3,4.4 L12.5,7.6" stroke="${RIB}" stroke-width="1.1" stroke-linecap="round"/>` +
      `<circle r="6.8" fill="${c[0]}"/>` +
      `<path d="M0.6,0.4 C0.6,-1.2 -1.8,-1.3 -1.9,0.4 C-2,2.6 2.4,2.8 2.7,-0.2 C3,-3.2 -1.2,-4.6 -3.6,-2.6 M-5.2,1.6 C-4.4,4.6 0,6.4 3.6,4.6" fill="none" stroke="${c[1]}" stroke-width="1.5" stroke-linecap="round"/></g>`;
  }
  function rosebud(o) {
    return {
      name: o.name, blurb: o.blurb, stripe: o.stripe, ui: o.ui, pot: "#fff6ea", lid: o.lid, knob: o.knob, paw: o.paw, band: o.band,
      pattern: () => {
        let s = `<path d="M0,198 H200 V206 L190,206 ${(() => { let p = ""; for (let x = 190; x > 0; x -= 20) p += ` Q${x - 10},218 ${x - 20},206`; return p; })()} L0,206 Z" fill="${o.band}"/>`;
        s += `<rect x="0" y="192" width="200" height="6" fill="${o.band}"/>`;
        [[44, 124], [156, 124], [100, 110], [34, 160], [166, 160]].forEach(([x, y]) => s += rose(x, y, 1.05, o.rose));
        return s;
      },
      cupPattern: () => `<path d="M-17,1 H17 V5 Q12,9 8.5,5 Q4.5,9 0,5 Q-4.5,9 -8.5,5 Q-12,9 -17,5 Z" fill="${o.band}"/>` + rose(0, -7, 0.62, o.rose),
    };
  }

  // the closet's strawberry: a red berry, four butter seeds, a green leafy cap
  const berry = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0,-6 C7,-8 11,-3 10,3 C9,8 4,12 0,14 C-4,12 -9,8 -10,3 C-11,-3 -7,-8 0,-6 Z" fill="#ee6a6a"/>` +
    `<g fill="#ffe7a3"><circle cx="-4" cy="1" r="1"/><circle cx="3" cy="-1" r="1"/><circle cx="0" cy="6" r="1"/><circle cx="5" cy="5" r="1"/></g>` +
    `<path d="M-7,-6 L-2,-4 L0,-9 L2,-4 L7,-6 L4,-2 Q0,0 -4,-2 Z" fill="#7cc46a"/></g>`;

  // ---- Rosie: the Rosebud teapot in pink (round 3: lower scalloped band), and her Strawberry patch ----
  const POTS = {
    pink: rosebud({ name: "Rosie", lid: "#f7b2cc", band: "#f7b2cc", paw: "#f7b2cc", knob: "#fff6ea" }),
    // (Jaime, 2026-12-29: "our best Rosie ever") the Dress-Up Closet's Strawberry patch is her usual look now: the
    // closet's strawberries and mint scalloped band (dress-up/tools/gen.html, PAT.berries), the same as Spot of Tea's
    // Rosie (spot-of-tea/js/rosie.js) and her teacup there
    berries: {
      name: "Rosie", pot: "#fff6ea", lid: "#ee6a6a", knob: "#9fd8a8", paw: "#9fd8a8", band: "#9fd8a8",
      pattern: () => [[52, 124, 1], [148, 124, 1], [100, 112, 0.9], [36, 166, 1], [164, 166, 1], [64, 208, 1.1], [136, 208, 1.1]].map((b) => berry(b[0], b[1], b[2])).join("") +
        `<path d="M0,226 Q10,218 20,226 Q30,218 40,226 Q50,218 60,226 Q70,218 80,226 Q90,218 100,226 Q110,218 120,226 Q130,218 140,226 Q150,218 160,226 Q170,218 180,226 Q190,218 200,226 V240 H0 Z" fill="#9fd8a8"/>`,
      cupPattern: () => `<path d="M-17,3 Q-12.75,-1 -8.5,3 Q-4.25,-1 0,3 Q4.25,-1 8.5,3 Q12.75,-1 17,3 V12 H-17 Z" fill="#9fd8a8"/>` + berry(0, -7, 0.52),
    },
  };
  const HOME = "berries";

  function face(pose) {
    const y = 156, dx = 24;
    let s;
    if (pose === "tada") s = `<path d="M${100 - dx - 8},${y + 1} Q${100 - dx},${y - 9} ${100 - dx + 8},${y + 1} M${100 + dx - 8},${y + 1} Q${100 + dx},${y - 9} ${100 + dx + 8},${y + 1}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>` +
      // a lash at the outer end of each closed eye (Jaime, 2026-12-22)
      `<path d="M${100 - dx - 7},${y - 1} L${100 - dx - 12},${y - 4} M${100 + dx + 7},${y - 1} L${100 + dx + 12},${y - 4}" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`;
    else {
      const ox = 0, oy = 0;   // her eyes stay put when she thinks (Jaime, 2026-12-22)
      // house eyes: tall ovals at +30% (Jaime's pick, 2026-12-20)
      s = `<ellipse cx="${100 - dx + ox}" cy="${y + oy - 1}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${100 - dx + ox}" cy="${y + oy - 1}" rx="5.33" ry="10.4" fill="${O}"/><ellipse cx="${100 + dx + ox}" cy="${y + oy - 1}" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${100 + dx + ox}" cy="${y + oy - 1}" rx="5.33" ry="10.4" fill="${O}"/>` +
        `<circle cx="${100 - dx + ox + 1.82}" cy="${y + oy - 5.68}" r="1.71" fill="#fff"/><circle cx="${100 + dx + ox + 1.82}" cy="${y + oy - 5.68}" r="1.71" fill="#fff"/>`;
      // one lash at each eye's outer top corner, drawn over the eye from the pupil's edge (Jaime, 2026-12-22)
      { const cy = y + oy - 1, l = 100 - dx + ox, r = 100 + dx + ox;
        s += `<path d="M${l - 4.52},${cy - 5.51} L${l - 9.28},${cy - 7.04} M${r + 4.52},${cy - 5.51} L${r + 9.28},${cy - 7.04}" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`; }
    }
    s += `<ellipse cx="${100 - 42}" cy="${y + 16}" rx="11" ry="6.5" fill="${CH}"/><ellipse cx="${100 + 42}" cy="${y + 16}" rx="11" ry="6.5" fill="${CH}"/>`;
    const my = y + 16;
    s += pose === "tada" ? `<path d="M90,${my} Q100,${my + 14} 110,${my} Z" fill="#e8687f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
      : pose === "think" ? `<path d="M95,${my + 3} Q100,${my + 1} 105,${my + 3}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/>`
      : `<path d="M91,${my} Q95.5,${my + 5} 100,${my} Q104.5,${my + 5} 109,${my}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    return s;
  }
  const steam = (x, y, n = 2) => `<g fill="none" stroke="#d9b8a6" stroke-width="4" stroke-linecap="round" class="owl-steam">${[0, 1, 2].slice(0, n).map((i) => `<path class="st${i + 1}" d="M${x + i * 11},${y} c-6,-7 6,-11 0,-19"/>`).join("")}</g>`;
  const qmark = `<g transform="translate(160 20)"><path d="M0,0 C0,-10 16,-10 16,0 C16,8 8,8 8,15" fill="none" stroke="${O}" stroke-width="4.2" stroke-linecap="round"/><circle cx="8" cy="24" r="3" fill="${O}"/></g>`;
  const sparkle = (x, y, r, c) => `<path d="M${x},${y - r} Q${x + r * .2},${y - r * .2} ${x + r},${y} Q${x + r * .2},${y + r * .2} ${x},${y + r} Q${x - r * .2},${y + r * .2} ${x - r},${y} Q${x - r * .2},${y - r * .2} ${x},${y - r} Z" fill="${c}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;

  function teapot(key, pose = "idle", opt = {}) {
    const P = POTS[key], up = pose === "tada";
    const vb = opt.vb || "-6 10 212 236";
    const armL = up ? `transform="rotate(52 48 202)"` : "", armR = up ? `transform="rotate(-52 152 202)"` : "";
    const bc = nid("b"), ac = nid("a");
    const size = opt.size ? ` width="${opt.size}" height="${opt.size}"` : "";
    let s = `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg"${size}${opt.attrs ? " " + opt.attrs : ""}>`;
    s += `<ellipse cx="100" cy="240" rx="62" ry="7" fill="#000" opacity=".08"/>`;
    // little feet behind
    s += [80, 120].map((x) => `<ellipse cx="${x}" cy="233" rx="14" ry="8" fill="${P.paw}" stroke="${O}" stroke-width="4"/>`).join("");
    // handle: an outlined loop behind the pot
    s += `<path d="${HANDLE}" fill="none" stroke="${O}" stroke-width="20" stroke-linecap="round"/><path d="${HANDLE}" fill="none" stroke="${P.pot}" stroke-width="10" stroke-linecap="round"/>`;
    // pot, spout and arms as one silhouette (outline pass, then fill pass)
    const parts = [`<path d="${SPOUT}"/>`, `<path d="${BODY}"/>`, `<path d="${ARM_L}" ${armL}/>`, `<path d="${ARM_R}" ${armR}/>`];
    s += `<g stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" fill="${O}">${parts.join("")}</g><g fill="${P.pot}">${parts.join("")}</g>`;
    // pattern on the pot only, paw tips on the arms
    s += `<defs><clipPath id="${bc}"><path d="${BODY}"/></clipPath><clipPath id="${ac}"><path d="${ARM_L}" ${armL}/><path d="${ARM_R}" ${armR}/></clipPath></defs>`;
    s += `<g clip-path="url(#${bc})">${P.pattern()}</g>`;
    s += `<g clip-path="url(#${ac})" fill="${P.paw}"><ellipse cx="25" cy="216" rx="12" ry="10" ${armL}/><ellipse cx="175" cy="216" rx="12" ry="10" ${armR}/></g>`;
    // the arms' own edge where they cross the pot (so a raised arm reads in front)
    if (up) s += `<path d="${ARM_L}" ${armL} fill="none" stroke="${O}" stroke-width="0"/>`;
    // lid: lifted and tipped on ta-da
    const lidT = up ? `transform="translate(4 -16) rotate(-10 100 96)"` : "";
    s += `<g ${lidT}><path d="${LID}" fill="${P.lid}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>` +
      `<path d="M76,84 Q100,74 124,84" fill="none" stroke="${P.band}" stroke-width="0"/>` +
      `<circle cx="100" cy="58" r="10" fill="${P.knob}" stroke="${O}" stroke-width="${SW - 0.6}"/>` +
      `<path d="${RIM}" fill="${P.lid}" stroke="${O}" stroke-width="${SW - 0.6}" stroke-linejoin="round"/></g>`;
    s += face(pose);
    // the same steam in every pose (Jaime, 2026-12-22)
    if (!opt.noSteam) s += steam(4, 106);
    if (up) s += sparkle(160, 56, 10, "#fff0b8") + sparkle(34, 64, 7, "#f7b2cc");
    if (pose === "think") s += qmark;
    return s + `</svg>`;
  }

  // a matching teacup in the same colours and pattern (viewBox -30 -30 60 60)
  function cupInner(key, steamOn = true) {
    const P = POTS[key], c = nid("c");
    const CUP = "M-17,-14 L17,-14 C17,1 10,10 0,10 C-10,10 -17,1 -17,-14 Z";
    return (steamOn ? `<g fill="none" stroke="#d9b8a6" stroke-width="2.6" stroke-linecap="round"><path d="M-6,-20 c-4,-5 4,-8 0,-12"/><path d="M4,-20 c-4,-5 4,-8 0,-12"/></g>` : "") +
      `<path d="M14,-10 C26,-11 26,4 12,4" fill="none" stroke="${O}" stroke-width="7.6" stroke-linecap="round"/><path d="M14,-10 C26,-11 26,4 12,4" fill="none" stroke="${P.pot}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<defs><clipPath id="${c}"><path d="${CUP}"/></clipPath></defs><path d="${CUP}" fill="${P.pot}"/><g clip-path="url(#${c})">${P.cupPattern()}</g>` +
      `<path d="M-17,-14 L17,-14" stroke="${P.lid}" stroke-width="5"/>` +
      `<path d="${CUP}" fill="none" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>` +
      `<path d="M-23,10 C-12,16 12,16 23,10 C19,6 -19,6 -23,10 Z" fill="${P.lid}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`;
  }
  const cup = (key, size = 60) => `<svg viewBox="-30 -30 60 60" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${cupInner(key)}</svg>`;

  // the game asks for poses by their old names: cup = hello, think = thinking, tada = ta-da
  const POSE = { cup: "idle", think: "think", tada: "tada" };
  window.ART = {
    owl: (pose) => teapot(HOME, POSE[pose] || "idle", { attrs: `class="owl rosie rosie-${POSE[pose] || "idle"}"` }),
    cup: (size) => cup(HOME, size),
    cupInner: (steamOn) => cupInner(HOME, steamOn),
    // Rosie's little face for the Explain button and notes
    icon: () => teapot(HOME, "idle", { noSteam: true, vb: "4 50 192 196", attrs: 'class="ico-svg" aria-hidden="true" focusable="false"' }),
  };
  if (window.ICON) window.ICON.pot = window.ART.icon();
})();
