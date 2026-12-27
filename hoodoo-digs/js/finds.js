/* Hoodoo Digs: everything there is to find, the three dig sites, and the collection reader.
 * Pure data and one reader: no page logic, no drawing (the drawings are in art.js), so other places can load it.
 *
 * THE DATA HOOK (for a future museum dinosaur hall, or anything else that wants to show the collection):
 *   <script src="../fossil-dig/js/finds.js"></script>
 *   const c = FOSSIL_FINDS.collection();          // reads this device's saved progress; never writes
 *   c.sets   -> [{ id, name, line, complete, pieces: [{ id, name, found, at }] }]   every dinosaur, piece by piece
 *   c.items  -> [{ id, name, group, line, found, at }]                               fossils, gems, Western and lost finds
 *   c.found  -> { id: { at: "YYYY-MM-DD", site } }                                   the raw record
 *   c.count  -> { found, total }
 * Each piece displays on its own, found or not, so a hall can show a set before it is complete.
 * To draw one, also load art.js: FOSSIL_ART.find(id) is an <svg> string; FOSSIL_ART.skeleton(setId, foundIds) draws a
 * whole skeleton with the missing pieces as soft outlines.
 * The save key is FOSSIL_FINDS.KEY ("hoodoodigs.v1"); a damaged save reads as an empty collection. */
