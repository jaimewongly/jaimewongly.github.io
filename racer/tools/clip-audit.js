// Toot Toot Rally: CLIP AUDIT (a test tool, never loaded by the game). Injected into the racer page by clip_audit.py.
// For every world (each window object with bake + sky + segment: SCENE, SEASIDE, JUNGLE...) it bakes the world's pictures
// into a fresh object (the game's own copy is untouched), then looks at the edges of every baked canvas: opaque pixels
// along the TOP, LEFT or RIGHT edge mean a drawing ran past its canvas and got cut off (a crown, a cloud puff, a roof).
// The bottom is reported too, but most sprites stand on a ground line there, so it's only a hint.
// It also calls the world's sky() once at an odd size, so the sky gets baked fresh, and checks the TOP edge of every
// canvas made then (sky bands and tree rows): if a band's drawing touches its top, it shows a flat cut as soon as the band
// sinks or rises at runtime (left and right are not checked for sky bands: those tiles wrap).
// Solid canvases (filled edge to edge: gradients, bark panels) are listed apart.
window.CLIP_AUDIT = async function (opts) {
  "use strict";
  opts = opts || {};
  const A_MIN = opts.alpha || 96, MIN_PX = opts.minPx || 3;
  const names = (opts.worlds || Object.keys(window)).filter((k) => {
    try { const v = window[k]; return v && typeof v === "object" && typeof v.bake === "function" && typeof v.sky === "function" && typeof v.segment === "function"; } catch (e) { return false; }
  });
  function edges(c, sky) {
    const w = c.width, h = c.height; if (w < 4 || h < 4) return null;
    let d; try { d = c.getContext("2d").getImageData(0, 0, w, h).data; } catch (e) { return null; }
    const op = (x, y) => d[(y * w + x) * 4 + 3] >= A_MIN;
    let top = 0, bottom = 0, left = 0, right = 0;
    for (let x = 0; x < w; x++) { if (op(x, 0)) top++; if (op(x, h - 1)) bottom++; }
    for (let y = 0; y < h; y++) { if (op(0, y)) left++; if (op(w - 1, y)) right++; }
    const f = (n, of) => +(n / of).toFixed(3);
    const solid = top > w * 0.95 && bottom > h * 0 + w * 0.95 && left > h * 0.95 && right > h * 0.95;
    const r = { w, h, top: f(top, w), left: f(left, h), right: f(right, h), bottom: f(bottom, w), solid };
    r.cut = !solid && (top >= MIN_PX || (!sky && (left >= MIN_PX || right >= MIN_PX)));
    if (sky) { r.left = r.right = 0; }
    if (r.cut || opts.thumbs === "all") {   // a little picture for the report, with the cut edges marked in red
      const s = Math.min(1, 220 / Math.max(w, h)), t = document.createElement("canvas"); t.width = Math.max(1, Math.round(w * s)); t.height = Math.max(1, Math.round(h * s));
      const g = t.getContext("2d"); g.fillStyle = "#cfc6bd"; g.fillRect(0, 0, t.width, t.height); g.drawImage(c, 0, 0, t.width, t.height);
      g.fillStyle = "#e0203a"; if (top >= MIN_PX) g.fillRect(0, 0, t.width, 3); if (!sky && left >= MIN_PX) g.fillRect(0, 0, 3, t.height); if (!sky && right >= MIN_PX) g.fillRect(t.width - 3, 0, 3, t.height);
      r.thumb = t.toDataURL("image/png");
    }
    return r;
  }
  const out = {};
  for (const name of names) {
    const W = window[name], SP = {}, WW = {}, res = { sprites: {}, sky: [] };
    try { if (name === "SCENE") W.bake(SP, WW, window.__racer && __racer.T); else W.bake(SP, WW); } catch (e) { res.error = "bake: " + e; out[name] = res; continue; }
    for (const k in SP) {
      const v = SP[k], c = Array.isArray(v) ? v[0] : v;
      if (!c || !c.getContext) continue;
      const r = edges(c, false); if (r) res.sprites[k] = r;
    }
    // the sky, baked fresh at an odd size (so the world's own cache key misses)
    const made = [], ce = Document.prototype.createElement;
    Document.prototype.createElement = function (n, o) { const e = ce.call(this, n, o); if (String(n).toLowerCase() === "canvas") made.push(e); return e; };
    try {
      const cv = ce.call(document, "canvas"), DPR = 1.5, Wd = opts.W || 846, Hd = opts.H || 392; cv.width = Wd * DPR; cv.height = Hd * DPR;
      const g = cv.getContext("2d"); g.setTransform(DPR, 0, 0, DPR, 0, 0);
      if (W.setTrack && window.__racer) { const T = __racer.TRACKS.find((t) => window[{ garden: "SCENE" }[t.theme] || ""] === W) ; if (T) W.setTrack(T); }
      W.sky(g, Wd, Hd, Math.round(Hd * 0.42), 0, 0, DPR);
    } catch (e) { res.skyError = String(e); }
    finally { Document.prototype.createElement = ce; }
    made.forEach((c, i) => { const r = edges(c, true); if (r) { r.k = "sky#" + i; res.sky.push(r); } });
    out[name] = res;
    await new Promise((ok) => setTimeout(ok, 30));
  }
  return out;
};
