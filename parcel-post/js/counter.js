/* Tartlet's boutique (2027-01-02, second pass; Jaime: "so not ready luxury patisserie", and Camel is gone from the scene).
   One drawing behind the whole page, redrawn to the screen's size: panelled walls in a rich tone with gold mouldings and a
   scalloped valance along the top, and, in the room left under the buttons on upright screens, the patisserie itself: brass
   pendant lamps, a framed menu board, a marble-topped glass display case with rows of little tarts, a cake stand under its
   dome, a teacup and a potted herb. Gentle movement: the lamps sway a little, the tea steams, motes drift in the lamp light
   (all off with reduced motion). Flat fills and the one house outline, no stripes, no gingham, no gleam streaks.
   ?shop=a|b|c picks a direction (the mock-up); the default is SHOP below. */
(function () {
  "use strict";
  const el = document.getElementById("shop");
  if (!el) return;
  const O = "#7a4e32";
  const f1 = (v) => +v.toFixed(1);
  const S = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  // the three directions (mock 2027-01-02)
  const PAL = {
    a: { // Framboise: raspberry panelling, gold mouldings, an ivory case, brass pendants
      wall: "#d9899b", panel: "#e097a7", panelD: "#bb6478", mould: "#eec46a", val: "#fbf0e2", valD: "#efd9bf", valTrim: "#e0ac4e",
      base: "#fbf0e2", baseP: "#f3e0c8", baseD: "#dcc2a2", rail: "#d9a646", railL: "#f3d58a", menu: "#5d7a70", lamp: "#d9a646", pend: 2,
    },
    b: { // Pistache: pistachio panelling, ivory mouldings with a gold fillet, a blush case
      wall: "#a9c98f", panel: "#b7d49e", panelD: "#86aa6c", mould: "#fbf3e2", mould2: "#e0b04e", val: "#f6c3cd", valD: "#e89aaa", valTrim: "#e0ac4e",
      base: "#f4c6cc", baseP: "#f9d7db", baseD: "#d99aa5", rail: "#d9a646", railL: "#f3d58a", menu: "#4a3a30", lamp: "#fbf3e2", pend: 0,
    },
    c: { // Bleu de France: powder-blue panelling, ivory and gold, a raspberry awning over a walnut case
      wall: "#a9bfe3", panel: "#b9cceb", panelD: "#8098c4", mould: "#fbf3e2", mould2: "#e0b04e", val: "#fbf3e2", valD: "#e6d9c4", valTrim: "#e0ac4e",
      base: "#fbf0e2", baseP: "#f3e0c8", baseD: "#dcc2a2", rail: "#d9a646", railL: "#f3d58a", menu: "#34524a", lamp: "#d9a646", pend: 0, awning: "#d2496a", awningL: "#fbf0e2",
    },
  };
  const SHOP = "b";   // Pistache, picked after the mock (Mr. Picky: the pistachio sets off the red and blue fruit best)
  const pick = (new URLSearchParams(location.search).get("shop") || SHOP).toLowerCase();
  const P = PAL[pick] || PAL[SHOP];
  document.body.style.backgroundColor = P.wall;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", P.val);
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- the wall: tall panels with a gold (or ivory and gold) moulding, a dado line low down ----
  function wall(w, h, floor) {
    let s = `<rect x="-10" y="-10" width="${w + 20}" height="${h + 20}" fill="${P.wall}"/>`;
    const pw = w >= 700 ? 120 : 84, gap = 16, n = Math.ceil((w + gap) / (pw + gap)) + 1;
    const x0 = (w - (n * pw + (n - 1) * gap)) / 2, y0 = 30, y1 = Math.max(y0 + 80, floor - 14);
    for (let i = 0; i < n; i++) {
      const x = x0 + i * (pw + gap);
      s += `<rect x="${f1(x)}" y="${y0}" width="${pw}" height="${f1(y1 - y0)}" rx="3" fill="${P.panel}"/>`;
      s += `<rect x="${f1(x + 1.5)}" y="${y0 + 1.5}" width="${pw}" height="${f1(y1 - y0)}" rx="3" fill="none" stroke="${P.panelD}" stroke-width="1.4" opacity=".55"/>`;
      s += `<rect x="${f1(x)}" y="${y0}" width="${pw}" height="${f1(y1 - y0)}" rx="3" fill="none" stroke="${P.mould}" stroke-width="2.6"/>`;
      if (P.mould2) s += `<rect x="${f1(x + 6)}" y="${y0 + 6}" width="${pw - 12}" height="${f1(y1 - y0 - 12)}" rx="2" fill="none" stroke="${P.mould2}" stroke-width="1.2"/>`;
      // a small rosette at each panel's top centre
      s += `<circle cx="${f1(x + pw / 2)}" cy="${y0 - 8}" r="3.2" fill="${P.mould2 || P.mould}" stroke="${P.panelD}" stroke-width="1"/>`;
    }
    // the cornice band under the valance
    s += `<rect x="-10" y="12" width="${w + 20}" height="8" fill="${P.panelD}" opacity=".35"/>`;
    return s;
  }
  // ---- the scalloped valance along the top, seen from inside ----
  function valance(w, y, r, col, colD, trim) {
    let s = `<rect x="-10" y="${y - 12}" width="${w + 20}" height="12" fill="${col}"/>`;
    let d = `M-10 ${y}`;
    for (let x = -10; x < w + 2 * r; x += 2 * r) d += ` a${r} ${r * 0.9} 0 0 0 ${2 * r} 0`;
    s += `<path d="${d} V${y - 12} H-10Z" fill="${col}" ${S(1.8)}/>`;
    for (let x = -10 + r; x < w + 2 * r; x += 2 * r) s += `<circle cx="${x}" cy="${f1(y + r * 0.9 - 3)}" r="2" fill="${trim}" stroke="${O}" stroke-width="1"/>`;
    s += `<path d="M-10 ${y - 4} H${w + 10}" stroke="${colD}" stroke-width="2"/><path d="M-10 ${y - 12} H${w + 10}" ${S(1.8)}/>`;
    return s;
  }
  // ---- a little tart seen from the side: golden fluted crust, custard, its fruit ----
  const FR = [["#d8304e", "#f07a8a"], ["#4a58a4", "#7f8fd0"], ["#7cb342", "#c5e1a5"], ["#f29b24", "#f8c46a"], ["#4a2a5c", "#7e5a96"], ["#e0506e", "#f39aad"], ["#f6a57c", "#fbd0b4"]];
  function tart(x, y, k, sc = 1) {
    const [c, l] = FR[k % FR.length];
    let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${sc})">`;
    s += `<ellipse cx="0" cy="1" rx="19" ry="3.6" fill="#fbf6ee" ${S(1.3)}/>`;
    s += `<path d="M-15 -10 L-12.5 0 H12.5 L15 -10Z" fill="#dc9a3e" ${S(1.5)}/>`;
    for (let i = 1; i < 7; i++) s += `<path d="M${f1(-13.6 + i * 3.9)} -8.6 v7" stroke="#ad621c" stroke-width="1" stroke-linecap="round"/>`;
    s += `<ellipse cx="0" cy="-10" rx="15" ry="3.6" fill="#fbe6a4" ${S(1.3)}/>`;
    [[-8, -11.2], [-2.6, -12.6], [3, -12.2], [8.4, -10.8], [0.4, -10], [-5.4, -9.6], [5.6, -9.4]].forEach(([dx, dy]) => {
      s += `<circle cx="${dx}" cy="${dy}" r="2.7" fill="${c}" stroke="${O}" stroke-width=".9"/><circle cx="${dx - .8}" cy="${dy - .8}" r=".8" fill="${l}"/>`;
    });
    s += `<path d="M-1.6 -15.4 q1.6 -3 3.2 0 q-1.6 1.6 -3.2 0z" fill="#fffaf0" stroke="${O}" stroke-width=".9"/><rect x="2.2" y="-15.2" width="2.6" height="2" fill="#f2c24a" transform="rotate(20 3.5 -14.2)"/>`;
    return s + `</g>`;
  }
  // ---- the glass display case: marble top, glass front on brass, two shelves of tarts, a panelled base ----
  function vitrine(w, yT, G, h) {
    let s = "";
    const yg = yT + 9, yb = yg + G;
    // the inside: a soft ivory back, the two shelves of tarts
    s += `<rect x="-10" y="${yg}" width="${w + 20}" height="${G}" fill="#fbf3e6"/>`;
    const sh1 = yg + Math.round(G * 0.5), sh2 = yb - 5, step = w >= 700 ? 52 : 46, n = Math.max(2, Math.floor((w - 24) / step)), m0 = (w - (n - 1) * step) / 2;
    [sh1, sh2].forEach((yy, row) => {
      s += `<rect x="-10" y="${yy}" width="${w + 20}" height="4" fill="#e6efec" ${S(1.2)}/>`;
      for (let i = 0; i < n - (row ? 1 : 0); i++) s += tart(m0 + i * step + (row ? step / 2 : 0), yy - 1, i * 3 + row * 2, G >= 100 ? 1 : 0.86);
    });
    // the glass over it all: a faint tint, brass mullions, no glare streaks
    s += `<rect x="-10" y="${yg}" width="${w + 20}" height="${G}" fill="#dff0ee" opacity=".28"/>`;
    const bays = Math.max(2, Math.round(w / 150));
    for (let i = 1; i < bays; i++) { const x = f1(w * i / bays); s += `<rect x="${x - 2.5}" y="${yg}" width="5" height="${G}" fill="${P.rail}" ${S(1.2)}/>`; }
    // the marble top with two soft veins, brass rails above and below the glass
    s += `<rect x="-10" y="${yT}" width="${w + 20}" height="9" fill="#f7f1ea" ${S(1.8)}/>`;
    s += `<path d="M${f1(w * .08)} ${yT + 4} q${f1(w * .08)} 3 ${f1(w * .18)} 0 t${f1(w * .2)} 1 M${f1(w * .58)} ${yT + 5} q${f1(w * .1)} -3 ${f1(w * .22)} 0" fill="none" stroke="#ddd0c6" stroke-width="1.2" stroke-linecap="round"/>`;
    s += `<rect x="-10" y="${yg}" width="${w + 20}" height="4" fill="${P.rail}" ${S(1.3)}/><rect x="-10" y="${yb - 1}" width="${w + 20}" height="5" fill="${P.rail}" ${S(1.3)}/>`;
    // the panelled base with brass pulls, to the bottom of the screen
    s += `<rect x="-10" y="${yb + 4}" width="${w + 20}" height="${h - yb + 10}" fill="${P.base}" ${S(1.8)}/>`;
    const bh = h - yb - 14;
    if (bh > 14) {
      const pw = w >= 700 ? 150 : 110, gap = 10, m = Math.ceil((w + gap) / (pw + gap)) + 1, x0 = (w - (m * pw + (m - 1) * gap)) / 2;
      for (let i = 0; i < m; i++) {
        const x = x0 + i * (pw + gap), y = yb + 11;
        s += `<rect x="${f1(x)}" y="${y}" width="${pw}" height="${bh}" rx="3" fill="${P.baseP}" stroke="${P.baseD}" stroke-width="2"/>`;
        s += `<rect x="${f1(x + 5)}" y="${y + 5}" width="${pw - 10}" height="${Math.max(2, bh - 10)}" rx="2" fill="none" stroke="${P.rail}" stroke-width="1.3"/>`;
      }
    }
    return s;
  }
  // ---- things on the counter top ----
  function dome(cx, top) {
    let s = `<ellipse cx="${cx}" cy="${top + 1}" rx="30" ry="3" fill="#5a3420" opacity=".14"/>`;
    s += `<path d="M${cx - 12} ${top} h24 l-4 -6 h-16Z" fill="#fbf6ee" ${S(1.6)}/><rect x="${cx - 4}" y="${top - 18}" width="8" height="13" rx="2" fill="${P.rail}" ${S(1.5)}/>`;
    s += `<ellipse cx="${cx}" cy="${top - 19}" rx="30" ry="4.6" fill="#fbf6ee" ${S(1.8)}/>`;
    s += tart(cx, top - 22, 1, 1.15);
    s += `<path d="M${cx - 27} ${top - 20} C${cx - 28} ${top - 60} ${cx + 28} ${top - 60} ${cx + 27} ${top - 20}Z" fill="#e6f2f0" opacity=".4"/>`;
    s += `<path d="M${cx - 27} ${top - 20} C${cx - 28} ${top - 60} ${cx + 28} ${top - 60} ${cx + 27} ${top - 20}" fill="none" ${S(1.8)}/>`;
    return s + `<circle cx="${cx}" cy="${top - 52}" r="4" fill="${P.rail}" ${S(1.5)}/>`;
  }
  function teacup(ux, top) {
    // the house teacup (house/js/props.js, the rose-sprig china), with its steam
    let s = window.HOUSE_PROPS ? HOUSE_PROPS.svg("teacup", { x: ux, y: top, size: 40, variant: 0 }) : "";
    [[-4, 0], [4, 1.6]].forEach(([dx, d]) => {
      s += `<path d="M${ux + dx - 2} ${top - 31} c-4 -6 4 -9 0 -16" fill="none" stroke="#fffaf3" stroke-width="2.6" stroke-linecap="round" opacity="${still() ? .6 : 0}">`
        + (still() ? "" : `<animate attributeName="opacity" values="0;.85;0" dur="3.8s" begin="${d}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 4;0 -8" dur="3.8s" begin="${d}s" repeatCount="indefinite"/>`) + `</path>`;
    });
    return s;
  }
  // a potted herb (thyme: small leaves on fine stems) or a posy of pink pom-pom flowers, in a brass pot; it sways a little
  function pot(x, top, kind) {
    let s = `<ellipse cx="${x}" cy="${top + 1}" rx="15" ry="2.8" fill="#5a3420" opacity=".14"/>`;
    let g = "";
    if (kind === "thyme") {
      [[-9, -34, -14], [-3, -40, -4], [3, -41, 5], [9, -35, 14], [0, -36, 0]].forEach(([dx, dy, r], i) => {
        g += `<path d="M${x} ${top - 20} Q${x + dx * .4} ${top - 28} ${x + dx} ${top + dy}" fill="none" stroke="#5d7a3a" stroke-width="1.4" stroke-linecap="round"/>`;
        for (let t = 0; t < 4; t++) { const yy = top - 24 + (dy + 24) * (t + 1) / 4.4, xx = x + dx * (t + 1) / 4.4; g += `<ellipse cx="${f1(xx + (t % 2 ? 2 : -2))}" cy="${f1(yy)}" rx="2.6" ry="1.5" fill="${i % 2 ? "#7ea24e" : "#93b862"}" stroke="#4d6a30" stroke-width=".7" transform="rotate(${t % 2 ? 30 : -30} ${f1(xx + (t % 2 ? 2 : -2))} ${f1(yy)})"/>`; }
      });
    } else {
      [[-8, -36], [0, -42], [8, -35], [-3, -30], [5, -29]].forEach(([dx, dy], i) => {
        g += `<path d="M${x} ${top - 20} L${x + dx} ${top + dy}" stroke="#5d7a3a" stroke-width="1.4" stroke-linecap="round"/>`;
        g += `<circle cx="${x + dx}" cy="${top + dy}" r="5" fill="${i % 2 ? "#fbe3ea" : "#f3a9bd"}" stroke="${O}" stroke-width="1.1"/><circle cx="${x + dx}" cy="${top + dy}" r="2" fill="${i % 2 ? "#f3a9bd" : "#fbe3ea"}"/>`;
      });
    }
    s += `<g>${g}${still() ? "" : `<animateTransform attributeName="transform" type="rotate" values="-2 ${x} ${top - 20};2 ${x} ${top - 20};-2 ${x} ${top - 20}" dur="6.5s" repeatCount="indefinite"/>`}</g>`;
    s += `<path d="M${x - 12} ${top - 22} h24 l-3 22 h-18Z" fill="${P.rail}" ${S(1.6)}/><rect x="${x - 14}" y="${top - 25}" width="28" height="5" rx="2" fill="${P.railL}" ${S(1.4)}/>`;
    return s;
  }
  // the framed menu board: a gold frame, a dark board, the P & Co. name and a few chalk lines
  function menu(cx, y, mw, mh) {
    let s = `<path d="M${cx - 10} ${y - 12} L${cx} ${y - 20} L${cx + 10} ${y - 12}" fill="none" stroke="${P.rail}" stroke-width="1.6" stroke-linecap="round"/><circle cx="${cx}" cy="${y - 20}" r="2" fill="${P.rail}" ${S(1)}/>`;
    s += `<rect x="${cx - mw / 2 - 5}" y="${y - 12}" width="${mw + 10}" height="${mh + 10}" rx="3" fill="${P.rail}" ${S(1.8)}/>`;
    s += `<rect x="${cx - mw / 2}" y="${y - 7}" width="${mw}" height="${mh}" rx="1.5" fill="${P.menu}" stroke="#b07f2c" stroke-width="1.2"/>`;
    s += `<text x="${cx}" y="${y + 5}" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-style="italic" font-weight="600" font-size="10" fill="#f3d58a">P &amp; Co.</text>`;
    s += `<text x="${cx}" y="${y + 13}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="500" font-size="5.4" letter-spacing=".8" fill="#fbf3e6">TARTES DU JOUR</text>`;
    for (let i = 0; i < 3; i++) { const yy = y + 20 + i * 5.5; if (yy > y + mh - 10) break; s += `<path d="M${cx - mw / 2 + 9} ${yy} h${mw * .5} M${cx + mw / 2 - 18} ${yy} h9" stroke="#e8e2d6" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>`; }
    return s;
  }
  // a brass pendant lamp on its cord, with a warm pool of light and drifting motes; it sways a little
  function pendant(x, y0, y, i) {
    let s = `<g>`;
    s += `<ellipse cx="${x}" cy="${y + 34}" rx="46" ry="38" fill="url(#lampglow)"/>`;
    s += `<path d="M${x} ${y0} V${y}" stroke="${O}" stroke-width="2.2"/>`;
    s += `<rect x="${x - 3.5}" y="${y - 2}" width="7" height="6" rx="1.5" fill="${P.lamp}" ${S(1.3)}/>`;
    s += `<path d="M${x - 17} ${y + 17} Q${x - 17} ${y + 3} ${x} ${y + 3} Q${x + 17} ${y + 3} ${x + 17} ${y + 17}Z" fill="${P.lamp}" ${S(1.7)}/>`;
    s += `<path d="M${x - 17} ${y + 17} H${x + 17}" ${S(1.7)}/><path d="M${x - 11} ${y + 9} q4 -4 9 -5" fill="none" stroke="#fffaf0" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>`;
    s += `<ellipse cx="${x}" cy="${y + 19}" rx="5.5" ry="3" fill="#fff3c4" ${S(1.2)}/>`;
    if (!still()) s += `<animateTransform attributeName="transform" type="rotate" values="-1.6 ${x} ${y0};1.6 ${x} ${y0};-1.6 ${x} ${y0}" dur="${7 + i}s" repeatCount="indefinite"/>`;
    s += `</g>`;
    if (!still()) for (let k = 0; k < 3; k++) {
      const mx = x - 16 + k * 16, d = (k * 1.7 + i).toFixed(1);
      s += `<circle cx="${mx}" cy="${y + 50}" r="1.5" fill="#fff6d8" opacity="0"><animate attributeName="opacity" values="0;.8;0" dur="6s" begin="${d}s" repeatCount="indefinite"/>`
        + `<animateTransform attributeName="transform" type="translate" values="0 0;${k % 2 ? 6 : -6} -26" dur="6s" begin="${d}s" repeatCount="indefinite"/></circle>`;
    }
    return s;
  }
  // a scalloped shop awning over the case (direction c), seen from inside
  function awning(w, y) {
    let s = `<rect x="-10" y="${y}" width="${w + 20}" height="14" fill="${P.awning}" ${S(1.8)}/>`;
    const r = 13; let d = `M-10 ${y + 14}`;
    for (let x = -10; x < w + 2 * r; x += 2 * r) d += ` a${r} ${r} 0 0 0 ${2 * r} 0`;
    s += `<path d="${d} V${y + 14}Z" fill="${P.awning}" ${S(1.8)}/>`;
    d = `M-10 ${y + 14}`; for (let x = -10; x < w + 2 * r; x += 2 * r) d += ` a${r} ${r} 0 0 0 ${2 * r} 0`;
    s += `<path d="${d}" fill="none" stroke="${P.awningL}" stroke-width="2.4" transform="translate(0 -3) scale(1 .98)" opacity=".9"/>`;
    s += `<rect x="-10" y="${y - 5}" width="${w + 20}" height="6" rx="3" fill="${P.rail}" ${S(1.5)}/>`;
    return s;
  }

  let last = "";
  function draw() {
    const w = document.documentElement.clientWidth, h = innerHeight;
    const upright = matchMedia("(orientation: portrait)").matches;
    const ctl = document.getElementById("controls");
    const rt = ctl ? ctl.getBoundingClientRect().bottom + scrollY + 6 : h;
    const avail = upright ? h - rt : 0;
    const key = [w, h, Math.round(rt), pick].join();
    if (key === last) return;
    last = key;
    const full = avail >= 150;
    const G = full ? Math.min(w >= 700 ? 150 : 104, Math.round(avail * 0.44)) : 0;
    const base = full ? Math.min(60, Math.max(30, Math.round(avail * 0.14))) : 0;
    const yT = full ? h - base - G - 13 : h + 20;   // the marble top
    let s = `<defs><radialGradient id="lampglow"><stop offset="0" stop-color="#fff3c8" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></radialGradient></defs>`;
    s += wall(w, h, full ? yT : h);
    if (full) {
      const room = yT - rt;   // the wall showing between the buttons and the counter top
      if (P.awning) s += awning(w, Math.max(rt + 18, yT - Math.min(86, room - 4)));
      else if (pick === "b") s += etagere(f1(w * .36), yT);
      else if (room > 50) s += menu(w / 2, Math.max(rt + 18, yT - 62), 84, Math.min(46, yT - 10 - Math.max(rt + 18, yT - 62)));
      if (P.pend) {
        const xs = P.pend === 3 ? [w * .17, w * .5, w * .83] : [w * .18, w * .82];
        xs.forEach((x, i) => { s += pendant(f1(x), rt - 40, Math.max(rt + 2, yT - 84), i); });
      }
      // Pudding, the patissier of Pudding & Co. (this is his shop; Jaime 2027-01-02), silent behind the case in his
      // Pudding & Co. whites: the closet's Patissier apron and Pepper's ribbon chef's hat (baked into img/pudding.svg)
      if (pick === "b") {
        const k = Math.min(.46, (yT - rt - 10) / 195), pw = 200 * k;   // his chin clears the counter top, his hat stays under the buttons
        if (k > .3) s += `<image href="img/pudding.svg" x="${f1(w * .64 - pw / 2)}" y="${f1(yT + 2 - 218 * k)}" width="${f1(pw)}" height="${f1(290 * k)}"/>`;
      }
      s += vitrine(w, yT, G, h);
      s += dome(f1(w * .14), yT);
      s += teacup(f1(w * (pick === "b" ? .85 : .67)), yT);
      s += pot(f1(w - 20), yT, "posy");
      if (pick === "c") s += menuCard(f1(w * .4), yT);
    }
    s += valance(w, 14, 9, P.val, P.valD, P.valTrim);
    el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${s}</svg>`;
    document.body.classList.toggle("has-counter", full);
  }
  // a two-tier brass cake stand of little tarts (direction b)
  function etagere(x, top) {
    let s = `<ellipse cx="${x}" cy="${top + 1}" rx="30" ry="3" fill="#5a3420" opacity=".14"/>`;
    s += `<rect x="${x - 2.5}" y="${top - 60}" width="5" height="56" rx="2" fill="${P.rail}" ${S(1.4)}/><path d="M${x - 10} ${top} h20 l-4 -5 h-12Z" fill="${P.rail}" ${S(1.4)}/>`;
    s += `<ellipse cx="${x}" cy="${top - 8}" rx="34" ry="4.4" fill="#fbf6ee" ${S(1.7)}/>`;
    s += tart(x - 17, top - 10, 0, .82) + tart(x + 17, top - 10, 3, .82);
    s += `<ellipse cx="${x}" cy="${top - 36}" rx="23" ry="3.6" fill="#fbf6ee" ${S(1.6)}/>`;
    s += tart(x - 9, top - 38, 2, .66) + tart(x + 9, top - 38, 4, .66);
    return s + `<circle cx="${x}" cy="${top - 62}" r="4" fill="${P.rail}" ${S(1.4)}/>`;
  }
  // the little P & Co. card on its brass stand
  function menuCard(x, top) {
    return `<path d="M${x - 4} ${top} l4 -10 l4 10" fill="none" stroke="${P.rail}" stroke-width="1.8"/><rect x="${x - 22}" y="${top - 36}" width="44" height="26" rx="2.5" fill="#fbf3e6" ${S(1.6)}/><rect x="${x - 19}" y="${top - 33}" width="38" height="20" rx="1.5" fill="none" stroke="${P.rail}" stroke-width="1"/>`
      + `<text x="${x}" y="${top - 19.5}" text-anchor="middle" font-family="Playfair Display, Georgia, serif" font-style="italic" font-weight="600" font-size="11" fill="#b07f2c">P &amp; Co.</text>`;
  }
  let t = 0;
  const fit = () => { cancelAnimationFrame(t); t = requestAnimationFrame(draw); };
  window.Counter = { fit };
  addEventListener("resize", fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(document.getElementById("app"));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { last = ""; fit(); });
  draw();
})();
