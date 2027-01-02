# Drawing the cast, outfits and common props

The cast is locked in for the long term. Every friend must look the same, at the same size, everywhere. The
same common item (a strawberry, a teacup) must look the same everywhere too.

## The cast: where the drawings come from

- **`dress-up/js/cast.js` is the source of every friend's drawing**, with swappable colours as tokens (`@name@`)
  and swappable parts as markers (`@HAT@`, `@ITEM@`, `@NECK@`, `@OUTFIT@`). It is generated, never edited by hand:
  1. `dress-up/tools/gen.html` draws each friend from their home game's own code (new friends from a
     `tools/<friend>-spec.js`, like `blueberry-spec.js`);
  2. dump its DOM with headless Edge or Chrome, then `python dress-up/tools/build_cast.py gen.dom`.
- `dress-up/js/closet.js` holds the friends list (names, home games) and each friend's pieces and fits.
- `python dress-up/tools/build_visit.py` rebuilds `dress-up/js/visit.js` (`window.COZY_VISIT`), which other
  pages use to draw visiting friends in the player's outfit. Run it after any change to cast.js or closet.js.
  Every page loads `../dress-up/js/visit.js` itself (the pizzeria too, on every host); never copy it into a game.
- Room plushie spots read every plushie in `house/js/plushies.js` via `R.plushOptions(lead)` (`arcade/js/rooms.js`);
  never hand-pick a list. `tools/merge_helper.py` runs `friends.py` as a WARN when a branch touches cast files.
- **Never draw a cast friend from scratch** in a game. Load `../dress-up/js/visit.js`, or for a few fixed friends,
  bake their usual look with a small bake tool in the game's `tools/` (Bath Time's `bake-friends.html`).
