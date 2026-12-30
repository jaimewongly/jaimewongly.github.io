/* The plant collection for the museum Conservatory (Jaime, 2026-12-30).
 * Drawings use the plant kit (house/js/plant-kit.js); rules in docs/playbooks/plants.md.
 * Each group file (house/js/plants-1.js .. plants-4.js) calls
 *   PLANTS.add(id, { name, fact, zone, size: "s" | "m" | "l", rare: true? }, (K) => svgString)   // K = PLANT_KIT.hand({ mini, k }), as in plant-study.js
 * zone: "pond" | "floor" | "under" | "canopy" | "dry". The Conservatory room reads PLANTS.list. */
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
  window.PLANTS = { list, add, get, draw };
})();
