// Pixel Pals Picross: puzzle pictures.
//
// Every puzzle is a small pixel drawing. Each letter is a colour from that
// puzzle's palette and "." is an empty square. The clue numbers are worked out
// from the drawing itself, so adding a puzzle is just drawing a new grid here.
//
// Keep the part between JSON-START and JSON-END as strict JSON (double quotes,
// no trailing commas): tools/check_puzzles.py reads it to prove every puzzle
// can be solved with logic alone and has exactly one answer.

window.PUZZLES = /*JSON-START*/[
  {
    "id": "heart",
    "name": "Little Heart",
    "caption": "Every collection starts with a little love.",
    "palette": { "r": "#ff5c8a", "w": "#ffc2d4" },
    "rows": [
      ".r.r.",
      "rwrrr",
      "rrrrr",
      ".rrr.",
      "..r.."
    ]
  },
  {
    "id": "mushroom",
    "name": "Spotty Mushroom",
    "caption": "Found growing next to a very cozy log.",
    "palette": { "r": "#e8483f", "w": "#fff6e9", "c": "#f3dcb5" },
    "rows": [
      ".rrr.",
      "rwrwr",
      "rrrrr",
      ".ccc.",
      ".ccc."
    ]
  },
  {
    "id": "ember",
    "name": "Ember the Fuzzball",
    "caption": "A red fuzzy friend who gives the best hugs.",
    "palette": {
      "Y": "#ffd166", "R": "#e63946", "W": "#ffffff", "K": "#2b2d42",
      "P": "#ff8fab", "M": "#7a1020"
    },
    "rows": [
      "Y........Y",
      ".YR.RR.RY.",
      ".RRRRRRRR.",
      "RRWWRRWWRR",
      "RRWKRRWKRR",
      "RPRRRRRRPR",
      "RRMRRRRMRR",
      "RRRMMMMRRR",
      ".RRRRRRRR.",
      ".RR....RR."
    ]
  },
  {
    "id": "onigiri",
    "name": "Happy Onigiri",
    "caption": "A rice ball with a big smile and a nori jacket.",
    "palette": {
      "W": "#f2e8d0", "K": "#2b2d42", "P": "#ffafcc", "M": "#c9184a", "N": "#2d6a4f"
    },
    "rows": [
      "....WW....",
      "...WWWW...",
      "..WWWWWW..",
      "..WKWWKW..",
      ".WPWMMWPW.",
      ".WWWWWWWW.",
      "WWWNNNNWWW",
      "WWWNNNNWWW",
      "WWWNNNNWWW",
      ".WWNNNNWW."
    ]
  },
  {
    "id": "pizza",
    "name": "Pizza Slice",
    "caption": "Extra cheese, extra pepperoni, extra happy.",
    "palette": { "C": "#d4a373", "Y": "#ffd166", "P": "#d62828", "G": "#55a630" },
    "rows": [
      "CCCCCCCCCC",
      "CYYPYYYYYC",
      ".YPPYYYPY.",
      ".YYYYYPPY.",
      "..YYPYYY..",
      "..YPPYYY..",
      "...YYYY...",
      "...YYGY...",
      "....YY....",
      "....YY...."
    ]
  },
  {
    "id": "bloop",
    "name": "Bloop",
    "caption": "A blue fuzzy friend who is always a little surprised.",
    "palette": {
      "Y": "#ffd166", "B": "#4ea8de", "W": "#ffffff", "K": "#2b2d42",
      "M": "#1d3557", "T": "#ff8fab"
    },
    "rows": [
      "....Y.....",
      "....B.....",
      "..BBBBBB..",
      ".BWWBBWWB.",
      "BBWKBBKWBB",
      "BBBBBBBBBB",
      "BBBMMMMBBB",
      "BBBBTTBBBB",
      ".BBBBBBBB.",
      "B.B.BB.B.B"
    ]
  },
  {
    "id": "cupcake",
    "name": "Cupcake",
    "caption": "Strawberry frosting, sprinkles and a cherry on top.",
    "palette": {
      "C": "#e63946", "P": "#ffafcc", "S": "#80ed99", "Y": "#ffd166",
      "L": "#a2d2ff", "D": "#7fb8f0"
    },
    "rows": [
      "....CC....",
      "...PPPP...",
      "..PYPPPP..",
      ".PPPPPSPP.",
      "PPPSPPPPYP",
      ".LDLDLDLD.",
      ".LDLDLDLD.",
      "..DLDLDL..",
      "..DLDLDL..",
      "..DLDLDL.."
    ]
  },
  {
    "id": "cocoa",
    "name": "Cocoa Mug",
    "caption": "Warm hands, warm heart, marshmallows optional.",
    "palette": {
      "S": "#c8d3e0", "M": "#e07a5f", "C": "#7f4f24", "H": "#ffffff", "D": "#bfd8bd"
    },
    "rows": [
      "..S..S....",
      "...S..S...",
      "..S..S....",
      "MMMMMMMM..",
      "MCCCCCCMMM",
      "MMMMMMMM.M",
      "MMHMHMMM.M",
      "MMHHHMMMMM",
      "MMMHMMMM..",
      "DDDDDDDDD."
    ]
  },
  {
    "id": "potpal",
    "name": "Pot Pal",
    "caption": "A tiny plant friend. Water once a week, hug daily.",
    "palette": {
      "G": "#52b788", "g": "#2d6a4f", "T": "#e76f51", "K": "#2b2d42", "P": "#ffafcc"
    },
    "rows": [
      "...G..G...",
      ".GG.GG.GG.",
      ".GgGGgGgG.",
      "..GGgGGG..",
      "...GGgG...",
      "TTTTTTTTTT",
      ".TTTTTTTT.",
      ".TTKTTKTT.",
      "..TTPPTT..",
      "..TTTTTT.."
    ]
  },
  {
    "id": "strawberry",
    "name": "Big Strawberry",
    "caption": "Picked at the very top of summer.",
    "palette": { "G": "#55a630", "R": "#ef476f", "Y": "#ffe066" },
    "rows": [
      ".......G.......",
      "......GG.......",
      "...GGGGGGGGG...",
      "..RRGGGGGGGRR..",
      ".RRRRRGGGRRRRR.",
      ".RYRRRRRRRRRYR.",
      "RRRRRYRRRYRRRRR",
      "RRYRRRRRRRRRYRR",
      "RRRRRRRYRRRRRRR",
      ".RRYRRRRRRRYRR.",
      ".RRRRRYRRRRRRR.",
      "..RRRRRRRRYRR..",
      "...RRYRRRRRR...",
      "....RRRRRRR....",
      "......RRR......"
    ]
  },
  {
    "id": "plum",
    "name": "Plum the Purple",
    "caption": "Looks grumpy, is actually a big softie.",
    "palette": {
      "H": "#ffd166", "P": "#9d4edd", "W": "#ffffff", "K": "#2b2d42",
      "B": "#ff8fab", "M": "#3c096c", "T": "#ff4d6d"
    },
    "rows": [
      "..H.........H..",
      "..HH.......HH..",
      "...HP.P.P.PH...",
      "..PPPPPPPPPPP..",
      ".PPPPPPPPPPPPP.",
      "PPPWWWPPPWWWPPP",
      "PPPWKWPPPWKWPPP",
      "PPPWWWPPPWWWPPP",
      "PPBBPPPPPPPBBPP",
      "PPPPPMMMMMPPPPP",
      "PPPPPMTTTMPPPPP",
      "PPPPPPMMMPPPPPP",
      ".PPPPPPPPPPPPP.",
      ".PPPPPPPPPPPPP.",
      ".PPP.......PPP."
    ]
  },
  {
    "id": "cottage",
    "name": "Cozy Cottage",
    "caption": "Where all the fuzzy friends meet for cocoa.",
    "palette": {
      "S": "#cfd8dc", "C": "#8d6e63", "R": "#e76f51", "W": "#fefae0",
      "L": "#ffd166", "D": "#8d5524", "K": "#ffd166", "G": "#80b918"
    },
    "rows": [
      ".........SS....",
      "..........SS...",
      "..........CC...",
      ".......R..CC...",
      "......RRR.CC...",
      ".....RRRRRCC...",
      "....RRRRRRRC...",
      "...RRRRRRRRR...",
      "..RRRRRRRRRRR..",
      ".RRRRRRRRRRRRR.",
      "..WWWWWWWWWWW..",
      "..WLLWWWWWLLW..",
      "..WLLWDDDWLLW..",
      "..WWWWDKDWWWW..",
      "GGGGGGDDDGGGGGG"
    ]
  },
  {
    "id": "popcorn",
    "set": "circus",
    "name": "Popcorn Pal",
    "caption": "Freshly popped and very proud of it.",
    "palette": {
      "W": "#fff3c4", "Y": "#ffc94a", "R": "#e63946", "S": "#ffffff",
      "L": "#ffe5ec", "K": "#2b2d42", "M": "#ff8fab"
    },
    "rows": [
      "...WW.W...",
      ".WWYWWWW..",
      "WWWWWYWWWW",
      "WYWWWWWYWW",
      "RSRSRSRSRS",
      ".LLKLLKLL.",
      ".LLLMMLLL.",
      ".RSRSRSRS.",
      "..SRSRSR..",
      "..SRSRSR.."
    ]
  },
  {
    "id": "cottoncandy",
    "set": "circus",
    "name": "Cotton Candy",
    "caption": "A pink cloud you're allowed to eat.",
    "palette": {
      "P": "#ffafcc", "B": "#a2d2ff", "K": "#2b2d42", "M": "#e05780",
      "C": "#f6bd60", "c": "#f7ede2"
    },
    "rows": [
      "..PPP.PP..",
      ".PPPPPPPP.",
      "PPBBPPPPBP",
      "PPPKPPKPPP",
      ".PPPMMPPB.",
      "..PBPPPP..",
      "....CC....",
      "....Cc....",
      "....cC....",
      "....CC...."
    ]
  },
  {
    "id": "candyapple",
    "set": "circus",
    "name": "Candy Apple",
    "caption": "Crunchy, shiny and just a little bit sticky.",
    "palette": { "T": "#b08968", "R": "#d00000", "W": "#ffb3b3", "S": "#ffd166" },
    "rows": [
      "....T...S.",
      "....T.....",
      ".RRRTRRRR.",
      "RRWRRRRRRR",
      "RWRRRRRRRR",
      "RRRRRRRRRR",
      "RRRRRRRRRR",
      ".RRRRRRRR.",
      ".R.RR.R.R.",
      "...R......"
    ]
  },
  {
    "id": "snowcone",
    "set": "circus",
    "name": "Snow Cone",
    "caption": "Three flavours, zero brain freeze. Probably.",
    "palette": {
      "R": "#ff5c8a", "Y": "#ffd166", "B": "#4ea8de", "C": "#8ecae6",
      "K": "#2b2d42", "M": "#ff8fab"
    },
    "rows": [
      "...RRYY...",
      "..RRRYYB..",
      ".RRRYYYBB.",
      "RRRRYYYBBB",
      "CCCCCCCCCC",
      ".CCKCCKCC.",
      "..CCMMCC..",
      "...CCCC...",
      "...CCCC...",
      "....CC...."
    ]
  },
  {
    "id": "bigtop",
    "set": "circus",
    "name": "The Big Top",
    "caption": "Roll up, roll up! The show is about to start.",
    "palette": {
      "F": "#ff4d6d", "P": "#8d6e63", "R": "#e63946", "W": "#fde8c8",
      "Y": "#ffd166", "D": "#3c096c", "G": "#80b918"
    },
    "rows": [
      ".......FF......",
      ".......P.......",
      "......RWR......",
      ".....WRWRW.....",
      "....RWRWRWR....",
      "...WRWRWRWRW...",
      "..RWRWRWRWRWR..",
      ".WRWRWRWRWRWRW.",
      "YYYYYYYYYYYYYYY",
      ".WRWRWRWRWRWRW.",
      ".WRWRWDDDWRWRW.",
      ".WRWRDDDDDRWRW.",
      ".WRWRDDDDDRWRW.",
      ".WRWRDDDDDRWRW.",
      "GGGGGGGGGGGGGGG"
    ]
  },
  {
    "id": "clown",
    "set": "circus",
    "name": "Cutie Clown",
    "caption": "Honk honk! The friendliest face under the big top.",
    "palette": {
      "Y": "#ffd166", "P": "#9d4edd", "S": "#ffd166", "G": "#4cc9f0",
      "F": "#fbd3bd", "K": "#2b2d42", "B": "#ff8fab", "R": "#ff4d6d",
      "M": "#e63946", "L": "#ffd166", "W": "#ffffff"
    },
    "rows": [
      ".......Y.......",
      "......PPP......",
      ".....PPSPP.....",
      "....PPPPPPP....",
      ".GG.FFFFFFF.GG.",
      "GGGFFFFFFFFFGGG",
      "GGFFFKFFFKFFFGG",
      "GGFFFKFFFKFFFGG",
      ".GFBBFRRRFBBFG.",
      "..FFFFRRRFFFF..",
      "..FMFFFFFFFMF..",
      "...FMMMMMMMF...",
      "....FFFFFFF....",
      ".....LLLLL.....",
      "....LWLWLWL...."
    ]
  }
]/*JSON-END*/;
