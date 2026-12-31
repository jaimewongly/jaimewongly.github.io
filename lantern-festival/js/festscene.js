/* Lantern Festival's day look on phones (Jaime's option A "festival street", 2026-12-31): the board stands on the lavender
   flagstones of a festival street at dusk. Above the board: the moon, the far rooftops and a pagoda, a red and teal festival
   gate with two banners, a mooncake stall and a goldfish-lantern stall, string lights; stone lanterns sit beside the buttons.
   Kept calmer than the board (few stars, few lit windows, three lanterns a stall). Mirrors the manor's phoneRoom (js/manor.js);
   js/game.js phoneLayout gives it the space and drawRoom draws it into #room. When only a short strip is free (small
   phones) it is just the far rooftops with a lantern garland strung across. */
(() => {
  const O = '#7a4e32';
  const f = (n) => +(+n).toFixed(2);
  const P = {
    red: '#d9564a', redL: '#ec7a66', redD: '#a83f3c',
    coral: '#ff7f66', gold: '#ffc65c', goldL: '#ffe08a', goldD: '#e0a23e', cream: '#fbe8c8', creamD: '#ecd2a8',
    pink: '#ffa8bd', pinkL: '#ffd0dc', pinkD: '#e9849c',
    teal: '#4f9a8f', tealL: '#6fb7a9', tealD: '#3b7a72',
    wood: '#8a5a3e', woodL: '#a8734f', woodD: '#6e4630',
    stone: '#8e86b0', stoneL: '#aaa3c8', stoneD: '#6f6892',
    far: '#3d3866', farL: '#4a4476', farD: '#332f5a', win: '#ffd88a',
    water: '#3b3b74', waterL: '#4d4f8c', waterD: '#323166', ripple: '#6668a6',
    plaza: '#5f5288', plazaJ: '#4e4376', plazaL: '#6a5c93',
  };
  const ln = (d, c = O, w = 1.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const sh = (d, fill, w = 1.5) => `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const rc = (x, y, w, h, fill, r = 0, sw = 1.5) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${fill}" stroke="${O}" stroke-width="${sw}"/>`;
  const glow = (x, y, rx, ry, op = 0.32, c = P.goldL) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}" opacity="${op}"/>`;

  /* a faceless hanging paper lantern (round or tall), so it never reads as a game piece: cord, caps, ribs, a light side, tassel */
  function paper(x, y, r, body = P.red, rib = P.redD, tall = false, lit = true, stand = false) {
    const rx = r, ry = tall ? r * 1.35 : r * 0.85;
    let s = '';
    if (!stand) s += ln(`M${f(x)} ${f(y - ry - r * 0.9)}V${f(y - ry)}`, '#fbe7c0', 1);
    s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${body}" stroke="${O}" stroke-width="1.3"/>`;
    s += `<path d="M${f(x - rx * 0.15)} ${f(y - ry * 0.8)}Q${f(x - rx * 0.75)} ${f(y)} ${f(x - rx * 0.15)} ${f(y + ry * 0.8)}" fill="none" stroke="#fff3dc" stroke-width="1.1" opacity=".55" stroke-linecap="round"/>`;
    s += ln(`M${f(x - rx * 0.5)} ${f(y - ry * 0.85)}Q${f(x - rx * 0.85)} ${f(y)} ${f(x - rx * 0.5)} ${f(y + ry * 0.85)}M${f(x + rx * 0.5)} ${f(y - ry * 0.85)}Q${f(x + rx * 0.85)} ${f(y)} ${f(x + rx * 0.5)} ${f(y + ry * 0.85)}`, rib, 0.9);
    if (tall) s += ln(`M${f(x - rx * 0.92)} ${f(y - ry * 0.35)}H${f(x + rx * 0.92)}M${f(x - rx * 0.92)} ${f(y + ry * 0.35)}H${f(x + rx * 0.92)}`, rib, 0.8);
    s += rc(x - rx * 0.55, y - ry - 1.6, rx * 1.1, 2.4, P.goldD, 0.6, 1) + rc(x - rx * 0.45, y + ry - 0.8, rx * 0.9, 2.2, P.goldD, 0.6, 1);
    if (!stand) s += ln(`M${f(x)} ${f(y + ry + 1.4)}v${f(r * 0.9)}`, P.gold, 1.4);
    else s = `<ellipse cx="${f(x)}" cy="${f(y + ry + 1.4)}" rx="${f(r * 0.9)}" ry="1" fill="${P.woodD}" opacity=".5"/>` + s;
    return s;
  }
  /* a goldfish lantern (kingyo): round red body, fin tail, white belly patch, a dot eye */
  function goldfish(x, y, r, flip = 1) {
    let s = '';
    s += ln(`M${f(x)} ${f(y - r * 1.8)}V${f(y - r * 0.8)}`, '#fbe7c0', 1);
    s += `<path d="M${f(x + flip * r * 0.8)} ${f(y)}l${f(flip * r * 1.1)} ${f(-r * 0.8)}q${f(flip * -r * 0.2)} ${f(r * 0.8)} 0 ${f(r * 1.6)}z" fill="${P.redL}" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>`;
    s += ln(`M${f(x + flip * r * 1.1)} ${f(y - r * 0.25)}l${f(flip * r * 0.55)} ${f(-r * 0.25)}M${f(x + flip * r * 1.1)} ${f(y + r * 0.25)}l${f(flip * r * 0.55)} ${f(r * 0.25)}`, P.redD, 0.8);
    s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 0.82)}" fill="${P.red}" stroke="${O}" stroke-width="1.2"/>`;
    s += `<path d="M${f(x - flip * r * 0.7)} ${f(y + r * 0.2)}q${f(flip * r * 0.6)} ${f(r * 0.55)} ${f(flip * r * 1.2)} ${f(r * 0.1)}" fill="${P.cream}" stroke="none"/>`;
    s += ln(`M${f(x + flip * r * 0.1)} ${f(y - r * 0.75)}q${f(flip * r * 0.1)} ${f(-r * 0.5)} ${f(flip * r * 0.6)} ${f(-r * 0.3)}`, O, 1);   // dorsal fin
    s += `<path d="M${f(x + flip * 0.05 * r)} ${f(y - r * 0.8)}q${f(flip * r * 0.1)} ${f(-r * 0.45)} ${f(flip * r * 0.55)} ${f(-r * 0.28)}l${f(flip * -r * 0.1)} ${f(r * 0.3)}z" fill="${P.redL}"/>`;
    s += `<circle cx="${f(x - flip * r * 0.5)}" cy="${f(y - r * 0.15)}" r="${f(r * 0.13)}" fill="${O}"/>`;
    return s;
  }
  /* a stone toro: base, pillar, lit firebox with a window, umbrella roof with turned-up corners, a finial; a warm pool on the ground */
  function toro(x, gy, k = 1, ground = true) {
    let s = `<g transform="translate(${f(x)} ${f(gy)}) scale(${f(k)})">`;
    if (ground) s += `<ellipse cx="0" cy="0.5" rx="22" ry="4.5" fill="#9a7896"/><ellipse cx="0" cy="0.5" rx="13" ry="2.8" fill="#c2948e"/>`;
    s += `<ellipse cx="0" cy="0.5" rx="12" ry="2" fill="#2a2650" opacity=".35"/>`;
    s += rc(-11, -5, 22, 5, P.stone, 1.5) + ln('M-8 -2.5h16', P.stoneD, 1);
    s += rc(-4, -22, 8, 17, P.stone, 1) + rc(-4, -22, 3, 17, P.stoneL, 0, 0) + ln('M-4 -22v17M4 -22v17M-4 -13h8', O, 1.1);
    s += rc(-9, -26, 18, 4, P.stoneD, 1);
    s += rc(-8, -38, 16, 12, P.stone, 1.5) + rc(-4.5, -35.5, 9, 7.5, P.gold, 1, 1.1) + `<rect x="-4.5" y="-35.5" width="4.5" height="7.5" fill="${P.goldL}"/>` + ln('M0 -35.5v7.5M-4.5 -31.8h9', P.goldD, 0.9);
    s += sh('M-15 -38Q-8 -41 -6 -45H6Q8 -41 15 -38Q16 -37 14 -36.5H-14Q-16 -37 -15 -38Z', P.stoneL, 1.5) + ln('M-9 -39.5h18', P.stoneD, 1);
    s += sh('M-2.4 -45Q-3.2 -48 0 -51Q3.2 -48 2.4 -45Z', P.stone, 1.2);
    return s + '</g>';
  }
  /* a festival stall: posts, a scalloped awning with a ridge, hanging lanterns, a planked counter with a painted front panel,
     goods on the counter, a lit back wall. Stands with its feet on y = 112. */
  function stall(x, w, aw, awL, awD, goods, hang, story) {
    const top = 46, cy = 86;
    let s = '';
    s += `<ellipse cx="${f(x + w / 2)}" cy="112.5" rx="${f(w / 2 + 6)}" ry="3" fill="#2a2650" opacity=".35"/>`;
    s += rc(x + 4, top + 8, w - 8, cy - top - 8, '#f2c483', 0, 1.2);          // back wall, lamplit
    s += `<rect x="${f(x + 6)}" y="${f(top + 14)}" width="${f(w - 12)}" height="${f(cy - top - 16)}" fill="#f8d79c"/>` + ln(`M${f(x + 6)} ${f(top + 26)}H${f(x + w - 6)}`, '#e0a861', 1.2);
    // posts with feet on the ground
    for (const px of [x + 2, x + w - 6]) s += rc(px, top, 4, 112 - top, P.wood, 1, 1.3) + `<rect x="${f(px + 0.8)}" y="${f(top + 2)}" width="1.2" height="${f(108 - top)}" fill="${P.woodL}"/>`;
    // the awning: a sloped roof band, then the scalloped valance with a light top band and shaded scallop hollows
    s += sh(`M${f(x - 6)} ${top + 4}L${f(x + 4)} ${top - 8}H${f(x + w - 4)}L${f(x + w + 6)} ${top + 4}Z`, aw, 1.5);
    s += ln(`M${f(x + 2)} ${top - 5}H${f(x + w - 2)}`, awL, 1.6);
    for (let i = 1; i < 6; i++) s += ln(`M${f(x + 4 + (w - 8) * i / 6)} ${top - 7.5}L${f(x - 6 + (w + 12) * i / 6)} ${top + 3.5}`, awD, 0.9);
    const n = Math.round((w + 12) / 9), sw = (w + 12) / n;
    let d = `M${f(x - 6)} ${top + 4}`;
    for (let i = 0; i < n; i++) d += `q${f(sw / 2)} ${8} ${f(sw)} 0`;
    s += sh(d + 'Z', awL, 1.4);
    for (let i = 0; i < n; i++) s += `<path d="M${f(x - 6 + i * sw + 2)} ${top + 6}q${f(sw / 2 - 2)} 3 ${f(sw - 4)} 0" fill="none" stroke="${awD}" stroke-width="1" stroke-linecap="round"/>`;
    s += hang;
    // counter: plank top, painted front panel with seams and a lantern motif
    s += rc(x - 3, cy - 3, w + 6, 5, P.woodL, 1.2, 1.4) + ln(`M${f(x + w * 0.35)} ${cy - 3}v5M${f(x + w * 0.7)} ${cy - 3}v5`, P.woodD, 0.9);
    s += rc(x, cy + 2, w, 112 - cy - 6, P.cream, 1, 1.4);
    s += ln(`M${f(x + w / 3)} ${cy + 2}v${112 - cy - 6}M${f(x + 2 * w / 3)} ${cy + 2}v${112 - cy - 6}`, P.creamD, 1);
    s += `<rect x="${f(x)}" y="${f(cy + 2)}" width="${f(w)}" height="3.5" fill="${aw}" stroke="${O}" stroke-width="1"/>`;
    s += `<circle cx="${f(x + w / 2)}" cy="${f(cy + 13)}" r="4.2" fill="${P.coral}" stroke="${O}" stroke-width="1"/>` + ln(`M${f(x + w / 2 - 1.6)} ${f(cy + 9.6)}q-1.4 3.4 0 6.8M${f(x + w / 2 + 1.6)} ${f(cy + 9.6)}q1.4 3.4 0 6.8`, P.redD, 0.8);
    s += rc(x + 2, 108, w - 4, 4, P.woodD, 1, 1.1);   // kick plank on the ground
    s += goods + (story || '');
    return s;
  }
  /* mooncakes on a tray: round cakes with a fluted edge and a stamped ring */
  function mooncakes(x, y) {
    let s = rc(x - 13, y - 1.5, 26, 3, P.stoneL, 1.5, 1.2);
    for (const [dx, dy] of [[-7, 0], [0, -1], [7, 0], [-3.5, -5.5], [3.5, -5.5]]) {
      s += `<ellipse cx="${f(x + dx)}" cy="${f(y + dy - 2.6)}" rx="4" ry="2.8" fill="#d9a05a" stroke="${O}" stroke-width="1.1"/>`;
      s += `<ellipse cx="${f(x + dx)}" cy="${f(y + dy - 3)}" rx="2" ry="1.2" fill="none" stroke="#b47c3e" stroke-width=".8"/>`;
    }
    return s;
  }
  /* a festival banner on a pole: finial, crossbar, cloth with a hem, a painted lantern roundel, a swallowtail end; stone base */
  function banner(x, top, cloth, clothL, clothD, motif) {
    let s = `<ellipse cx="${f(x)}" cy="112.5" rx="9" ry="2" fill="#2a2650" opacity=".35"/>`;
    s += rc(x - 6, 106, 12, 6, P.stone, 1.5, 1.3) + ln(`M${f(x - 3)} 109h6`, P.stoneD, 0.9);
    s += rc(x - 1.6, top, 3.2, 106 - top, P.wood, 1, 1.2);
    s += `<circle cx="${f(x)}" cy="${f(top - 2)}" r="2.6" fill="${P.gold}" stroke="${O}" stroke-width="1.1"/>`;
    s += rc(x - 1, top + 4, 15, 2.4, P.woodL, 1, 1.1);
    const bx = x + 2, bw = 11, bt = top + 6.4, bb = top + 46;
    s += sh(`M${bx} ${bt}H${bx + bw}V${bb}L${bx + bw / 2} ${bb - 5}L${bx} ${bb}Z`, cloth, 1.3);
    s += `<rect x="${bx + bw - 3}" y="${bt + 0.6}" width="2.4" height="${f(bb - bt - 5)}" fill="${clothD}"/>`;
    s += ln(`M${bx} ${bt + 3}H${bx + bw}`, clothL, 1.1) + ln(`M${bx} ${bb - 9}H${bx + bw}`, clothL, 1.1);
    s += motif(bx + bw / 2, bt + 14);
    s += ln(`M${f(bx + bw / 2)} ${bb - 5}l-1.2 5M${f(bx + bw / 2)} ${bb - 5}l1.2 5`, P.gold, 0.9);   // a little tassel
    return s;
  }
  const roundel = (x, y) => `<circle cx="${f(x)}" cy="${f(y)}" r="3.8" fill="${P.cream}" stroke="${O}" stroke-width="1"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="2" ry="1.6" fill="${P.coral}" stroke="${O}" stroke-width=".7"/>` + ln(`M${f(x - 1)} ${f(y - 2.6)}h2M${f(x - 1)} ${f(y + 2.6)}h2`, P.goldD, .7);
  const flower = (x, y) => { let s = ''; for (let i = 0; i < 5; i++) { const a = i * 1.2566; s += `<circle cx="${f(x + Math.cos(a) * 2.2)}" cy="${f(y + Math.sin(a) * 2.2)}" r="1.7" fill="${P.pinkL}" stroke="${O}" stroke-width=".6"/>`; } return s + `<circle cx="${f(x)}" cy="${f(y)}" r="1.1" fill="${P.gold}"/>`; };

  /* the moon: a cream disc with a lit rim and soft craters, a flat warm halo */
  function moon(x, y, r) {
    return `<circle cx="${x}" cy="${y}" r="${f(r * 1.75)}" fill="#5d5290" opacity=".55"/><circle cx="${x}" cy="${y}" r="${f(r * 1.35)}" fill="#6e62a0" opacity=".6"/>` +
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${P.cream}" stroke="#e9cf9c" stroke-width="1.2"/>` +
      `<path d="M${f(x + r * 0.2)} ${f(y - r * 0.95)}A${r} ${r} 0 0 1 ${f(x + r * 0.2)} ${f(y + r * 0.95)}A${f(r * 0.86)} ${f(r * 0.95)} 0 0 0 ${f(x + r * 0.2)} ${f(y - r * 0.95)}Z" fill="#f2d9ac" opacity=".7"/>` +
      `<circle cx="${f(x - r * 0.35)}" cy="${f(y - r * 0.2)}" r="${f(r * 0.18)}" fill="#efd6a6"/><circle cx="${f(x + r * 0.3)}" cy="${f(y + r * 0.35)}" r="${f(r * 0.12)}" fill="#efd6a6"/><circle cx="${f(x - r * 0.1)}" cy="${f(y + r * 0.45)}" r="${f(r * 0.08)}" fill="#efd6a6"/>`;
  }
  const star = (x, y, r) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#ffe9b0" opacity=".9"/>`;
  function skyl(x, y, k) {   // a small rising sky lantern, the game's own drawing without the face
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})">${Art.skyLantern(0, 0, 1, false)}</g>`;
  }
  /* the far town: a row of rooftops with lit windows, from x0 to x1, its ground at gy */
  function farTown(x0, x1, gy, h = 22, seed = 3) {
    let s = '', x = x0, i = seed;
    while (x < x1) {
      const w = 26 + (i * 17) % 18, hh = h - (i * 7) % 8, rt = gy - hh;
      s += `<rect x="${f(x)}" y="${f(rt)}" width="${f(w)}" height="${f(hh + 1)}" fill="${P.far}"/>`;
      s += `<path d="M${f(x - 4)} ${f(rt + 1)}Q${f(x + 2)} ${f(rt - 2)} ${f(x + w / 2)} ${f(rt - 7)}Q${f(x + w - 2)} ${f(rt - 2)} ${f(x + w + 4)} ${f(rt + 1)}Z" fill="${P.farD}"/>`;
      s += `<path d="M${f(x)} ${f(rt - 1)}Q${f(x + w / 2)} ${f(rt - 6.5)} ${f(x + w)} ${f(rt - 1)}" fill="none" stroke="${P.farL}" stroke-width="1"/>`;
      if (i % 3 === 0) s += `<rect x="${f(x + w * (i % 2 ? 0.62 : 0.3))}" y="${f(rt + 6)}" width="4.5" height="5" rx="1" fill="${P.win}" opacity=".7"/>`;   // a few lit windows, not every roof
      x += w + 3; i++;
    }
    return s;
  }
  /* a far pagoda silhouette with lit windows and turned-up eaves */
  function pagoda(x, gy, k = 1) {
    let s = `<g transform="translate(${f(x)} ${f(gy)}) scale(${f(k)})">`;
    s += `<rect x="-9" y="-62" width="18" height="62" fill="${P.far}"/>`;
    for (const [y, w] of [[-20, 17], [-38, 14], [-54, 11]]) {
      s += `<path d="M${-w - 4} ${y + 1}Q${-w} ${y - 1} ${-w + 3} ${y - 5}H${w - 3}Q${w} ${y - 1} ${w + 4} ${y + 1}Z" fill="${P.farD}" stroke="${P.farL}" stroke-width=".8"/>`;
      s += `<rect x="-2.2" y="${y + 4}" width="4.4" height="6" rx="1" fill="${P.win}" opacity=".85"/>`;
    }
    s += `<path d="M0 -59V-70" stroke="${P.farL}" stroke-width="1.6"/><circle cx="0" cy="-71" r="1.6" fill="${P.farL}"/>`;
    return s + '</g>';
  }
  /* the festival gate: stone plinths, red pillars with a light side, two tie beams, a gold plaque, a tiled teal roof with turned-up eaves,
     two hanging lanterns. Feet on y = 112, centred on x. */
  function gate(x, top = 22) {
    const pw = 7, half = 34, b1 = top + 22, b2 = top + 32;
    let s = `<ellipse cx="${x}" cy="112.5" rx="${half + 12}" ry="3" fill="#2a2650" opacity=".35"/>`;
    for (const px of [x - half, x + half]) {
      s += rc(px - pw / 2, top + 10, pw, 112 - top - 18, P.red, 1, 1.5) + `<rect x="${f(px - pw / 2 + 1)}" y="${top + 12}" width="2" height="${112 - top - 22}" fill="${P.redL}"/>`;
      s += `<rect x="${f(px + pw / 2 - 2.2)}" y="${top + 12}" width="1.6" height="${112 - top - 22}" fill="${P.redD}"/>`;
      s += rc(px - pw / 2 - 2.5, 100, pw + 5, 12, P.stone, 1.5, 1.4) + ln(`M${f(px - pw / 2 - 1)} 104.5h${pw + 2}`, P.stoneD, 1) + `<rect x="${f(px - pw / 2 - 1.5)}" y="101.5" width="2" height="9" fill="${P.stoneL}"/>`;
    }
    s += rc(x - half - 8, b2, half * 2 + 16, 4.5, P.red, 1, 1.4) + ln(`M${x - half - 6} ${b2 + 1.6}H${x + half + 6}`, P.redL, 1);
    s += rc(x - half - 10, b1, half * 2 + 20, 5, P.red, 1, 1.4) + ln(`M${x - half - 8} ${b1 + 1.7}H${x + half + 8}`, P.redL, 1);
    // plaque between the beams
    s += rc(x - 9, b1 + 3, 18, b2 - b1 - 1, P.gold, 1.2, 1.3) + rc(x - 6.5, b1 + 5, 13, b2 - b1 - 5, P.goldL, 0.8, 0.9);
    s += `<ellipse cx="${x}" cy="${f((b1 + b2) / 2 + 2)}" rx="2.6" ry="2" fill="${P.coral}" stroke="${O}" stroke-width=".8"/>`;
    // the roof: a teal tiled sweep with turned-up eaves, ridge, end curls and tile lines
    const rt = top - 2, rb = top + 10;
    s += sh(`M${x - half - 26} ${rb - 6}Q${x - half - 16} ${rb + 1} ${x - half - 6} ${rb}H${x + half + 6}Q${x + half + 16} ${rb + 1} ${x + half + 26} ${rb - 6}Q${x + half + 10} ${rt + 6} ${x + half} ${rt}H${x - half}Q${x - half - 10} ${rt + 6} ${x - half - 26} ${rb - 6}Z`, P.teal, 1.6);
    for (let i = -6; i <= 6; i++) s += ln(`M${f(x + i * 6.4)} ${rt + 1.5}L${f(x + i * 7.6)} ${rb - 0.5}`, P.tealD, 0.9);
    s += ln(`M${x - half - 14} ${rb - 2}Q${x} ${rb + 0.5} ${x + half + 14} ${rb - 2}`, P.tealL, 1.2);
    s += rc(x - half - 2, rt - 3.5, half * 2 + 4, 4, P.tealD, 1.5, 1.4);
    s += `<path d="M${x - half - 4} ${rt - 1.5}q-4 -1 -3 -5" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/><path d="M${x + half + 4} ${rt - 1.5}q4 -1 3 -5" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>`;
    s += `<circle cx="${x}" cy="${rt - 5}" r="2.4" fill="${P.gold}" stroke="${O}" stroke-width="1"/>`;
    // two lanterns hang from the lower beam
    s += paper(x - half + 13, b2 + 15, 5.2, P.red, P.redD, true) + paper(x + half - 13, b2 + 15, 5.2, P.red, P.redD, true);
    return s;
  }

  /* the scene in a W x H box from just under the status strip to the bottom of the screen: the street's floor line at y = Hv,
     the flagstones from there down under the board and the buttons (tools: the buttons' box in the same coordinates) */
  function phoneScene(W, H, Hv, tools) {
    let o = '';
    o += `<rect y="${f(Hv)}" width="${W}" height="${f(H - Hv + 1)}" fill="${P.plaza}"/>`;
    const ch = 22;
    for (let k = 0, y = Hv; y < H; k++, y += ch) {
      o += `<path d="M0 ${f(y)}H${W}" stroke="${P.plazaJ}" stroke-width="1.6"/>`;
      for (let j = 0, x = (k % 2) * 28 - 10; x < W; x += 56, j++) {
        o += `<path d="M${f(x)} ${f(y + 1)}V${f(y + ch - 1)}" stroke="${P.plazaJ}" stroke-width="1.6"/>`;
        if ((j + k) % 2 === 0) o += `<path d="M${f(x + 3)} ${f(y + 3)}h14" stroke="${P.plazaL}" stroke-width="1.4" stroke-linecap="round"/>`;
      }
    }
    if (Hv < 80) {
      // a short strip (small phones): the far rooftops, then a lantern garland strung across in front of them
      o += farTown(-10, W + 10, Hv, Math.min(18, Hv - 10), 2);
      o += Art.lightString(-8, 1, W + 8, 1, { sag: 2.5, gap: 24, r: 2.2, shift: 2 });
      const cols = [[P.red, P.redD], [P.gold, P.goldD], [P.coral, P.redD], [P.pink, P.pinkD]];
      const n = Math.max(3, Math.round(W / 62));
      for (let i = 0; i < n; i++) { const x = (i + 0.5) * W / n, t = (x + 8) / (W + 16), y = 1 + 4 * 2.5 * t * (1 - t) * 2; const [c, d] = cols[i % 4];
        o += paper(x, y + 10.5, 3.6, c, d, i % 2 === 0); }
      return o + `<path d="M0 ${f(Hv)}H${W}" stroke="${P.plazaJ}" stroke-width="2"/>` + side(W, tools);
    }
    const s = Math.min(Hv / 126, W / 390), ox = (W - 390 * s) / 2, oy = Hv - 112 * s;
    const extra = (W - 390 * s) / s / 2;
    o += `<g transform="translate(${f(ox)} ${f(oy)}) scale(${f(s)})">`;
    o += moon(46, 4, 15) + star(262, -4, 2.2) + star(160, 10, 1.7);
    o += skyl(316, 2, 0.3);
    o += farTown(-extra - 10, 390 + extra + 10, 112, 24, 1);
    o += pagoda(84, 88, 0.95);
    // string lights between the stalls and the gate
    o += Art.lightString(18, 40, 158, 32, { sag: 5, gap: 18, r: 2.3 }) + Art.lightString(232, 32, 372, 40, { sag: 5, gap: 18, r: 2.3, shift: 2 });
    o += gate(195, 18);
    o += banner(140, 40, P.teal, P.tealL, P.tealD, roundel) + banner(238, 40, P.coral, '#ffa48f', P.redD, flower);
    const hangL = paper(32, 61, 4.8, P.gold, P.goldD) + paper(60, 62, 4.8, P.coral, P.redD, true) + paper(88, 61, 4.8, P.pink, P.pinkD);
    const goodsL = mooncakes(38, 85) + `<g>${rc(64, 76, 13, 9, P.creamD, 1, 1.2)}${ln('M66 79h9M66 82h9', P.wood, .8)}<circle cx="70.5" cy="74" r="2.4" fill="${P.coral}" stroke="${O}" stroke-width=".9"/></g>` + rc(84, 79, 10, 6, P.teal, 1, 1.1) + ln('M86 82h6', P.tealL, .8);
    o += stall(14, 92, P.red, P.redL, P.redD, goodsL, hangL, '');
    const hangR = goldfish(304, 61, 4.6, 1) + goldfish(330, 63, 4.6, -1) + goldfish(354, 61, 4.6, 1);
    const goodsR = `${rc(296, 77, 9, 8, P.tealL, 4, 1.2)}${ln('M297.5 79h6', '#fff', 1)}<path d="M299 81.5q2 -1.6 3.6 0q-1.8 1.6 -3.6 0z" fill="${P.coral}"/>` +
      `${rc(311, 77, 9, 8, P.tealL, 4, 1.2)}${ln('M312.5 79h6', '#fff', 1)}<path d="M314 81.5q2 -1.6 3.6 0q-1.8 1.6 -3.6 0z" fill="${P.gold}"/>` +
      paper(338, 76.2, 4.2, P.cream, P.creamD, true, false, true) + paper(354, 79, 3.6, P.pinkL, P.pinkD, false, false, true);
    o += stall(286, 92, P.gold, P.goldL, P.goldD, goodsR, hangR, '');
    if (extra > 40) o += toro(-extra / 2 - 4, 112, 1) + toro(390 + extra / 2 + 4, 112, 1);
    o += '</g>';
    o += `<path d="M0 ${f(Hv)}H${W}" stroke="${P.plazaJ}" stroke-width="2"/>`;
    return o + side(W, tools);
  }
  /* stone lanterns seated on the flagstones either side of the buttons, when there is room for them */
  function side(W, tools) {
    if (!tools || tools.left < 46) return '';
    return toro(tools.left / 2, tools.bottom + 2, 0.8) + toro(W - (W - tools.right) / 2, tools.bottom + 2, 0.8);
  }

  window.FESTSCENE = { phoneScene };
})();
