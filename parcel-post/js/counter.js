/* Tartlet's patisserie counter under the game on upright screens (2027-01-02, the Tartlet reskin; it replaces the post
   office counter). A pale marble counter top with soft veins and a panelled oak front with brass pulls; on it, left to
   right: a cake stand under a glass dome with a little raspberry tartlet, a stack of fluted tart tins, a rolling pin by a
   bowl of raspberries, a teacup whose steam drifts up (the gentle movement), and a jar of vanilla pods with the
   P & Co. card. Flat fills and the one house outline, no gleam streaks. Counter.fit() gives it the height left under
   Camel (none on a short screen). */
(function () {
  "use strict";
  const el = document.getElementById("counter");
  if (!el) return;
  const O = "#7a4e32";
  const S = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const W = 390, H = 190, T = 80;   // T: the counter top's front edge
  const top = T - 7;                 // where things stand
  const sh = (x, rx) => `<ellipse cx="${x}" cy="${top + 1}" rx="${rx}" ry="3.2" fill="#5a3420" opacity=".16"/>`;
  let s = "";

  // ---- the counter: marble top with soft veins, a lit front edge, then the oak front with panels and brass pulls ----
  s += `<path d="M-10 ${T + 8} H${W + 10} V${H + 10} H-10Z" fill="#c48e58" ${S(2.4)}/>`;
  s += `<path d="M-10 ${T - 9} H${W + 10} V${T + 8} H-10Z" fill="#f4ece2" ${S(2.4)}/>`;
  s += `<path d="M20 ${T - 6} q30 6 62 2 t70 3 M180 ${T - 2} q24 -5 50 -1 t60 1 M300 ${T - 7} q20 4 44 3" fill="none" stroke="#e2d2c6" stroke-width="1.3" stroke-linecap="round"/>`;
  s += `<path d="M120 ${T - 7} q8 5 20 4 M256 ${T + 1} q10 -3 22 0" fill="none" stroke="#d9c4ba" stroke-width="1" stroke-linecap="round"/>`;
  s += `<path d="M-10 ${T + 4} H${W + 10}" stroke="#e6d8ca" stroke-width="2.4"/>`;
  s += `<path d="M-10 ${T + 11} H${W + 10}" stroke="#a8743f" stroke-width="2"/>`;
  const pw = 86;
  for (let i = 0; i < 5; i++) {
    const x = -30 + i * (pw + 8), y = T + 22;
    s += `<rect x="${x}" y="${y}" width="${pw}" height="62" rx="6" fill="#b98250" ${S(1.8)}/>`;
    s += `<rect x="${x + 7}" y="${y + 7}" width="${pw - 14}" height="48" rx="4" fill="#cc9a66" stroke="#a8743f" stroke-width="1.4"/>`;
    s += `<path d="M${x + 10} ${y + 10} h${pw - 24}" stroke="#ddb07e" stroke-width="1.6" stroke-linecap="round"/>`;
    s += `<circle cx="${x + pw / 2}" cy="${y + 31}" r="3.4" fill="#e0bd72" ${S(1.4)}/>`;
  }

  // ---- a cake stand under a glass dome, a little raspberry tartlet on it ----
  const cx = 58;
  s += sh(cx, 30);
  s += `<path d="M${cx - 12} ${top} h24 l-4 -6 h-16Z" fill="#fbf6ee" ${S(1.6)}/><rect x="${cx - 4}" y="${top - 20}" width="8" height="15" rx="2" fill="#fbf6ee" ${S(1.6)}/>`;
  s += `<ellipse cx="${cx}" cy="${top - 21}" rx="32" ry="5" fill="#fbf6ee" ${S(1.8)}/>`;
  // the tartlet: golden fluted rim, custard, raspberries
  s += `<path d="M${cx - 20} ${top - 24} q0 -9 20 -9 q20 0 20 9 q-20 5 -40 0Z" fill="#dc9a3e" ${S(1.5)}/>`;
  s += `<ellipse cx="${cx}" cy="${top - 30}" rx="16" ry="3.6" fill="#fbe6a4" stroke="#ad621c" stroke-width="1"/>`;
  [[-9, -31], [-3, -33], [4, -32], [10, -30.5], [0, -29.5], [-6, -29], [7, -28.6]].forEach(([dx, dy]) => { s += `<circle cx="${cx + dx}" cy="${top + dy}" r="3" fill="#d8304e" stroke="${O}" stroke-width="1"/>`; });
  for (let i = 0; i < 7; i++) s += `<path d="M${cx - 17 + i * 5.6} ${top - 27} v4" stroke="#ad621c" stroke-width="1" stroke-linecap="round"/>`;
  // the dome: a clear bell with a soft tint and its round knob (no glare streaks)
  s += `<path d="M${cx - 29} ${top - 22} C${cx - 30} ${top - 62} ${cx + 30} ${top - 62} ${cx + 29} ${top - 22}Z" fill="#e6f2f0" opacity=".45"/>`;
  s += `<path d="M${cx - 29} ${top - 22} C${cx - 30} ${top - 62} ${cx + 30} ${top - 62} ${cx + 29} ${top - 22}" fill="none" ${S(1.8)}/>`;
  s += `<circle cx="${cx}" cy="${top - 55}" r="4" fill="#fbf6ee" ${S(1.6)}/>`;

  // ---- a stack of fluted tart tins ----
  const tx = 138;
  s += sh(tx, 26);
  for (let i = 0; i < 3; i++) {
    const y = top - 4 - i * 8, rx = 24 - i * 3;
    s += `<path d="M${tx - rx} ${y - 6} L${tx - rx + 3} ${y} H${tx + rx - 3} L${tx + rx} ${y - 6}Z" fill="${i === 1 ? "#c9c2b8" : "#d8d2c8"}" ${S(1.5)}/>`;
    for (let k = 1; k < 8; k++) s += `<path d="M${tx - rx + 3 + k * (2 * rx - 6) / 8} ${y - 5.5} v5" stroke="#a9a196" stroke-width="1" stroke-linecap="round"/>`;
    s += `<ellipse cx="${tx}" cy="${y - 6}" rx="${rx}" ry="2.6" fill="#ece7df" ${S(1.4)}/>`;
  }

  // ---- a rolling pin, and a little bowl of raspberries ----
  s += `<ellipse cx="206" cy="${top + 1}" rx="40" ry="3" fill="#5a3420" opacity=".14"/>`;
  s += `<rect x="168" y="${top - 10}" width="9" height="6" rx="3" fill="#b98250" ${S(1.4)}/><rect x="235" y="${top - 10}" width="9" height="6" rx="3" fill="#b98250" ${S(1.4)}/>`;
  s += `<rect x="176" y="${top - 13}" width="60" height="12" rx="5.5" fill="#e6c08c" ${S(1.6)}/><path d="M181 ${top - 10} h48" stroke="#f2d6ac" stroke-width="1.8" stroke-linecap="round"/>`;
  const bx = 256;
  s += sh(bx, 16);
  [[-8, -15], [-2, -18], [5, -16], [10, -13], [0, -13]].forEach(([dx, dy]) => { s += `<circle cx="${bx + dx}" cy="${top + dy}" r="4" fill="#d8304e" stroke="${O}" stroke-width="1.1"/><circle cx="${bx + dx - 1.2}" cy="${top + dy - 1.2}" r="1" fill="#f07a8a"/>`; });
  s += `<path d="M${bx - 15} ${top - 12} q15 16 30 0Z" fill="#a9c8d8" ${S(1.6)}/><path d="M${bx - 15} ${top - 12} h30" ${S(1.6)}/>`;

  // ---- a teacup on its saucer, the steam drifting up ----
  const ux = 304;
  s += sh(ux, 20);
  s += `<ellipse cx="${ux}" cy="${top - 2}" rx="20" ry="3.6" fill="#fbf6ee" ${S(1.6)}/>`;
  s += `<path d="M${ux - 13} ${top - 20} h26 q-1 14 -13 16 q-12 -2 -13 -16Z" fill="#f6c3cd" ${S(1.7)}/>`;
  s += `<path d="M${ux + 12} ${top - 16} q8 0 6 6 q-2 4 -8 3" fill="none" ${S(1.6)}/>`;
  s += `<ellipse cx="${ux}" cy="${top - 20}" rx="13" ry="2.6" fill="#b5703a" ${S(1.3)}/>`;
  s += `<path d="M${ux - 7} ${top - 13} q7 3 14 0" fill="none" stroke="#fbe6ec" stroke-width="1.6" stroke-linecap="round"/>`;
  [[-4, 0], [4, 1.4]].forEach(([dx, d]) => {
    s += `<path d="M${ux + dx} ${top - 26} c-4 -6 4 -9 0 -16" fill="none" stroke="#fffaf3" stroke-width="2.6" stroke-linecap="round" opacity="0">`
      + `<animate attributeName="opacity" values="0;.85;0" dur="3.6s" begin="${d}s" repeatCount="indefinite"/>`
      + `<animateTransform attributeName="transform" type="translate" values="0 4;0 -8" dur="3.6s" begin="${d}s" repeatCount="indefinite"/></path>`;
  });

  // ---- a jar of vanilla pods, the P & Co. card leaning on it ----
  const jx = 360;
  s += sh(jx, 17);
  [[-5, -58, -8], [0, -62, 3], [5, -56, 10]].forEach(([dx, dy, r]) => { s += `<path d="M${jx + dx} ${top - 6} L${jx + dx + Math.sin(r * Math.PI / 180) * 50} ${top + dy}" stroke="#3a2212" stroke-width="3.2" stroke-linecap="round"/>`; });
  s += `<rect x="${jx - 14}" y="${top - 36}" width="28" height="36" rx="6" fill="#e6f2f0" opacity=".6"/><rect x="${jx - 14}" y="${top - 36}" width="28" height="36" rx="6" fill="none" ${S(1.7)}/>`;
  s += `<rect x="${jx - 15}" y="${top - 40}" width="30" height="6" rx="2" fill="#c49a48" ${S(1.5)}/>`;
  s += `<g transform="translate(${jx - 22} ${top - 14}) rotate(-10)"><rect x="-14" y="-9" width="28" height="16" rx="2" fill="#f6eedd" ${S(1.4)}/><text y="2.6" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-style="italic" font-weight="600" font-size="7" fill="#c49a48">P &amp; Co.</text></g>`;

  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${s}</svg>`;

  // the counter takes the height left under Camel; a short screen has none, so only the wall shows
  const foot = document.getElementById("foot");
  function fit() {
    const upright = matchMedia("(orientation: portrait)").matches;
    const left = upright && foot ? innerHeight - foot.getBoundingClientRect().bottom - 6 : 0;
    el.style.height = (left < 70 ? 0 : Math.min(200, left)) + "px";
    document.body.classList.toggle("has-counter", left >= 70);
  }
  window.Counter = { fit };
  addEventListener("resize", fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(document.getElementById("app"));
  fit();
})();