- Names are fixed; take them from `closet.js`. Check `tools/smoke/friends.py` after any change.
- **Visiting friends wear their closet outfits (Jaime's rule, 2026-12-29).** Any game where friends come by
  (customers, guests, players, a visitor at the counter) draws them live through `visit.js` in the outfit the player
  picked in the Dress-Up Closet. A baked usual look is only a stand-in until visit.js loads (Beetle Match and Snug
  Lunch do this). Just a Splash first shipped with baked looks only, and Jaime noticed.
- **Retired friends: never use them in new work.** **Mochi**, the orange cat, retired 2026-12-24 (Jaime prefers Luigi): use Luigi or Lenteja instead. Old files and tools may still mention Mochi for old saves; that's not a sign she's in the cast. (A new golf world nearly shipped with her as caddie on 2026-12-29.)

## Size and shape (the house body)

- Every friend stands the **house body size, measured from the feet to the top of the head** (not hats, ears tips
  or props). The body is drawn in a 200-unit-wide box, viewBox `0 -40 200 290`, with the body on the centre line
  x = 100 and the feet as the anchor.
- **Check by measuring:** render the sheet and measure each head's width at the cheek row. House size is 114 to 118
  px on the 1440 px sheet (`arcade/tools/covers/newfriends.html`). More than about 4% off: rescale from the feet
  (Hazel's and Skunky's original art needs `translate(100 244) scale(1.16) translate(-100 -244)`).
- Round belly patch: a circle at (100, 204), r 24, a light tint of the fur. Short straight arms, round paws, a
  "ta-da" pose. Tall-oval eyes (rx 5.33, ry 10.4 in 200-wide art) with cream rings (#fffaf2, rx 8, ry 13), pink
  cheeks #ffb0c0, one #7a4e32 outline at about 2% of height. Things held in the right paw, tails curl right.
- **Place by the anchor, never by the bounding box** (`getBBox` includes the tail). Keep viewBoxes symmetric about
  the body line and let tails overflow. Quick check: a vertical line through the card's middle passes through the
  nose and between the feet.
- **Never clipped:** face circles show head and shoulders; nothing on or above the head touches the rim (tails may
  be cut). Use `COZY_VISIT.portrait(id)`. Check every closet option with `bath-time/tools/clip-check.html`.
- **SVG ids unique per drawing** (a running counter, prefixed: `hk-`, `cast-`, `win-`, or the game's short name).
  Shared ids make chin lines and paws vanish when two friends are on one page.

## Outfits (the Dress-Up Closet)

How to draw and fit a garment (anchors, layers, the favourites, the anatomy checklist): [clothes.md](clothes.md).

The formula: pieces each friend already wears, in new solid colours; patterns only where a game already draws
them. Saves go to the shared key `cozy.wardrobe`. A new shared hat, glasses or held item must be checked on every
friend on one sheet (`dress-up/tools/sheet.html`, `check-tiles.html`); a hat that hides the eyes or the thing that
makes the animal recognisable is skipped for that friend.

## Changing a friend

Fix the drawing at its source, rebuild cast.js and visit.js, then every place that bakes a copy:
covers and share pictures, arcade peekers and party pictures (`arcade/js/side-peek.js`, `arcade/img/friends/`),
Stuffy Sort's plushie, the Cookie Box and Sweet Sleuth shop pictures, Sunny Slice's copy of visit.js
(`sunny-slice-pizzeria/js/`). The handbook's `cast.md` lists every place each friend appears.

## A new cast member

Follow the handbook checklist `checklists/new-cast-member.md` (mock beside three friends, Jaime picks the name,
closet, visits, the four Polaroid strips, Stuffy Sort, arcade roster, notice paper). Then `friends.py`.

## The shared prop collection: `house/js/props.js`

- **One best drawing per common item** (food, plants, teacups, gems, books, furniture, snowmen). Gallery:
  `house/props.html`.
- Before drawing a common item, look there. If it's there, use it:

      HOUSE_PROPS.svg(name, { x, y, size, variant, line })   // an SVG <g>, base point at (x, y)
      HOUSE_PROPS.image(name, opts)                           // a cached Image for canvas games
      HOUSE_PROPS.names(), HOUSE_PROPS.info(name)

- If it isn't there, **draw it into props.js** (its 40 x 40 box, standing on its base point, flat fills, the one
  outline, no faces on objects, no circle-blob foliage, never pure white), not into one game or room.
- Adopting props.js in an existing game is done one game at a time, with a smoke run each.
- **Group files (2026-12-31):** props.js holds the core (svg/image/night/palette) and the first props; the 33 room,
  kitchen and night-patch props (books, clocks, fireplace, armchair, sofa, rugs, ghost, jack-o-lantern, fence, shed,
  ovens...) live in `house/js/props-more.js`, so games that don't draw them don't download them. A game that adopts
  one loads `../house/js/props-more.js` after props.js (with a `?v=` tag, and in its sw.js SHELL), or copies the
  function in. A new batch of props can be a new `house/js/props-<group>.js` the same way. `python tools/check_props.py`
  fails a page that draws a prop from a file it doesn't load (merge_helper runs it) and warns on a page loading a
  prop file it never draws from.
- Shapes props.js doesn't have yet: star, sparkle, heart and flower come from `house/js/house-icons.js`; clouds are
  Wobble Rock's (one bumpy shape, flat bottom); sun and moon are Noon & Moon's; the mole is Carrot Patch's;
  cookies are Cookie Box's; fruit is Tile Garden's.
- **Snug Lunch foods are always seen top-down** (Jaime, 2026-12-28): a cake slice shows its top as a wedge, a drink
  the top of its cup, rolls, eclairs and cannoli lie flat. A side-view prop in props.js stays a prop; it is never
  copied into the lunch box. Each Snug Lunch food wears one house face, the old foods' exact face.

## Every art report

Puts the new drawing side by side with its nearest existing relative (a props.js item or a cast friend) at the
same size, so mismatched eyes, outline weight or style show at a glance. See [art-review.md](art-review.md).
