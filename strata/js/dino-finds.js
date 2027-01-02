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
    { id: "stego", name: "Stegosaurus", line: "Big plates down its back and a spiky tail, with a teeny head.", sites: { hoodoo: 3, river: 1, canyon: 1 } },
    { id: "trike", name: "Triceratops", line: "Three horns and a great frill, munching ferns all day.", sites: { hoodoo: 1, river: 1, canyon: 3 } },
    { id: "para", name: "Parasaurolophus", line: "A duck-billed plant-eater with a long hollow crest it could hoot through.", sites: { hoodoo: 1, river: 3, canyon: 1 } },
    { id: "brachio", name: "Brachiosaurus", line: "The tallest of them all: a neck like a crane, and front legs longer than its back ones.", grand: true, sites: { hoodoo: 1, river: 1, canyon: 3 } },
    { id: "ankylo", name: "Ankylosaurus", line: "Covered in armour, with a club on the end of its tail.", sites: { hoodoo: 1, river: 1, canyon: 3 } },
  ];

  // w x h: how many squares of the wall it covers. sites: how often it turns up at each site (0 = never).
  const P = (set, part, name, w, h) => ({ id: set + "-" + part, set, name, group: "dino", w, h });
  const FINDS = [
    P("trex", "skull", "T. rex skull", 3, 2), P("trex", "torso", "T. rex ribs", 3, 3), P("trex", "tail", "T. rex tail", 4, 2), P("trex", "legs", "T. rex legs", 2, 3),
    P("stego", "skull", "Stegosaurus skull", 2, 2), P("stego", "body", "Stegosaurus back plates", 3, 3), P("stego", "tail", "Stegosaurus spiked tail", 4, 2),
    P("trike", "skull", "Triceratops skull", 3, 3), P("trike", "body", "Triceratops ribs and front legs", 3, 3), P("trike", "tail", "Triceratops hips and tail", 4, 3),
    P("para", "skull", "Parasaurolophus crested skull", 3, 2), P("para", "body", "Parasaurolophus body", 3, 3), P("para", "tail", "Parasaurolophus tail", 4, 2),
    P("brachio", "skull", "Brachiosaurus skull", 2, 2), P("brachio", "neck", "Brachiosaurus long neck", 2, 4), P("brachio", "body", "Brachiosaurus body", 4, 3),
    P("brachio", "tail", "Brachiosaurus tail", 4, 2), P("brachio", "legs", "Brachiosaurus legs", 3, 3),
    P("ankylo", "skull", "Ankylosaurus skull", 2, 2), P("ankylo", "body", "Ankylosaurus armour", 3, 3), P("ankylo", "tail", "Ankylosaurus club tail", 4, 2),

    { id: "ammonite", name: "Ammonite", group: "fossil", w: 2, h: 2, sites: { hoodoo: 2, river: 3, canyon: 1 }, line: "A curled-up sea shell from when the prairie was an ocean." },
    { id: "trilobite", name: "Trilobite", group: "fossil", w: 2, h: 2, sites: { hoodoo: 1, river: 2, canyon: 2 }, line: "One of the oldest fossils of all, from the bottom of an ancient sea." },
    { id: "fish", name: "Fossil fish", group: "fossil", w: 3, h: 1, sites: { hoodoo: 0.6, river: 3, canyon: 0.6 }, line: "A little fish pressed flat in the mud of an old river, every bone still in place." },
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
    { id: "teacup", name: "Teacup", group: "lost", from: "Spot of Tea", w: 2, h: 2, sites: { hoodoo: 0.6, river: 1.2, canyon: 0.6 }, line: "Empty, but not a chip on it. Rosie will be pleased." },
    { id: "pin", name: "Bowling pin", group: "lost", from: "Roly Poly Lanes", w: 1, h: 2, sites: { hoodoo: 1, river: 0.6, canyon: 0.8 }, line: "Strike! This one flew right out of the lanes." },
    { id: "pinball", name: "Steel ball", group: "lost", from: "Little Pinball", w: 1, h: 1, sites: { hoodoo: 0.8, river: 1, canyon: 0.8 }, line: "It shot clean out of the pinball table and kept on rolling." },
    { id: "pawn", name: "Chess pawn", group: "lost", from: "Chess Pals", w: 1, h: 2, sites: { hoodoo: 0.8, river: 0.8, canyon: 1 }, line: "Lion has been looking everywhere for this one." },
  ];
  // the geode is one find in the wall, but opens to one of four colours, and each colour is its own collection spot
  const GEODES = [
    { id: "geode-amethyst", name: "Amethyst geode", colour: "amethyst", line: "Cracked open: deep purple crystals inside." },
    { id: "geode-quartz", name: "Quartz geode", colour: "quartz", line: "Cracked open: clear, glassy crystals inside." },
    { id: "geode-citrine", name: "Citrine geode", colour: "citrine", line: "Cracked open: warm golden crystals inside." },
    { id: "geode-agate", name: "Banded agate", colour: "agate", line: "Cracked open: rings of rust, cream and blue-grey, like tree rings in stone." },
  ];
  // how deep each kind of find is buried: lost things and Western finds were dropped not so long ago and sit just under
  // the surface (one layer of rock over them); fossils and gems are deep; dinosaur bones are the deepest of all
  const DEPTH = { lost: 1, west: 1, fossil: 2, dino: 3 };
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

  return { KEY, DEPTH, SITES, SETS, FINDS, GEODES, GROUPS, SPOTS, SPOT, FIND, piecesOf, setOf, cleanFound, collection };
})();
