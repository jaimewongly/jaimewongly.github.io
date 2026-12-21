// Hamster Tubes art: every picture in the game is drawn here, so a new look drops in by replacing
// this one file (and the colour variables at the top of css/style.css).
// House style: flat fills, one warm-brown outline (#7a4e32), dot eyes, pink cheeks, no gloss.
// Outlines are given in screen pixels: `px` is how wide the 40-unit picture shows on screen,
// so pieces stay 2 px and characters 2.5 px at every board size.
window.ART = (() => {
  "use strict";
  const NAME = "Hamster Tubes";                    // the game's display name, used everywhere
  const TAG = "a tube-turning puzzle";
  const O = "#7a4e32";
  const C = {
    tube: "#ffffff", ring: "#c9d7ec",              // a tube not joined to the bowl yet: clear plastic
    tubeLit: "#ffd89a", ringLit: "#f4ad62",        // joined up: a warm honey tint
    fur: "#f6b46a", cream: "#fff4e4", pink: "#ffb8c8", blush: "#ffb0c0", nose: "#ff8fa6",
    door: "#c98d62",
    bowl: "#8fd3b6", bowlRim: "#bfe9d4", seeds: "#f3d29a", seed: "#9b7a63",
  };
  const HOUSES = ["#ffc9d4", "#c8ecd7", "#ddd0f7", "#ffe6a3", "#cfe3ff"];
  const W = 13;                                    // tube width, in 40-unit tile space
  const MID = [[20, 0], [40, 20], [20, 40], [0, 20]];
  const f = (x) => +x.toFixed(2);
  const sw = (screenPx, px) => f(screenPx * 40 / Math.max(12, px));   // a screen width in tile units

  // the arms of one tile as path pieces (corners bend round in a quarter circle)
  function arms(mask) {
    const d = [0, 1, 2, 3].filter((k) => mask & (1 << k));
    if (d.length === 2 && (d[1] - d[0]) % 2 === 1) {
      const [a, b] = d, pa = MID[a], pb = MID[b];
      const cx = pa[0] === 20 ? pb[0] : pa[0], cy = pa[1] === 20 ? pb[1] : pa[1];   // the shared tile corner
      const cross = (pa[0] - cx) * (pb[1] - cy) - (pa[1] - cy) * (pb[0] - cx);
      return [`M${pa[0]} ${pa[1]} A20 20 0 0 ${cross > 0 ? 1 : 0} ${pb[0]} ${pb[1]}`];
    }
    return d.map((k) => `M20 20 L${MID[k][0]} ${MID[k][1]}`);
  }
  // the coupler ring where a tube meets the next tile
  function rings(mask, fill, w) {
    let s = "";
    for (let k = 0; k < 4; k++) {
      if (!(mask & (1 << k))) continue;
      const along = k % 2 === 0, x = MID[k][0], y = MID[k][1];
      const rw = along ? W + 4 : 5, rh = along ? 5 : W + 4;
      const rx = k === 1 ? 40 - rw + 1.2 : k === 3 ? -1.2 : x - rw / 2;
      const ry = k === 2 ? 40 - rh + 1.2 : k === 0 ? -1.2 : y - rh / 2;
      s += `<rect x="${f(rx)}" y="${f(ry)}" width="${rw}" height="${rh}" rx="1.6" fill="${fill}" stroke="${O}" stroke-width="${w}"/>`;
    }
    return s;
  }
  // the tube part of a tile, in its own group so it can turn while a house on top stays upright
  function tubes(mask, lit, px) {
    const w = sw(2, px), p = arms(mask).join(" ");
    const tc = lit ? C.tubeLit : C.tube, rc = lit ? C.ringLit : C.ring;
    return `<g class="tb">` +
      `<path d="${p}" fill="none" stroke="${O}" stroke-width="${f(W + 2 * w)}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${p}" fill="none" stroke="${tc}" stroke-width="${W}" stroke-linecap="round" stroke-linejoin="round"/>` +
      rings(mask, rc, w) + `</g>`;
  }

  // a little hamster house; the hamster in the doorway naps until its tube is joined to the bowl
  function house(colour, awake, px) {
    const w = sw(2, px), wf = sw(1.5, px);
    const eyes = awake
      ? `<circle cx="18.1" cy="27.4" r="0.95" fill="${O}"/><circle cx="21.9" cy="27.4" r="0.95" fill="${O}"/>`
      : `<path d="M17.2 27.5q.9 .9 1.8 0M21 27.5q.9 .9 1.8 0" fill="none" stroke="${O}" stroke-width="${wf}" stroke-linecap="round"/>`;
    return `<g class="hs">` +
      `<path d="M8.5 32.5V22.5a11.5 11.5 0 0 1 23 0v10z" fill="${colour}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>` +
      `<path d="M14.2 32.5v-6.4a5.8 5.8 0 0 1 11.6 0v6.4z" fill="${C.door}"/>` +
      `<g class="hm">` +
        `<circle cx="16.4" cy="23.6" r="1.9" fill="${C.fur}" stroke="${O}" stroke-width="${wf}"/><circle cx="23.6" cy="23.6" r="1.9" fill="${C.fur}" stroke="${O}" stroke-width="${wf}"/>` +
        `<path d="M14.7 32.5v-3.6a5.3 5 0 0 1 10.6 0v3.6z" fill="${C.fur}" stroke="${O}" stroke-width="${wf}" stroke-linejoin="round"/>` +
        `<path d="M16.6 32.4v-1.7a3.4 2.6 0 0 1 6.8 0v1.7z" fill="${C.cream}"/>` +
        eyes +
        `<ellipse cx="16.6" cy="29.4" rx="1.2" ry=".75" fill="${C.blush}"/><ellipse cx="23.4" cy="29.4" rx="1.2" ry=".75" fill="${C.blush}"/>` +
        `<circle cx="20" cy="29" r=".7" fill="${C.nose}"/>` +
      `</g>` +
      `<path d="M8.5 32.5h23" stroke="${O}" stroke-width="${w}" stroke-linecap="round"/>` +
      `<circle cx="20" cy="15.4" r="1.5" fill="#fffaf3" stroke="${O}" stroke-width="${wf}"/>` +
      `</g>`;
  }

  // the snack bowl, heaped with seeds
  function bowl(px) {
    const w = sw(2, px), wf = sw(1.4, px);
    return `<g class="bw">` +
      `<path d="M11 21.5c1.5-6.5 16.5-6.5 18 0z" fill="${C.seeds}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>` +
      `<g fill="${C.seed}"><ellipse cx="16" cy="18.6" rx="1.5" ry=".8" transform="rotate(-25 16 18.6)"/><ellipse cx="21" cy="17.2" rx="1.5" ry=".8" transform="rotate(15 21 17.2)"/><ellipse cx="24.6" cy="19.6" rx="1.5" ry=".8" transform="rotate(35 24.6 19.6)"/><ellipse cx="19" cy="20.4" rx="1.4" ry=".75"/></g>` +
      `<path d="M8 22h24c0 6.5-5 10-12 10S8 28.5 8 22z" fill="${C.bowl}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>` +
      `<rect x="7" y="20.4" width="26" height="3.6" rx="1.8" fill="${C.bowlRim}" stroke="${O}" stroke-width="${wf}"/>` +
      `<path d="M16.5 27.6q1.2 1.1 2.4 0M21.1 27.6q1.2 1.1 2.4 0" fill="none" stroke="${O}" stroke-width="${wf}" stroke-linecap="round"/>` +
      `</g>`;
  }

  // one tile: tubes, then a house or the bowl on top
  function tile(mask, o) {
    const px = o.px || 44;
    let s = tubes(mask, o.lit, px);
    if (o.bowl) s += `<g transform="translate(20 22) scale(1.18) translate(-20 -23)">${bowl(px * 1.18)}</g>`;
    // the house sits small in the middle, so the tube's open side still shows round it
    else if (o.house) s += `<g transform="translate(20 21) scale(.74) translate(-20 -21.5)">${house(HOUSES[o.house % HOUSES.length], o.lit, px * .74)}</g>`;
    return `<svg class="pc" viewBox="0 0 40 40" aria-hidden="true">${s}</svg>`;
  }

  // a hamster: a round chibi with little paws. `munch` gives puffed cheeks and a seed to nibble.
  function hamster(px, munch) {
    const w = sw(2.5, px), wf = sw(1.7, px);
    const cheeks = munch
      ? `<ellipse class="ck" cx="12.6" cy="24.4" rx="3.6" ry="2.6" fill="${C.blush}"/><ellipse class="ck" cx="27.4" cy="24.4" rx="3.6" ry="2.6" fill="${C.blush}"/>`
      : `<ellipse cx="13.2" cy="23.8" rx="2.5" ry="1.6" fill="${C.blush}"/><ellipse cx="26.8" cy="23.8" rx="2.5" ry="1.6" fill="${C.blush}"/>`;
    const body = munch
      ? "M8.5 29c-2-3-2.3-7-.8-10.5C9.5 12.5 14 9.5 20 9.5s10.5 3 12.3 9c1.5 3.5 1.2 7.5-.8 10.5C30 33.5 26 35.5 20 35.5S10 33.5 8.5 29z"
      : "M9 29c-1-7 3-19.5 11-19.5S32 22 31 29c-.5 4-4.5 6.5-11 6.5S9.5 33 9 29z";
    return `<svg class="ham" viewBox="0 0 40 40" aria-hidden="true">` +
      `<ellipse cx="20" cy="36.4" rx="10" ry="1.9" fill="rgba(0,0,0,.08)"/>` +
      `<circle cx="12.2" cy="12.6" r="4.3" fill="${C.fur}" stroke="${O}" stroke-width="${w}"/><circle cx="27.8" cy="12.6" r="4.3" fill="${C.fur}" stroke="${O}" stroke-width="${w}"/>` +
      `<circle cx="12.4" cy="12.8" r="2.2" fill="${C.pink}"/><circle cx="27.6" cy="12.8" r="2.2" fill="${C.pink}"/>` +
      `<path d="${body}" fill="${C.fur}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>` +
      `<path d="M12.2 26.5c0-4.8 3.6-7.2 7.8-7.2s7.8 2.4 7.8 7.2c0 4.6-3.6 7-7.8 7s-7.8-2.4-7.8-7z" fill="${C.cream}"/>` +
      `<g class="ey"><circle cx="15.6" cy="20.2" r="1.45" fill="${O}"/><circle cx="24.4" cy="20.2" r="1.45" fill="${O}"/></g>` +
      cheeks +
      `<path d="M19 22.3h2l-1 1.1z" fill="${C.nose}" stroke="${C.nose}" stroke-width=".8" stroke-linejoin="round"/>` +
      `<path d="M18.3 24.4q.85.9 1.7 0q.85.9 1.7 0" fill="none" stroke="${O}" stroke-width="${wf}" stroke-linecap="round"/>` +
      (munch ? `<ellipse cx="20" cy="30.6" rx="2" ry="1.1" fill="${C.seed}" stroke="${O}" stroke-width="${f(wf * .7)}"/>` : "") +
      `<ellipse cx="16.6" cy="31.4" rx="2.3" ry="1.8" fill="${C.cream}" stroke="${O}" stroke-width="${wf}"/><ellipse cx="23.4" cy="31.4" rx="2.3" ry="1.8" fill="${C.cream}" stroke="${O}" stroke-width="${wf}"/>` +
      `</svg>`;
  }

  // the title plate's little friend
  const mascot = (px = 40) => hamster(px, false);

  // the page wallpaper: soft wood shavings and a few seeds
  const wallpaper = () => "url(\"data:image/svg+xml," + encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'>` +
    `<g fill='none' stroke='#efd2a8' stroke-width='3' stroke-linecap='round'>` +
    `<path d='M8 14q8-8 14 0t12 0'/><path d='M54 30q6 6 12 0t12 2'/><path d='M14 62q6-7 13-2t11-3'/><path d='M60 78q7-6 13 0t11-2'/></g>` +
    `<g fill='#e8cfae'><ellipse cx='44' cy='12' rx='3.4' ry='1.8' transform='rotate(30 44 12)'/><ellipse cx='86' cy='54' rx='3.4' ry='1.8' transform='rotate(-40 86 54)'/><ellipse cx='34' cy='86' rx='3.4' ry='1.8' transform='rotate(70 34 86)'/></g>` +
    `</svg>`) + "\")";

  return { NAME, TAG, C, tile, tubes, house, bowl, hamster, mascot, wallpaper, HOUSES };
})();
