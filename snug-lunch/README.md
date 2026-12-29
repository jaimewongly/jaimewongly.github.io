# Snug Lunch

A cozy, untimed packing puzzle for the Cozy Arcade. A friend from the cast asks for a lunch, and you fit every food into the box: drag foods in from the tray, tap to turn them, and fill every square with nothing left over. Foods can't cross the little walls between compartments.

- **The lunch picker:** a button for each kind of lunch at the top, Easy / Medium / Hard under it, then the picked lunch with its Pack button, and who you are packing for below.
- **Eleven kinds of lunch, every one endless:** Bento, Comfort food, Fair food, Breakfast, Picnic, Korean BBQ, Dim Sum, Taco night, Vietnamese, Italian and the Dessert box (added 2026-12-28). Each lunch has three chips, **Easy, Medium and Hard**, each its own endless run inside one part of the old twenty-box ramp (Easy: the little boxes, Hard: the big ones), with its own count and its own box in progress. A band's first boxes walk up its steps, then each box picks one of them, so it never gets harder past the band. The foods take turns too, so every food the artist drew keeps turning up.
- **The menu** (`menu.html`, the book button): every food drawn large, lunch by lunch, with each lunch's own little packed box and how many you've packed.
- **Who you pack for:** pick a friend from the whole cast, or "Surprise me". They wear their closet outfit, and when the box is full they say thank you in one of two long win shows (tap to skip). Each friend you've packed for gets a polaroid on the string at the top.
- Hint, Undo and Unpack are always there. No timers, no streaks and no wrong answers. Progress saves on the device and it plays offline.

On a phone the food you're holding sits above your finger (there's a setting to turn that off). A second finger, the R key or the mouse wheel turns a held food. Keyboard: Tab to a food, Enter to pick it up, arrows to move, R to turn, Enter to put it down.

## Files
- `js/puzzle.js`: the food shapes, the boxes, the level maker (tiles a box, then shuffles the pieces) and the solver. No drawing.
- `js/pool.js`: the boxes, baked once from `puzzle.js` (`PZ._make`), a pool for each step of each lunch's ramp, so a big box never makes a phone wait. Each is stored as its answer and checked again as it opens; the tray order and turns are shuffled fresh every time.
- `js/levels.js`: the old 120 fixed boxes, kept only as a fallback if a pool step can't open.
- `js/menu.js`, `css/menu.css`: the house menu page kit (as in Cookie Box and Sweet Sleuth); `js/menu-foods.js`: one line about each food.
- `js/art.js`: reads the food drawings from `art/foods.json` and draws the box frames (from `art/boxes`, or in the same style for other sizes and shapes).
- `js/game.js`: the game. `js/wins.js`: the two win shows. `js/sound.js`: soft sounds made in code.
- `js/friends.js`: drawings of a few friends for when the cast file can't load. The cast comes from the Dress-up Closet's `visit.js`.
- `art/`: the food art and box frames, one folder per kind of lunch. `art/all.json` bundles every drawing into one file so it loads in one go: run `python tools/bundle_art.py` after copying new art in.
- `tools/check.html`: open it in a browser to check that every box in the pool (and every old fixed box) can be packed.
- `tools/new_foods.py`: draws the Vietnamese, Italian and Dessert box foods (art/viet, art/italian, art/dessert) and lists them in art/foods.json. Every food wears one house face (the old foods' exact eyes, cheeks and mouth). **Snug Lunch foods are always seen top-down**, like every live box food: cake slices show their top as a wedge, drinks the top of the cup, rolls and eclairs lie flat. The side-view cake slices in `house/js/props.js` stay props for rooms and other games. Run bundle_art.py after it.
- `tools/sheet.html`: a contact sheet of every food, large and at in-game size (`?packs=viet,italian`, `?ids=pho,banh-mi`), for art reviews.
