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
  window.PLANTS = { list, add, get, draw, view, svg };
})();
