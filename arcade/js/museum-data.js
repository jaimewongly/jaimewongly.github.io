/* Cozy Arcade Museum: what is on show, and what the player has found.
 *
 * The museum only READS other games' saves; it never writes them.
 *   fins-frosting-v1   Two by Two: settings.found = { fish: n, cupcake: n }, the highest tier reached in each theme
 *                      (every tier below it counts as found). Tier 1 is the "2" tile, tier 11 the "2048" tile.
 *   beetlematch.v1     Beetle Match: found = [beetle ids]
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
  function shown(kind) {
    if (kind === "fish") return tierList(FISH, tiers().fish, "fish", " (Sea Friends)");
    if (kind === "cupcake") return tierList(CAKES, tiers().cupcake, "cupcake", " (Cupcakes)");
    const got = beetleIds();
    return (beetles || []).map((b) => ({ ...b, found: got.has(b.id), secret: false, from: "Beetle Match", how: "Find its pair in Beetle Match." }));
  }
  // "7 of 11": found and total of what is on show. Beetles count out of 60 even before the list has loaded.
  function count(kind) {
    if (kind === "beetle" && !beetles) return { got: Math.min(beetleIds().size, 60), of: 60 };
    const l = shown(kind);
    return { got: l.filter((x) => x.found).length, of: l.length };
  }

  window.MUSEUM_DATA = { WIN, shown, count, setBeetles, tiers };
})();
