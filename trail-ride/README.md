# Trail Ride

A word ladder up a Western cliff. Turn the start word (at the ranch) into the goal word (at the sunset lookout) by
changing one letter at a time; every step must be a real word. Endless: every trail is made fresh, with no levels,
no daily and no streaks. In the Book Nook with the other word games.

- **The top:** word length 3, 4 or 5, and the trail: Easy (par 3), Medium (par 4 to 5), Hard (par 6 to 7). There is
  no trail picker screen (2026-12-30): the pills stay above the cliff while you ride, and a tap opens that kind's own
  trail just where you left it, or a fresh one. New rides out on a fresh trail (asking first if you've made steps).
- **Par** is the shortest path over the friendly words, found by a breadth-first search (`js/ladder.js`). It sets
  how many ledges the cliff has and the card's "Shortest trail" line; there's no par chip or gold star since 2026-12-30.
- **Words** (`js/words.js`, made by `tools/build_words.py` from lists already in this repo): starts, goals and par
  paths use friendly everyday words only (Comfy Clues' fill words in Sunny Stacks' common tier, minus a block list:
  no barns, no bees or creepy-crawlies, nothing gloomy). Any word in the much bigger valid list (Sunny Stacks' common
  and rare tiers, the other word games' lists, and the hand-picked `tools/extra-valid.txt`: everyday words like
  ade, zen, yay, boba and bento, all run through the slur and swear lists) is accepted as a step. If a word
  you'd expect is refused, add it to `tools/extra-valid.txt` and run the tool again.
- **Play:** tap a letter on the active ledge, then a key. A real word is taken at once and the pony clip-clops up to
  it; a wrong one gets a soft shake and a wooden tok. Hint shows which letter to change next; Undo walks back down a step; Restart (after a soft ask) puts the
  pony back at the ranch on the same trail, steps and hints cleared, stats untouched.
  Keyboard: arrows or 1 to 5 pick a letter, letters type, Backspace undoes, `?` hints.
- **The pony** is a placeholder name in the code only (`TrailArt.PONY_NAME`): Jaime is choosing his name.
  `tools/frames.html` shows every pose big, for checking him.
- **Sound:** `js/sound.js` (Hoodoo Digs' engine and master volume; every sound has its cozyHaptic). Music:
  `js/music.js`, an original boom-chick trail tune (twang guitar, then harmonica), its level matched to Four's
  Company's band (both about -44 dB RMS in a rendered sample).
- **Saves:** localStorage `trailride.v1` (settings, the trail being ridden, one parked trail per other kind, trails
  ridden; an old gold-star count is kept, unread) and
  `trailride.music`.
- **Test handles:** `TRAIL.demoWin(len, diff, over)` plays a whole win (the smoke robot's hook);
  `TRAIL.demoClimb(len, diff, made)` stops part way up.
- **Pictures:** the arcade cover is made by `arcade/tools/covers/covers.html` like every game's (see `arcade/tools/covers/README.md`); its board is drawn by `tools/cover-board.html`; the share picture comes from
  `arcade/tools/og/make_og.py`.