window.FOSSIL_FINDS = (() => {
  "use strict";
  const KEY = "hoodoodigs.v1";

  // the three dig sites in the badlands: their own rock colours (in art.js) and what turns up there most
  const SITES = [
    { id: "hoodoo", name: "Hoodoo Hills", line: "Tall striped rock towers and big dinosaur bones." },
    { id: "river", name: "Riverbank", line: "Soft grey clay by the water. Shells, gems and lost things." },
    { id: "canyon", name: "Coulee Canyon", line: "Red rock walls. Horned dinosaurs, geodes and old Western finds." },
  ];

  // the dinosaurs: each comes in pieces, and every piece is its own find
  const SETS = [
    { id: "trex", name: "T. rex", line: "The biggest meat-eater of the badlands, with a huge head and tiny arms.", sites: { hoodoo: 3, river: 1, canyon: 1 } },
    { id: "albert", name: "Albertosaurus", line: "A speedy cousin of the T. rex, first found right here in Alberta.", sites: { hoodoo: 3, river: 1, canyon: 1 } },
    { id: "trike", name: "Triceratops", line: "Three horns and a great frill, munching ferns all day.", sites: { hoodoo: 1, river: 1, canyon: 3 } },
    { id: "edmonto", name: "Edmontosaurus", line: "A duck-billed plant-eater that lived in big friendly herds.", sites: { hoodoo: 1, river: 3, canyon: 1 } },
    { id: "ankylo", name: "Ankylosaurus", line: "Covered in armour, with a club on the end of its tail.", sites: { hoodoo: 1, river: 1, canyon: 3 } },
  ];

  // w x h: how many squares of the wall it covers. sites: how often it turns up at each site (0 = never).
  const P = (set, part, name, w, h) => ({ id: set + "-" + part, set, name, group: "dino", w, h });
  const FINDS = [
    P("trex", "skull", "T. rex skull", 3, 2), P("trex", "torso", "T. rex ribs", 3, 3), P("trex", "tail", "T. rex tail", 4, 2), P("trex", "legs", "T. rex legs", 2, 3),
    P("albert", "skull", "Albertosaurus skull", 3, 2), P("albert", "body", "Albertosaurus body", 3, 3), P("albert", "tail", "Albertosaurus tail", 4, 2),
    P("trike", "skull", "Triceratops skull", 3, 3), P("trike", "body", "Triceratops ribs and front legs", 3, 3), P("trike", "tail", "Triceratops hips and tail", 4, 3),
    P("edmonto", "skull", "Edmontosaurus skull", 3, 2), P("edmonto", "body", "Edmontosaurus body", 3, 3), P("edmonto", "tail", "Edmontosaurus tail", 4, 2),
    P("ankylo", "skull", "Ankylosaurus skull", 2, 2), P("ankylo", "body", "Ankylosaurus armour", 3, 3), P("ankylo", "tail", "Ankylosaurus club tail", 4, 2),

    { id: "ammonite", name: "Ammonite", group: "fossil", w: 2, h: 2, sites: { hoodoo: 2, river: 3, canyon: 1 }, line: "A curled-up sea shell from when the prairie was an ocean." },
    { id: "trilobite", name: "Trilobite", group: "fossil", w: 2, h: 2, sites: { hoodoo: 1, river: 2, canyon: 2 }, line: "One of the oldest fossils of all, from the bottom of an ancient sea." },
    { id: "wood", name: "Petrified wood", group: "fossil", w: 3, h: 1, sites: { hoodoo: 3, river: 1, canyon: 2 }, line: "A branch from an old forest, slowly turned to stone." },
    { id: "ammolite", name: "Ammolite", group: "fossil", w: 2, h: 1, rare: true, sites: { hoodoo: 0.3, river: 1, canyon: 0.2 }, line: "A rare rainbow gem made from ammonite shell. Only found in a few places." },
    { id: "amber", name: "Amber beetle", group: "fossil", w: 1, h: 1, rare: true, sites: { hoodoo: 0.6, river: 0.3, canyon: 0.6 }, line: "A tiny beetle snug inside golden amber for millions of years." },
    { id: "geode", name: "Geode", group: "fossil", w: 2, h: 2, sites: { hoodoo: 1, river: 1, canyon: 3 }, line: "A plain round rock with a surprise inside." },
    { id: "gold", name: "Gold nugget", group: "fossil", w: 1, h: 1, sites: { hoodoo: 1, river: 2.5, canyon: 1 }, line: "A shiny lump of real gold from the riverbed." },

    { id: "spur", name: "Old spur", group: "west", w: 2, h: 2, sites: { hoodoo: 1, river: 0.5, canyon: 2 }, line: "Jingle, jangle. Lost off a cowboy boot long ago." },
    { id: "horseshoe", name: "Horseshoe", group: "west", w: 2, h: 2, sites: { hoodoo: 1.5, river: 1, canyon: 1.5 }, line: "A lucky horseshoe from the old trail." },
    { id: "boot", name: "Little cowboy boot", group: "west", w: 2, h: 2, sites: { hoodoo: 0.8, river: 0.5, canyon: 1.5 }, line: "Tooled leather and a stacked heel. Somebody's favourite pair." },

    { id: "golfball", name: "Golf ball", group: "lost", from: "Teeny Golf", w: 1, h: 1, sites: { hoodoo: 1, river: 1, canyon: 0.6 }, line: "A ball that went a very long way off the course." },
    { id: "hubcap", name: "Hubcap", group: "lost", from: "Toot Toot Rally", w: 2, h: 2, sites: { hoodoo: 0.6, river: 1, canyon: 1 }, line: "It came off in a race and rolled all the way out here." },
    { id: "teacup", name: "Teacup", group: "lost", from: "Spot of Tea", w: 2, h: 2, sites: { hoodoo: 0.6, river: 1.2, canyon: 0.6 }, line: "Not a chip on it. Rosie will be pleased." },
    { id: "pin", name: "Bowling pin", group: "lost", from: "Roly Poly Lanes", w: 1, h: 2, sites: { hoodoo: 1, river: 0.6, canyon: 0.8 }, line: "Strike! This one flew right out of the lanes." },
    { id: "yarn", name: "Ball of yarn", group: "lost", from: "Yarn Paws", w: 1, h: 1, sites: { hoodoo: 0.6, river: 1, canyon: 0.8 }, line: "A kitten must have batted it a very long way." },
    { id: "pawn", name: "Chess pawn", group: "lost", from: "Chess Pals", w: 1, h: 2, sites: { hoodoo: 0.8, river: 0.8, canyon: 1 }, line: "Lion has been looking everywhere for this one." },
  ];
  // the geode is one find in the wall, but opens to one of four colours, and each colour is its own collection spot
  const GEODES = [
    { id: "geode-sky", name: "Sky geode", colour: "sky", line: "Cracked open: pale blue crystals inside." },
    { id: "geode-rose", name: "Rose geode", colour: "rose", line: "Cracked open: soft pink crystals inside." },
    { id: "geode-gold", name: "Sunny geode", colour: "gold", line: "Cracked open: golden yellow crystals inside." },
    { id: "geode-mint", name: "Mint geode", colour: "mint", line: "Cracked open: fresh green crystals inside." },
  ];
  const GROUPS = [
    { id: "dino", name: "Dinosaurs" },
    { id: "fossil", name: "Fossils and gems" },
    { id: "west", name: "Western finds" },
    { id: "lost", name: "Lost and found" },
  ];
  // every spot in the collection, in order (the geode becomes its four colours)
  const SPOTS = [];
  FINDS.forEach((f) => { if (f.id === "geode") GEODES.forEach((g) => SPOTS.push(Object.assign({ group: "fossil", w: 2, h: 2, of: "geode" }, g))); else SPOTS.push(f); });
  const SPOT = Object.fromEntries(SPOTS.map((s) => [s.id, s]));
  const FIND = Object.fromEntries(FINDS.map((f) => [f.id, f]));
  const piecesOf = (setId) => FINDS.filter((f) => f.set === setId);
  const setOf = (id) => SETS.find((s) => s.id === id);

  // ---------- the reader (read only; a damaged save is an empty collection) ----------
  const isObj = (o) => o && typeof o === "object" && !Array.isArray(o);
  const DATE = /^\d{4}-\d{2}-\d{2}$/;
  function cleanFound(raw) {
    const out = {};
    if (!isObj(raw)) return out;
    for (const [id, v] of Object.entries(raw)) {
      if (!SPOT[id]) continue;
      out[id] = { at: isObj(v) && typeof v.at === "string" && DATE.test(v.at) ? v.at : "", site: isObj(v) && SITES.some((s) => s.id === v.site) ? v.site : "" };
    }
    return out;
  }
  function readFound(storage) {
    try { const s = JSON.parse((storage || window.localStorage).getItem(KEY) || "null"); return cleanFound(isObj(s) ? s.found : null); } catch (e) { return {}; }
  }
  function collection(storage) {
    const found = readFound(storage);
    const sets = SETS.map((s) => {
      const pieces = piecesOf(s.id).map((p) => ({ id: p.id, name: p.name, found: !!found[p.id], at: found[p.id] ? found[p.id].at : "" }));
      return { id: s.id, name: s.name, line: s.line, complete: pieces.every((p) => p.found), pieces };
    });
    const items = SPOTS.filter((s) => s.group !== "dino").map((s) => ({ id: s.id, name: s.name, group: s.group, line: s.line, from: s.from || "", found: !!found[s.id], at: found[s.id] ? found[s.id].at : "" }));
    return { found, sets, items, count: { found: Object.keys(found).length, total: SPOTS.length } };
  }

  return { KEY, SITES, SETS, FINDS, GEODES, GROUPS, SPOTS, SPOT, FIND, piecesOf, setOf, cleanFound, collection };
})();
