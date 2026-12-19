// Everything that makes the game look and sound "patchwork" lives here and in
// js/art.js (the fabrics), so the game can be renamed or re-themed by editing
// these files, plus the colour variables at the top of css/style.css and the
// <title>/share tags in index.html, which link previews read before any script runs.
//
// The level keys (easy, medium, hard, expert, master) are fixed: saved progress
// and links like #hard-3 use them, so change the names, not the keys.
window.THEME = {
  title: "Patchwork Sums",
  tagline: "Cozy Killer Sudoku, stitched one patch at a time",
  favicon: "🧵",

  // the mascot: a thread spool with a needle and a curl of thread
  mascot: `<svg viewBox="0 0 130 112" width="108" height="94">
    <path class="thread" d="M96 30 C120 22 126 48 108 56 C94 62 92 80 110 86" fill="none" stroke="#f08aa6" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="22" y="8" width="72" height="14" rx="6" fill="#f3d3a8" stroke="#3b2a2f" stroke-width="4"/>
    <rect x="22" y="90" width="72" height="14" rx="6" fill="#f3d3a8" stroke="#3b2a2f" stroke-width="4"/>
    <rect x="30" y="20" width="56" height="72" rx="8" fill="#ff9fb8" stroke="#3b2a2f" stroke-width="4"/>
    <g stroke="#f47a9a" stroke-width="2.2" opacity=".9">
      <path d="M32 30 H84"/><path d="M32 38 H84"/><path d="M32 46 H84"/><path d="M32 66 H84"/><path d="M32 74 H84"/><path d="M32 82 H84"/>
    </g>
    <rect x="36" y="44" width="44" height="26" rx="10" fill="#fff6ee" stroke="#3b2a2f" stroke-width="3"/>
    <circle cx="49" cy="55" r="3.6" fill="#3b2a2f"/><circle cx="67" cy="55" r="3.6" fill="#3b2a2f"/>
    <path d="M54 60 Q58 64 62 60" fill="none" stroke="#3b2a2f" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="42" cy="62" rx="4" ry="2.6" fill="#ff9fb4"/><ellipse cx="74" cy="62" rx="4" ry="2.6" fill="#ff9fb4"/>
    <path d="M8 104 L44 2" stroke="#9aa7b8" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="41" cy="11" rx="2" ry="4.5" transform="rotate(20 41 11)" fill="#fff" stroke="#3b2a2f" stroke-width="1.6"/>
  </svg>`,

  levels: [
    { key: "easy", name: "Gingham", diff: "Easy", em: "🧵" },
    { key: "medium", name: "Calico", diff: "Medium", em: "🌼" },
    { key: "hard", name: "Patchwork", diff: "Hard", em: "🧶" },
    { key: "expert", name: "Heirloom", diff: "Expert", em: "🧺" },
    { key: "master", name: "Grand Quilt", diff: "Master", em: "🎀" },
  ],

  // shown on a fabric when none of its puzzles has a one-square cage
  noGivens: "No givens",
  progressWord: "stitched", // "3 / 12 stitched"

  winHeading: "Quilt complete!",
  winText: (time) => `Every patch is stitched in place. You finished in ${time}.`,
  lastInLevel: " That's every quilt in this fabric!",
  pickLevel: "Pick a fabric",
  allDone: "All stitched! 🧵",
  howClose: "Let's stitch!",
  confetti: ["🧵", "🌸", "💕", "⭐", "🎀", "🌼", "🧶"],
};
