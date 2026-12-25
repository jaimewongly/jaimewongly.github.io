// All the look-and-words of the theme, in one place: one-eyed blob monsters (Jaime's pick, theme C).
// House style: flat fills, the warm brown outline, dot pupils and pink cheeks; no gradients or gloss.
// The game's name lives here once (also update <title> and the og tags in index.html if it changes).
window.THEME = (() => {
  "use strict";
  const O = "#7a4e32";

  // each monster colour: its fill once finished, a light tint while it's being painted, and a deeper shade for the win textures
  const colours = [
    { fill: "#c5e8a6", light: "#d9efc4", deep: "#a2d47d" },   // green
    { fill: "#bfe0f5", light: "#d7ebf8", deep: "#93c7ea" },   // sky blue (was lavender)
    { fill: "#ffd2a8", light: "#ffdcbc", deep: "#f6b37c" },   // peach
    { fill: "#b5e5da", light: "#cbede4", deep: "#8bcfbe" },   // mint
    { fill: "#fbe7a0", light: "#fcedb4", deep: "#efcf66" },   // lemon
    { fill: "#ffb7a1", light: "#ffcdbd", deep: "#f39277" },   // coral (was pink)
  ];

  // the win textures (Jaime's picks: no spots or freckles), drawn as repeating flat patterns in the deeper shade (board units: one square is 10)
  const textures = [
    (c) => `<pattern id="ID" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="${c.fill}"/><rect width="2.3" height="6" fill="${c.deep}"/></pattern>`,   // stripes
    (c) => `<pattern id="ID" width="6" height="5" patternUnits="userSpaceOnUse"><rect width="6" height="5" fill="${c.fill}"/><path d="M0 5a3 3 0 0 1 6 0M-3 2.5a3 3 0 0 1 6 0M3 2.5a3 3 0 0 1 6 0" fill="none" stroke="${c.deep}" stroke-width=".6"/></pattern>`,   // scales
    (c) => `<pattern id="ID" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${c.fill}"/><path d="M.9 3.4l.8-1.5.8 1.5M3.9 6.2l.8-1.5.8 1.5" fill="none" stroke="${c.deep}" stroke-width=".55" stroke-linecap="round" stroke-linejoin="round"/></pattern>`,   // fur tufts
    (c) => `<pattern id="ID" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="${c.fill}"/><path d="M2.4 2.8c-.6-.9-2-.4-1.8.6.2.8 1.8 1.8 1.8 1.8s1.6-1 1.8-1.8c.2-1-1.2-1.5-1.8-.6ZM6.9 7.3c-.6-.9-2-.4-1.8.6.2.8 1.8 1.8 1.8 1.8s1.6-1 1.8-1.8c.2-1-1.2-1.5-1.8-.6Z" fill="${c.deep}"/></pattern>`,   // hearts
    (c) => `<pattern id="ID" width="8" height="7" patternUnits="userSpaceOnUse"><rect width="8" height="7" fill="${c.fill}"/><path d="M0 2.2l2 2 2-2 2 2 2-2v2.3l-2 2-2-2-2 2-2-2Z" fill="${c.deep}"/></pattern>`,   // zigzag stripes
    (c) => `<pattern id="ID" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${c.fill}"/><path d="M1.5.6q1.3 1.6 0 3.4M5.5 4.6q1.3 1.6 0 3.4M3.4 1.8q1.1 1.4 0 2.9M7.4 5.8q1.1 1.4 0 2.9" fill="none" stroke="${c.deep}" stroke-width=".7" stroke-linecap="round"/></pattern>`,   // shaggy fur
    (c) => `<pattern id="ID" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="${c.fill}"/><path d="M-.2 3.4l1.3-1.3 1.4 1.3 1.3-1.3 1.4 1.3" fill="none" stroke="${c.deep}" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/></pattern>`,   // zigzag lines
    (c) => `<pattern id="ID" width="6" height="4" patternUnits="userSpaceOnUse"><rect width="6" height="4" fill="${c.fill}"/><path d="M0 1a1.5 1.5 0 0 0 3 0 1.5 1.5 0 0 0 3 0" fill="none" stroke="${c.deep}" stroke-width=".65"/></pattern>`,   // scallops
  ];

  // a blob monster with a wobbly bottom, for the plate and the ribbon (fits a 44 x 36 box)
  const blob = (col) =>
    `<path d="M9 33V18.5a13 13 0 0 1 26 0V33c-2.2 1.6-4.3 1.6-6.5 0s-4.3-1.6-6.5 0-4.3 1.6-6.5 0-4.3-1.6-6.5 0Z" fill="${col}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<g class="eye-blink"><circle cx="22" cy="17.5" r="5.6" fill="#fffdf8" stroke="${O}" stroke-width="1.8"/><circle cx="22.6" cy="18" r="2.6" fill="${O}"/></g>` +
    `<ellipse cx="14.6" cy="24.6" rx="2" ry="1.2" fill="#ffb0c0"/><ellipse cx="29.4" cy="24.6" rx="2" ry="1.2" fill="#ffb0c0"/>` +
    `<path d="M19.8 26.4q1.1 1.3 2.2 0 1.1 1.3 2.2 0" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`;

  // ---------- the monsters' bedroom (2026-12-25 glow-up): the board is the quilt on a bed, and somebody lives under it ----------
  const QUILT = "#e4bd8d", QUILT_TRIM = "#d3a370", STITCH = "#fff3dc", DARK = "#6f4d3b", WOOD = "#b9794a", GOLD = "#e0b040", BRASS = "#b98528";
  const UB = { fill: "#a2d47d", deep: "#86bd61" };   // the under-bed monster: the title plate's green, a shade deeper in the dark
  // The bed's front, w x h px, drawn under the quilt's drop: the scalloped hem, the two legs, the dark gap, and the
  // big monster peeking out of it (one eye that follows your finger, two paws on the floor) with a lost sock.
  // The gap is its own little <svg>, so the monster and sock are cut off at its edges when they duck or hide.
  // With `bubble` the monster sits at the left and stays smaller: the tip is its speech bubble, to its right.
  function bedGeom(w, h, bubble) {
    const hem = Math.round(Math.min(16, Math.max(10, h * .2))), leg = Math.round(Math.min(22, Math.max(12, w * .045)));
    const gy = hem - 3, gh = h - gy - 6, k = Math.min(gh / 40, bubble ? Math.max(1.05, w / 420) : 1.7);
    return { hem, leg, gy, gh, k, mx: Math.round(bubble ? leg + 38 * k + 6 : w * .4), sx: Math.round(w - 2 * leg - 30 * k) };
  }
  function bed(w, h, bubble) {
    const { hem, leg, gy, gh, k, mx, sx } = bedGeom(w, h, bubble);
    const n = Math.max(4, Math.round(w / 26)), sw = w / n;
    let scal = ""; for (let i = 0; i < n; i++) scal += `a${(sw / 2).toFixed(2)} 5 0 0 1 ${(-sw).toFixed(2)} 0`;
    const paw = (x) => `<g transform="translate(${x} 0)"><path d="M-9.5 4.5v-6a9.5 8 0 0 1 19 0v6Z" fill="${UB.fill}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-3.2 4.5v-4M3.2 4.5v-4" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/></g>`;
    return `<svg class="bed-art" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
      `<rect x="${leg - 2}" y="${gy}" width="${w - 2 * leg + 4}" height="${gh}" fill="${DARK}"/>` +
      `<svg x="${leg}" y="${gy}" width="${w - 2 * leg}" height="${gh}" viewBox="0 0 ${w - 2 * leg} ${gh}">` +
        `<g transform="translate(${sx} ${gh}) scale(${k.toFixed(3)})"><g class="ub-sock"><rect x="-20" y="-30" width="40" height="32" fill="${DARK}" opacity="0"/>` +
          `<path d="M-6-25h11v13.5l6.2 3.6a5.6 5.6 0 0 1-2.8 10.4H-.2a5.8 5.8 0 0 1-5.8-5.8Z" fill="#fff3dc" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
          `<path d="M-6-25h11v5.5H-6Z" fill="#ae4650" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M6.4 2.4a5 5 0 0 0 4.4-8.6l-2.5 3.6Z" fill="#ae4650"/><path d="M-5.6-10q4 .2 5.6 4" fill="none" stroke="#ae4650" stroke-width="1.8" stroke-linecap="round"/></g></g>` +
        `<g transform="translate(${mx - leg} ${gh}) scale(${k.toFixed(3)})"><g class="ub-mon"><g class="ub-bob">` +
          `<path d="M-36 6V-20a36 32 0 0 1 72 0V6Z" fill="${UB.fill}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
          `<path d="M-27-23q3-9 11-13" fill="none" stroke="${UB.deep}" stroke-width="3" stroke-linecap="round"/>` +
          `<ellipse cx="-23" cy="-8.5" rx="4.6" ry="2.8" fill="#ffb0c0"/><ellipse cx="23" cy="-8.5" rx="4.6" ry="2.8" fill="#ffb0c0"/>` +
          `<g class="ub-eye"><circle cy="-19" r="12.5" fill="#fffdf8" stroke="${O}" stroke-width="2.4"/><g class="ub-look"><circle cy="-19" r="5.8" fill="${O}"/><circle cx="-2" cy="-21.2" r="1.7" fill="#fffdf8"/></g></g>` +
        `</g></g></g>` +
      `</svg>` +
      `<g transform="translate(${mx} ${h - 6}) scale(${k.toFixed(3)})"><g class="ub-paws">${paw(-25)}${paw(25)}</g></g>` +
      [0, 1].map(i => { const x = i ? w - leg - 2 : 2; return `<rect x="${x}" y="${gy - 4}" width="${leg}" height="${h - gy + 2.6}" rx="4" fill="${WOOD}" stroke="${O}" stroke-width="2.4"/><path d="M${x + leg * .32} ${gy + 6}V${h - 7}" stroke="#a86c42" stroke-width="2" stroke-linecap="round"/>`; }).join("") +
      `<path d="M1.5 -3H${w - 1.5}V${hem - 5}${scal}Z" fill="${QUILT}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<path d="M8 ${hem - 8.5}H${w - 8}" stroke="${STITCH}" stroke-width="1.8" stroke-dasharray="5 4" stroke-linecap="round"/>` +
      `<rect class="ub-hit" x="${mx - 40 * k}" y="${gy}" width="${80 * k}" height="${h - gy}" fill="#fff" opacity="0"/>` +
      `<rect class="sock-hit" x="${sx + leg - 20 * k}" y="${gy}" width="${40 * k}" height="${h - gy}" fill="#fff" opacity="0"/>` +
      `</svg>`;
  }
  // the bedroom window: night outside, a crescent moon and three stars (the room itself stays light)
  const windowArt = () => `<svg class="wa-window" viewBox="0 0 60 76" aria-hidden="true">` +
    `<rect x="4" y="3" width="52" height="62" rx="5" fill="#dba673" stroke="${O}" stroke-width="2.4"/><rect x="10" y="9" width="40" height="50" rx="2.5" fill="#455884" stroke="${O}" stroke-width="2"/>` +
    `<circle cx="34" cy="26" r="8.5" fill="#fbe7a0"/><circle cx="30.4" cy="23.6" r="7.4" fill="#455884"/>` +
    `<path d="M18 19l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1ZM41 43l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8ZM21 46l.6 1.3 1.3.6-1.3.6-.6 1.3-.6-1.3-1.3-.6 1.3-.6Z" fill="#fff3dc"/>` +
    `<path d="M30 9v50M10 34h40" stroke="#dba673" stroke-width="4"/><path d="M28 9v50M32 9v50M10 32h40M10 36h40" stroke="${O}" stroke-width="1.2"/>` +
    `<rect x="1.5" y="64" width="57" height="8" rx="3" fill="#fffaf3" stroke="${O}" stroke-width="2.4"/></svg>`;
  // the gold-framed family portrait: three tiny monsters from the puzzle just solved (colours and eyes only)
  const mini = (c, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 12V-1a10 10 0 0 1 20 0V12c-1.7 1.3-3.3 1.3-5 0s-3.3-1.3-5 0-3.3 1.3-5 0-3.3-1.3-5 0Z" fill="${c.fill}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<circle cy="-1" r="4.4" fill="#fffdf8" stroke="${O}" stroke-width="1.5"/><circle cx=".4" cy="-.6" r="2" fill="${O}"/><ellipse cx="-6" cy="4.6" rx="1.7" ry="1" fill="#ffb0c0"/><ellipse cx="6" cy="4.6" rx="1.7" ry="1" fill="#ffb0c0"/><path d="M-1.8 6.2q1.8 1.6 3.6 0" fill="none" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/></g>`;
  const portrait = (cols) => { const c = (cols && cols.length ? cols : [0, 1, 2]).map(i => colours[i % colours.length]); while (c.length < 3) c.push(c[c.length - 1]);
    return `<svg class="wa-portrait" viewBox="0 0 84 66" aria-hidden="true"><path d="M42 3v6" stroke="${O}" stroke-width="2" stroke-linecap="round"/>` +
    `<rect x="4" y="8" width="76" height="54" rx="5" fill="${GOLD}" stroke="${O}" stroke-width="2.4"/><rect x="8.5" y="12.5" width="67" height="45" rx="2.5" fill="none" stroke="${BRASS}" stroke-width="1.4"/>` +
    `<rect x="12" y="16" width="60" height="38" rx="2" fill="#fffaf3" stroke="${O}" stroke-width="1.8"/><path d="M13 47h58v6H13Z" fill="#ead7b3"/>` +
    mini(c[1], 27, 37, .82) + mini(c[2], 57, 37, .82) + mini(c[0], 42, 39, 1) + `</svg>`; };
  // a few monster footprints across the floorboards, in the outline brown (the floor fades them down)
  const prints = () => { const toe = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="3.2"/>`, one = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="7" ry="8.5"/>${toe(-7, -11)}${toe(0, -13.5)}${toe(7, -11)}</g>`;
    return `<svg class="prints" viewBox="0 0 150 60" aria-hidden="true"><g fill="${O}">${one(16, 40, 72)}${one(50, 20, 78)}${one(88, 42, 70)}${one(124, 22, 80)}</g></svg>`; };

  return {
    name: "Many Monsters",
    room: { bed, bedGeom, windowArt, portrait, prints, quilt: QUILT },
    tag: "a spin-symmetry puzzle",
    colours,
    textures,
    outline: O,
    words: {
      winTitle: "Monsters made!",
      winSubs: ["Every monster is in one piece.", "A whole gang of happy monsters.", "Fur, scales and stripes all round.", "Not a square left over."],
      startTip: "Tap a monster's eye to choose it, then tap or drag over empty squares to make it bigger.",
    },

    // Faces: every monster has exactly one eye, in one of these styles, and one of these mouths (Jaime's picks
    // from the face sheet, plus the originals). Drawn round the eye at (0, 0), one square = 10.
    // Eyes: `look` is how far the pupil (the .look group) may follow your finger and stay inside the white.
    // The sleepy lid is painted in the monster's own colour (.skin, set by the game as it changes).
    eyes: [
      { name: "round", look: 1.05, svg: () => `<circle class="white" r="2.5"/><g class="look"><circle class="pupil" r="1.15"/></g>` },
      { name: "wide", look: 1.5, svg: () => `<circle class="white" r="3.05"/><g class="look"><circle class="pupil" r=".8"/></g>` },
      { name: "slit", look: .4, svg: () => `<circle class="white" r="2.5"/><g class="look"><ellipse class="pupil" rx=".55" ry="1.75"/></g>` },
      { name: "sleepy", look: .45, svg: (c) => `<circle class="white" r="2.5"/><g class="look"><circle class="pupil" r="1.1" cy=".55"/></g><path class="skin" d="M-2.45-.25A2.5 2.5 0 0 1 2.45-.25Z" fill="${c.fill}" stroke="${O}" stroke-width=".7" stroke-linejoin="round"/>` },
      { name: "sparkle", look: .6, svg: () => `<circle class="white" r="2.5"/><g class="look"><circle class="pupil" r="1.5"/><circle r=".5" cx="-.55" cy="-.6" fill="#fffdf8"/></g>` },
    ],
    // Mouths: `low` is the lowest point it reaches (outline included) and `half` its half-width, so a mouth is
    // only used where the monster's own squares reach past it (never over a wall or a neighbour). Where room is
    // short a mouth may sit up to `lift` higher (still clear of the eye and cheeks).
    // `open` is the same mouth wide open (its own teeth kept), for the win: the monsters chomp and cheer.
    // It stays inside the closed mouth's `low` and `half`, so it never crosses a wall either.
    mouths: [
      { name: "wee fang", low: 4.85, half: 1.6, lift: .35, svg: `<path class="tooth" d="M-.95 3.72l.5 1 .5-1Z"/><path class="mouth" d="M-1.3 3.4q.65.85 1.3 0 .65.85 1.3 0"/>`, open: `<path class="gob" d="M-1.3 3.3h2.6q0 1.3-1.3 1.3t-1.3-1.3Z"/><ellipse class="tongue" cx=".3" cy="4.25" rx=".6" ry=".28"/><path class="tooth" d="M-.95 3.32l.5 1 .5-1Z"/>` },
      { name: "two fangs", low: 4.78, half: 2.1, lift: .35, svg: `<path class="tooth" d="M-1.3 3.7l.52.95.52-.95ZM.26 3.7l.52.95.52-.95Z"/><path class="mouth" d="M-1.8 3.3q1.8 1.3 3.6 0"/>`, open: `<path class="gob" d="M-1.8 3.2h3.6q-.2 1.35-1.8 1.35t-1.8-1.35Z"/><ellipse class="tongue" cy="4.28" rx=".8" ry=".28"/><path class="tooth" d="M-1.3 3.22l.52.95.52-.95ZM.26 3.22l.52.95.52-.95Z"/>` },
      { name: "grin", low: 5.25, half: 2, lift: 0, svg: `<path class="grin" d="M-1.7 3.1h3.4q-.1 2-1.7 2t-1.7-2Z"/><path class="teeth" d="M-1.45 3.15h2.9l-.48.8-.49-.8-.48.8-.49-.8-.48.8Z"/>`, open: `<path class="gob" d="M-1.6 3.05h3.2q.05 2.05-1.6 2.05t-1.6-2.05Z"/><ellipse class="tongue" cy="4.75" rx=".85" ry=".3"/><path class="teeth" d="M-1.35 3.1h2.7l-.45.75-.45-.75-.45.75-.45-.75-.45.75Z"/>` },
      { name: "snaggletooth", low: 4.53, half: 2, lift: .3, svg: `<path class="mouth" d="M-1.7 3.3q1.7 1.35 3.4 0"/><path class="tooth" d="M.25 4.4l.4-1.35.5 1.2Z"/>`, open: `<path class="gob" d="M-1.7 3.2h3.4q-.1 1.15-1.7 1.15t-1.7-1.15Z"/><ellipse class="tongue" cx="-.55" cy="4.08" rx=".55" ry=".22"/><path class="tooth" d="M.25 4.28l.4-1.1.5 1Z"/>` },
      { name: "underbite", low: 4.45, half: 2.2, lift: .3, svg: `<path class="mouth" d="M-1.9 3.55q1.9 1.15 3.8 0"/><path class="tooth" d="M-1.45 4.15l.45-1.15.5 1.05ZM.5 4.05l.5-1.05.45 1.15Z"/>`, open: `<path class="gob" d="M-1.9 3.25h3.8q-.2 1.05-1.9 1.05t-1.9-1.05Z"/><path class="tooth" d="M-1.35 4.05l.45-1 .5.95ZM.4 4l.5-.95.45 1Z"/>` },
      { name: "big fangs", low: 5.2, half: 2.2, lift: 0, svg: `<path class="tooth" d="M-1.45 3.62l.62 1.45.6-1.2ZM.23 3.87l.6 1.2.62-1.45Z"/><path class="mouth" d="M-1.9 3.2q1.9 1.45 3.8 0"/>`, open: `<path class="gob" d="M-1.9 3.1h3.8q-.1 1.75-1.9 1.75t-1.9-1.75Z"/><ellipse class="tongue" cy="4.55" rx=".75" ry=".25"/><path class="tooth" d="M-1.45 3.12l.62 1.45.6-1.2ZM.23 3.37l.6 1.2.62-1.45Z"/>` },
    ],

    // Horns and wings for some finished monsters (Jaime, polish pass). Drawn round the eye at (0, 0), one square = 10.
    // `needs`: points (relative to the eye) that must all lie inside the monster's own squares, so an extra only
    // appears where it fits: never over a wall, a neighbour or the eye. Wings take the monster's darker shade;
    // each wing (.wing) flaps round its root at about (-3.1, -.3) when the puzzle is won.
    extras: [
      { name: "horns", needs: [[-5.6, -10.2], [5.6, -10.2], [-1, -10.2], [1, -10.2], [-5.6, -4], [5.6, -4]],
        svg: () => [1, -1].map(s => `<path transform="scale(${s} 1)" d="M-1.3-4.6Q-1.7-7.6-4.8-8.8Q-3.9-6.4-3.9-4.3Q-2.6-3.9-1.3-4.6Z" fill="#fff3dc" stroke="${O}" stroke-width=".45" stroke-linejoin="round"/>`).join("") },
      { name: "bat", needs: [[-10.8, -4.6], [10.8, -4.6], [-10.8, 2.6], [10.8, 2.6], [-4.5, -4.6], [4.5, -4.6]],
        svg: (c) => [1, -1].map(s => `<g transform="scale(${1.3 * s} 1.3)"><path class="wing" d="M-3.1-.5q-1.3-2.2-4.1-2 .6 1.1.3 2.2 1-.4 1.5.4.7-.6 1.5.1.4-.7 1 .3Z" fill="${c.deep}" stroke="${O}" stroke-width=".35" stroke-linejoin="round"/></g>`).join("") },
      { name: "dragon", needs: [[-11, -5.8], [11, -5.8], [-11, 3.4], [11, 3.4], [-4.5, -5.8], [4.5, -5.8]],
        svg: (c) => [1, -1].map(s => `<g transform="scale(${1.2 * s} 1.2)"><g class="wing"><path d="M-3.1-.3-7.6-3.6-6.8-.9-7.9.4-5.8.5-5.7 1.9-3.3 1Z" fill="${c.deep}" stroke="${O}" stroke-width=".38" stroke-linejoin="round"/><path d="M-3.4.1-6.9-2.9M-3.5.4-6.6.4" stroke="${O}" stroke-width=".26" stroke-linecap="round"/></g></g>`).join("") },
    ],

    // title plate ornament: a little blob monster that bobs and blinks
    ornament() { return `<svg viewBox="0 0 44 36" aria-hidden="true"><g class="bob">${blob(colours[0].fill)}</g></svg>`; },
    ribbonArt() { return `<svg viewBox="0 0 44 36" aria-hidden="true"><g class="bob">${blob(colours[3].fill)}</g></svg>`; },

    favicon: "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 36">${blob(colours[0].fill)}</svg>`),
  };
})();
