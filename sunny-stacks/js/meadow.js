/* The start screen's reading spot (phone glow-up, 2026-12-31): the bottom of the meadow under the menu.
   A shady oak with a picnic blanket where Sunny sits and reads, a stack of books, and a little free library
   on its post: a shingled box with a glass door, books on two shelves and a note pinned to the post.
   Flat fills and the one house outline; the tree and the books come from the house library (trees.js, props.js).
   Phones only (css: .menu-meadow); the meadow behind (img/meadow-*.svg) stays as it was. */
(function () {
  "use strict";
  const el = document.querySelector(".menu-meadow");
  if (!el) return;
  const O = "#7a4e32";
  const S = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const T = window.HOUSE_TREES, P = window.HOUSE_PROPS;
  const prop = (n, o) => (P && P.names().includes(n) ? P.svg(n, o) : "");
  const W = 390, H = 230;
  let s = "";

  // ---- back: the oak, its crown above Sunny's corner (left of the menu's buttons); on a short phone a low shrub
  // at the right stands in for the oak and the library, so nothing is cut by the top edge ----
  if (T) s += `<g class="mw-tall">${T.svg("oak", 52, 192, 3.5, 0.1)}</g><g class="mw-short">${T.svg("shrub", 352, 214, 2.2, 0.4)}</g>`;

  // ---- middle: the front hill, a lighter rim on its top and a few darker grass tufts ----
  s += `<path d="M-20 178 C50 166 120 168 190 176 C260 184 330 170 410 160 V${H + 20} H-20Z" fill="#c6e3a6" ${S(2)}/>`;
  s += `<path d="M-20 184 C50 172 120 174 190 182 C260 190 330 176 410 166" fill="none" stroke="#dcefc6" stroke-width="5" stroke-linecap="round"/>`;
  const tuft = (x, y, k = 1) => `<path d="M${x - 5 * k} ${y} C${x - 4 * k} ${y - 5 * k} ${x - 3 * k} ${y - 7 * k} ${x - 2 * k} ${y - 8 * k} C${x - 1.6 * k} ${y - 5 * k} ${x - 1 * k} ${y - 3 * k} ${x} ${y - 2 * k} C${x + 1 * k} ${y - 5 * k} ${x + 2.4 * k} ${y - 8 * k} ${x + 3.4 * k} ${y - 9 * k} C${x + 3.6 * k} ${y - 6 * k} ${x + 4.4 * k} ${y - 3 * k} ${x + 6 * k} ${y}" fill="none" stroke="#8fbf6c" stroke-width="1.6" stroke-linecap="round"/>`;
  s += tuft(158, 210) + tuft(236, 224, 0.9) + tuft(282, 200, 0.8) + tuft(196, 196, 0.7) + tuft(380, 222);

  // ---- the little free library, on its post at the right ----
  s += `<g class="mw-tall">`;
  const lx = 318;
  // post, grounded with a flat shadow and a tuft at its foot
  s += `<ellipse cx="${lx}" cy="203" rx="17" ry="3.4" fill="#7fae62" opacity=".55"/>`;
  s += `<path d="M${lx - 6} 104 H${lx + 6} V202 H${lx - 6}Z" fill="#c48e58" ${S(1.8)}/>`;
  s += `<path d="M${lx - 4} 107 V199" stroke="#d8a874" stroke-width="2" stroke-linecap="round"/><path d="M${lx + 3.4} 107 V199" stroke="#a8743f" stroke-width="1.6"/>`;
  s += `<path d="M${lx - 1} 140 c1 4 -1 8 0 12 M${lx + 1} 168 c-1 4 1 8 0 11" fill="none" stroke="#a8743f" stroke-width="1"/>`;
  // two braces under the box
  s += `<path d="M${lx - 6} 120 L${lx - 22} 104 M${lx + 6} 120 L${lx + 22} 104" stroke="${O}" stroke-width="5.4" stroke-linecap="round"/><path d="M${lx - 6} 120 L${lx - 22} 104 M${lx + 6} 120 L${lx + 22} 104" stroke="#b47e4a" stroke-width="2.6" stroke-linecap="round"/>`;
  // the pinned note, a little card with written lines and a red pin
  s += `<g transform="rotate(-4 ${lx} 160)"><path d="M${lx - 9} 152 H${lx + 9} V170 H${lx - 9}Z" fill="#fffaf0" ${S(1.2)}/><path d="M${lx - 6} 158 H${lx + 6} M${lx - 6} 162 H${lx + 4} M${lx - 6} 166 H${lx + 5}" stroke="#b9a48e" stroke-width="1.1" stroke-linecap="round"/><circle cx="${lx}" cy="154.4" r="1.8" fill="#e8738c" ${S(0.8)}/></g>`;
  // the box: planked sides, the door frame, the glass and two shelves of books
  const bx = lx - 34, by = 58, bw = 68, bh = 48;
  s += `<path d="M${bx} ${by} H${bx + bw} V${by + bh} H${bx}Z" fill="#eec386" ${S(2)}/>`;
  s += `<path d="M${bx + 2} ${by + 12} H${bx + 6} M${bx + 2} ${by + 26} H${bx + 6} M${bx + 2} ${by + 40} H${bx + 6} M${bx + bw - 6} ${by + 12} H${bx + bw - 2} M${bx + bw - 6} ${by + 26} H${bx + bw - 2} M${bx + bw - 6} ${by + 40} H${bx + bw - 2}" stroke="#d29a5e" stroke-width="1.2" stroke-linecap="round"/>`;
  s += `<path d="M${bx} ${by + bh - 4} H${bx + bw}" stroke="#d29a5e" stroke-width="1.4"/>`;
  const gx = bx + 8, gy = by + 5, gw = bw - 16, gh = bh - 12;
  s += `<path d="M${gx} ${gy} H${gx + gw} V${gy + gh} H${gx}Z" fill="#fdf3dc" ${S(1.6)}/>`;
  // books, inside the glass: top shelf upright (one leaning), bottom shelf a short row and a lying pair
  const BK = ["#e8738c", "#64b383", "#5fb3ad", "#8a78cf", "#f0b94a", "#e08a5a"];
  const book = (x, y, w, h, c, r = 0) => `<g${r ? ` transform="rotate(${r} ${x} ${y})"` : ""}><path d="M${x} ${y} h${w} v${-h} h${-w}Z" fill="${c}" ${S(1)}/><path d="M${x} ${y - h + 2.6} h${w} M${x} ${y - 2.6} h${w}" stroke="#fffaf0" stroke-width=".9" opacity=".8"/></g>`;
  const sh = gy + gh / 2 + 1;   // the shelf
  s += book(gx + 3, sh - 1, 5, 14, BK[0]) + book(gx + 8, sh - 1, 6, 12, BK[2]) + book(gx + 14, sh - 1, 4.4, 15, BK[4]) + book(gx + 18.4, sh - 1, 6, 13, BK[3]) + book(gx + 24.4, sh - 1, 5, 11, BK[1]);
  s += book(gx + 31, sh - 1, 5, 13, BK[5], 18);
  s += book(gx + 3, gy + gh - 1, 6, 13, BK[1]) + book(gx + 9, gy + gh - 1, 4.6, 14, BK[3]) + book(gx + 13.6, gy + gh - 1, 6, 12, BK[0]);
  s += `<path d="M${gx + 23} ${gy + gh - 1} h20 v-4.6 h-20Z" fill="${BK[2]}" ${S(1)}/><path d="M${gx + 25} ${gy + gh - 5.6} h17 v-4.4 h-17Z" fill="${BK[4]}" ${S(1)}/><path d="M${gx + 27} ${gy + gh - 8} h12" stroke="#fffaf0" stroke-width=".8"/>`;
  s += `<path d="M${gx} ${sh} H${gx + gw}" stroke="${O}" stroke-width="1.6"/><path d="M${gx + 1} ${sh + 1.4} H${gx + gw - 1}" stroke="#d29a5e" stroke-width="1.2"/>`;
  // the glass: a pale gleam stroke and a dot, a hinge on the left, the knob on the right
  s += `<path d="M${gx + gw - 14} ${gy + 4} L${gx + gw - 22} ${gy + 16}" stroke="#fffaf0" stroke-width="2.4" stroke-linecap="round" opacity=".9"/><circle cx="${gx + gw - 10}" cy="${gy + 6}" r="1.3" fill="#fffaf0"/>`;
  s += `<path d="M${gx - 3} ${gy + 6} h4 v5 h-4Z M${gx - 3} ${gy + gh - 11} h4 v5 h-4Z" fill="#c9a050" ${S(0.9)}/>`;
  s += `<circle cx="${gx + gw - 3}" cy="${gy + gh / 2 + 6}" r="2.6" fill="#e0bd72" ${S(1)}/>`;
  // the roof: a gable with eaves and three rows of scalloped shingles, a ridge cap on top
  const rx0 = bx - 8, rx1 = bx + bw + 8, ry = by + 2, peak = by - 26;
  s += `<path d="M${rx0} ${ry} L${lx} ${peak} L${rx1} ${ry} Z" fill="#e8893a" ${S(2)}/>`;
  for (let i = 1; i <= 3; i++) {
    const t = i / 4, y = peak + (ry - peak) * t, half = (rx1 - rx0) / 2 * t, n = Math.max(2, Math.round(half * 2 / 9));
    let d = `M${lx - half} ${y}`;
    for (let j = 0; j < n; j++) { const x0 = lx - half + (half * 2) * j / n, x1 = lx - half + (half * 2) * (j + 1) / n; d += ` Q${(x0 + x1) / 2} ${y + 4.4} ${x1} ${y}`; }
    s += `<path d="${d}" fill="none" stroke="#c96a26" stroke-width="1.3" stroke-linecap="round"/>`;
  }
  s += `<path d="M${rx0 + 6} ${ry - 3} L${lx - 3} ${peak + 6}" stroke="#f6b06a" stroke-width="2" stroke-linecap="round"/>`;
  s += `<path d="M${lx - 6} ${peak + 2} L${lx} ${peak - 3} L${lx + 6} ${peak + 2}" fill="none" ${S(4.6)}/><path d="M${lx - 6} ${peak + 2} L${lx} ${peak - 3} L${lx + 6} ${peak + 2}" fill="none" stroke="#c96a26" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  // a sunflower leaning on the post, wildflowers at its foot
  s += prop("sunflower", { x: lx + 30, y: 206, size: 46 });
  s += prop("wildflowers", { x: lx - 20, y: 206, size: 30, variant: 1 });
  s += `</g><g class="mw-short">${prop("sunflower", { x: 318, y: 212, size: 34 })}${prop("wildflowers", { x: 296, y: 214, size: 26, variant: 1 })}</g>`;

  // ---- front: the picnic blanket under Sunny (a border on all four sides, fringe on the short ends) ----
  s += `<path d="M4 200 L128 194 L146 218 L-6 226Z" fill="#f6c6cf" ${S(2)}/>`;
  s += `<path d="M14 203 L123 198 L136 215 L6 221Z" fill="#fbe2e6" stroke="#e8738c" stroke-width="1.3" stroke-dasharray="3.2 2.6" stroke-linejoin="round"/>`;
  s += `<path d="M58 201 L60 222 M94 197 L100 218" stroke="#f1aebb" stroke-width="1.4"/>`;
  s += [0, 1, 2, 3, 4].map((i) => { const t = i / 4, x = 128 + 18 * t, y = 194 + 24 * t; return `<path d="M${x} ${y} l5 -1.4" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>`; }).join("");
  // the stack of books by Sunny's side, and a teacup on its saucer
  s += prop("book-lying", { x: 118, y: 208, size: 34, variant: 2 });
  s += `<ellipse cx="88" cy="214" rx="11" ry="2.8" fill="#fffaf0" ${S(1.4)}/><path d="M80 204 h16 l-2 9 h-12Z" fill="#8fd0c8" ${S(1.4)}/><path d="M80 204 h16" stroke="${O}" stroke-width="1.4"/><ellipse cx="88" cy="204" rx="8" ry="1.6" fill="#c08a5e" ${S(1)}/><path d="M96 206 c4 0 4 5 0 5" fill="none" ${S(1.4)}/><path d="M82 207.4 h4" stroke="#fffaf0" stroke-width="1.2" stroke-linecap="round"/>`;
  s += `<path d="M85 199 c-2 -3 2 -4 0 -7 M91 199 c-2 -3 2 -4 0 -7" fill="none" stroke="#fffaf0" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>`;

  // ---- the middle, under the buttons: wildflowers and a snail with a leaf on its back ----
  s += prop("wildflowers", { x: 186, y: 214, size: 28, variant: 0 });
  s += prop("wildflowers", { x: 262, y: 220, size: 26, variant: 2 });
  s += `<g transform="translate(222 212)"><ellipse cx="0" cy="1" rx="11" ry="2" fill="#7fae62" opacity=".5"/><path d="M-11 0 C-11 -3 -6 -3 -4 -3 L6 -3 C9 -3 10 -6 10 -9 C10 -11 12.6 -11 12.6 -9 C12.6 -4 11 0 6 0Z" fill="#f2d3a6" ${S(1.3)}/><path d="M10.6 -10 l-1 -4 M12 -10 l1.4 -3.6" stroke="${O}" stroke-width="1.1" stroke-linecap="round"/><circle cx="9.6" cy="-14.2" r="1" fill="${O}"/><circle cx="13.6" cy="-13.8" r="1" fill="${O}"/><circle cx="-1" cy="-9" r="8" fill="#e8a33a" ${S(1.4)}/><path d="M-1 -9 m-1.6 0 a1.6 1.6 0 1 1 3.2 0 a3.4 3.4 0 1 1 -6.8 0 a5.4 5.4 0 1 1 10.8 0" fill="none" stroke="#c96a26" stroke-width="1.2" stroke-linecap="round"/><path d="M-6 -14 c1 -1.6 3 -2.2 4.6 -2" fill="none" stroke="#f8cf88" stroke-width="1.4" stroke-linecap="round"/><circle cx="11.6" cy="-6.6" r="1" fill="#ffb0c0"/></g>`;

  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`;
})();
