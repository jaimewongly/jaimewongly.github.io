/* The plant book: ONE shared plant collection for the museum Conservatory (Jaime, 2026-12-30: "one shared collection,
 * then you don't need to play a game you don't love"). Every plant game finds plants for the same 100.
 *
 *   PLANT_REWARD.init("sliding-vines")   which game this is; merges any old per-game save in at once, and starts loading
 *                                        the plant drawings quietly a moment after the page is up
 *   PLANT_REWARD.give(demo)              -> { id, name, fact, svg(h), fresh, count, of, line, game } or null. A plant the
 *                                        player hasn't got yet (never a repeat until all 100 are grown), mostly this game's
 *                                        own kind (KIND below) but sometimes any other, so no game is ever required. Saved at
 *                                        once. Once all 100 are grown: one of them again, fresh: false, nothing saved.
 *                                        demo: pick one without saving (test pages). name/fact/svg read the drawings when
 *                                        asked, so a win before they have loaded still finds its plant.
 *   PLANT_REWARD.found()                 -> [plant ids grown], oldest first
 *   PLANT_REWARD.collection()            -> { found, at, from }: the shared save merged with the old per-game saves, READ
 *                                        ONLY (the museum uses this; it never writes)
 *   PLANT_REWARD.kindOf(id) -> game id, .GAMES { id: name }, .gamesText() "Hanagrams, Vine Weaver, ... or Word Square Garden"
 *
 * Saves in "plants.found": { v: 1, found: [plant ids], at: { id: "YYYY-MM-DD" }, from: { id: game id } }. The old per-game
 * keys (hanagrams.found, vine-weaver.found, garden-strands.found, sliding-vines.found, word-square.found) are only ever
 * READ and merged in, never changed or deleted, so nothing found before is lost. The plant list is window.PLANTS.list
 * (house/js/plants.js plus every group file in FILES below); the ids in KIND are the same 100, so a win can be saved
 * before the drawings arrive. */
