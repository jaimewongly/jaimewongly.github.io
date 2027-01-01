/* Jaime's Arcade: the game list.
 *
 * SHELF ORDER: the list just below decides the order of the tiles (best first).
 * To move a game, move its id. Games not in the list go after the listed ones,
 * and coming-soon games always sit at the end, in the order they're written further down.
 *
 * Then one entry per game:
 *   tags:  any of "puzzle", "action", "cozy" (these drive the filter buttons)
 *   soon:  true = greyed "coming soon" tile that can't be tapped; "open" = a "coming soon" tile that still opens
 *          the game (live but unfinished). Both sit in the "Coming soon" row under the shelf. Delete the line to
 *          move the game onto the shelf (add its id to ARCADE_ORDER and a read() for its progress).
 *   read:  looks at the game's own saved progress (READ ONLY) and returns
 *          { stats: ["short", "chips"], cont: true if a puzzle is in progress }.
 *          `s` is a small safe helper from arcade.js: s.json(key), s.num(key), s.keys(prefix),
 *          s.time(seconds), s.vals(obj), s.size(obj). Every key may be missing; the helpers return null/0/[].
 *   saves: every localStorage key prefix the game saves under (old names too), e.g. ["beetlematch."]. Move my progress
 *          (move.js) packs exactly these, for every game here, hidden ones included: a game whose prefix is missing
 *          loses its progress when a player moves devices. tools/check_launch.py fails a game whose keys aren't covered.
 *   fresh: "YYYY-MM-DD" of the latest NEW levels/puzzles/courses: bump it when adding levels and returning players see a "New levels!" tag (see FRESH below; not for fixes).
 *   freshKind: what the fresh tag says (FRESH_KINDS below): "levels" (the default) or "foods". Add a kind there for new wording.
 */
// HIDDEN: games taken off the arcade (Jaime's pick, 2026-12-20). They keep their entries, tiles and card-kit
// lines below; delete an id here to bring that game back. Hidden games get no tile, no chip count, no search
// result and no offline pre-load.
// Renamed games keep their hearts, "played" marks and ribbons: the first time an arcade page loads after Snail Mail became
// Turtle Tilt (2027-01-01), its old id is moved to the new one in the arcade's own keys.
(function () {
  try {
    ["arcade.played", "arcade.favs", "arcade.updSeen", "arcade.freshPop"].forEach((k) => {
      const raw = localStorage.getItem(k); if (!raw) return;
      const m = JSON.parse(raw); if (!m || typeof m !== "object" || !("snail-mail" in m)) return;
      if (!("turtle-tilt" in m)) m["turtle-tilt"] = m["snail-mail"];
      delete m["snail-mail"]; localStorage.setItem(k, JSON.stringify(m));
    });
  } catch (e) { /* private mode: nothing to move */ }
})();
window.ARCADE_HIDDEN = ["lets-go-fishing", "moss-and-pip", "snack-snake", "cookie-rush", "cozy-kitchen"];  // cookie-rush and cozy-kitchen retired by Jaime 2026-12-21 (cozy-kitchen: "not polished enough ... now that we have Cookie Box"); their pages stay online


// ADDED: the day each game joined the arcade (YYYY-MM-DD), for the town's "New games!" notice board (Jaime, 2026-12-24).
// The board pops up when a game was added since this device last saw it. Games from before the board all read
// 2026-12-21; a new game gets the day it launches. A game without a date is never on the board.
window.ARCADE_ADDED = {
  "weigh-in": "2026-12-31",   // WEIGH-IN
  "icing-on-top": "2026-12-31",   // ICING ON TOP
  "pyrotechnics": "2027-01-01",   // PYROTECHNICS
  "seating-plan": "2026-12-30",   // SEATING PLAN
  "sliding-vines": "2026-12-30",   // HEDGE SLIDE
  "word-square": "2026-12-30",   // WORD SQUARE GARDEN
  "chess-pals": "2026-12-21", "sunny-stacks": "2026-12-21", "carrot-patch": "2026-12-21",
  "double-bubble": "2026-12-21", "sunny-slice": "2026-12-21", "spider-solitaire": "2026-12-21",
  "sparkle-swap": "2026-12-21", "teacup-cryptics": "2026-12-21", "tile-garden": "2026-12-21",
  "fours-company": "2026-12-21", "patchwork-sums": "2026-12-21", "little-lagoons": "2026-12-21",
  "picross": "2026-12-21", "fish-tanks": "2026-12-21", "noon-and-moon": "2026-12-21",
  "little-constellations": "2026-12-21", "lantern-festival": "2026-12-21", "parcel-post": "2026-12-21",
  "big-top-meadow": "2026-12-21", "yarn-paws": "2026-12-21", "snowfall-stars": "2026-12-21",
  "sock-drawer": "2026-12-21", "cookie-box": "2026-12-21", "circuit-trace": "2026-12-21",
  "hamster-tubes": "2026-12-21", "carousel": "2026-12-21", "stuffy-sort": "2026-12-21", "sweet-sleuth": "2026-12-21",
  "dress-up": "2026-12-21", "kakuro": "2026-12-21", "plain-crossword": "2026-12-21", "balloon-heights": "2026-12-21",
  "bath-time": "2026-12-23", "snug-lunch": "2026-12-23", "beetle-match": "2026-12-23", "roly-poly-lanes": "2026-12-24",
  "teeny-golf": "2026-12-24", "little-pinball": "2026-12-24", "bonk-a-clown": "2026-12-24", "cake-stacks": "2026-12-21", "masyu": "2026-12-21",
  "slitherlink": "2026-12-21", "crossroads": "2026-12-21", "galaxies": "2026-12-21", "balance": "2026-12-21",
  "toy-box": "2026-12-21",
  "spot-of-tea": "2026-12-25", "the-usual": "2026-12-25", "mole-pop": "2026-12-25",
  // Toot Toot Rally: at the town's Speedway since this date (town.js SPEED); on the games list too since 2026-12-28.
  // Its date stays, so the notice board doesn't announce it a second time.
  "racer": "2026-12-25",
  "billiards": "2026-12-26",
  "hoodoo-digs": "2026-12-27",
  "hive-five": "2026-12-27",   // HIVE-FIVE (Book Nook word game for Han); the hub may move this to its launch day
  "marble-run": "2026-12-28",
  "stained-glass": "2026-12-29",
  "jazz-jam": "2026-12-29",
  "orbit-cipher": "2026-12-29",   // MOON DIALS
  "clockwork-workshop": "2026-12-29",   // CLOCKWORK WORKSHOP
  "shunting-yard": "2026-12-29",   // SHUNTING YARD
  "rain-garden": "2026-12-29",   // RAIN GARDEN
  "vine-weaver": "2026-12-30",   // VINE WEAVER
  "turtle-tilt": "2026-12-29",   // TURTLE TILT (was SNAIL MAIL)
  "music-box": "2026-12-29",   // MUSIC BOX
  "raindrop-run": "2026-12-29",   // RAINDROP RUN
  "tide-pools": "2026-12-29",   // TIDE POOLS
  "hanagrams": "2026-12-30",   // HANAGRAMS
  "juice-junction": "2026-12-31",   // JUICE JUNCTION
  "garden-strands": "2026-12-30",   // GARDEN STRANDS
  "paper-plane-post": "2026-12-29",   // PAPER PLANE POST
  "trench-lights": "2026-12-29",   // TRENCH LIGHTS
  "strata": "2026-12-30",   // STRATA
  "just-a-splash": "2026-12-29",   // JUST A SPLASH
  "trail-ride": "2026-12-28",
};

// UPDATED: a big update to a game players already know (Jaime, 2026-12-25: "almost as big as a new game").
// Only a returning player sees it: someone whose save shows they played the game before the update (fresh(s) is
// true) and who hasn't tried the new part yet. Their tile wears the label as a ribbon until they open the game
// (arcade.updSeen: { id: date }), and the town notice board pins one "New in town!" paper for it (arcade.updBoard:
// the "id@date"s closed), both until the until day. fresh(s) uses the same safe helper as read() below.
// A future big update is one more line here.
window.ARCADE_UPDATED = {
  "teeny-golf": { date: "2026-12-29", until: "2027-02-28", label: "New worlds!", head: "Four new Teeny Golf worlds!",
    worlds: ["west", "fossil", "library", "attic"],   // the newest worlds, added 2026-12-29 (teeny-golf/js/game.js NEW_WAVES has the same lists; worlds 10 to 18 came on 2026-12-24)
    note: "Tumbleweed Town, Fossil Hall, Storybook Library and Rainy Day Attic, each with a friend dressed up for the trip.",   // the notice board's paper: two or three short lines
    fresh: (s) => {   // played a world from before the update, and none of the new ones yet
      const d = s.json("teeny-golf.v1"), ws = d && d.worlds && typeof d.worlds === "object" ? d.worlds : null;
      if (!ws || d.knew22) return false;   // knew22: first came after the newest world (teeny-golf/js/game.js)
      const NEW = window.ARCADE_UPDATED["teeny-golf"].worlds, recent = Array.isArray(d.recent) ? d.recent : [];
      const went = (id) => { const w = ws[id]; return recent.includes(id) || !!(w && typeof w === "object" && (w.best || w.at > 0 || w.cur || (Array.isArray(w.scores) && w.scores.some((x) => x)))); };
      return !NEW.some(went) && Object.keys(ws).some((id) => !NEW.includes(id) && went(id));
    } },
};
// the update to show on this game's tile now, or null (shared by the List and the Town)
window.arcadeUpdate = (id, s) => {
  const u = window.ARCADE_UPDATED[id]; if (!u) return null;
  const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  if (today > u.until) return null;
  let seen = {}; try { seen = JSON.parse(localStorage.getItem("arcade.updSeen") || "{}") || {}; } catch (e) { /* none */ }
  if (seen[id] === u.date) return null;
  try { return u.fresh(s) ? u : null; } catch (e) { return null; }
};
// the game was opened: its ribbon goes
window.arcadeUpdateSeen = (id) => {
  const u = window.ARCADE_UPDATED[id]; if (!u) return;
  try { const seen = JSON.parse(localStorage.getItem("arcade.updSeen") || "{}") || {}; seen[id] = u.date; localStorage.setItem("arcade.updSeen", JSON.stringify(seen)); } catch (e) { /* private mode */ }
};

// FRESH: a game's entry below can say `fresh: "YYYY-MM-DD"` (or a time, "2026-12-27T23:45-06:00"): the day its
// latest new levels / puzzles / courses landed (Jaime, 2026-12-27: a happy surprise, never a to-do list). A player
// who played it before then sees a yellow "New levels!" tag on its cover (List and Town) until they open it again from a
// cover. Never for someone who never played it (they get the usual New! instead), never for fixes.
// The last opening is arcade.played[id] (a timestamp, written on every tap); a save but no tap counts as before.
window.arcadeFresh = (g, wasPlayed) => {
  if (!g || !g.fresh || !wasPlayed) return false;
  const at = Date.parse(g.fresh.length === 10 ? g.fresh + "T00:00" : g.fresh); if (!isFinite(at)) return false;
  let t = 0; try { t = +((JSON.parse(localStorage.getItem("arcade.played") || "{}") || {})[g.id]) || 0; } catch (e) { /* none */ }
  return t < at;
};
// true only the first time this drop's sticker shows on this device (its little pop), then remembered
window.arcadeFreshPop = (g) => {
  try { const k = "arcade.freshPop", m = JSON.parse(localStorage.getItem(k) || "{}") || {}; if (m[g.id] === g.fresh) return false;
    m[g.id] = g.fresh; localStorage.setItem(k, JSON.stringify(m)); return true; } catch (e) { return false; }
};
// what the tag says, by the entry's freshKind: [the words on the tag, what a screen reader hears]. "foods" for a game that
// got new foods rather than new levels (Snug Lunch, 2026-12-28). Another game can use any kind here, or add one.
window.FRESH_KINDS = {
  levels: ["New levels!", "New levels to play"],
  foods: ["New foods!", "New foods to try"],
};
// the sticker: a yellow gift tag reading "New levels!" (or its freshKind's words), flat, outline #7a4e32 (Jaime
// 2026-12-27: two plain "New!"s were too ambiguous next to the mint "New!" pill of a never-played game)
window.arcadeFreshSticker = (g, pop) => {
  const [word, said] = window.FRESH_KINDS[g && g.freshKind] || window.FRESH_KINDS.levels;
  const tag = "M15,2.5 H98 Q101.5,2.5 101.5,6 V24 Q101.5,27.5 98,27.5 H15 L2.5,15 Z";
  return `<span class="fresh${pop ? " pop" : ""}" role="img" aria-label="${said}"><svg viewBox="0 0 104 31" preserveAspectRatio="none" aria-hidden="true">` +
    `<path d="${tag}" transform="translate(1.2,2.2)" fill="#7a4e32"/><path d="${tag}" fill="#ffe08a" stroke="#7a4e32" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<circle cx="13" cy="15" r="2.8" fill="#fffdf8" stroke="#7a4e32" stroke-width="1.8"/></svg><b>${word}</b></span>`;
};


