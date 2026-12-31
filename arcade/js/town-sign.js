/* The town's sign beside the mailbox (Jaime picked option A, 2026-12-30): a flat wooden board on two posts with a little
 * sun peeking over it (a moon at night), reading the town's name (js/town-name.js, Sunville unless renamed). It redraws as the name is
 * typed in Edit town. A tap opens Edit town at its Town name box.
 * Any name up to 16 letters fits the same board: the words shrink to fit, and a long name goes on two lines. */
(function () {
  "use strict";
  const mb = document.getElementById("sq-mailbox"); if (!mb || !window.COZY_TOWN) return;
  const O = "#7a4e32", FONT = "ui-rounded, 'SF Pro Rounded', Nunito, 'Varela Round', 'Segoe UI', system-ui, sans-serif";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const ctx = document.createElement("canvas").getContext("2d");
  const width = (t, px) => { ctx.font = `900 ${px}px ${FONT}`; return ctx.measureText(t).width; };
  const ROOM = 100, BIG = 22, ONE_MIN = 15, TWO = 15;   // the cream panel is 110 wide; one line 22 down to 15, then two
  const fit = (t, max) => Math.min(max, Math.floor(max * ROOM / Math.max(1, width(t, max)) * 10) / 10);
  // the lines and their size: one line when it stays big enough, else two, split at the space nearest the middle
  // (a name with no space splits in the middle)
  function lines(name) {
    if (fit(name, BIG) >= ONE_MIN) return { rows: [name], px: fit(name, BIG) };
    const ch = Array.from(name), mid = ch.length / 2;
    let cut = -1;
    ch.forEach((c, i) => { if (c === " " && (cut < 0 || Math.abs(i - mid) < Math.abs(cut - mid))) cut = i; });
    const rows = cut > 0 ? [ch.slice(0, cut).join(""), ch.slice(cut + 1).join("")] : [ch.slice(0, Math.ceil(mid)).join(""), ch.slice(Math.ceil(mid)).join("")];
    return { rows, px: Math.min(fit(rows[0], TWO), fit(rows[1], TWO)) };
  }
  const tuft = '<path d="M0 0 L-5 -9 L-1.5 -3.5 L0.5 -12 L2.5 -3.5 L6 -10 L5 0Z" fill="#86bd74" stroke="' + O + '" stroke-width="1.6" stroke-linejoin="round"/>';
  const sun = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M0 -16 V-21" stroke="#e8a23a" stroke-width="2.6" stroke-linecap="round" transform="rotate(${a})"/>`).join("");
  // at night the sun peeking over the board is a moon (Jaime, 2026-12-30)
  const NIGHT = !!(window.TOWN_SEASON && window.TOWN_SEASON.state.night);
  const MOON = `<path d="M4,-17 A17,17 0 1 0 16,8 A12,12 0 1 1 4,-17Z" fill="#ffe08a" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`;
  function draw(name) {
    const L = lines(name), gap = L.px * 1.04, n = L.rows.length;   // baselines centred on the panel (its middle is y 64)
    const words = L.rows.map((r, i) => `<text x="75" y="${(64 + (i - (n - 1) / 2) * gap + L.px * 0.36).toFixed(1)}" text-anchor="middle" font-size="${L.px}" font-weight="900" fill="${O}">${esc(r)}</text>`).join("");
    return `<svg viewBox="0 0 150 176" aria-hidden="true" font-family="${FONT}">
      <ellipse class="gp" cx="75" cy="166" rx="56" ry="7.5" fill="#9ccf86" stroke="${O}" stroke-width="2"/>
      <rect x="32" y="60" width="12" height="105" rx="3" fill="#c99a62" stroke="${O}" stroke-width="2.4"/><path d="M37 96 V112 M39 130 V146" stroke="#b07a48" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="106" y="60" width="12" height="105" rx="3" fill="#c99a62" stroke="${O}" stroke-width="2.4"/><path d="M111 100 V118 M113 136 V150" stroke="#b07a48" stroke-width="1.6" stroke-linecap="round"/>
      <g transform="translate(75 38)">${NIGHT ? MOON : `${sun}<circle r="13" fill="#ffd166" stroke="${O}" stroke-width="2.2"/>`}</g>
      <rect x="8" y="36" width="134" height="56" rx="9" fill="#e9b47a" stroke="${O}" stroke-width="2.8"/>
      <circle cx="19" cy="46" r="2" fill="${O}"/><circle cx="131" cy="46" r="2" fill="${O}"/><circle cx="19" cy="82" r="2" fill="${O}"/><circle cx="131" cy="82" r="2" fill="${O}"/>
      <rect x="20" y="46" width="110" height="36" rx="6" fill="#fdf3dc" stroke="${O}" stroke-width="2.6"/>
      ${words}
      <g class="gt"><g transform="translate(24 166)">${tuft}</g><g transform="translate(50 167) scale(.8)">${tuft}</g><g transform="translate(97 167) scale(.85)">${tuft}</g><g transform="translate(124 166)">${tuft}</g>
      <g transform="translate(62 160)"><path d="M0 6 V-4" stroke="#6ea95f" stroke-width="1.8" stroke-linecap="round"/><circle cy="-6" r="3.6" fill="#f6b8c4" stroke="${O}" stroke-width="1.3"/><circle cy="-6" r="1.3" fill="#f2c94c"/></g></g>
      <ellipse cx="88" cy="167" rx="5" ry="2.8" fill="#d6cdbd" stroke="${O}" stroke-width="1.3"/>
    </svg>`;
  }
  // the sign and the mailbox stand side by side on one patch of ground, under the board on a phone
  const foot = document.createElement("div"); foot.className = "sq-foot";
  mb.parentNode.insertBefore(foot, mb);
  const sign = document.createElement("button"); sign.type = "button"; sign.className = "tsign"; sign.id = "town-sign";
  foot.appendChild(sign); foot.appendChild(mb);
  function paint(name) { sign.innerHTML = draw(name); sign.setAttribute("aria-label", `${name}: the town sign. Tap to rename the town`); }
  paint(window.COZY_TOWN.get());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => paint(window.COZY_TOWN.get()));
  addEventListener("cozy:townname", (e) => paint(e.detail || window.COZY_TOWN.get()));
  // a tap: Edit town, scrolled to the top, the name box ready to type in
  sign.addEventListener("click", () => {
    const eb = document.getElementById("edit-btn"); if (!eb) return;
    eb.click();
    const box = document.querySelector("#sheet .sheet-in"); if (box) box.scrollTop = 0;
    const i = document.getElementById("tn-in"); if (i) { i.focus({ preventScroll: true }); try { i.select(); } catch (e) {} }
  });
})();
