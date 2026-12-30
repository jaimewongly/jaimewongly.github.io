/* A plant for the Conservatory when a puzzle is solved (the word-grid games, 2026-12-30).
 *
 *   PLANT_REWARD.init("sliding-vines")   start loading the plant drawings quietly, a moment after the page is up
 *   PLANT_REWARD.give()                  -> { id, name, fact, svg(h), fresh } or null: a plant the player hasn't got yet
 *                                           (once they have every one, a random one again, fresh: false). Saved at once.
 *   PLANT_REWARD.found()                 -> [ids]
 *
 * Saves in "<game>.found": { v: 1, found: [plant ids], at: { id: "YYYY-MM-DD" } }, the same shape as
 * trench-lights.found, so the museum can read it the same way. The plant list is window.PLANTS.list
 * (house/js/plants.js plus every plants-N.js group file listed in FILES below). */
(function () {
  "use strict";
  // the drawing kit and the plant group files, in load order (add a group file here when it lands on main)
  // the same files and ?v= tags Vine Weaver and Hanagrams load, so the browser shares one copy
  const FILES = [["sea-kit.js", "20261230"], ["plant-kit.js", "20261230"], ["plants.js", "20261230cons"], ["plants-1.js", "20261230cons"],
    ["plants-2.js", "20261230cons"], ["plants-3.js", "20261230cons"], ["plants-4.js", "20261230cons"]];
  let key = null, loading = null;
  const base = (() => { const s = document.currentScript && document.currentScript.src; return s ? s.replace(/plant-reward\.js.*$/, "") : "../house/js/"; })();
  function load() {
    if (loading) return loading;
    loading = FILES.reduce((pr, [f, v]) => pr.then(() => new Promise((ok) => {
      if (f === "plants.js" && window.PLANTS) return ok();
      if (f === "sea-kit.js" && window.SEA_KIT) return ok();
      if (f === "plant-kit.js" && window.PLANT_KIT) return ok();
      const s = document.createElement("script");
      s.src = base + f + "?v=" + v; s.async = false;
      s.onload = ok; s.onerror = ok;   // a missing group file just means fewer plants
      document.head.appendChild(s);
    })), Promise.resolve());
    return loading;
  }
  function read() {
    try { const d = JSON.parse(localStorage.getItem(key)); if (d && Array.isArray(d.found)) return { v: 1, found: d.found.filter((x) => typeof x === "string"), at: d.at && typeof d.at === "object" ? d.at : {} }; } catch (e) { /* damaged: start again */ }
    return { v: 1, found: [], at: {} };
  }
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  function svgOf(p) {
    return (h) => {
      try {
        let s = window.PLANTS.draw(p.id);
        const box = p.box || [200, 200], k = h / box[1];
        // some group files return the whole <svg>, some only what goes inside it
        if (!/^\s*<svg/.test(s)) s = `<svg viewBox="0 0 ${box[0]} ${box[1]}" width="${box[0]}" height="${box[1]}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
        return s.replace(/ width="[\d.]+" height="[\d.]+"/, ` width="${Math.round(box[0] * k)}" height="${Math.round(box[1] * k)}"`);
      } catch (e) { return ""; }
    };
  }
  window.PLANT_REWARD = {
    init(game, delay = 1500) { key = game + ".found"; setTimeout(load, delay); },
    ready: () => load(),
    found: () => (key ? read().found : []),
    // demo: pick one without saving (test pages)
    give(demo) {
      const P = window.PLANTS;
      if (!key || !P || !P.list.length || !window.PLANT_KIT) return null;
      const d = read(), have = new Set(d.found);
      const fresh = P.list.filter((p) => !have.has(p.id));
      const list = fresh.length ? fresh : P.list;
      const p = list[Math.floor(Math.random() * list.length)];
      if (!demo && fresh.length) {
        d.found.push(p.id); d.at[p.id] = today();
        try { localStorage.setItem(key, JSON.stringify(d)); } catch (e) { /* full or blocked */ }
      }
      return { id: p.id, name: p.name, fact: p.fact || "", svg: svgOf(p), fresh: fresh.length > 0, count: d.found.length, of: P.list.length };
    },
  };
})();
