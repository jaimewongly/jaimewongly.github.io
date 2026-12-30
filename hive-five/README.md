# Hive Five

A guess-the-word puzzle for the browser, made for Han. Find the hidden word in six tries, and when you
get it a little bee buzzes over to tap each letter and fills the honeycomb with honey. Endless: there is
always another word.

**Play it:** https://jaimewongly.github.io/hive-five/

## How to play

- Type a real word and press **Guess** (or Enter on a keyboard).
- **Orange** tiles are the right letter in the right spot. **Blue** ones are in the word, but in another
  spot. **Grey** ones aren't in the word. The keyboard keeps track of what you've found.
- A letter can be in the word more than once: it is only shown as blue as many times as it really is there.
- Pick **4, 5 or 6 letters**, and **Gentle** (any real word) or **Hard** (letters you've found must be used:
  orange ones stay put, blue ones go somewhere in your next guess).
- **Settings** (the gear): sound, music, and **Colour-blind marks**, which add a tick to right-spot tiles and
  a little two-way arrow to wrong-spot ones (off by default; it is the arcade-wide `cozy.colour-marks` setting, so it is shared with every game that has marks).

Your word in progress and how many words you've found are saved in the browser (`hivefive.v1`).

## The word lists

- `js/answers.js`: the hidden words, picked from everyday, friendly words (no plurals, no grown-up or sad
  words, no obscure ones).
- `words/valid-4.txt`, `valid-5.txt`, `valid-6.txt`: the bigger lists of words you're allowed to guess.

Both are made by `python tools/build_words.py` from the Comfy Clues word list and the Sunny Stacks
dictionary. To drop a hidden word, add it to `tools/answers-leave-out.txt`; to add one, put it in
`tools/answers-add.txt`; then run the script again.

## Testing hooks

In the browser console: `__hive.demoMid()`, `__hive.demoWin()` and `__hive.demoLose()` set up a game
part-way, play the win show, or run out of tries. `__hive.score("bloom", "board")` shows how a guess is coloured.
