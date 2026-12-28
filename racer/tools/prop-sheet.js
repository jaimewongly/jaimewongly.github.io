// Toot Toot Rally: PROP SHEET (a test tool, never loaded by the game). Injected into the racer page by prop_sheet.py.
// Small roadside things hide in wide race shots, so this lays every picture a track uses out LARGE on labelled pages,
// with a reference row of the house's best drawings (house/js/props.js) on every page, for Mr. Picky to judge side by
// side: does it read at a glance, does it match the house, is it charming?
//   PROP_SHEET.run(id, opts) -> { pages: [dataURL...], list: [{ k, w, h, ww, n, used }] }
// It catches the world's pictures as the world bakes them (the same way track-check.js does), then also bakes the
// world's sky once at a phone size and keeps every canvas made then (the far wall, shelves, hills: the backdrop).
// Read only: the game's behaviour is never changed.
window.PROP_SHEET = (() => {
  "use strict";
  const R = () => window.__racer;
  const C = { SP: null, WW: null, last: null, fresh: {} };
  const O = "#7a4e32", PAPER = "#fffaf3", CELLBG = "#f3e9da", FONT = "Fredoka, Nunito, system-ui, sans-serif";
  function hook() {
    for (const k of Object.keys(window)) {
      let v; try { v = window[k]; } catch (e) { continue; }
      if (!v || typeof v !== "object" || typeof v.bake !== "function" || typeof v.sky !== "function" || typeof v.segment !== "function" || v.__psHooked) continue;
      const ob = v.bake; v.__psHooked = true;
      v.bake = function (sp, ww) {
        if (C.SP && sp !== C.SP) return ob.apply(this, arguments);
        C.SP = sp; C.WW = ww; const before = Object.assign({}, sp);
        const r = ob.apply(this, arguments);
        C.fresh[k] = Object.keys(sp).filter((q) => sp[q] !== before[q]); C.last = k;
        return r;
      };
    }
  }
  const canvasOf = (v) => { const c = Array.isArray(v) ? v[0] : v; return c && (c.getContext || c.naturalWidth) ? c : null; };
  function load(id) {
    hook(); const r = R(); r.manual = true;
    if (!C.SP) r.track("harbour");
    r.track("garden"); C.last = null;
    r.track(id);
    return r.T;
  }
  const THEME_WORLD = { garden: "SCENE" };
  function skyCanvases(T, world) {
    const W = window[world || "SCENE"]; if (!W) return [];
    const made = [], ce = Document.prototype.createElement;
    Document.prototype.createElement = function (n, o) { const e = ce.call(this, n, o); if (String(n).toLowerCase() === "canvas") made.push(e); return e; };
    try {
      const cv = ce.call(document, "canvas"), DPR = 2, Wd = 845, Hd = 391; cv.width = Wd * DPR; cv.height = Hd * DPR;
      const g = cv.getContext("2d"); g.setTransform(DPR, 0, 0, DPR, 0, 0);
      if (W.setTrack) W.setTrack(T);
      W.sky(g, Wd, Hd, Math.round(Hd * 0.42), 0, 0, DPR);
    } catch (e) { /* a sky that needs the race running: skip */ }
    finally { Document.prototype.createElement = ce; }
    return made.filter((c) => c.width > 40 && c.height > 20);
  }
  // the reference row: the house's best drawings, as Picky's yardstick
  const REF = ["teacup", "teapot", "cake-slice", "lantern", "book", "fern-pot", "gem", "pumpkin", "sunflower", "mug"];
  async function refImages() {
    const HP = window.HOUSE_PROPS; if (!HP) return [];
    const out = [];
    for (const n of REF) {
      if (!HP.names().includes(n)) continue;
      const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(HP.svgDoc(n, { size: 400 }));
      await new Promise((ok) => { img.onload = ok; img.onerror = ok; setTimeout(ok, 3000); });
      if (img.naturalWidth) out.push({ k: "house: " + n, c: img });
    }
    return out;
  }
  function fit(g, c, x, y, w, h) {   // draw c into the box, scaled to fit, standing on the box's bottom
    const cw = c.width || c.naturalWidth, ch = c.height || c.naturalHeight; if (!cw || !ch) return 0;
    const s = Math.min(w / cw, h / ch); const dw = cw * s, dh = ch * s;
    g.drawImage(c, x + (w - dw) / 2, y + h - dh, dw, dh); return s;
  }
  function label(g, txt, x, y, maxW, size, col, wt) {
    g.font = `${wt || 500} ${size}px ${FONT}`; g.fillStyle = col || O; g.textAlign = "left"; g.textBaseline = "top";
    let t = txt; while (t.length > 3 && g.measureText(t).width > maxW) t = t.slice(0, -2);
    if (t !== txt) t = t.slice(0, -1) + "…";
    g.fillText(t, x, y);
  }
  // one page: a title, the reference row, then a grid of cells
  function page(title, cells, refs, o) {
    const cols = o.cols, cw = o.cw, ch = o.ch, pad = 12, top = 46, refH = o.refH;
    const rows = Math.ceil(cells.length / cols), W = cols * cw + pad * 2, H = top + refH + 14 + rows * ch + pad;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
    label(g, title, pad, 10, W - pad * 2, 24, O, 700);
    // reference row
    g.fillStyle = "#e8f0e0"; g.fillRect(pad, top, W - pad * 2, refH);
    label(g, "house reference (house/js/props.js)", pad + 6, top + 4, 400, 13, "#4f7a45", 600);
    const rw = (W - pad * 2) / Math.max(1, refs.length);
    refs.forEach((r, i) => { fit(g, r.c, pad + i * rw + 8, top + 22, rw - 16, refH - 28); });
    // cells
    const y0 = top + refH + 14;
    cells.forEach((cl, i) => {
      const x = pad + (i % cols) * cw, y = y0 + Math.floor(i / cols) * ch;
      g.fillStyle = CELLBG; g.fillRect(x + 4, y + 4, cw - 8, ch - 8);
      if (cl.c) fit(g, cl.c, x + 12, y + 10, cw - 24, ch - 62);
      g.strokeStyle = "rgba(122,78,50,.25)"; g.lineWidth = 1; g.strokeRect(x + 4.5, y + 4.5, cw - 9, ch - 9);
      label(g, cl.k, x + 10, y + ch - 48, cw - 20, 16, O, 700);
      label(g, cl.sub || "", x + 10, y + ch - 27, cw - 20, 12, "#8a6a52", 500);
    });
    return cv.toDataURL("image/png");
  }
  async function run(id, opts) {
    opts = opts || {};
    const T = load(id), world = T.theme === "garden" ? "SCENE" : C.last;
    const counts = {};
    for (const s of T.segs) for (const sp of s.sprites) counts[sp.kind] = (counts[sp.kind] || 0) + 1;
    const keys = world && C.fresh[world] ? C.fresh[world].slice() : Object.keys(C.SP);
    for (const k in counts) if (!keys.includes(k) && C.SP[k]) keys.push(k);
    // frames of one animated thing (x_0, x_1, ...) shown once unless asked for all
    const seen = new Set(), list = [];
    for (const k of keys.sort()) {
      const c = canvasOf(C.SP[k]); if (!c) continue;
      const base = k.replace(/_?\d+$/, "");
      const frame = /_\d+$/.test(k);
      if (frame && !opts.frames && seen.has(base)) continue;
      seen.add(base);
      const ww = C.WW && C.WW[k], n = counts[k] || counts[base] || 0;
      list.push({ k, c, w: c.width, h: c.height, ww: ww || 0, n, sub: `${c.width}x${c.height}px` + (ww ? `  w ${ww}` : "") + (n ? `  x${n} on track` : "  (world code)") });
    }
    if (opts.only) { const re = new RegExp(opts.only); for (let i = list.length - 1; i >= 0; i--) if (!re.test(list[i].k)) list.splice(i, 1); }
    // used on the track first, most placed first; then the ones the world's own code draws
    list.sort((a, b) => (b.n > 0) - (a.n > 0) || b.n - a.n || a.k.localeCompare(b.k));
    const refs = await refImages();
    const per = opts.per || 24, cols = opts.cols || 6, pages = [];
    const name = (T.name || id);
    for (let i = 0; i < list.length; i += per) pages.push(page(`${name} (${id}): props ${i + 1}-${Math.min(list.length, i + per)} of ${list.length}`, list.slice(i, i + per), refs, { cols, cw: 300, ch: 300, refH: 150 }));
    if (!opts.noSky) {
      const sk = skyCanvases(T, world);
      if (sk.length) {
        const cells = sk.slice(0, 8).map((c, i) => ({ k: "backdrop #" + i, c, sub: `${c.width}x${c.height}px (the sky/backdrop layers)` }));
        pages.push(page(`${name} (${id}): backdrop layers`, cells, refs, { cols: 1, cw: 1800, ch: 560, refH: 150 }));
      }
    }
    return { pages, list: list.map((l) => ({ k: l.k, w: l.w, h: l.h, ww: l.ww, n: l.n })), world };
  }
  return { run };
})();