// KIND: the classic puzzle type, shown small under each tile's name (Jaime, 2026-12-21: "it would be enticing").
// Mostly the portfolio's labels, kept short. Also searchable. A game with no entry just shows no line.
window.ARCADE_KIND = {
  "chess-pals": "Chess", "sunny-stacks": "Word game", "carrot-patch": "Minesweeper", "double-bubble": "2048",
  "spider-solitaire": "Card solitaire", "sparkle-swap": "Match-3", "teacup-cryptics": "Cryptic crossword",
  "tile-garden": "Mahjong solitaire", "fours-company": "Word groups", "patchwork-sums": "Killer Sudoku",
  "little-lagoons": "Nurikabe", "picross": "Nonogram", "fish-tanks": "Aquarium", "noon-and-moon": "Sun-and-moon grid",
  "little-constellations": "Hashi", "lantern-festival": "Light Up", "parcel-post": "Shikaku", "big-top-meadow": "Tents",
  "yarn-paws": "Numberlink", "snowfall-stars": "Star Battle", "sock-drawer": "Norinori", "cookie-box": "Logic grid",
  "circuit-trace": "Numberlink", "hamster-tubes": "Net puzzle", "cake-stacks": "Skyscrapers", "masyu": "Masyu",
  "slitherlink": "Slitherlink", "crossroads": "Ranch crossing", "galaxies": "Galaxies", "balance": "Physics stacking",
  "toy-box": "Sliding block", "sunny-slice": "Time management", "dress-up": "Dress-up", "sweet-sleuth": "Code-breaker",
  "plain-crossword": "Crossword", "balloon-heights": "Futoshiki", "kakuro": "Kakuro", "carousel": "Rotation puzzle",
  "bath-time": "Hide and seek boats", "stuffy-sort": "Sorting logic",
  "snug-lunch": "Packing puzzle", "beetle-match": "Memory", "roly-poly-lanes": "Bowling", "teeny-golf": "Mini golf", "little-pinball": "Pinball", "bonk-a-clown": "Knockdown booth",
  "spot-of-tea": "Spot the difference", "the-usual": "Find the twin", "mole-pop": "Pop-up tapping", "billiards": "Billiards",
  "hoodoo-digs": "Fossil dig", "racer": "Kart racing",
  "hive-five": "Guess the word",   // HIVE-FIVE
  "jazz-jam": "Rhythm game",   // JAZZ JAM
  "trail-ride": "Word ladder",   // TRAIL RIDE
  "hanagrams": "Letter swap",   // HANAGRAMS
  "garden-strands": "Word strands",   // GARDEN STRANDS
  "marble-run": "Marble routing",   // MARBLE MACHINE (endless 2026-12-31)
  "stained-glass": "Light and colour",   // STAINED GLASS
  "orbit-cipher": "Ring rotation",   // MOON DIALS
  "clockwork-workshop": "Gear train logic",   // CLOCKWORK WORKSHOP
  "shunting-yard": "Train shunting",   // SHUNTING YARD
  "rain-garden": "Water flow counting",   // RAIN GARDEN
  "vine-weaver": "Vine path puzzle",   // VINE WEAVER
  "turtle-tilt": "Tilt maze",   // TURTLE TILT
  "seating-plan": "Seating logic",   // SEATING PLAN
  "pyrotechnics": "Fireworks chain puzzle",   // PYROTECHNICS
  "weigh-in": "Weighing logic",   // WEIGH-IN
  "icing-on-top": "Stencil layering",   // ICING ON TOP
  "music-box": "Melody logic",   // MUSIC BOX
  "raindrop-run": "Water routing",   // RAINDROP RUN
  "tide-pools": "Tide route planning",   // TIDE POOLS
  "paper-plane-post": "Paper plane flinging",   // PAPER PLANE POST
  "trench-lights": "Bubble shooter",   // TRENCH LIGHTS
  "juice-junction": "Tube routing",   // JUICE JUNCTION
  "strata": "Block crumbler",   // STRATA
  "just-a-splash": "Pouring logic",   // JUST A SPLASH
  "sliding-vines": "Word rows",   // HEDGE SLIDE
  "word-square": "Word square",   // WORD SQUARE GARDEN
};

// PLACE: where each game lives in the arcade town (town.html, Jaime approved 2026-12-23). Every game on the shelf
// needs one: a game left out still shows in the town, in the Town Square sheet under "New", with a console warning.
// Places: castle, observatory, windmill, booknook, bakery, cottage, fair, station, harbour.
window.ARCADE_PLACE = {
  "chess-pals": "castle", "spider-solitaire": "castle", "sparkle-swap": "castle", "galaxies": "castle",
  "little-constellations": "observatory", "snowfall-stars": "observatory", "noon-and-moon": "observatory",
  "carrot-patch": "windmill", "tile-garden": "windmill", "lantern-festival": "windmill",
  "beetle-match": "windmill",   // Jaime's "windmill section" idea for beetles
  "teeny-golf": "windmill",   // a windmill is the classic mini golf hole
  "mole-pop": "windmill",   // Jaime, 2026-12-25: the moles pop up in a garden by the windmill
  "strata": "windmill",   // STRATA: the cliff dig beside Hoodoo Digs (no new building)
  "hoodoo-digs": "windmill",   // Jaime, 2026-12-28: Hoodoo Digs goes to the windmill (no new building: keep the map space)
  "billiards": "cottage",   // Pocket Parlour: a billiards table in Pepper's parlour
  "teacup-cryptics": "booknook", "plain-crossword": "booknook", "fours-company": "booknook", "sunny-stacks": "booknook",
  "patchwork-sums": "booknook", "kakuro": "booknook",
  "hive-five": "booknook",   // HIVE-FIVE: with Comfy Clues and Four's Company, Han's favourites
  "trail-ride": "booknook",   // TRAIL RIDE: the word ladder joins the other word games
  "garden-strands": "booknook",   // GARDEN STRANDS: a word game, with the others in the Book Nook
  "hanagrams": "booknook",   // HANAGRAMS: Han's letter-swap flowers, with the other word games
  "sliding-vines": "booknook",   // HEDGE SLIDE: with the other word games (garden-themed: the hub may move it to the windmill)
  "word-square": "booknook",   // WORD SQUARE GARDEN: with the other word games, beside Comfy Clues
  "marble-run": "cottage",   // MARBLE MACHINE: a toy-shelf marble machine, with the other cottage toys
  "stained-glass": "castle",   // STAINED GLASS: the castle windows (Jaime, 2026-12-29)
  "clockwork-workshop": "castle",   // CLOCKWORK WORKSHOP: the castle's clockmaker's room, beside the windows
  "orbit-cipher": "observatory",   // MOON DIALS: the observatory's own painted ceiling
  "rain-garden": "windmill",   // RAIN GARDEN: a hillside flower garden, with the other garden games by the windmill
  "vine-weaver": "windmill",   // VINE WEAVER: a garden trellis on a brick wall, with the other garden games by the windmill
  "turtle-tilt": "windmill",   // TURTLE TILT: the turtles live in the jungle pond by the windmill
  "seating-plan": "cottage",   // SEATING PLAN: a dinner party in the cottage dining room (friends round the table at home; the Bakery is for shops and baking)
  "icing-on-top": "bakery",   // ICING ON TOP: a boutique bakery counter, sugar stencils on cakes
  "music-box": "cottage",   // MUSIC BOX: a wind-up music box on the cottage shelf, with the other toys
  "raindrop-run": "windmill",   // RAINDROP RUN: the rain garden by the windmill
  "tide-pools": "harbour",   // TIDE POOLS: the rock pools by the harbour
  "paper-plane-post": "harbour",   // PAPER PLANE POST: the town's post goes out by paper plane from the harbour
  "trench-lights": "harbour",   // TRENCH LIGHTS: the deep sea trench past the harbour, where the lantern lights glow
  "weigh-in": "fair",   // BEST IN SHOW: the beetle show and the giant gourd weigh-in are fairground contests
  "jazz-jam": "fair",   // JAZZ JAM: the band plays at the Fairground (Jaime, 2026-12-29)
  "cookie-box": "bakery", "double-bubble-frosting": "bakery", "cake-stacks": "bakery", "sweet-sleuth": "bakery", "sunny-slice": "bakery",
  "snug-lunch": "bakery",
  "just-a-splash": "bakery",   // JUST A SPLASH: the tea shop counter, with Rosie's other tea games
  "spot-of-tea": "bakery", "the-usual": "bakery",   // Rosie's tea shop sits with the other sweet shops (its chocolates are Sweet Sleuth's)
  "hamster-tubes": "cottage", "sock-drawer": "cottage", "yarn-paws": "cottage", "stuffy-sort": "cottage", "picross": "cottage",
  "dress-up": "cottage",
  "big-top-meadow": "fair", "carousel": "fair", "balloon-heights": "fair",
  "roly-poly-lanes": "fair",   // a bowling alley at the fair, with the carousel and the big top
  "little-pinball": "fair",   // a classic pinball table at the fair
  "bonk-a-clown": "fair",   // a knockdown booth is a fairground stall
  "juice-junction": "fair",   // JUICE JUNCTION: a juice stand at the fairground
  "pyrotechnics": "fair",   // PYROTECHNICS: a fireworks night over the fairground
  "slitherlink": "station", "masyu": "station", "crossroads": "station", "parcel-post": "station", "circuit-trace": "station",
  "shunting-yard": "station",   // SHUNTING YARD: the railway station's own goods yard, with Baba (Choo-Choo Circuit) driving
  "little-lagoons": "harbour", "double-bubble": "harbour", "fish-tanks": "harbour", "toy-box": "harbour", "balance": "harbour",
  "bath-time": "harbour",   // Ducks Ahoy!
};

// TOWN_TWINS: a game that lives in two town places, one per theme (Jaime, 2026-12-23): Two by Two's sea friends in
// the Harbour (the game's own entry above), its cupcakes in the Bakery (the twin, with its own cover). The List keeps one
// card per game, so the game count stays true; only town.js reads this. "main" overrides the game's own entry in the town.
window.ARCADE_TOWN_TWINS = [
  // q: added after the game's own url in the town (the url itself stays a bare /folder/, so the app build's rewrites
  // still match it); Two by Two's ?theme= picks the tiles for that visit only, keeping the player's saved pick (71762c2)
  { of: "double-bubble", id: "double-bubble-frosting", img: "img/double-bubble-frosting.jpg", q: "?theme=cupcake", color: "#f1c6d6",
    blurb: "Slide matching cupcakes together, two by two, into fancy ones.",
    theme: "Cupcakes", main: { theme: "Sea Friends", q: "?theme=fish", blurb: "Slide matching sea friends together, two by two, into fancy ones." } },
];

window.ARCADE_ORDER = [
  // Jaime, 2026-12-25: her own order inside each town place (bakery, book nook, harbour, station, windmill, fair); Dim Sums last
  "icing-on-top",   // Jaime, 2026-12-31: bakery order - Pudding & Co. first, Snug Lunch second, tea games last (The Usual very last)
  "snug-lunch",
  "cookie-box",
  "sweet-sleuth",
  "cake-stacks",
  "sunny-slice",
  "double-bubble-frosting",
  "just-a-splash",
  "spot-of-tea",
  "the-usual",
  "hamster-tubes",
  "trench-lights",   // Jaime, 2026-12-31: Trench Lights first in the Harbour
  "little-lagoons",
  "toy-box",
  "circuit-trace",
  "fish-tanks",
  "trail-ride",   // TRAIL RIDE: top of the Book Nook (Jaime, 2026-12-29: "one of our best games ever")
  "hive-five",   // HIVE-FIVE: second in the Book Nook (Jaime, 2026-12-29)
  "hanagrams",   // HANAGRAMS: third in the Book Nook
  "word-square",   // WORD SQUARE GARDEN: new in the Book Nook (web beta 2026-12-30)
  "sliding-vines",   // HEDGE SLIDE: new in the Book Nook (web beta 2026-12-30)
  "teacup-cryptics",
  "garden-strands",   // GARDEN STRANDS: in the Book Nook after Teacup Cryptics (its green kept clear of Hanagrams')
  "little-constellations",
  "sparkle-swap",
  "yarn-paws",
  "fours-company",
  "snowfall-stars",
  "noon-and-moon",
  "orbit-cipher",   // MOON DIALS: with the other observatory puzzles
  "paper-plane-post",   // PAPER PLANE POST: a warm peach between Moon Dials's blue and Teeny Golf's green, by the other flick games
  "teeny-golf",
  "racer",   // Toot Toot Rally (on the list 2026-12-28): next to the other action games
  "jazz-jam",   // JAZZ JAM: first at the Fairground (Jaime, 2026-12-29)
  "weigh-in",   // BEST IN SHOW: with the Fairground games
  "bonk-a-clown",
  "juice-junction",   // JUICE JUNCTION: a fairground juice stand beside the booth
  "pyrotechnics",   // PYROTECHNICS: fireworks over the Fairground, beside the juice stand
  "sock-drawer",
  "double-bubble",
  "sunny-stacks",
  "mole-pop",
  "plain-crossword",
  "galaxies",
  "patchwork-sums",
  "picross",
  "music-box",   // MUSIC BOX: beside Marble Machine on the cottage shelf
  "seating-plan",   // SEATING PLAN: with the other cottage games
  "stained-glass",   // STAINED GLASS
  "clockwork-workshop",   // CLOCKWORK WORKSHOP: beside Stained Glass, the other castle puzzle
  "turtle-tilt",   // TURTLE TILT (was SNAIL MAIL): between two blues on the shelf (Teeny Golf's green is too close)
  "little-pinball",
  "raindrop-run",   // RAINDROP RUN: a rainy blue between Little Pinball's red and Parcel Post's caramel
  "parcel-post",
  "masyu",
  "tide-pools",   // TIDE POOLS: its warm sand between Masyu's blue and Stuffy Sort's night teal
  "stuffy-sort",
  "balance",
  "vine-weaver",   // VINE WEAVER: the garden trellis, just before Rain Garden
  "rain-garden",   // RAIN GARDEN: first among the windmill gardens, beside Beetle Match
  "beetle-match",
  "strata",   // STRATA: next to Hoodoo Digs, the other fossil game (before it: its warm wall sits clear of Pixel Pals' paper)
  "marble-run",   // MARBLE MACHINE
  "slitherlink",
  "shunting-yard",   // SHUNTING YARD: beside Choo-Choo Circuit, Baba's other train game
  "crossroads",
  "roly-poly-lanes",
  "spider-solitaire",
  "chess-pals",
  "dress-up",
  "billiards",
  "bath-time",
  "lantern-festival",
  "big-top-meadow",
  "tile-garden",
  "carousel",
  "balloon-heights",
  "carrot-patch",
  "hoodoo-digs",
  "kakuro",
  "lets-go-fishing",
  "moss-and-pip",
  "snack-snake",
  "cookie-rush",
  "cozy-kitchen",
];

