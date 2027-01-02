// The mock-up of the tide pool screen: run on the real Mole Pop page (after art.js and game.js), it holds the game still
// and swaps in the pools, the creatures and a beach. For pictures only; the game never loads it.
window.tideMock = (name, tag, up, again) => {
  if (!again) setTimeout(() => tideMock(name, tag, up, true), 400);   // the game lays itself out again when the words change
  document.querySelector("#sign").style.display = "none";
  const T = TIDE_ART, O = T.O, S = (w) => T.S(w), spots = __mp.pose([], 6), $ = (q) => document.querySelector(q);
  const st = $("#stage").getBoundingClientRect(), W = Math.round(st.width), H = Math.round(st.height), sc = spots[0][2], sand = Math.round(spots[0][1] - 84 * sc);
  document.querySelectorAll(".mp-cell").forEach((c, i) => { const u = up[i] || []; c.innerHTML = `<svg viewBox="0 -20 120 170" style="overflow:visible;width:100%;height:100%">${T.hole(u[0], u[1] || "up", { deco: i, k: u[2] == null ? 1 : u[2] })}</svg>`; });
  const u = Math.max(0.8, Math.min(1.5, W / 364)), sea = sand * 0.66, cloud = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-30 0 C-31 -11 -21 -17 -13 -13 C-9 -24 9 -26 14 -16 C23 -20 32 -11 30 0 Z" fill="#fffaf3" ${S(2.4 / k)}/>`;
  const R = (i, a) => (i * a) % 1, wave = (x, y) => `<path d="M${x} ${y} q6 -4 12 0 t12 0" fill="none" stroke="#eefbfd" stroke-width="2.6" stroke-linecap="round"/>`;
  const shell = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-5 8 L-12 -2 C-12 -14 12 -14 12 -2 L5 8 Z" fill="#f7c3a4" ${S(2.4)}/><path d="M0 5 V-8 M-3 5 L-7 -5 M3 5 L7 -5" stroke="#dd9a7a" stroke-width="1.8" stroke-linecap="round"/></g>`;
  const free = (x, y) => spots.every(([a, b, s]) => Math.abs(x - a) > 78 * s); let bits = "", n = 0;
  for (let i = 1; i < 90 && n < 26; i++) { const x = R(i, 0.618034) * W, y = sand + 22 + R(i, 0.414214) * (H - sand - 34); const open = free(x, y); if (x < 12 || x > W - 12) continue; n++;
    bits += open && n % 7 === 1 ? shell(x, y, 0.72) : open && n % 7 === 4 ? T.stone(x, y, 7) : `<circle cx="${x}" cy="${y}" r="${1.5 + (i % 3) * 0.5}" fill="${i % 2 ? "#d6b57a" : "#fbe9c4"}"/>`; }
  const lx = W * 0.86, ly = sand - 30 * u, k = Math.min(u, (ly - 8) / 84);
  $("#scene").innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#cfeaf5"/><circle cx="${W * 0.47}" cy="${sand * 0.34}" r="${17 * u}" fill="#ffd45e" ${S(2.6)}/>${cloud(W * 0.24, sand * 0.55, 0.72 * u)}${cloud(W * 0.66, sand * 0.27, 0.62 * u)}
<path d="M-5 ${sea} C${W * 0.08} ${sea - 26 * u} ${W * 0.2} ${sea - 22 * u} ${W * 0.33} ${sea} Z" fill="#b9dca4" ${S(2.4)}/><rect x="-5" y="${sea}" width="${W + 10}" height="${sand - sea + 12}" fill="#7cc6de" ${S(2.6)}/>${wave(W * 0.12, sea + 12)}${wave(W * 0.36, sea + 20)}${wave(W * 0.52, sea + 10)}
<path d="M${W * 0.58} ${sand + 6} C${W * 0.66} ${sand - 16 * u} ${W * 0.7} ${ly + 2} ${W * 0.78} ${ly} L${W + 6} ${ly - 3} V${sand + 6} Z" fill="#d9b598" ${S(2.8)}/><path d="M${W * 0.74} ${ly + 3} C${W * 0.8} ${ly - 9 * u} ${W * 0.94} ${ly - 9 * u} ${W + 6} ${ly - 7} V${ly + 7} C${W * 0.92} ${ly + 3} ${W * 0.84} ${ly + 11} ${W * 0.74} ${ly + 3} Z" fill="#a6d888" ${S(2.4)}/>
<g transform="translate(${lx} ${ly + 1}) scale(${k})"><path d="M-12 0 L-8 -50 H8 L12 0 Z" fill="#fffaf3" ${S(2.6 / k)}/><path d="M-10.6 -17 L-9.3 -33 H9.3 L10.6 -17 Z" fill="#e8705a" ${S(2.2 / k)}/><path d="M-4 0 V-8 C-4 -13 4 -13 4 -8 V0 Z" fill="#b98455" ${S(2 / k)}/><rect x="-7" y="-64" width="14" height="12" fill="#ffe08a" ${S(2.4 / k)}/><rect x="-12" y="-54" width="24" height="5" rx="2" fill="#e8d6bd" ${S(2.2 / k)}/><path d="M-10 -64 C-8 -76 8 -76 10 -64 Z" fill="#e8705a" ${S(2.4 / k)}/></g>
<path d="M-6 ${sand + 2} C${W * 0.2} ${sand - 5} ${W * 0.4} ${sand + 8} ${W * 0.62} ${sand + 1} S${W * 0.9} ${sand + 2} ${W + 6} ${sand} V${H + 6} H-6 Z" fill="#f3dcae" ${S(2.8)}/><path d="M-4 ${sand + 7} C${W * 0.2} ${sand} ${W * 0.4} ${sand + 13} ${W * 0.58} ${sand + 7}" fill="none" stroke="#fffaf0" stroke-width="5" stroke-linecap="round"/>${bits}</svg>`;
  $("#stage").style.background = "#f3dcae"; document.documentElement.style.cssText = "--page:#d6ede6;--deep:#8fc2ba;--coral:#2b8580"; document.body.style.background = "#d6ede6";
  $(".hf-name").textContent = name; $(".hf-tag").textContent = tag; $("#hint").textContent = "Tap the creatures. Leave the pearl be!"; $("#clock").textContent = "0:31"; $("#score").textContent = "240";
  $("#orn").innerHTML = `<svg viewBox="-16 -16 32 28">${shell(0, 0, 1).replace(/stroke-width="2.4"/g, 'stroke-width="2.6"')}</svg>`;
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
  return [W, H, +sc.toFixed(3), sand, document.documentElement.scrollWidth];
};
