/* Music Box art: flat retro shapes with the one house outline (#7a4e32), no gradients. A walnut box with its lid
 * open: a velvet-lined inside, the brass drum with its pins, the steel comb on the left with a count tag for each
 * note, the arrow tags along the top of the drum, and a front panel with the tune's brass name plate and the
 * wind-up key. Everything is SVG markup made from strings (app.js puts it on the board). */
window.ART = (function () {
  "use strict";
  const O = "#7a4e32";
  const COL = {
    wood: "#9a6440", woodD: "#7d4f33", woodL: "#b67d52", woodLL: "#c99464",
    velvet: "#8b3c47", velvetD: "#76323c",
    brass: "#d6a64e", brassD: "#b98a38", brassL: "#f0cf7c", brassLL: "#f8e2a6",
    steel: "#d6d9df", steelD: "#a9aeb8",
    cream: "#fff4e0", paper: "#fffaf3", ok: "#f6d36e", bad: "#ffc4b4", badInk: "#b2402f",
    wall: "#2c5a5e",
  };
  // one colour per note, low to high (warm to cool); the tags, pins and floating notes all use it
  const NOTE = ["#e8685a", "#f39a48", "#ffd65c", "#86c96f", "#4eb8ad", "#5d93dd", "#7a6cd0"];
  const r1 = (n) => Math.round(n * 10) / 10;

  // where everything sits for a puzzle (viewBox units; the board is 400 wide)
  // aspect: the height / width the page has room for, so a tall phone gets taller rows (bigger holes to tap)
  // scale: screen pixels per board unit (app.js knows it; the cover tools leave it out)
  function geometry(p, aspect, scale) {
    const W = 400, x0 = 78, x1 = 382, cw = (x1 - x0) / p.B;
    const chords = p.ch.some((x) => x === 2), fixed = 62 + 16 + (chords ? 30 : 12) + 54;
    // the open lid with its song sheet stands behind the box when the page has the height for it
    const room = aspect ? aspect * W - fixed - p.K * 40 : 0;
    let lidH = room >= 72 ? Math.min(128, Math.round(room)) : 0;
    // no room at 40-unit rows: a shorter (compact) lid still fits if the rows can stay at least 34 px tall on screen
    // (on an iPad a board unit is over 1.5 px, so 40-unit rows are far bigger than a finger needs)
    if (!lidH && aspect && scale) {
      const rowMin = Math.max(30, Math.min(40, 34 / scale)), room2 = aspect * W - fixed - p.K * rowMin;
      if (room2 >= 44) lidH = Math.min(128, Math.round(room2));
    }
    const rh = aspect ? Math.max(30, Math.min(62, (aspect * W - fixed - lidH) / p.K)) : Math.max(30, Math.min(42, cw * 0.95));
    const top = lidH, arrowY = top + 40, drumTop = top + 62, drumBot = drumTop + 8 + p.K * rh + 8;
    const chordY = drumBot + 14, panelTop = drumBot + (chords ? 30 : 12), H = panelTop + 54;
    const pinR = Math.min(cw * 0.31, rh * 0.3, 15);
    const tagH = Math.max(26, Math.min(31, rh * 0.62));
    return {
      W, H, top, lidH, x0, x1, cw, rh, tagH, arrowY, drumTop, drumBot, chordY, panelTop, pinR, chords,
      cx: (c) => x0 + (c + 0.5) * cw,
      cy: (r) => drumBot - 8 - (r + 0.5) * rh,
      tagX: 27, toothX: 46,
    };
  }

  /* ---------- the box ---------- */
  function box(g) {
    const { W, H } = g;
    let s = "";
    // the outer case and its top rim
    const T = g.top;
    s += `<rect x="4" y="${T + 4}" width="${W - 8}" height="${H - T - 8}" rx="18" fill="${COL.wood}" stroke="${O}" stroke-width="3"/>`;
    // a walnut inlay line round the case (G3 glow-up 2026-12-31)
    s += `<rect x="7.5" y="${T + 7.5}" width="${W - 15}" height="${H - T - 15}" rx="15" fill="none" stroke="${COL.woodLL}" stroke-width="1.6"/>`;
    // the velvet lining is buttoned and quilted in soft diamonds (a big surface, so it can take a texture)
    s += `<defs><pattern id="mb-quilt" width="28" height="28" patternUnits="userSpaceOnUse" x="12" y="${T + 12}"><rect width="28" height="28" fill="${COL.velvet}"/>` +
      `<path d="M0 14 L14 0 L28 14 L14 28 Z" fill="none" stroke="${COL.velvetD}" stroke-width="1.5"/><path d="M3 12 L12 3" stroke="#9c4a55" stroke-width="1.6" stroke-linecap="round"/>` +
      `<circle cx="14" cy="0" r="2" fill="#6a2b34"/><circle cx="0" cy="14" r="2" fill="#6a2b34"/><circle cx="28" cy="14" r="2" fill="#6a2b34"/><circle cx="14" cy="28" r="2" fill="#6a2b34"/></pattern></defs>`;
    s += `<rect x="12" y="${T + 12}" width="${W - 24}" height="${g.panelTop - T - 16}" rx="12" fill="url(#mb-quilt)" stroke="${O}" stroke-width="2.5"/>`;
    // a soft fold in the velvet lining along the top, where the arrow tags hang
    s += `<path d="M14 ${g.drumTop - 6} H${W - 14}" stroke="${COL.velvetD}" stroke-width="3" stroke-linecap="round"/>`;
    // little brass corner studs on the case
    [[12, T + 12], [W - 12, T + 12], [12, H - 12], [W - 12, H - 12]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="4.2" fill="${COL.brassL}" stroke="${O}" stroke-width="1.8"/>`; });
    return s;
  }
  // the front panel: the name plate in the middle, the wind-up key on the right
  function panel(g, name) {
    const { W, panelTop: y } = g;
    let s = `<path d="M10 ${y} H${W - 10}" stroke="${COL.woodD}" stroke-width="3"/>`;
    s += `<rect x="18" y="${y + 6}" width="${W - 36}" height="38" rx="9" fill="${COL.woodL}" stroke="${O}" stroke-width="2.2"/>`;
    const pw = 214, px = 30;
    s += `<rect x="${px}" y="${y + 11}" width="${pw}" height="28" rx="7" fill="${COL.brassL}" stroke="${O}" stroke-width="2"/>`;
    s += `<rect x="${px + 3.5}" y="${y + 14.5}" width="${pw - 7}" height="21" rx="5" fill="none" stroke="${COL.brassD}" stroke-width="1.4"/>`;
    s += `<circle cx="${px + 9}" cy="${y + 25}" r="1.8" fill="${COL.brassD}"/><circle cx="${px + pw - 9}" cy="${y + 25}" r="1.8" fill="${COL.brassD}"/>`;
    s += `<text class="plate-name" x="${px + pw / 2}" y="${y + 30.5}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="${name.length > 20 ? 12.5 : 14}" fill="#5a3a22">${esc(name)}</text>`;
    return s;
  }
  // the wind-up key (a button: app.js wraps it): a stem into the case and a looped bow; the bow turns when wound
  function key(g) {
    const x = g.W - 92, y = g.panelTop + 25;
    return `<g class="key-btn" role="button" tabindex="0" aria-label="Play the tune">` +
      `<rect x="${x - 10}" y="${y - 18}" width="${g.W - x - 8}" height="36" rx="10" fill="transparent"/>` +
      `<rect x="${x - 4}" y="${y - 14}" width="80" height="28" rx="14" fill="${COL.cream}" stroke="${O}" stroke-width="2.2" class="key-pill"/>` +
      `<g class="key-bow" transform="translate(${x + 17} ${y})"><g class="key-spin">` +
      `<path d="M0 -2.6 H13 V2.6 H0 Z M8 2 V6.5 H10.8 V2 M12.2 2 V5 H14.6 V2" fill="${COL.brass}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<circle cx="-5" cy="0" r="7" fill="${COL.brassL}" stroke="${O}" stroke-width="1.8"/><circle cx="-5" cy="0" r="2.6" fill="${COL.cream}" stroke="${O}" stroke-width="1.3"/></g></g>` +
      `<text x="${x + 50}" y="${y + 5}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="14" fill="#5a3a22" class="key-word">Play</text></g>`;
  }
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- the lid: open behind the box, with a song sheet that the win writes the tune onto ---------- */
  // A short lid (under 72) is the compact one: the sheet and its staff use more of the height.
  // g.card: the lid drawn on its own (the sheet card beside a sideways box, or the peek from the sheet tab), so its
  // frame closes at the bottom and it has no hinges.
  const compact = (g) => g.lidH < 72;
  function sheetBox(g) { return compact(g) ? { x: 58, y: 12, w: g.W - 116, h: g.lidH - 14 } : { x: 58, y: 14, w: g.W - 116, h: g.lidH - 16 }; }
  function lid(g) {
    if (!g.lidH) return "";
    const { W, lidH: h } = g, S = sheetBox(g);
    let s = `<rect x="16" y="2" width="${W - 32}" height="${g.card ? h + 12 : h + 18}" rx="16" fill="${COL.woodD}" stroke="${O}" stroke-width="3"/>`;
    s += `<rect x="26" y="10" width="${W - 52}" height="${h - (g.card ? 4 : -4)}" rx="10" fill="url(#mb-quilt)" stroke="${O}" stroke-width="2.2"/>`;
    // the paper sheet, pinned with two brass tacks, with a five-line staff
    s += `<rect x="${S.x}" y="${S.y}" width="${S.w}" height="${S.h}" rx="6" fill="${COL.cream}" stroke="${O}" stroke-width="2"/>`;
    const st = staff(g);
    st.lines.forEach((y) => { s += `<path d="M${S.x + 12} ${r1(y)} H${S.x + S.w - 12}" stroke="#e2c9a6" stroke-width="1.5"/>`; });
    s += noteGlyph(S.x + 22, st.mid + 1, Math.min(26, S.h * 0.42), COL.brassL);
    const tack = compact(g) ? 2.6 : 3.2;
    [[S.x + 8, S.y + tack + 4.8], [S.x + S.w - 8, S.y + tack + 4.8]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${r1(y)}" r="${tack}" fill="${COL.brassL}" stroke="${O}" stroke-width="1.4"/>`; });
    if (g.card) return s;
    // the hinges where the lid meets the box
    [96, W - 96].forEach((x) => { s += `<rect x="${x - 14}" y="${h - 2}" width="28" height="11" rx="3" fill="${COL.brassL}" stroke="${O}" stroke-width="1.8"/><path d="M${x} ${h - 1} V${h + 8}" stroke="${COL.brassD}" stroke-width="1.4"/>`; });
    return s;
  }
  function staff(g) {
    const S = sheetBox(g), top = S.y + (compact(g) ? 7 : 13), bot = S.y + S.h - (compact(g) ? 6 : 11), lines = [];
    for (let i = 0; i < 5; i++) lines.push(top + (i * (bot - top)) / 4);
    return { lines, top, bot, mid: (top + bot) / 2, x0: S.x + 42, x1: S.x + S.w - 14 };
  }
  // one beat of the tune written on the sheet: a note head for each pin, in its note's colour
  function sheetNote(g, p, c, rows) {
    if (!g.lidH) return "";
    const st = staff(g), x = st.x0 + ((c + 0.5) * (st.x1 - st.x0)) / p.B;
    const sz = Math.min(20, ((st.x1 - st.x0) / p.B) * 0.9, (st.bot - st.top) * 0.5);
    const hi = st.top + sz * 0.45, step = (st.bot - hi) / Math.max(1, p.K - 1);   // the top note's head sits just under the top line
    return rows.map((r) => noteGlyph(x + sz * 0.05, st.bot - r * step - sz * 0.35, sz, NOTE[r])).join("");
  }

  // the sheet tab: when the lid has no room to stand open, a little folded song sheet in the box's top-left corner
  // (above the comb, left of the first arrow tag); tapping it peeks at the lid's sheet (app.js)
  function sheetTab(g) {
    const x = 22, y = g.top + 21, w = 50, h = 28;
    let s = `<g class="sheet-tab" role="button" tabindex="0" aria-label="Show the song sheet">` +
      `<rect x="12" y="${g.top + 12}" width="80" height="${g.drumTop - g.top - 14}" fill="transparent"/>` +
      // a scrap of paper with its top-right corner folded down (not a rounded tile like the arrow tags)
      `<path d="M${x + 2} ${y} H${x + w - 9} L${x + w} ${y + 9} V${y + h - 2} Q${x + w} ${y + h} ${x + w - 2} ${y + h} H${x + 2} Q${x} ${y + h} ${x} ${y + h - 2} V${y + 2} Q${x} ${y} ${x + 2} ${y} Z" fill="${COL.cream}" stroke="${O}" stroke-width="2" stroke-linejoin="round" class="tab-paper"/>` +
      `<path d="M${x + w - 9} ${y} V${y + 9} H${x + w} Z" fill="${COL.brassLL}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`;
    for (let i = 0; i < 3; i++) s += `<path d="M${x + 19} ${y + 8 + i * 6} H${x + w - 6}" stroke="#e2c9a6" stroke-width="1.4"/>`;
    s += noteGlyph(x + 11, y + h / 2 + 1, 15, COL.brassL) + noteGlyph(x + 33, y + h / 2 + 2, 11, NOTE[5]);
    return s + `</g>`;
  }

  /* ---------- the drum ---------- */
  // the brass body (it stays put): the drum itself, the end caps and a groove between every two notes
  function drumBody(g, p) {
    const { x0, x1, drumTop: t, drumBot: b } = g;
    let s = `<rect x="${x0 - 8}" y="${t}" width="${x1 - x0 + 14}" height="${b - t}" rx="9" fill="${COL.brass}" stroke="${O}" stroke-width="2.6"/>`;
    // the drum reads round (G3 glow-up 2026-12-31): flat bands of light across its face, as a polished brass cylinder
    // catches the lamp: a broad pale band and a bright thin streak toward the left, a soft shade band toward the right.
    // They stay still while the pins turn past, as real light would.
    const w = x1 - x0 + 14, X = (f) => r1(x0 - 8 + w * f);
    s += `<rect x="${X(0.16)}" y="${t + 1.3}" width="${r1(w * 0.17)}" height="${r1(b - t - 2.6)}" fill="${COL.brassL}"/>`;
    s += `<rect x="${X(0.21)}" y="${t + 1.3}" width="${r1(w * 0.035)}" height="${r1(b - t - 2.6)}" fill="${COL.brassLL}"/>`;
    s += `<rect x="${X(0.78)}" y="${t + 1.3}" width="${r1(w * 0.12)}" height="${r1(b - t - 2.6)}" fill="#c99a44"/>`;
    // engraved grooves between the note rows: a dark cut with a bright lip under it
    for (let r = 1; r < p.K; r++) { const y = r1(g.cy(r) + g.rh / 2); s += `<path d="M${x0 - 4} ${y} H${x1 + 3}" stroke="${COL.brassD}" stroke-width="1.8" stroke-linecap="round"/><path d="M${x0 - 4} ${r1(y + 1.8)} H${x1 + 3}" stroke="${COL.brassLL}" stroke-width="1" stroke-linecap="round" opacity=".8"/>`; }
    // bright rims at the top and bottom edges of the drum
    s += `<path d="M${x0 - 2} ${t + 4} H${x1 + 1}" stroke="${COL.brassLL}" stroke-width="1.6" stroke-linecap="round"/><path d="M${x0 - 2} ${b - 4} H${x1 + 1}" stroke="${COL.brassD}" stroke-width="1.6" stroke-linecap="round"/>`;
    return s;
  }
  // the curve of the drum at each end: a darker band (drawn over the turning pins, so they slip round the back)
  function drumEnds(g) {
    const { x0, x1, drumTop: t, drumBot: b } = g;
    return `<path d="M${x0 - 6.7} ${t + 9} V${b - 9}" stroke="${COL.brassD}" stroke-width="5" stroke-linecap="round"/>` +
      `<rect x="${x1 - 1}" y="${t + 1.3}" width="6.7" height="${b - t - 2.6}" rx="3" fill="${COL.brassD}"/>` +
      `<rect x="${x0 - 8}" y="${t}" width="${x1 - x0 + 14}" height="${b - t}" rx="9" fill="none" stroke="${O}" stroke-width="2.6"/>` +
      // the axle pegs at each end of the drum
      `<rect x="${x1 + 5.5}" y="${(t + b) / 2 - 7}" width="7" height="14" rx="2.5" fill="${COL.brassD}" stroke="${O}" stroke-width="2"/>`;
  }
  // the turning surface for one turn of the drum: a little dimple in every hole, then the pins
  function dimples(g, p, dx = 0) {
    let s = "";
    for (let c = 0; c < p.B; c++) for (let r = 0; r < p.K; r++) { const x = r1(g.cx(c) + dx), y = r1(g.cy(r)); s += `<circle cx="${x}" cy="${r1(y + 0.8)}" r="3.4" fill="${COL.brassLL}" opacity=".7"/><circle cx="${x}" cy="${y}" r="3" fill="${COL.brassD}"/><circle cx="${x}" cy="${r1(y - 0.5)}" r="1.4" fill="#8f6a2a"/>`; }
    return s;
  }
  function pin(x, y, R, row, given) {
    const c = NOTE[row % NOTE.length];
    let s = "";
    if (given) s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(R + 3.6)}" fill="${COL.brassLL}" stroke="${O}" stroke-width="2"/>`;
    s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(R)}" fill="${c}" stroke="${O}" stroke-width="2.2"/>`;
    if (given) s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(R * 0.34)}" fill="${O}"/>`;
    return s;
  }

  /* ---------- the comb and its count tags ---------- */
  function comb(g, p) {
    const { drumTop: t, drumBot: b, x0 } = g;
    let s = `<rect x="${g.toothX - 8}" y="${t + 2}" width="13" height="${b - t - 4}" rx="4" fill="${COL.steelD}" stroke="${O}" stroke-width="2.2"/>`;
    for (let r = 0; r < p.K; r++) {
      const y = g.cy(r), h = Math.min(9, g.rh * 0.3);
      s += `<g class="tooth" data-r="${r}"><rect x="${g.toothX + 2}" y="${r1(y - h / 2)}" width="${r1(x0 - g.toothX - 4)}" height="${r1(h)}" rx="${r1(h / 2)}" fill="${COL.steel}" stroke="${O}" stroke-width="1.8"/></g>`;
    }
    // screws holding the comb to its block
    s += `<circle cx="${g.toothX - 1.5}" cy="${t + 10}" r="2.4" fill="${COL.steel}" stroke="${O}" stroke-width="1.3"/><circle cx="${g.toothX - 1.5}" cy="${b - 10}" r="2.4" fill="${COL.steel}" stroke="${O}" stroke-width="1.3"/>`;
    return s;
  }
  // a note's count tag: a ring in the note's colour with the count on a cream middle (gold when right, coral when over)
  function countTag(g, r, k, state) {
    const x = g.tagX, y = g.cy(r), R = Math.min(14.5, g.rh * 0.44);
    const mid = state === "ok" ? COL.ok : state === "over" ? COL.bad : COL.cream;
    let s = `<circle cx="${x}" cy="${r1(y)}" r="${r1(R)}" fill="${NOTE[r]}" stroke="${O}" stroke-width="2.2"/>`;
    s += `<circle cx="${x}" cy="${r1(y)}" r="${r1(R - 4)}" fill="${mid}" stroke="${state === "over" ? COL.badInk : O}" stroke-width="${state === "over" ? 2.2 : 1.4}"/>`;
    if (k == null) s += `<circle cx="${x - 3.6}" cy="${r1(y)}" r="1.5" fill="${O}"/><circle cx="${x}" cy="${r1(y)}" r="1.5" fill="${O}"/><circle cx="${x + 3.6}" cy="${r1(y)}" r="1.5" fill="${O}"/>`;
    else s += `<text x="${x}" y="${r1(y + 5.4)}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${r1(Math.min(16, R * 1.12))}" fill="${state === "over" ? COL.badInk : "#4a2f1c"}">${k}</text>`;
    if (state === "ok") { const bx = x + R * 0.78, by = y + R * 0.7; s += `<circle cx="${r1(bx)}" cy="${r1(by)}" r="5.2" fill="${COL.ok}" stroke="${O}" stroke-width="1.5"/><path d="M${r1(bx - 2.4)} ${r1(by + 0.2)} L${r1(bx - 0.6)} ${r1(by + 2)} L${r1(bx + 2.6)} ${r1(by - 1.8)}" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`; }
    return s;
  }

  /* ---------- arrow tags ---------- */
  // the glyph for an arrow: one chevron = one note, two chevrons = a leap of two notes or more, two bars = the same
  function glyph(code, x, y, s, ink) {
    const k = s / 10, st = `fill="none" stroke="${ink}" stroke-width="${r1(2.8 * k)}" stroke-linecap="round" stroke-linejoin="round"`;
    const ch = (dy, up) => { const a = up ? 1 : -1; return `M${r1(x - 5.5 * k)} ${r1(y + dy + 2.6 * k * a)} L${r1(x)} ${r1(y + dy - 2.6 * k * a)} L${r1(x + 5.5 * k)} ${r1(y + dy + 2.6 * k * a)}`; };
    switch (code) {
      case "u": return `<path d="${ch(0, true)}" ${st}/>`;
      case "d": return `<path d="${ch(0, false)}" ${st}/>`;
      case "U": return `<path d="${ch(-3.4 * k, true)} ${ch(3.4 * k, true)}" ${st}/>`;
      case "D": return `<path d="${ch(-3.4 * k, false)} ${ch(3.4 * k, false)}" ${st}/>`;
      case "s": return `<path d="M${r1(x - 5 * k)} ${r1(y - 2.4 * k)} H${r1(x + 5 * k)} M${r1(x - 5 * k)} ${r1(y + 2.4 * k)} H${r1(x + 5 * k)}" ${st}/>`;
      default: return "";
    }
  }
  function arrowTag(g, i, code, state) {
    const x = g.x0 + (i + 1) * g.cw, y = g.arrowY, h = g.tagH, w = Math.min(g.cw * 0.84, h * 1.15);
    if (!code) return `<circle cx="${r1(x)}" cy="${y}" r="4" fill="${COL.woodLL}" stroke="${O}" stroke-width="1.2"/>`;
    const fill = state === "ok" ? COL.ok : state === "bad" ? COL.bad : COL.cream;
    let s = `<path d="M${r1(x)} ${y - h / 2 - 7} V${y - h / 2}" stroke="${COL.brassL}" stroke-width="1.6"/>`;   // the tag hangs on a little thread
    s += `<circle cx="${r1(x)}" cy="${y - h / 2 - 8}" r="2" fill="${COL.brassL}" stroke="${O}" stroke-width="1"/>`;
    s += `<rect x="${r1(x - w / 2)}" y="${y - h / 2}" width="${r1(w)}" height="${h}" rx="7" fill="${fill}" stroke="${state === "bad" ? COL.badInk : O}" stroke-width="${state === "bad" ? 2.8 : 2}"/>`;
    s += glyph(code, x, y, 10 * h / 26, state === "bad" ? COL.badInk : "#5a3a22");
    return s;
  }
  // a beat that plays two notes at once: a little tag under it with two pins
  function chordMark(x, y, k = 1) {
    const e = (cx, cy) => `<ellipse cx="${r1(x + cx * k)}" cy="${r1(y + cy * k)}" rx="${r1(3.9 * k)}" ry="${r1(2.9 * k)}" transform="rotate(-20 ${r1(x + cx * k)} ${r1(y + cy * k)})" fill="${COL.brass}" stroke="${O}" stroke-width="1.4"/>`;
    return `<path d="M${r1(x + 3.2 * k)} ${r1(y + 3.4 * k)} V${r1(y - 8 * k)}" stroke="${O}" stroke-width="${r1(1.7 * k)}" stroke-linecap="round"/>` + e(-0.6, 3.6) + e(-0.6, -2.4);
  }
  function chordTag(g, c) {
    const x = g.cx(c), y = g.chordY;
    return `<rect x="${r1(x - 13)}" y="${y - 11}" width="26" height="22" rx="6" fill="${COL.cream}" stroke="${O}" stroke-width="1.8"/>` + chordMark(x - 1.2, y + 0.8, 1.18);
  }

  /* ---------- floating notes for the show ---------- */
  function noteGlyph(x, y, s, fill) {
    const k = s / 20;
    return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(k * 100) / 100})">` +
      `<path d="M4 6 V-14 C8 -12 12 -10 12 -4" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<ellipse cx="-1" cy="7" rx="6.6" ry="5" transform="rotate(-20 -1 7)" fill="${fill}" stroke="${O}" stroke-width="2.4"/></g>`;
  }
  function twoNotes(x, y, s, fill) {
    const k = s / 20;
    return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(k * 100) / 100})">` +
      `<path d="M-6 8 V-12 L12 -16 V4 M-6 -6 L12 -10" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<ellipse cx="-11" cy="9" rx="6" ry="4.6" transform="rotate(-20 -11 9)" fill="${fill}" stroke="${O}" stroke-width="2.3"/>` +
      `<ellipse cx="7" cy="5" rx="6" ry="4.6" transform="rotate(-20 7 5)" fill="${fill}" stroke="${O}" stroke-width="2.3"/></g>`;
  }

  /* ---------- a little picture of a finished tune (the win card, the tune book) ---------- */
  function thumb(p, pins, w = 132) {
    // the song sheet from the lid, with the tune written on it
    const W = 150, H = 84, x0 = 30, x1 = 142, top = 16, bot = 66;
    let s = `<svg viewBox="-4 -4 ${W + 8} ${H + 8}" width="${w}" aria-hidden="true">` +
      `<rect x="0" y="0" width="${W}" height="${H}" rx="9" fill="${COL.cream}" stroke="${O}" stroke-width="2.4"/>`;
    for (let i = 0; i < 5; i++) s += `<path d="M8 ${r1(top + (i * (bot - top)) / 4)} H${W - 8}" stroke="#e2c9a6" stroke-width="1.4"/>`;
    s += noteGlyph(15, (top + bot) / 2 + 1, 22, COL.brassL);
    const sz = Math.min(17, ((x1 - x0) / p.B) * 0.95), hi = top + sz * 0.5, step = (bot - hi) / Math.max(1, p.K - 1);
    (pins || p.sol).forEach((rows, c) => rows.forEach((r) => { s += noteGlyph(x0 + ((c + 0.5) * (x1 - x0)) / p.B, bot - r * step - sz * 0.35, sz, NOTE[r]); }));
    return s + `</svg>`;
  }

  /* ---------- a whole board ---------- */
  // the turning surface: one full turn of the drum is the tune's beats plus two empty beats (the back of the drum),
  // drawn twice side by side so it can wrap round while turning. givenAt(c, r) marks the pins that came in the box.
  function roll(g, p, pins, givenAt) {
    const circ = (p.B + 2) * g.cw;
    let s = "";
    [0, circ].forEach((dx) => {
      s += dimples(g, p, dx);
      pins.forEach((rows, c) => rows.forEach((r) => { s += `<g class="pin" data-c="${c}" data-r="${r}">${pin(g.cx(c) + dx, g.cy(r), g.pinR, r, givenAt(c, r))}</g>`; }));
    });
    return s;
  }
  function counts(g, p, st) { let s = ""; for (let r = 0; r < p.K; r++) s += `<g class="ctag ${st ? st[r] : ""}" data-r="${r}">${countTag(g, r, p.counts[r], st ? st[r] : "")}</g>`; return s; }
  function arrows(g, p, st) { return p.arrows.map((a, i) => `<g class="atag ${st ? st[i] : ""}" data-i="${i}">${arrowTag(g, i, a, st ? st[i] : "")}</g>`).join(""); }
  function chordTags(g, p) { return p.ch.map((x, c) => (x === 2 ? chordTag(g, c) : "")).join(""); }
  // every layer of a board, as markup; id makes the clip path's id unique on the page
  function layers(p, pins, st, id, aspect, scale) {
    const g = geometry(p, aspect, scale), isGiven = (c, r) => p.givens.some((q) => q[0] === c && q[1] === r);
    const clip = `<clipPath id="${id}-drum"><rect x="${g.x0 - 6}" y="${g.drumTop + 1.3}" width="${g.x1 - g.x0 + 11}" height="${g.drumBot - g.drumTop - 2.6}" rx="8"/></clipPath>`;
    return {
      g, clip,
      lid: lid(g),
      back: box(g) + comb(g, p) + drumBody(g, p),
      roll: roll(g, p, pins, isGiven),
      front: drumEnds(g) + chordTags(g, p) + panel(g, p.name),
      counts: counts(g, p, st && st.counts),
      arrows: arrows(g, p, st && st.arrows),
      key: key(g),
    };
  }
  function board(p, pins, st, id = "mbp", aspect) {
    const L = layers(p, pins, st, id, aspect);
    return { g: L.g, svg: `<defs>${L.clip}</defs>${L.lid}${L.back}<g clip-path="url(#${id}-drum)">${L.roll}</g>${L.front}${L.counts}${L.arrows}${L.key}` };
  }

  // the title plate's little ornament: a gold note that bobs
  function ornament() {
    return `<svg viewBox="-20 -20 40 40" aria-hidden="true"><g class="orn-bob">${noteGlyph(0, 0, 26, COL.brassL)}</g></svg>`;
  }

  return { O, COL, NOTE, chordMark, lid, sheetTab, staff, sheetNote, geometry, roll, counts, arrows, chordTags, layers, board, box, panel, key, drumBody, drumEnds, dimples, pin, comb, countTag, glyph, arrowTag, chordTag, noteGlyph, twoNotes, thumb, ornament, esc };
})();
