/* The plant collection for the museum Conservatory (Jaime, 2026-12-30).
 * Drawings use the plant kit (house/js/plant-kit.js); rules in docs/playbooks/plants.md.
 * Each group file (house/js/plants-1.js .. plants-4.js) calls
 *   PLANTS.add(id, { name, fact, zone, size: "s" | "m" | "l", box: [w, h], rare: true?, hang: true?, group: n }, (K) => svgString)
 *   K = PLANT_KIT.hand({ mini, k }), as in plant-study.js. The drawing stands on the bottom of its own box (0..w, 0..h),
 *   at the one shared scale. It may return the inner SVG (then box is needed) or a whole <svg viewBox=...> (its viewBox
 *   is used). hang: a hanging plant; its box TOP is the hook (the room hangs a chain from the frame down to it).
 * zone: "pond" | "floor" | "under" | "canopy" | "dry". The Conservatory room (arcade/js/museum-conservatory.js) reads
 * PLANTS.list and places each plant in its zone; a plant that has no hand-placed spot there is packed into its zone.
 *   PLANTS.list, get(id), draw(id, { mini, k }) (what the art returns), view(id, opts) -> { vb: [x, y, w, h], body },
 *   svg(id, { mini, k (px a unit) | w, h (fit) }) -> a whole <svg> string, sized. */
(function () {
  "use strict";
  const list = [], byId = {};
  function add(id, data, art) {
    if (byId[id]) { console.warn("PLANTS: duplicate id", id); return; }
    const p = Object.assign({ id, size: "m" }, data, { art });
    byId[id] = p; list.push(p);
  }
  function get(id) { return byId[id] || null; }
  function draw(id, opts) {
    const p = byId[id]; if (!p || !window.PLANT_KIT) return "";
    return p.art(window.PLANT_KIT.hand(opts || {}));   // opts: { mini, k } as in plant-kit.js hand()
  }
  // the drawing as { vb, body }, whichever way its art returns it
  function view(id, opts) {
    const p = byId[id]; let s = ""; try { s = draw(id, opts); } catch (e) { console.warn("PLANTS: could not draw", id, e); s = ""; }
    s = String(s || "").trim();
    const m = /^<svg\b([^>]*)>([\s\S]*)<\/svg>$/.exec(s);
    if (m) { const v = /viewBox="([^"]+)"/.exec(m[1]), vb = v ? v[1].trim().split(/[\s,]+/).map(Number) : null;
      return { vb: vb && vb.length === 4 && vb.every(isFinite) ? vb : [0, 0].concat(p && p.box || [200, 200]), body: m[2] }; }
    return { vb: [0, 0].concat(p && p.box || [200, 200]), body: s };
  }
  function svg(id, o = {}) {
    const v = view(id, { mini: !!o.mini, k: o.sk }), [, , w, h] = v.vb, k = o.k || Math.min((o.w || w) / w, (o.h || h) / h);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v.vb.join(" ")}" width="${Math.round(w * k)}" height="${Math.round(h * k)}">${v.body}</svg>`;
  }
  // bed(K, cx, by, rx, hh, f): a low mound of forest floor or bog moss for plants that grow straight from the ground
  // (the same bed as the sundew's in plants-2.js, shared here for the plants redrawn in batch 3, 2026-12-30).
  // back = the mound (draw first), front(w, h, cx) = a lip drawn over the plant's base. f: col, light, fleck, litter
  // [[x, y, angle, colour?]] (fallen leaves on it)
  function bed(K, cx, by, rx, hh, f = {}) {
    const n = K.n, rad = (a) => a * Math.PI / 180, col = f.col || "#7a5a40", lt = f.light || "#93714f", fk = f.fleck || "#9a7a58", x0 = cx - rx, x1 = cx + rx, top = by - hh;
    const d = `M${n(x0)},${n(by)} C${n(x0 + rx * .14)},${n(top + hh * .1)} ${n(cx - rx * .45)},${n(top)} ${n(cx)},${n(top)} C${n(cx + rx * .45)},${n(top)} ${n(x1 - rx * .14)},${n(top + hh * .1)} ${n(x1)},${n(by)}Z`;
    const litter = (f.litter || []).map(([x, y, a, c]) => { const e = [x + Math.cos(rad(a)) * 7, y + Math.sin(rad(a)) * 7]; return K.F(K.leafShape([[x, y], K.lerp([x, y], e, .5), e], 2.6, { shape: "elliptic", N: 8 }).d, c || "#a88a4e"); }).join("");
    const back = `<ellipse cx="${n(cx)}" cy="${n(by + .6)}" rx="${n(rx * .98)}" ry="2.4" fill="#5a3e2a" opacity=".16"/>` + K.F(d, col)
      + K.clip(d, K.F(`M${n(x0)},${n(top - 2)} H${n(cx + rx * .1)} V${n(top + hh * .45)} H${n(x0)}Z`, lt, .7) + (K.mini ? "" : K.speckle(x0, x1, top, by, 5.4, fk, .8, .7)) + litter) + K.outline(d, K.OW * .8);
    const front = (w, h, c = cx) => { const t = `M${n(c - w)},${n(by)} C${n(c - w * .7)},${n(by - h)} ${n(c - w * .3)},${n(by - h * 1.08)} ${n(c)},${n(by - h * 1.08)} C${n(c + w * .3)},${n(by - h * 1.08)} ${n(c + w * .7)},${n(by - h)} ${n(c + w)},${n(by)}`;
      return K.F(t + "Z", col) + K.clip(t + "Z", K.mini ? "" : K.speckle(c - w, c + w, by - h * 1.1, by, 5.4, fk, .8, .7)) + K.L(t, K.INK, K.FW * .6, .9); };
    return { back, front, top };
  }
  bed.MOSS = { col: "#7d9a4c", light: "#98b464", fleck: "#b2c97a" };
  window.PLANTS = { list, add, get, draw, view, svg, bed };
})();
