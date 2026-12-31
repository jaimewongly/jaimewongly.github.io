/* The castle games room under the pick-a-pal menu (phone glow-up, 2026-12-31). On phones the menu sits on a calm
   stone wall (css), and the space under the pal panel becomes the room's floor: the fireplace with its fire, a rug
   on clear floor in front of it, the games table with a game laid out and two chairs pulled up, a bookcase, and a
   pennant with a knight hanging over the table. Flat fills, the one house outline; the fireplace, bookcase, rug
   and chairs come from the house prop library (house/js/props.js + props-more.js), the pieces from js/art.js.
   Room.fit() sizes it to the space left under the panel (none on a short phone: just the wall). */
(function () {
  "use strict";
  const el = document.getElementById("room");
  if (!el) return;
  const O = "#7a4e32";
  const S = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const P = window.HOUSE_PROPS;
  const prop = (n, o) => (P && P.names().includes(n) ? P.svg(n, o) : "");
  const W = 390, H = 210, FL = 168;   // FL: where the wall meets the floor
  let s = "";

  // ---- the floor: big flagstones, a skirting course along the wall ----
  s += `<path d="M-10 ${FL} H${W + 10} V${H + 10} H-10Z" fill="#d8c3a2" ${S(2)}/>`;
  s += `<path d="M-10 ${FL + 14} H${W + 10} M-10 ${FL + 30} H${W + 10}" stroke="#c4aa84" stroke-width="1.6"/>`;
  for (let i = 0; i < 9; i++) { const x = -20 + i * 52; s += `<path d="M${x + 26} ${FL} L${x + 22} ${FL + 14} M${x} ${FL + 14} L${x - 6} ${FL + 30} M${x + 24} ${FL + 30} L${x + 16} ${H + 4}" stroke="#c4aa84" stroke-width="1.6"/>`; }
  s += `<path d="M-10 ${FL - 8} H${W + 10} V${FL} H-10Z" fill="#cdb796" ${S(1.6)}/><path d="M-10 ${FL - 6} H${W + 10}" stroke="#e2d0b2" stroke-width="1.4"/>`;
  for (let x = 20; x < W; x += 58) s += `<path d="M${x} ${FL - 8} V${FL}" stroke="#b49c78" stroke-width="1.2"/>`;

  // ---- the pennant over the table: a rose banner on a brass rod, a white knight on it, gold fringe ----
  const px = 214;
  s += `<g class="pennant">`;
  s += `<path d="M${px - 30} 18 H${px + 30}" ${S(4.6)}/><path d="M${px - 30} 18 H${px + 30}" stroke="#c9a050" stroke-width="2.4" stroke-linecap="round"/>`;
  s += `<circle cx="${px - 32}" cy="18" r="3.2" fill="#e0bd72" ${S(1.2)}/><circle cx="${px + 32}" cy="18" r="3.2" fill="#e0bd72" ${S(1.2)}/>`;
  s += `<path d="M${px - 24} 19 H${px + 24} V76 L${px} 90 L${px - 24} 76Z" fill="#e8607e" ${S(2)}/>`;
  s += `<path d="M${px - 19} 24 H${px + 19} V73 L${px} 84 L${px - 19} 73Z" fill="none" stroke="#ffd166" stroke-width="1.6" stroke-dasharray="3 2.4"/>`;
  s += `<path d="M${px + 16} 24 V72" stroke="#c94a68" stroke-width="2"/>`;
  if (window.Art) s += `<svg x="${px - 15}" y="34" width="30" height="30" viewBox="0 0 100 100" overflow="visible">${Art.piece("n", "w").replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;
  s += `</g>`;

  // ---- left: the fireplace (fire at the back, candles on the mantel), a warm pool of light, the rug on clear floor ----
  s += `<ellipse cx="62" cy="${FL + 6}" rx="44" ry="7" fill="#f6cf7e" opacity=".55"/>`;
  s += prop("fireplace", { x: 62, y: FL + 2, size: 118 });
  s += prop("star-rug", { x: 70, y: H - 4, size: 92 });

  // ---- the middle: the games table, a board laid out with a few pieces, two chairs pulled up ----
  const tx = 214, ty = 126;
  s += prop("armchair", { x: tx - 64, y: FL + 18, size: 66, palette: { cloth: "#5f8fb8", clothD: "#4d7aa0", clothL: "#78a6cc", gleam: "#a9cbe6" } });
  s += prop("armchair", { x: tx + 64, y: FL + 18, size: 66, palette: { cloth: "#e8607e", clothD: "#c94a68", clothL: "#f08aa0", gleam: "#ffc2d0" } });
  s += `<ellipse cx="${tx}" cy="${FL + 20}" rx="34" ry="4" fill="#7a4e32" opacity=".16"/>`;
  // pedestal, feet and apron
  s += `<path d="M${tx - 7} ${ty + 8} H${tx + 7} L${tx + 5} ${FL + 10} H${tx - 5}Z" fill="#a8743f" ${S(1.8)}/><path d="M${tx - 3} ${ty + 12} V${FL + 6}" stroke="#c48e58" stroke-width="2" stroke-linecap="round"/>`;
  s += `<path d="M${tx - 28} ${FL + 20} C${tx - 22} ${FL + 10} ${tx - 10} ${FL + 8} ${tx} ${FL + 8} C${tx + 10} ${FL + 8} ${tx + 22} ${FL + 10} ${tx + 28} ${FL + 20} H${tx + 20} C${tx + 14} ${FL + 15} ${tx + 6} ${FL + 14} ${tx} ${FL + 14} C${tx - 6} ${FL + 14} ${tx - 14} ${FL + 15} ${tx - 20} ${FL + 20}Z" fill="#a8743f" ${S(1.8)}/>`;
  s += `<path d="M${tx - 9} ${ty + 22} h18 M${tx - 8} ${ty + 30} h16" stroke="#8a5a3a" stroke-width="1.4" stroke-linecap="round"/>`;
  // the top: an oak round with an apron edge
  s += `<path d="M${tx - 48} ${ty} C${tx - 48} ${ty - 14} ${tx + 48} ${ty - 14} ${tx + 48} ${ty} V${ty + 7} C${tx + 48} ${ty + 15} ${tx - 48} ${ty + 15} ${tx - 48} ${ty + 7}Z" fill="#a8743f" ${S(2)}/>`;
  s += `<ellipse cx="${tx}" cy="${ty}" rx="48" ry="11" fill="#c48e58" ${S(2)}/><path d="M${tx - 40} ${ty - 3} C${tx - 30} ${ty - 8} ${tx - 14} ${ty - 9} ${tx - 4} ${ty - 9}" stroke="#d8a874" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  // the board, seen from a little above: 8 x 8 in a squashed diamond-free rectangle, cream and cocoa
  const bw = 60, bh = 14, bx0 = tx - bw / 2, by0 = ty - bh / 2 - 1;
  let sq = "";
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) sq += `M${bx0 + c * bw / 8} ${by0 + r * bh / 4} h${bw / 8} v${bh / 4} h${-bw / 8}Z `;
  s += `<path d="M${bx0 - 3} ${by0 - 2} H${bx0 + bw + 3} V${by0 + bh + 3} H${bx0 - 3}Z" fill="#8a5a3a" ${S(1.6)}/><path d="M${bx0} ${by0} H${bx0 + bw} V${by0 + bh} H${bx0}Z" fill="#f6e3c3"/><path d="${sq}" fill="#d9aa79"/>`;
  // a few pieces mid-game, and two taken ones lying by the board
  if (window.Art) {
    const pc = (t, side, x, y, k = 15) => `<svg x="${x - k / 2}" y="${y - k * 0.94}" width="${k}" height="${k}" viewBox="0 0 100 100" overflow="visible">${Art.piece(t, side).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`;
    s += pc("r", "b", bx0 + 6, by0 + 3, 13) + pc("k", "b", bx0 + 34, by0 + 3, 15) + pc("p", "b", bx0 + 48, by0 + 5, 12);
    s += pc("n", "w", bx0 + 18, by0 + bh, 15) + pc("q", "w", bx0 + 40, by0 + bh + 1, 16) + pc("p", "w", bx0 + 54, by0 + bh, 12);
    s += `<g transform="rotate(84 ${tx + 40} ${ty + 4})">${pc("p", "b", tx + 40, ty + 4, 11)}</g>`;
  }
  // a cup of cocoa on the table's edge, steam curling
  s += `<path d="M${tx - 44} ${ty - 2} h11 l-1.6 8 h-7.8Z" fill="#fffaf0" ${S(1.4)}/><ellipse cx="${tx - 38.5}" cy="${ty - 2}" rx="5.5" ry="1.3" fill="#8a5a3a"/><path d="M${tx - 33} ${ty} c3 0 3 4 0 4" fill="none" ${S(1.3)}/><path d="M${tx - 40} ${ty - 6} c-2 -3 2 -4 0 -7" fill="none" stroke="#fffaf0" stroke-width="1.4" stroke-linecap="round"/>`;

  // ---- right: the bookcase against the wall ----
  s += prop("bookcase", { x: 340, y: FL + 2, size: 104 });

  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`;

  // the room takes the height left under the pal panel; on a short phone there is none and only the wall shows
  const panel = document.getElementById("palPanel");
  function fit() {
    if (!panel || !panel.offsetParent || !matchMedia("(max-width: 699px)").matches) { el.style.height = "0px"; return; }
    const left = innerHeight - panel.getBoundingClientRect().bottom - 10;
    el.style.height = (left < 64 ? 0 : Math.min(250, left)) + "px";
    el.classList.toggle("short", left < 214);   // the pennant only when it fits whole, never cut by the top edge
  }
  window.Room = { fit };
  addEventListener("resize", fit);
  fit();
})();
