// Everything that makes the game look and sound "bento" lives here, so the
// game can be renamed or re-themed by editing this one file (plus the colour
// variables at the top of css/style.css, and the <title>/share tags in
// index.html, which link previews read before any script runs).
//
// The level keys (easy, medium, hard, expert, master) are fixed: saved progress
// and links like #hard-3 use them, so change the names, not the keys.
window.THEME = {
  title: "Bento Sums",
  tagline: "Cozy Killer Sudoku, packed fresh in five flavours",
  favicon: "🍙",

  // the little mascot above the title (any SVG or HTML)
  mascot: `<svg viewBox="0 0 120 110" width="96" height="88">
    <path d="M60 6 C30 6 6 58 8 82 C10 100 26 104 60 104 C94 104 110 100 112 82 C114 58 90 6 60 6Z" fill="#fff" stroke="#3b2a2f" stroke-width="5"/>
    <rect x="30" y="66" width="60" height="38" rx="6" fill="#2f4a3a" stroke="#3b2a2f" stroke-width="5"/>
    <circle cx="44" cy="52" r="5" fill="#3b2a2f"/><circle cx="76" cy="52" r="5" fill="#3b2a2f"/>
    <path d="M53 58 Q60 65 67 58" fill="none" stroke="#3b2a2f" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="34" cy="62" rx="7" ry="4.5" fill="#ff9fb4"/><ellipse cx="86" cy="62" rx="7" ry="4.5" fill="#ff9fb4"/>
  </svg>`,

  levels: [
    { key: "easy", name: "Onigiri", diff: "Easy", em: "🍙" },
    { key: "medium", name: "Tamagoyaki", diff: "Medium", em: "🍳" },
    { key: "hard", name: "Tempura", diff: "Hard", em: "🍤" },
    { key: "expert", name: "Spicy Ramen", diff: "Expert", em: "🍜" },
    { key: "master", name: "Chef's Special", diff: "Master", em: "🍱" },
  ],

  // shown on a flavour when none of its puzzles has a one-square cage
  noGivens: "No givens",
  progressWord: "eaten", // "3 / 12 eaten"

  winHeading: "Itadakimasu!",
  winText: (time) => `You packed the whole bento in ${time}.`,
  lastInLevel: " That's every puzzle in this flavour!",
  pickLevel: "Pick a flavour",
  allDone: "All packed! 🎉",
  howClose: "Let's eat!",
  confetti: ["🍙", "🍤", "🍳", "🍡", "🌸", "⭐", "🍥"],
};
