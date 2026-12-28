/* Marble Run: the hand-made levels, in three chapters (each its own room). Plain data, read by the game and by
 * tools/check.js. Units: the board is 320 x 440 (8 x 11 cells of 40); the workbench top is y = 420.
 *
 * A level: { id, ch, name, disp: dispenser {x, y, dir}, start: marble {x, y, vx, vy}, fixed: [...], bells: [...],
 *   lanterns: [...], tray: { kind: count }, bonus: pieces or fewer for the bonus star, tip: the hint line,
 *   sol: a recorded winning build [[kind, col, row, turns]] (tools/check.js replays it) }
 * Fixed parts: { k: "peg", x, y } and { k: "shelf" | "slope" | "post", x1, y1, x2, y2 }.
 * fr: (design only) where tools/solve.js "auto" hangs the bells along the recorded build's path.
 */
(function (root) {
  // a dispenser at the top left rolling the marble out right, at the top right rolling it left, or dropping it
  const TL = (y = 40) => ({ disp: { x: 30, y, dir: 1 }, start: { x: 42, y: y + 12, vx: 70, vy: 0 } });
  const TR = (y = 40) => ({ disp: { x: 290, y, dir: -1 }, start: { x: 278, y: y + 12, vx: -70, vy: 0 } });
  const DROP = (x, y = 26) => ({ disp: { x, y, dir: 0 }, start: { x, y: y + 20, vx: 0, vy: 0 } });
  const SL = { k: "slope", x1: 24, y1: 66, x2: 132, y2: 86 }, SR = { k: "slope", x1: 296, y1: 66, x2: 188, y2: 86 };
  const L = (o, more) => Object.assign(o, more);
  const CHAPTERS = [
    { id: 1, name: "The Workshop", room: "workshop", pieces: ["ramp", "chute", "funnel", "spring"] },
    { id: 2, name: "The Clock Tower", room: "clock", pieces: ["fan", "seesaw"], need: 6 },
    { id: 3, name: "The Saloon", room: "saloon", pieces: ["lift"], need: 6 },
  ];
  const LEVELS = [
    // ---------------------------------------------------------------- chapter 1: the workshop
    L(TL(), { id: "w1", ch: 1, name: "First Bell", fixed: [SL], bells: [{ x: 80, y: 330 }], tray: { ramp: 1 },
      sol: [["ramp", 4, 3, 3]], tip: "Drag the ramp onto the board, then press Go." }),
    L(TL(), { id: "w2", ch: 1, name: "Two Bells", fixed: [SL, { k: "peg", x: 240, y: 300 }], bells: [{ x: 254, y: 199 }, { x: 146, y: 362 }], tray: { ramp: 2 },
      sol: [["ramp", 4, 3, 0], ["ramp", 6, 3, 2]], tip: "Tap a piece, then turn it with the arrows. The green pin is a bumper the marble bounces off." }),
    L(DROP(166), { id: "w3", ch: 1, name: "Pegs and a Funnel", fixed: [{ k: "peg", x: 168, y: 110 }, { k: "peg", x: 136, y: 150 }, { k: "peg", x: 196, y: 152 }, { k: "peg", x: 166, y: 196 }],
      bells: [{ x: 140, y: 366 }], tray: { funnel: 1 }, sol: [["funnel", 3, 4, 0]], tip: "A funnel catches the marble and drops it straight down." }),
    L(DROP(60), { id: "w4", ch: 1, name: "Round the Bend", fixed: [{ k: "shelf", x1: 150, y1: 300, x2: 320, y2: 300 }], bells: [{ x: 270, y: 260 }], tray: { chute: 1 },
      sol: [["chute", 1, 5, 0]], tip: "A curved chute turns a fall into a roll." }),
    L(DROP(100), { id: "w5", ch: 1, name: "Boing", fixed: [{ k: "post", x1: 160, y1: 190, x2: 160, y2: 420 }], bells: [{ x: 250, y: 200 }], tray: { spring: 1 },
      sol: [["spring", 2, 3, 1]], tip: "A spring always throws the marble the way it faces." }),
    L(TR(), { id: "w6", ch: 1, name: "Catch and Roll", fixed: [SR, { k: "peg", x: 100, y: 120 }, { k: "peg", x: 60, y: 160 }], bells: [{ x: 161, y: 168 }, { x: 180, y: 368 }], tray: { funnel: 1, ramp: 1 },
      sol: [["funnel", 3, 3, 0], ["ramp", 3, 7, 2]] }),
    L(DROP(200), { id: "w7", ch: 1, name: "Up and Over", fixed: [{ k: "shelf", x1: 0, y1: 200, x2: 120, y2: 200 }, { k: "peg", x: 200, y: 120 }], bells: [{ x: 30, y: 183 }, { x: 163, y: 359 }], tray: { spring: 1, chute: 1 },
      sol: [["spring", 5, 2, 4], ["chute", 4, 2, 3]] }),
    L(DROP(160), { id: "w8", ch: 1, name: "Workshop Medley", fixed: [{ k: "peg", x: 160, y: 110 }, { k: "shelf", x1: 0, y1: 230, x2: 90, y2: 230 }, { k: "shelf", x1: 230, y1: 230, x2: 320, y2: 230 }], bells: [{ x: 95, y: 142 }, { x: 32, y: 170 }, { x: 138, y: 365 }], tray: { ramp: 2, chute: 1, spring: 1 }, bonus: 3,
      sol: [["ramp", 0, 6, 2], ["ramp", 3, 1, 0], ["spring", 4, 1, 5]] }),
    // ---------------------------------------------------------------- chapter 2: the clock tower
    L(DROP(100), { id: "c1", ch: 2, name: "A Little Breeze", fixed: [{ k: "shelf", x1: 200, y1: 300, x2: 320, y2: 300 }], bells: [{ x: 211, y: 283 }], tray: { fan: 1 },
      sol: [["fan", 1, 1, 0]], tip: "A fan pushes the marble the way it blows." }),
    L(TL(), { id: "c2", ch: 2, name: "Blown Off Course", fixed: [SL, { k: "post", x1: 120, y1: 200, x2: 120, y2: 420 }], bells: [{ x: 131, y: 164 }, { x: 31, y: 235 }], tray: { ramp: 1, fan: 1 },
      sol: [["ramp", 5, 3, 0], ["fan", 6, 2, 3]] }),
    L(DROP(60), { id: "c3", ch: 2, name: "Seesaw", fixed: [{ k: "shelf", x1: 160, y1: 150, x2: 230, y2: 150 }], bells: [{ x: 235, y: 134 }], tray: { seesaw: 1 },
      sol: [["seesaw", 2, 6, 1]], tip: "Land on the high end of a seesaw to fling its green marble." }),
    L(TR(), { id: "c4", ch: 2, name: "Two Marbles", fixed: [SR], bells: [{ x: 284, y: 316 }, { x: 289, y: 194 }], tray: { seesaw: 1, ramp: 1 },
      sol: [["ramp", 1, 6, 3], ["seesaw", 5, 8, 1]] }),
    L(TL(), { id: "c5", ch: 2, name: "Breezy Funnel", fixed: [SL, { k: "peg", x: 250, y: 200 }], bells: [{ x: 154, y: 286 }, { x: 103, y: 341 }], tray: { fan: 1, funnel: 1 },
      sol: [["fan", 5, 7, 5], ["funnel", 5, 5, 0]] }),
    L(DROP(60), { id: "c6", ch: 2, name: "Updraft", fixed: [{ k: "shelf", x1: 0, y1: 250, x2: 120, y2: 250 }], bells: [{ x: 131, y: 238 }, { x: 159, y: 367 }], tray: { spring: 1, fan: 1, ramp: 1 }, bonus: 2,
      sol: [["fan", 1, 4, 6], ["ramp", 2, 2, 1]] }),
    L(TL(), { id: "c7", ch: 2, name: "Seesaw Spring", fixed: [SL], bells: [{ x: 30, y: 311 }, { x: 30, y: 194 }], tray: { seesaw: 1, spring: 1 },
      sol: [["spring", 5, 3, 3], ["seesaw", 2, 8, 0]] }),
    L(DROP(160), { id: "c8", ch: 2, name: "Tower Chimes", fixed: [{ k: "peg", x: 160, y: 100 }], bells: [{ x: 285, y: 203 }, { x: 34, y: 160 }, { x: 30, y: 343 }], tray: { ramp: 2, fan: 1, seesaw: 1 }, bonus: 3,
      sol: [["fan", 3, 2, 4], ["ramp", 5, 5, 2], ["seesaw", 5, 4, 0]] }),
    // ---------------------------------------------------------------- chapter 3: the saloon
    L(TL(160), { id: "s1", ch: 3, name: "Giddy Up", fixed: [{ k: "slope", x1: 24, y1: 186, x2: 132, y2: 206 }], bells: [{ x: 290, y: 233 }], tray: { lift: 1 },
      sol: [["lift", 5, 8, 0]], tip: "The boot lift carries the marble up and tips it out." }),
    L(TR(), { id: "s2", ch: 3, name: "Boot and Ramp", fixed: [SR], bells: [{ x: 180, y: 52 }, { x: 118, y: 365 }], tray: { lift: 1, ramp: 1 },
      sol: [["lift", 3, 4, 0], ["ramp", 0, 6, 0]] }),
    L(DROP(60), { id: "s3", ch: 3, name: "Round and Up", fixed: [{ k: "shelf", x1: 160, y1: 200, x2: 320, y2: 200 }], bells: [{ x: 290, y: 183 }, { x: 191, y: 129 }], tray: { chute: 1, lift: 1 },
      sol: [["chute", 1, 5, 0], ["lift", 3, 6, 0]] }),
    L(TL(), { id: "s4", ch: 3, name: "Dusty Wind", fixed: [SL], bells: [{ x: 220, y: 92 }, { x: 76, y: 366 }], tray: { lift: 1, fan: 1 },
      sol: [["fan", 6, 5, 2], ["lift", 5, 5, 1]] }),
    L(DROP(100), { id: "s5", ch: 3, name: "Seesaw Saloon", fixed: [], bells: [{ x: 288, y: 68 }, { x: 290, y: 277 }], tray: { seesaw: 1, lift: 1, ramp: 1 }, bonus: 2,
      sol: [["lift", 2, 3, 0], ["seesaw", 5, 5, 1]] }),
    L(TR(), { id: "s6", ch: 3, name: "Boing Boot", fixed: [SR], bells: [{ x: 120, y: 149 }, { x: 161, y: 287 }, { x: 180, y: 367 }], tray: { funnel: 1, lift: 1, spring: 1 },
      sol: [["funnel", 3, 4, 0], ["lift", 3, 8, 0], ["spring", 6, 7, 1]] }),
    L(TL(), { id: "s7", ch: 3, name: "Boot Scoot", fixed: [SL, { k: "peg", x: 300, y: 200 }], bells: [{ x: 104, y: 54 }, { x: 118, y: 262 }, { x: 87, y: 324 }], tray: { ramp: 2, chute: 1, lift: 1 }, bonus: 3,
      sol: [["chute", 6, 8, 3], ["ramp", 7, 8, 1], ["lift", 4, 9, 1]] }),
    L(DROP(280), { id: "s8", ch: 3, name: "Grand Saloon", fixed: [{ k: "peg", x: 280, y: 90 }], bells: [{ x: 215, y: 120 }, { x: 100, y: 52 }, { x: 290, y: 216 }], tray: { ramp: 1, fan: 1, seesaw: 1, lift: 1 }, bonus: 3,
      sol: [["fan", 3, 4, 0], ["ramp", 6, 1, 3], ["seesaw", 6, 4, 0]] }),
  ];
  const API = { LEVELS, CHAPTERS };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.MR_LEVELS = API;
})(typeof window !== "undefined" ? window : globalThis);