window.ARCADE_GAMES = [
  // HEDGE SLIDE (2026-12-30): letter vines hang from a pergola; slide each up or down until every row in the frame reads
  // a word. Endless (Easy 3 rows of 4, Medium 4 of 5, Hard 5 of 5), one answer each. Saves in sliding-vines-v1: stats =
  // { <diff>: { solved, clean } } (clean = no hints), games = the trellis in play per difficulty; the plants it
  // finds go in the shared plant book plants.found (house/js/plant-reward.js; the old sliding-vines.found is merged in).
  { id: "sliding-vines", name: "Hedge Slide", url: "/sliding-vines/", img: "img/sliding-vines.jpg", saves: ["sliding-vines"], blurb: "Slide the letter vines up and down the garden trellis until every row across spells a word.", color: "#cfe0b8", tags: ["puzzle"], aka: "Sliding Vines",
    read: (s) => { const d = s.json("sliding-vines-v1") || {}, st = s.vals(d.stats).filter((x) => x && typeof x === "object");
      const n = st.reduce((a, x) => a + (x.solved | 0), 0);
      return { stats: [n && `${n} solved`], cont: s.vals(d.games).some((g) => g && !g.solved && (g.moves | 0) > 0) }; } },
  // WORD SQUARE GARDEN (2026-12-30): plant the letter seeds in a garden bed so every row across and every column down is a
  // word (Easy 3x3, Medium 4x4, Hard 5x5 with little box hedges in the corners). Endless, one answer each. Saves in
  // word-square-v1: stats = { <diff>: { solved, clean } }, games = the bed in play per difficulty; the plants it
  // finds go in the shared plant book plants.found (house/js/plant-reward.js; the old word-square.found is merged in).
  { id: "word-square", name: "Word Square Garden", url: "/word-square/", img: "img/word-square.jpg", saves: ["word-square"], blurb: "Plant the letter seeds in the garden bed so every row across and every column down spells a word.", color: "#eac2b3", tags: ["puzzle"],
    read: (s) => { const d = s.json("word-square-v1") || {}, st = s.vals(d.stats).filter((x) => x && typeof x === "object");
      const n = st.reduce((a, x) => a + (x.solved | 0), 0);
      return { stats: [n && `${n} solved`], cont: s.vals(d.games).some((g) => g && !g.solved && Array.isArray(g.place) && g.place.some((t) => t >= 0)) }; } },
  // GARDEN STRANDS (2026-12-30): a plot of letters and a theme on its seed packet; trace the theme words snaking through
  // the grid (every letter used once), and the one long spanning word from side to side. Endless (Easy 5x6, Medium 6x7,
  // Hard 6x8). Saves in garden-strands.v1: grown = { easy: n, medium: n, hard: n } (plots finished), games = the plot in
  // play for each difficulty (found = theme words grown). A plant per plot, in the shared plant book plants.found.
  { id: "garden-strands", name: "Garden Strands", url: "/garden-strands/", img: "img/garden-strands.jpg", saves: ["garden-strands."], blurb: "A plot of letters with a theme on its seed packet. Trace the theme words woven through it until every letter blooms.", color: "#cbe1b7", tags: ["puzzle"],
    read: (s) => { const d = s.json("garden-strands.v1") || {}, n = s.vals(d.grown).reduce((a, x) => a + (+x || 0), 0);
      return { stats: [n && `${n} plot${n === 1 ? "" : "s"} grown`], cont: s.vals(d.games).some((g) => g && !g.solved && Array.isArray(g.found) && g.found.length > 0) }; } },
  {
    id: "cookie-rush", name: "Cookie Rush", url: "/cookie-rush/", img: "img/cookie-rush.jpg", saves: ["cookierush."],
    blurb: "Mix, bake, ice and pack orders before closing.", color: "#ffc7a3", tags: ["action"],
    read(s) {
      const d = s.json("cookierush.save");
      if (!d) return;
      const stars = s.vals(d.stars).reduce((a, b) => a + b, 0);
      const best = Math.max(0, ...s.vals(d.best));
      return { stats: [stars && `★ ${stars}/15`, best && `Best ${best.toLocaleString()}`] };
    },
  },
  {
    id: "chess-pals", name: "Chess Pals", url: "/chess-pals/", img: "img/chess-pals.jpg", saves: ["chesspals."],
    blurb: "Take on a bunny, a lion or Baba the bear at chess.", color: "#e7d0b6", tags: ["puzzle", "cozy"],
    read(s) {
      const st = (s.json("chesspals.v1") || {}).stats || {};
      const wins = s.vals(st).reduce((n, r) => n + ((r && r.w) || 0), 0);
      const inGame = !!(s.json("chesspals.v1") || {}).game;
      return { stats: [wins && `${wins} win${wins === 1 ? "" : "s"}`], cont: inGame };
    },
  },
  {
    id: "sunny-stacks", name: "Letter Links", url: "/sunny-stacks/", img: "img/sunny-stacks.jpg", saves: ["sunnystacks.", "wordgrid."],
    blurb: "Swipe across wooden letter tiles to find words in quick, sunny rounds, or relax with no clock.", color: "#bbe2c9", tags: ["puzzle", "action"], aka: "Sunny Stacks",
    read(s) {
      const best = Math.max(0, ...s.vals(s.json("wordgrid.best.v1")));
      return { stats: [best && `Best ${best.toLocaleString()} points`] };
    },
  },
  {
    id: "carrot-patch", name: "Carrot Patch", url: "/carrot-patch/", img: "img/carrot-patch.jpg", saves: ["carrot-patch-"],
    blurb: "Dig up carrots, don't wake the moles.", color: "#c5e1b7", tags: ["puzzle"],
    read(s) {
      const b = (s.json("carrot-patch-v1") || {}).best || {};
      const lab = { easy: "Easy", medium: "Med", hard: "Hard" };
      return { stats: ["easy", "medium", "hard"].map((k) => b[k] && `${lab[k]} ${s.time(b[k] / 1000)}`) };
    },
  },
  {
    id: "moss-and-pip", name: "Moss & Pip", url: "/moss-and-pip/", img: "img/moss-and-pip.jpg", saves: ["mossandpip."],
    blurb: "A pixel puzzle adventure for two friends.", color: "#c5e3a5", tags: ["puzzle", "cozy"],
    read(s) {
      const n = s.num("mossandpip.done");
      if (!n) return;
      return { stats: [n >= 4 ? "All lanterns lit ✓" : `🏮 ${n}/4 lanterns`], cont: n < 4 };
    },
  },
  {
    id: "double-bubble", name: "Two by Two", url: "/double-bubble/", img: "img/double-bubble.jpg", saves: ["fins-frosting-", "double-bubble."],
    blurb: "Slide matching sea friends or cupcakes together, two by two, into fancy ones.", color: "#c0dee8", tags: ["puzzle", "cozy"],
    read(s) {
      const d = s.json("fins-frosting-v1");
      if (!d) return;
      const best = (d.settings && d.settings.best) || 0;
      const st = d.state || {};
      // a game left on "No more moves" (a full board with no two neighbours alike) is over, not in progress
      const tiles = Array.isArray(st.tiles) ? st.tiles : [], at = {};
      tiles.forEach((x) => { at[x.r * 4 + x.c] = x.level; });
      const stuck = tiles.length >= 16 && [...Array(16).keys()].every((i) => (i % 4 === 3 || at[i] !== at[i + 1]) && (i > 11 || at[i] !== at[i + 4]));
      return { stats: [best && `Best ${best.toLocaleString()}`], cont: !!(tiles.length && st.score > 0 && !stuck) };
    },
  },
  {
    id: "sunny-slice", name: "Sunny Slice Pizzeria", url: "/sunny-slice-pizzeria/", img: "img/sunny-slice.jpg", saves: ["sunnyslice."],
    blurb: "Help Chef Lion bake every order in time.", color: "#f3c1b4", tags: ["action"],
    read(s) {
      const d = s.json("sunnyslice.rush");
      if (!d) return;
      return { stats: [d.served && `${d.served} served`] };
    },
  },
  {
    id: "spider-solitaire", name: "Spider Solitaire", url: "/spider-solitaire/", img: "img/spider-solitaire.jpg", saves: ["spider-solitaire."],
    blurb: "Build pretty card runs from King to Ace.", color: "#c0dcbc", tags: ["puzzle", "cozy"],
    read(s) {
      const d = s.json("spider-solitaire.v1") || {};
      const n = +d.wins || 0;
      return {
        stats: [n && `${n} game${n === 1 ? "" : "s"} won`],
        // in progress = a saved deal with at least one move and runs still to finish
        cont: s.vals(d.games).some((x) => x && x.g && x.g.moves > 0 && (x.g.done || []).length < 8),
      };
    },
  },
  {
    id: "sparkle-swap", name: "Sparkle Swap", url: "/sparkle-swap/", img: "img/sparkle-swap.jpg", saves: ["sparkle-swap-"],
    blurb: "Swap classic cut gems into rows of three. No timers.", color: "#c2cbeb", tags: ["puzzle", "cozy"],
    read(s) {
      const d = s.json("sparkle-swap-v1") || {};
      const best = +(d.zen && d.zen.best) || 0, lv = +(d.levels && d.levels.unlocked) || 0;
      return {
        stats: [best && `Best ${best.toLocaleString()}`, lv > 1 && `Level ${lv}`],
        // Relax has no target and always saves, so it never counts as "in progress"; only an unfinished level or today's daily board
        cont: (() => {
          const L = d.levels || {}, D = d.daily || {}, n = +L.level || 1;
          const level = !!(L.save && +L.score > 0 && +L.score < 500 + 150 * (n - 1) && +L.movesLeft > 0);
          const t = new Date(), today = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
          return level || !!(D.save && D.day === today && !D.done && +D.score > 0);
        })(),
      };
    },
  },
  {
    id: "teacup-cryptics", name: "Teacup Cryptics", url: "/cryptic-crosswords/", img: "img/teacup-cryptics.jpg", saves: ["teacup-cryptics-"],
    fresh: "2026-12-27T23:45-06:00",   // 10 new cryptics (word-levels)
    blurb: "Cozy cryptic crosswords. Every clue explains itself.", color: "#e8bcb0", tags: ["puzzle", "cozy"],
    read(s) {
      const all = s.vals(s.json("teacup-cryptics-progress-v1"));
      const done = all.filter((p) => p && p.done).length;
      const going = all.some((p) => p && !p.done && p.L && Object.keys(p.L).length);
      return { stats: [done && `${done} solved`], cont: going };
    },
  },
  {
    id: "tile-garden", name: "Tile Garden", url: "/tile-garden/", img: "img/tile-garden.jpg", saves: ["tile-garden-"],
    blurb: "Match free tiles and clear the whole garden.", color: "#c8e0b8", tags: ["puzzle", "cozy"],
    read(s) {
      const d = s.json("tile-garden-v1") || {};
      // gardens bloomed: one count since endless only (2026-12-27); a save from before it counts as it used to
      const n = typeof d.bloomed === "number" && d.bloomed > 0 ? Math.floor(d.bloomed) : "bloomed" in d ? 0 : s.vals(d.cleared).filter(Boolean).length + s.size(d.daily) + ((d.endless && Number(d.endless.n)) || 0);
      const times = s.vals(d.best).filter((t) => typeof t === "number" && t > 0);
      const g = d.game;
      return {
        stats: [n && `${n} garden${n === 1 ? "" : "s"} bloomed`, times.length && `Fastest ${s.time(Math.min(...times))}`],
        cont: !!(g && !g.won && Array.isArray(g.hist) && g.hist.length),
      };
    },
  },
  {
    id: "fours-company", name: "Four's Company", url: "/fours-company/", img: "img/fours-company.jpg", saves: ["fours-company-"],
    fresh: "2026-12-27T23:45-06:00",   // new puzzles (word-levels)
    blurb: "Find four groups of four.", color: "#f4d1af", tags: ["puzzle"],
    read(s) {
      const all = s.vals(s.json("fours-company-progress-v1"));
      const won = all.filter((g) => g && g.result === "won").length;
      const going = all.some((g) => g && !g.result && ((g.guesses || []).length || (g.solved || []).length));
      return { stats: [won && `${won} solved`], cont: going };
    },
  },
  // MARBLE MACHINE (was Marble Run; reworked 2026-12-31): fix the travelling show wagon's marble machine by tapping the gap
  // parts to turn them; the player's own marbles stream through into the jars. 24 machines on 3 floors. Saves in
  // marblerun.v1 (v: 3): mm.done = { m1: 1, ... }, owned = the marbles kept from the old Marble Run levels (now gone).
  { id: "marble-run", name: "Marble Machine", url: "/marble-run/", img: "img/marble-run.jpg", saves: ["marblerun."], blurb: "Trace the marbles through the travelling show's machine and turn its parts so every colour rolls into its own jar. A new machine every time.", color: "#e0cae7", tags: ["puzzle"], aka: "Marble Run",
    read: (s) => { const d = s.json("marblerun.v1") || {};
      const n = d.v === 4 ? +d.fixed || 0 : d.v === 3 && d.mm && d.mm.done && typeof d.mm.done === "object" ? Object.keys(d.mm.done).length : 0;
      return { stats: [n && `${n} machine${n === 1 ? "" : "s"} fixed`], cont: false }; } },
  // SHUNTING YARD (2026-12-29): fetch freight cars from dead-end sidings and leave others behind until Baba's train
  // matches the station board, then it leaves for town. Endless. Saves in shunting-yard-v1: stats = { "<size>-<diff>":
  // { solved, perfect } } (perfect = on par, the fewest moves; no longer shown since 2026-12-30, no scoring), games = the
  // yard in play for each size and difficulty.
  { id: "shunting-yard", name: "Baba's Rail Yard", url: "/shunting-yard/", img: "img/shunting-yard.jpg", saves: ["shunting-yard-"], blurb: "Fetch the freight cars from the sidings and send Baba's train off to town in the right order.", color: "#bdd8e5", tags: ["puzzle"], aka: "Shunting Yard",
    read: (s) => { const d = s.json("shunting-yard-v1") || {}, st = s.vals(d.stats).filter((x) => x && typeof x === "object");
      const n = st.reduce((a, x) => a + (x.solved | 0), 0);
      return { stats: [n && `${n} trains sent`], cont: s.vals(d.games).some((g) => g && !g.solved && Array.isArray(g.moves) && g.moves.length > 0) }; } },
  // VINE WEAVER (2026-12-30): drag one vine from its pot across a garden trellis, wrapping every peg once (a Hamiltonian
  // path): turn at the knots, end at the bud, no way across a missing slat. Endless (Easy 4x5, Medium 5x6, Hard 6x7). Each
  // finished trellis finds a plant for the Conservatory. Saves in vine-weaver.v1: wins = { diff: n }, best = { diff: ms },
  // games = the trellis in play per difficulty ({ p, path, t, won }); its plants go in the shared plant book plants.found.
  { id: "vine-weaver", name: "Vine Weaver", url: "/vine-weaver/", img: "img/vine-weaver.jpg", saves: ["vine-weaver."], blurb: "Grow one leafy vine across the garden trellis, wrapping every peg once, and find a plant for the Conservatory.", color: "#e8ccb0", tags: ["puzzle"],
    read: (s) => { const d = s.json("vine-weaver.v1") || {}, f = s.json("plants.found"), old = s.json("vine-weaver.found"), n = s.vals(d.wins).reduce((a, x) => a + (x | 0), 0),
      p = f && f.from && typeof f.from === "object" ? s.vals(f.from).filter((g) => g === "vine-weaver").length : Array.isArray(old) ? old.length : 0;
      return { stats: [n && `${n} trellis${n === 1 ? "" : "es"} woven`, p && `${p} plant${p === 1 ? "" : "s"} found`], cont: s.vals(d.games).some((g) => g && !g.won && Array.isArray(g.path) && g.path.length > 1) }; } },
  // RAIN GARDEN (2026-12-29): set down watering cans on a hillside garden; the water runs along the arrows and every
  // flower bed needs exactly its number of drops (Jaime's pick, version A "counting"). Endless. Saves in rain-garden-v1:
  // stats = { "<size>-<diff>": { solved, clean } } (clean = no hints), games = the garden in play for each size and difficulty.
  { id: "rain-garden", name: "Rain Garden", url: "/rain-garden/", img: "img/rain-garden.jpg", saves: ["rain-garden-"], blurb: "Set down the watering cans, follow the water downhill, and give every flower bed exactly the drops it needs.", color: "#c0d8e8", tags: ["puzzle"],
    read: (s) => { const d = s.json("rain-garden-v1") || {}, st = s.vals(d.stats).filter((x) => x && typeof x === "object");
      const n = st.reduce((a, x) => a + (x.solved | 0), 0);
      return { stats: [n && `${n} garden${n === 1 ? "" : "s"} grown`], cont: s.vals(d.games).some((g) => g && !g.solved && Array.isArray(g.cans) && g.cans.length > 0) }; } },
  // DRIP DROP (was RAINDROP RUN; 2026-12-29, the grotto redraw and rename 2026-12-31): set ledges (leaves), gutters, splitters and buckets from the tray into the garden (they never turn),
  // then let it rain: every flower wants exactly one stream, and the lanterns and caterpillars must stay dry. Endless.
  // Saves in raindrop-run-v1: stats = { "<size>-<diff>": { solved, perfect } } (perfect = on the first rain; no longer
  // shown anywhere since 2026-12-30, no scoring), games = the garden in play for each size and difficulty (pl = the pieces placed).
  { id: "raindrop-run", name: "Drip Drop", url: "/raindrop-run/", img: "img/raindrop-run.jpg", saves: ["raindrop-run-"], blurb: "Set the ledges and stone pipes in a dripping cave, then let it drip. Every cave flower wants exactly one stream.", color: "#bfc7e3", tags: ["puzzle"], aka: "Raindrop Run",
    read: (s) => { const d = s.json("raindrop-run-v1") || {}, st = s.vals(d.stats).filter((x) => x && typeof x === "object");
      const n = st.reduce((a, x) => a + (x.solved | 0), 0);
      return { stats: [n && `${n} solved`], cont: s.vals(d.games).some((g) => g && !g.solved && Array.isArray(g.pl) && g.pl.some(Boolean)) }; } },
  // TRENCH LIGHTS (2026-12-29): a bubble shooter in a deep sea trench. Aim a glowing jellyfish lantern, bank it off
  // the rock walls, match three to pop them; lanterns left hanging drop. Rows push down every few shots. Endless
  // generated layouts on Easy, Medium or Hard (the aim guide fades with difficulty); clearing one plays a fish's supper.
  // Saves in trench-lights.save (v1): best = { easy, medium, hard } scores, run = the dive in progress. Sound in trench-lights.sound.
  { id: "trench-lights", name: "Trench Lights", url: "/trench-lights/", img: "img/trench-lights.jpg", saves: ["trench-lights."], blurb: "Aim glowing lanterns in a deep sea trench. Bank off the rock walls, match three, and drop whole clusters into the deep.", color: "#bbcadd", tags: ["action"],
    read: (s) => { const d = s.json("trench-lights.save") || {}, b = d.best && typeof d.best === "object" ? d.best : {};
      const top = Math.max(0, ...["easy", "medium", "hard"].map((k) => (typeof b[k] === "number" ? b[k] : 0)));
      return { stats: [top && `Best ${top.toLocaleString("en-US")}`], cont: !!(d.run && typeof d.run === "object") }; } },
  // PAPER PLANE POST (2026-12-29): fold a paper plane (Dart, Glider or Looper) and flick it across town to post a letter
  // through a friend's open window. Three neighbourhoods of six deliveries. Saves in paperplane.save (v1): best[delivery id]
  // = fewest throws (a delivery is done once it has one; no stars or par since 2026-12-30). Sound in paperplane.sound.
  { id: "paper-plane-post", name: "Paper Plane Post", url: "/paper-plane-post/", img: "img/paper-plane-post.jpg", saves: ["paperplane."], blurb: "Pick a plane, pull back and let go. Ride the wind and post each letter through a friend's open window.", color: "#f1d1bb", tags: ["action"],
    read: (s) => { const d = s.json("paperplane.save") || {}, b = d.best && typeof d.best === "object" ? d.best : {};
      const n = Object.keys(b).filter((k) => typeof b[k] === "number").length;
      return { stats: [n && `${n} of 18 delivered`], cont: n > 0 && n < 18 }; } },
  // TIDE POOLS (2026-12-29): a crab collects every shell among the rock pools and gets back to its home rock;
  // every step the tide rises one and low rocks go under (currents on Medium and Hard). Endless. Saves in tide-pools-v1:
  // stats = { "<size>-<diff>": { solved, par } } (par = home in the fewest steps; no longer shown since 2026-12-30, no
  // scoring), games = the beach in play for each
  // size and difficulty (path = the crab's steps).
  { id: "tide-pools", name: "Tide Pools", url: "/tide-pools/", img: "img/tide-pools.jpg", saves: ["tide-pools-"], blurb: "Every step the tide rises. Plan the crab's route to every shell and back home before the rocks go under.", color: "#e9d6b4", tags: ["puzzle"],
    read: (s) => { const d = s.json("tide-pools-v1") || {}, st = s.vals(d.stats).filter((x) => x && typeof x === "object");
      const n = st.reduce((a, x) => a + (x.solved | 0), 0);
      return { stats: [n && `${n} beach${n === 1 ? "" : "es"} cleared`], cont: s.vals(d.games).some((g) => g && !g.solved && Array.isArray(g.path) && g.path.length > 0) }; } },
  // TURTLE TILT (was SNAIL MAIL, 2026-12-29; the jungle-pond reskin and rename 2027-01-01): tilt the pond and every turtle slides at once,
  // until it bumps into something; get each one onto its own lily pool, and Camel brings a lotus for each. Endless. The folder moved to
  // /turtle-tilt/ (/snail-mail/ redirects); the save moved from snail-mail-v1 to turtle-tilt-v1 (the game copies it on the first visit,
  // so read() looks at the new key and then the old). Saves in turtle-tilt-v1: stats =
  // { "<size>-<diff>": { solved, perfect } } (perfect = on par; no longer shown since 2026-12-30, no scoring), games = the
  // garden in play for each size and difficulty.
  { id: "turtle-tilt", name: "Turtle Tilt", url: "/turtle-tilt/", img: "img/turtle-tilt.jpg", saves: ["turtle-tilt-", "snail-mail-"], blurb: "Tilt the pond and every turtle slides at once. Get each one home to its own lily pool.", color: "#bedfcf", tags: ["puzzle"], aka: "Snail Mail",
    read: (s) => { const d = s.json("turtle-tilt-v1") || s.json("snail-mail-v1") || {}, st = s.vals(d.stats).filter((x) => x && typeof x === "object");
      const n = st.reduce((a, x) => a + (x.solved | 0), 0);
      return { stats: [n && `${n} solved`], cont: s.vals(d.games).some((g) => g && !g.solved && Array.isArray(g.moves) && g.moves.length > 0) }; } },
  // PUDDING & CO. (2026-12-31): dust sugar through stencils, in the right order, until the cake matches the order card.
  // Endless, generated, one answer each. Saves in icing-on-top-v1: stats = { "<size>-<diff>": { solved } }, bestTimes,
  // games = the cake in play for each size and difficulty (layers = the press order).
  { id: "icing-on-top", name: "Pudding & Co.", url: "/icing-on-top/", img: "img/icing-on-top.jpg", saves: ["icing-on-top-"], blurb: "Dust sugar through lace stencils, one layer over the next, until the cake matches the order card.", color: "#e2ccbb", tags: ["puzzle"], aka: "Icing on Top",
    read: (s) => { const d = s.json("icing-on-top-v1") || {}, st = s.vals(d.stats).filter((x) => x && typeof x === "object");
      const n = st.reduce((a, x) => a + (x.solved | 0), 0);
      return { stats: [n && `${n} ${n === 1 ? "cake" : "cakes"} iced`], cont: s.vals(d.games).some((g) => g && !g.solved && Array.isArray(g.layers) && g.layers.length > 0) }; } },
  // WEIGH-IN (2026-12-31): balance scales tip left, right or balance; work out every entrant's weight (all different).
  // Two fairs: Beetles (summer, the default) and Gourds (autumn). Endless, generated, one answer each.
  // Saves in weigh-in-v1: stats = { "<theme>-<diff>": { solved } }, bestTimes, games = the card in play for each.
  { id: "weigh-in", name: "Best in Show", url: "/weigh-in/", img: "img/weigh-in.jpg", saves: ["weigh-in-"], blurb: "Read the balance scales and work out what every prize beetle or giant gourd weighs.", color: "#c7e0b8", tags: ["puzzle"], aka: "Weigh-In",
    read: (s) => { const d = s.json("weigh-in-v1") || {}, st = s.vals(d.stats).filter((x) => x && typeof x === "object");
      const n = st.reduce((a, x) => a + (x.solved | 0), 0);
      return { stats: [n && `${n} weighed in`], cont: s.vals(d.games).some((g) => g && !g.solved && Array.isArray(g.vals) && g.vals.some((v) => v > 0)) }; } },
  // SEATING PLAN (2026-12-30): friends come to dinner, each with a wish (next to, not next to, across from, by the window,
  // by the door, at an end); set out the place cards so every wish comes true. Endless, generated, one answer each.
  // Saves in seating-plan-v1: stats = { "<shape>-<diff>": { solved } }, bestTimes, games = the dinner in play for each.
  { id: "seating-plan", name: "Seating Plan", url: "/seating-plan/", img: "img/seating-plan.jpg", saves: ["seating-plan-"], blurb: "Friends are coming to dinner, and every one has a wish. Set out the place cards so everyone is happy.", color: "#e3d3bb", tags: ["puzzle"],
    read: (s) => { const d = s.json("seating-plan-v1") || {}, st = s.vals(d.stats).filter((x) => x && typeof x === "object");
      const n = st.reduce((a, x) => a + (x.solved | 0), 0);
      return { stats: [n && `${n} ${n === 1 ? "dinner" : "dinners"} served`], cont: s.vals(d.games).some((g) => g && !g.solved && Array.isArray(g.seat) && g.seat.some((f) => f >= 0)) }; } },
  // Pyrotechnics (launched 2027-01-01): a fireworks chain puzzle. Drop shells (Ring, Cross, Willow, Spinner) into the mortars so one match sets off the whole
  // sky; endless, Easy/Medium/Hard and Small/Big. Saves in pyrotechnics-save (the game in progress) and pyrotechnics-best (best times by size and difficulty).
  { id: "pyrotechnics", name: "Pyrotechnics", url: "/pyrotechnics/", img: "img/pyrotechnics.jpg", saves: ["pyrotechnics-"], blurb: "Load every mortar with the right shell so one match sets off the whole sky in a single chain.", color: "#c1c4e1", tags: ["puzzle"],
    read: (s) => { const b = s.json("pyrotechnics-best") || {}, n = Object.keys(b).length, v = s.json("pyrotechnics-save");
      return { stats: [n && `${n} ${n === 1 ? "sky" : "skies"} lit`], cont: !!(v && v.puz) }; } },
  // MUSIC BOX (2026-12-29): pin a tune to a music-box drum from arrow tags (up or down a step, a leap, the same note)
  // and note counts; then the box plays it. Endless. Saves in music-box-v1: stats = { "<size>-<diff>": { solved } },
  // book = the finished tunes (newest first), games = the drum in play for each size and difficulty.
  { id: "music-box", name: "Music Box", url: "/music-box/", img: "img/music-box.jpg", saves: ["music-box-"], blurb: "Pin a tune to the drum from the arrows and the note counts, then wind the key and hear it play.", color: "#c0e1e3", tags: ["puzzle"],
    read: (s) => { const d = s.json("music-box-v1") || {}, st = s.vals(d.stats).filter((x) => x && typeof x === "object");
      const n = st.reduce((a, x) => a + (x.solved | 0), 0), b = Array.isArray(d.book) ? d.book.length : 0;
      return { stats: [n && `${n} solved`, b && `${b} in the tune book`], cont: s.vals(d.games).some((g) => g && !g.solved && Array.isArray(g.hist) && g.hist.length > 0) }; } },
  // CLOCKWORK WORKSHOP (2026-12-29): put gears from the tray on the pegboard's pegs so every clock turns at its
  // own speed, then turn the crank to test. Endless. Saves in clockwork-workshop-v1: stats = { "<size>-<diff>": { solved } },
  // games = the wall in play for each size and difficulty (place = the gear on each peg, hist = undo steps).
  { id: "clockwork-workshop", name: "Clockwork Workshop", url: "/clockwork-workshop/", img: "img/clockwork-workshop.jpg", saves: ["clockwork-workshop-"], blurb: "Put the gears on the pegs so every clock turns at the right speed, then turn the crank.", color: "#e2d6c1", tags: ["puzzle"],
    read: (s) => { const d = s.json("clockwork-workshop-v1") || {}, st = s.vals(d.stats).filter((x) => x && typeof x === "object");
      const n = st.reduce((a, x) => a + (x.solved | 0), 0);
      return { stats: [n && `${n} ${n === 1 ? "wall" : "walls"} finished`], cont: s.vals(d.games).some((g) => g && !g.solved && Array.isArray(g.place) && g.place.some(Boolean)) }; } },
  // MOON DIALS (2026-12-29): pull brass levers to turn the painted rings of the observatory ceiling until every planet
  // sits in its silhouette (Jaime's idea, like an orrery puzzle). Endless. Saves in orbit-cipher-v1: stats = { "<diff>":
  // { solved, perfect } } (keyed "<size>-<diff>" before 2026-12-31), games = the orrery in play for each difficulty.
  { id: "orbit-cipher", name: "Moon Dials", url: "/orbit-cipher/", img: "img/orbit-cipher.jpg", saves: ["orbit-cipher-"], blurb: "Pull the brass levers to turn the painted rings, and line every planet up with its silhouette.", color: "#c9d5e8", tags: ["puzzle"], aka: "Orbit Cipher",
    read: (s) => { const d = s.json("orbit-cipher-v1") || {}, st = s.vals(d.stats).filter((x) => x && typeof x === "object");
      const n = st.reduce((a, x) => a + (x.solved | 0), 0);
      return { stats: [n && `${n} solved`], cont: s.vals(d.games).some((g) => g && !g.solved && Array.isArray(g.presses) && g.presses.length > 0) }; } },
  // STAINED GLASS (2026-12-28): turn mirrors to send sunlight through coloured panes and light every lantern. Endless.
  // Saves in stained-glass-v1: gallery = finished windows, games = the board in play for each size and difficulty.
  { id: "stained-glass", name: "Stained Glass", url: "/stained-glass/", img: "img/stained-glass.jpg", saves: ["stained-glass-"], blurb: "Turn the mirrors, mix the light, and light every lantern in a garden window.", color: "#c8cfea", tags: ["puzzle"],
    read: (s) => { const d = s.json("stained-glass-v1") || {}, n = Array.isArray(d.gallery) ? d.gallery.length : 0, times = s.vals(d.best).filter((t) => t > 0);
      return { stats: [n && `${n} window${n === 1 ? "" : "s"}`, times.length && `Fastest ${s.time(Math.min(...times) / 1000)}`],
        cont: s.vals(d.games).some((g) => g && !g.solved && Array.isArray(g.undo) && g.undo.length > 0) }; } },
  // TRAIL RIDE (2026-12-28): a word ladder up a Western cliff, endless trails. Saves in trailride.v1: stats.rides = trails
  // finished, stats.gold = old gold stars (finished at par; no longer counted or shown since 2026-12-30), trail = the one
  // being ridden (won: true once at the top).
  { id: "trail-ride", name: "Trail Ride", url: "/trail-ride/", img: "img/trail-ride.jpg", saves: ["trailride."], blurb: "Change one letter at a time, every step a real word, and ride Blueberry the pony up the cliff to the sunset lookout.", color: "#edcdb6", tags: ["puzzle"],
    read: (s) => { const d = s.json("trailride.v1"), st = d && d.stats && typeof d.stats === "object" ? d.stats : {}, t = d && d.trail;
      const r = st.rides | 0;
      return { stats: [r && `${r} trail${r === 1 ? "" : "s"}`], cont: !!(t && typeof t === "object" && !t.won && Array.isArray(t.words) && t.words.length > 1) }; } },
  // JAZZ JAM (2026-12-28, hidden until the hub launches it): a calm rhythm game in the museum's Jazz Lounge; Lion plays the
  // double bass. 70 songs. Saves in jazz-jam-v1: best = { songId: { easy, hard } } stars, perfect = { songId: { easy, hard } }.
  { id: "jazz-jam", name: "Jazz Jam", url: "/jazz-jam/", img: "img/jazz-jam.jpg", saves: ["jazz-jam-"], blurb: "Play Lion's double bass with the house band: tap the notes as they slide down the strings, from slow walks to swing, bossa and a waltz.", color: "#c7cde6", tags: ["action", "cozy"],
    read: (s) => { const d = s.json("jazz-jam-v1"), b = d && d.best && typeof d.best === "object" ? Object.values(d.best) : [], p = d && d.perfect && typeof d.perfect === "object" ? Object.values(d.perfect) : [];
      const n = b.filter((x) => x && typeof x === "object" && (x.easy || x.hard)).length, g = p.filter((x) => x && typeof x === "object" && (x.easy || x.hard)).length;
      return { stats: [n && `${n} of 70 songs`, g && `${g} Perfect take${g === 1 ? "" : "s"}`], cont: false }; } },
  // Teatime Sums: was Patchwork Sums (renamed with the Teatime reskin, Jaime 2026-12-23); id and address unchanged
  {
    id: "patchwork-sums", name: "Teatime Sums", url: "/patchwork-sums/", img: "img/patchwork-sums.jpg", saves: ["bento."],
    blurb: "Killer Sudoku at the tea shop counter: make every cage add up to its sum.", color: "#bbddd0", tags: ["puzzle"],
    read(s) {
      // endless only since 2026-12-27 (no ready-made puzzles): counts and best times live in bento.endless per blend
      const ends = s.vals(s.json("bento.endless")).filter((e) => e && typeof e === "object");
      const n = ends.reduce((a, e) => a + (Number(e.n) > 0 ? Number(e.n) : 0), 0), times = ends.map((e) => Number(e.best)).filter((t) => t > 0);
      return {
        stats: [n && `${n} solved`, times.length && `Fastest ${s.time(Math.min(...times))}`],
        cont: s.keys("bento.save-endless-").length > 0,
      };
    },
  },
  {
    id: "little-lagoons", name: "Little Lagoons", url: "/little-lagoons/", img: "img/little-lagoons.jpg", saves: ["little-lagoons-"],
    blurb: "Islands-and-pools logic puzzles.", color: "#b7e1dc", tags: ["puzzle", "cozy"],
    read(s) {
      const d = s.json("little-lagoons-v1") || {};
      const n = s.vals(d.endless).reduce((a, e) => a + (e && Number(e.n) > 0 ? Number(e.n) : 0), 0); // endless only since 2026-12-27 (no ready-made levels)
      const prog = d.prog && typeof d.prog === "object" ? Object.keys(d.prog) : [];
      return { stats: [n && `${n} solved`], cont: prog.some((k) => k.startsWith("endless-")) };
    },
  },
  {
    id: "picross", name: "Pixel Pals", url: "/pixel-pals-picross/", img: "img/picross.jpg", saves: ["pixelpals."], fresh: "2026-12-28T02:00-06:00",   // 31 new smaller puzzles (picross-more)
    blurb: "Fill the grid to reveal a cute picture.", color: "#eed7b5", tags: ["puzzle", "cozy"],
    read(s) {
      const n = s.size(s.json("pixelpals.solved"));
      return { stats: [n && `${n} picture${n === 1 ? "" : "s"}`], cont: s.keys("pixelpals.board.").length > 0 };
    },
  },
  {
    id: "snack-snake", name: "Snack Snake", url: "/snack-snake/", img: "img/snack-snake.jpg", saves: ["snackSnake."],
    blurb: "Gobble snacks, grow long, don't bonk.", color: "#c8e89a", tags: ["action"],
    read(s) {
      const best = Math.max(0, s.num("highScore"), ...s.vals(s.json("snackSnake.best")));
      return { stats: [best && `Best ${best}`] };
    },
  },
  {
    id: "fish-tanks", name: "Fish Tanks", url: "/fish-tanks/", img: "img/fish-tanks.jpg", saves: ["fishtanks."],
    blurb: "Fill the tanks to just the right level.", color: "#c0dde8", tags: ["puzzle", "cozy"],
    read(s) {
      const d = s.json("fishtanks.v1") || {};
      // endless only since 2026-12-27 (no ready-made levels): counts and best times live in d.endless per board
      const ends = s.vals(d.endless).filter((e) => e && typeof e === "object");
      const n = ends.reduce((a, e) => a + (Number(e.n) > 0 ? Number(e.n) : 0), 0), times = ends.map((e) => Number(e.best)).filter((t) => t > 0);
      const prog = d.progress && typeof d.progress === "object" ? Object.keys(d.progress) : [];
      return {
        stats: [n && `${n} solved`, times.length && `Fastest ${s.time(Math.min(...times))}`],
        cont: prog.some((k) => k.startsWith("endless-")),
      };
    },
  },
  {
    id: "noon-and-moon", name: "Noon & Moon", url: "/noon-and-moon/", img: "img/noon-and-moon.jpg", saves: ["sunmoon:"],
    blurb: "Balance suns and moons on the grid.", color: "#f7e9a1", tags: ["puzzle", "cozy"],
    read(s) {
      const d = s.json("sunmoon:v1") || {};
      const n = s.vals(d.endless).reduce((a, c) => a + (Number(c) > 0 ? Number(c) : 0), 0); // endless only since 2026-12-27 (no ready-made sets)
      const times = s.vals(d.best).filter((t) => t > 0);
      return {
        stats: [n && `${n} solved`, times.length && `Fastest ${s.time(Math.min(...times) / 1000)}`],
        cont: s.vals(d.games).some((g) => g && !g.done && (g.time > 0 || (g.hist || []).length > 0)),
      };
    },
  },

  {
    id: "little-constellations", name: "Little Constellations", url: "/little-constellations/", img: "img/little-constellations.jpg", saves: ["hashi-bridges."],
    blurb: "Join the stars into glowing constellations.", color: "#d4c8ea", tags: ["puzzle", "cozy"],
    read(s) {
      const d = s.json("hashi-bridges.v1") || {};
      const n = Array.isArray(d.chart) ? d.chart.length : 0;
      const times = s.vals(d.best).filter((t) => t > 0);
      return {
        stats: [n && `✨ ${n} constellation${n === 1 ? "" : "s"}`, times.length && `Fastest ${s.time(Math.min(...times) / 1000)}`],
        // in progress = an unsolved board with at least one bridge drawn
        cont: s.vals(d.games).some((g) => g && g.solved === false && (!Array.isArray(g.counts) || g.counts.some((c) => c > 0))),
      };
    },
  },

  {
    id: "lantern-festival", name: "Lantern Festival", url: "/lantern-festival/", img: "img/lantern-festival.jpg", saves: ["lantern-festival."],
    blurb: "Hang sleepy lanterns until every square glows.", color: "#f3cfb4", tags: ["puzzle", "cozy"],
    read(s) {
      const d = s.json("lantern-festival.v1") || {};
      const n = +d.wins || 0;
      const times = s.vals(d.best).filter((t) => t > 0);
      return {
        stats: [n && `🏮 ${n} festival${n === 1 ? "" : "s"} lit`, times.length && `Fastest ${s.time(Math.min(...times) / 1000)}`],
        // in progress = an unsolved board with at least one lantern or dot
        cont: s.vals(d.games).some((g) => g && g.solved === false && typeof g.m === "string" && /[12]/.test(g.m)),
      };
    },
  },

  {
    id: "parcel-post", name: "Parcel Post", url: "/parcel-post/", img: "img/parcel-post.jpg", saves: ["parcel-post."],
    blurb: "Wrap the sheet into parcels, one stamp each.", color: "#e9caaf", tags: ["puzzle", "cozy"],
    read(s) {
      const d = s.json("parcel-post.v1") || {};
      // endless only since 2026-12-27: wins counts every sheet ever wrapped (an older save: its sheets, Endless and Daily)
      const n = typeof d.wins === "number" ? d.wins : s.vals(d.solved).reduce((a, l) => a + (Array.isArray(l) ? l.length : Number(l) > 0 ? Number(l) : 0), 0) + s.size(d.daily);
      const times = s.vals(d.best).filter((t) => t > 0);
      return {
        stats: [n && `📦 ${n} sheet${n === 1 ? "" : "s"} wrapped`, times.length && `Fastest ${s.time(Math.min(...times) / 1000)}`],
        // in progress = an unfinished sheet with at least one parcel wrapped
        cont: s.vals(d.games).some((g) => g && g.done === false && Array.isArray(g.parcels) && g.parcels.length > 0),
      };
    },
  },

  {
    id: "big-top-meadow", name: "Big Top Meadow", url: "/big-top-meadow/", img: "img/big-top-meadow.jpg", saves: ["circus-tents."],
    blurb: "Pitch a striped little big-top next to every tree.", color: "#f6e5a2", tags: ["puzzle", "cozy"],
    read(s) {
      const d = s.json("circus-tents.v1") || {};
      const n = s.vals(d.endless).reduce((a, c) => a + (Number(c) > 0 ? Number(c) : 0), 0); // endless only since 2026-12-27 (no ready-made shows)
      const times = s.vals(d.best).filter((t) => t > 0);
      return {
        stats: [n && `🎪 ${n} show${n === 1 ? "" : "s"} pitched`, times.length && `Fastest ${s.time(Math.min(...times) / 1000)}`],
        // in progress = an unfinished board with at least one tent or grass mark
        cont: s.vals(d.games).some((g) => g && g.done === false && typeof g.grid === "string" && /[12]/.test(g.grid)),
      };
    },
  },

  {
    id: "yarn-paws", name: "Yarn Paws", url: "/yarn-paws/", img: "img/yarn-paws.jpg", saves: ["yarn-paws."],
    blurb: "Lead every kitten's yarn home and fill the board.", color: "#ecc6dc", tags: ["puzzle", "cozy"],
    read(s) {
      const d = s.json("yarn-paws.v1") || {};
      const n = +d.wins || 0;
      const times = s.vals(d.best).filter((t) => t > 0);   // endless only since 2026-12-27 (no Levels count)
      return {
        stats: [n && `🧶 ${n} board${n === 1 ? "" : "s"} filled`, times.length && `Fastest ${s.time(Math.min(...times) / 1000)}`],
        // in progress = an unsolved board with at least one yarn drawn
        cont: s.vals(d.games).some((g) => g && g.solved === false && Array.isArray(g.paths) && g.paths.some((a) => Array.isArray(a) && a.length > 1)),
      };
    },
  },

  {
    id: "lets-go-fishing", name: "Let's Go Fishing!", url: "/lets-go-fishing-remake/", img: "img/lets-go-fishing.jpg", saves: ["lets-go-fishing-"],
    blurb: "Cast, hook and reel with a puppy in your boat.", color: "#9fd8dc", tags: ["action", "cozy"],
    read(s) {
      const d = s.json("lets-go-fishing-v1");
      if (!d) return;
      const n = s.size(d.caught);
      return { stats: [n && (n >= 12 ? "All 12 fish ✓" : `🐟 ${n}/12 fish`), d.total && `${d.total} catches`] };
    },
  },


  {
    id: "cozy-kitchen", name: "Cozy Kitchen", url: "/cozy-kitchen/", img: "img/cozy-kitchen.jpg", saves: ["cozyKitchen."],
    blurb: "Crack, mix, bake and decorate with Pepper and Gordon.", color: "#bfe3d2", tags: ["cozy", "action"],
    read(s) {
      const d = s.json("cozyKitchen.v1");
      if (!d || !d.best || typeof d.best !== "object") return;
      let stars = 0, dishes = 0;
      for (const arr of Object.values(d.best)) {
        if (!Array.isArray(arr)) continue;
        const got = arr.reduce((a, n) => a + (Number(n) || 0), 0);
        stars += got;
        if (got > 0) dishes++;
      }
      if (!stars) return;
      return { stats: [`⭐ ${stars}/36 stars`, `${dishes}/4 dishes`] };
    },
  },

  {
    id: "snowfall-stars", name: "Snowfall Stars", url: "/snowfall-stars/", img: "img/snowfall-stars.jpg", saves: ["snowfall-stars."],
    blurb: "Tuck little ice stars into a frosty cabin window.", color: "#c0d4e8", tags: ["puzzle", "cozy"],
    read(s) {
      const d = s.json("snowfall-stars.v1") || {};
      const n = +d.wins || 0;
      const times = s.vals(d.best).filter((t) => t > 0);
      // endless only since 2026-12-27: an old save's numbered or daily windows (not "endless#...") no longer count
      const games = d.games && typeof d.games === "object" ? Object.keys(d.games).filter((k) => k.startsWith("endless#")).map((k) => d.games[k]) : [];
      return {
        stats: [n && `❄️ ${n} window${n === 1 ? "" : "s"} aglow`, times.length && `Fastest ${s.time(Math.min(...times) / 1000)}`],
        // in progress = an unsolved board with at least one star or dot
        cont: games.some((g) => g && g.solved === false && typeof g.m === "string" && /[12]/.test(g.m)),
      };
    },
  },

  {
    id: "sock-drawer", name: "Sock Drawer", url: "/sock-drawer/", img: "img/sock-drawer.jpg", saves: ["sockdrawer."],
    blurb: "Pair up the socks with Tumble the raccoon.", color: "#e0c8ea", tags: ["puzzle", "cozy"],
    read(s) {
      const d = s.json("sockdrawer.v1") || {};
      // endless only since 2026-12-27: wins counts every drawer ever sorted (an older save: Laundry days, Daily and Endless)
      const n = typeof d.wins === "number" ? d.wins : s.size(d.done) + s.size(d.daily)
        + s.vals(d.ends).reduce((t, e) => t + (Array.isArray(e) && Number(e[0]) > 0 ? Number(e[0]) : 0), 0);
      const times = s.vals(d.best).filter((t) => t > 0);
      return {
        stats: [n && `🧦 ${n} drawer${n === 1 ? "" : "s"} sorted`, times.length && `Fastest ${s.time(Math.min(...times) / 1000)}`],
        // in progress = an unfinished puzzle with at least one sock or dot
        cont: s.vals(d.slots).some((g) => g && g.won === false && typeof g.st === "string" && /[12]/.test(g.st)),
      };
    },
  },

  // ---------- new games (2026-12-21): one line each; tile pictures from tools/cards ----------
  { id: "cookie-box", name: "Cookie Box", url: "/cookie-box/", img: "img/cookie-box.jpg", saves: ["cookiebox:"], blurb: "Crack the clues, pack each friend's cookie box just right, and watch them munch!", color: "#f1c5d0", tags: ["puzzle", "cozy"],
    read: (s) => { const d = s.json("cookiebox:v1"), n = d && d.served ? s.vals(d.served).reduce((a, v) => a + (typeof v === "number" ? v : 0), 0) + (d.freeServed || 0) : 0; return { stats: [n && `${n} box${n === 1 ? "" : "es"} packed`] }; } },
  { id: "circuit-trace", name: "Circuit Trace", url: "/circuit-trace/", img: "img/circuit-trace.jpg", saves: ["circuit-trace."], blurb: "Draw a copper trace between each pair of matching pads, filling every square.", color: "#b8e0d8", tags: ["puzzle"],
    read(s) {   // endless only since 2026-12-27 (no Levels count)
      const d = s.json("circuit-trace.v1") || {}, n = +d.wins || 0;
      const times = s.vals(d.best).filter((t) => t > 0);
      return { stats: [n && `${n} board${n === 1 ? "" : "s"} powered`, times.length && `Fastest ${s.time(Math.min(...times) / 1000)}`] };
    } },
  { id: "hamster-tubes", name: "Hamster Tubes", url: "/hamster-tubes/", img: "img/hamster-tubes.jpg", saves: ["hamstertubes:"], blurb: "Turn the play tubes until every hamster house joins the snack bowl.", color: "#c0dce8", tags: ["puzzle", "cozy"],
    // endless only since 2026-12-27: wins counts every puzzle solved (an old save's levels were folded in)
    read: (s) => { const d = s.json("hamstertubes:v1") || {}, n = +d.wins || (d.solved ? s.vals(d.solved).reduce((a, v) => a + (Array.isArray(v) ? v.length : 0), 0) : 0);
      return { stats: [n && `${n} puzzle${n === 1 ? "" : "s"} solved`] }; } },

  // ---------- launched by the hub (2026-12-22) ----------
  { id: "carousel", name: "Merry Rounds", url: "/carousel/", img: "img/carousel.jpg", saves: ["merry-rounds:"], blurb: "Slide the bands and rays of a rainbow carousel until every band is one colour.", color: "#c6d1ec", tags: ["puzzle", "cozy"],
    read(s) {
      const d = s.json("merry-rounds:v2"), n = d && d.endless ? s.vals(d.endless).reduce((a, e) => a + ((e && +e.solved) || 0), 0) : 0;   // endless only since 2026-12-27
      const going = !!(d && d.games && s.vals(d.games).some((g) => g && !g.done && g.hist && g.hist.length));
      return { stats: [n && `${n} solved`], cont: going };
    } },
  // Stuffy Sort (2026-12-23): plushies onto a honey oak bookcase by the rules carved in each shelf; progress: puzzles solved
  { id: "stuffy-sort", name: "Stuffy Sort", url: "/stuffy-sort/", img: "img/stuffy-sort.jpg", saves: ["stuffy-sort-"], blurb: "Tuck every plushie onto the right shelf, following the rules carved into each plank.", color: "#bcdee6", tags: ["puzzle", "cozy"],
    read(s) {
      const d = s.json("stuffy-sort-v1"), n = d && d.count ? s.vals(d.count).reduce((a, v) => a + (+v || 0), 0) : d && d.solved ? s.vals(d.solved).reduce((a, v) => a + (Array.isArray(v) ? v.length : 0), 0) : 0;   // endless count since 2026-12-27 (an unopened old save still has its solved lists)
      return { stats: [n && `${n} solved`] };
    } },
  // Sweet Sleuth (2026-12-23): a chocolate code-breaker at Pudding's shop; progress: boxes guessed, a game in progress
  { id: "sweet-sleuth", name: "Sweet Sleuth", url: "/sweet-sleuth/", img: "img/sweet-sleuth.jpg", saves: ["sweet-sleuth."], blurb: "Work out which chocolates the customer picked, and in what order, from the stars on each box.", color: "#e8d4ba", tags: ["puzzle", "cozy"],
    read(s) {
      const d = s.json("sweet-sleuth.v1"), n = d && d.wins ? s.vals(d.wins).reduce((a, v) => a + (+v || 0), 0) : 0;
      const going = !!(d && d.games && s.vals(d.games).some((g) => g && !g.done && g.guesses && g.guesses.length));
      return { stats: [n && `${n} solved`], cont: going };
    } },
  // the Dress-Up Closet (Jaime, 2026-12-23: cream card, Tumble beside his own hat tiles); progress: friends with a saved outfit
  { id: "dress-up", name: "Dress-Up Closet", url: "/dress-up/", img: "img/dress-up.jpg", saves: ["dressup."], blurb: "Dress the whole cast in hats, scarves and little extras.", color: "#cec8ea", tags: ["cozy"],
    read(s) {
      const w = s.json("cozy.wardrobe"), n = w ? Object.keys(w).filter((k) => k !== "v" && w[k] && Object.keys(w[k]).length).length : 0;
      return { stats: [n && `${n} dressed`] };
    } },
  { id: "kakuro", name: "Dim Sums", url: "/kakuro/", img: "img/kakuro.jpg", saves: ["kakuro."], blurb: "Number crosswords where every run adds up just right, served with dim sum.", color: "#e7c5b6", tags: ["puzzle", "cozy"],
    read(s) {
      // endless only since 2026-12-27: wins counts every puzzle ever solved (an older save: its levels and Endless)
      const w = s.json("kakuro.wins");
      const n = typeof w === "number" ? w : s.size(s.json("kakuro.done")) + s.vals(s.json("kakuro.endless")).reduce((a, e) => a + (e && Number(e.n) > 0 ? Number(e.n) : 0), 0);
      const going = s.keys("kakuro.save-").length > 0;
      return { stats: [n && `${n} solved`], cont: going };
    } },
  // HIVE-FIVE-BEGIN Hive Five (built 2026-12-27, for Han): guess the hidden word in six tries; endless, 4/5/6 letters, Gentle or Hard.
  // Saves in hivefive.v1: found = { 4, 5, 6 } words found, game = the word in progress.
  // HANAGRAMS (2026-12-30, for B): "Petal Swap". A flower of crossing words (Easy: a pinwheel of four 5-letter words,
  // Medium: six 5-letter words, Hard: six 7-letter words) with every letter mixed up inside it. Swap two letters at a
  // time; green = right spot, gold = in a word through that tile, elsewhere. Endless generated flowers, each built
  // backward from its answer with the fewest swaps worked out exactly. Each bloom finds a plant for the Conservatory.
  // Saves in hanagrams-v1: stats = { "<diff>": { bloomed, perfect } }, games = the flower in play per difficulty;
  // its plants go in the shared plant book plants.found (house/js/plant-reward.js).
  { id: "hanagrams", name: "Hanagrams", url: "/hanagrams/", img: "img/hanagrams.jpg", saves: ["hanagrams"], blurb: "Swap the mixed-up letters of a flower of crossing words until every word is right and it blooms.", color: "#cdddb0", tags: ["puzzle"],
    read: (s) => { const d = s.json("hanagrams-v1") || {}, st = s.vals(d.stats).filter((x) => x && typeof x === "object");
      const n = st.reduce((a, x) => a + (x.bloomed | 0), 0);
      return { stats: [n && `${n} flower${n === 1 ? "" : "s"} bloomed`], cont: s.vals(d.games).some((g) => g && !g.solved && Array.isArray(g.path) && g.path.length > 0) }; } },
  { id: "hive-five", name: "Hive Five", url: "/hive-five/", img: "img/hive-five.jpg", saves: ["hivefive."], blurb: "Guess the hidden word in six tries, and help a little bee fill the honeycomb.", color: "#f7e3a1", tags: ["puzzle", "cozy"],
    read: (s) => { const d = s.json("hivefive.v1"), f = d && d.found && typeof d.found === "object" ? s.vals(d.found).reduce((a, b) => a + (+b || 0), 0) : 0;
      return { stats: [f && `${f} word${f === 1 ? "" : "s"} found`], cont: !!(d && d.game && !d.game.done && Array.isArray(d.game.guesses) && d.game.guesses.length) }; } },
  // HIVE-FIVE-END
  { id: "plain-crossword", name: "Comfy Clues", url: "/plain-crossword/", img: "img/plain-crossword.jpg", saves: ["plain-crossword-"], fresh: "2026-12-27T23:45-06:00",   /* new crosswords (word-levels) */
    blurb: "Cozy crosswords with everyday words. No trivia, ever.", color: "#e8cfb5", tags: ["puzzle", "cozy"],
    read(s) {
      const all = s.vals(s.json("plain-crossword-progress-v1"));
      const done = all.filter((p) => p && p.done).length;
      const going = all.some((p) => p && !p.done && p.L && Object.keys(p.L).length);
      return { stats: [done && `${done} solved`], cont: going };
    } },
  { id: "balloon-heights", name: "Lofty", url: "/balloon-heights/", img: "img/balloon-heights.jpg", saves: ["balloonheights:"], blurb: "Fly every balloon at its own height, so each wind gust blows toward the higher one.", color: "#c1e0eb", tags: ["puzzle", "cozy"],
    read(s) {
      // endless only since 2026-12-27: skies flown are counted in wins (an older save not yet opened: its levels and endless skies)
      const d = s.json("balloonheights:v1") || {};
      const n = d.wins != null ? +d.wins || 0 : s.vals(d.solved).reduce((a, v) => a + (Array.isArray(v) ? v.length : 0), 0) + s.vals(d.endless).reduce((a, v) => a + (+v || 0), 0);
      const games = d.games && typeof d.games === "object" ? Object.keys(d.games).filter((k) => k.startsWith("endless-")).map((k) => d.games[k]) : [];
      const going = games.some((g) => g && !g.done && Array.isArray(g.grid) && g.puz && Array.isArray(g.puz.givens) && g.grid.some((v, i) => v && !g.puz.givens[i]));
      return { stats: [n && `${n} flown`], cont: going };
    } },

  // ---------- graduated from Coming soon (Jaime, 2026-12-21): one line each; tile pictures from tools/cards ----------
  // Ducks Ahoy! (was Bath Time, reworked and back on the shelf 2026-12-23; the address stays /bath-time/). Cover buddy: Pip.
  { id: "bath-time", name: "Ducks Ahoy!", url: "/bath-time/", img: "img/bath-time.jpg", saves: ["ducksahoy."], blurb: "Hide your toy boats and rubber duckies, then invite any friend to take turns finding each other's.", color: "#c2d0eb", tags: ["puzzle", "cozy"],
    read: (s) => { const d = s.json("ducksahoy.v1"), r = d && d.rec && typeof d.rec === "object" ? s.vals(d.rec) : [], w = r.reduce((a, v) => a + (v && +v.w || 0), 0);
      return { stats: [w && `${w} win${w === 1 ? "" : "s"}`], cont: !!(d && d.game && d.game.phase && d.game.phase !== "over") }; } },
  // Snug Lunch (launched 2026-12-23; the repo is bento-box locally, the address is /snug-lunch/). Cover buddy: Leelee with an onigiri.
  { id: "snug-lunch", name: "Snug Lunch", url: "/snug-lunch/", img: "img/snug-lunch.jpg", saves: ["bentobox."], fresh: "2026-12-29T08:00-07:00", freshKind: "foods",   /* Vietnamese, Italian and Dessert box lunches (bento-foods) */ blurb: "Fit every food into a friend's lunch box, with no gaps and nothing left over.", color: "#e8cec0", tags: ["puzzle", "cozy"],
    read: (s) => { const d = s.json("bentobox.v1"), n = d && d.done && typeof d.done === "object" ? s.vals(d.done).reduce((a, v) => a + (Array.isArray(v) ? v.length : 0), 0) : 0;
      return { stats: [n && `${n} lunch${n === 1 ? "" : "es"} packed`], cont: !!(d && d.game && Array.isArray(d.game.pieces)) }; } },
  // Beetle Match (launched 2026-12-23). Cover buddy: Mabel with a magnifying glass. Saves in beetlematch.v1: found = beetle ids, game = the patch in progress.
  { id: "beetle-match", name: "Beetle Match", url: "/beetle-match/", img: "img/beetle-match.jpg", saves: ["beetlematch."], blurb: "Peek under the leaves and rocks to find matching beetles, on your own or with a friend.", color: "#c5e0b8", tags: ["puzzle", "cozy"],
    read: (s) => { const d = s.json("beetlematch.v1"), n = d && Array.isArray(d.found) ? d.found.length : 0;
      return { stats: [n && `${n} beetle${n === 1 ? "" : "s"} found`], cont: !!(d && d.game && Array.isArray(d.game.cards)) }; } },
  // STRATA (2026-12-30): a cliff of rock bands at a lantern-lit dig. Tap a group of two or more same rocks and it
  // crumbles; blocks fall and columns close up. Fossil pieces that reach the bottom fly to the fossil book, and a finished
  // skeleton gets its own show. One endless dig (2026-12-31): a new row of rock rises from below every few taps, the era
  // changes every 25 m (Ice Age to Permian) and the dig ends when the rock reaches the top; Easy, Medium or Hard.
  // Saves in strata.v1 (best per difficulty, the dig in progress, the deepest era) and strata.found (the creatures, for the museum).
  { id: "strata", name: "Strata", url: "/strata/", img: "img/strata.jpg", saves: ["strata."], blurb: "Crumble the rock before the rising cliff reaches the top and free the fossils inside, digging ever deeper from a glacier cave through a fern grotto, a sea cliff and a red canyon to the deep Permian bedrock.", color: "#e7c3b1", tags: ["puzzle"],
    read: (s) => { const d = s.json("strata.found"), n = d && d.found && typeof d.found === "object" ? s.vals(d.found).length : 0, v = s.json("strata.v1") || {}, cur = v.cur && typeof v.cur === "object" ? v.cur : {};
      return { stats: [n && `${n} fossil${n === 1 ? "" : "s"} found`], cont: s.vals(cur).some((c) => c && typeof c === "object") }; } },
  // Hoodoo Digs (built 2026-12-27; launched by the hub with its cover, share picture and portfolio card).
  // Saves in hoodoodigs.v1: found = { id: { at, site } }, dig = the wall in progress.
  { id: "hoodoo-digs", name: "Hoodoo Digs", url: "/hoodoo-digs/", img: "img/hoodoo-digs.jpg", saves: ["hoodoodigs."], blurb: "Dig dinosaur bones, fossils and lost treasures out of the badlands rock, then brush them clean for your collection. Mind the wobble!", color: "#bbdee7", tags: ["puzzle"],
    read: (s) => { const d = s.json("hoodoodigs.v1"), n = d && d.found && typeof d.found === "object" ? s.vals(d.found).length : 0;
      return { stats: [n && `${n} find${n === 1 ? "" : "s"}`], cont: !!(d && d.dig && typeof d.dig === "object") }; } },
  // Roly Poly Lanes (launched 2026-12-24). Cover buddy: Cheese in a coral bow tie. Saves in roly-poly-lanes.v1: best = top score, games = games finished, game = the one in progress.
  { id: "roly-poly-lanes", name: "Roly Poly Lanes", url: "/roly-poly-lanes/", img: "img/roly-poly-lanes.jpg", saves: ["roly-poly-lanes."], blurb: "Pull back, swing forward and roll: trick lanes with ramps, bumpers and sliding pins, each a little puzzle to clear.", color: "#b8cdea", tags: ["cozy", "action"],
    // trick lanes: lanes cleared in the first world (trick.best.alley holds fewest balls per lane, 0 = not yet). Old
    // ten-frame saves (best, game) are simply not shown; ?classic=1 still reads them.
    read: (s) => { const d = s.json("roly-poly-lanes.v1"), t = d && d.trick && typeof d.trick === "object" && d.trick.best && typeof d.trick.best === "object" ? d.trick.best.alley : null,
        n = Array.isArray(t) ? t.filter((x) => typeof x === "number" && x > 0).length : 0, all = Array.isArray(t) ? Math.max(t.length, 9) : 9;
      return { stats: [n > 0 && `${n} of ${all} lanes cleared`] }; } },
  // Teeny Golf (launched 2026-12-24). Cover buddy: Capy in his golf-ball hat with a putter. Saves in teeny-golf.v1: worlds[id] = { at: next hole, best: lowest total, cur: the ball mid-hole }, nine holes a world.
  { id: "teeny-golf", name: "Teeny Golf", url: "/teeny-golf/", img: "img/teeny-golf.jpg", saves: ["teeny-golf."], blurb: "Pull back to aim and let go to putt, round twenty-two cozy worlds with a friend to hold the flag.", color: "#c2e0b8", tags: ["cozy", "action"],
    read: (s) => { const d = s.json("teeny-golf.v1"), ws = d && d.worlds && typeof d.worlds === "object" ? s.vals(d.worlds).filter((w) => w && typeof w === "object") : [];
      const n = ws.filter((w) => typeof w.best === "number").length;
      return { stats: [n && `${n} world${n === 1 ? "" : "s"} done`], cont: ws.some((w) => (w.at > 0 && w.at < 9) || !!w.cur) }; } },
  // Little Pinball (launched 2026-12-24). Cover buddy: Luigi with a pinball and a star (the cover only; there's no host in the game). Saves in little-pinball.v1: best = top score.
  { id: "little-pinball", name: "Little Pinball", url: "/little-pinball/", img: "img/little-pinball.jpg", saves: ["little-pinball."], blurb: "A cozy classic pinball table: flip the ball round the lanes, light every goal and win the big show.", color: "#f0c8c2", tags: ["cozy", "action"],
    read: (s) => { const d = s.json("little-pinball.v1"), b = d && typeof d.best === "number" && d.best > 0 ? d.best : 0;
      return { stats: [b && `Best ${b.toLocaleString("en")}`] }; } },
  // Bonk-a-Clown (launched 2026-12-24). Snowball the white pig's booth (he took over from Lenteja, Jaime, 2026-12-24; his home is still Lofty): he is on the cover and on the game's cards in a party hat, holding a booth ball. Saves in bonk-a-clown.v1: best = top score, game = the one in progress.
  { id: "bonk-a-clown", name: "Bonk-a-Clown", url: "/bonk-a-clown/", img: "img/bonk-a-clown.jpg", saves: ["bonk-a-clown.", "tip-top-clowns."], blurb: "Step up to Snowball's booth: pull back, swing forward and bonk the clowns off their shelves before the clock runs out.", color: "#b7e1dd", tags: ["cozy", "action"],
    read: (s) => { const d = s.json("bonk-a-clown.v1"), b = d && typeof d.best === "number" && d.best > 0 ? d.best : 0;
      return { stats: [b && `Best ${b.toLocaleString("en")}`], cont: !!(d && d.game && typeof d.game === "object") }; } },
  // Juice Junction (launched 2026-12-31): a juice-stand rush. Tap the tubes to turn them, lead red, yellow and blue juice to
  // thirsty gophers (touching juices mix: orange, green, purple; three mixed is sludge), before they get grumpy. Landscape.
  // Saves in juice-junction-v1: best (most cups served), games (runs played).
  { id: "juice-junction", name: "Juice Junction", url: "/juice-junction/", img: "img/juice-junction.jpg", saves: ["juice-junction-"], blurb: "Turn the tubes to pour red, yellow and blue juice to thirsty gophers. Mix two for orange, green or purple, and dodge the sludge.", color: "#e3e8ba", tags: ["cozy", "action"],
    read: (s) => { const d = s.json("juice-junction-v1"), b = d && typeof d.best === "number" && d.best > 0 ? d.best : 0;
      return { stats: [b && `Best ${b} cups`] }; } },
  // Spot of Tea (launched 2026-12-25). Rosie's tea shop after hours; Lenteja lives here, and is on the cover in her strawberry hat and flower neckerchief. Saves in spotoftea.v1: count = shops tidied, cur = the shop in progress.
  { id: "spot-of-tea", name: "Spot of Tea", url: "/spot-of-tea/", img: "img/spot-of-tea.jpg", saves: ["spotoftea."], blurb: "Rosie's tea shop is in a muddle: spot what changed between the two pictures and tap it back into place.", color: "#d4e0b8", tags: ["puzzle", "cozy"],
    read: (s) => { const d = s.json("spotoftea.v1"), n = d && typeof d.count === "number" && d.count > 0 ? Math.floor(d.count) : 0;
      return { stats: [n && `${n} shop${n === 1 ? "" : "s"} tidied`], cont: !!(d && d.cur && typeof d.cur === "object") }; } },
  // The Usual, Please (launched 2026-12-25). Rosie keeps the tea counter in her Strawberry patch, and is on the cover. Saves in theusual.v1: served = cups served, runs.shop = the eight in progress (i = cups done; endless only since 2026-12-27, older saves had runs.day / runs.slow).
  // JUST A SPLASH (2026-12-29): the classic water-jug puzzle at a tea shop counter. A friend orders an exact number of
  // cups; fill unmarked jugs from the tap, pour one into another (until it's full or the other is empty) and tip them
  // out, until one holds exactly the order (Master: two orders in two jugs). Endless, Easy/Medium/Hard/Master. Saves in
  // just-a-splash-v1: stats = { "<diff>": { served, fewest } } (fewest = served in the fewest pours), games = the order
  // in play for each difficulty.
  { id: "just-a-splash", name: "Just a Splash", url: "/just-a-splash/", img: "img/just-a-splash.jpg", saves: ["just-a-splash-"], blurb: "Fill, pour and tip out unmarked jugs to serve exactly what each friend orders at the tea shop counter.", color: "#c1e3b5", tags: ["puzzle"],
    read: (s) => { const d = s.json("just-a-splash-v1") || {}, st = s.vals(d.stats).filter((x) => x && typeof x === "object");
      const n = st.reduce((a, x) => a + (x.served | 0), 0);
      return { stats: [n && `${n} served`], cont: s.vals(d.games).some((g) => g && !g.solved && Array.isArray(g.path) && g.path.length > 0) }; } },
  { id: "the-usual", name: "The Usual, Please", url: "/the-usual/", img: "img/the-usual.jpg", saves: ["theusual."], blurb: "Find each friend's favourite tea tin on Rosie's shelf of look-alikes, then scoop, pour and steep.", color: "#f2dea6", tags: ["puzzle", "cozy"],
    read: (s) => { const d = s.json("theusual.v1"), n = d && typeof d.served === "number" && d.served > 0 ? Math.floor(d.served) : 0, r = d && d.runs && typeof d.runs === "object" ? d.runs : {};
      return { stats: [n && `${n} cup${n === 1 ? "" : "s"} served`], cont: [r.shop, r.day, r.slow].some((x) => x && typeof x === "object" && x.i % 8 > 0) }; } },
  // Mole Pop (launched 2026-12-25). Moles pop up in a garden by the windmill; Daisy pops up too, with her carrot, and is the one
  // NOT to pop. No visiting friend in the game (Jaime, 2026-12-25). Cover buddy: Hazel in her own sun hat and the closet's
  // butter flower neckerchief, holding a little watering can. Saves in molepop.v1: best = top score, cur = the round in progress.
  { id: "mole-pop", name: "Mole Pop", url: "/mole-pop/", img: "img/mole-pop.jpg", saves: ["molepop."], blurb: "Moles keep popping up in the garden by the windmill: tap them before they duck, and leave Daisy be.", color: "#cae3b5", tags: ["cozy", "action"],
    read: (s) => { const d = s.json("molepop.v1"), b = d && typeof d.best === "number" && d.best > 0 ? d.best : 0;
      return { stats: [b && `Best ${b.toLocaleString("en")}`], cont: !!(d && d.cur && typeof d.cur === "object") }; } },
  // Pocket Parlour (billiards; built 2026-12-26, launched 2026-12-27 on Jaime's yes). A cozy billiards table
  // in Pepper's parlour: Clear the table (a little rack of 6 or the full 15) and twelve trick shots. Pepper hosts and is the cover
  // buddy, with a cue held upright. Saves in billiards.v1: best = { r6, r15: fewest shots }, done[shot id] = 1 (since 2026-12-30, no stars; an old save's
  // stars[shot id] = 1..3 still count as done), cur = the table in progress.
  { id: "billiards", name: "Pocket Parlour", url: "/billiards/", img: "img/billiards.jpg", saves: ["billiards."], blurb: "Pull back, let go and clear the table at your own pace in Pepper's cozy parlour, or try a dozen gentle trick shots.", color: "#b8e0dc", tags: ["cozy", "action"],
    read: (s) => { const d = s.json("billiards.v1"), ids = new Set();
      if (d && d.stars && typeof d.stars === "object") for (const k in d.stars) if ([1, 2, 3].includes(d.stars[k])) ids.add(k);
      if (d && d.done && typeof d.done === "object") for (const k in d.done) if (d.done[k] === 1) ids.add(k);
      const st = ids.size;
      const b = d && d.best && typeof d.best === "object" ? d.best.r15 : 0;
      return { stats: [typeof b === "number" && b > 0 && `Best ${b} shots`, st && `${st} trick shot${st === 1 ? "" : "s"}`], cont: !!(d && d.cur && typeof d.cur === "object") }; } },
  // Toot Toot Rally (kart racing; at the town's Speedway since 2026-12-25, on the games list since 2026-12-28 so nobody
  // browsing the List misses it). No ARCADE_PLACE: its home in the town is the Speedway (town.js SPEED), not a place.
  // Cover buddy: Skunky, who drives the Cookie Tin, waving a chequered flag. Saves: cozy.racer.best = { track id: best
  // seconds }, cozy.racer.cups = { racer id: { cup id: { gold, silver, bronze } } }, cozy.tootle-rally = settings.
  { id: "racer", name: "Toot Toot Rally", url: "/racer/", img: "img/racer.jpg", saves: ["cozy.racer.", "cozy.tootle-rally"], blurb: "Race karts against the whole gang, from a dessert mountain to the moon. Drift round the bends, grab items and win a Grand Prix cup.", color: "#f0cbc2", tags: ["action"],
    read: (s) => { const b = s.json("cozy.racer.best"), c = s.json("cozy.racer.cups"); s.json("cozy.tootle-rally");
      const n = b && typeof b === "object" ? s.vals(b).filter((v) => typeof v === "number" && v > 0).length : 0, gold = new Set();
      if (c && typeof c === "object") s.vals(c).forEach((r) => { if (r && typeof r === "object") Object.keys(r).forEach((k) => { if (r[k] && typeof r[k] === "object" && +r[k].gold > 0) gold.add(k); }); });
      return { stats: [n && `${n} track${n === 1 ? "" : "s"} raced`, gold.size && `${gold.size} gold cup${gold.size === 1 ? "" : "s"}`] }; } },
  { id: "cake-stacks", name: "Cake Stacks", url: "/cake-stacks/", img: "img/cake-stacks.jpg", saves: ["cakestacks:"], blurb: "Stack the cakes so every customer sees just the right number.", color: "#f4e9a9", tags: ["puzzle"],
    read(s) {   // endless only since 2026-12-27: puzzles served are counted in wins (an older save not yet opened: its orders and endless ones)
      const d = s.json("cakestacks:v1") || {};
      const n = d.wins != null ? +d.wins || 0 : s.vals(d.solved).reduce((a, v) => a + (Array.isArray(v) ? v.length : 0), 0) + s.vals(d.endless).reduce((a, v) => a + (+v || 0), 0);
      return { stats: [n && `${n} order${n === 1 ? "" : "s"} served`] };
    } },
  { id: "masyu", name: "Breezy Blimp", url: "/masyu/", img: "img/masyu.jpg", saves: ["masyu-"], blurb: "Fly one loop through every cloud.", color: "#c5cded", tags: ["puzzle"],
    read: (s) => (s.json("masyu-v1"), { stats: [] }) },
  { id: "slitherlink", name: "Choo-Choo Circuit", url: "/slitherlink/", img: "img/slitherlink.jpg", saves: ["slitherlink:"], blurb: "Lay one loop of track around the numbers.", color: "#b8e0d1", tags: ["puzzle"],
    // endless only since 2026-12-27: wins counts every puzzle solved (an old save's numbered ones were folded in)
    read: (s) => { const d = s.json("slitherlink:v1") || {}, n = +d.wins || (d.solved ? s.vals(d.solved).reduce((a, v) => a + (Array.isArray(v) ? v.length : 0), 0) : 0);
      return { stats: [n && `${n} puzzle${n === 1 ? "" : "s"} solved`] }; } },
  { id: "crossroads", name: "Stampede", url: "/crossroads/", img: "img/crossroads.jpg", saves: ["crossroads:"], blurb: "Tap the galloping horses to stop and go, and keep the ranch crossing safe.", color: "#e5d9bd", tags: ["action"], aka: "Beep Beep Crossing",
    read: (s) => { const d = s.json("crossroads:v1"), b = d && d.bests ? Math.max(0, ...s.vals(d.bests).filter((x) => typeof x === "number")) : 0; return { stats: [b && `Best ${b}`] }; } },
  { id: "galaxies", name: "Many Monsters", url: "/galaxies/", img: "img/galaxies.jpg", saves: ["galaxies:"], blurb: "Split the board into grinning imps that match when spun round.", color: "#bfc4e3", tags: ["puzzle"],
    // endless only since 2026-12-27: wins counts every puzzle solved (an old save's numbered ones were folded in)
    read: (s) => { const d = s.json("galaxies:v1") || {}, n = +d.wins || (d.solved ? s.vals(d.solved).reduce((a, v) => a + (Array.isArray(v) ? v.length : 0), 0) : 0);
      return { stats: [n && `${n} puzzle${n === 1 ? "" : "s"} solved`] }; } },
  { id: "balance", name: "Wobble Rock", url: "/balance/", img: "img/balance.jpg", saves: ["balance:"], fresh: "2026-12-28T01:30-06:00",   /* Tricky stones chapter (wobble-hard) */ blurb: "Stack the stones on the stone heads in the sea and hold steady.", color: "#bfe3da", tags: ["action"],
    read: (s) => (s.json("balance:v1"), { stats: [] }) },
  { id: "toy-box", name: "Tiki Getaway", url: "/toy-box/", img: "img/toy-box.jpg", saves: ["toy-box-"], blurb: "Slide the carved blocks so the fierce little tiki mask can make its getaway.", color: "#c4dcbc", tags: ["puzzle"],
    read: (s) => (s.json("toy-box-v1"), { stats: [] }) },
  // ---------- coming soon ----------
];

// Sort the shelf by ARCADE_ORDER (coming-soon games last). Array sort is stable, so ties keep written order.
(function () {
  const rank = (g) => {
    if (g.soon) return 2000;
    const i = window.ARCADE_ORDER.indexOf(g.id);
    return i < 0 ? 1000 : i;
  };
  window.ARCADE_GAMES.sort((a, b) => rank(a) - rank(b));
})();
