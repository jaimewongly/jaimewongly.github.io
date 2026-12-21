// The glade (hub) and the four burrow rooms, drawn as text.
// See parseRoom() in follower.js for what each letter means.

const GLADE = {
  id: 0, name: 'Willowby Glade', floor: ',',
  map: [
    '###############',
    '#o,f,,TTT,,f,o#',
    '#,,,,,TTT,,,,,#',
    '#,1,,,,G,,,,2,#',
    '#,,,f,,,,,f,,,#',
    '#,,~~,,,,,,,,,#',
    '#,,~~,,,,,,o,,#',
    '#,3,,,,,,,,,4,#',
    '#o,,,,@p,,f,,o#',
    '###############',
  ],
};

const ROOMS = [
  {
    id: 1, name: 'Burrow Lane',
    hint: 'Pip follows your footsteps. Walk into Pip to swap places!',
    map: [
      '#########',
      '#E@p....#',
      '#######.#',
      '#.......#',
      '#.#######',
      '#......L#',
      '#########',
    ],
  },
  {
    id: 2, name: 'The Gatehouse',
    hint: 'A plate only holds its gate open while someone stands on it. Press Stay so Pip can hold it!',
    map: [
      '###########',
      '#E@p..#...#',
      '#.....#.L.#',
      '#.....#...#',
      '#..a..A...#',
      '#.....#...#',
      '###########',
    ],
  },
  {
    id: 3, name: 'Lily Pond',
    hint: 'Pip floats over water. Moss is a thick little shrub, so thorns can\'t poke Moss!',
    map: [
      '#############',
      '#E@p.....#.L#',
      '#........#..#',
      '#~~~~~#tt##A#',
      '####~~at#...#',
      '#####~#t....#',
      '#############',
    ],
  },
  {
    id: 4, name: 'Twin Gate',
    hint: 'This gate needs both plates pressed at once. Once it opens, it stays open.',
    latch: 'B',
    map: [
      '#############',
      '#E@p....#####',
      '#.......#..L#',
      '#b......B.###',
      '####t########',
      '#b...########',
      '#############',
    ],
  },
];
