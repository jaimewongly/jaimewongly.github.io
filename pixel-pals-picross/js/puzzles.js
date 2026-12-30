// Pixel Pals: puzzle pictures.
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
      "....GG....",
      "..GGGGGG..",
      ".RRGGGGRR.",
      "RRYRRRRYRR",
      "RRRRRYRRRR",
      "RYRRRRRRYR",
      ".RRRYRRRR.",
      ".RRRRRRYR.",
      "..RYRRRR..",
      "...RRRR..."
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
      ".H......H.",
      ".HH....HH.",
      "..HPPPPH..",
      ".PPPPPPPP.",
      "PPWWPPWWPP",
      "PPWKPPWKPP",
      "PBBPPPPBBP",
      "PPPMMMMPPP",
      "PPPPTTPPPP",
      ".PPP..PPP."
    ]
  },
  {
    "id": "cottage",
    "name": "Cozy Cottage",
    "caption": "Where all the fuzzy friends meet for cocoa.",
    "palette": {
      "S": "#cfd8dc", "C": "#8d6e63", "R": "#e76f51", "W": "#f7e3b5",
      "L": "#ffd166", "D": "#8d5524", "K": "#ffd166", "G": "#80b918"
    },
    "rows": [
      "........SS",
      ".......C..",
      "....RR.C..",
      "...RRRRC..",
      "..RRRRRR..",
      ".RRRRRRRR.",
      ".WWWWWWWW.",
      ".WLWDDWLW.",
      ".WWWDKWWW.",
      "GGGGGGGGGG"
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
      "F": "#ff4d6d", "P": "#8d6e63", "R": "#e63946", "W": "#f9cf9f",
      "Y": "#ffd166", "D": "#3c096c", "G": "#80b918"
    },
    "rows": [
      "....PFF...",
      "....P.....",
      "....RR....",
      "...WRRW...",
      "..RWRRWR..",
      ".WRWRRWRW.",
      "YYYYYYYYYY",
      ".WRWDDWRW.",
      ".WRDDDDRW.",
      "GGGGGGGGGG"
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
      "....YY....",
      "...PPPP...",
      "..PPPSPP..",
      "GGFFFFFFGG",
      "GFKFFFFKFG",
      "GFBFRRFBFG",
      ".FFFFFFFF.",
      "..FMMMMF..",
      "...LLLL...",
      ".LWLWWLWL."
    ]
  },
  {
    "id": "teacup",
    "set": "pocket",
    "name": "Tiny Teacup",
    "caption": "Just big enough for one sip of something warm.",
    "palette": { "s": "#9fb0c4", "P": "#ff8fab", "S": "#a2d2ff" },
    "rows": [
      ".s...",
      "PPPP.",
      "PPPPP",
      ".PPP.",
      "SSSSS"
    ]
  },
  {
    "id": "cherries",
    "set": "pocket",
    "name": "Cherry Pair",
    "caption": "Two cherries who go everywhere together.",
    "palette": { "G": "#55a630", "R": "#e63946" },
    "rows": [
      "..G..",
      ".G.G.",
      "G...G",
      "RR.RR",
      "RR.RR"
    ]
  },
  {
    "id": "cactus",
    "set": "pocket",
    "name": "Little Cactus",
    "caption": "A prickly little friend who never needs a drink.",
    "palette": { "G": "#52b788" },
    "rows": [
      "..G..",
      "G.G..",
      "GGG.G",
      "..GGG",
      "..G.."
    ]
  },
  {
    "id": "sheriffstar",
    "set": "pocket",
    "name": "Sheriff Star",
    "caption": "Shiny and brave. Keeps the peace in town.",
    "palette": { "Y": "#ffc94a" },
    "rows": [
      "..Y..",
      "YYYYY",
      ".YYY.",
      "YY.YY",
      "Y...Y"
    ]
  },
  {
    "id": "icepop",
    "set": "pocket",
    "name": "Ice Pop",
    "caption": "Strawberry, and melting fast. Better hurry!",
    "palette": { "P": "#ff8fab", "p": "#ffc2d4", "S": "#d4a373" },
    "rows": [
      ".PPP.",
      ".PpP.",
      ".PPP.",
      "..S..",
      "..S.."
    ]
  },
  {
    "id": "acorn",
    "set": "pocket",
    "name": "Acorn",
    "caption": "A tiny snack, saved for a rainy day.",
    "palette": { "B": "#7f4f24", "T": "#d4a373" },
    "rows": [
      "..B..",
      ".BBB.",
      "BBBBB",
      ".TTT.",
      "..T.."
    ]
  },
  {
    "id": "carrot",
    "set": "pocket",
    "name": "Crunchy Carrot",
    "caption": "Pulled fresh from the carrot patch.",
    "palette": { "G": "#55a630", "O": "#f4844c" },
    "rows": [
      "..G.G.G.",
      "...GGG..",
      ".OOOOOO.",
      ".OOOOOO.",
      "..OOOO..",
      "..OOOO..",
      "...OO...",
      "...OO..."
    ]
  },
  {
    "id": "ladybug",
    "set": "pocket",
    "name": "Ladybug",
    "caption": "A little red beetle with lucky spots.",
    "palette": { "K": "#2b2d42", "R": "#e63946" },
    "rows": [
      ".K....K.",
      "..KKKK..",
      ".RRKKRR.",
      "RKRKKRKR",
      "RRRKKRRR",
      "RKRKKRKR",
      ".RRKKRR.",
      "..RKKR.."
    ]
  },
  {
    "id": "horseshoe",
    "set": "pocket",
    "name": "Lucky Horseshoe",
    "caption": "Hung the right way up, so the luck stays in.",
    "palette": { "H": "#9aa5b1", "K": "#5c6670" },
    "rows": [
      "HH....HH",
      "HK....KH",
      "HH....HH",
      "HK....KH",
      "HHH..HHH",
      ".HHHHHH.",
      "..HHHH..",
      "........"
    ]
  },
  {
    "id": "watermelon",
    "set": "pocket",
    "name": "Watermelon",
    "caption": "The juiciest slice of summer.",
    "palette": { "R": "#ff5c8a", "K": "#2b2d42", "G": "#55a630" },
    "rows": [
      "........",
      "RRRRRRRR",
      "RRRRRKRR",
      "RKRRRRRR",
      ".RRRKRR.",
      ".GRRRRG.",
      "..GGGG..",
      "........"
    ]
  },
  {
    "id": "dumpling",
    "set": "pocket",
    "name": "Dumpling",
    "caption": "Folded with love, eaten in one happy bite.",
    "palette": { "D": "#efd9b4", "w": "#c9a27e", "K": "#2b2d42", "P": "#ff8fab" },
    "rows": [
      "........",
      "..wDwD..",
      ".DwDwDD.",
      ".DDDDDD.",
      "DDKDDKDD",
      "DDDPPDDD",
      "DDDDDDDD",
      ".DDDDDD."
    ]
  },
  {
    "id": "snail",
    "set": "pocket",
    "name": "Garden Snail",
    "caption": "Takes the scenic route, every single time.",
    "palette": { "a": "#8d6e63", "S": "#e76f51", "s": "#f4a261", "B": "#e9cfa3", "K": "#2b2d42" },
    "rows": [
      "a.......",
      ".a..SSS.",
      ".a.SSsSS",
      "BB.SsSsS",
      "BKBSsSSS",
      "BBBSSSSS",
      ".BBBBBBB",
      "........"
    ]
  },
  {
    "id": "friedegg",
    "set": "pocket",
    "name": "Sunny Egg",
    "caption": "Sunny side up, the only way.",
    "palette": { "W": "#dfe5ee", "Y": "#ffc94a" },
    "rows": [
      "..WWW...",
      ".WWWWWW.",
      "WWWYYWWW",
      "WWYYYYWW",
      "WWYYYYWW",
      ".WWYYWWW",
      ".WWWWWW.",
      "..WWWW.."
    ]
  },
  {
    "id": "cheese",
    "set": "pocket",
    "name": "Cheese Wedge",
    "caption": "Holes included at no extra charge.",
    "palette": { "Y": "#ffd166" },
    "rows": [
      ".......Y",
      "......YY",
      "....YYYY",
      "..YYYYYY",
      "YYYYYYYY",
      "YY.YYYYY",
      "YYYYY.YY",
      "YYYYYYYY"
    ]
  },
  {
    "id": "teapot",
    "set": "treats",
    "name": "Teapot",
    "caption": "Always ready for one more cup.",
    "palette": { "L": "#ff8fab", "P": "#a2d2ff", "W": "#ffffff", "S": "#a2d2ff", "H": "#a2d2ff" },
    "rows": [
      "....LL....",
      "...LLLL...",
      "..PPPPPP..",
      "S.PPPPPPHH",
      "SSPPWPPP.H",
      ".SPPPPPP.H",
      "..PPPPPPHH",
      "..PPPPPP..",
      "...PPPP...",
      ".........."
    ]
  },
  {
    "id": "donut",
    "set": "treats",
    "name": "Sprinkle Donut",
    "caption": "Pink icing and a rainbow of sprinkles.",
    "palette": { "P": "#ffafcc", "D": "#d4a373", "Y": "#ffd166", "B": "#4ea8de" },
    "rows": [
      "...PPPP...",
      ".PPYPPBPP.",
      ".PBPPPPYP.",
      "PPPP..PPPP",
      "PYP....PBP",
      "DDD....DDD",
      "DDDD..DDDD",
      ".DDDDDDDD.",
      ".DDDDDDDD.",
      "...DDDD..."
    ]
  },
  {
    "id": "burger",
    "set": "treats",
    "name": "Burger",
    "caption": "Stacked tall, with extra cheese.",
    "palette": { "B": "#e9a35b", "W": "#fff3c4", "G": "#55a630", "Y": "#ffd166", "M": "#7f4f24" },
    "rows": [
      "...BBBB...",
      ".BBWBBWBB.",
      "BBBBBBBBBB",
      "GG.GGGG.GG",
      "YYYYYYYYYY",
      "MMMMMMMMMM",
      "MMMMMMMMMM",
      "BBBBBBBBBB",
      ".BBBBBBBB.",
      ".........."
    ]
  },
  {
    "id": "ramen",
    "set": "treats",
    "name": "Ramen Bowl",
    "caption": "Slurping is the polite thing to do.",
    "palette": { "s": "#9fb0c4", "N": "#ffe08a", "E": "#ffffff", "M": "#ff8fab", "B": "#e76f51", "D": "#9c4a32" },
    "rows": [
      "..s..s..s.",
      ".s..s..s..",
      "..s..s..s.",
      "NNEENNNNMM",
      "BBBBBBBBBB",
      "BBBBBBBBBB",
      ".BBBBBBBB.",
      "..BBBBBB..",
      "...DDDD...",
      ".........."
    ]
  },
  {
    "id": "icecream",
    "set": "treats",
    "name": "Double Scoop",
    "caption": "Strawberry on top, mint underneath.",
    "palette": { "P": "#ffafcc", "M": "#80ed99", "C": "#d4a373" },
    "rows": [
      "....PP....",
      "...PPPP...",
      "..PPPPPP..",
      "..PPPPPP..",
      ".MMMMMMMM.",
      ".MMMMMMMM.",
      "..CCCCCC..",
      "...CCCC...",
      "...CCCC...",
      "....CC...."
    ]
  },
  {
    "id": "pancakes",
    "set": "treats",
    "name": "Pancake Stack",
    "caption": "Butter on top and syrup down the sides.",
    "palette": { "Y": "#ffd166", "S": "#b5651d", "P": "#f4c27a", "E": "#c98a4b", "W": "#a2d2ff" },
    "rows": [
      "....YY....",
      ".SSSSSSSS.",
      "PPSPPPPSPP",
      "EEEEEEEEEE",
      ".PPPPPPPP.",
      "EEEEEEEEEE",
      ".PPPPPPPP.",
      "EEEEEEEEEE",
      "WWWWWWWWWW",
      ".........."
    ]
  },
  {
    "id": "taco",
    "set": "treats",
    "name": "Taco",
    "caption": "Crunchy shell, lots of good stuff inside.",
    "palette": { "Y": "#ffc94a", "y": "#e9a35b", "G": "#55a630", "R": "#e63946", "B": "#7f4f24" },
    "rows": [
      "..........",
      "..........",
      "..G.R.G...",
      ".GRGBGRG..",
      "YGBRGBRGYY",
      "YYyYYYyYYY",
      ".YYYYyYYY.",
      "..YyYYYY..",
      "...YYYY...",
      ".........."
    ]
  },
  {
    "id": "pie",
    "set": "treats",
    "name": "Cherry Pie",
    "caption": "Cooling on the windowsill. Do not touch. Yet.",
    "palette": { "C": "#e0a96d", "R": "#c9184a", "T": "#bfd8bd" },
    "rows": [
      "...CCCC...",
      ".CCRCRCC..",
      "CRCCCCCRC.",
      "CCRCRCRCC.",
      "CRCCCCCRC.",
      ".CCRCRCC..",
      "..CCCCC...",
      "TTTTTTTTTT",
      ".TTTTTTTT.",
      ".........."
    ]
  },
  {
    "id": "caterpillar",
    "set": "treats",
    "name": "Caterpillar",
    "caption": "Munching through the garden, one leaf at a time.",
    "palette": { "a": "#2b2d42", "H": "#80b918", "K": "#2b2d42", "G": "#52b788", "f": "#2d6a4f", "L": "#a7c957" },
    "rows": [
      "........a.",
      ".......HHH",
      ".GG.GG.HKH",
      "GGGGGGGHHH",
      "GGGGGGGGH.",
      ".GGGGGGG..",
      ".f.f.f.f..",
      "LLLLLLLLLL",
      ".LLLLLLLL.",
      "...LLL...."
    ]
  },
  {
    "id": "fireflyjar",
    "set": "treats",
    "name": "Firefly Jar",
    "caption": "Borrowed for one night, then set free.",
    "palette": { "L": "#b08968", "G": "#3d5a80", "Y": "#ffe066" },
    "rows": [
      ".........Y",
      "..LLLLLL..",
      "...GGGG...",
      ".GGGGGGGG.",
      "GGYGGGGGGG",
      "GGGGGGYGGG",
      "GGGYGGGGGG",
      "GGGGGGGYGG",
      "GYGGGGGGGG",
      ".GGGGGGGG."
    ]
  },
  {
    "id": "stagbeetle",
    "set": "treats",
    "name": "Stag Beetle",
    "caption": "Big jaws, gentle heart.",
    "palette": { "J": "#5b3a24", "H": "#3b2a20", "S": "#a86b32", "s": "#6b4423", "L": "#3b2a20" },
    "rows": [
      "..J....J..",
      ".JJ....JJ.",
      ".J......J.",
      "..JHHHHJ..",
      "...HHHH...",
      "LLSSssSSLL",
      ".SSSssSSS.",
      "LSSSssSSSL",
      ".SSSssSSS.",
      "L.SSssSS.L"
    ]
  },
  {
    "id": "cowboyhat",
    "set": "trail",
    "name": "Cowboy Hat",
    "caption": "Tip it to say howdy.",
    "palette": { "H": "#a0643c", "h": "#7a4a28", "b": "#e63946", "Y": "#ffc94a" },
    "rows": [
      "..........",
      "..........",
      "...HHHH...",
      "..HHhhHH..",
      "..HHHHHH..",
      "..bbYbbb..",
      "H.HHHHHH.H",
      "HHHHHHHHHH",
      ".HHHHHHHH.",
      ".........."
    ]
  },
  {
    "id": "boot",
    "set": "trail",
    "name": "Cowboy Boot",
    "caption": "Fancy stitching, made for walking.",
    "palette": { "B": "#a0643c", "s": "#f4c27a", "D": "#5b3a24" },
    "rows": [
      "BBBBBB....",
      ".BsBsB....",
      ".BBsBB....",
      ".BsBsB....",
      ".BBBBB....",
      ".BBBBB....",
      ".BBBBBB...",
      ".BBBBBBBB.",
      ".BBBBBBBBB",
      ".DD..DDDD."
    ]
  },
  {
    "id": "wagon",
    "set": "trail",
    "name": "Covered Wagon",
    "caption": "Packed up and rolling west.",
    "palette": { "O": "#8d6e63", "W": "#f6e3b4", "r": "#c9a27e", "b": "#a0643c", "k": "#3b2a20", "Q": "#c08552" },
    "rows": [
      "..OOOOO...",
      ".OWrWrWO..",
      "OWWrWrWWO.",
      "OWWrWrWWO.",
      "OWWrWrWWO.",
      "bbbbbbbbbb",
      ".kk...kk..",
      "kQQk.kQQk.",
      "kQQk.kQQk.",
      ".kk...kk.."
    ]
  },
  {
    "id": "campfire",
    "set": "trail",
    "name": "Campfire",
    "caption": "Stories, songs and marshmallows.",
    "palette": { "F": "#e76f51", "Y": "#ffd166", "L": "#8d5524", "S": "#9aa5b1" },
    "rows": [
      "....F.....",
      "...FF..F..",
      "...FYF.FF.",
      "..FFYFFFF.",
      "..FYYYYF..",
      ".FFYYYYFF.",
      "..FFFFFF..",
      "LL.LLLL.LL",
      "..LLLLLL..",
      "SS.SSSS.SS"
    ]
  },
  {
    "id": "ammonite",
    "set": "trail",
    "name": "Ammonite",
    "caption": "A spiral shell, older than the dinosaurs.",
    "palette": { "A": "#c9a27e" },
    "rows": [
      "...AAAA...",
      ".AAAAAAAA.",
      ".AA....AA.",
      "AA.AAAA.AA",
      "AA.A..A.AA",
      "AA.A.AA.AA",
      "AA.A...AAA",
      ".AA.AAAAA.",
      ".AAA....A.",
      "...AAAA..."
    ]
  },
  {
    "id": "rexskull",
    "set": "trail",
    "name": "Dino Skull",
    "caption": "All those teeth, and not one cavity.",
    "palette": { "B": "#b08968", "D": "#5b3a24", "T": "#f3e2bd" },
    "rows": [
      "..........",
      "..BBBBB...",
      ".BBBBBBBB.",
      "BB..BBBBBB",
      "BB..BBBB.B",
      "BBBBBBBBBB",
      ".TDTDTDTD.",
      ".DTDTDTDT.",
      "BBBBBBBBB.",
      ".BBBBBB..."
    ]
  },
  {
    "id": "jellyfish",
    "set": "museum",
    "name": "Moon Jelly",
    "caption": "Drifts past the big tank window every afternoon.",
    "palette": { "P": "#f497c0", "w": "#ffd6e8", "L": "#b585d6" },
    "rows": [
      "..PPPP..",
      ".PwPPPP.",
      "PwPPPPPP",
      "PPPPPPPP",
      ".L.LL.L.",
      ".L.L..L.",
      "L..L...L",
      "L...L..L"
    ]
  },
  {
    "id": "jewelbeetle",
    "set": "museum",
    "name": "Jewel Beetle",
    "caption": "The shiniest case in the whole beetle hall.",
    "palette": { "G": "#2a9d8f", "g": "#8be0c8", "D": "#1b5f57", "K": "#2b2d42" },
    "rows": [
      ".K....K.",
      "..KKKK..",
      "KGGDDGGK",
      ".GgDDGG.",
      "KGGDDGGK",
      ".GGDDGG.",
      "KGGDDGGK",
      "..GDDG.."
    ]
  },
  {
    "id": "pufferfish",
    "set": "museum",
    "name": "Pufferfish",
    "caption": "Puffs up whenever someone taps the glass.",
    "palette": { "Y": "#f6c453", "y": "#fbe7b0", "S": "#c98b2b", "K": "#2b2d42", "F": "#e9a03b", "M": "#e76f51" },
    "rows": [
      "...S..S...",
      "...YYYY...",
      ".SYYYYYYS.",
      ".YYKYYYYYF",
      "SYYYYYYYFF",
      "MYYYYYYYYF",
      ".yyyyyyyyS",
      ".Syyyyyy..",
      "...yyyy...",
      "...S..S..."
    ]
  },
  {
    "id": "octopus",
    "set": "museum",
    "name": "Octopus",
    "caption": "Eight arms, and every one of them curious.",
    "palette": { "O": "#e07a5f", "o": "#f4b393", "K": "#2b2d42" },
    "rows": [
      "...OOOO...",
      "..OOooOO..",
      ".OOOOOOOO.",
      ".OKOOOOKO.",
      ".OOOOOOOO.",
      ".OOOOOOOO.",
      "..OOOOOO..",
      ".OO.OO.OO.",
      "O.O.OO.O.O",
      "OO.O..O.OO"
    ]
  },
  {
    "id": "seahorse",
    "set": "museum",
    "name": "Seahorse",
    "caption": "Holds on to the sea grass with its curly tail.",
    "palette": { "S": "#f4a261", "s": "#f7d08a", "K": "#2b2d42", "F": "#e9c46a" },
    "rows": [
      "...S.S....",
      "...SSSS...",
      ".SSSKSS...",
      "....SSSS..",
      "...sSSSSF.",
      "...SSSSFF.",
      "...sSSSSF.",
      "....SSSS..",
      "....S.SS..",
      "....SSS..."
    ]
  },
  {
    "id": "starfish",
    "set": "museum",
    "name": "Starfish",
    "caption": "Found resting on the rocks in the tide pool tank.",
    "palette": { "O": "#f4845f", "o": "#ffc09f" },
    "rows": [
      "....OO....",
      "....OO....",
      "...OOOO...",
      "OOOOooOOOO",
      ".OOOooOOO.",
      "..OOOOOO..",
      "..OOOOOO..",
      ".OOO..OOO.",
      ".OO....OO.",
      "OO......OO"
    ]
  },
  {
    "id": "monstera",
    "set": "museum",
    "name": "Monstera Leaf",
    "caption": "The biggest leaf in the conservatory, holes and all.",
    "palette": { "M": "#2d8a57", "m": "#9fd8a8", "S": "#3f6b3a" },
    "rows": [
      "...MMMM...",
      ".MMMMmMMM.",
      "M.MMMmMM.M",
      "MM.MMmM.MM",
      ".MM.MmMMM.",
      "M..MMmM..M",
      "MMM.MmMMMM",
      ".MMMMmM.M.",
      "...MMmMM..",
      ".....S...."
    ]
  },
  {
    "id": "seaturtle",
    "set": "museum",
    "name": "Sea Turtle",
    "caption": "The oldest swimmer in the sea hall, and the calmest.",
    "palette": { "H": "#90be6d", "K": "#2b2d42", "S": "#588157", "g": "#c5d8a4" },
    "rows": [
      "...HHHH...",
      "..HKHHKH..",
      "...HHHH...",
      "HH.SSSS.HH",
      "HHSSggSSHH",
      ".SSgSSgSS.",
      ".SggSSggS.",
      "HHSSggSSHH",
      "HH.SSSS.HH",
      "....HH...."
    ]
  },
  {
    "id": "maki",
    "set": "teahouse",
    "name": "Salmon Maki",
    "caption": "Rolled tight, with a little cucumber for crunch.",
    "palette": { "N": "#264027", "W": "#f8f4e8", "S": "#f4845f", "G": "#90be6d" },
    "rows": [
      ".NNNNNN.",
      "NWWWWWWN",
      "NWWSSWWN",
      "NWSSSGWN",
      "NWSSGGWN",
      "NWWGGWWN",
      "NWWWWWWN",
      ".NNNNNN."
    ]
  },
  {
    "id": "macaron",
    "set": "teahouse",
    "name": "Macaron",
    "caption": "Rose flavour, with a soft cream middle.",
    "palette": { "P": "#f7a1c4", "p": "#e07ba5", "W": "#fbe6cf" },
    "rows": [
      "..PPPP..",
      ".PPPPPP.",
      "PPPPPPPP",
      "pPpPpPpP",
      "WWWWWWWW",
      "pPpPpPpP",
      "PPPPPPPP",
      ".PPPPPP."
    ]
  },
  {
    "id": "pudding",
    "set": "teahouse",
    "name": "Custard Pudding",
    "caption": "Wobbles on the plate, caramel running down.",
    "palette": { "C": "#8a4b1f", "Y": "#ffd166", "y": "#f2b84b", "B": "#9cc3d9" },
    "rows": [
      "..CCCC..",
      ".CCCCCC.",
      ".CYCCYC.",
      ".YYYYYY.",
      ".YYYYYY.",
      "YYYYYYYY",
      "yyyyyyyy",
      ".BBBBBB."
    ]
  },
  {
    "id": "boba",
    "set": "teahouse",
    "name": "Boba Tea",
    "caption": "Milk tea with chewy pearls at the bottom.",
    "palette": { "S": "#ef476f", "L": "#f6d6c5", "T": "#d4a373", "t": "#e6c29a", "K": "#3b2a20" },
    "rows": [
      "......S...",
      ".....S....",
      ".LLLLSLLL.",
      ".LLLLSLLL.",
      ".TTTTTTTT.",
      "..tTTTTT..",
      "..tTTTTT..",
      "..tTTTTT..",
      "..KTKTKT..",
      "...KTKK..."
    ]
  },
  {
    "id": "eggtart",
    "set": "teahouse",
    "name": "Egg Tart",
    "caption": "Flaky pastry, still warm from the oven.",
    "palette": { "C": "#c98b3e", "c": "#a86b2a", "Y": "#ffd166", "o": "#b5651d" },
    "rows": [
      "..CcCcCc..",
      ".cYYYYYYC.",
      "CYYYYYYYYc",
      "cYYooYYYYC",
      "CYYooYYYYc",
      "cYYYYYooYC",
      "CYYYYYooYc",
      "cYYYYYYYYC",
      ".CYYYYYYc.",
      "..cCcCcC.."
    ]
  },
  {
    "id": "melonsoda",
    "set": "teahouse",
    "name": "Melon Soda Float",
    "caption": "Fizzy green soda with a scoop and a cherry on top.",
    "palette": { "S": "#3b6e3b", "R": "#e63946", "V": "#fbe3b8", "v": "#e9c48f", "G": "#8fb3c4", "L": "#6fd16a", "l": "#c8f5b8" },
    "rows": [
      "......S...",
      ".....RR...",
      "..VVVRRV..",
      ".GVVVVVVVG",
      ".GvLLLLLLG",
      ".GLLLlLLLG",
      ".GLlLLLLLG",
      ".GLLLLLlLG",
      "..GLLLLLG.",
      "...GGGGG.."
    ]
  },
  {
    "id": "lantern",
    "set": "teahouse",
    "name": "Paper Lantern",
    "caption": "Hangs over the tea house door and glows at dusk.",
    "palette": { "R": "#d62828", "r": "#f25c54", "Y": "#e9c46a", "K": "#5a4636" },
    "rows": [
      "....KK....",
      "..YYYYYY..",
      ".RRrRRrRR.",
      "RRRrRRrRRR",
      "RRrRRRRrRR",
      "RRrRRRRrRR",
      "RRRrRRrRRR",
      ".RRrRRrRR.",
      "..YYYYYY..",
      "....YY...."
    ]
  },
  {
    "id": "shortcake",
    "set": "teahouse",
    "name": "Strawberry Shortcake",
    "caption": "Sponge, cream and berries, stacked just so.",
    "palette": { "R": "#e63946", "r": "#ff8fa3", "G": "#55a630", "W": "#fbe0e6", "Y": "#f2cc8f", "y": "#e0b070", "B": "#9cc3d9" },
    "rows": [
      "....GG....",
      "...RRRR...",
      "...RrRR...",
      ".W..RR..W.",
      "WWWWWWWWWW",
      "YYYYYYYYYY",
      "WRrWRrWRrW",
      "YYYYYYYYYY",
      "yyyyyyyyyy",
      ".BBBBBBBB."
    ]
  },
  {
    "id": "tulip",
    "set": "seasons",
    "name": "Spring Tulip",
    "caption": "The first flower up in the town square.",
    "palette": { "R": "#e63946", "r": "#ff8fa3", "G": "#55a630" },
    "rows": [
      ".R.RR.R.",
      ".RRRRRR.",
      ".RrRRRR.",
      ".RrRRRR.",
      "..RRRR..",
      "G..GG...",
      "GG.GG.GG",
      ".GGGGGG."
    ]
  },
  {
    "id": "blossom",
    "set": "seasons",
    "name": "Cherry Blossom",
    "caption": "Blooms along the lane by the school every spring.",
    "palette": { "P": "#f28ab2", "p": "#fcd5e3", "Y": "#e8b04a" },
    "rows": [
      "..P..P..",
      "..PPPP..",
      "PP.PP.PP",
      "PPPYYPPP",
      ".PpYYpP.",
      "..PPPP..",
      ".PPP.PP.",
      ".PP..PP."
    ]
  },
  {
    "id": "mitten",
    "set": "seasons",
    "name": "Winter Mitten",
    "caption": "Hand-knit, and very good at snowballs.",
    "palette": { "M": "#c1121f", "m": "#e5383b", "C": "#efd9b4", "c": "#d4b483" },
    "rows": [
      "....MMMM..",
      "...MMmMMM.",
      "...MmMMMM.",
      ".MM.MMMMM.",
      "MMM.MMMMM.",
      "MMMMMMMMM.",
      ".MMMMMMMM.",
      "..MMMMMMM.",
      ".CcCcCcCcC",
      ".CcCcCcCcC"
    ]
  },
  {
    "id": "mapleleaf",
    "set": "seasons",
    "name": "Maple Leaf",
    "caption": "Autumn's best colour, caught on the way down.",
    "palette": { "O": "#e76f51", "o": "#f4a261", "B": "#8d5524" },
    "rows": [
      "....O.....",
      "O..OOO..O.",
      "OO.OOO.OO.",
      ".OOOoOOO..",
      "OOOOoOOOO.",
      ".OOOoOOO..",
      "..OOoOO...",
      ".OO.B.OO..",
      "....B.....",
      "....B....."
    ]
  },
  {
    "id": "pumpkin",
    "set": "seasons",
    "name": "Pumpkin",
    "caption": "Picked from the patch for the harvest fair.",
    "palette": { "P": "#f4a261", "p": "#e07a3f", "G": "#6a994e" },
    "rows": [
      "....GG....",
      ".....G....",
      ".PPpPPpPP.",
      "PPpPPPPpPP",
      "PpPPPPPPpP",
      "PpPPPPPPpP",
      "PpPPPPPPpP",
      "PPpPPPPpPP",
      ".PPpPPpPP.",
      "..PPPPPP.."
    ]
  },
  {
    "id": "umbrella",
    "set": "seasons",
    "name": "Rain Umbrella",
    "caption": "Open it up, spring showers are on the way.",
    "palette": { "U": "#4ea8de", "u": "#a2d2ff", "H": "#5a4636" },
    "rows": [
      "....HH....",
      "..UUuuUU..",
      ".UUUuuUUU.",
      "UUUuuuuUUU",
      "U.U.UU.U.U",
      "....H.....",
      "....H.....",
      "....H.....",
      "..H.H.....",
      "...H......"
    ]
  },
  {
    "id": "snowypine",
    "set": "seasons",
    "name": "Snowy Pine",
    "caption": "Dusted with the first snow of winter.",
    "palette": { "G": "#2d6a4f", "W": "#d6e6f5", "B": "#8d5524" },
    "rows": [
      "....WW....",
      "....GG....",
      "...WWWW...",
      "...GGGG...",
      "..WWGWWW..",
      "..GGGGGG..",
      ".WWWGWWWW.",
      ".GGGGGGGG.",
      "GGGGGGGGGG",
      "....BB...."
    ]
  },
  {
    "id": "sunflower",
    "set": "seasons",
    "name": "Sunflower",
    "caption": "Taller than everyone at the summer fair.",
    "palette": { "Y": "#ffd166", "B": "#7f5539", "b": "#5e3a1f", "G": "#55a630" },
    "rows": [
      "..Y.YY.Y..",
      ".YYYYYYYY.",
      "YYYBBBBYYY",
      ".YBbBbBbY.",
      "YYbBbBbBYY",
      ".YYBBBBYY.",
      "..YYYYYY..",
      ".GG.G.GG..",
      "..GGGGG...",
      "....G....."
    ]
  },
  {
    "id": "lionface",
    "set": "friends",
    "name": "Lion",
    "caption": "The chess champion of the arcade, mane and all.",
    "palette": { "O": "#e8945a", "Y": "#ffcf7a", "K": "#3b2a22", "W": "#fff0d0", "N": "#c2603a", "B": "#ffb0c0" },
    "rows": [
      "..OOOOOO..",
      ".OOOOOOOO.",
      "OOYYYYYYOO",
      "OOYKYYKYOO",
      "OYBYYYYBYO",
      "OYYWNNWYYO",
      "OOYWWWWYOO",
      ".OOYYYYOO.",
      "..OOOOOO..",
      "....OO...."
    ]
  },
  {
    "id": "leeleeface",
    "set": "friends",
    "name": "Leelee",
    "caption": "Dim sum host, piano player, keeper of the ribbon bow.",
    "palette": { "K": "#5e5359", "W": "#e8d6c0", "E": "#fffaf2", "R": "#ff8fb0", "N": "#3b2a22", "D": "#e0607e" },
    "rows": [
      "KK.RDDR.KK",
      "KKKRWWRKKK",
      ".KWWWWWWK.",
      "WWKKWWKKWW",
      "WKEKWWKEKW",
      "WKKKWWKKKW",
      "WWWWNNWWWW",
      ".WWWWWWWW.",
      "..WWWWWW..",
      "...WWWW..."
    ]
  },
  {
    "id": "luigiface",
    "set": "friends",
    "name": "Luigi",
    "caption": "A tuxedo cat who is always dressed for the occasion.",
    "palette": { "G": "#7d7a8f", "W": "#ece2d4", "K": "#3b2a22", "P": "#ff8fb0", "I": "#ffb6c6" },
    "rows": [
      "GG......GG",
      "GGG....GGG",
      "GIGGGGGGIG",
      "GGGGWWGGGG",
      "GGKGWWGKGG",
      "GGGWWWWGGG",
      "GGWWPPWWGG",
      ".GWWWWWWG.",
      "..WWWWWW..",
      "...WWWW..."
    ]
  },
  {
    "id": "daisyface",
    "set": "friends",
    "name": "Daisy",
    "caption": "The carrot patch's bunny, ears always listening.",
    "palette": { "C": "#e6c2a4", "P": "#ffc2d0", "K": "#3b2a22", "N": "#ff8fb0", "B": "#ffb0c0" },
    "rows": [
      "..C....C..",
      ".CP....PC.",
      ".CP....PC.",
      ".CC....CC.",
      "..CCCCCC..",
      ".CCCCCCCC.",
      "CCKCCCCKCC",
      "CBCCNNCCBC",
      ".CCCCCCCC.",
      "..CCCCCC.."
    ]
  },
  {
    "id": "snowballface",
    "set": "friends",
    "name": "Snowball",
    "caption": "A little white pig with a very round snout.",
    "palette": { "W": "#f6dccb", "P": "#f0a990", "N": "#b8664c", "K": "#3b2a22", "E": "#e8b59e" },
    "rows": [
      "EE......EE",
      "EEW....WEE",
      ".WWWWWWWW.",
      "WWKWWWWKWW",
      "WWWWWWWWWW",
      "WWPPPPPPWW",
      "WWPNPPNPWW",
      "WWPPPPPPWW",
      ".WWWWWWWW.",
      "..WWWWWW.."
    ]
  },
  {
    "id": "cheeseface",
    "set": "friends",
    "name": "Cheese",
    "caption": "The hamster of the tubes, cheeks full of snacks.",
    "palette": { "O": "#e9a25a", "C": "#fff0d6", "P": "#ffb6c6", "K": "#3b2a22", "N": "#c2603a", "B": "#ffb0c0" },
    "rows": [
      ".OO....OO.",
      "OPPO..OPPO",
      "OOOOOOOOOO",
      "OOOOOOOOOO",
      "OOKOOOOKOO",
      "OCCOOOOCCO",
      "CCCCNNCCCC",
      "CBCCCCCCBC",
      ".CCCCCCCC.",
      "..CCCCCC.."
    ]
  },
  {
    "id": "skunkyface",
    "set": "friends",
    "name": "Skunky",
    "caption": "Runs the cookie box and smells only of cookies.",
    "palette": { "S": "#4a3f5c", "W": "#f3ece4", "K": "#3b2a22", "P": "#ffb6c6", "N": "#5a4636" },
    "rows": [
      "SS......SS",
      "SPS....SPS",
      "SSSSWWSSSS",
      "SSSSWWSSSS",
      "SKWSWWSWKS",
      "SSSSWWSSSS",
      "SSSWWWWSSS",
      ".SSWNNWSS.",
      "..SWWWWS..",
      "...SSSS..."
    ]
  },
  {
    "id": "pipface",
    "set": "friends",
    "name": "Pip",
    "caption": "The circus seal, balancing his favourite ball.",
    "palette": { "R": "#ef476f", "Y": "#ffd166", "G": "#7f9bb3", "W": "#d6e4ee", "K": "#3b2a22", "N": "#3b2a22" },
    "rows": [
      "....RY....",
      "....YR....",
      "...GNNG...",
      "..GGWWGG..",
      ".GKGWWGKG.",
      ".GGGGGGGG.",
      "..GGGGGG..",
      "GGGGGGGGGG",
      "..GGGGGG..",
      "...GGGG..."
    ]
  },
  {
    "id": "windmill",
    "set": "town",
    "name": "Windmill",
    "caption": "Turning slowly on the hill above town.",
    "palette": { "B": "#b07a52", "H": "#6b4a32", "T": "#d9b58a", "D": "#8d5524", "G": "#80b918" },
    "rows": [
      "BB......BB",
      "BBB....BBB",
      "...B..B...",
      "....HH....",
      "...BTTB...",
      "BBB.TT.BBB",
      "BB.TTTT.BB",
      "...TTTT...",
      "..TTDDTT..",
      "GGGGGGGGGG"
    ]
  },
  {
    "id": "lighthouse",
    "set": "town",
    "name": "Lighthouse",
    "caption": "Keeps a light on for every boat in the bay.",
    "palette": { "R": "#e63946", "W": "#fdf0e0", "Y": "#ffd166", "K": "#5a4636", "B": "#4ea8de", "D": "#8d5524" },
    "rows": [
      "....RR....",
      "...RRRR...",
      "YY.KYYK.YY",
      "..KKKKKK..",
      "...WWWW...",
      "...RRRR...",
      "...WWWW...",
      "..RRRRRR..",
      "..WWDDWW..",
      "BBBBBBBBBB"
    ]
  },
  {
    "id": "carousel",
    "set": "town",
    "name": "Carousel",
    "caption": "Round and round, with music the whole way.",
    "palette": { "Y": "#ffd166", "R": "#ef476f", "W": "#fde8c8", "P": "#c9a227", "H": "#f3d7b0", "B": "#8d6e63" },
    "rows": [
      "....YY....",
      "..RRWWRR..",
      ".RWWRRWWR.",
      "RRRRRRRRRR",
      "Y.Y.YY.Y.Y",
      "..PHPPHP..",
      ".HHHPPHHH.",
      ".HPHPPHPH.",
      "..P.PP.P..",
      "BBBBBBBBBB"
    ]
  },
  {
    "id": "steamtrain",
    "set": "town",
    "name": "Steam Train",
    "caption": "The morning train, right on time.",
    "palette": { "S": "#cfd8dc", "K": "#3c3c4a", "G": "#2d8a57", "R": "#e63946", "W": "#fefae0", "Y": "#ffd166", "T": "#8d6e63" },
    "rows": [
      "..SS......",
      ".S........",
      ".KK...RRRR",
      ".KK....RWR",
      "GGGGGG.RWR",
      "GGGGGGGRRR",
      "YGGGGGGRRR",
      "RRRRRRRRRR",
      ".KK.KK.KK.",
      "TTTTTTTTTT"
    ]
  },
  {
    "id": "ferriswheel",
    "set": "town",
    "name": "Ferris Wheel",
    "caption": "From the very top you can see the whole town.",
    "palette": { "P": "#9d4edd", "R": "#ef476f", "Y": "#ffd166", "B": "#4cc9f0", "K": "#8d6e63", "G": "#80b918" },
    "rows": [
      "..RKKKKB..",
      ".KKK..KKK.",
      "KK.K..K.KK",
      "Y...PP...Y",
      "K...PP...K",
      "KK.K..K.KK",
      ".KKK..KKK.",
      "..BKKKKR..",
      "..K....K..",
      "GGGGGGGGGG"
    ]
  },
  {
    "id": "balloon",
    "set": "town",
    "name": "Hot Air Balloon",
    "caption": "Floats over the fair every summer evening.",
    "palette": { "R": "#ef476f", "Y": "#ffd166", "K": "#8d6e63", "B": "#a0522d" },
    "rows": [
      "...YRRY...",
      ".RYYRRYYR.",
      "RRYYRRYYRR",
      "RRYYRRYYRR",
      ".RYYRRYYR.",
      "..YYRRYY..",
      "...YRRY...",
      "...K..K...",
      "....BB....",
      "....BB...."
    ]
  },
  {
    "id": "teashop",
    "set": "town",
    "name": "Tea Shop",
    "caption": "Two chairs, one window and the best scones in town.",
    "palette": { "R": "#e76f51", "W": "#fde8c8", "C": "#f2cc8f", "L": "#9cc3d9", "D": "#8d5524", "K": "#ffd166" },
    "rows": [
      "..CCCCCC..",
      "..CLLLLC..",
      "RWRWRWRWRW",
      "RWRWRWRWRW",
      ".R.R.R.R.R",
      ".CCCCCCCC.",
      ".CLLCCDDC.",
      ".CLLCCDDC.",
      ".CCCCCDKC.",
      "DDDDDDDDDD"
    ]
  },
  {
    "id": "mailbox",
    "set": "town",
    "name": "Mailbox",
    "caption": "Flag up: a letter is on its way.",
    "palette": { "B": "#4ea8de", "K": "#1d3557", "F": "#e63946", "P": "#8d6e63", "G": "#80b918" },
    "rows": [
      ".BBBBB..",
      "BBBBBBFF",
      "BKKKKBFF",
      "BBBBBBF.",
      "BBBBBBF.",
      "...PP...",
      "...PP...",
      "GGGGGGGG"
    ]
  },
  {
    "id": "yarnball",
    "set": "snug",
    "name": "Ball of Yarn",
    "caption": "Soft, squishy and already a little tangled.",
    "palette": { "Y": "#f08aa0", "D": "#c4506e" },
    "rows": [
      "..YYYY..",
      ".YDYYYY.",
      "YYYDDYYY",
      "YDYYYDYY",
      "YYDDYYDY",
      ".YYYDDY.",
      "..YYYYDD",
      ".......D"
    ]
  },
  {
    "id": "quiltsquare",
    "set": "snug",
    "name": "Quilt Square",
    "caption": "One patch of a quilt that took all winter.",
    "palette": { "R": "#e76f51", "Y": "#ffd166", "B": "#4ea8de", "G": "#80b918" },
    "rows": [
      "RRR..BBB",
      "RYR..BGB",
      "RRR..BBB",
      "...YY...",
      "...YY...",
      "BBB..RRR",
      "BGB..RYR",
      "BBB..RRR"
    ]
  },
  {
    "id": "candle",
    "set": "snug",
    "name": "Candle",
    "caption": "For reading late, long after bedtime.",
    "palette": { "F": "#ffb703", "Y": "#ffe08a", "W": "#e07a5f", "K": "#5a4636", "B": "#c9a227" },
    "rows": [
      "...F....",
      "..FYF...",
      "..FYF...",
      "...K....",
      "..WWW...",
      "..WWW...",
      "BBBBBBB.",
      ".BBBBB.."
    ]
  },
  {
    "id": "bookstack",
    "set": "snug",
    "name": "Pile of Books",
    "caption": "To be read, then read again.",
    "palette": { "R": "#e63946", "B": "#4ea8de", "G": "#2d8a57", "Y": "#ffd166", "P": "#9d4edd", "W": "#fdf0e0" },
    "rows": [
      "...YY.....",
      "..RRRRRR..",
      "..RWWWWR..",
      ".BBBBBBBB.",
      ".BYBBBBYB.",
      "..GGGGGGG.",
      "..GWWWWWG.",
      "PPPPPPPPP.",
      "PYPPPPPYP.",
      "PPPPPPPPP."
    ]
  },
  {
    "id": "armchair",
    "set": "snug",
    "name": "Armchair",
    "caption": "The comfiest seat in the whole house.",
    "palette": { "R": "#c8553d", "r": "#e07a5f", "D": "#8d5524" },
    "rows": [
      "..RRRRRR..",
      ".RrrrrrrR.",
      ".RrrrrrrR.",
      ".RrrrrrrR.",
      "RRRRRRRRRR",
      "RrRrrrrRrR",
      "RrRrrrrRrR",
      "RRRRRRRRRR",
      ".D......D.",
      ".D......D."
    ]
  },
  {
    "id": "readinglamp",
    "set": "snug",
    "name": "Reading Lamp",
    "caption": "Clicked on for one more chapter.",
    "palette": { "Y": "#f2a65a", "B": "#8d6e63" },
    "rows": [
      "...YY...",
      "..YYYY..",
      ".YYYYYY.",
      "...BB...",
      "...BB...",
      "...BB...",
      "..BBBB..",
      ".BBBBBB."
    ]
  },
  {
    "id": "button",
    "set": "snug",
    "name": "Sewing Button",
    "caption": "Found in the sewing tin, the best one.",
    "palette": { "B": "#4ea8de" },
    "rows": [
      ".BBB.",
      "B.B.B",
      "BBBBB",
      "B.B.B",
      ".BBB."
    ]
  },
  {
    "id": "alarmclock",
    "set": "snug",
    "name": "Alarm Clock",
    "caption": "Ten more minutes, please.",
    "palette": { "R": "#e63946", "W": "#fdf0e0", "K": "#3b2a22", "Y": "#ffd166" },
    "rows": [
      "YY....YY",
      "YRRRRRRY",
      "RWWKWWWR",
      "RWWKWWWR",
      "RWWKKKWR",
      "RWWWWWWR",
      ".RRRRRR.",
      ".R....R."
    ]
  }
]/*JSON-END*/;