(function () {
  "use strict";
  const KEY = "plants.found";
  // the plant games, in the order the museum names them
  const GAMES = { hanagrams: "Hanagrams", "vine-weaver": "Vine Weaver", "garden-strands": "Garden Strands", "sliding-vines": "Sliding Vines", "word-square": "Word Square Garden" };
  const LEGACY = { "hanagrams.found": "hanagrams", "vine-weaver.found": "vine-weaver", "garden-strands.found": "garden-strands", "sliding-vines.found": "sliding-vines", "word-square.found": "word-square" };
  // each game's own kind (about 70% of its finds); together they are all 100, each in exactly one game
  const KIND = {
    // flowers and blossoms: orchids, water lilies, tropical blooms, giant flowers
    hanagrams: "orchid strelitzia waterlily lotus bluelily anthurium heliconia torchginger hibiscus plumeria gardenia jasmine camellia ladyslipper dancinglady darwinorchid ghostorchid batflower corpseflower rafflesia africanviolet christmascactus bromeliad",
    // vines, climbers and hanging plants
    "vine-weaver": "pothos philodendron monstera staghorn tillandsia spanishmoss pearls stringofhearts hoya passionflower jadevine bleedingheart vanilla dragonfruit stranglerfig",
    // the forest floor and understory: ferns, mosses, big leaves, the carnivorous plants, the pond's papyrus
    "garden-strands": "bostonfern maidenhair treefern moss peacelily calathea begonia alocasia caladium mimosa pitcher flytrap sundew butterwort cobralily rajah oxalis birdsnestfern zzplant papyrus pineapple",
    // the canopy: trees, palms, fruit and spice trees, bamboo
    "sliding-vines": "cacao coffee banana papaya mango lemon travellerspalm fanpalm coconut rubbertree fiddleleaf bamboo cinnamon sagopalm wollemi kapok norfolkpine ginkgo moneytree bonsai",
    // the Dry House: cacti, succulents, desert trees
    "word-square": "saguaro dragontree baobab olive goldenbarrel pricklypear bunnyear mooncactus aloevera agave echeveria lithops haworthia ponytailpalm snakeplant welwitschia desertrose resurrection stapelia jadeplant kalanchoe",
  };
  const OWN = 0.7;
  const KIND_OF = {};
  Object.keys(KIND).forEach((g) => { KIND[g] = KIND[g].split(" "); KIND[g].forEach((id) => { KIND_OF[id] = g; }); });
  const ALL_IDS = Object.keys(KIND_OF);

  // the drawing kit and the plant group files, in load order (add a group file here when it lands on main)
  // the same files and ?v= tags Vine Weaver and Hanagrams load, so the browser shares one copy
  const FILES = [["sea-kit.js", "20261230"], ["plant-kit.js", "20261230cons2"], ["plant-study.js", "20261230redraw7"], ["plants.js", "20261230redraw3"],
    ["plants-1.js", "20261230redraw7"], ["plants-2.js", "20261230redraw7"], ["plants-3.js", "20261230redraw7"], ["plants-4.js", "20261230redraw7"]];
  const FILES = [["sea-kit.js", "20261230"], ["plant-kit.js", "20261230cons2"], ["plant-study.js", "20261230redraw5"], ["plants.js", "20261230redraw3"],
    ["plants-1.js", "20261230redraw5"], ["plants-2.js", "20261230redraw5"], ["plants-3.js", "20261230redraw5"], ["plants-4.js", "20261230redraw5"]];
  const FILES = [["sea-kit.js", "20261230"], ["plant-kit.js", "20261230cons2"], ["plant-study.js", "20261230redraw6"], ["plants.js", "20261230redraw3"],
    ["plants-1.js", "20261230redraw6"], ["plants-2.js", "20261230redraw6"], ["plants-3.js", "20261230redraw6"], ["plants-4.js", "20261230redraw6"]];
  const GLOBAL = { "sea-kit.js": "SEA_KIT", "plant-kit.js": "PLANT_KIT", "plant-study.js": "PLANT_STUDY", "plants.js": "PLANTS" };
  let game = null, loading = null;
  const base = (() => { const s = document.currentScript && document.currentScript.src; return s ? s.replace(/plant-reward\.js.*$/, "") : "../house/js/"; })();
  const has = (f) => GLOBAL[f] ? !!window[GLOBAL[f]] : !!document.querySelector(`script[src*="/${f}"]`);
  function load() {
    if (loading) return loading;
    loading = FILES.reduce((pr, [f, v]) => pr.then(() => new Promise((ok) => {
      if (has(f)) return ok();
      const s = document.createElement("script");
      s.src = base + f + "?v=" + v; s.async = false;
      s.onload = ok; s.onerror = ok;   // a missing group file just means fewer plants
      document.head.appendChild(s);
    })), Promise.resolve());
    return loading;
  }

  const ls = (() => { try { return window.localStorage; } catch (e) { return null; } })();
  const json = (k) => { try { return JSON.parse(ls.getItem(k)); } catch (e) { return null; } };
  const isDay = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
  // any of the old shapes -> [[id, at]]: a plain array (Hanagrams, Vine Weaver), { found: [ids], at } (Sliding Vines,
  // Word Square), { found: { id: { at } } } (Garden Strands)
  function legacyIds(v) {
    if (Array.isArray(v)) return v.filter((x) => typeof x === "string").map((x) => [x, ""]);
    if (v && Array.isArray(v.found)) { const at = v.at && typeof v.at === "object" ? v.at : {}; return v.found.filter((x) => typeof x === "string").map((x) => [x, at[x]]); }
    if (v && v.found && typeof v.found === "object") return Object.keys(v.found).map((x) => [x, v.found[x] && v.found[x].at]);
    return [];
  }
  function readShared() {
    const d = json(KEY), out = { v: 1, found: [], at: {}, from: {} };
    if (d && Array.isArray(d.found)) {
      d.found.forEach((x) => { if (typeof x === "string" && !out.found.includes(x)) out.found.push(x); });
      if (d.at && typeof d.at === "object") out.found.forEach((x) => { if (isDay(d.at[x])) out.at[x] = d.at[x]; });
      if (d.from && typeof d.from === "object") out.found.forEach((x) => { if (GAMES[d.from[x]]) out.from[x] = d.from[x]; });
    }
    return out;
  }
  // the old per-game lists merged in (only ids the shared save doesn't have yet); true if anything was added
  function mergeLegacy(d) {
    let added = false;
    Object.keys(LEGACY).forEach((k) => {
      if (!ls) return;
      let raw = null; try { raw = ls.getItem(k); } catch (e) { raw = null; }
      if (raw == null) return;
      let v = null; try { v = JSON.parse(raw); } catch (e) { return; }
      legacyIds(v).forEach(([id, at]) => {
        if (d.found.includes(id)) return;
        d.found.push(id); d.from[id] = LEGACY[k]; if (isDay(at)) d.at[id] = at;
        added = true;
      });
    });
    return added;
  }
  function collection() { const d = readShared(); mergeLegacy(d); return d; }
  function write(d) { try { ls.setItem(KEY, JSON.stringify(d)); } catch (e) { /* full or blocked */ } }
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

  // every plant id there is: the 100 in KIND, plus any newer one in the loaded drawings; once the drawings are in, only
  // the ones they actually draw
  function allIds() {
    const P = window.PLANTS && window.PLANTS.list && window.PLANTS.list.length > ALL_IDS.length / 2 ? window.PLANTS : null;
    if (!P) return ALL_IDS.slice();
    return P.list.map((p) => p.id);
  }
  const plant = (id) => (window.PLANTS && window.PLANTS.get(id)) || null;
  function svgOf(id) {
    return (h) => {
      try {
        const p = plant(id); if (!p || !window.PLANT_KIT) return "";
        let s = window.PLANTS.draw(id);
        const box = p.box || [200, 200], k = h / box[1];
        // some group files return the whole <svg>, some only what goes inside it
        if (!/^\s*<svg/.test(s)) s = `<svg viewBox="0 0 ${box[0]} ${box[1]}" width="${box[0]}" height="${box[1]}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
        return s.replace(/ width="[\d.]+" height="[\d.]+"/, ` width="${Math.round(box[0] * k)}" height="${Math.round(box[1] * k)}"`);
      } catch (e) { return ""; }
    };
  }
  const gamesText = () => { const n = Object.values(GAMES); return n.slice(0, -1).join(", ") + " or " + n[n.length - 1]; };

  window.PLANT_REWARD = {
    KEY, GAMES, KIND, LEGACY, gamesText, collection,
    kindOf: (id) => KIND_OF[id] || "",
    init(g, delay = 1500) {
      game = g;
      const d = readShared(); if (mergeLegacy(d)) write(d);   // the old per-game list, once, into the shared book
      setTimeout(load, delay);
    },
    ready: () => load(),
    found: () => { const ids = new Set(allIds()); return collection().found.filter((x) => ids.has(x)); },
    give(demo) {
      if (!game) return null;
      load();
      const d = readShared(); mergeLegacy(d);
      const ids = allIds(), have = new Set(d.found), fresh = ids.filter((id) => !have.has(id));
      let id;
      if (fresh.length) {
        const own = fresh.filter((x) => KIND_OF[x] === game), other = fresh.filter((x) => KIND_OF[x] !== game);
        const pool = own.length && (!other.length || Math.random() < OWN) ? own : other;
        id = pool[Math.floor(Math.random() * pool.length)];
        if (!demo) { d.found.push(id); d.at[id] = today(); d.from[id] = game; write(d); }
      } else id = ids[Math.floor(Math.random() * ids.length)];   // all grown: an old favourite, not saved again
      const set = new Set(ids), count = d.found.filter((x) => set.has(x)).length + (demo && fresh.length ? 1 : 0), of = ids.length;
      return {
        id, fresh: fresh.length > 0, count, of, game,
        get name() { const p = plant(id); return p ? p.name : ""; },
        get fact() { const p = plant(id); return (p && p.fact) || ""; },
        svg: svgOf(id),
        // the win card's line under the plant's name
        line: fresh.length ? `Now growing in the Conservatory · ${count} of ${of}` : `All ${of} are growing in the Conservatory. This one is a favourite.`,
      };
    },
  };
})();
