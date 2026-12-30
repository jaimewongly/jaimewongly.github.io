/* Cozy Arcade Museum: what is on show, and what the player has found.
 *
 * The museum only READS other games' saves; it never writes them.
 *   fins-frosting-v1   Two by Two: settings.found = { fish: n, cupcake: n }, the highest tier reached in each theme
 *                      (every tier below it counts as found). Tier 1 is the "2" tile, tier 11 the "2048" tile.
 *   beetlematch.v1     Beetle Match: found = [beetle ids]
 *   trench-lights.found  Trench Lights: { v: 1, found: [creature ids], at: { id: "YYYY-MM-DD" } }. The creatures (names,
 *                      facts, tiers, depth zones and drawings) are the game's own: ../trench-lights/js/creatures.js
 *                      (window.MUSEUM_DEEP, loaded by museum.html). Only the ones already drawn are shown or counted.
 *                      Test switch: museum.html?deep=all shows every one as found (for pictures; nothing is saved).
 *   strata.found       Strata, read through its own reader STRATA_FINDS.collection() (../strata/js/creatures.js): the
 *                      Dinosaur Hall's Strata wing shows its creatures piece by piece (MUSEUM_DATA.strata())
 *   hoodoodigs.v1      Hoodoo Digs, read through its own reader FOSSIL_FINDS.collection() (../hoodoo-digs/js/finds.js,
 *                      loaded by museum.html): the Dinosaur Hall shows the dinosaurs piece by piece, plus the fossils
 *                      and gems. The game's Western and lost-and-found finds stay in the game (Jaime, 2026-12-27).
 *   plants.found       The plant book (2026-12-30): { v: 1, found: [plant ids], at: { id: day }, from: { id: game id } },
 *                      ONE shared collection the five plant games fill (Hanagrams, Vine Weaver, Garden Strands, Sliding
 *                      Vines, Word Square Garden), read through ../house/js/plant-reward.js PLANT_REWARD.collection(), which
 *                      also merges in the games' old per-game lists (read only). The plants are the house's own drawings,
 *                      baked (js/museum-plants.js, window.MUSEUM_PLANTS). A plant not grown yet is a seed (its silhouette).
 *                      Test switches: museum.html?plants=none shows them all as seeds; ?plants=all shows every one grown.
 *
 * THE SECRET-TIER RULE lives here and nowhere else (Jaime, 2026-12-24): the tiers past the 2048 tile are secret.
 * A secret one is not shown at all (no silhouette, no "?", not in the count) until the player has it. Once found
 * it shows like any other and the count grows ("12 of 12"). shown(kind) applies the rule; every view uses it.
 *
 * Exposes window.MUSEUM_DATA. */
