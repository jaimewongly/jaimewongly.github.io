# Let's Go Fishing!

A cozy fishing game for the browser, made with plain HTML, CSS and JavaScript (no libraries, no image files:
every picture is drawn in code as SVG, and every sound is made live with Web Audio).

It's a remake of my early Unity game [Let's Go Fishing!](https://github.com/jaimewongly/lets-go-fishing),
where you fish from a little boat with a pet on board. This version keeps that idea and adds a lot more:
a reel mini-game, 12 lake fish with rarities, a fish tank and a Fishdex. The boat pets are my own dogs
(and my best friend's) drawn as chibis.

**Play it here: https://jaimewongly.github.io/lets-go-fishing-remake/**

## How to play

1. **Cast:** hold the big button (or the lake, or Space). A power bar swings; let go to throw. Farther out
   is deeper water, with rarer fish.
2. **Wait:** fish swim up to your hook. Little twitches of the bobber are just nibbles.
3. **Hook it:** when the bobber dips under and a **!** pops up, tap right away. Tap too soon and you scare it off.
4. **Reel:** the fish darts back and forth along the bar, struggling and then resting (the rhythm from the
   original game). Hold to push the green zone right, let go to let it drift left. Keep the fish in the
   green to fill the Catch bar before it empties.
5. **Collect:** every catch goes into your **fish tank**, where they swim around, and into the **Fishdex**,
   which tracks your biggest of each.

Keys: Space / Enter to cast, hook and reel · T fish tank · P swap pet · M sound · H help · Esc closes.

## Boat pets

| Pet | Perk |
| --- | --- |
| Sheba, a tricolour Sheltie | **Herder:** the green reel zone is a bit bigger. |
| Jessie, a tricolour Papillon | **Big Ears:** hears a bite coming and gives an early "?" warning. |
| Oscar, a scruffy Shih Tzu × Peke | **Lucky Mop:** rare and legendary fish bite more often. |

## Fish

Common: Minnow, Bluegill, Yellow Perch (and the Old Boot) · Uncommon: Largemouth Bass, Catfish, Rainbow Trout ·
Rare: Walleye, Northern Pike, Golden Trout · Legendary: Lake Sturgeon, Oarfish.

## Day, night and requests

- The lake's clock moves on every few casts: dawn, day, dusk and night. Trout like dawn, Walleye and Pike like
  dusk, Catfish like the night, and the Oarfish only rises after dark. The Fishdex shows each fish's best time.
- Now and then your dog's bubble shows a fish: catch that one for a **treat bone**.
- Spend bones on **tank decorations** (a treasure chest, a sandcastle, a bubbling diver's helmet). Coral unlocks
  once you've caught 3 kinds.

## Made with

- `js/art.js`: the fish, dogs, boat and bobber in a flat chibi style (one warm-brown outline, dot eyes, pink cheeks)
- `js/scene.js`: the lake background
- `js/sounds.js`: plops, splashes, reel clicks, catch jingles and a yip for each pup, all synthesized
- `js/game.js`: the game itself
- `dev/`: the style sheet and share-image pages used while designing

Progress (your fish, records, pet and sound setting) is saved in your browser's local storage.
