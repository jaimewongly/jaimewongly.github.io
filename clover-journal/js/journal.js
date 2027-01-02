/* Clover Journal: the journal itself. Pages SLIDE sideways (never a 2D flip). In order:
 *   Lucky finds: the running count of ordinary four-leafs and the newest six, pressed flat (soft shadow, ink label, no tape)
 *   the back pages: older pressings, six to a page (the newest 120 are kept; older ones are counted on the last page)
 *   the Rare set: four pages of plates (PL. I to XX), "?" for the ones not found yet
 *   one big plate per rare specimen (a tap on a small plate slides straight to it)
 * Every page is drawn on a canvas in a 360 x 680 page space, scaled to fit. Sets window.CJ_JOURNAL. */
window.CJ_JOURNAL = (function () {
  "use strict";
  var INK = "#7a4e32", TAU = Math.PI * 2, PW = 360, PH = 680, RL = CLOVER_RARE.LIST, SERIF = CLOVER_RARE.SERIF;
  var $ = function (id) { return document.getElementById(id); };
  var state = null, pages = [], at = 0, busy = false, hits = [], cur = null, REDUCED = false;
  function txt(c, s, x, y, font, col, al) { c.font = font; c.fillStyle = col || "#5c3b26"; c.textAlign = al || "center"; c.textBaseline = "middle"; c.fillText(s, x, y); }
  function line(c, x1, x2, y) { c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.strokeStyle = "#d9c49a"; c.lineWidth = 1; c.stroke(); }
  function grain(c) { var r = FL.rng(9); for (var i = 0; i < 600; i++) { c.fillStyle = r() < .5 ? "rgba(160,120,70,.05)" : "rgba(255,255,255,.18)"; c.beginPath(); c.arc(r() * PW, r() * PH, .6 + r() * 1.4, 0, TAU); c.fill(); } }

  // an ordinary pressing, drawn from its saved leaves
  function pressed(c, e, x, y, s) {
    var leaves = (e.lv || []).map(function (q, i) { return { ang: q[0], len: q[1] * s, wid: q[2] * s, fold: q[3] || 0, seed: (e.n || 1) * 7 + i }; });
    if (!leaves.length) for (var i = 0; i < 4; i++) leaves.push({ ang: i * TAU / 4, len: s, wid: s * .5, fold: 0, seed: i });
    var k = { x: x, y: y, s: s, rot: e.rot || 0, n: leaves.length, tint: e.tint || "#7fa650", stemA: Math.PI * .5 - (e.rot || 0) + (e.n % 2 ? .3 : -.3), stemLen: s * 1.6, leaves: leaves };
    c.save(); c.shadowColor = "rgba(70,45,20,.32)"; c.shadowBlur = 4; c.shadowOffsetX = 1.5; c.shadowOffsetY = 2.5; FL.clover(c, k, { line: 1.15, stemW: 3.2 }); c.restore();
  }
  function fit(c, s, x, y, size, style, col, maxW) {   // one label line, shrunk to fit its column
    var f = size; c.font = style + " " + f + "px " + SERIF; while (f > 8.5 && c.measureText(s).width > maxW) { f -= .5; c.font = style + " " + f + "px " + SERIF; }
    txt(c, s, x, y, c.font, col);
  }
  function label(c, e, x, y) {
    c.beginPath(); c.moveTo(x + 4, y - 22); c.lineTo(x + 4, y - 12); c.strokeStyle = "rgba(92,59,38,.55)"; c.lineWidth = .8; c.stroke();
    var parts = String(e.label || "").split(", ");
    txt(c, "No. " + e.n, x + 4, y - 3, "600 12px " + SERIF, "#5c3b26");
    fit(c, e.spot || "", x + 4, y + 12, 11.5, "italic 500", "#4f6b2e", 108);
    fit(c, parts[0] || "", x + 4, y + 26, 11, "italic 500", "#8a6a4a", 108);
    if (parts[1]) fit(c, parts[1], x + 4, y + 39, 10.5, "italic 500", "#a08a6a", 108);
  }
  function six(c, list, top) {
    var P = [[62, 0], [180, -10], [298, 8], [66, 170], [184, 182], [300, 166]];
    list.forEach(function (e, i) { var p = P[i]; pressed(c, e, p[0], top + p[1], 22); label(c, e, p[0], top + p[1] + 66); });
  }
  function findsCover(c) {
    var S = state, n = S.count || 0;
    txt(c, "Lucky finds", PW / 2, 44, "italic 700 28px " + SERIF, "#4f6b2e");
    txt(c, "Trifolium repens, four-leaved" + (S.since ? ", pressed since " + S.since : ""), PW / 2, 70, "italic 500 12.5px " + SERIF, "#8a6a4a");
    line(c, 50, PW - 50, 90);
    txt(c, String(n), PW / 2, 132, "700 56px " + SERIF, "#5c3b26");
    txt(c, n === 1 ? "ordinary four-leaf, pressed here" : "ordinary four-leafs, all pressed here", PW / 2, 170, "italic 500 13px " + SERIF, "#8a6a4a");
    FL.clover(c, { x: 92, y: 132, s: 13, rot: .3, n: 4, tint: "#7fa650", seed: 8 }, { line: 1.2, stemW: 3 });
    FL.clover(c, { x: 268, y: 132, s: 13, rot: -.4, n: 4, tint: "#6b9a45", seed: 9 }, { line: 1.2, stemW: 3 });
    line(c, 50, PW - 50, 192);
    var rec = (S.recent || []).slice(-6).reverse();
    if (!rec.length) { txt(c, "No lucky clovers pressed yet.", PW / 2, 300, "italic 500 15px " + SERIF, "#8a6a4a"); txt(c, "Sweep a patch to find one.", PW / 2, 324, "italic 500 13px " + SERIF, "#a08a6a"); }
    else { txt(c, "The newest pressings", PW / 2, 214, "italic 600 15px " + SERIF, "#4f6b2e"); six(c, rec, 290); }
    line(c, 50, PW - 50, 588);
    var older = n - rec.length;
    if (older > 0) txt(c, "Nos. 1 to " + older + " are pressed in the back pages", PW / 2, 608, "italic 500 12.5px " + SERIF, "#8a6a4a");
    var rg = Object.keys(S.rare || {}).length;
    txt(c, "Rare set: " + rg + " of 20 plates", PW / 2, older > 0 ? 632 : 612, "italic 600 13px " + SERIF, "#4f6b2e");
  }
  function backPage(c, pg) {
    txt(c, "Lucky finds", PW / 2, 44, "italic 700 24px " + SERIF, "#4f6b2e");
    txt(c, "Nos. " + pg.list[pg.list.length - 1].n + " to " + pg.list[0].n, PW / 2, 70, "italic 500 13px " + SERIF, "#8a6a4a");
    line(c, 50, PW - 50, 90);
    var a = pg.list.slice(0, 3), b = pg.list.slice(3);
    six(c, a.concat(b), 170);
    if (pg.last && pg.rest > 0) { line(c, 50, PW - 50, 560); txt(c, "and " + pg.rest + " older pressings, filed away", PW / 2, 584, "italic 500 12.5px " + SERIF, "#8a6a4a"); }
  }
  function rareGrid(c, pg) {
    var got = Object.keys(state.rare || {}).length;
    txt(c, "The rare set", PW / 2, 40, "italic 700 26px " + SERIF, "#4f6b2e");
    txt(c, got + " of 20 found. Each is its own plate.", PW / 2, 66, "italic 500 13px " + SERIF, "#8a6a4a");
    hits = [];
    pg.ids.forEach(function (sp, i) {
      var x = 6 + (i % 2) * 177, y = 88 + ((i / 2) | 0) * 196, w = 171, h = 188, f = state.rare[sp.id];
      CLOVER_RARE.plate(c, x, y, w, h, sp, { found: f ? f.d + (f.spot ? ", " + f.spot : "") : null });
      hits.push({ x: x, y: y, w: w, h: h, id: sp.id });
    });
    if (pg.ids.length < 6) { txt(c, "Every plate you find is framed", PW / 2, 330, "italic 500 13px " + SERIF, "#8a6a4a"); txt(c, "in the museum's Clover Cabinet,", PW / 2, 350, "italic 500 13px " + SERIF, "#8a6a4a"); txt(c, "in the Conservatory.", PW / 2, 370, "italic 500 13px " + SERIF, "#8a6a4a"); }
  }
  function bigPlate(c, pg) {
    var f = state.rare[pg.sp.id];
    CLOVER_RARE.plate(c, 4, 4, PW - 8, PH - 8, pg.sp, { big: true, found: f ? f.d + (f.spot ? ", " + f.spot : "") + (f.under ? ", " + f.under : "") : null, under: f && f.under });
  }
  function build() {
    pages = [{ kind: "cover" }];
    var rec = (state.recent || []).slice().reverse().slice(6), n = Math.ceil(rec.length / 6);
    for (var i = 0; i < n; i++) pages.push({ kind: "back", list: rec.slice(i * 6, i * 6 + 6), last: i === n - 1, rest: (state.count || 0) - (state.recent || []).length });
    pages.rareAt = pages.length;
    for (var g = 0; g < 4; g++) pages.push({ kind: "grid", ids: RL.slice(g * 6, g * 6 + 6) });
    pages.plateAt = pages.length;
    RL.forEach(function (sp) { pages.push({ kind: "plate", sp: sp }); });
  }
  function render(i) {
    var st = $("jstage"), r = st.getBoundingClientRect(), d = Math.min(2.5, window.devicePixelRatio || 1);
    var cv = document.createElement("canvas"); cv.className = "jpage"; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
    var c = cv.getContext("2d"), k = Math.min(r.width / PW, r.height / PH); cv._k = k; cv._ox = (r.width - PW * k) / 2; cv._oy = (r.height - PH * k) / 2;
    c.scale(d, d); c.fillStyle = "#fbf4e2"; c.fillRect(0, 0, r.width, r.height);
    c.translate(cv._ox, cv._oy); c.scale(k, k); grain(c);
    var pg = pages[i];
    if (pg.kind === "cover") findsCover(c); else if (pg.kind === "back") backPage(c, pg); else if (pg.kind === "grid") rareGrid(c, pg); else bigPlate(c, pg);
    cv._hits = pg.kind === "grid" ? hits.slice() : [];
    return cv;
  }
  function chrome() {
    $("jPageN").textContent = "Page " + (at + 1) + " of " + pages.length;
    $("jPrev").disabled = at === 0; $("jNext").disabled = at === pages.length - 1;
    var rare = at >= pages.rareAt; $("tabFinds").classList.toggle("on", !rare); $("tabRare").classList.toggle("on", rare);
    $("tabFinds").setAttribute("aria-pressed", String(!rare)); $("tabRare").setAttribute("aria-pressed", String(rare));
  }
  function go(i) {
    i = Math.max(0, Math.min(pages.length - 1, i)); if (i === at && cur) return; if (busy) return;
    var st = $("jstage"), nv = render(i), dir = i > at ? 1 : -1, old = cur;
    st.appendChild(nv); at = i; cur = nv; chrome(); if (window.CJ_SOUND) CJ_SOUND.rustle(.6);
    if (!old || REDUCED) { if (old) old.remove(); return; }
    busy = true; nv.style.transform = "translateX(" + (dir * 100) + "%)";
    void nv.offsetWidth;
    nv.style.transition = old.style.transition = "transform .38s cubic-bezier(.3,.7,.3,1)";
    nv.style.transform = "translateX(0)"; old.style.transform = "translateX(" + (-dir * 100) + "%)";
    setTimeout(function () { old.remove(); nv.style.transition = ""; busy = false; }, 400);
  }
  function open(S, where) {
    state = S; REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var dlg = $("journal"); if (!dlg.open) dlg.showModal();
    $("jTitle").focus({ preventScroll: true }); dlg.scrollTop = 0;
    build(); $("jstage").innerHTML = ""; cur = null; at = 0;
    var i = 0; if (where === "rare") i = pages.rareAt; else if (where && where.plate) i = pages.plateAt + RL.indexOf(CLOVER_RARE.get(where.plate));
    at = i; go(i);
  }
  // input: arrows, tabs, a swipe on the page, a tap on a small plate
  function init() {
    $("jPrev").onclick = function () { go(at - 1); }; $("jNext").onclick = function () { go(at + 1); };
    $("tabFinds").onclick = function () { go(0); }; $("tabRare").onclick = function () { go(pages.rareAt); };
    $("jClose").onclick = function () { $("journal").close(); };
    var st = $("jstage"), p0 = null;
    st.addEventListener("pointerdown", function (e) { p0 = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    st.addEventListener("pointerup", function (e) {
      if (!p0) return; var dx = e.clientX - p0.x, dy = e.clientY - p0.y; var q = p0; p0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { go(at + (dx < 0 ? 1 : -1)); return; }
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && cur && cur._hits.length) {
        var r = cur.getBoundingClientRect(), x = (q.x - r.left - cur._ox) / cur._k, y = (q.y - r.top - cur._oy) / cur._k;
        cur._hits.forEach(function (h) { if (x > h.x && x < h.x + h.w && y > h.y && y < h.y + h.h) go(pages.plateAt + RL.indexOf(CLOVER_RARE.get(h.id))); });
      }
    });
    st.addEventListener("pointercancel", function () { p0 = null; });
    $("journal").addEventListener("keydown", function (e) { if (e.key === "ArrowRight") go(at + 1); if (e.key === "ArrowLeft") go(at - 1); });
    addEventListener("resize", function () { if ($("journal").open && cur) { var nv = render(at); cur.replaceWith(nv); cur = nv; } });
  }
  return { init: init, open: open, pressed: pressed, get page() { return at; }, get pages() { return pages.length; }, go: go };
})();
