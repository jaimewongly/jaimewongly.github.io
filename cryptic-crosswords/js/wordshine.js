/* WordShine: the word games' shared win shine (Comfy Clues and Teacup Cryptics use this same file).
 * When the grid is solved, the answers shine softly word by word: a light warm tint eases in and out
 * over each word's squares, one square after the next, so it reads as a gentle sweep along the word.
 * Flat fill only (no glow, halo, gradient or bright fill). The tint sits under the letters, so they stay crisp;
 * --ws-inset keeps it inside a square's own ring (e.g. the cursor), --ws-tint / --ws-clue-tint change its colour.
 *   const sh = WordShine.run(words, { start, cap, onBeat })
 *     words:  [{ cells: [squareEl, ...], clue: clueListItem | null }] in the order they should shine
 *     start:  ms before the first word (default 400)
 *     cap:    the whole run, first word to last word settled, stays near this (default 1500 ms);
 *             with many words several shine together (at most 10 beats)
 *     onBeat: called as each group starts, with (beat number, that group's words): for a soft tick sound
 *   sh.end    ms after run() when the last square has settled (the card can wait for this)
 *   sh.stop() ends it at once and clears the classes (tap-to-skip, a new puzzle)
 * Squares get .ws-cell (they need position: relative); clue items get .ws-clue while they shine.
 */
(function () {
  "use strict";
  const DUR = 520, STEP = 35, BEATS = 10;
  const css = `
.ws-cell { isolation: isolate; }
.ws-cell::after { content: ""; position: absolute; inset: var(--ws-inset, 1px); z-index: -1; pointer-events: none;
  background: var(--ws-tint, #ffedb5); opacity: 0;
  animation: wsTint ${DUR}ms ease-in-out both; animation-delay: calc(var(--ws-k, 0) * ${STEP}ms); }
@keyframes wsTint { 0% { opacity: 0; } 45% { opacity: 0.9; } 100% { opacity: 0; } }
.ws-clue { animation: wsClue ${DUR}ms ease-in-out; }
@keyframes wsClue { 0%, 100% { background-color: transparent; } 45% { background-color: var(--ws-clue-tint, #fbe3a0); } }
@media (prefers-reduced-motion: reduce) { .ws-cell::after, .ws-clue { animation: none; } }`;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  let timers = [], lit = [];
  function stop() {
    timers.forEach(clearTimeout); timers = [];
    lit.forEach((el) => el.classList.remove("ws-cell", "ws-clue")); lit = [];
  }
  function restart(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); lit.push(el); }
  function run(words, opts = {}) {
    stop();
    const start = opts.start ?? 400, cap = opts.cap ?? 1500;
    const per = Math.max(1, Math.ceil(words.length / BEATS)), groups = Math.ceil(words.length / per);
    const gap = groups > 1 ? Math.min(160, (cap - DUR) / (groups - 1)) : 0;
    let longest = 1;
    for (let g = 0; g < groups; g++) {
      const group = words.slice(g * per, (g + 1) * per);
      group.forEach((w) => { longest = Math.max(longest, w.cells.length); });
      timers.push(setTimeout(() => {
        group.forEach((w) => {
          w.cells.forEach((el, k) => { if (!el) return; el.style.setProperty("--ws-k", k); restart(el, "ws-cell"); });
          if (w.clue) restart(w.clue, "ws-clue");
        });
        if (opts.onBeat) opts.onBeat(g, group);
      }, start + g * gap));
    }
    const end = Math.round(start + (groups - 1) * gap + DUR + STEP * (longest - 1));
    timers.push(setTimeout(() => { lit.forEach((el) => el.classList.remove("ws-cell", "ws-clue")); lit = []; }, end + 50));
    return { end, stop };
  }
  window.WordShine = { run, stop };
})();
