/* Pocket Parlour: the trick shots. Table units (felt 1000 x 500, the head at x = 0, ball radius 22).
   balls: [number, x, y, target]. Targets wear a soft gold ring; pot them all. Any other ball that drops quietly goes
   back to its place, and so does the cue ball. par: shots for three stars (par + 2 for two; any finish earns one).
   Every shot here was checked by the solver in the test robot: it can be made in par. */
window.BL_LEVELS = [
  { id: "first", name: "First Pot", par: 1, cue: [400, 200], balls: [[1, 800, 400, 1]],
    line: "Pull back, aim through the 1 and into the far corner." },
  { id: "side", name: "Side Door", par: 1, cue: [500, 110], balls: [[3, 500, 360, 1]],
    line: "Straight down into the side pocket. Nice and gentle." },
  { id: "cut", name: "A Little Cut", par: 1, cue: [560, 300], balls: [[2, 870, 110, 1]],
    line: "Clip the side of the 2 to send it into the corner." },
  { id: "tea", name: "Two for Tea", par: 2, cue: [500, 250], balls: [[6, 170, 410, 1], [4, 830, 90, 1]],
    line: "Two balls, two corners. Take them one at a time." },
  { id: "kiss", name: "Kiss and Go", par: 1, cue: [300, 150], balls: [[5, 560, 280, 0], [9, 780, 390, 1]],
    line: "The 5 is in the way, so use it! Knock it into the 9." },
  { id: "bank", name: "Bank on It", par: 1, cue: [200, 400], balls: [[4, 905, 420, 1], [7, 620, 352, 0], [10, 620, 398, 0], [12, 620, 444, 0]],
    line: "There's a wall in the way. Bounce the cue ball off the far cushion." },
  { id: "teapot", name: "Round the Teapot", par: 2, cue: [140, 90], balls: [[11, 900, 430, 1], [2, 480, 230, 0], [3, 526, 230, 0], [6, 503, 270, 0], [7, 503, 190, 0]],
    line: "A little cluster sits in the middle. Find a way around it." },
  { id: "three", name: "Three Little Pots", par: 3, cue: [500, 250], balls: [[1, 945, 60, 1], [2, 500, 455, 1], [3, 60, 440, 1]],
    line: "One by each pocket. Soft shots keep the cue ball close." },
  { id: "rail", name: "Rail Runner", par: 1, cue: [380, 70], balls: [[13, 760, 22, 1]],
    line: "The 13 is snug on the cushion. Roll it along the rail." },
  { id: "split", name: "The Split", par: 2, cue: [250, 250], balls: [[14, 860, 228, 1], [15, 860, 272, 1]],
    line: "Two balls side by side, a corner each." },
  { id: "wall", name: "Over the Wall", par: 1, cue: [500, 70], balls: [[8, 560, 420, 1], [1, 410, 250, 0], [2, 455, 250, 0], [3, 500, 250, 0], [4, 545, 250, 0], [5, 590, 250, 0]],
    line: "The 8 waits by the side pocket, behind a row of friends." },
  { id: "finale", name: "Grand Finale", par: 5, cue: [250, 250], balls: [[1, 940, 70, 1], [5, 940, 430, 1], [9, 500, 60, 1], [11, 500, 440, 1], [3, 700, 250, 1], [6, 820, 250, 0], [7, 420, 250, 0]],
    line: "Five to pot, all round the table. Take your time." },
];
