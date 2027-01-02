/* Cozy Arcade Museum: the Clover Cabinet, a display space in the Conservatory (2027-01-02). A green-iron, brass-trimmed
 * cabinet under glass, like the glasshouse itself, holding the rare clovers found in Clover Journal: 20 pressed frames,
 * a "?" for each one not found yet, and "N of 20" on its brass plaque. A tap on a found frame shows its botanical plate.
 * The drawings are the game's own (../clover-journal/js/flora.js and rare.js, CLOVER_RARE), read from its save
 * (cloverjournal.v1). Opened from the Conservatory (the cabinet by the pond, or "The Clover Cabinet" link), and by
 * museum.html?cabinet=1#conservatory (the game's journal links here). Sets window.MUSEUM_CLOVERS. */
(function () {
  "use strict";
  var INK = "#7a4e32", IRON = "#4f6f5f", IRON2 = "#3f5c4e", BRASS = "#e8c069", TAU = Math.PI * 2;
  var CW = 390, CH = 700, dlg = null, cv = null, hits = [], view = null;
  function ok() { return !!(window.CLOVER_RARE && window.FL); }
  function got() { return ok() ? CLOVER_RARE.read() : {}; }
  function count() { var r = got(), n = 0; (ok() ? CLOVER_RARE.LIST : []).forEach(function (sp) { if (r[sp.id]) n++; }); return { got: n, of: 20 }; }
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function txt(c, s, x, y, font, col) { c.font = font; c.fillStyle = col || "#5c3b26"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, x, y); }
  function leaf(c, x, y, l, a, col) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, l); c.quadraticCurveTo(l * .55, 0, 0, -l); c.quadraticCurveTo(-l * .55, 0, 0, l); c.fillStyle = col; c.fill(); c.strokeStyle = "rgba(79,111,95,.55)"; c.lineWidth = 1.2; c.stroke(); c.beginPath(); c.moveTo(0, l); c.lineTo(0, -l * .8); c.stroke(); c.restore(); }
  function nmOf(sp) { return sp.name.replace(", the legend", "").replace("Under a pink blossom", "Pink blossom").replace("Beside a buttercup", "Buttercup"); }
  function cabinet(c) {
    var S = CLOVER_RARE.SERIF, R = got(), n = count().got;
    // the glasshouse behind: pale panes in green iron, big leaves beyond
    c.fillStyle = "#dceee9"; c.fillRect(0, 0, CW, CH);
    [[20, 620, 90, .5], [370, 560, 100, -.5], [40, 150, 80, .3], [350, 170, 70, -.3], [8, 380, 70, .8], [384, 390, 80, -.8]].forEach(function (l, i) { leaf(c, l[0], l[1], l[2], l[3], i % 2 ? "#a9c79a" : "#9dbd90"); });
    for (var gx = 0; gx <= CW; gx += 65) { c.fillStyle = IRON; c.fillRect(gx - 2.5, 0, 5, CH - 70); c.fillStyle = BRASS; c.fillRect(gx - .8, 0, 1.6, CH - 70); }
    for (var gy = 10; gy <= CH - 70; gy += 85) { c.fillStyle = IRON; c.fillRect(0, gy - 2.5, CW, 5); c.fillStyle = BRASS; c.fillRect(0, gy - .8, CW, 1.6); }
    // the floor: cream flags with a brass-diamond border
    c.fillStyle = "#efe0c0"; c.fillRect(0, CH - 70, CW, 70); c.fillStyle = INK; c.fillRect(0, CH - 72, CW, 2.5);
    for (var t = 0; t < 14; t++) { c.save(); c.translate(14 + t * 29, CH - 40); c.rotate(Math.PI / 4); c.fillStyle = "#d7bf8e"; c.fillRect(-5, -5, 10, 10); c.restore(); }
    // the cabinet: green iron, an arched top with a fan of ribs, a cream backboard under glass
    var x = 24, y = 40, w = 342, h = 590;
    c.beginPath(); c.moveTo(x, y + 60); c.quadraticCurveTo(x + w / 2, y - 40, x + w, y + 60); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath();
    c.fillStyle = IRON; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    c.save(); c.beginPath(); c.moveTo(x + 14, y + 66); c.quadraticCurveTo(x + w / 2, y - 18, x + w - 14, y + 66); c.lineTo(x + w - 14, y + h - 30); c.lineTo(x + 14, y + h - 30); c.closePath(); c.fillStyle = "#f6eed9"; c.fill(); c.lineWidth = 2; c.stroke(); c.clip();
    for (var f = -4; f <= 4; f++) { c.beginPath(); c.moveTo(x + w / 2, y + 74); c.lineTo(x + w / 2 + f * 44, y - 20); c.strokeStyle = "rgba(79,111,95,.55)"; c.lineWidth = 2; c.stroke(); }
    c.restore();
    c.beginPath(); c.arc(x + w / 2, y + 74, 20, Math.PI, 0); c.fillStyle = BRASS; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    FL.clover(c, { x: x + w / 2, y: y + 64, s: 8, rot: .78, n: 4, tint: "#7fa650", seed: 2 }, { line: 1, noStem: true });
    // the brass plaque
    rrect(c, x + 60, y + 90, w - 120, 34, 6); c.fillStyle = BRASS; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    txt(c, "Rare clovers  ·  " + n + " of 20", x + w / 2, y + 107, "italic 700 15px " + S, "#5c3b26");
    // 4 x 5 pressed frames
    var cols = 4, gx0 = x + 22, gy0 = y + 136, cw = (w - 44) / cols, ch = 80; hits = [];
    var LS = 10; c.font = "italic 600 10px " + S;   // one label size for the whole grid: the size the longest name fits at
    CLOVER_RARE.LIST.forEach(function (sp) { if (!R[sp.id]) return; var t = nmOf(sp); while (LS > 7.5 && c.measureText(t).width > cw - 12) { LS -= .5; c.font = "italic 600 " + LS + "px " + S; } });
    CLOVER_RARE.LIST.forEach(function (sp, i) {
      var fx = gx0 + (i % cols) * cw, fy = gy0 + ((i / cols) | 0) * ch, have = !!R[sp.id];
      rrect(c, fx + 4, fy + 4, cw - 8, ch - 10, 3); c.fillStyle = have ? "#fffaf0" : "#efe6cf"; c.fill(); c.lineWidth = 1.6; c.strokeStyle = "#a9875a"; c.stroke();
      c.save(); c.beginPath(); c.rect(fx + 5, fy + 5, cw - 10, ch - 12); c.clip();
      if (have) { c.save(); c.shadowColor = "rgba(70,45,20,.3)"; c.shadowBlur = 3; c.shadowOffsetY = 2; CLOVER_RARE.specimen(c, sp, fx + cw / 2, fy + 28, 12.5, { runner: false, line: 1, stemW: 2.6 }); c.restore(); }
      else { c.save(); c.translate(fx + cw / 2, fy + 30); c.rotate(.3); c.setLineDash([2, 2.2]); c.strokeStyle = "rgba(122,78,50,.5)"; c.lineWidth = 1;
        for (var q = 0; q < 4; q++) { c.save(); c.rotate(q * Math.PI / 2 + .78); FL.leafletPath(c, 14, 7.5); c.stroke(); c.restore(); } c.restore();
        txt(c, "?", fx + cw / 2, fy + 31, "italic 700 18px " + S, "#a9875a"); }
      c.restore();
      txt(c, have ? nmOf(sp) : CLOVER_RARE.ROMAN[i], fx + cw / 2, fy + ch - 14, (have ? "italic 600 " : "600 ") + LS + "px " + S, have ? "#5c3b26" : "#b09a72");
      if (have) hits.push({ x: fx, y: fy, w: cw, h: ch, sp: sp });
    });
    // the glass (a faint tint and the glazing bars between the columns; no glare streaks)
    c.fillStyle = "rgba(190,225,215,.14)"; c.fillRect(x + 14, y + 130, w - 28, h - 160);
    for (var m = 1; m < 4; m++) { c.fillStyle = "rgba(79,111,95,.8)"; c.fillRect(gx0 + m * cw - 1.5, y + 130, 3, 5 * ch + 6); }
    c.fillStyle = "rgba(79,111,95,.8)"; c.fillRect(x + 14, y + 130, w - 28, 3);
    txt(c, n ? "Tap a specimen for its plate" : "Find rare clovers in Clover Journal", x + w / 2, y + h - 38, "italic 500 13px " + S, "#8a6a4a");
    // the base and its legs
    rrect(c, x - 8, y + h - 8, w + 16, 22, 4); c.fillStyle = IRON2; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    [x + 14, x + w - 26].forEach(function (lx) { rrect(c, lx, y + h + 14, 12, 30, 3); c.fillStyle = IRON; c.fill(); c.stroke(); });
  }
  function plateView(c, sp) {
    c.fillStyle = "#56683f"; c.fillRect(0, 0, CW, CH);
    var f = got()[sp.id] || {};
    CLOVER_RARE.plate(c, 10, 10, CW - 20, CH - 20, sp, { big: true, found: (f.d || "") + (f.spot ? ", " + f.spot : ""), under: f.under });
  }
  function paint() {
    var r = cv.parentNode.getBoundingClientRect(), d = Math.min(2.5, window.devicePixelRatio || 1);
    var k = Math.min(r.width / CW, r.height / CH); cv.style.width = CW * k + "px"; cv.style.height = CH * k + "px";
    cv.width = Math.round(CW * k * d); cv.height = Math.round(CH * k * d); cv._k = k;
    var c = cv.getContext("2d"); c.setTransform(k * d, 0, 0, k * d, 0, 0);
    if (view) plateView(c, view); else cabinet(c);
    $b().textContent = view ? "Back to the cabinet" : "Back to the glasshouse";
  }
  function $b() { return dlg.querySelector(".cc-back"); }
  var CSS = ".cc-dlg{border:0;padding:0;margin:0;width:100vw;max-width:100vw;height:100%;max-height:100%;background:#dceee9;color:#7a4e32;display:none;flex-direction:column;align-items:center;overflow:hidden}" +
    ".cc-dlg[open]{display:flex}.cc-dlg::backdrop{background:#dceee9}" +
    ".cc-h{margin:calc(env(safe-area-inset-top) + 12px) 0 0;font:italic 700 24px 'Playfair Display',Georgia,serif;color:#4f6b2e;outline:none;text-align:center}" +
    ".cc-sub{margin:0 0 6px;font:italic 500 13px 'Playfair Display',Georgia,serif;color:#8a6a4a}" +
    ".cc-stage{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;padding:0 6px}.cc-cv{display:block;cursor:pointer}" +
    ".cc-btns{display:flex;gap:12px;align-items:center;justify-content:center;padding:8px 12px calc(env(safe-area-inset-bottom) + 12px)}" +
    ".cc-back{font:600 15px Fredoka,system-ui,sans-serif;color:#fbf5e6;background:#4f6f5f;border:2.5px solid #7a4e32;border-radius:999px;padding:10px 18px;box-shadow:0 3px 0 #7a4e32;min-height:44px;cursor:pointer}" +
    ".cc-play{font:italic 600 14px 'Playfair Display',Georgia,serif;color:#4f6b2e;padding:10px 4px;text-decoration:underline;text-underline-offset:3px}";
  function build() {
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    dlg = document.createElement("dialog"); dlg.className = "cc-dlg"; dlg.setAttribute("aria-labelledby", "cc-h");
    dlg.innerHTML = '<h2 id="cc-h" class="cc-h" tabindex="-1">The Clover Cabinet</h2><p class="cc-sub">Conservatory · pressed rarities</p><div class="cc-stage"><canvas class="cc-cv" role="img" aria-label="The Clover Cabinet"></canvas></div><div class="cc-btns"><a class="cc-play" href="../clover-journal/">Play Clover Journal</a><button type="button" class="cc-back"></button></div>';
    document.body.appendChild(dlg); cv = dlg.querySelector("canvas");
    $b().onclick = function () { if (view) { view = null; paint(); } else dlg.close(); };
    cv.addEventListener("click", function (e) {
      if (view) { view = null; paint(); return; }
      var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / cv._k, y = (e.clientY - r.top) / cv._k;
      hits.forEach(function (h) { if (x > h.x && x < h.x + h.w && y > h.y && y < h.y + h.h) { view = h.sp; paint(); try { if (window.cozyHaptic) window.cozyHaptic("select"); } catch (q) { /* fine */ } } });
    });
    addEventListener("resize", function () { if (dlg.open) paint(); });
  }
  function open() {
    if (!ok()) return;
    if (!dlg) build();
    view = null; if (!dlg.open) dlg.showModal();
    dlg.querySelector(".cc-h").focus({ preventScroll: true }); dlg.scrollTop = 0;
    paint();
  }
  // the cabinet's little picture in the Conservatory (a brass-topped iron case, a four-leaf in its window)
  var ICON = '<svg viewBox="0 0 40 46" aria-hidden="true"><path d="M4,14 Q20,-2 36,14 V40 H4Z" fill="' + IRON + '" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="round"/><path d="M8,16 Q20,4 32,16 V36 H8Z" fill="#f6eed9" stroke="' + INK + '" stroke-width="1.5"/><rect x="11" y="18" width="18" height="4" rx="1" fill="' + BRASS + '" stroke="' + INK + '" stroke-width="1"/>' +
    [45, 135, 225, 315].map(function (a) { return '<path transform="translate(20 29) rotate(' + a + ') scale(.55)" d="M0 0 C2.2 -4.8 7.4 -9.6 11 -6 C12.6 -4 12 -1 10 0 C12 1 12.6 4 11 6 C7.4 9.6 2.2 4.8 0 0Z" fill="#7fa650" stroke="' + INK + '" stroke-width="2"/>'; }).join("") +
    '<rect x="1" y="39" width="38" height="5" rx="1.5" fill="' + IRON2 + '" stroke="' + INK + '" stroke-width="1.8"/></svg>';
  // museum.html?cabinet=1#conservatory (the game's journal links here) opens the cabinet over the glasshouse
  if (/[?&]cabinet=1/.test(location.search)) addEventListener("load", function () { setTimeout(function () { if (/conservatory/.test(location.hash)) open(); }, 300); });
  window.MUSEUM_CLOVERS = { open: open, count: count, ICON: ICON, get on() { return !!(dlg && dlg.open); } };
})();
