// Everything that makes the game look and sound "Teatime" lives here, plus the colour variables at the
// top of css/style.css and the <title>/share tags in index.html (link previews read those before any
// script runs). The game can be re-themed by editing these.
//
// The level keys (easy, medium, hard, expert, master) are fixed: saved progress
// and links like #hard-3 use them, so change the names, not the keys.
(function () {
  const O = "#7a4e32";
  const G = `stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const hi = (name, body) => `<svg class="hi hi-${name}" viewBox="0 0 24 24" aria-hidden="true"><g stroke="${O}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  // the five blends' own little icons (drawn like the house icons: flat fills, brown outline)
  const ICONS = {
    mint: hi("mint", `<path d="M12 21 V12" fill="none"/><path d="M12 13 C5 13 3 8 4 4 C9 4 12 7 12 13Z" fill="#8fdc9a"/><path d="M12 15 C19 15 21 10 20 6 C15 6 12 9 12 15Z" fill="#b6e8ae"/>`),
    chamomile: hi("chamomile", `${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="12" cy="5.6" rx="2.9" ry="4.2" fill="#fffaf3" transform="rotate(${a} 12 12)"/>`).join("")}<circle cx="12" cy="12" r="3.6" fill="#ffd45e"/>`),
    lemon: hi("lemon", `<circle cx="12" cy="12" r="9" fill="#ffd45e"/><circle cx="12" cy="12" r="6.2" fill="#fff3b8" stroke-width="1.2"/><path d="M12 6 V18 M6.8 9 L17.2 15 M6.8 15 L17.2 9" fill="none" stroke-width="1.2"/>`),
    cup: hi("cup", `<path d="M17 9 C22 8.5 22 15 16 15.5" fill="none" stroke-width="3.6"/><path d="M17 9 C22 8.5 22 15 16 15.5" fill="none" stroke="#8fd0c4" stroke-width="1.4"/><path d="M4 7 H18 C18 14 16 18 11 18 C6 18 4 14 4 7Z" fill="#8fd0c4"/><path d="M3 20.5 H19" fill="none"/>`),
    whisk: hi("whisk", `<path d="M3.5 13 H20.5 C20.5 18 17 21 12 21 C7 21 3.5 18 3.5 13Z" fill="#fffaf3"/><path d="M5.5 13 C7 10.5 17 10.5 18.5 13Z" fill="#a9dd9a"/><path d="M15 12 L20 3" fill="none" stroke-width="3.4"/><path d="M15 12 L20 3" fill="none" stroke="#e8b77a" stroke-width="1.4"/>`),
  };
  // Jingles the bear in her square glasses: her own cast drawing, as the Dress-Up Closet draws her
  // (dress-up/js/visit.js, drawFriend("jingles") wearing { face: "square" }). k keeps the ids of each copy apart.
  const JINGLES = `<style>.jg@K@nk *{fill:#fff!important;stroke:#fff!important}</style><defs><clipPath id="jg@K@_bc1_d6"><path d="M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z"/><path d="M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z" /><path d="M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z"/></clipPath><clipPath id="jg@K@_hc2_d6"><path d="M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z" transform="translate(0,-6)"/></clipPath></defs><ellipse cx="100" cy="238" rx="52" ry="7" fill="#000" opacity=".08"/><g><g stroke="#7a4e32" stroke-width="10" stroke-linejoin="round" fill="#7a4e32"><path d="M22,70 C22,56 32,46 44,46 C56,46 66,56 66,70 C66,84 56,92 44,92 C32,92 22,84 22,70 Z" transform="translate(0,-6)"/><path d="M134,70 C134,56 144,46 156,46 C168,46 178,56 178,70 C178,84 168,92 156,92 C144,92 134,84 134,70 Z" transform="translate(0,-6)"/><path d="M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z"/><path d="M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z"/><path d="M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z"/><path d="M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z" transform="translate(0,-6)"/></g><g fill="#d9a066"><path d="M22,70 C22,56 32,46 44,46 C56,46 66,56 66,70 C66,84 56,92 44,92 C32,92 22,84 22,70 Z" transform="translate(0,-6)"/><path d="M134,70 C134,56 144,46 156,46 C168,46 178,56 178,70 C178,84 168,92 156,92 C144,92 134,84 134,70 Z" transform="translate(0,-6)"/><path d="M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z"/><path d="M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z"/><path d="M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z"/><path d="M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z" transform="translate(0,-6)"/></g><g clip-path="url(#jg@K@_bc1_d6)"><ellipse cx="100" cy="204" rx="24" ry="24" fill="#fbe3c4"/></g><defs><mask id="jg@K@_chin" maskUnits="userSpaceOnUse" x="-100" y="-100" width="400" height="450"><rect x="-100" y="-100" width="400" height="450" fill="#fff"/><path d="M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z" transform="translate(0,-6)" fill="#000" stroke="#000" stroke-width="10"/></mask></defs><g mask="url(#jg@K@_chin)"></g><path d="M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z" fill="#d9a066" transform="translate(0,-6)"/><defs><mask id="jg@K@_nm4_d6" maskUnits="userSpaceOnUse" x="-60" y="-60" width="320" height="380"><g class="jg@K@nk"><defs><mask id="jg@K@_chin_2" maskUnits="userSpaceOnUse" x="-100" y="-100" width="400" height="450"><rect x="-100" y="-100" width="400" height="450" fill="#fff"/><path d="M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z" transform="translate(0,-6)" fill="#000" stroke="#000" stroke-width="10"/></mask></defs><g mask="url(#jg@K@_chin_2)"></g></g></mask><clipPath id="jg@K@_oh5_d6"><path d="M-60,-60 H260 V320 H-60 Z M100,46 C146,46 172,68 172,106 C172,144 142,162 100,162 C58,162 28,144 28,106 C28,68 54,46 100,46 Z" clip-rule="evenodd"/></clipPath><clipPath id="jg@K@_oh5l_d6"><rect x="-60" y="120" width="320" height="200"/></clipPath></defs><g clip-path="url(#jg@K@_oh5_d6)"><g clip-path="url(#jg@K@_oh5l_d6)"><path d="M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z" fill="none" stroke="#7a4e32" stroke-width="10" stroke-linejoin="round" transform="translate(0,-6)"/></g></g><g transform="translate(0,-6)"><circle cx="44" cy="70" r="11" fill="#ffb6c6"/><circle cx="156" cy="70" r="11" fill="#ffb6c6"/></g><g clip-path="url(#jg@K@_hc2_d6)"><g transform="translate(0,-6)"><ellipse cx="100" cy="134" rx="28" ry="21" fill="#fbe3c4"/></g></g><g transform="translate(0,-6)"><ellipse cx="78" cy="86" rx="6.5" ry="3.6" fill="#fbe3c4"/><ellipse cx="122" cy="86" rx="6.5" ry="3.6" fill="#fbe3c4"/><path d="M70,114 Q78,104 86,114 M114,114 Q122,104 130,114" fill="none" stroke="#7a4e32" stroke-width="5" stroke-linecap="round"/><ellipse cx="54" cy="130" rx="11" ry="6.5" fill="#ffb0c0"/><ellipse cx="146" cy="130" rx="11" ry="6.5" fill="#ffb0c0"/><path d="M92,123 Q100,119 108,123 Q105,130 100,131 Q95,130 92,123 Z" fill="#4a3a44" stroke="#7a4e32" stroke-width="2.4" stroke-linejoin="round"/><path d="M91,138 Q95.5,143 100,138 Q104.5,143 109,138" fill="none" stroke="#7a4e32" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><g fill="none" stroke="#7a4e32" stroke-width="4.4"><rect x="54.1" y="88" width="39" height="34" rx="7"/><rect x="106.9" y="88" width="39" height="34" rx="7"/><path d="M93.1 101 H106.9" stroke-linecap="round"/></g></g></g>`;
  const jingles = (k, cls) => `<svg class="${cls || "jingles"}" viewBox="-20 -40 240 290" aria-hidden="true">${JINGLES.replace(/@K@/g, k)}</svg>`;

  window.THEME = {
    title: "Teatime Sums",
    tagline: "A cozy Killer Sudoku at the tea table",
    icon: (name) => ICONS[name] || window.HOUSE_ICONS.svg(name),
    // the tab icon: a little teacup
    favicon: `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><g stroke='${O}' stroke-width='2.4' stroke-linejoin='round' stroke-linecap='round'><path d='M23 12 C30 11 30 20 22 21' fill='none' stroke-width='5'/><path d='M23 12 C30 11 30 20 22 21' fill='none' stroke='#8fd0c4' stroke-width='2'/><path d='M5 9 H24 C24 19 21 25 14.5 25 C8 25 5 19 5 9Z' fill='#8fd0c4'/><path d='M4 28.5 H25' fill='none'/></g></svg>`,

    // the helper and the win card: Jingles in her square glasses. mascot(k) draws one copy.
    mascot: jingles,
    // the title plate's corner ornament: a teacup with one curl of steam
    ornament: `<svg viewBox="0 0 44 40"><path d="M21,12 C17,9 25,6 21,2" fill="none" stroke="#d2bf9f" stroke-width="2.6" stroke-linecap="round"/><g ${G}>
      <path d="M33,19 C42,18 42,29 31,30" fill="none" stroke-width="6.5"/><path d="M33,19 C42,18 42,29 31,30" fill="none" stroke="#8fd0c4" stroke-width="2.6"/>
      <path d="M7,16 H35 C35,27 31,35 21,35 C11,35 7,27 7,16 Z" fill="#8fd0c4"/><path d="M8.5,21 H33.5" stroke="#fffaf3" stroke-width="3" stroke-linecap="butt"/>
      <path d="M7,16 H35 C35,27 31,35 21,35 C11,35 7,27 7,16 Z" fill="none"/><path d="M5,38 H37" fill="none"/></g></svg>`,

    levels: [
      { key: "easy", name: "Mint", diff: "Easy", em: "mint" },
      { key: "medium", name: "Chamomile", diff: "Medium", em: "chamomile" },
      { key: "hard", name: "Lemon", diff: "Hard", em: "lemon" },
      { key: "expert", name: "Earl Grey", diff: "Expert", em: "cup" },
      { key: "master", name: "Matcha", diff: "Master", em: "whisk" },
    ],

    // shown on a blend when none of its puzzles has a one-square cage
    noGivens: "No givens",
    progressWord: "solved", // "3 / 12 solved"
    puzzleWord: "puzzle",   // "Play a new Mint puzzle"
    making: "Brewing a new puzzle…",

    winHeading: "Time for tea!",
    winText: (time) => `Every cage adds up. You finished in ${time}.`,
    lastInLevel: " That's every puzzle in this blend!",
    pickLevel: "Pick a blend",
    allDone: "All done!",
    howClose: "Let's play!",
    confetti: ["flower", "heart", "star", "sparkle", "flower", "heart", "sun"],  // house icon names

    // the tea table behind the game: plant, puzzle book with a ribbon and a pencil, a cookie, a steaming cup.
    // Drawn 375 wide; the table runs on past both edges.
    scene: `<svg viewBox="0 0 375 150" aria-hidden="true">
  <rect x="-2000" y="100" width="4375" height="50" fill="#dca76e"/>
  <rect x="-2000" y="100" width="4375" height="8" fill="#edc793"/>
  <path d="M-2000,100 H2375" stroke="${O}" stroke-width="2"/>
  <g transform="translate(4 100) scale(1.18) translate(0 -84)"><g ${G}>
    <path d="M37,58 C24,54 20,42 24,34 C34,38 38,48 37,58 Z" fill="#8fcf8a"/>
    <path d="M37,58 C50,54 54,42 50,34 C40,38 36,48 37,58 Z" fill="#8fcf8a"/>
    <path d="M37,58 C30,48 31,34 37,26 C43,34 44,48 37,58 Z" fill="#a9dd9a"/>
    <path d="M23,58 H51 L47,84 H27 Z" fill="#ef9f7a"/>
    <path d="M21,58 H53 V65 H21 Z" fill="#f4b294"/>
    <path d="M76,62 H150 C154,62 156,64 156,68 V84 H76 C72,84 70,82 70,78 V68 C70,64 72,62 76,62 Z" fill="#7fb9c9"/>
    <path d="M84,67 H156 V79 H84 C80,79 80,67 84,67 Z" fill="#fffaf3"/>
    <path d="M92,73 H150" stroke="#d9cdb8" stroke-width="1.5"/>
    <path d="M132,79 V100 L137,95 L142,100 V79 Z" fill="#ef7f6b"/>
    <g transform="translate(84 54) rotate(-4)">
      <path d="M0,0 H50 V8 H0 Z" fill="#f6cf62"/><path d="M50,0 L62,4 L50,8 Z" fill="#f6dfc0"/><path d="M-8,0 H0 V8 H-8 Z" fill="#f4a9b4"/>
    </g>
    <g transform="translate(-18 0)">
    <path d="M196,80 H252 C252,84 246,84 242,84 H206 C202,84 196,84 196,80 Z" fill="#fffaf3"/>
    <path d="M208,80 C208,67 240,67 240,80 Z" fill="#e2ad6a"/>
    </g><g transform="translate(-42 0)">
    <path d="M276,80 H346 C346,84 340,84 334,84 H288 C282,84 276,84 276,80 Z" fill="#fffaf3"/>
    <path d="M333,54 C348,52 349,69 329,71" fill="none" stroke-width="7"/>
    <path d="M333,54 C348,52 349,69 329,71" fill="none" stroke="#8fd0c4" stroke-width="3"/>
    <path d="M286,46 H336 C336,66 329,80 311,80 C293,80 286,66 286,46 Z" fill="#8fd0c4"/>
    <path d="M287.5,54 H334.5" stroke="#fffaf3" stroke-width="4" stroke-linecap="butt"/>
    <path d="M286,46 H336 C336,66 329,80 311,80 C293,80 286,66 286,46 Z" fill="none"/>
    </g>
  </g>
  <g fill="${O}"><circle cx="199" cy="75" r="1.7"/><circle cx="207" cy="72.5" r="1.7"/><circle cx="214" cy="76" r="1.7"/></g>
  <path d="M269,38 C261,31 277,25 269,17 C264,12 267,7 270,5" fill="none" stroke="#d2bf9f" stroke-width="2.6" stroke-linecap="round"/></g>
</svg>`,
  };
})();
