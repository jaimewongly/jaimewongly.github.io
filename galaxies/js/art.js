// All the look-and-words of the theme, in one place: one-eyed blob monsters (Jaime's pick, theme C).
// House style: flat fills, the warm brown outline, dot pupils and pink cheeks; no gradients or gloss.
// The game's name lives here once (also update <title> and the og tags in index.html if it changes).
window.THEME = (() => {
  "use strict";
  const O = "#7a4e32";

  // each monster colour: its fill once finished, a light tint while it's being painted, and a deeper shade for the win textures
  const colours = [
    { fill: "#c5e8a6", light: "#d9efc4", deep: "#a2d47d" },   // green
    { fill: "#bfe0f5", light: "#d7ebf8", deep: "#93c7ea" },   // sky blue (was lavender)
    { fill: "#ffd2a8", light: "#ffdcbc", deep: "#f6b37c" },   // peach
    { fill: "#b5e5da", light: "#cbede4", deep: "#8bcfbe" },   // mint
    { fill: "#fbe7a0", light: "#fcedb4", deep: "#efcf66" },   // lemon
    { fill: "#ffb7a1", light: "#ffcdbd", deep: "#f39277" },   // coral (was pink)
  ];

  // the win textures (Jaime's picks: no spots or freckles), drawn as repeating flat patterns in the deeper shade (board units: one square is 10)
  const textures = [
    (c) => `<pattern id="ID" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="${c.fill}"/><rect width="2.3" height="6" fill="${c.deep}"/></pattern>`,   // stripes
    (c) => `<pattern id="ID" width="6" height="5" patternUnits="userSpaceOnUse"><rect width="6" height="5" fill="${c.fill}"/><path d="M0 5a3 3 0 0 1 6 0M-3 2.5a3 3 0 0 1 6 0M3 2.5a3 3 0 0 1 6 0" fill="none" stroke="${c.deep}" stroke-width=".6"/></pattern>`,   // scales
    (c) => `<pattern id="ID" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${c.fill}"/><path d="M.9 3.4l.8-1.5.8 1.5M3.9 6.2l.8-1.5.8 1.5" fill="none" stroke="${c.deep}" stroke-width=".55" stroke-linecap="round" stroke-linejoin="round"/></pattern>`,   // fur tufts
    (c) => `<pattern id="ID" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="${c.fill}"/><path d="M2.4 2.8c-.6-.9-2-.4-1.8.6.2.8 1.8 1.8 1.8 1.8s1.6-1 1.8-1.8c.2-1-1.2-1.5-1.8-.6ZM6.9 7.3c-.6-.9-2-.4-1.8.6.2.8 1.8 1.8 1.8 1.8s1.6-1 1.8-1.8c.2-1-1.2-1.5-1.8-.6Z" fill="${c.deep}"/></pattern>`,   // hearts
    (c) => `<pattern id="ID" width="8" height="7" patternUnits="userSpaceOnUse"><rect width="8" height="7" fill="${c.fill}"/><path d="M0 2.2l2 2 2-2 2 2 2-2v2.3l-2 2-2-2-2 2-2-2Z" fill="${c.deep}"/></pattern>`,   // zigzag stripes
    (c) => `<pattern id="ID" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${c.fill}"/><path d="M1.5.6q1.3 1.6 0 3.4M5.5 4.6q1.3 1.6 0 3.4M3.4 1.8q1.1 1.4 0 2.9M7.4 5.8q1.1 1.4 0 2.9" fill="none" stroke="${c.deep}" stroke-width=".7" stroke-linecap="round"/></pattern>`,   // shaggy fur
    (c) => `<pattern id="ID" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="${c.fill}"/><path d="M-.2 3.4l1.3-1.3 1.4 1.3 1.3-1.3 1.4 1.3" fill="none" stroke="${c.deep}" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/></pattern>`,   // zigzag lines
    (c) => `<pattern id="ID" width="6" height="4" patternUnits="userSpaceOnUse"><rect width="6" height="4" fill="${c.fill}"/><path d="M0 1a1.5 1.5 0 0 0 3 0 1.5 1.5 0 0 0 3 0" fill="none" stroke="${c.deep}" stroke-width=".65"/></pattern>`,   // scallops
  ];

  // a blob monster with a wobbly bottom, for the plate and the ribbon (fits a 44 x 36 box)
  const blob = (col) =>
    `<path d="M9 33V18.5a13 13 0 0 1 26 0V33c-2.2 1.6-4.3 1.6-6.5 0s-4.3-1.6-6.5 0-4.3 1.6-6.5 0-4.3-1.6-6.5 0Z" fill="${col}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<g class="eye-blink"><circle cx="22" cy="17.5" r="5.6" fill="#fffdf8" stroke="${O}" stroke-width="1.8"/><circle cx="22.6" cy="18" r="2.6" fill="${O}"/></g>` +
    `<ellipse cx="14.6" cy="24.6" rx="2" ry="1.2" fill="#ffb0c0"/><ellipse cx="29.4" cy="24.6" rx="2" ry="1.2" fill="#ffb0c0"/>` +
    `<path d="M19.8 26.4q1.1 1.3 2.2 0 1.1 1.3 2.2 0" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`;

  // ---------- the monsters' bedroom (2026-12-25 glow-up): the board is the quilt on a bed, and somebody lives under it ----------
  const QUILT = "#e4bd8d", QUILT_TRIM = "#d3a370", STITCH = "#fff3dc", DARK = "#6f4d3b", WOOD = "#b9794a", GOLD = "#e0b040", BRASS = "#b98528";
  const UB = { fill: "#a2d47d", deep: "#86bd61" };   // the under-bed monster: the title plate's green, a shade deeper in the dark
  // The bed's front, w x h px, drawn under the quilt's drop: the scalloped hem, the two legs, the dark gap, and the
  // big monster peeking out of it (one eye that follows your finger, two paws on the floor) with a lost sock.
  // The gap is its own little <svg>, so the monster and sock are cut off at its edges when they duck or hide.
  // With `bubble` the monster sits at the left and stays smaller: the tip is its speech bubble, to its right.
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
    const paw = (x) => `<g transform="translate(${x} 0)"><path d="M-9.5 4.5v-6a9.5 8 0 0 1 19 0v6Z" fill="${UB.fill}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-3.2 4.5v-4M3.2 4.5v-4" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/></g>`;
    return `<svg class="bed-art" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
      `<rect x="${leg - 2}" y="${gy}" width="${w - 2 * leg + 4}" height="${gh}" fill="${DARK}"/>` +
      `<svg x="${leg}" y="${gy}" width="${w - 2 * leg}" height="${gh}" viewBox="0 0 ${w - 2 * leg} ${gh}">` +
        `<g transform="translate(${sx} ${gh}) scale(${k.toFixed(3)})"><g class="ub-sock"><rect x="-20" y="-30" width="40" height="32" fill="${DARK}" opacity="0"/>` +
          `<path d="M-6-25h11v13.5l6.2 3.6a5.6 5.6 0 0 1-2.8 10.4H-.2a5.8 5.8 0 0 1-5.8-5.8Z" fill="#fff3dc" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
          `<path d="M-6-25h11v5.5H-6Z" fill="#ae4650" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M6.4 2.4a5 5 0 0 0 4.4-8.6l-2.5 3.6Z" fill="#ae4650"/><path d="M-5.6-10q4 .2 5.6 4" fill="none" stroke="#ae4650" stroke-width="1.8" stroke-linecap="round"/></g></g>` +
        `<g transform="translate(${mx - leg} ${gh}) scale(${k.toFixed(3)})"><g class="ub-mon"><g class="ub-bob">` +
          `<path d="M-36 6V-20a36 32 0 0 1 72 0V6Z" fill="${UB.fill}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
          `<path d="M-27-23q3-9 11-13" fill="none" stroke="${UB.deep}" stroke-width="3" stroke-linecap="round"/>` +
          `<ellipse cx="-23" cy="-8.5" rx="4.6" ry="2.8" fill="#ffb0c0"/><ellipse cx="23" cy="-8.5" rx="4.6" ry="2.8" fill="#ffb0c0"/>` +
          `<g class="ub-eye"><circle cy="-19" r="12.5" fill="#fffdf8" stroke="${O}" stroke-width="2.4"/><g class="ub-look"><circle cy="-19" r="5.8" fill="${O}"/><circle cx="-2" cy="-21.2" r="1.7" fill="#fffdf8"/></g></g>` +
        `</g></g></g>` +
        `<g transform="translate(${mx - leg} ${gh}) scale(${k.toFixed(3)})"><g class="ub-lf"></g></g>` +
      `</svg>` +
      `<g transform="translate(${mx} ${h - 6}) scale(${k.toFixed(3)})"><g class="ub-paws">${paw(-25)}${paw(25)}</g><g class="ub-lfp"></g></g>` +
      // what he found on his last win, left on the floor beside him (lfSpot)
      (find ? `<g class="ub-find" transform="translate(${(mx + LF_DX * k).toFixed(1)} ${(h - 6 + 3 * k).toFixed(1)}) scale(${(1.1 * k).toFixed(3)})">${findSvg(find)}</g>` : "") +
      [0, 1].map(i => { const x = i ? w - leg - 2 : 2; return `<rect x="${x}" y="${gy - 4}" width="${leg}" height="${h - gy + 2.6}" rx="4" fill="${WOOD}" stroke="${O}" stroke-width="2.4"/><path d="M${x + leg * .32} ${gy + 6}V${h - 7}" stroke="#a86c42" stroke-width="2" stroke-linecap="round"/>`; }).join("") +
      `<path d="M1.5 -3H${w - 1.5}V${hem - 5}${scal}Z" fill="${QUILT}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<path d="M8 ${hem - 8.5}H${w - 8}" stroke="${STITCH}" stroke-width="1.8" stroke-dasharray="5 4" stroke-linecap="round"/>` +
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

  // the monster under the bed, whole (ported from the storyboard): ground at y = 0, eye at (0, -63), 72 wide.
  // p: { aL, aR (arm angles: 0 down, 90 straight out, 170 nearly up, negative = across the belly), eye (open, sparkle,
  // happy), lx, ly (where he looks), mouth (smile, open, wide), sx, sy, lean, front (drawn over the belly, under the
  // arms), hand (drawn last) }
  const G = UB.fill, GD = UB.deep, BELLY = "#c5e8a6", PINK = "#ffb0c0", L = 21;
  const lfArm = (side, a) => `<g transform="translate(${side * 29} -40) rotate(${(-side * a).toFixed(1)})">` +
    `<path d="M-7.5 0a7.5 7.5 0 0 1 15 0V${L}a7.5 7.5 0 0 1-15 0Z" fill="${G}" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/>` +
    `<path d="M-2.7 ${L + 6.2}v-3.6M2.7 ${L + 6.2}v-3.6" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/></g>`;
  const lfTip = (side, a) => { const r = a * Math.PI / 180; return [side * 29 + side * L * Math.sin(r), -40 + L * Math.cos(r)]; };
  function lfEye(e, lx = 0, ly = 0) {
    if (e === "happy") return `<path d="M-9.5-60.5q9.5-12 19 0" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`;
    const sp = e === "sparkle";
    let s = `<circle cy="-63" r="12.5" fill="#fffdf8" stroke="${O}" stroke-width="2.4"/>`;
    s += `<circle cx="${lx.toFixed(2)}" cy="${(-63 + ly).toFixed(2)}" r="${sp ? 6.6 : 5.8}" fill="${O}"/><circle cx="${(lx - 2.2).toFixed(2)}" cy="${(-65.4 + ly).toFixed(2)}" r="${sp ? 2.2 : 1.7}" fill="#fffdf8"/>`;
    if (sp) s += `<circle cx="${(lx + 2.4).toFixed(2)}" cy="${(-60.8 + ly).toFixed(2)}" r="1" fill="#fffdf8"/>`;
    return s;
  }
  function lfMouth(m) {
    if (m === "open") return `<path d="M-6.5-47h13q0 8-6.5 8t-6.5-8Z" fill="${O}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="0" cy="-41.6" rx="3.4" ry="1.6" fill="#f2849c"/><path d="M-4.3-47l1.3 2.4 1.3-2.4Z" fill="#fffdf8"/>`;
    if (m === "wide") return `<path d="M-8-48h16q0 10-8 10t-8-10Z" fill="${O}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="0" cy="-41" rx="4.4" ry="2" fill="#f2849c"/><path d="M-5.6-48l1.4 2.6 1.4-2.6ZM2.8-48l1.4 2.6 1.4-2.6Z" fill="#fffdf8"/>`;
    return `<path d="M-5.6-46.4q2.8 3.2 5.6 0 2.8 3.2 5.6 0" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  function lfMonster(p) {
    const q = Object.assign({ aL: 12, aR: 12, eye: "open", lx: 0, ly: 0, mouth: "smile", sx: 1, sy: 1, lean: 0, front: "", hand: "" }, p);
    const body = `<path d="M-36-60a36 36 0 0 1 72 0V-27Q36-6 0-6T-36-27Z" fill="${G}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
    const feet = [-1, 1].map(s => `<ellipse cx="${s * 15}" cy="-4.5" rx="11" ry="6.8" fill="${G}" stroke="${O}" stroke-width="2.3"/>` +
      `<path d="M${s * 15 - 3} 1.4v-3M${s * 15 + 3} 1.4v-3" stroke="${O}" stroke-width="1.5" stroke-linecap="round"/>`).join("");
    const face = `<ellipse cx="0" cy="-23" rx="20" ry="12.5" fill="${BELLY}"/>` +
      `<path d="M-27-67q3-9 11-13" fill="none" stroke="${GD}" stroke-width="3" stroke-linecap="round"/>` +
      `<ellipse cx="-23" cy="-52.5" rx="4.6" ry="2.8" fill="${PINK}"/><ellipse cx="23" cy="-52.5" rx="4.6" ry="2.8" fill="${PINK}"/>` +
      lfEye(q.eye, q.lx, q.ly) + lfMouth(q.mouth);
    return `<g transform="rotate(${q.lean.toFixed(1)}) scale(${q.sx.toFixed(3)} ${q.sy.toFixed(3)})">${feet}${body}${face}${q.front}${lfArm(-1, q.aL)}${q.hand ? "" : lfArm(1, q.aR)}${q.hand}</g>`;
  }
  // his head and paws in the gap (the gap's own units: floor at 0, as .ub-mon)
  const lfPaw = (x, y = 0) => `<g transform="translate(${x} ${y})"><path d="M-9.5 4.5v-6a9.5 8 0 0 1 19 0v6Z" fill="${G}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-3.2 4.5v-4M3.2 4.5v-4" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/></g>`;
  const lfUpPaw = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-5.5 12V-2h11V12Z" fill="${G}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><circle cy="-6" r="9" fill="${G}" stroke="${O}" stroke-width="2.2"/><path d="M-3-14.6v3.4M3-14.6v3.4" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/></g>`;
  const lfStar = (x, y, r, c = "#fbe7a0") => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r / 10).toFixed(3)})" d="M0-10q1.6 8.4 10 10-8.4 1.6-10 10-1.6-8.4-10-10 8.4-1.6 10-10Z" fill="${c}" stroke="${O}" stroke-width="${(16 / r).toFixed(2)}" stroke-linejoin="round"/>`;
  const lfTicks = (x, y, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" stroke="${O}" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M0-9v-6M8-6l4-4M-8-6l-4-4"/></g>`;
  const lfPuff = (x, y, s) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})" d="M-13 4a6 6 0 0 1 3-10 8 8 0 0 1 15-2 6 6 0 0 1 8 7 4 4 0 0 1 0 5Z" fill="#fff3dc" stroke="${O}" stroke-width="${(2.2 / Math.max(s, .3)).toFixed(2)}" stroke-linejoin="round"/>`;
  const lf = { FINDS, findSvg, DX: LF_DX, monster: lfMonster, arm: lfArm, tip: lfTip, eye: lfEye, paw: lfPaw, upPaw: lfUpPaw, star: lfStar, ticks: lfTicks, puff: lfPuff };
  // the bedroom window: night outside, a crescent moon and three stars (the room itself stays light)
  const windowArt = () => `<svg class="wa-window" viewBox="0 0 60 76" aria-hidden="true">` +
    `<rect x="4" y="3" width="52" height="62" rx="5" fill="#dba673" stroke="${O}" stroke-width="2.4"/><rect x="10" y="9" width="40" height="50" rx="2.5" fill="#455884" stroke="${O}" stroke-width="2"/>` +
    `<circle cx="34" cy="26" r="8.5" fill="#fbe7a0"/><circle cx="30.4" cy="23.6" r="7.4" fill="#455884"/>` +
    `<path d="M18 19l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1ZM41 43l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8ZM21 46l.6 1.3 1.3.6-1.3.6-.6 1.3-.6-1.3-1.3-.6 1.3-.6Z" fill="#fff3dc"/>` +
    `<path d="M30 9v50M10 34h40" stroke="#dba673" stroke-width="4"/><path d="M28 9v50M32 9v50M10 32h40M10 36h40" stroke="${O}" stroke-width="1.2"/>` +
    `<rect x="1.5" y="64" width="57" height="8" rx="3" fill="#fffaf3" stroke="${O}" stroke-width="2.4"/></svg>`;
  // the gold-framed family portrait: three tiny monsters from the puzzle just solved (colours and eyes only)
  const mini = (c, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 12V-1a10 10 0 0 1 20 0V12c-1.7 1.3-3.3 1.3-5 0s-3.3-1.3-5 0-3.3 1.3-5 0-3.3-1.3-5 0Z" fill="${c.fill}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<circle cy="-1" r="4.4" fill="#fffdf8" stroke="${O}" stroke-width="1.5"/><circle cx=".4" cy="-.6" r="2" fill="${O}"/><ellipse cx="-6" cy="4.6" rx="1.7" ry="1" fill="#ffb0c0"/><ellipse cx="6" cy="4.6" rx="1.7" ry="1" fill="#ffb0c0"/><path d="M-1.8 6.2q1.8 1.6 3.6 0" fill="none" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/></g>`;
  const portrait = (cols) => { const c = (cols && cols.length ? cols : [0, 1, 2]).map(i => colours[i % colours.length]); while (c.length < 3) c.push(c[c.length - 1]);
    return `<svg class="wa-portrait" viewBox="0 0 84 66" aria-hidden="true"><path d="M42 3v6" stroke="${O}" stroke-width="2" stroke-linecap="round"/>` +
    `<rect x="4" y="8" width="76" height="54" rx="5" fill="${GOLD}" stroke="${O}" stroke-width="2.4"/><rect x="8.5" y="12.5" width="67" height="45" rx="2.5" fill="none" stroke="${BRASS}" stroke-width="1.4"/>` +
    `<rect x="12" y="16" width="60" height="38" rx="2" fill="#fffaf3" stroke="${O}" stroke-width="1.8"/><path d="M13 47h58v6H13Z" fill="#ead7b3"/>` +
    mini(c[1], 27, 37, .82) + mini(c[2], 57, 37, .82) + mini(c[0], 42, 39, 1) + `</svg>`; };
  // a few monster footprints across the floorboards, in the outline brown (the floor fades them down)
  const prints = () => { const toe = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="3.2"/>`, one = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="7" ry="8.5"/>${toe(-7, -11)}${toe(0, -13.5)}${toe(7, -11)}</g>`;
    return `<svg class="prints" viewBox="0 0 150 60" aria-hidden="true"><g fill="${O}">${one(16, 40, 72)}${one(50, 20, 78)}${one(88, 42, 70)}${one(124, 22, 80)}</g></svg>`; };

  return {
    name: "Many Monsters",
    room: { bed, bedGeom, windowArt, portrait, prints, quilt: QUILT, lf },
    tag: "a spin-symmetry puzzle",
    colours,
    textures,
    outline: O,
    words: {
      winTitle: "Monsters made!",
      winSubs: ["Every monster is in one piece.", "A whole gang of happy monsters.", "Fur, scales and stripes all round.", "Not a square left over."],
      startTip: "Tap a monster's eye to choose it, then tap or drag over empty squares to make it bigger.",
    },

    // Faces: every monster has exactly one eye, in one of these styles, and one of these mouths (Jaime's picks
    // from the face sheet, plus the originals). Drawn round the eye at (0, 0), one square = 10.
    // Eyes: `look` is how far the pupil (the .look group) may follow your finger and stay inside the white.
    // The sleepy lid is painted in the monster's own colour (.skin, set by the game as it changes).
    eyes: [
      { name: "round", look: 1.05, svg: () => `<circle class="white" r="2.5"/><g class="look"><circle class="pupil" r="1.15"/></g>` },
      { name: "wide", look: 1.5, svg: () => `<circle class="white" r="3.05"/><g class="look"><circle class="pupil" r=".8"/></g>` },
      { name: "slit", look: .4, svg: () => `<circle class="white" r="2.5"/><g class="look"><ellipse class="pupil" rx=".55" ry="1.75"/></g>` },
      { name: "sleepy", look: .45, svg: (c) => `<circle class="white" r="2.5"/><g class="look"><circle class="pupil" r="1.1" cy=".55"/></g><path class="skin" d="M-2.45-.25A2.5 2.5 0 0 1 2.45-.25Z" fill="${c.fill}" stroke="${O}" stroke-width=".7" stroke-linejoin="round"/>` },
      { name: "sparkle", look: .6, svg: () => `<circle class="white" r="2.5"/><g class="look"><circle class="pupil" r="1.5"/><circle r=".5" cx="-.55" cy="-.6" fill="#fffdf8"/></g>` },
    ],
    // Mouths: `low` is the lowest point it reaches (outline included) and `half` its half-width, so a mouth is
    // only used where the monster's own squares reach past it (never over a wall or a neighbour). Where room is
    // short a mouth may sit up to `lift` higher (still clear of the eye and cheeks).
    // `open` is the same mouth wide open (its own teeth kept), for the win: the monsters chomp and cheer.
    // It stays inside the closed mouth's `low` and `half`, so it never crosses a wall either.
    mouths: [
      { name: "wee fang", low: 4.85, half: 1.6, lift: .35, svg: `<path class="tooth" d="M-.95 3.72l.5 1 .5-1Z"/><path class="mouth" d="M-1.3 3.4q.65.85 1.3 0 .65.85 1.3 0"/>`, open: `<path class="gob" d="M-1.3 3.3h2.6q0 1.3-1.3 1.3t-1.3-1.3Z"/><ellipse class="tongue" cx=".3" cy="4.25" rx=".6" ry=".28"/><path class="tooth" d="M-.95 3.32l.5 1 .5-1Z"/>` },
      { name: "two fangs", low: 4.78, half: 2.1, lift: .35, svg: `<path class="tooth" d="M-1.3 3.7l.52.95.52-.95ZM.26 3.7l.52.95.52-.95Z"/><path class="mouth" d="M-1.8 3.3q1.8 1.3 3.6 0"/>`, open: `<path class="gob" d="M-1.8 3.2h3.6q-.2 1.35-1.8 1.35t-1.8-1.35Z"/><ellipse class="tongue" cy="4.28" rx=".8" ry=".28"/><path class="tooth" d="M-1.3 3.22l.52.95.52-.95ZM.26 3.22l.52.95.52-.95Z"/>` },
      { name: "grin", low: 5.25, half: 2, lift: 0, svg: `<path class="grin" d="M-1.7 3.1h3.4q-.1 2-1.7 2t-1.7-2Z"/><path class="teeth" d="M-1.45 3.15h2.9l-.48.8-.49-.8-.48.8-.49-.8-.48.8Z"/>`, open: `<path class="gob" d="M-1.6 3.05h3.2q.05 2.05-1.6 2.05t-1.6-2.05Z"/><ellipse class="tongue" cy="4.75" rx=".85" ry=".3"/><path class="teeth" d="M-1.35 3.1h2.7l-.45.75-.45-.75-.45.75-.45-.75-.45.75Z"/>` },
      { name: "snaggletooth", low: 4.53, half: 2, lift: .3, svg: `<path class="mouth" d="M-1.7 3.3q1.7 1.35 3.4 0"/><path class="tooth" d="M.25 4.4l.4-1.35.5 1.2Z"/>`, open: `<path class="gob" d="M-1.7 3.2h3.4q-.1 1.15-1.7 1.15t-1.7-1.15Z"/><ellipse class="tongue" cx="-.55" cy="4.08" rx=".55" ry=".22"/><path class="tooth" d="M.25 4.28l.4-1.1.5 1Z"/>` },
      { name: "underbite", low: 4.45, half: 2.2, lift: .3, svg: `<path class="mouth" d="M-1.9 3.55q1.9 1.15 3.8 0"/><path class="tooth" d="M-1.45 4.15l.45-1.15.5 1.05ZM.5 4.05l.5-1.05.45 1.15Z"/>`, open: `<path class="gob" d="M-1.9 3.25h3.8q-.2 1.05-1.9 1.05t-1.9-1.05Z"/><path class="tooth" d="M-1.35 4.05l.45-1 .5.95ZM.4 4l.5-.95.45 1Z"/>` },
      { name: "big fangs", low: 5.2, half: 2.2, lift: 0, svg: `<path class="tooth" d="M-1.45 3.62l.62 1.45.6-1.2ZM.23 3.87l.6 1.2.62-1.45Z"/><path class="mouth" d="M-1.9 3.2q1.9 1.45 3.8 0"/>`, open: `<path class="gob" d="M-1.9 3.1h3.8q-.1 1.75-1.9 1.75t-1.9-1.75Z"/><ellipse class="tongue" cy="4.55" rx=".75" ry=".25"/><path class="tooth" d="M-1.45 3.12l.62 1.45.6-1.2ZM.23 3.37l.6 1.2.62-1.45Z"/>` },
    ],

    // Horns and wings for some finished monsters (Jaime, polish pass). Drawn round the eye at (0, 0), one square = 10.
    // `needs`: points (relative to the eye) that must all lie inside the monster's own squares, so an extra only
    // appears where it fits: never over a wall, a neighbour or the eye. Wings take the monster's darker shade;
    // each wing (.wing) flaps round its root at about (-3.1, -.3) when the puzzle is won.
    extras: [
      { name: "horns", needs: [[-5.6, -10.2], [5.6, -10.2], [-1, -10.2], [1, -10.2], [-5.6, -4], [5.6, -4]],
        svg: () => [1, -1].map(s => `<path transform="scale(${s} 1)" d="M-1.3-4.6Q-1.7-7.6-4.8-8.8Q-3.9-6.4-3.9-4.3Q-2.6-3.9-1.3-4.6Z" fill="#fff3dc" stroke="${O}" stroke-width=".45" stroke-linejoin="round"/>`).join("") },
      { name: "bat", needs: [[-10.8, -4.6], [10.8, -4.6], [-10.8, 2.6], [10.8, 2.6], [-4.5, -4.6], [4.5, -4.6]],
        svg: (c) => [1, -1].map(s => `<g transform="scale(${1.3 * s} 1.3)"><path class="wing" d="M-3.1-.5q-1.3-2.2-4.1-2 .6 1.1.3 2.2 1-.4 1.5.4.7-.6 1.5.1.4-.7 1 .3Z" fill="${c.deep}" stroke="${O}" stroke-width=".35" stroke-linejoin="round"/></g>`).join("") },
      { name: "dragon", needs: [[-11, -5.8], [11, -5.8], [-11, 3.4], [11, 3.4], [-4.5, -5.8], [4.5, -5.8]],
        svg: (c) => [1, -1].map(s => `<g transform="scale(${1.2 * s} 1.2)"><g class="wing"><path d="M-3.1-.3-7.6-3.6-6.8-.9-7.9.4-5.8.5-5.7 1.9-3.3 1Z" fill="${c.deep}" stroke="${O}" stroke-width=".38" stroke-linejoin="round"/><path d="M-3.4.1-6.9-2.9M-3.5.4-6.6.4" stroke="${O}" stroke-width=".26" stroke-linecap="round"/></g></g>`).join("") },
    ],

    // title plate ornament: a little blob monster that bobs and blinks
    ornament() { return `<svg viewBox="0 0 44 36" aria-hidden="true"><g class="bob">${blob(colours[0].fill)}</g></svg>`; },
    ribbonArt() { return `<svg viewBox="0 0 44 36" aria-hidden="true"><g class="bob">${blob(colours[3].fill)}</g></svg>`; },

    favicon: "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 36">${blob(colours[0].fill)}</svg>`),
  };
})();
