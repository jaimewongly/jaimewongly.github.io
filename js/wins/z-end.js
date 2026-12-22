/* Win screens: turns SL_WINS (one entry per game, from js/wins/<game>.js) into one Sound Lab section. */
(function () {
  "use strict";
  const wins = window.SL_WINS || [];
  window.SoundLab.addGame({
    id: "win-screens",
    name: "Win screens",
    emoji: "🏆",
    group: "spotlight",
    spotlight: true,
    // every game's win sits at the House win level (tools/level-match)
    levelAs: Object.fromEntries(wins.map((w) => [w.id, ["win", 0]])),
    accent: "#f2b134",
    accent2: "#e98aa8",
    blurb: "The fanfare for winning each puzzle game, all in one place. Today's win is first in each row, then new options made to feel like a real reward. Heart the best one for each game and it'll go in.",
    events: wins.map((w) => ({ id: w.id, name: w.name, emoji: w.emoji || "🎉", note: w.note, candidates: w.candidates })),
  });
})();
