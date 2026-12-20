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
    <path class="thread" d="M82 34 C104 26 124 40 112 55 C102 67 94 80 110 88" fill="none" stroke="#f08aa6" stroke-width="4" stroke-linecap="round"/>
    <path d="M30 20 L86 20 L86 92 L30 92 Z" fill="#ff9fb8" stroke="#7a4e32" stroke-width="4" stroke-linejoin="round"/>
    <g fill="#f78fab"><path d="M31 28 H85 V31 H31 Z"/><path d="M31 37 H85 V40 H31 Z"/><path d="M31 74 H85 V77 H31 Z"/><path d="M31 83 H85 V86 H31 Z"/></g>
    <path d="M22 14 C22 10 25 8 29 8 L87 8 C91 8 94 10 94 14 C94 19 91 22 87 22 L29 22 C25 22 22 19 22 14 Z" fill="#f3d3a8" stroke="#7a4e32" stroke-width="4" stroke-linejoin="round"/>
    <path d="M22 97 C22 93 25 90 29 90 L87 90 C91 90 94 93 94 97 C94 102 91 104 87 104 L29 104 C25 104 22 102 22 97 Z" fill="#f3d3a8" stroke="#7a4e32" stroke-width="4" stroke-linejoin="round"/>
    <path d="M36 46 C36 44 38 43 40 43 L76 43 C78 43 80 44 80 46 L80 68 C80 70 78 71 76 71 L40 71 C38 71 36 70 36 68 Z" fill="#ffe3ea"/>
    <circle cx="49" cy="55" r="3.4" fill="#7a4e32"/><circle cx="67" cy="55" r="3.4" fill="#7a4e32"/>
    <path d="M54 60 Q58 64.5 62 60" fill="none" stroke="#7a4e32" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="42.5" cy="62" rx="4.4" ry="2.8" fill="#ffb0c0"/><ellipse cx="73.5" cy="62" rx="4.4" ry="2.8" fill="#ffb0c0"/>
    <path d="M9 105 L42 7" stroke="#7a4e32" stroke-width="7" stroke-linecap="round"/>
    <path d="M9 105 L42 7" stroke="#dfe5ee" stroke-width="3.4" stroke-linecap="round"/>
    <ellipse cx="40.4" cy="12.6" rx="1.3" ry="3.4" transform="rotate(19 40.4 12.6)" fill="#7a4e32"/>
  </svg>`,

  levels: [
    { key: "easy", name: "Gingham", diff: "Easy", em: "spool" },
    { key: "medium", name: "Calico", diff: "Medium", em: "flower" },
    { key: "hard", name: "Patchwork", diff: "Hard", em: "yarn" },
    { key: "expert", name: "Heirloom", diff: "Expert", em: "basket" },
    { key: "master", name: "Grand Quilt", diff: "Master", em: "ribbon" },
  ],

  // shown on a fabric when none of its puzzles has a one-square cage
  noGivens: "No givens",
  progressWord: "stitched", // "3 / 12 stitched"

  winHeading: "Quilt complete!",
  winText: (time) => `Every patch is stitched in place. You finished in ${time}.`,
  lastInLevel: " That's every quilt in this fabric!",
  pickLevel: "Pick a fabric",
  allDone: "All stitched!",
  howClose: "Let's stitch!",
  confetti: ["spool", "flower", "heart", "star", "ribbon", "flower", "yarn"],  // house icon names
};
