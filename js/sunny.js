// Sunny Stacks: Sunny, the reading sun (the game's mascot), and the little How to play pictures.
// Flat house style: the brown outline #7a4e32, house tall oval eyes with a highlight, no gloss.
//   any element with data-sunny="read" | "peek" | "win" | "orn" gets that drawing.
//   any element with data-pic="swipe" | "score" | "gem" | "clock" gets that How to play picture.
(function () {
  "use strict";
  const O = "#7a4e32";

  function sunny(mood) {
    // the house sun body: Noon & Moon's eight chunky rays and disc, at Sunny's size
    const body = `<g class="sunny-rays"><path d="M41.38 25.65L46.86 5.16Q50 -0.63 53.14 5.16L58.62 25.65ZM61.13 26.69L79.48 16.07Q85.8 14.2 83.93 20.52L73.31 38.87ZM74.35 41.38L94.84 46.86Q100.63 50 94.84 53.14L74.35 58.62ZM73.31 61.13L83.93 79.48Q85.8 85.8 79.48 83.93L61.13 73.31ZM58.62 74.35L53.14 94.84Q50 100.63 46.86 94.84L41.38 74.35ZM38.87 73.31L20.52 83.93Q14.2 85.8 16.07 79.48L26.69 61.13ZM25.65 58.62L5.16 53.14Q-0.63 50 5.16 46.86L25.65 41.38ZM26.69 38.87L16.07 20.52Q14.2 14.2 20.52 16.07L38.87 26.69Z" fill="#ffa94d" stroke="${O}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/></g><circle cx="50" cy="50" r="31" fill="#ffd45e" stroke="${O}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>`;
    const happy = mood === "win";
    const eye = (cx) => happy
      ? `<path d="M${cx - 5} 47 q5 -7 10 0" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`
      : `<ellipse cx="${cx}" cy="45.5" rx="3.6" ry="7" fill="${O}"/><circle cx="${cx + 1.2}" cy="41.6" r="1.3" fill="#fff"/>`;
    const mouth = happy
      ? `<path d="M42 56 q8 10 16 0 z" fill="#c9502f" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`
      : `<path d="M44 57 q6 5 12 0" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`;
    const book = mood === "read"
      ? `<path d="M30 70 q10 -6 20 0 q10 -6 20 0 v14 q-10 -5 -20 0 q-10 -5 -20 0z" fill="#8fc6f0" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
         <path d="M33 71 q8 -4 17 1 v12 q-8 -4 -17 -1z M50 72 q9 -5 17 -1 v12 q-8 -3 -17 1z" fill="#fffaf3" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
         <circle cx="29" cy="75" r="4.5" fill="#ffd45e" stroke="${O}" stroke-width="2"/><circle cx="71" cy="75" r="4.5" fill="#ffd45e" stroke="${O}" stroke-width="2"/>`
      : "";
    return `<svg viewBox="-6 -6 112 112" class="sunny sunny-${mood}">${body}
      ${eye(40)}${eye(60)}
      <ellipse cx="33" cy="54" rx="4.5" ry="3" fill="#ffb0c0"/><ellipse cx="67" cy="54" rx="4.5" ry="3" fill="#ffb0c0"/>
      ${mouth}${book}</svg>`;
  }
  // the title plate's small corner sun
  function orn() {
    return `<svg viewBox="0 0 34 34"><g class="orn-rays"><path d="M14.33 9.46L16.03 3.11Q17 1.32 17.97 3.11L19.67 9.46ZM20.45 9.78L26.13 6.49Q28.09 5.91 27.51 7.87L24.22 13.55ZM24.54 14.33L30.89 16.03Q32.68 17 30.89 17.97L24.54 19.67ZM24.22 20.45L27.51 26.13Q28.09 28.09 26.13 27.51L20.45 24.22ZM19.67 24.54L17.97 30.89Q17 32.68 16.03 30.89L14.33 24.54ZM13.55 24.22L7.87 27.51Q5.91 28.09 6.49 26.13L9.78 20.45ZM9.46 19.67L3.11 17.97Q1.32 17 3.11 16.03L9.46 14.33ZM9.78 13.55L6.49 7.87Q5.91 5.91 7.87 6.49L13.55 9.78Z" fill="#ffa94d" stroke="${O}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></g><circle cx="17" cy="17" r="9.6" fill="#ffd45e" stroke="${O}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><g transform="translate(1 1) scale(0.8)"><ellipse cx="13.4" cy="23" rx="2.3" ry="1.5" fill="#ffb0c0"/><ellipse cx="26.6" cy="23" rx="2.3" ry="1.5" fill="#ffb0c0"/><ellipse cx="16.3" cy="19.34" rx="1.38" ry="2.68" fill="${O}"/><ellipse cx="23.7" cy="19.34" rx="1.38" ry="2.68" fill="${O}"/><path d="M18 22.8Q20 25 22 22.8" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
  }

  // a small wooden tile for the How to play pictures (the same flat wood as the board)
  // the letter on its own, so a swipe line can pass between the wood and the letter, as on the board
  const letter = (x, y, ch, s) => `<text x="${x + s / 2}" y="${y + s * .7}" text-anchor="middle" font-family="Nunito, Fredoka, sans-serif" font-weight="900" font-size="${s * .58}" fill="#5a3620">${ch}</text>`;
  function tile(x, y, ch, s) {
    return `<g transform="translate(${x} ${y})"><rect x="0" y="2" width="${s}" height="${s}" rx="${s * .22}" fill="${O}"/><rect width="${s}" height="${s}" rx="${s * .22}" fill="#d9aa79" stroke="${O}" stroke-width="1.8"/>
      <path d="M${s * .15} ${s * .78} h${s * .25} M${s * .58} ${s * .2} h${s * .25}" stroke="#b98757" stroke-width="1.3" stroke-linecap="round"/>
      <text x="${s / 2}" y="${s * .7}" text-anchor="middle" font-family="Nunito, Fredoka, sans-serif" font-weight="900" font-size="${s * .58}" fill="#5a3620">${ch}</text></g>`;
  }
  const icon = (name, w) => (window.HOUSE_ICONS ? HOUSE_ICONS.svg(name) : "").replace("<svg", `<svg width="${w}" height="${w}"`);
  const PICS = {
    swipe: () => `<svg viewBox="0 0 104 60">${[[6, 4, "S"], [38, 4, "U"], [38, 32, "N"], [70, 32, "Y"]].map(([x, y, c]) => tile(x, y, c, 26).replace(/<text[^]*?<\/text>/, "")).join("")}
      <polyline points="19,17 51,17 51,45 83,45" fill="none" stroke="#e09a12" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="19,17 51,17 51,45 83,45" fill="none" stroke="#ffd65c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      ${letter(6, 4, "S", 26)}${letter(38, 4, "U", 26)}${letter(38, 32, "N", 26)}${letter(70, 32, "Y", 26)}</svg>`,
    score: () => `<svg viewBox="0 0 104 60">${tile(4, 4, "C", 20)}${tile(25, 4, "A", 20)}${tile(46, 4, "T", 20)}
      <text x="74" y="19" font-family="Fredoka, sans-serif" font-weight="600" font-size="15" fill="#4b966a">+1</text>
      ${tile(2, 32, "S", 15)}${tile(18, 32, "U", 15)}${tile(34, 32, "N", 15)}${tile(50, 32, "N", 15)}${tile(66, 32, "Y", 15)}
      <text x="84" y="45" font-family="Fredoka, sans-serif" font-weight="600" font-size="13" fill="#4b966a">+2</text></svg>`,
    gem: () => `<span class="pic-row">${icon("gem", 34)}<b>+1</b></span>`,
    clock: () => `<span class="pic-row">${icon("endless", 32)}<small>or</small>${icon("timer", 28)}</span>`,
  };

  function draw(root) {
    (root || document).querySelectorAll("[data-sunny]:not([data-drawn])").forEach((el) => {
      el.innerHTML = el.dataset.sunny === "orn" ? orn() : sunny(el.dataset.sunny);
      el.setAttribute("data-drawn", "");
    });
    (root || document).querySelectorAll("[data-pic]:not([data-drawn])").forEach((el) => {
      el.innerHTML = PICS[el.dataset.pic] ? PICS[el.dataset.pic]() : "";
      el.setAttribute("data-drawn", "");
    });
  }
  window.SUNNY = { draw, sunny, orn };
  draw();
})();