(function () {
  "use strict";
  const WIN = 11;   // Two by Two's win, the 2048 tile (WIN_LEVEL in double-bubble/js/game.js)

  // Sea friends, tier order (names as in double-bubble/js/themes.js). The museum draws its own specimens of them.
  const FISH = [
    { id: "starfish", name: "Starfish", fact: "Has five arms and no hurry at all. If one arm gets lost, it simply grows a new one." },
    { id: "clownfish", name: "Clownfish", fact: "Lives snug inside a sea anemone and does a little wiggle dance to say hello." },
    { id: "goldfish", name: "Goldfish", fact: "Remembers faces, so it knows who brings the snacks." },
    { id: "pufferfish", name: "Pufferfish", fact: "Gulps water to puff up as round as a ball when it wants a bit of space." },
    { id: "betta", name: "Betta", fact: "Wears fins like a silk gown and blows a raft of bubbles for a nest." },
    { id: "turtle", name: "Sea Turtle", fact: "Swims across whole oceans, then finds its way back to the very beach where it hatched." },
    { id: "jellyfish", name: "Jellyfish", fact: "No bones, no brain, no worries. It has drifted the seas since before the dinosaurs." },
    { id: "whale", name: "Whale", fact: "Sings long, slow songs that other whales can hear from far, far away." },
    { id: "koi", name: "Koi", fact: "Every koi wears its own pattern, like a painting that swims. Some live longer than people." },
    { id: "goldenkoi", name: "Golden Koi", fact: "Said to bring good luck. Legend says a koi that climbs a waterfall becomes a dragon." },
    { id: "rainbowfish", name: "Rainbowfish", fact: "Its scales catch the morning light and flash every colour at once." },
    { id: "whaleshark", name: "Whale Shark", fact: "The biggest fish in the sea, and the gentlest. Its spots are its own, like a fingerprint." },
    { id: "royalfish", name: "Royal Fish", fact: "Ruler of the reef. The crown never slips, not even in a strong current." },
  ];
  // Cupcakes, tier order. Drawn by Two by Two's own art (FF_STICKERS.cupcake).
  const CAKES = [
    { id: "muffin", name: "Plain Muffin", fact: "Where every baker begins. Warm, golden and best with butter." },
    { id: "vanilla", name: "Vanilla Swirl", fact: "A classic. The swirl goes round three times, never two." },
    { id: "strawberry", name: "Strawberry Swirl", fact: "Pink right through, made with the ripest berries from the patch." },
    { id: "sprinkle", name: "Sprinkle Swirl", fact: "Exactly one hundred sprinkles. Somebody counted." },
    { id: "cherry", name: "Cherry Top", fact: "The cherry is saved for the very last bite. That is the rule." },
    { id: "chocolate", name: "Chocolate Swirl", fact: "Rich and fudgy. Leaves a moustache on everyone who tries it." },
    { id: "mint", name: "Mint Chocolate Chip", fact: "Cool mint, little chocolate chips, and a real leaf on top." },
    { id: "lemon", name: "Lemon Star", fact: "A little sour, a little sweet, and the star is made of sugar." },
    { id: "blueberry", name: "Blueberry Dream", fact: "Baked with berries picked in the morning. Turns your tongue blue." },
    { id: "rainbow", name: "Rainbow Swirl", fact: "Seven colours of frosting in a single swirl. Every bite is a different one." },
    { id: "birthday", name: "Birthday Cupcake", fact: "Comes with a candle and a wish. Don't tell anyone what you wished for." },
    { id: "royal", name: "Royal Cupcake", fact: "Fit for a queen, with a crown of sugar pearls. Curtsy before eating." },
    { id: "galaxy", name: "Galaxy Cupcake", fact: "Frosted with the night sky. The sprinkles are tiny stars." },
    { id: "unicorn", name: "Unicorn Cupcake", fact: "Only seen by the luckiest bakers. The horn is spun from sugar." },
  ];

  function read(key) { try { const v = JSON.parse(window.localStorage.getItem(key)); return v && typeof v === "object" ? v : null; } catch (e) { return null; } }
  const tier = (n) => (typeof n === "number" && isFinite(n) && n > 0 ? Math.floor(n) : 0);
  // highest tier reached in each Two by Two theme (0 = never played that theme)
  function tiers() {
    const d = read("fins-frosting-v1"), s = d && d.settings && typeof d.settings === "object" ? d.settings : null;
    if (!s) return { fish: 0, cupcake: 0 };
    if (s.found && typeof s.found === "object") return { fish: tier(s.found.fish), cupcake: tier(s.found.cupcake) };
    // a save from before the themes were tracked apart counts for the theme it was played in
    const t = s.theme === "cupcake" ? "cupcake" : "fish", out = { fish: 0, cupcake: 0 };
    out[t] = tier(s.foundLevel) || 1;
    return out;
  }
  function beetleIds() {
    const d = read("beetlematch.v1");
    return new Set(d && Array.isArray(d.found) ? d.found.filter((b) => typeof b === "string") : []);
  }

  // The lists as the museum may show them: each item { ...item, tier, value, found, from }. Secret ones not found are left out.
  function tierList(defs, top, game, what) {
    return defs.map((d, i) => {
      const t = i + 1, value = 2 ** t;
      return { ...d, tier: t, value, found: t <= top, secret: t > WIN,
        from: `Two by Two, the ${value} tile`, how: `Make the ${value} tile in Two by Two${what}.` };
    }).filter((it) => !it.secret || it.found);
  }
  let beetles = null;   // set by setBeetles() once beetles.json has loaded
  function setBeetles(list) {
    beetles = (Array.isArray(list) ? list : []).filter((b) => b && typeof b.id === "string" && typeof b.name === "string")
      .map((b) => ({ id: b.id, name: b.name, fact: typeof b.line === "string" ? b.line : "", img: "../beetle-match/img/" + (b.svg || "beetles/" + b.id + ".svg") }));
  }
  // ---- the Dinosaur Hall (Hoodoo Digs). The hall's own order: the T. rex first, then the dinosaurs as they stand. ----
  const DINO_ORDER = ["trex", "trike", "ankylo", "brachio", "stego", "para"];
  const SITE_NAME = { hoodoo: "Hoodoo Hills", river: "Riverbank", canyon: "Coulee Canyon" };
  function fossilWorld() { const F = window.FOSSIL_FINDS; if (!F || typeof F.collection !== "function") return null; try { return { F, c: F.collection() }; } catch (e) { return null; } }
  const when = (at) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(at || ""); if (!m) return ""; return `${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][+m[2] - 1]} ${+m[3]}, ${m[1]}`; };
  // where a find turns up most (a gentle hint for one not found yet)
  function bestSite(F, def) { const s = def && def.sites; if (!s) return ""; let best = "", n = -1; Object.keys(s).forEach((k) => { if (s[k] > n) { n = s[k]; best = k; } }); return SITE_NAME[best] || ""; }
  function fossilFrom(F, id, found) { const r = found[id]; if (!r) return "Hoodoo Digs"; const w = when(r.at), at = SITE_NAME[r.site]; return `Dug up${at ? " at " + at : ""}${w ? ", " + w : ""}`; }
  // the six dinosaurs, piece by piece, in the hall's order: [{ id, name, line, complete, got, of, pieces: [{ id, name, found }] }]
  function dinos() {
    const w = fossilWorld(); if (!w) return [];
    return DINO_ORDER.map((id) => w.c.sets.find((s) => s.id === id)).filter(Boolean)
      .map((s) => ({ ...s, got: s.pieces.filter((p) => p.found).length, of: s.pieces.length }));
  }
  // the Strata wing (2026-12-30): Strata's creatures, piece by piece, through its own reader (../strata/js/creatures.js,
  // drawings ../strata/js/bones*.js): [{ id, name, era, line, pose, complete, got, of, pieces }], drawn ones only
  function strata() { const S = window.STRATA_FINDS; if (!S || typeof S.collection !== "function") return []; try { return S.collection().sets; } catch (e) { return []; } }
  // everything the hall shows, as one list (the book's order): every dinosaur piece, then the fossils and gems
  function fossilList() {
    const w = fossilWorld(); if (!w) return [];
    const { F, c } = w, out = [];
    dinos().forEach((s) => s.pieces.forEach((p) => {
      out.push({ id: p.id, name: p.name, set: s.id, group: "dino", found: p.found, secret: false, fact: s.line, from: fossilFrom(F, p.id, c.found),
        how: `Dig for it in Hoodoo Digs.${bestSite(F, F.setOf(s.id)) ? ` It turns up most at ${bestSite(F, F.setOf(s.id))}.` : ""}` }); }));
    c.items.filter((it) => it.group === "fossil").forEach((it) => { const def = F.FIND[it.id] || F.FIND[F.SPOT[it.id] && F.SPOT[it.id].of];
      out.push({ id: it.id, name: it.name, group: "fossil", found: it.found, secret: false, fact: it.line, from: fossilFrom(F, it.id, c.found),
        how: /^geode-/.test(it.id) ? `Crack open a geode in Hoodoo Digs.${bestSite(F, def) ? ` Geodes turn up most at ${bestSite(F, def)}.` : ""}` : `Dig for it in Hoodoo Digs.${bestSite(F, def) ? ` It turns up most at ${bestSite(F, def)}.` : ""}` }); });
    return out;
  }
  // ---- the deep-sea friends (Trench Lights): the aquarium's deeper zones ----
  const TIER_HOW = { common: "", uncommon: " It turns up now and then.", rare: " It's rare, so it turns up less often." };
  function deepIds() {
    if (/[?&]deep=all\b/.test(location.search)) return null;   // every one found (pictures only)
    const d = read("trench-lights.found");
    return new Set(d && Array.isArray(d.found) ? d.found.filter((b) => typeof b === "string") : []);
  }
  function deepList() {
    const DP = window.MUSEUM_DEEP; if (!DP) return [];
    const got = deepIds(), d = read("trench-lights.found"), at = d && d.at && typeof d.at === "object" ? d.at : {};
    return DP.ready().map((e) => ({ id: e.id, name: e.name, fact: e.fact, tier: e.tier, zone: e.zone, size: e.size, deep: true, secret: false,
      found: !got || got.has(e.id), from: `Found in Trench Lights${when(at[e.id]) ? ", " + when(at[e.id]) : ""}`,
      how: `Pop its special bubble in Trench Lights.${TIER_HOW[e.tier] || ""}` }));
  }
  // ---- the Conservatory's plants ----
  const PLANT_ZONES = ["pond", "floor", "under", "canopy", "dry"];
  // always the games' collection now (2026-12-30): what isn't grown yet is a seed. ?plants=all|none for pictures and tests.
  function plantMode() { const m = /[?&]plants=(all|none)\b/.exec(location.search); return m ? m[1] : "game"; }
  const collection = () => false;   // (the old "Conservatory's own collection" mode, retired: kept so older callers still work)
  const PLANT_GAMES = { hanagrams: "Hanagrams", "vine-weaver": "Vine Weaver", "garden-strands": "Garden Strands", "sliding-vines": "Sliding Vines", "word-square": "Word Square Garden" };
  function plantBook() {
    const R = window.PLANT_REWARD;
    if (R && typeof R.collection === "function") { try { return R.collection(); } catch (e) { /* fall through */ } }
    const d = read("plants.found");
    return { found: d && Array.isArray(d.found) ? d.found.filter((x) => typeof x === "string") : [], at: (d && d.at) || {}, from: (d && d.from) || {} };
  }
  function plantList() {
    const PL = window.MUSEUM_PLANTS; if (!PL) return [];   // the baked index (js/museum-plants.js)
    const mode = plantMode(), d = plantBook(), got = new Set(d.found), R = window.PLANT_REWARD;
    const names = Object.values(PLANT_GAMES), all = names.slice(0, -1).join(", ") + " or " + names[names.length - 1];
    return PL.list.filter((p) => p && typeof p.id === "string" && typeof p.name === "string" && PLANT_ZONES.includes(p.zone))
      .map((p) => { const g = R && R.kindOf ? R.kindOf(p.id) : "", by = PLANT_GAMES[(d.from || {})[p.id]];
        return { id: p.id, name: p.name, fact: p.fact || "", zone: p.zone, size: p.size, rare: !!p.rare, plant: true, secret: false,
          found: mode === "all" || (mode === "game" && got.has(p.id)),
          from: by ? `Found in ${by}${when((d.at || {})[p.id]) ? ", " + when(d.at[p.id]) : ""}` : "Grown in the Conservatory",
          how: `Still a seed. It grows when you find it in a plant game: ${all}.${PLANT_GAMES[g] ? ` It turns up most in ${PLANT_GAMES[g]}.` : ""}` }; });
  }
  function shown(kind) {
    if (kind === "plant") return plantList();
    if (kind === "fossil") return fossilList();
    if (kind === "deep") return deepList();
    if (kind === "fish") return tierList(FISH, tiers().fish, "fish", " (Sea Friends)");
    if (kind === "cupcake") return tierList(CAKES, tiers().cupcake, "cupcake", " (Cupcakes)");
    const got = beetleIds();
    return (beetles || []).map((b) => ({ ...b, found: got.has(b.id), secret: false, from: "Beetle Match", how: "Find its pair in Beetle Match." }));
  }
  // the Dinosaur Hall counts CREATURES (2026-12-30, Jaime: every collection out of 100): Hoodoo Digs' 6 dinosaurs and
  // Strata's creatures, each done when all its pieces are found. The pieces (and the fossils and gems) still show in
  // the rooms. { got, of, hoodoo: { got, of }, strata: { got, of }, pieces: { got, of } (the old count, every find) }
  function creatures() {
    const dn = dinos(), st = strata(), fl = fossilList();
    const h = { got: dn.filter((s) => s.complete).length, of: dn.length }, t = { got: st.filter((s) => s.complete).length, of: st.length };
    return { got: h.got + t.got, of: h.of + t.of, hoodoo: h, strata: t,
      pieces: { got: fl.filter((x) => x.found).length + st.reduce((n, s) => n + s.got, 0), of: fl.length + st.reduce((n, s) => n + s.of, 0) } };
  }
  // "7 of 11": found and total of what is on show. Beetles count out of 100 even before the list has loaded.
  // The fossils count creatures (creatures() above), not pieces.
  function count(kind) {
    if (kind === "fossil") { const c = creatures(); return { got: c.got, of: c.of }; }
    if (kind === "beetle" && !beetles) return { got: Math.min(beetleIds().size, 100), of: 100 };
    const l = shown(kind);
    return { got: l.filter((x) => x.found).length, of: l.length };
  }

  window.MUSEUM_DATA = { WIN, shown, count, creatures, setBeetles, tiers, dinos, strata, collection, PLANT_ZONES };
})();
