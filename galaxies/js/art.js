// All the look-and-words of the theme, in one place: "Ember Imps" (Jaime's pick from the monster glow-up, 2026-12-28).
// Every monster has a two-eyed face, centred on its spin point: sly round eyes under lids that slope toward the nose,
// sharp grins and fangs, and now and then a pair of horns. Volcano colours (brick, ember, plum, slate teal, sulphur,
// smoke blue, moss) on an oxblood quilt, with one burnt-umber outline. Flat fills, no gradients or gloss.
// The game's name lives here once (also update <title> and the og tags in index.html if it changes).
window.THEME = (() => {
  "use strict";
  const O = "#3a1d18", W = "#fff6ea";
  const f = v => +(+v).toFixed(2);
  const pt = (a, r, cx, cy) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
  // the cap of a circle above the chord from angle a1 round (clockwise, over the top) to angle a2: an eyelid
  const seg = (cx, cy, r, a1, a2) => { const [x1, y1] = pt(a1, r, cx, cy), [x2, y2] = pt(a2, r, cx, cy), span = ((a2 - a1) % 360 + 360) % 360;
    return `M${f(x1)} ${f(y1)}A${r} ${r} 0 ${span > 180 ? 1 : 0} 1 ${f(x2)} ${f(y2)}Z`; };

  // each monster colour: its fill once finished, a light tint while it's being painted, and a deeper shade for the win textures
  const colours = [
    { fill: "#c44a3b", light: "#e6a89f", deep: "#9f3529" },   // brick
    { fill: "#ea9a45", light: "#f5cfa3", deep: "#c4752a" },   // ember
    { fill: "#9a5895", light: "#cfaacb", deep: "#7a4176" },   // plum
    { fill: "#4a8a8e", light: "#a9cbcd", deep: "#37696d" },   // slate teal
    { fill: "#e3cf5c", light: "#f1e6a8", deep: "#bba93a" },   // sulphur
    { fill: "#7886b3", light: "#bcc4dd", deep: "#5d6a94" },   // smoke blue
    { fill: "#7f9c45", light: "#c6d4a6", deep: "#617d31" },   // moss
  ];
  // the win textures: monster hides, drawn faintly in the deeper shade (no stripes or spots; board units, one square is 10)
  const tx = (w, h, c, body) => `<pattern id="ID" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><rect width="${w}" height="${h}" fill="${c.fill}"/><g opacity=".5">${body}</g></pattern>`;
  const textures = [
    (c) => tx(6, 5, c, `<path d="M0 5a3 3 0 0 1 6 0M-3 2.5a3 3 0 0 1 6 0M3 2.5a3 3 0 0 1 6 0" fill="none" stroke="${c.deep}" stroke-width=".7"/>`),   // scales
    (c) => tx(8, 8, c, `<path d="M1 3.4q1.2-2.4 2.4 0M5 7.4q1.2-2.4 2.4 0" fill="none" stroke="${c.deep}" stroke-width=".65" stroke-linecap="round"/>`),   // hide bumps
    (c) => tx(10, 10, c, `<path d="M0 3.2 3 4.4 4.2 1.6 3.6 0M3 4.4 2.6 7.6 0 8.4M2.6 7.6 5.6 8.8 6.2 10M5.6 8.8 7.6 6.2 10 6.6M7.6 6.2 6.8 3.4 4.2 1.6M6.8 3.4 10 2.6" fill="none" stroke="${c.deep}" stroke-width=".55" stroke-linejoin="round"/>`),   // cracked hide
    (c) => tx(7, 7, c, `<path d="M1.2 1q1.4.9.6 2.6M4.7 4.5q1.4.9.6 2.6" fill="none" stroke="${c.deep}" stroke-width=".7" stroke-linecap="round"/>`),   // shaggy curls
    (c) => tx(8, 6, c, `<path d="M1.6.6h4.8a1 1 0 0 1 1 1v.8a1 1 0 0 1-1 1H1.6a1 1 0 0 1-1-1v-.8a1 1 0 0 1 1-1ZM-2.4 3.6h4.8a1 1 0 0 1 1 1v.8a1 1 0 0 1-1 1h-4.8M9.6 6.4H5.6a1 1 0 0 1-1-1v-.8a1 1 0 0 1 1-1h4" fill="none" stroke="${c.deep}" stroke-width=".55"/>`),   // scutes
    (c) => tx(7, 7, c, `<path d="M.8 3l1-2.2 1 2.2ZM4.3 6.5l1-2.2 1 2.2Z" fill="${c.deep}"/>`),   // little spines
  ];

  // ---------- faces (drawn round the spin point at (0, 0), one square = 10) ----------
  // Two round eyes at (+-2.15, -1) under lids in the monster's own colour (.skin, one path for both lids: the game
  // recolours it as the monster fills in). Lids slope down toward the nose, so every imp looks sly, never sad.
  // `look` is how far the pupils (the one .look group) may follow your finger.
  const DX = 2.15, CY = -1;
  const eye = (r, a1, a2, b1, b2, pr, px, py) => (c) => `<circle class="white" cx="${-DX}" cy="${CY}" r="${r}"/><circle class="white" cx="${DX}" cy="${CY}" r="${r}"/>` +
    `<g class="look"><circle class="pupil" cx="${f(-DX + px)}" cy="${f(CY + py)}" r="${pr}"/><circle class="pupil" cx="${f(DX + px)}" cy="${f(CY + py)}" r="${pr}"/></g>` +
    `<path class="skin" d="${seg(-DX, CY, r, a1, a2) + seg(DX, CY, r, b1, b2)}" fill="${c.fill}" stroke="${O}" stroke-width=".6" stroke-linejoin="round"/>`;
  // five eye pairs (the How to play pictures use all five)
  const eyes = [
    { name: "sly", look: .4, svg: eye(1.75, 206, 8, 172, 334, .78, .45, .45) },
    { name: "sly left", look: .4, svg: eye(1.75, 206, 8, 172, 334, .78, -.45, .45) },
    { name: "mean", look: .4, svg: eye(1.75, 220, 20, 160, 320, .76, 0, .6) },
    { name: "scheming", look: .35, svg: eye(1.75, 212, 12, 168, 328, .72, .3, .7) },
    { name: "wild", look: .5, svg: eye(1.9, 226, 352, 188, 314, .6, 0, .35) },
  ];
  // Five mouths (the How to play pictures use all five). Mouths sit below the eyes (y 1.4 to 4), so a face fits a one-row monster. `low` is the lowest point (outline
  // included) and `half` the half-width; `open` is the same mouth wide open for the win's chomp and cheer.
  const teeth = (x0, x1, y, h, n) => { let d = ""; const s = (x1 - x0) / n; for (let i = 0; i < n; i++) d += `M${f(x0 + s * i)} ${f(y)}L${f(x0 + s * (i + .5))} ${f(y + h)}L${f(x0 + s * (i + 1))} ${f(y)}Z`; return d; };
  const mouths = [
    { name: "cheshire", low: 3.85, half: 2.7, lift: 0,
      svg: `<path class="grin" d="M-2.6 1.6Q0 2.7 2.6 1.6 1.8 3.7 0 3.7T-2.6 1.6Z"/><path class="teeth" d="${teeth(-1.95, 1.95, 2.15, .75, 5)}"/>`,
      open: `<path class="gob" d="M-2.5 1.5Q0 2.2 2.5 1.5 1.9 4 0 4T-2.5 1.5Z"/><ellipse class="tongue" cy="3.45" rx=".9" ry=".38"/><path class="teeth" d="${teeth(-1.95, 1.95, 1.9, .75, 5)}"/>` },
    { name: "smirk fang", low: 3.6, half: 2.3, lift: 0,
      svg: `<path class="tooth" d="M.75 2.45 1.05 3.45 1.4 2.25Z"/><path class="mouth" d="M-1.9 2.2Q-.6 2.9 .3 2.6T2.2 1.4"/>`,
      open: `<path class="gob" d="M-1.9 2Q.2 2.4 2.1 1.4 1.9 3.6 0 3.6T-1.9 2Z"/><path class="tooth" d="M.7 2.1 1 3.05 1.35 1.9Z"/>` },
    { name: "two fangs", low: 3.55, half: 2.2, lift: 0,
      svg: `<path class="tooth" d="M-1.25 2.75-.95 3.5-.65 2.85ZM.65 2.85.95 3.5 1.25 2.75Z"/><path class="mouth" d="M-2 2.2Q0 3.6 2 2.2"/>`,
      open: `<path class="gob" d="M-2 2Q0 2.4 2 2 1.6 3.9 0 3.9T-2 2Z"/><path class="tooth" d="M-1.25 2.2-.95 2.95-.65 2.3ZM.65 2.3.95 2.95 1.25 2.2Z"/>` },
    { name: "toothy", low: 3.95, half: 2.4, lift: 0,
      svg: `<path class="grin" d="M-2.3 1.8H2.3L1.2 3.8H-1.2Z"/><path class="teeth" d="${teeth(-2, 2, 1.85, .7, 4)}M-.9 3.75-.55 3.1-.2 3.75ZM.2 3.75.55 3.1.9 3.75Z"/>`,
      open: `<path class="gob" d="M-2.3 1.6H2.3L1.3 4H-1.3Z"/><path class="teeth" d="${teeth(-2, 2, 1.65, .7, 4)}"/><ellipse class="tongue" cy="3.55" rx=".75" ry=".3"/>` },
    { name: "snaggle", low: 3.5, half: 2.3, lift: 0,
      svg: `<path class="mouth" d="M-2.1 1.9Q-.4 3.4 2.1 2.3"/><path class="tooth" d="M-1.15 2.75-.75 1.8-.35 2.95Z"/>`,
      open: `<path class="gob" d="M-2.1 1.9Q0 2.2 2.1 2.1 1.7 3.8 0 3.8T-2.1 1.9Z"/><path class="tooth" d="M-1.2 3.3-.8 2.35-.4 3.45Z"/>` },
  ];
  // Horns for some finished monsters (exactly three kinds: game.js picks among three). `needs`: points (relative to
  // the face) that must all lie inside the monster's own squares, so horns only appear where they fit.
  const extras = [
    { name: "devil horns", needs: [[-4.4, -6.8], [4.4, -6.8], [-1.6, -6.8], [1.6, -6.8], [-4.4, -3.4], [4.4, -3.4]],
      svg: c => [1, -1].map(s => `<path transform="scale(${s} 1)" d="M-1.6-3.2Q-1.6-5.6-3.9-6.7-3.2-4.8-3.6-3Z" fill="${c.deep}" stroke="${O}" stroke-width=".45" stroke-linejoin="round"/>`).join("") },
    { name: "nubs", needs: [[-3.4, -5.6], [3.4, -5.6], [-3.4, -3.4], [3.4, -3.4]],
      svg: c => [1, -1].map(s => `<path transform="scale(${s} 1)" d="M-1.6-3.2Q-1.9-4.6-3-5.5-2.8-4.2-3.1-3Z" fill="${c.deep}" stroke="${O}" stroke-width=".42" stroke-linejoin="round"/>`).join("") },
    { name: "swept horns", needs: [[-6.2, -6.2], [6.2, -6.2], [-1.6, -3.4], [1.6, -3.4], [-6.2, -3.4], [6.2, -3.4]],
      svg: c => [1, -1].map(s => `<path transform="scale(${s} 1)" d="M-1.5-3.3Q-3-5.8-6.2-6-4.4-4.9-3.6-3.1Z" fill="${c.deep}" stroke="${O}" stroke-width=".45" stroke-linejoin="round"/>`).join("") },
  ];

  // ---------- the monsters' bedroom: the board is the quilt on a bed, and somebody lives under it ----------
  const QUILT = "#6a3a32", STITCH = "#ea9a45", DARK = "#1a0f0c", WOOD = "#5a3d35", WOOD_LINE = "#4a312a", SILL = "#f6ebdd";
  const SKY = "#41609a", SKY_DEEP = "#35507f", MOON = "#f3d58a", SOCK = "#4a8a8e";
  const GOLD = "#d9a84a", GOLD_DEEP = "#a8782c", CURTAIN = "#c44a3b", CURTAIN_DEEP = "#9f3529", PILLOW = "#f3e0bb", PILLOW_2 = "#eed39e", FRAME = "#efe0c6";
  const UB = { fill: "#c44a3b", deep: "#9f3529", belly: "#d9705d" };   // the imp under the bed: brick red
  // The bed's front, w x h px, drawn under the quilt's drop: the scalloped hem, the two legs, the dark gap, and the
  // imp peeking out of it (two eyes that follow your finger, two clawed paws on the floor) with a lost sock.
  // The gap is its own little <svg>, so the imp and sock are cut off at its edges when they duck or hide.
  // With `bubble` the imp sits at the left and stays smaller: the tip is its speech bubble, to its right.
  function bedGeom(w, h, bubble) {
    const hem = Math.round(Math.min(16, Math.max(10, h * .2))), leg = Math.round(Math.min(22, Math.max(12, w * .045)));
    const gy = hem - 3, gh = h - gy - 6, k = Math.min(gh / 40, bubble ? Math.max(1.05, w / 420) : 1.7);
    return { hem, leg, gy, gh, k, mx: Math.round(bubble ? leg + 38 * k + 6 : w * .4), sx: Math.round(w - 2 * leg - 30 * k) };
  }
  const LF_DX = 54;   // the find's spot on the floor: this far right of his middle (his units), clear of his right paw
  function bed(w, h, bubble, find) {
    const { hem, leg, gy, gh, k, mx, sx } = bedGeom(w, h, bubble);
    const n = Math.max(4, Math.round(w / 26)), sw = w / n;
    let scal = ""; for (let i = 0; i < n; i++) scal += `a${(sw / 2).toFixed(2)} 5 0 0 1 ${(-sw).toFixed(2)} 0`;
    return `<svg class="bed-art" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
      `<rect x="${leg - 2}" y="${gy}" width="${w - 2 * leg + 4}" height="${gh}" fill="${DARK}"/>` +
      `<svg x="${leg}" y="${gy}" width="${w - 2 * leg}" height="${gh}" viewBox="0 0 ${w - 2 * leg} ${gh}">` +
        `<g transform="translate(${sx} ${gh}) scale(${k.toFixed(3)})"><g class="ub-sock"><rect x="-20" y="-30" width="40" height="32" fill="${DARK}" opacity="0"/>` +
          `<path d="M-6-25h11v13.5l6.2 3.6a5.6 5.6 0 0 1-2.8 10.4H-.2a5.8 5.8 0 0 1-5.8-5.8Z" fill="#f4ecdc" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
          `<path d="M-6-25h11v5.5H-6Z" fill="${SOCK}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M6.4 2.4a5 5 0 0 0 4.4-8.6l-2.5 3.6Z" fill="${SOCK}"/></g></g>` +
        // resting, he is his own full drawing (as in the win), sunk so only his head shows above the floor
        `<g transform="translate(${mx - leg} ${gh}) scale(${k.toFixed(3)})"><g class="ub-mon"><g class="ub-bob"><g transform="translate(0 44)">${lfMonster({ rest: true })}</g></g></g></g>` +
        `<g transform="translate(${mx - leg} ${gh}) scale(${k.toFixed(3)})"><g class="ub-lf"></g></g>` +
      `</svg>` +
      `<g transform="translate(${mx} ${h - 6}) scale(${k.toFixed(3)})"><g class="ub-paws">${lfPaw(-25)}${lfPaw(25)}</g><g class="ub-lfp"></g></g>` +
      // what he found on his last win, left on the floor beside him (lfSpot)
      (find ? `<g class="ub-find" transform="translate(${(mx + LF_DX * k).toFixed(1)} ${(h - 6 + 3 * k).toFixed(1)}) scale(${(1.1 * k).toFixed(3)})">${findSvg(find)}</g>` : "") +
      [0, 1].map(i => { const x = i ? w - leg - 2 : 2; return `<rect x="${x}" y="${gy - 4}" width="${leg}" height="${h - gy + 2.6}" rx="4" fill="${WOOD}" stroke="${O}" stroke-width="2.4"/><path d="M${x + leg * .32} ${gy + 9}V${h - 7}" stroke="${WOOD_LINE}" stroke-width="2" stroke-linecap="round"/><rect x="${x + 1.2}" y="${gy + 1}" width="${leg - 2.4}" height="4.4" rx="1.6" fill="${GOLD}" stroke="${O}" stroke-width="1.6"/>`; }).join("") +
      `<path d="M1.5 -3H${w - 1.5}V${hem - 5}${scal}Z" fill="${QUILT}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<path d="M8 ${hem - 8.5}H${w - 8}" stroke="${GOLD}" stroke-width="1.8" stroke-dasharray="5 4" stroke-linecap="round"/>` +
      `<rect class="ub-hit" x="${mx - 40 * k}" y="${gy}" width="${80 * k}" height="${h - gy}" fill="#fff" opacity="0"/>` +
      `<rect class="sock-hit" x="${sx + leg - 20 * k}" y="${gy}" width="${40 * k}" height="${h - gy}" fill="#fff" opacity="0"/>` +
      `</svg>`;
  }
  // ---------- "Lost and found" (Jaime's pick C, 2026-12-27): after the win, the monster under the bed rummages, finds
  // something lost from another arcade game, shows it off, leaves it by the bed and dives back under ----------
  // Each find is drawn standing on y = 0 (its bottom at about y 1), centred on x = 0, about 26 tall: one per game.
  const FINDS = (() => {
    const s = `stroke="${O}" stroke-linejoin="round"`;
    const golf = `<circle cy="-11" r="10.5" fill="#fffaf2"/><path d="M-9.4-6.3A10.5 10.5 0 0 0 9.4-6.3 13 13 0 0 1-9.4-6.3Z" fill="#e6ddd0"/>` +
      `<g fill="#d9cfc0"><circle cx="-2.6" cy="-14.9" r="1.2"/><circle cx="2.6" cy="-13.6" r="1.2"/><circle cx="-1.3" cy="-9.7" r="1.2"/><circle cx="-6.4" cy="-11.6" r="1.2"/><circle cx="5.8" cy="-8.8" r="1.2"/><circle cx="1.4" cy="-18.4" r="1.1"/></g>` +
      `<circle cy="-11" r="10.5" fill="none" ${s} stroke-width="2"/>`;
    // Sock Drawer's sky-hearts sock (its own drawing, a little smaller), face and all
    const heart = (x, y) => `<path transform="translate(${x} ${y}) scale(1.3)" d="M0 1.6C-2.6-.2-2.2-2.6-.8-2.6-.2-2.6 0-2 0-1.6 0-2 .2-2.6.8-2.6 2.2-2.6 2.6-.2 0 1.6Z" fill="#fff"/>`;
    const SOCKP = "M12 6C12 4 14 3 16 3H26C28 3 29 4 29 6V21C29 24 31 25 34 25.5 37.5 26 39 29 39 31.5 39 35.5 36 37.5 31.5 37.5H18C13.5 37.5 11 34.5 11 30V6Z";
    const sock = `<g transform="scale(.72) translate(-25 -37.5)"><path d="${SOCKP}" fill="#6fb9ec"/>` +
      `<path d="M12 6C12 4 14 3 16 3H26C28 3 29 4 29 6V10H12Z" fill="#fff"/><path d="M14.6 4.6V9M18 4.6V9M21.4 4.6V9M24.8 4.6V9" stroke="#bcdcf2" stroke-width="1.3" stroke-linecap="round"/>` +
      `<path d="M11 30.2C14 30.6 16 33.2 16.4 37.5H18C13.5 37.5 11 34.5 11 30.2Z" fill="#fff"/><path d="M32.6 25.2C37.5 26 39 29 39 31.5 39 35.5 36 37.5 31.5 37.5H29.5C32 34.5 33 30 32.6 25.2Z" fill="#fff"/>` +
      heart(18, 29) + heart(26.6, 32.6) +
      `<path d="${SOCKP}" fill="none" ${s} stroke-width="2.7"/><path d="M12 10H29" ${s} stroke-width="2"/>` +
      `<circle cx="16.6" cy="15.6" r="1.6" fill="${O}"/><circle cx="23.4" cy="15.6" r="1.6" fill="${O}"/><ellipse cx="14.2" cy="18.6" rx="1.8" ry="1.1" fill="#ffb0c0"/><ellipse cx="25.8" cy="18.6" rx="1.8" ry="1.1" fill="#ffb0c0"/>` +
      `<path d="M18.6 18q1.4 1.5 2.8 0" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/></g>`;
    const seed = `<g transform="translate(0 -11.5) rotate(16) scale(1.32)"><path d="M0-9.5C5.4-5 5.4 5 0 9.5-5.4 5-5.4-5 0-9.5Z" fill="#6e625c" ${s} stroke-width="1.6"/>` +
      `<path d="M-1.9-6.2V6.4M1.9-6.2V6.4" stroke="#efe5d6" stroke-width="1.1" stroke-linecap="round"/></g>`;
    const PINP = "M8 1C10.7 1 12.2 3.2 12.2 5.7 12.2 8.3 10.9 9.9 10.9 12.2 10.9 16.2 15 20 15 28 15 33 13.6 37 12.4 39H3.6C2.4 37 1 33 1 28 1 20 5.1 16.2 5.1 12.2 5.1 9.9 3.8 8.3 3.8 5.7 3.8 3.2 5.3 1 8 1Z";
    const pin = `<g transform="translate(-5.4 -26) scale(.68)"><path d="${PINP}" fill="#fffaf3"/>` +
      `<path d="M11.4 16.4C13.6 19.4 14.2 23.4 14.2 28 14.2 32.4 13 36 12 38.4H10.4C11.4 35 12 31.6 12 28 12 23.4 11.8 19.4 11.4 16.4Z" fill="#f1e3c8"/>` +
      `<path d="M5 10.4H11V13.8H5Z" fill="#f0745c"/><path d="${PINP}" fill="none" ${s} stroke-width="2.9"/></g>`;
    // Hoodoo Digs' ammonite: a ribbed coil
    const amm = (() => {
      const cx = 0, cy = -12, R = 12.2; let ribs = "", sp = "";
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), b = a + .22;
        ribs += `M${(cx + c * 8.2).toFixed(2)} ${(cy + sn * 8.2).toFixed(2)}Q${(cx + Math.cos(a + .1) * 10.4).toFixed(2)} ${(cy + Math.sin(a + .1) * 10.4).toFixed(2)} ${(cx + Math.cos(b) * 11.6).toFixed(2)} ${(cy + Math.sin(b) * 11.6).toFixed(2)}`; }
      for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * Math.PI * 2 * 2.1 + 1, r = 1.2 + t * 7; sp += `${i ? "L" : "M"}${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`; }
      return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#efd6a6"/><path d="M-8.6-3.4A12.2 12.2 0 0 0 10.6-18 14 14 0 0 1-8.6-3.4Z" fill="#ddb983"/>` +
        `<path d="${ribs}" fill="none" stroke="#c99d63" stroke-width="1.15" stroke-linecap="round"/><path d="${sp}" fill="none" stroke="#a47546" stroke-width="1.7" stroke-linecap="round"/>` +
        `<circle cx="${cx}" cy="${cy}" r="1.5" fill="#c49660"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" ${s} stroke-width="2"/>`;
    })();
    // Hive Five's honey letter tile (a pointy-top hexagon)
    const hex = [0, 1, 2, 3, 4, 5].map(i => { const a = (60 * i - 90) * Math.PI / 180; return `${(12.6 * Math.cos(a)).toFixed(2)} ${(-12.6 + 12.6 * Math.sin(a)).toFixed(2)}`; });
    const tile = `<path d="M${hex.join("L")}Z" fill="#ee8a3c" ${s} stroke-width="2.2"/><text x="0" y="-7.4" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="15" fill="#4a3426">M</text>`;
    // Trail Ride's horseshoe, open end up for luck
    const shoe = `<path d="M-8.4-24C-9.8-10-6-1.6 0-1.6S9.8-10 8.4-24" fill="none" stroke="${O}" stroke-width="7.4" stroke-linecap="round"/>` +
      `<path d="M-8.4-24C-9.8-10-6-1.6 0-1.6S9.8-10 8.4-24" fill="none" stroke="#cfd8e3" stroke-width="3.4" stroke-linecap="round"/>` +
      `<g fill="${O}"><circle cx="-8.3" cy="-16" r=".85"/><circle cx="-6.6" cy="-8.6" r=".85"/><circle cx="6.6" cy="-8.6" r=".85"/><circle cx="8.3" cy="-16" r=".85"/></g>`;
    // Snug Lunch's onigiri, face and nori
    const oni = `<g transform="translate(-14 -24.6) scale(.7)"><path d="M20 5.5C25 5.5 34.5 22 34.5 28 34.5 33 30 35 20 35 10 35 5.5 33 5.5 28 5.5 22 15 5.5 20 5.5Z" fill="#fffaf3" ${s} stroke-width="2.9"/>` +
      `<path d="M12.5 26H27.5V35H12.5Z" fill="#4f6b4a" ${s} stroke-width="2.7"/><ellipse cx="15" cy="21" rx="1.5" ry="1.8" fill="${O}"/><ellipse cx="25" cy="21" rx="1.5" ry="1.8" fill="${O}"/>` +
      `<ellipse cx="12.2" cy="23.6" rx="2" ry="1.2" fill="#ffb0c0"/><ellipse cx="27.8" cy="23.6" rx="2" ry="1.2" fill="#ffb0c0"/><path d="M18.4 23.2Q20 25 21.6 23.2" fill="none" stroke="${O}" stroke-width="1.7" stroke-linecap="round"/></g>`;
    // Fish Tanks' fan shell
    const shell = `<path d="M-4.2-2L-5.6 1.4H5.6L4.2-2Z" fill="#ffc9b8" ${s} stroke-width="1.9"/><path d="M-13-2A13 13 0 0 1 13-2Z" fill="#ffc9b8" ${s} stroke-width="2"/>` +
      `<path d="M0-2V-12.4M0-2L-7.4-10.4M0-2L7.4-10.4M0-2L-11-6.4M0-2L11-6.4" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>`;
    // Spot of Tea's teacup (Rosie's, red rim and mint wave) on its saucer
    const BOWL = "M-17-14H17C17 1 10 10 0 10-10 10-17 1-17-14Z";
    const cup = `<g transform="translate(-.8 -8.2) scale(.58)"><path d="M14-10C26-11 26 4 12 4" fill="none" stroke="${O}" stroke-width="7.6" stroke-linecap="round"/><path d="M14-10C26-11 26 4 12 4" fill="none" stroke="#fff6ea" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="${BOWL}" fill="#fff6ea"/><path d="M-16.6-11.4H16.6" stroke="#ee6a6a" stroke-width="3.6"/><path d="M-15.2 1Q-11.4-2.2-7.6 1T0 1 7.6 1 15.2 1" fill="none" stroke="#9fd8a8" stroke-width="3.4" stroke-linecap="round"/>` +
      `<path d="${BOWL}" fill="none" ${s} stroke-width="3.4"/><path d="M-23 10C-12 16 12 16 23 10 19 6-19 6-23 10Z" fill="#ee6a6a" ${s} stroke-width="3.2"/></g>`;
    // a cat's-eye marble for the Marble Run that's on its way
    const marble = `<circle cy="-11" r="10.5" fill="#bfe6f2"/><path d="M-8.4-6.4C-4.6-4.6-3.4-12.6 0-12.6S4.8-15.8 8.4-15.6C5.4-12.4 4.4-8.8 0-9.2S-4.6-5-8.4-6.4Z" fill="#f08a5d" ${s} stroke-width="1.3"/>` +
      `<path d="M-6-6.6C-3.4-6.4-2.6-11 0-10.9S4.2-13.6 6.4-14.4" fill="none" stroke="#3f8fc9" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="-4.6" cy="-15.6" rx="2.2" ry="1.3" transform="rotate(-35 -4.6 -15.6)" fill="#fffdf8"/>` +
      `<circle cy="-11" r="10.5" fill="none" ${s} stroke-width="2"/>`;
    return [
      { id: "golf", name: "a Teeny Golf ball", svg: golf },
      { id: "sock", name: "a sock from the Sock Drawer", svg: sock },
      { id: "onigiri", name: "a Snug Lunch onigiri", svg: oni },
      { id: "marble", name: "a cat's-eye marble", svg: marble },
      { id: "ammonite", name: "a Hoodoo Digs ammonite", svg: amm },
      { id: "teacup", name: "a little teacup", svg: cup },
      { id: "pin", name: "a Roly Poly Lanes pin", svg: pin },
      { id: "shell", name: "a Fish Tanks shell", svg: shell },
      { id: "horseshoe", name: "a Trail Ride horseshoe", svg: shoe },
      { id: "tile", name: "a Hive Five letter tile", svg: tile },
      { id: "seed", name: "a Hamster Tubes seed", svg: seed },
    ];
  })();
  const findSvg = (id) => { const f = FINDS.find(x => x.id === id) || FINDS[0]; return `<g class="find">${f.svg}</g>`; };

  // the imp under the bed, whole: ground at y = 0, his eyes at (+-13, -68), 72 wide (the body, arms and feet keep
  // the lost-and-found storyboard's sizes, so the win's poses and timing are unchanged).
  // p: { aL, aR (arm angles: 0 down, 90 straight out, 170 nearly up, negative = across the belly), eye (open, sparkle,
  // happy), lx, ly (where he looks), mouth (smile, open, wide), sx, sy, lean, front (drawn over the belly, under the
  // arms), hand (drawn last), rest (his resting drawing under the bed: eyes in .ub-eye, pupils in .ub-look) }
  const G = UB.fill, GD = UB.deep, L = 21, EX = 13, EY = -68;
  const claws = (y) => `<path d="M-5.2 ${y}l-.9 3.6 2.6-2.4ZM-.9 ${y + .6} 0 ${y + 4.2}l.9-3.6ZM5.2 ${y}l.9 3.6-2.6-2.4Z" fill="${W}" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>`;
  const lfArm = (side, a) => `<g transform="translate(${side * 29} -40) rotate(${(-side * a).toFixed(1)})">` +
    `<path d="M-7.5 0a7.5 7.5 0 0 1 15 0V${L}a7.5 7.5 0 0 1-15 0Z" fill="${G}" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/>` +
    `${claws(L + 4.4)}</g>`;
  const lfTip = (side, a) => { const r = a * Math.PI / 180; return [side * 29 + side * L * Math.sin(r), -40 + L * Math.cos(r)]; };
  function lfEye(e, lx = 0, ly = 0, rest) {
    if (e === "happy") return [-1, 1].map(s => `<path d="M${s * EX - 7.5} ${EY + 3}q7.5-9.5 15 0" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`).join("");
    const sp = e === "sparkle", r = sp ? 9.6 : 9, pr = sp ? 4.6 : 3.9;
    const whites = [-1, 1].map(s => `<circle cx="${s * EX}" cy="${EY}" r="${r}" fill="${W}" stroke="${O}" stroke-width="2.3"/>`).join("");
    let pupils = [-1, 1].map(s => `<circle cx="${(s * EX + lx * .75).toFixed(2)}" cy="${(EY + 2 + ly * .75).toFixed(2)}" r="${pr}" fill="${O}"/>`).join("");
    if (sp) pupils += [-1, 1].map(s => `<circle cx="${(s * EX + lx * .75 - 1.8).toFixed(2)}" cy="${(EY - .2 + ly * .75).toFixed(2)}" r="1.8" fill="${W}"/>`).join("");
    // sly lids, sloping down toward his nose (none when he's thrilled with his find)
    const lids = sp ? "" : `<path${rest ? ` class="ub-lid"` : ""} d="${lfLids(0, r)}" fill="${G}" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/>`;
    return rest ? `<g class="ub-eye">${whites}<g class="ub-look">${pupils}</g>${lids}</g>` : whites + pupils + lids;
  }
  // both sly lids; u (0..1) lifts them as he looks up at your finger (the same slope, a smaller cap), the way real
  // eyes open when they look up, so his pupils never vanish under them. u = 0 is his usual look.
  function lfLids(u = 0, r = 9) {
    const m = 287, h = (162 - 66 * u) / 2;
    return seg(-EX, EY, r, m - h, m + h) + seg(EX, EY, r, 180 - m - h, 180 - m + h);
  }
  function lfMouth(m) {
    if (m === "open") return `<path d="M-9-55Q0-52 9-55 7-44 0-44T-9-55Z" fill="${O}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><ellipse cy="-47" rx="3.6" ry="1.6" fill="#e0707a"/><path d="${teeth(-7, 7, -54, 3, 4)}" fill="${W}"/>`;
    if (m === "wide") return `<path d="M-11-56Q0-53 11-56 9-41 0-41T-11-56Z" fill="${O}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><ellipse cy="-45" rx="4.6" ry="2" fill="#e0707a"/><path d="${teeth(-8.5, 8.5, -55, 3.4, 5)}" fill="${W}"/>`;
    // the resting grin: a cheshire crescent of sharp teeth
    return `<path d="M-12-56Q0-51 12-56 8-46 0-46T-12-56Z" fill="${O}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><path d="${teeth(-9, 9, -53.6, 3.6, 6)}" fill="${W}"/>`;
  }
  // devil horns, low on the sides of his head (so they still peek out while he waits under the bed)
  const horns = [-1, 1].map(s => `<path transform="scale(${s} 1)" d="M-22-88Q-26-102-42-104-32-96-34-82Z" fill="${GD}" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/>`).join("");
  function lfMonster(p) {
    const q = Object.assign({ aL: 12, aR: 12, eye: "open", lx: 0, ly: 0, mouth: "smile", sx: 1, sy: 1, lean: 0, front: "", hand: "" }, p);
    const body = `<path d="M-36-60a36 36 0 0 1 72 0V-27Q36-6 0-6T-36-27Z" fill="${G}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
    const feet = [-1, 1].map(s => `<ellipse cx="${s * 15}" cy="-4.5" rx="11" ry="6.8" fill="${G}" stroke="${O}" stroke-width="2.3"/>` +
      `<g transform="translate(${s * 15} -4)">${claws(1)}</g>`).join("");
    const face = `<ellipse cx="0" cy="-23" rx="20" ry="12.5" fill="${UB.belly}"/>` + lfEye(q.eye, q.lx, q.ly, q.rest) + lfMouth(q.mouth);
    if (q.rest) return horns + body + face;
    return `<g transform="rotate(${q.lean.toFixed(1)}) scale(${q.sx.toFixed(3)} ${q.sy.toFixed(3)})">${feet}${horns}${body}${face}${q.front}${lfArm(-1, q.aL)}${q.hand ? "" : lfArm(1, q.aR)}${q.hand}</g>`;
  }
  // his paws in the gap (the gap's own units: floor at 0, as .ub-mon)
  const lfPaw = (x, y = 0) => `<g transform="translate(${x} ${y})"><path d="M-9.5 4.5v-6a9.5 8 0 0 1 19 0v6Z" fill="${G}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>${claws(-4.6)}</g>`;
  const lfUpPaw = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-5.5 12V-2h11V12Z" fill="${G}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><circle cy="-6" r="9" fill="${G}" stroke="${O}" stroke-width="2.2"/><g transform="rotate(180 0 -13)">${claws(-12.6)}</g></g>`;
  const lfStar = (x, y, r, c = "#f3d58a") => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r / 10).toFixed(3)})" d="M0-10q1.6 8.4 10 10-8.4 1.6-10 10-1.6-8.4-10-10 8.4-1.6 10-10Z" fill="${c === "#ffcdbd" ? "#f5cfa3" : c}" stroke="${O}" stroke-width="${(16 / r).toFixed(2)}" stroke-linejoin="round"/>`;
  const lfTicks = (x, y, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" stroke="${STITCH}" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M0-9v-6M8-6l4-4M-8-6l-4-4"/></g>`;
  const lfPuff = (x, y, s) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})" d="M-13 4a6 6 0 0 1 3-10 8 8 0 0 1 15-2 6 6 0 0 1 8 7 4 4 0 0 1 0 5Z" fill="#f4ecdc" stroke="${O}" stroke-width="${(2.2 / Math.max(s, .3)).toFixed(2)}" stroke-linejoin="round"/>`;
  const lf = { FINDS, findSvg, DX: LF_DX, monster: lfMonster, arm: lfArm, tip: lfTip, eye: lfEye, lids: lfLids, paw: lfPaw, upPaw: lfUpPaw, star: lfStar, ticks: lfTicks, puff: lfPuff };

  // the bedroom window: night outside, a crescent moon and three stars, brick curtains tied back with gold
  const curtain = (sx) => `<g transform="translate(30 0) scale(${sx} 1) translate(-30 0)"><path d="M5 5H19Q17 18 12 30Q16 34 15 44Q12 55 5 60Z" fill="${CURTAIN}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M10 9Q10 20 8 30M9 38Q10 48 8 56" stroke="${CURTAIN_DEEP}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
    `<rect x="5" y="31" width="12" height="4.6" rx="2.3" fill="${GOLD}" stroke="${O}" stroke-width="1.6"/></g>`;
  const windowArt = () => `<svg class="wa-window" viewBox="0 0 60 76" aria-hidden="true">` +
    `<rect x="6" y="6" width="48" height="58" rx="5" fill="${FRAME}" stroke="${O}" stroke-width="2.4"/><rect x="11" y="11" width="38" height="48" rx="2.5" fill="${SKY}" stroke="${O}" stroke-width="2"/>` +
    `<path d="M12 50q8-5 15-1t21-2V58H12Z" fill="${SKY_DEEP}"/>` +
    `<circle cx="35" cy="24" r="7.5" fill="${MOON}"/><circle cx="31.8" cy="21.8" r="6.5" fill="${SKY}"/>` +
    `<path d="M22 19l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9ZM38 44l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8ZM24 47l.6 1.3 1.3.6-1.3.6-.6 1.3-.6-1.3-1.3-.6 1.3-.6Z" fill="${MOON}"/>` +
    `<path d="M30 11v48M11 35h38" stroke="${FRAME}" stroke-width="3.6"/><path d="M28.2 11v48M31.8 11v48M11 33.2h38M11 36.8h38" stroke="${O}" stroke-width="1.1"/>` +
    curtain(1) + curtain(-1) +
    `<rect x="2" y="2" width="56" height="4.4" rx="2.2" fill="${GOLD}" stroke="${O}" stroke-width="1.8"/>` +
    `<rect x="2.5" y="63" width="55" height="8" rx="3" fill="${SILL}" stroke="${O}" stroke-width="2.4"/></svg>`;
  // The headboard, w x h px, standing behind the top of the board (the quilt): two posts with gold knobs, an arched
  // panel with a gold moon, and two pillows peeking over the quilt's top edge. It sits behind the board, so its bottom
  // (and the pillows' lower halves) are hidden by the quilt.
  // Where the space above the middle is tight (h < 34), it is a slim rail between two posts, and the posts may rise to
  // ph at the corners, where nothing sits above them.
  function headboard(w, h, ph = h) {
    h = Math.max(0, h); const slim = h < 34; if (slim) { if (ph < 12) return ""; } else ph = h;
    const H = ph + 14, pw = Math.round(Math.min(16, Math.max(10, w * .04))), kr = slim ? Math.min(pw * .62, ph * .3) : pw * .62, top = kr * 1.6, pt = Math.min(top + 3, h * .4), mid = w / 2;
    const post = (x) => `<rect x="${x}" y="${top}" width="${pw}" height="${H - top + 2}" rx="3" fill="${WOOD}" stroke="${O}" stroke-width="2.4"/>` +
      `<path d="M${x + pw * .32} ${top + 6}V${H}" stroke="${WOOD_LINE}" stroke-width="1.8" stroke-linecap="round"/>` +
      `<circle cx="${x + pw / 2}" cy="${top - kr * .4}" r="${kr}" fill="${GOLD}" stroke="${O}" stroke-width="2"/><path d="M${x + pw / 2 - kr * .45} ${top - kr * .75}a${kr * .5} ${kr * .5} 0 0 1 ${kr * .5}-${kr * .3}" stroke="#f3d58a" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
    const a = pw - 1, b = w - pw + 1, py = pt, rise = Math.min(12, h * .18);
    if (slim) { const ry = h >= 8 ? ph - h * .55 : H;
      return `<svg class="headboard-art" width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" aria-hidden="true">` +
        (ry < H ? `<rect x="${a}" y="${ry}" width="${b - a}" height="${H - ry}" fill="${WOOD}" stroke="${O}" stroke-width="2.2"/>` +
        `<path d="M${a + 6} ${ry + 4}H${b - 6}" stroke="${WOOD_LINE}" stroke-width="1.6" stroke-linecap="round"/>` : "") + post(0) + post(w - pw) + `</svg>`; }
    let o = `<svg class="headboard-art" width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" aria-hidden="true">` +
      `<path d="M${a} ${H}V${py + rise}C${a + w * .18} ${py + rise} ${mid - w * .16} ${py} ${mid} ${py}S${b - w * .18} ${py + rise} ${b} ${py + rise}V${H}Z" fill="${WOOD}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M${a + 9} ${H}V${py + rise + 8}C${a + w * .2} ${py + rise + 8} ${mid - w * .15} ${py + 7} ${mid} ${py + 7}S${b - w * .2} ${py + rise + 8} ${b - 9} ${py + rise + 8}V${H}" fill="none" stroke="${WOOD_LINE}" stroke-width="2" stroke-linejoin="round"/>`;
    const plh = Math.min(38, Math.max(20, h * .58)), pwid = Math.min(w * .36, 150), py2 = H - plh + 2;
    const room = py2 - (py + 8);   // the panel's height between its top trim and the pillows' tops
    if (room > 16) { const r = Math.min(10, (room - 4) / 2.1), cy = py + 8 + room / 2;
      o += `<circle cx="${mid}" cy="${cy}" r="${r}" fill="${GOLD}" stroke="${O}" stroke-width="1.8"/><circle cx="${mid - r * .42}" cy="${cy - r * .3}" r="${r * .84}" fill="${WOOD}"/>` +
        [[-1, 2.6], [1, 2]].map(([sx, k]) => `<path transform="translate(${mid + sx * (r * 2.6)} ${cy + (sx < 0 ? -r * .2 : r * .35)}) scale(${(k * .9).toFixed(2)})" d="M0-2.4l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7Z" fill="${GOLD}"/>`).join(""); }
    o += post(0) + post(w - pw);
    // two pillows, their tops peeking over the quilt
    o += [[mid - pwid - 6, PILLOW], [mid + 6, PILLOW_2]].map(([x, c]) => `<path d="M${x + 6} ${py2 + 3}Q${x + pwid / 2} ${py2 - 3} ${x + pwid - 6} ${py2 + 3}Q${x + pwid + 2} ${py2 + plh / 2} ${x + pwid - 4} ${py2 + plh}H${x + 4}Q${x - 2} ${py2 + plh / 2} ${x + 6} ${py2 + 3}Z" fill="${c}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="M${x + 12} ${py2 + 7}Q${x + pwid / 2} ${py2 + 3} ${x + pwid - 12} ${py2 + 7}" stroke="${c === PILLOW ? "#e0c999" : "#dcb97c"}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`).join("");
    return o + `</svg>`;
  }
  // fireflies drifting on the wall: flat little beetles with a gold tail (no glow), slowly blinking
  const fireflies = () => [[6, 24, 0, ""], [94, 30, 1.7, ""], [5, 62, 3.1, " ff-wide"], [95, 66, .9, " ff-wide"]].map(([x, y, d, c]) =>
    `<svg class="ff${c}" style="left:${x}%;top:${y}%;animation-delay:-${d}s" viewBox="-10 -12 20 24" aria-hidden="true">` +
    `<circle class="ff-tail" cy="5" r="5.6" fill="#d3d97a" stroke="${O}" stroke-width="1.3"/>` +
    `<path d="M0-6.5C-5-6.5-6.2-1.5-5.4 2.6-4.6 4.4-2 4.6 0 3.4 2 4.6 4.6 4.4 5.4 2.6 6.2-1.5 5-6.5 0-6.5Z" fill="#4a3a4e" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path d="M0-6v9" stroke="${O}" stroke-width="1"/><circle cy="-8.4" r="2.6" fill="#4a3a4e" stroke="${O}" stroke-width="1.3"/>` +
    `<path d="M-1.2-10.5Q-2.6-13-4-12.6M1.2-10.5Q2.6-13 4-12.6" stroke="${O}" stroke-width="1" fill="none" stroke-linecap="round"/></svg>`).join("");
  // a small imp head (title plate, win card, favicon, portrait): drawn round (0, 0) = the middle of its bottom edge, 72 wide
  const head = (c, blink) => [1, -1].map(s => `<path transform="scale(${s} 1)" d="M-14-40Q-14-48-26-53-22-46-24-38Z" fill="${c.deep}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`).join("") +
    `<path d="M-36 6V-20a36 24 0 0 1 72 0V6Z" fill="${c.fill}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<g class="${blink ? "eye-blink" : ""}">${[-13, 13].map(x => `<circle cx="${x}" cy="-27" r="8.4" fill="${W}" stroke="${O}" stroke-width="2.2"/>`).join("")}` +
    `${[-13, 13].map(x => `<circle cx="${x}" cy="-26" r="3.6" fill="${O}"/>`).join("")}` +
    `<path d="${seg(-13, -27, 8.4, 206, 8) + seg(13, -27, 8.4, 172, 334)}" fill="${c.fill}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/></g>` +
    `<path d="M-17-12H17Q12-1 0-1T-17-12Z" fill="${O}"/><path d="${teeth(-15, 15, -12, 4.4, 7)}" fill="${W}"/>`;
  const small = (c) => `<g class="bob"><g transform="translate(22 33.4) scale(.4)">${head(c, true)}</g></g>`;
  // the family portrait: three tiny imps from the puzzle just solved
  const portrait = (cols) => { const c = (cols && cols.length ? cols : [0, 1, 2]).map(i => colours[i % colours.length]); while (c.length < 3) c.push(c[c.length - 1]);
    const mini = (cc, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s * .3})">${head(cc)}</g>`;
    return `<svg class="wa-portrait" viewBox="0 0 84 66" aria-hidden="true"><path d="M42 3v6" stroke="${O}" stroke-width="2" stroke-linecap="round"/>` +
    `<rect x="4" y="8" width="76" height="54" rx="5" fill="${GOLD}" stroke="${O}" stroke-width="2.4"/><rect x="8" y="12" width="68" height="46" rx="3" fill="none" stroke="${GOLD_DEEP}" stroke-width="1.6"/>` +
    `<rect x="12" y="16" width="60" height="38" rx="2" fill="${SILL}" stroke="${O}" stroke-width="1.8"/>` +
    mini(c[1], 27, 52, .82) + mini(c[2], 57, 52, .82) + mini(c[0], 42, 53, 1) + `</svg>`; };
  // a few clawed footprints across the floorboards, in the outline colour (the floor fades them down)
  const prints = () => { const toe = (x, y) => `<path d="M${x - 2} ${y + 2}l2-5.5 2 5.5Z"/>`, one = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="7" ry="8.5"/>${toe(-7, -11)}${toe(0, -13.5)}${toe(7, -11)}</g>`;
    return `<svg class="prints" viewBox="0 0 150 60" aria-hidden="true"><g fill="${O}">${one(16, 40, 72)}${one(50, 20, 78)}${one(88, 42, 70)}${one(124, 22, 80)}</g></svg>`; };

  return {
    name: "Many Monsters",
    room: { bed, bedGeom, windowArt, portrait, prints, headboard, fireflies, quilt: QUILT, lf },
    tag: "a spin-symmetry puzzle",
    colours,
    textures,
    outline: O,
    words: {
      winTitle: "Monsters made!",
      winSubs: ["Every monster is in one piece.", "A whole gang of grinning imps.", "Fur, scales and spines all round.", "Not a square left over."],
      startTip: "Tap a monster's face to choose it, then tap or drag over empty squares to make it bigger.",
    },
    eyes, mouths, extras,
    ornament() { return `<svg viewBox="0 0 44 36" aria-hidden="true" style="overflow:visible">${small(UB)}</svg>`; },
    ribbonArt() { return `<svg viewBox="0 0 44 36" aria-hidden="true" style="overflow:visible">${small(colours[3])}</svg>`; },
    favicon: "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -4 44 40">${small(UB)}</svg>`),
  };
})();
