// Sunny Stacks: Sunny, the reading sun (the game's mascot), and the little How to play pictures.
// Flat house style: the brown outline #7a4e32, house tall oval eyes with a highlight, no gloss.
//   any element with data-sunny="read" | "peek" | "win" | "orn" gets that drawing.
//   any element with data-pic="swipe" | "score" | "gem" | "clock" gets that How to play picture.
(function () {
  "use strict";
  const O = "#7a4e32";

  function sunny(mood) {
    let rays = "";
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 - Math.PI / 2, x = 50 + 41 * Math.cos(a), y = 50 + 41 * Math.sin(a);
      rays += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6" ry="9.5" transform="rotate(${(a * 180 / Math.PI + 90).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#ffc24a" stroke="${O}" stroke-width="2.4"/>`;
    }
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
    return `<svg viewBox="-6 -6 112 112" class="sunny sunny-${mood}"><g class="sunny-rays">${rays}</g>
      <circle cx="50" cy="50" r="31" fill="#ffd45e" stroke="${O}" stroke-width="2.8"/>
      ${eye(40)}${eye(60)}
      <ellipse cx="33" cy="54" rx="4.5" ry="3" fill="#ff9f87" opacity=".8"/><ellipse cx="67" cy="54" rx="4.5" ry="3" fill="#ff9f87" opacity=".8"/>
      ${mouth}${book}</svg>`;
  }
  // the title plate's small corner sun
  function orn() {
    let r = "";
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = 17 + 13 * Math.cos(a), y = 17 + 13 * Math.sin(a);
      r += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="#ffc24a" stroke="${O}" stroke-width="1.6"/>`; }
    return `<svg viewBox="0 0 34 34"><g class="orn-rays">${r}</g><circle cx="17" cy="17" r="9.5" fill="#ffd45e" stroke="${O}" stroke-width="1.8"/>
      <ellipse cx="14" cy="16" rx="1.2" ry="2.3" fill="${O}"/><ellipse cx="20" cy="16" rx="1.2" ry="2.3" fill="${O}"/><path d="M14.5 20 q2.5 2 5 0" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/></svg>`;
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
