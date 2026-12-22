/* Win screens: one place to hear (and pick) every puzzle game's win fanfare. Each file in js/wins/
 * adds one game: SL_WINS.push({ id, name, emoji, note, candidates: [...] }), with "now" (the game's
 * win sound today, copied from its repo) first, then new options. js/wins/z-end.js turns the list into
 * the "Win screens" section. Loaded after synth.js and before z-end.js.
 */
window.SL_WINS = [];
