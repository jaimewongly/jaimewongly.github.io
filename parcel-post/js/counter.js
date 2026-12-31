/* The post office counter under the game on phones (phone glow-up, 2026-12-31). It replaces the plain counter strip
   (css body::after, which iPads held upright still use) with a panelled oak counter filling the space under Camel:
   a rubber stamp rack and an open ink pad, a stack of parcels tied with twine, a dial parcel scale with a parcel on
   its pan, a sheet of postage stamps and a slumped mail sack. Below the top, the counter front with label drawers,
   one left open with a letter peeking out. Flat fills and the one house outline. The P.O. box wall stays as it was.
   Counter.fit() gives it the height left under Camel (none on a short phone). */
(function () {
  "use strict";
  const el = document.getElementById("counter");
  if (!el) return;
  const O = "#7a4e32";
  const S = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const W = 390, H = 190, T = 80;   // T: the counter top's front edge
  let s = "";

  // ---- the counter: an oak top with a lit front edge, then the panelled front with a row of label drawers ----
  s += `<path d="M-10 ${T + 8} H${W + 10} V${H + 10} H-10Z" fill="#c48e58" ${S(2.4)}/>`;
  s += `<path d="M-10 ${T - 6} H${W + 10} V${T + 8} H-10Z" fill="#e0b27a" ${S(2.4)}/><path d="M-10 ${T - 3} H${W + 10}" stroke="#f0cf9e" stroke-width="2"/>`;
  s += `<path d="M-10 ${T + 11} H${W + 10}" stroke="#a8743f" stroke-width="2"/>`;
  // drawers: brass label frames and pulls; the third one stands open with a letter in it
  const dw = 70, dy = T + 18, dh = 30;
  for (let i = 0; i < 6; i++) {
    const x = -22 + i * (dw + 6);
    if (i === 3) {
      s += `<path d="M${x} ${dy} h${dw} v${dh} h${-dw}Z" fill="#74482d" ${S(1.8)}/>`;
      s += `<path d="M${x + 8} ${dy + 6} l26 -8 l4 14 l-26 8Z" fill="#fffdf7" ${S(1.4)}/><path d="M${x + 9} ${dy + 7} l14 5 l11 -13" fill="none" ${S(1)}/><path d="M${x + 30} ${dy - 1} h5 v6 h-5Z" fill="#8fbdf0" ${S(0.8)}/>`;
      s += `<path d="M${x - 4} ${dy + 8} h${dw + 8} v${dh} h${-dw - 8}Z" fill="#d6a46c" ${S(1.8)}/><path d="M${x - 2} ${dy + 11} h${dw + 4}" stroke="#e8c08a" stroke-width="1.6"/>`;
      s += `<path d="M${x + dw / 2 - 12} ${dy + 15} h24 v9 h-24Z" fill="#fffaf3" stroke="#c9a050" stroke-width="1.8"/><path d="M${x + dw / 2 - 7} ${dy + 19.5} h14" stroke="#c9b8a4" stroke-width="1.2" stroke-linecap="round"/>`;
      s += `<path d="M${x + dw / 2 - 6} ${dy + 31} h12" ${S(3.6)}/><path d="M${x + dw / 2 - 6} ${dy + 31} h12" stroke="#e0bd72" stroke-width="1.8" stroke-linecap="round"/>`;
      continue;
    }
    s += `<path d="M${x} ${dy} h${dw} v${dh} h${-dw}Z" fill="#d6a46c" ${S(1.8)}/><path d="M${x + 2} ${dy + 3} h${dw - 4}" stroke="#e8c08a" stroke-width="1.6"/><path d="M${x + 2} ${dy + dh - 2} h${dw - 4}" stroke="#b47e4a" stroke-width="1.4"/>`;
    s += `<path d="M${x + dw / 2 - 12} ${dy + 6} h24 v9 h-24Z" fill="#fffaf3" stroke="#c9a050" stroke-width="1.8"/><path d="M${x + dw / 2 - 7} ${dy + 10.5} h${8 + (i % 3) * 3}" stroke="#c9b8a4" stroke-width="1.2" stroke-linecap="round"/>`;
    s += `<path d="M${x + dw / 2 - 6} ${dy + 22} h12" ${S(3.6)}/><path d="M${x + dw / 2 - 6} ${dy + 22} h12" stroke="#e0bd72" stroke-width="1.8" stroke-linecap="round"/>`;
  }
  // a lower rail and the second panel row, running on off the bottom of the screen
  s += `<path d="M-10 ${dy + dh + 8} H${W + 10}" stroke="#a8743f" stroke-width="2"/>`;
  for (let i = 0; i < 4; i++) { const x = -14 + i * 104; s += `<path d="M${x} ${dy + dh + 16} h92 v60 h-92Z" fill="#cf9a62" ${S(1.6)}/><path d="M${x + 6} ${dy + dh + 22} h80 v48 h-80Z" fill="none" stroke="#b47e4a" stroke-width="1.4"/>`; }

  // ---- on the counter (each standing on the top's back line, y = T - 6, with a small flat shadow) ----
  const top = T - 6, sh = (x, rx) => `<ellipse cx="${x}" cy="${top + 1}" rx="${rx}" ry="2.6" fill="#a8743f" opacity=".45"/>`;

  // the rubber stamp rack: a base, two posts and a rail, three stamps hanging by their handles
  const kx = 40;
  s += sh(kx, 30);
  s += `<path d="M${kx - 28} ${top} h56 v-6 h-56Z" fill="#a8743f" ${S(1.8)}/><path d="M${kx - 24} ${top - 6} V${top - 44} M${kx + 24} ${top - 6} V${top - 44}" ${S(5)}/><path d="M${kx - 24} ${top - 6} V${top - 44} M${kx + 24} ${top - 6} V${top - 44}" stroke="#c48e58" stroke-width="2.6"/>`;
  s += `<path d="M${kx - 28} ${top - 44} h56" ${S(6)}/><path d="M${kx - 28} ${top - 44} h56" stroke="#d6a46c" stroke-width="3"/>`;
  [["#e8687f", -12], ["#6f9fd6", 0], ["#3f9e62", 12]].forEach(([c, dx]) => {
    const x = kx + dx;
    s += `<circle cx="${x}" cy="${top - 38}" r="3.6" fill="#c98d52" ${S(1.4)}/><path d="M${x - 1.6} ${top - 35} h3.2 v9 h-3.2Z" fill="#dfa86d" ${S(1.2)}/><path d="M${x - 5} ${top - 26} h10 v4 h-10Z" fill="#c48e58" ${S(1.2)}/><path d="M${x - 4.4} ${top - 22} h8.8 v3 h-8.8Z" fill="${c}" ${S(1.1)}/>`;
  });
  // the open ink pad, lid tipped back
  s += sh(88, 18);
  s += `<path d="M74 ${top - 10} l28 0 l-3 -9 l-22 0Z" fill="#8fbdf0" ${S(1.6)}/><path d="M72 ${top} h32 v-8 h-32Z" fill="#6f9fd6" ${S(1.8)}/><path d="M75 ${top - 6} h26 v-3 h-26Z" fill="#3f5f8e"/><path d="M76 ${top - 3} h7" stroke="#a9cdf4" stroke-width="1.4" stroke-linecap="round"/>`;

  // the parcel stack: two kraft boxes tied with red-and-white twine, a label with lines and a stamp, the top one smaller
  const box = (x, y, w, h, tw) => `<path d="M${x} ${y} h${w} v${-h} h${-w}Z" fill="#e3bf8a" ${S(1.8)}/><path d="M${x + 2} ${y - h + 3} h${w - 4}" stroke="#f0d3a6" stroke-width="1.6"/><path d="M${x + w - 3} ${y - h + 3} v${h - 5}" stroke="#c99d64" stroke-width="1.6"/>` +
    `<path d="M${x + tw} ${y} v${-h} M${x} ${y - h / 2} h${w}" stroke="#e8687f" stroke-width="2.4"/><path d="M${x + tw} ${y} v${-h} M${x} ${y - h / 2} h${w}" stroke="#fffaf3" stroke-width="0.9" stroke-dasharray="2 2"/>`;
  s += sh(150, 30);
  s += box(124, top, 52, 26, 20);
  s += `<path d="M${152} ${top - 21} h18 v11 h-18Z" fill="#fffdf7" ${S(1.2)}/><path d="M155 ${top - 17} h8 M155 ${top - 13.5} h11" stroke="#c9b8a4" stroke-width="1.1" stroke-linecap="round"/><path d="M165.5 ${top - 20} h3.6 v4.2 h-3.6Z" fill="#ff8fa6" ${S(0.7)}/>`;
  s += box(132, top - 26, 36, 18, 18);
  s += `<path d="M150 ${top - 44} c-6 -7 -11 -3 -6 0 c-5 3 0 7 6 0 c6 7 11 3 6 0 c5 -3 0 -7 -6 0Z" fill="#ff8fa6" ${S(1.3)}/><circle cx="150" cy="${top - 44}" r="1.8" fill="#e8687f" ${S(1)}/>`;

  // the parcel scale: a cast base, a pillar, the dial (numbers as ticks, a red needle) and a pan with a parcel on it
  const sx = 238;
  s += sh(sx, 30);
  s += `<path d="M${sx - 28} ${top} C${sx - 28} ${top - 8} ${sx - 20} ${top - 12} ${sx} ${top - 12} C${sx + 20} ${top - 12} ${sx + 28} ${top - 8} ${sx + 28} ${top}Z" fill="#9aa7b4" ${S(1.8)}/><path d="M${sx - 18} ${top - 6} h36" stroke="#c7d0d9" stroke-width="1.6" stroke-linecap="round"/>`;
  s += `<circle cx="${sx}" cy="${top - 30}" r="17" fill="#c7d0d9" ${S(2)}/><circle cx="${sx}" cy="${top - 30}" r="13" fill="#fffaf3" ${S(1.4)}/>`;
  for (let i = 0; i < 9; i++) { const a = (-130 + i * 32.5) * Math.PI / 180, r0 = i % 2 ? 10.4 : 9.2; s += `<path d="M${sx + Math.sin(a) * r0} ${top - 30 - Math.cos(a) * r0} L${sx + Math.sin(a) * 12} ${top - 30 - Math.cos(a) * 12}" stroke="${O}" stroke-width="1" stroke-linecap="round"/>`; }
  s += `<path d="M${sx} ${top - 30} L${sx + 7} ${top - 38}" stroke="#e05a6c" stroke-width="1.8" stroke-linecap="round"/><circle cx="${sx}" cy="${top - 30}" r="1.8" fill="${O}"/>`;
  s += `<path d="M${sx - 4} ${top - 47} h8 v-3 h-8Z" fill="#9aa7b4" ${S(1.4)}/><path d="M${sx - 26} ${top - 50} h52 l-4 -4 h-44Z" fill="#c7d0d9" ${S(1.8)}/>`;
  s += box(sx - 16, top - 54, 32, 18, 12);
  // a sheet of postage stamps lying flat, perforated, one stamp torn away
  s += sh(300, 22);
  s += `<path d="M280 ${top} l42 0 l-4 -10 l-42 0Z" fill="#fffaf3" ${S(1.6)}/>`;
  [[283, "#e8687f"], [292, "#8fbdf0"], [301, "#f3c85a"], [310, "#3f9e62"]].forEach(([x, c], i) => { if (i !== 2) s += `<path d="M${x - 1} ${top - 2} l7 0 l-2.4 -6 l-7 0Z" fill="${c}"/>`; });
  s += `<path d="M285 ${top - 5} h34" stroke="#c9b8a4" stroke-width="1" stroke-dasharray="1.4 1.4"/>`;
  // the mail sack, slumped, its tie loose and two letters peeking out
  const mx = 356;
  s += sh(mx, 26);
  s += `<path d="M${mx - 12} ${top - 44} l-3 -5 M${mx + 2} ${top - 46} l4 -6" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>`;
  s += `<path d="M${mx - 18} ${top - 40} l12 -10 l12 4 l-4 10Z" fill="#fffdf7" ${S(1.4)}/><path d="M${mx - 4} ${top - 44} l14 -8 l6 10 l-12 6Z" fill="#ffe0e4" ${S(1.4)}/>`;
  s += `<path d="M${mx - 24} ${top} C${mx - 30} ${top - 22} ${mx - 20} ${top - 34} ${mx - 14} ${top - 38} L${mx + 14} ${top - 38} C${mx + 22} ${top - 32} ${mx + 30} ${top - 18} ${mx + 26} ${top}Z" fill="#c9b48a" ${S(2)}/>`;
  s += `<path d="M${mx - 16} ${top - 36} h30" ${S(2.4)}/><path d="M${mx + 6} ${top - 36} c4 4 8 4 10 8" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>`;
  s += `<path d="M${mx - 20} ${top - 20} c2 -6 4 -10 7 -14" stroke="#e0cfa6" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M${mx + 16} ${top - 4} c2 -6 2 -14 -1 -22" stroke="#a8946c" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M${mx - 9} ${top - 22} h16 v11 h-16Z" fill="#fffdf7" ${S(1.3)}/><path d="M${mx - 8.4} ${top - 21.4} l7.4 5.4 l7.4 -5.4" fill="none" ${S(1.1)}/>`;

  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${s}</svg>`;

  // the counter takes the height left under Camel; a short phone has none, so only the wall shows
  const foot = document.getElementById("foot");
  function fit() {
    const phone = matchMedia("(max-width: 699px) and (orientation: portrait)").matches;
    const left = phone && foot ? innerHeight - foot.getBoundingClientRect().bottom - 6 : 0;
    el.style.height = (left < 70 ? 0 : Math.min(200, left)) + "px";
    document.body.classList.toggle("has-counter", left >= 70);
  }
  window.Counter = { fit };
  addEventListener("resize", fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(document.getElementById("app"));
  fit();
})();
