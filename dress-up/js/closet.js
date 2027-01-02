// Dress-Up Closet: dress the arcade friends in the things they already wear, in new colours.
// The formula (Jaime, 2026-12-22): tried-and-true pieces each friend already has, in solid colours;
// patterns only where a game already draws them (Tumble's socks, Cookie Box's cookies, Leelee's dim sum).
// Choices save to the shared key "cozy.wardrobe" on jaimewongly.github.io, so games can pick them up later:
//   {"v":1,"tumble":{"overalls":"mint","sock":"hearts"},"capy":{"fruit":"peach","lei":"seaglass"}, ...}
// Only choices that differ from the usual (everyday) look are stored ("v":2; see VISIT below).
(function () {
  "use strict";
  const KEY = "cozy.wardrobe", OWN = "dressup.v1";

  // ---------------- the friends and their pieces ----------------
  // piece: { id, label, crop (viewBox for the tile picture), options: [{ id, label, c: {token: colour} } | { id, label, f: frag key }] }
  // The first option is the friend's look in their own game; the usual look is that, except where VISIT says otherwise.
  const FRIENDS = [
    { id: "tumble", name: "Tumble", game: "Sock Drawer and Flea Market", pieces: [
      { id: "overalls", label: "Overalls", crop: "40 140 120 104", options: [
        { id: "denim", label: "Denim", c: { ov: "#6f9fd8", ovp: "#5b88c2" } },
        { id: "tomato", label: "Tomato", c: { ov: "#ee8079", ovp: "#d9655e" } },
        { id: "mint", label: "Mint", c: { ov: "#8fd3bd", ovp: "#72bea5" } },
        { id: "mustard", label: "Mustard", c: { ov: "#ebb54a", ovp: "#d29a35" } },
      ] },
      { id: "sock", label: "Sock", marker: "ITEM", crop: "128 140 80 80", options: [
        { id: "hearts", label: "Sky hearts", f: "hearts" },
        { id: "daisies", label: "Daisies", f: "daisies" },
        { id: "zigzag", label: "Zigzag", f: "zigzag" },
        { id: "gingham", label: "Gingham", f: "gingham" },
        { id: "stars", label: "Starry night", f: "stars" },
        { id: "dots", label: "Butter dots", f: "dots" },
        { id: "rainbow", label: "Rainbow", f: "rainbow" },
        { id: "none", label: "Nothing in hand", f: "none" },
      ] },
    ] },
    { id: "capy", name: "Capy", game: "Little Lagoons", pieces: [
      { id: "fruit", label: "Head", marker: "HAT", options: [
        { id: "yuzu", label: "Yuzu", f: "yuzu" }, { id: "peach", label: "Peach", f: "peach" }, { id: "lime", label: "Lime", f: "lime" },
        { id: "strawberry", label: "Strawberry", f: "strawberry" }, { id: "pineapple", label: "Pineapple", f: "pineapple" }, { id: "orange", label: "Orange", f: "orange" },
        { id: "banana", label: "Banana", f: "banana" },
      ] },
      // Jaime (batch 7): a neckerchief instead of the lei, in Daisy's triangular gingham style
      { id: "lei", label: "Neck", marker: "NECK", crop: "48 140 104 92", options: [
        { id: "hibiscus", label: "Hibiscus lei", f: "lei", c: { l0: "#ffa3bd", l1: "#ef7396", l2: "#ff8466", l3: "#e0563c", l4: "#ffc94a", l5: "#f2a92c", l6: "#ee4e5c", l7: "#c23442" } },
        { id: "seaglass", label: "Sea glass lei", f: "lei", c: { l0: "#9fdcc6", l1: "#5fb89c", l2: "#8fd0e8", l3: "#5aa8c8", l4: "#fff3dc", l5: "#ffc94a", l6: "#9fdcc6", l7: "#5fb89c" } },
        { id: "sunshine", label: "Sunshine lei", f: "lei", c: { l0: "#fff3dc", l1: "#ffc94a", l2: "#ffc94a", l3: "#f2a92c", l4: "#ffe08a", l5: "#ff9a4d", l6: "#ff9a4d", l7: "#e0763c" } },
        { id: "coral", label: "Coral lei", f: "lei", c: { l0: "#fff3dc", l1: "#ff8466", l2: "#ff8466", l3: "#e0563c", l4: "#fff3dc", l5: "#ff8466", l6: "#ff8466", l7: "#e0563c" } },
        { id: "k-red", label: "Red gingham", f: "kerchief", c: { nk: "#e8504f" } }, { id: "k-sky", label: "Sky gingham", f: "kerchief", c: { nk: "#6fa8de" } },
        { id: "k-meadow", label: "Meadow gingham", f: "kerchief", c: { nk: "#6fbf5f" } }, { id: "k-butter", label: "Butter gingham", f: "kerchief", c: { nk: "#ebb54a" } },
      ] },
    ] },
    { id: "baba", name: "Baba", game: "Choo-Choo Circuit", pieces: [
      { id: "cap", label: "Cap", crop: "44 14 112 90", options: [
        { id: "blue", label: "Blue stripes", c: { cap: "#7fa7d6", capb: "#5b7fb4", caps: "#fffaf3", badge: "#ffd166" } },
        { id: "green", label: "Green stripes", c: { cap: "#8cc98a", capb: "#5f9e6a", caps: "#fffaf3", badge: "#ffd166" } },
        { id: "red", label: "Red stripes", c: { cap: "#ee6a60", capb: "#c4463e", caps: "#fffaf3", badge: "#fffaf3" } },
        { id: "solid-red", label: "Solid red", c: { cap: "#e5605a", capb: "#c4463e", caps: "#e5605a", badge: "#ffd166" } },
        { id: "solid-navy", label: "Solid navy", c: { cap: "#56709f", capb: "#3f5682", caps: "#56709f", badge: "#ffd166" } },
        { id: "solid-forest", label: "Solid forest", c: { cap: "#6aa96b", capb: "#4f8a55", caps: "#6aa96b", badge: "#ffd166" } },
        { id: "solid-mustard", label: "Solid mustard", c: { cap: "#f0c055", capb: "#d9a63e", caps: "#f0c055", badge: "#fff6dc" } },
      ] },
      { id: "neck", label: "Neckerchief", crop: "40 136 120 90", options: [
        { id: "red", label: "Red", c: { nk: "#e5534b", nkd: "#d8433b" } },
        { id: "yellow", label: "Yellow", c: { nk: "#f5bf4f", nkd: "#e0a93c" } },
        { id: "sky", label: "Sky", c: { nk: "#7fa7d6", nkd: "#5b7fb4" } },
        { id: "forest", label: "Forest", c: { nk: "#6aa96b", nkd: "#4f8a55" } },
        // Jaime (2026-12-22): the polka-dot scarf from the first mock-up, back in
        { id: "dots", label: "Polka dot", c: { nk: "url(#bdots)", nkd: "url(#bdotsd)" },
          defs: '<pattern id="bdots" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#e5534b"/><circle cx="2" cy="2" r="1.5" fill="#fffaf3"/><circle cx="6" cy="6" r="1.5" fill="#fffaf3"/></pattern>' +
            '<pattern id="bdotsd" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#d8433b"/><circle cx="2" cy="2" r="1.5" fill="#fffaf3"/><circle cx="6" cy="6" r="1.5" fill="#fffaf3"/></pattern>' },
      ] },
    ] },
    { id: "skunky", name: "Skunky", game: "Cookie Box", pieces: [
      // Jaime (2026-12-22): her hat can change too (the one piece that isn't a recolour)
      { id: "head", label: "Head", marker: "HAT", crop: "34 -30 160 160", options: [
        { id: "chef", label: "Chef's hat", f: "chef" }, { id: "flower", label: "Flower, pink", f: "flower", c: { skf: "#ff9ab5" } }, { id: "none", label: "No hat", f: "none" },
      ] },
      // (Jaime, 2026-12-23) one tile per cookie, every cookie in her bakery
      { id: "hand", label: "In paw", marker: "ITEM", options: "COOKIES" },
    ] },
    { id: "leelee", name: "Leelee", game: "Dim Sums", pieces: [
      { id: "bow", label: "Bow", crop: "60 140 80 70", options: [
        { id: "mustard", label: "Mustard", c: { bow: "#f5bf4f" } }, { id: "mint", label: "Mint", c: { bow: "#8fd3bd" } },
        { id: "coral", label: "Coral", c: { bow: "#ff8466" } }, { id: "sky", label: "Sky", c: { bow: "#7fb6e8" } }, { id: "red", label: "Red", c: { bow: "#e5534b" } },
      ] },
      { id: "dimsum", label: "Dim sum", marker: "ITEM", crop: "128 104 84 84", options: [
        { id: "hargow", label: "Har gow", f: "hargow" }, { id: "siumai", label: "Siu mai", f: "siumai" }, { id: "bao", label: "Bao", f: "bao" },
        { id: "tart", label: "Egg tart", f: "tart" }, { id: "xlb", label: "Soup dumpling", f: "xlb" }, { id: "mango", label: "Mango pudding", f: "mango" },
        { id: "none", label: "Nothing in hand", f: "none" },
      ] },
    ] },
    { id: "jingles", name: "Jingles", game: "Big Top Meadow", pieces: [
      // Jaime (2026-12-22): the hat and ruff are one look, so each hat brings its own ruff (the ruff can still change after)
      { id: "hat", label: "Jester hat", crop: "50 -14 100 84", options: [
        { id: "teal", label: "Teal and red", c: { h1: "#4ecdc4", h2: "#ff6b6b", hb: "#ffd166" }, pair: { ruff: "yellow" } },
        { id: "sky", label: "Sky and butter", c: { h1: "#7fb6e8", h2: "#f5c95a", hb: "#ff8466" }, pair: { ruff: "cream" } },
        { id: "mint", label: "Mint and coral", c: { h1: "#8fd3bd", h2: "#ff8466", hb: "#ffd166" }, pair: { ruff: "coral" } },
        { id: "navy", label: "Navy and red", c: { h1: "#56709f", h2: "#ff6b6b", hb: "#ffd166" }, pair: { ruff: "sky" } },
      ] },
      { id: "ruff", label: "Ruff", crop: "40 132 120 84", options: [
        { id: "yellow", label: "Yellow", c: { rf: "#ffd166", rfd: "#f2b43a" } }, { id: "cream", label: "Cream", c: { rf: "#fff6dc", rfd: "#ecd9b0" } },
        { id: "coral", label: "Coral", c: { rf: "#ffc4b4", rfd: "#f5a08a" } }, { id: "sky", label: "Sky", c: { rf: "#cfe6f7", rfd: "#a9cdea" } },
        { id: "mint", label: "Mint", c: { rf: "#bfe7d6", rfd: "#98d3bd" } },
      ] },
      // Jaime (batch 6): the circus ball only made sense in Big Top Meadow; empty paws are his usual, or a jingle stick
      { id: "hand", label: "In paw", marker: "ITEM", crop: "112 146 104 104", options: [
        { id: "none", label: "Nothing in hand", f: "none" }, { id: "stick", label: "Jingle stick", f: "stick" },
      ] },
    ] },
    { id: "daisy", name: "Daisy", game: "Carrot Patch", pieces: [
      { id: "neck", label: "Neckerchief", crop: "52 140 110 74", options: [
        { id: "red", label: "Red gingham", c: { nk: "#e8504f" } }, { id: "sky", label: "Sky gingham", c: { nk: "#6fa8de" } },
        { id: "meadow", label: "Meadow gingham", c: { nk: "#6fbf5f" } }, { id: "butter", label: "Butter gingham", c: { nk: "#ebb54a" } },
        { id: "navy", label: "Navy gingham", c: { nk: "#56709f" } },
      ] },
    ] },
    // (2026-12-23) Parcel Post's postal cap and satchel are Camel's now (Jaime); Mabel wears the shared things
    { id: "mabel", name: "Mabel", game: "Beetle Match", pieces: [] },
    // id "snowball": the polar bear, shown as Pudding (he was Snowball until 2026-12-24; the id stays snowball so saved outfits and progress are kept)
    { id: "snowball", name: "Pudding", game: "Snowfall Stars", pieces: [
      { id: "scarf", label: "Scarf", crop: "40 136 120 100", options: [
        { id: "coral", label: "Coral", c: { sc: "#ff7a6b", scs: "#fff4e8" } }, { id: "sky", label: "Sky", c: { sc: "#7fb6e8", scs: "#fff4e8" } },
        { id: "mint", label: "Mint", c: { sc: "#8fd3bd", scs: "#fff4e8" } }, { id: "red", label: "Red", c: { sc: "#e5534b", scs: "#fff4e8" } },
        { id: "mustard", label: "Mustard", c: { sc: "#ebb54a", scs: "#fff4e8" } },
      ] },
    ] },
    { id: "hazel", name: "Hazel", game: "Rain Garden", pieces: [
      { id: "band", label: "Hatband", crop: "20 6 160 90", options: [
        { id: "green", label: "Leaf green", c: { hb: "#8fd47a" } }, { id: "sky", label: "Sky", c: { hb: "#8fc6f0" } },
        { id: "coral", label: "Coral", c: { hb: "#ff9a7a" } }, { id: "butter", label: "Butter", c: { hb: "#f5c95a" } },
      ] },
      { id: "flowers", label: "Hat flowers", crop: "90 20 90 74", options: [
        { id: "pink", label: "Pink", c: { fl: "#ff9ab5" } }, { id: "white", label: "White", c: { fl: "#fffaf2" } },
        { id: "yellow", label: "Yellow", c: { fl: "#ffd45c" } }, { id: "coral", label: "Coral", c: { fl: "#ff8466" } },
      ] },
    ] },
    { id: "lion", name: "Lion", game: "Chess Pals", pieces: [
      // his own crown from Chess Pals; the Spider Solitaire crowns came off in batch 11
      { id: "style", label: "Head", marker: "HAT", options: [
        { id: "chess", label: "His own crown", f: "chess" },
      ] },
      { id: "crown", label: "Crown colour", crop: "56 2 88 68", options: [
        { id: "gold", label: "Gold", c: { cr: "#ffd166" } }, { id: "silver", label: "Silver", c: { cr: "#e2e6ee" } }, { id: "rose", label: "Rose gold", c: { cr: "#f5b99a" } },
      ] },
      { id: "gem", label: "Jewel", crop: "56 2 88 68", options: [
        { id: "pink", label: "Pink", c: { gem: "#ff8fb8" } }, { id: "sky", label: "Sky", c: { gem: "#7fb6e8" } },
        { id: "mint", label: "Mint", c: { gem: "#7fd1b4" } }, { id: "red", label: "Ruby", c: { gem: "#e5534b" } },
      ] },
    ] },
    { id: "pepper", name: "Pepper", game: "Cozy Kitchen", pieces: [
      { id: "neck", label: "Neckerchief", crop: "50 136 100 76", options: [
        { id: "red", label: "Red", c: { nk: "#e5534b", nkd: "#d8433b" } }, { id: "sky", label: "Sky", c: { nk: "#7fa7d6", nkd: "#5b7fb4" } },
        { id: "mint", label: "Mint", c: { nk: "#8fd3bd", nkd: "#72bea5" } }, { id: "mustard", label: "Mustard", c: { nk: "#ebb54a", nkd: "#d29a35" } },
      ] },
    ] },
    // (2026-12-24) Mochi, the orange cat, retired from the cast (Jaime): Luigi and Lenteja take her places. A saved
    // Mochi outfit or favourite from before is simply not read any more (see readFavs and chosen)
    // Lenteja, the grey Persian cat (Jaime, 2026-12-24), in the place Mochi left. Her home was Spot of Tea, retired 2027-01-01 (she now has no home game; 2026-12-25; Snowball took Bonk-a-Clown's booth). The house body
    // with her own fluffy head, so every shared piece fits her as it fits the rest. Her party hat and ball stay in her game.
    { id: "lenteja", name: "Lenteja", game: "Clover Journal", pieces: [] },
    { id: "pip", name: "Pip", game: "Big Top Meadow", pieces: [
      { id: "ball", label: "Ball", crop: "62 -8 76 64", options: [
        { id: "coral", label: "Coral", c: { ball: "#ff8070", band: "#fff4dc" } }, { id: "sky", label: "Sky", c: { ball: "#7fb6e8", band: "#fff4dc" } },
        { id: "mint", label: "Mint", c: { ball: "#8fd3bd", band: "#fff4dc" } }, { id: "butter", label: "Butter", c: { ball: "#f5c95a", band: "#fff4dc" } },
        { id: "red", label: "Red", c: { ball: "#ee5a5a", band: "#fff4dc" } },
      ] },
    ] },
    // Batch 9: Luigi (drawn on the house cat, as only a picture of him existed), Cheese and Rosie
    { id: "luigi", name: "Luigi", game: "Yarn Paws", pieces: [
      { id: "bowtie", label: "Bow tie", crop: "64 144 72 56", options: [
        { id: "sky", label: "Sky", c: { bt: "#7fb6e8" } }, { id: "navy", label: "Navy", c: { bt: "#56709f" } },
        { id: "red", label: "Red", c: { bt: "#e5534b" } }, { id: "mint", label: "Mint", c: { bt: "#7fd1b4" } }, { id: "butter", label: "Butter", c: { bt: "#f5c95a" } },
      ] },
    ] },
    { id: "cheese", name: "Cheese", game: "Hamster Tubes", pieces: [] },
    // (2026-12-24) Snowball, the white pig, joins the cast (Jaime): Lofty's host and Breezy Blimp's friend. His id is
    // "snowpig": "snowball" is the polar bear's (shown as Pudding). The house body with his own round head, so every
    // shared piece fits him. His own things: a brass bell on a ribbon, a paper pinwheel and a toy windmill on a stick.
    { id: "snowpig", name: "Snowball", game: "Lofty", pieces: [
      { id: "ribbon", label: "Bell ribbon", crop: "52 140 96 64", options: [
        { id: "mustard", label: "Bell ribbon, mustard", c: { rb: "#ebb54a" } }, { id: "red", label: "Bell ribbon, red", c: { rb: "#d9534f" } },
        { id: "coral", label: "Bell ribbon, coral", c: { rb: "#ff7a6b" } }, { id: "mint", label: "Bell ribbon, mint", c: { rb: "#8fd3bd" } },
        { id: "sky", label: "Bell ribbon, sky", c: { rb: "#7fb6e8" } }, { id: "navy", label: "Bell ribbon, navy", c: { rb: "#3f5175" } },
      ] },
    ] },
    // (2027-01-02) Typhoon joins the cast (Jaime's locked look): the water dragon, Castles in the Sky's friend and cover
    // buddy. Aqua, a narrow head, two pale-gold horns, short whiskers, tall side fins, little wings and a fin tail, drawn by
    // the game's own code (little-constellations/js/typhoon.js) on the house body. Nothing of his own to wear or hold.
    { id: "typhoon", name: "Typhoon", game: "Castles in the Sky", pieces: [] },
    // (2026-12-27) Blueberry, the horse, joins the cast (Jaime: "Blueberry approved... he should join everybody"): Trail
    // Ride's pony, standing up. The house body with his own head, tall ears and a swept-back indigo crest, so every shared
    // piece fits him. Nothing of his own to wear or hold: the closet dresses him.
    { id: "blueberry", name: "Blueberry", game: "Trail Ride", pieces: [] },
    // (2026-12-23) Pickle, the Chess Pals alligator, joins the cast (Jaime named him after her own alligator plush)
    { id: "gator", name: "Pickle", game: "Chess Pals", pieces: [] },
    // (2026-12-23) Camel joins the cast (Jaime picked the "pear head"): Parcel Post's delivery camel, in its postal cap and satchel
    { id: "camel", name: "Camel", game: "Parcel Post", frag: (sel) => ({ BAGSTRAP: sel.bag === "none" ? "none" : "own" }), pieces: [
      { id: "cap", label: "Cap", crop: "56 6 88 64", options: [
        { id: "sky", label: "Sky", c: { cap: "#8fbdf0", capd: "#6f9fd6" } }, { id: "red", label: "Tomato", c: { cap: "#ee8079", capd: "#d9655e" } },
        { id: "mint", label: "Mint", c: { cap: "#8fd3bd", capd: "#72bea5" } }, { id: "mustard", label: "Mustard", c: { cap: "#ebb54a", capd: "#d29a35" } },
      ] },
      { id: "bag", label: "Satchel", marker: "BAG", crop: "100 170 80 70", options: [
        { id: "yellow", label: "Yellow", f: "own", c: { bag: "#f7cf55" } }, { id: "coral", label: "Coral", f: "own", c: { bag: "#ff8466" } },
        { id: "mint", label: "Mint", f: "own", c: { bag: "#8fd3bd" } }, { id: "sky", label: "Sky", f: "own", c: { bag: "#8fc6f0" } },
        { id: "none", label: "No satchel", f: "none" },
      ] },
    ] },
    // Rosie is the teapot: her Strawberry patch (her usual since 2026-12-29), her earlier colour drafts (Teacup Cryptics rounds 1 to 3) and two new designs
    { id: "rosie", name: "Rosie", game: "Teacup Cryptics", pieces: [
      { id: "pot", label: "Teapot", marker: "PAT", crop: "-6 30 212 220", options: [
        // (Jaime, 2026-12-29: "our best Rosie ever") the Strawberry patch is her usual look now, everywhere; the Rosebud
        // pink she started in stays as an option, and anyone who saved another pot keeps it
        { id: "berries", label: "Strawberry patch", f: "berries", c: { pt: "#fff6ea", ld: "#ee6a6a", kn: "#9fd8a8", pw: "#9fd8a8" } },
        { id: "pink", label: "Rosebud pink", f: "pink", c: { pt: "#fff6ea", ld: "#f7b2cc", kn: "#fff6ea", pw: "#f7b2cc" } },
        { id: "sage", label: "Rosebud sage", f: "sage", c: { pt: "#fff6ea", ld: "#cfe2c4", kn: "#f7b2cc", pw: "#cfe2c4" } },
        { id: "butter", label: "Rosebud butter", f: "butter", c: { pt: "#fff6ea", ld: "#fbe6a2", kn: "#f7b2cc", pw: "#fbe6a2" } },
        { id: "blue", label: "Butter and blue", f: "blue", c: { pt: "#fff6ea", ld: "#c4dcf2", kn: "#fbe6a2", pw: "#c4dcf2" } },
        { id: "peach", label: "Peach and sage", f: "peach", c: { pt: "#fff6ea", ld: "#cfe2c4", kn: "#ffd5b6", pw: "#ffd5b6" } },
        { id: "dots", label: "Pink polka dots", f: "dots", c: { pt: "#f7b2cc", ld: "#fff6ea", kn: "#f7b2cc", pw: "#fff6ea" } },
        { id: "hearts", label: "Mint hearts", f: "hearts", c: { pt: "#c6e8c8", ld: "#fff0b8", kn: "#f7b2cc", pw: "#fff6ea" } },
        { id: "stripes", label: "Cafe stripes", f: "stripes", c: { pt: "#fff6ea", ld: "#c4dcf2", kn: "#fbe6a2", pw: "#c4dcf2" } },
      ] },
    ] },
  ];
  // the round picker icons: a square crop centred on each face (measured from the drawings: house-kit heads sit at
  // 100,104; Tile Garden's Hazel and Skunky at 100,101; the lion's mane makes his face wider)
  const FACE = { hazel: [100, 101, 180], skunky: [100, 101, 180], lion: [100, 106, 198], rosie: [100, 146, 196], cheese: [100, 110, 184],
    typhoon: [100, 102, 190] };   // Typhoon: the circle takes in both horns and the fins' feet (2027-01-02)
  for (const f of FRIENDS) { const [cx, cy, S] = FACE[f.id] || [100, 104, 176]; f.head = `${cx - S / 2} ${cy - S / 2} ${S} ${S}`; f.dx = cx - 100; f.dy = cy - 104; }
  // ---------------- things held in a paw (Jaime, batch 6): every holder can also hold nothing ----------------
  const HAND = {
    baba: [["ticket", "Ticket"], ["controller", "Remote control"], ["whistle", "Whistle"], ["engine", "Toy engine"]],
    daisy: [["carrot", "Carrot"], ["can", "Watering can"], ["sunflower", "Sunflower"]],
    lion: [["k", "King"], ["q", "Queen"], ["r", "Rook"], ["b", "Bishop"], ["n", "Knight"], ["p", "Pawn"]],
    gator: [["b", "Bishop"], ["k", "King"], ["q", "Queen"], ["r", "Rook"], ["n", "Knight"], ["p", "Pawn"]],
    hazel: [["acorn", "Acorn"]],
    cheese: [["seed", "Sunflower seed"]],
    snowpig: [["pinwheel", "Paper pinwheel"], ["windmill", "Toy windmill"]],
  };
  for (const f of FRIENDS) if (HAND[f.id]) f.pieces.push({ id: "hand", label: "In paw", marker: "ITEM", crop: `${(f.dx || 0) + 112} 146 104 104`,
    options: HAND[f.id].map(([k, label]) => ({ id: k, label, f: k })).concat([{ id: "none", label: "Nothing in hand", f: "none" }]) });

  // ---------------- head pieces for everyone (Jaime, batches 2 to 4) ----------------
  // Every friend has a Head tab: their own headgear (if they wear one), nothing, or any shared piece: a party hat,
  // the flower from Hazel's sun hat, Baba's ball cap, Hamster Tubes' sprout, a leaf, or a fruit from Capy's
  // set (Capy keeps all of his). The shared pieces (window.HEADS) are drawn for the house kit's head (top y 52, centre x 100);
  // T moves them onto a friend whose game places the head differently, and ear is where the flower tucks in [x, y, turn].
  // (batch 14) two-tone ball caps, no stripes: a crown colour and a brim colour, drawn from the navy cap
  if (window.HEADS && HEADS["cap-navy"]) for (const [k, c1, c2] of [["cap-cream-red", "#fff4dc", "#e5534b"], ["cap-red-cream", "#e5534b", "#fff4dc"],
    ["cap-sky-navy", "#9fcbf0", "#56709f"], ["cap-mint-cream", "#8fd3bd", "#fff4dc"], ["cap-butter-tomato", "#f7d36e", "#ee6b5f"], ["cap-sage-brown", "#a3b98a", "#8a5f40"]])
    HEADS[k] = HEADS["cap-navy"].split("#56709f").join(c1).split("#3f5682").join(c2);
  // (Jaime, 2026-12-23) the tucked-in flower in more colours; the centre goes coral where it would vanish in butter petals
  const FLOWERS = [["red", "#e5534b"], ["coral", "#ff8466"], ["butter", "#f7d36e", "#ff9f5a"], ["mint", "#8fd3bd"], ["sky", "#9fcbf0"], ["white", "#fffaf2"]];
  if (window.HEADS && HEADS.flower) for (const [k, c, mid] of FLOWERS) HEADS["flower-" + k] = HEADS.flower.split("#ff9ab5").join(c).split("#ffd45a").join(mid || "#ffd45a");
  const SHARED = [["party", "Party hat"], ["party-mint", "Party hat, mint"], ["flower", "Flower, pink"], ...FLOWERS.map(([k]) => ["flower-" + k, "Flower, " + k]),
    ["cap-navy", "Ball cap, navy"], ["cap-red", "Ball cap, red"], ["cap-sky", "Ball cap, sky"], ["cap-mint", "Ball cap, mint"], ["cap-butter", "Ball cap, butter"], ["cap-cream-red", "Ball cap, cream and red"], ["cap-red-cream", "Ball cap, red and cream"], ["cap-sky-navy", "Ball cap, sky and navy"], ["cap-mint-cream", "Ball cap, mint and cream"], ["cap-butter-tomato", "Ball cap, butter and tomato"], ["cap-sage-brown", "Ball cap, sage and brown"], ["sprout", "Sprout"], ["leaf", "Little leaf"], ["leaf2", "Leaf"], ["leafhat", "Leaf hat"], ["lily", "Round leaf"],
    ["bird-yellow", "Songbird, yellow"], ["bird-blue", "Songbird, blue"], ["bird-robin", "Songbird, robin"],
    // every fruit but the yuzu, which stays Capy's alone (Jaime, batch 5)
    ["peach", "Peach"], ["lime", "Lime"], ["strawberry", "Strawberry"], ["pineapple", "Pineapple"], ["orange", "Orange"], ["banana", "Banana"]];
  // the chef's hat in its variants (Pepper and Skunky)
  const CHEF_OPTS = [["pink", "Chef's hat, pink flowers"], ["blue", "Chef's hat, blue flowers"], ["band", "Chef's hat, flower band"], ["ribbon", "Chef's hat, ribbon"]];
  const HEAD = {
    tumble: { ear: [148, 60, 20] }, capy: { ear: [144, 66, 20] },
    // Baba (Jaime, 2027-01-02): every hat sits small and high, so his tan eyebrows show under it
    baba: { own: "Conductor's cap", ear: [150, 64, 20], at: {
      "gift-acorn": "translate(100,76) scale(.84) translate(-100,-91)", "gift-cowboy": "translate(100,77) scale(.84) translate(-100,-92)",
      "gift-beanie": "translate(100,76) scale(.82) translate(-100,-92)", "gift-buckethat": "translate(100,80) scale(.84) translate(-100,-95)",
      leafhat: "translate(100,76) scale(.66) translate(-100,-91)", lily: "translate(0,-15)" }, skip: ["cap-navy", "cap-red", "cap-sky", "cap-mint", "cap-butter", "cap-cream-red", "cap-red-cream", "cap-sky-navy", "cap-mint-cream", "cap-butter-tomato", "cap-sage-brown"] },
    daisy: { ear: [128, 60, 10] }, pepper: { own: "Chef's hat", ear: [148, 60, 20] },
    jingles: { own: "Jester hat", ear: [150, 64, 20] }, pip: { own: "Ball", T: "translate(0,-6)", ear: [148, 64, 20] },
    leelee: { ear: [150, 64, 20] }, mabel: { ear: [148, 66, 20] }, snowball: { ear: [150, 64, 20] },
    lion: { T: "translate(0,-2)", ear: [150, 64, 20] }, hazel: { own: "Sun hat", T: "translate(0,-6)", ear: [151, 80, 20] },
    skunky: { T: "translate(0,-6)", ear: [151, 80, 20] },
    luigi: { ear: [148, 60, 20] }, cheese: { ear: [146, 68, 20] },
    // Lenteja's ears are small and set wide on her fluffy head: a flower tucks in just under the right one, so the ear still shows
    lenteja: { ear: [166, 84, 30] },
    // Snowball's ears lean forward over his round head: a flower tucks in at the foot of the right one
    snowpig: { ear: [152, 66, 20] },
    // Blueberry's crest sweeps over his crown: a flower tucks in at the foot of his right ear; ball caps sit 18 higher so
    // the brim clears his brows (Jaime, 2026-12-27)
    blueberry: { ear: [136, 66, 20], at: Object.fromEntries(["cap-navy", "cap-red", "cap-sky", "cap-mint", "cap-butter", "cap-cream-red", "cap-red-cream", "cap-sky-navy", "cap-mint-cream", "cap-butter-tomato", "cap-sage-brown"]
      .map((k) => [k, "translate(0,-18)"])) },
    // Typhoon's two horns rise from his crown and his tall fins stand out at the sides: a flower tucks in between the right
    // horn and the right fin (2027-01-02; hats and the rest are fitted on the sweep sheet)
    // ball caps sit 7 higher so the brim clears his brows and the horns show on both sides of the crown
    typhoon: { ear: [150, 78, 20], at: Object.assign({ party: "translate(0,11) rotate(-8 100 56)", "party-mint": "translate(0,11) rotate(-8 100 56)" }, Object.fromEntries(["cap-navy", "cap-red", "cap-sky", "cap-mint", "cap-butter", "cap-cream-red", "cap-red-cream", "cap-sky-navy", "cap-mint-cream", "cap-butter-tomato", "cap-sage-brown"]
      .map((k) => [k, "translate(0,-7)"]))) },
    // Pickle's eyes sit up on two bumps, so his hats sit higher, between them, and a flower tucks on the right bump;
    // (Jaime, 2026-12-23) a full-size ball cap was goofy: it's small, on his middle bump; the leaf hat would hide his eyes
    // the camel (Jaime, 2026-12-23): hats smaller, sitting on his woolly head puff (as Pickle's do on his middle bump);
    // the fruits centred on it and lifted a little; the birds and flowers as everyone's. The ball caps are a mock for now
    // (option b, small and set back so the puff shows): Jaime may leave caps off him altogether
    camel: { own: "Postal cap", ear: [146, 64, 20], at: Object.assign(
      Object.fromEntries(["cap-navy", "cap-red", "cap-sky", "cap-mint", "cap-butter", "cap-cream-red", "cap-red-cream", "cap-sky-navy", "cap-mint-cream", "cap-butter-tomato", "cap-sage-brown"]
        .map((k) => [k, "translate(100,46) scale(.55) translate(-100,-92)"])),
      { party: "translate(100,46) scale(.8) translate(-103,-62)", "party-mint": "translate(100,46) scale(.8) translate(-103,-62)",
        strawberry: "translate(-8,-14)", peach: "translate(-13,-14)", orange: "translate(-12,-14)", banana: "translate(-6,-14)",
        pineapple: "translate(-12,-14)", lime: "translate(-13,-14)", sprout: "translate(-5,-14)", leaf: "translate(6,-14)",
        leaf2: "translate(14,-12)", lily: "translate(0,-14)", leafhat: "translate(100,40) scale(.82) translate(-100,-52)" }) },
    gator: { T: "translate(0,-10)", ear: [140, 50, 18], at: Object.fromEntries(["cap-navy", "cap-red", "cap-sky", "cap-mint", "cap-butter", "cap-cream-red", "cap-red-cream", "cap-sky-navy", "cap-mint-cream", "cap-butter-tomato", "cap-sage-brown"].map((k) => [k, "translate(100,62) scale(.5) translate(-100,-92)"])), skip: ["leafhat"] },
    // Rosie: things sit on her lid around the knob (Jaime, batch 12); the bird and sprout perch on the knob, the leaves a bit right
    // (batch 13) the fruits and the flower sit right over her lid's knob; the ball cap and the bigger leaves don't suit her
    rosie: { T: "translate(0,14)", ear: [100, 44, 0], skip: ["cap-navy", "cap-red", "cap-sky", "cap-mint", "cap-butter", "cap-cream-red", "cap-red-cream", "cap-sky-navy", "cap-mint-cream", "cap-butter-tomato", "cap-sage-brown", "leaf", "leafhat", "lily"],
      at: { leaf2: "translate(14,-6)", "bird-yellow": "translate(0,-22)", "bird-blue": "translate(0,-22)", "bird-robin": "translate(0,-22)", sprout: "translate(0,-22)",
        peach: "translate(-10,-5)", lime: "translate(-10,-5)", strawberry: "translate(-10,-5)", pineapple: "translate(-10,-5)", orange: "translate(-10,-5)", banana: "translate(-6,-5)" } },
  };
  for (const f of FRIENDS) {
    const H = HEAD[f.id]; if (!H) continue;
    f.hatT = H.T || ""; f.ear = H.ear; f.headAt = H.at || {};
    const crop = `${f.dx + 28} 4 144 144`;
    // Capy, Skunky and Lion already have a head tab with their own choices; everyone else gets a new one
    let p = f.pieces.find((x) => x.marker === "HAT");
    if (!p) {
      p = { id: "head", label: "Head", marker: "HAT", options: H.own ? [{ id: "own", label: H.own, f: "own" }, { id: "none", label: "No hat", f: "none" }] : [{ id: "none", label: "No hat", f: "none" }] };
      f.pieces.push(p);
    } else if (!p.options.some((o) => o.id === "none")) p.options.push({ id: "none", label: f.id === "lion" ? "No crown" : f.id === "capy" ? "No fruit" : "Nothing", f: "none" });
    p.label = "Head"; p.crop = crop;
    // (2026-12-31) Pudding (the patissier of Pudding & Co.) can wear Pepper's chef's hats too: his head is
    // the house head, the same shape as Pepper's, so her hats fit him as they are (shared copies in HEADS, chef-*)
    if (f.id === "snowball" && window.HEADS && window.CAST && CAST.pepper && CAST.pepper.frags && CAST.pepper.frags.HAT) {
      for (const [k, label] of CHEF_OPTS) if (CAST.pepper.frags.HAT["chef-" + k]) {
        HEADS["chef-" + k] = CAST.pepper.frags.HAT["chef-" + k];
        if (!p.options.some((o) => o.id === "chef-" + k)) p.options.push({ id: "chef-" + k, label, head: "chef-" + k });
      }
    }
    if (f.id === "pepper" || f.id === "skunky") {
      const at = p.options.findIndex((o) => o.id === "own" || o.id === "chef") + 1;
      p.options.splice(at, 0, ...CHEF_OPTS.map(([k, label]) => ({ id: "chef-" + k, label, f: "chef-" + k })));
    }
    // (2026-12-23) Skunky's flower was her own, drawn smaller than everyone's: she wears the shared one now (same id)
    if (f.id === "skunky") p.options = p.options.filter((o) => o.id !== "flower");
    for (const [k, label] of SHARED) if (!(H.skip || []).includes(k) && !p.options.some((o) => o.id === k)) p.options.push({ id: k, label, head: k });
  }
  // ---------------- one thing per slot (Jaime, batch 8): Head, Glasses, Neck and In paw each hold one piece ----------------
  // Neck: every friend's own neck piece (in its colours), then the shared ones: Baba's knotted neckerchief, Daisy's gingham
  // one, the cats' bow tie and a classic long tie. Picking one takes the other off, so two neck pieces never stack.
  // (batch 14) a soft fold line on each wing of the bows and bow ties (Jaime): the shared ones and Luigi's and
  // Leelee's own, which are drawn the same way
  {
    const O = "#7a4e32";
    const bowFold = `<path d="M-9,-1 C-14,-4 -19,-4 -23,-2 M9,-1 C14,-4 19,-4 23,-2" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>`;
    const tieFold = `<path d="M92,170 H83 M108,170 H117" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>`;
    const fold = (g) => g
      .replace(/(d="M-2 0 C-12 -12 -30 -10 -28 0[^"]*"\/>(?:<path[^>]*d="M-4 3 L-12 20[^"]*"\/>)?)/, `$1${bowFold}`)
      .replace(/(<path d="M100,170 L78,157 L78,183 Z M100,170 L122,157 L122,183 Z"[^>]*\/>)/, `$1${tieFold}`);
    if (window.NECKS) for (const k of ["bow", "bowtie"]) if (NECKS[k] && !NECKS[k].includes("M-9,-1 C") && !NECKS[k].includes("M92,170 H83")) NECKS[k] = fold(NECKS[k]);
    for (const id of ["luigi", "leelee"]) { const fr = window.CAST && CAST[id] && CAST[id].frags && CAST[id].frags.NECK; if (fr && fr.own) fr.own = fold(fr.own); }
  }
  // (batch 14) Daisy's triangle neckerchief in little flowers (@n1@ ground, @n2@ petals) and dots
  if (window.NECKS && NECKS.gingham) {
    const tri = NECKS.gingham.replace(/<pattern id="ging"[\s\S]*?<\/pattern>/, "@PAT@");
    NECKS.flowerchief = tri.replace("@PAT@", `<pattern id="ging" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="@n1@"/>` + [[4, 4], [12, 12]].map(([x, y]) =>
      [0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + Math.sin(a * Math.PI / 180) * 2).toFixed(2)}" cy="${(y - Math.cos(a * Math.PI / 180) * 2).toFixed(2)}" r="1.5" fill="@n2@"/>`).join("") + `<circle cx="${x}" cy="${y}" r="1.1" fill="#ffd166"/>`).join("") + `</pattern>`);
    NECKS.dotchief = tri.replace("@PAT@", `<pattern id="ging" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="@n1@"/><circle cx="3" cy="3" r="2.1" fill="@n2@"/><circle cx="9" cy="9" r="2.1" fill="@n2@"/></pattern>`);
  }
  // (batch 14) necklaces: charms on a gold chain, a beaded string, pearls. They hang just under the chin.
  if (window.NECKS) {
    const O = "#7a4e32", CH = "M72,160 Q100,188 128,160";
    const chain = `<path d="${CH}" fill="none" stroke="${O}" stroke-width="4.4" stroke-linecap="round"/><path d="${CH}" fill="none" stroke="#e8bd4f" stroke-width="2" stroke-linecap="round"/>` +
      `<circle cx="100" cy="175" r="2.6" fill="#e8bd4f" stroke="${O}" stroke-width="1.6"/>`;
    NECKS.charmheart = chain + `<path d="M100,191 C92,185 88.5,181 91.5,177.5 C94,175 98,176 100,179 C102,176 106,175 108.5,177.5 C111.5,181 108,185 100,191 Z" fill="@n1@" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
    NECKS.charmstar = chain + `<path d="M100.0,176.5 L101.9,181.3 L107.1,181.7 L103.1,185.0 L104.4,190.1 L100.0,187.3 L95.6,190.1 L96.9,185.0 L92.9,181.7 L98.1,181.3 Z" fill="@n1@" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
    NECKS.charmcherry = chain + `<path d="M100,176 Q97,181 95.5,185 M100,176 Q103,181 105,186" fill="none" stroke="#4f9e5f" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M100,176.5 C103,174 107,174.5 108.5,177 C105.5,178.5 102,178.5 100,176.5 Z" fill="#6fbf5f" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<circle cx="95" cy="187" r="4.2" fill="#e5534b" stroke="${O}" stroke-width="2.2"/><circle cx="105.5" cy="188" r="4.2" fill="#e5534b" stroke="${O}" stroke-width="2.2"/>` +
      `<circle cx="93.8" cy="185.8" r="1.1" fill="#fff" opacity=".8"/><circle cx="104.3" cy="186.8" r="1.1" fill="#fff" opacity=".8"/>`;
    const beads = (cols, r) => [...Array(11)].map((_, i) => { const t = i / 10, x = (1 - t) * (1 - t) * 72 + 2 * (1 - t) * t * 100 + t * t * 128, y = (1 - t) * (1 - t) * 160 + 2 * (1 - t) * t * 188 + t * t * 160;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${cols[i % cols.length]}" stroke="${O}" stroke-width="1.8"/>`; }).join("");
    NECKS.beads = `<path d="${CH}" fill="none" stroke="${O}" stroke-width="2"/>` + beads(["#ff9f8a", "#f7d36e", "#7fb6e8", "#8fd3bd"], 3.4);
    NECKS.beadsheart = NECKS.beads + `<path d="M100,190 C93,185 90,181 92.5,178 C94.5,176 98,176.8 100,179.5 C102,176.8 105.5,176 107.5,178 C110,181 107,185 100,190 Z" fill="#ff7f9c" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`;
    NECKS.pearls = `<path d="${CH}" fill="none" stroke="${O}" stroke-width="2"/>` + beads(["#fffaf2"], 3.2);
  }
  const NECK_SHARED = [
    ["knot-red", "Knotted neckerchief, red", "knot", { n1: "#e5534b", n2: "#d8433b" }], ["knot-sky", "Knotted neckerchief, sky", "knot", { n1: "#7fa7d6", n2: "#5b7fb4" }],
    ["ging-red", "Gingham neckerchief, red", "gingham", { n1: "#e8504f" }], ["ging-sky", "Gingham neckerchief, sky", "gingham", { n1: "#6fa8de" }],
    ["ging-butter", "Gingham neckerchief, butter", "gingham", { n1: "#ebb54a" }], ["ging-mint", "Gingham neckerchief, mint", "gingham", { n1: "#5fb487" }],
    ["flower-red", "Flower neckerchief, red", "flowerchief", { n1: "#fff4dc", n2: "#e5534b" }], ["flower-sky", "Flower neckerchief, sky", "flowerchief", { n1: "#9fcbf0", n2: "#fffaf2" }],
    ["neck-heart", "Heart charm necklace", "charmheart", { n1: "#ff7f9c" }], ["neck-star", "Star charm necklace", "charmstar", { n1: "#ffd166" }],
    ["neck-cherry", "Cherry charm necklace", "charmcherry", {}], ["beads", "Beaded necklace", "beads", {}], ["beads-heart", "Beaded heart necklace", "beadsheart", {}], ["shapes", "Little shapes necklace", "shapes", {}], ["pearls", "Pearl necklace", "pearls", {}],
    ["flower-butter", "Flower neckerchief, butter", "flowerchief", { n1: "#f7d36e", n2: "#ff9f8a" }], ["dots-red", "Dotted neckerchief, red", "dotchief", { n1: "#e5534b", n2: "#fffaf2" }],
    ["bow-coral", "Bow tie, coral", "bowtie", { n1: "#ff8466" }], ["bow-sky", "Bow tie, sky", "bowtie", { n1: "#7fb6e8" }],
    // Leelee's bow, for everyone (batch 10)
    ["ribbon-butter", "Bow, butter", "bow", { n1: "#f5bf4f" }], ["ribbon-coral", "Bow, coral", "bow", { n1: "#ff8466" }], ["ribbon-sky", "Bow, sky", "bow", { n1: "#7fb6e8" }],
    ["tie-red", "Long tie, red", "tie", { n1: "#e5534b", n2: "#e5534b" }], ["tie-navy", "Long tie, navy", "tie", { n1: "#56709f", n2: "#56709f" }],
    ["tie-stripe", "Long tie, striped", "tie", { n1: "#56709f", n2: "#ffd166" }],
  ];
  // the friend's own neck piece and its noun; shared pieces they already own in some form are left out
  const NECK_OWN = { capy: ["lei", "", ["gingham"]], baba: ["neck", "neckerchief", ["knot"]], daisy: ["neck", "", ["gingham"]], pepper: ["neck", "neckerchief", ["knot"]],
    jingles: ["ruff", "ruff", []], leelee: ["bow", "bow", ["bow"]], snowball: ["scarf", "scarf", []],
    luigi: ["bowtie", "bow tie", ["bowtie"]], snowpig: ["ribbon", "bell ribbon", []] };
  // where each friend's neck sits, when it isn't where the house kit puts it
  // Lenteja's chin fluff hangs lower than a house chin: her neck pieces sit 8 lower, so a bow tie or a tie's knot shows whole
  const NECK_T = { lenteja: "translate(0,8)" };
  const NO_NECK = ["rosie"];
  // (2026-12-23) a friend's own neck pieces named like the shared ones: "Pink bow tie" -> "Bow tie, pink",
  // "Red gingham" -> "Gingham neckerchief, red", "Polka dot neckerchief" -> "Neckerchief, polka dots"
  const neckLabel = (l) => {
    if (/^polka dot neckerchief$/i.test(l)) return "Neckerchief, polka dots";
    const m = l.match(/^(red|yellow|sky blue|sky|forest|mustard|mint|coral|cream|meadow|butter|navy|pink) (gingham|bow tie|bow|scarf|ruff|neckerchief)$/i);
    if (!m) return l;
    const noun = m[2].toLowerCase() === "gingham" ? "Gingham neckerchief" : m[2][0].toUpperCase() + m[2].slice(1).toLowerCase();
    return `${noun}, ${m[1].toLowerCase().replace("sky blue", "sky")}`;
  };   // a teapot has no neck
  for (const f of FRIENDS) {
    if (NO_NECK.includes(f.id)) continue;
    const [pid, noun, skip] = NECK_OWN[f.id] || [null, "", []];
    let p = pid && f.pieces.find((x) => x.id === pid);
    if (p) {
      p.marker = "NECK";
      for (const o of p.options) { if (!o.f) o.f = "own"; if (noun && !o.label.toLowerCase().includes(noun)) o.label += " " + noun; o.label = neckLabel(o.label); }
    } else { p = { id: "neck", label: "Neck", marker: "NECK", crop: "", options: [{ id: "none", label: "Nothing on the neck", f: "none" }] }; f.pieces.push(p); }
    p.label = "Neck"; p.crop = `${f.dx + 44} 138 112 92`; f.neckT = NECK_T[f.id] || "";
    const keep = p.options[0].c || {};   // tokens the rest of the drawing still uses (Leelee's chopstick tips match her bow)
    for (const [id, label, key, nc] of NECK_SHARED) if (!skip.includes(key)) p.options.push({ id, label, neck: key, nc, c: keep });
    if (!p.options.some((o) => o.id === "none")) p.options.push({ id: "none", label: "Nothing on the neck", f: "none", c: keep });
    for (const o of p.options) if (o.id === "none") o.label = "Nothing on the neck";
  }
  // Glasses: round ones like the arcade covers draw (Sunny Stacks' Lion, Circuit Trace's Mabel), in brown or gold rims.
  // EYES: where each friend's eyes are, in the hat's coordinates [centre x, y, half the gap between the eyes]
  const EYES = { rosie: [100, 139, 24],   // Jaime, batch 13: higher on her face
    capy: [100, 106, 24], pip: [100, 107, 24],   // Jaime, 2026-12-23: Capy's and Pip's sat too low
    camel: [100, 100, 24],   // Camel: up by about his blush's height (Jaime, 2026-12-23)
    gator: [100, 87, 36],
    snowpig: [100, 106, 25],   // Snowball's eyes sit a little higher and wider on his round head   // Pickle's eyes are up on his two bumps, set wide (Jaime, 2026-12-23: lowered by most of an eye's height)
    blueberry: [100, 104, 26],   // Blueberry's eyes, over his big muzzle
    typhoon: [100, 110, 25] };   // Typhoon's tall eyes, a little wide-set on his narrow head
  for (const f of FRIENDS) f.pieces.splice(Math.min(1, f.pieces.length), 0, { id: "face", label: "Glasses", marker: "FACE", crop: `${f.dx + 36} 50 128 100`,
    options: [{ id: "none", label: "No glasses", f: "none" }, { id: "round", label: "Round glasses", face: "round" },
      { id: "square", label: "Square glasses", face: "square" }, { id: "heart", label: "Heart glasses", face: "heart" }] });
  { const g = FRIENDS.find((f) => f.id === "gator"); if (g) g.pieces.find((p) => p.id === "face").crop = "28 30 144 112"; }
  // (Jaime, 2026-12-23) every pair a bit bigger (1.15x) and a touch higher, all in the round ones' brown; the gold
  // glasses and the pink hearts are gone (a saved pair of gold glasses becomes the round ones)
  function glasses(f, kind) {
    // Jaime, batch 13; (2026-12-23) Capy's and Skunky's hearts lower, Pudding's and Daisy's round and square ones lower
    const NUDGE = { lion: { square: -4 }, skunky: { heart: 6 }, daisy: { heart: 3, round: 3, square: 3 }, capy: { heart: 5 },
      snowball: { round: 3, square: 3, heart: 3 } };
    const K = 1.15, UP = { round: 3, square: 3, heart: 4 }, BROWN = "#7a4e32";
    // (Jaime, 2026-12-23) each face picked from a sheet: [round, square, heart] moved down by this much. Measured from where
    // each friend's pupils sat: "C" round = pupils 4 below the lens's middle, "E" square = 8 below, "A" = centred, hearts
    // all "A" (pupils 2 below the heart's middle). Capy, Jingles and Rosie as if their eyes were Tumble's.
    const DY = { tumble: [0, -3.9, 5.1], capy: [0, -4, 5], baba: [1, -3, 6], skunky: [3.2, -0.8, 2.2], leelee: [1.1, -2.9, 6.1], jingles: [0, -4, 5],
      daisy: [1.1, -2.9, 6.1], mabel: [1.1, -2.9, 6.1], snowball: [4.1, 0.1, 9.1], hazel: [7.4, 7.4, 8.4], lion: [2.1, 6.1, 3.1], pepper: [5.1, 5.1, 6.1],
      pip: [1.2, 5.2, 6.2], luigi: [2.1, 6.1, 7.1], lenteja: [2.1, 6.1, 7.1], snowpig: [2.1, 6.1, 7.1], blueberry: [2.1, 6.1, 7.1], typhoon: [2.1, 6.1, 7.1], cheese: [-0.8, 3.2, 4.2], rosie: [0, 4, 5] };
    const gift = /^gift-/.test(kind), k0 = kind; if (gift) kind = "round";   // letter gifts sit where the round glasses do
    const [x, y0, dx0] = EYES[f.id] || [100, 112, 24], y = y0 - UP[kind] + ((NUDGE[f.id] || {})[kind] || 0) + (DY[f.id] || [0, 0, 0])[{ round: 0, square: 1, heart: 2 }[kind]] + ((window.__GLASSES_DY || {})[f.id + "/" + kind] || 0);   // (mockups can shift them)
    // (Jaime, 2026-12-23) Pickle's eyes are set wide: his lenses sit right over each eye and are bigger
    const FIT = { gator: [1.2, 1] }, [SZ, ON] = FIT[f.id] || [1, 0];
    if (gift) return giftFace(k0, x, y, dx0 * (ON || 1.08), 16 * K * SZ);
    if (kind === "square") {
      // lenses a touch narrower than 1.15x and set wider apart, so the bridge between them shows
      const dx = dx0 * (ON || 1.1), w = 19.5 * SZ, h = 17 * SZ, L = x - dx, R = x + dx;
      const sq = (cx) => `<rect x="${(cx - w).toFixed(1)}" y="${y - h}" width="${2 * w}" height="${2 * h}" rx="7"/>`;
      return `<g fill="none" stroke="${BROWN}" stroke-width="4.4">${sq(L)}${sq(R)}<path d="M${(L + w).toFixed(1)} ${y - 4} H${(R - w).toFixed(1)}" stroke-linecap="round"/></g>`;
    }
    if (kind === "heart") {
      // (2026-12-23) the hearts bigger again on their own (1.3x), so an eye fits inside, and set further apart
      const K = 1.3 * SZ, dx = dx0 * (ON || 1.16), L = x - dx, R = x + dx;
      const ht = (cx) => `<g transform="translate(${cx} ${y}) scale(${K}) translate(${-cx} ${-y})"><path d="M${cx},${y + 15} C${cx - 10},${y + 8} ${cx - 19},${y + 1} ${cx - 19},${y - 7} C${cx - 19},${y - 14} ${cx - 13},${y - 18} ${cx - 8},${y - 18} C${cx - 4},${y - 18} ${cx - 1},${y - 15} ${cx},${y - 12} C${cx + 1},${y - 15} ${cx + 4},${y - 18} ${cx + 8},${y - 18} C${cx + 13},${y - 18} ${cx + 19},${y - 14} ${cx + 19},${y - 7} C${cx + 19},${y + 1} ${cx + 10},${y + 8} ${cx},${y + 15} Z" stroke-width="${(4.4 / K).toFixed(2)}"/></g>`;
      return `<g fill="none" stroke="${BROWN}" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round">${ht(L)}${ht(R)}<path d="M${(L + 19 * K).toFixed(1)} ${y - 8} Q${x} ${y - 12} ${(R - 19 * K).toFixed(1)} ${y - 8}"/></g>`;
    }
    const dx = dx0 * (ON || 1.08), L = x - dx, R = x + dx;
    const r = 16 * K * SZ;
    return `<g fill="none" stroke="${BROWN}" stroke-width="4"><circle cx="${L}" cy="${y}" r="${r}"/><circle cx="${R}" cy="${y}" r="${r}"/>` +
      `<path d="M${(L + r).toFixed(1)} ${y - 2} Q${x} ${y - 8} ${(R - r).toFixed(1)} ${y - 2}" stroke-linecap="round"/></g>`;
  }
  // letter gifts on the face: L and R are the lens centres the round glasses use, r their radius
  function giftFace(kind, x, y, dx, r) {
    const O = "#7a4e32", L = x - dx, R = x + dx;
    if (kind === "gift-monocle") {   // Lion's: one gold-rimmed lens on the right eye, its chain falling to the side
      return `<path d="M${(R + r * 0.7).toFixed(1)},${(y + r * 0.7).toFixed(1)} C${(R + r + 6).toFixed(1)},${(y + r + 8).toFixed(1)} ${(R + r + 2).toFixed(1)},${(y + r + 22).toFixed(1)} ${(R + r + 10).toFixed(1)},${(y + r + 30).toFixed(1)}" fill="none" stroke="${O}" stroke-width="4.4" stroke-linecap="round"/>` +
        `<path d="M${(R + r * 0.7).toFixed(1)},${(y + r * 0.7).toFixed(1)} C${(R + r + 6).toFixed(1)},${(y + r + 8).toFixed(1)} ${(R + r + 2).toFixed(1)},${(y + r + 22).toFixed(1)} ${(R + r + 10).toFixed(1)},${(y + r + 30).toFixed(1)}" fill="none" stroke="#e8bd4f" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 2.4"/>` +
        `<circle cx="${R}" cy="${y}" r="${r.toFixed(1)}" fill="none" stroke="${O}" stroke-width="7"/><circle cx="${R}" cy="${y}" r="${r.toFixed(1)}" fill="none" stroke="#e8bd4f" stroke-width="3"/>` +
        `<path d="M${(R - r * 0.55).toFixed(1)},${(y - r * 0.2).toFixed(1)} A${(r * 0.6).toFixed(1)},${(r * 0.6).toFixed(1)} 0 0 1 ${(R - r * 0.15).toFixed(1)},${(y - r * 0.58).toFixed(1)}" fill="none" stroke="#fffaf2" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    if (kind === "gift-cateye") {   // Rosie's (2026-12-30): rose cat-eye frames, swept up at the outer corners, a gold dot on each tip
      const lens = (cx, o) => `M${(cx - o * 0.9 * r).toFixed(1)},${(y - 0.5 * r).toFixed(1)} Q${cx},${(y - 0.82 * r).toFixed(1)} ${(cx + o * 1.14 * r).toFixed(1)},${(y - 0.98 * r).toFixed(1)}` +
        ` Q${(cx + o * 1.12 * r).toFixed(1)},${(y - 0.05 * r).toFixed(1)} ${(cx + o * 0.78 * r).toFixed(1)},${(y + 0.42 * r).toFixed(1)} Q${(cx + o * 0.3 * r).toFixed(1)},${(y + 0.86 * r).toFixed(1)} ${(cx - o * 0.3 * r).toFixed(1)},${(y + 0.7 * r).toFixed(1)}` +
        ` Q${(cx - o * 0.98 * r).toFixed(1)},${(y + 0.5 * r).toFixed(1)} ${(cx - o * 0.9 * r).toFixed(1)},${(y - 0.5 * r).toFixed(1)} Z`;
      const d = lens(L, -1) + " " + lens(R, 1), br = `M${(L + 0.9 * r).toFixed(1)},${(y - 0.42 * r).toFixed(1)} Q${x},${(y - 0.78 * r).toFixed(1)} ${(R - 0.9 * r).toFixed(1)},${(y - 0.42 * r).toFixed(1)}`;
      return `<path d="${d}" fill="#f7c6cf" opacity=".28"/><path d="${d} ${br}" fill="none" stroke="${O}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="${d} ${br}" fill="none" stroke="#d9607a" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>` +
        [[L - 1.14 * r, -1], [R + 1.14 * r, 1]].map(([px]) => `<circle cx="${px.toFixed(1)}" cy="${(y - 0.98 * r).toFixed(1)}" r="2" fill="#e8bd4f" stroke="${O}" stroke-width="1.1"/>`).join("");
    }
    // Pepper's aviator goggles: thick leather rims round each eye (the eyes still show), a bridge, and the strap's ends
    const rim = (cx) => `<circle cx="${cx}" cy="${y}" r="${(r - 2).toFixed(1)}" fill="#bfe3f2" opacity=".35"/>` +
      `<circle cx="${cx}" cy="${y}" r="${(r + 1).toFixed(1)}" fill="none" stroke="${O}" stroke-width="10"/><circle cx="${cx}" cy="${y}" r="${(r + 1).toFixed(1)}" fill="none" stroke="#a0714f" stroke-width="5"/>` +
      `<circle cx="${cx}" cy="${y}" r="${(r - 3).toFixed(1)}" fill="none" stroke="${O}" stroke-width="4.4"/><circle cx="${cx}" cy="${y}" r="${(r - 3).toFixed(1)}" fill="none" stroke="#d9b45a" stroke-width="2"/>` +
      `<path d="M${(cx - r * 0.5).toFixed(1)},${(y - r * 0.25).toFixed(1)} A${(r * 0.55).toFixed(1)},${(r * 0.55).toFixed(1)} 0 0 1 ${(cx - r * 0.1).toFixed(1)},${(y - r * 0.55).toFixed(1)}" fill="none" stroke="#fffaf2" stroke-width="2.4" stroke-linecap="round"/>`;
    const strap = (x1, x2) => `<path d="M${x1.toFixed(1)},${y} H${x2.toFixed(1)}" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M${x1.toFixed(1)},${y} H${x2.toFixed(1)}" stroke="#8a5f40" stroke-width="5" stroke-linecap="round"/>`;
    return strap(L - r - 4, L - r - 13) + strap(R + r + 4, R + r + 13) +
      `<path d="M${(L + r).toFixed(1)},${y - 3} Q${x},${y - 9} ${(R - r).toFixed(1)},${y - 3}" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M${(L + r).toFixed(1)},${y - 3} Q${x},${y - 9} ${(R - r).toFixed(1)},${y - 3}" fill="none" stroke="#a0714f" stroke-width="2.4" stroke-linecap="round"/>` +
      rim(L) + rim(R);
  }
  // Outfit (batch 10): none, the overalls (Tumble's own) or the sundress, for everyone but Rosie. Tumble's own overalls
  // stay his usual. More colours and patterns once Jaime picks from the swatch sheet.
  // the outfits (Jaime approved the swatches, batch 12): 8 overalls (all with Tumble's yellow buttons and stitching) and
  // 8 sundresses, solids and a few simple patterns. n1 is the cloth (a colour or a pattern), n2 the pockets or the hem trim.
  const PAT = {
    gingham: (id, c) => `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${c}"/><rect width="5" height="10" fill="#fff" opacity=".45"/><rect width="10" height="5" fill="#fff" opacity=".45"/></pattern>`,
    dots: (id, c, d) => `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${c}"/><circle cx="3" cy="3" r="2.1" fill="${d}"/><circle cx="9" cy="9" r="2.1" fill="${d}"/></pattern>`,
    flowers: (id, c, f) => `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="${c}"/>` + [[4, 4], [12, 12]].map(([x, y]) =>
      [0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + Math.sin(a * Math.PI / 180) * 2).toFixed(2)}" cy="${(y - Math.cos(a * Math.PI / 180) * 2).toFixed(2)}" r="1.5" fill="${f}"/>`).join("") + `<circle cx="${x}" cy="${y}" r="1.1" fill="#ffd166"/>`).join("") + `</pattern>`,
    stripes: (id, c, s2) => `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${c}"/><rect width="8" height="3.6" fill="${s2}"/></pattern>`,
    vstripes: (id, c, s2) => `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${c}"/><rect width="3.6" height="8" fill="${s2}"/></pattern>`,
  };
  const pat = (kind, id, ...a) => ({ defs: PAT[kind](id, ...a), n1: `url(#${id})` });
  // (batch 13) outfits with sleeves, from the approved mock-ups: a sleeve is a band of colour on the upper arm, inside the
  // arm's outline, with a cuff line; a seam line runs from the shoulder to the armpit. Colours are @tokens@.
  {
    const O = "#7a4e32";
    const BODY = "M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z";
    const ARMS = "M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z";
    const ZONE = "M36,163 L65,197 L120,150 L80,108 Z M164,163 L135,197 L80,150 L120,108 Z";
    const SEAM = `<path d="M84,159 L60,190 M116,159 L140,190" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`;
    const sleeves = (c) => `<defs><clipPath id="arm"><path d="${ARMS}"/></clipPath></defs><g clip-path="url(#arm)"><path d="${ZONE}" fill="${c}"/>` +
      `<path d="M34,161 L68,200 M166,161 L132,200" stroke="${O}" stroke-width="4"/></g>` + SEAM;
    const offArms = (inner, id) => `<defs><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="100" width="200" height="160"><rect x="0" y="100" width="200" height="160" fill="#fff"/><path d="${ARMS}" fill="#000"/></mask></defs><g mask="url(#${id}m)">${inner}</g>`;
    const inBody = (inner, id) => `<defs><clipPath id="${id}"><path d="${BODY}"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g>`;
    const OUT = window.OUTFITS = window.OUTFITS || {};
    // (batch 14) the shared overalls, redrawn: a shorter bib with straps up over the shoulders, the waist a little lower,
    // and the waistband drawn after the bib so no hairline of it peeks out underneath. Tumble's own wear it too (2026-12-23).
    OUT.overalls = inBody(
      `<path d="M40,203 H160 L150,226 C142,218 108,218 100,230 C92,218 58,218 50,226 Z" fill="@n1@"/>` +
      `<path d="M150,226 C142,218 108,218 100,230 C92,218 58,218 50,226" fill="none" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>` +
      `<path d="M84,182 L79,156 M116,182 L121,156" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M84,182 L79,156 M116,182 L121,156" stroke="@n1@" stroke-width="4.6" stroke-linecap="round"/>` +
      `<path d="M48,203 H76 M124,203 H152" stroke="${O}" stroke-width="3.4"/>` +
      `<path d="M76,205 V183 C76,180 78,178 81,178 H119 C122,178 124,180 124,183 V205" fill="@n1@" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>` +
      `<path d="M81,201 V185 C81,184 82,183 83,183 H117 C118,183 119,184 119,185 V201" fill="none" stroke="#f7d46a" stroke-width="1.8" stroke-dasharray="4 4"/>` +
      `<rect x="90" y="186" width="20" height="12" rx="3" fill="@n2@" stroke="${O}" stroke-width="2.6"/>` +
      `<circle cx="84" cy="183" r="3.4" fill="#f7d46a" stroke="${O}" stroke-width="2"/><circle cx="116" cy="183" r="3.4" fill="#f7d46a" stroke="${O}" stroke-width="2"/>` +
      `<path d="M56,210 H144" stroke="#f7d46a" stroke-width="1.8" stroke-dasharray="4 4"/>` +
      `<path d="M100,215 V229" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`, "ovs");
    // a striped tee (@t1@ with @t2@ stripes) under the overalls (@n1@, @n2@)
    OUT["tee-overalls"] = `<defs><pattern id="TS" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="@t1@"/><rect width="9" height="4" fill="@t2@"/></pattern></defs>` +
      sleeves("url(#TS)") + inBody(`<rect x="40" y="150" width="120" height="56" fill="url(#TS)"/>`, "tb") + SEAM + (OUT.overalls || "");
    // (batch 14) the sundress is sleeveless: its sides follow the arms' inner edges (so its own outline is the arm line),
    // and the arm shape comes out of it, so the arms always hang in front
    // (batch 14, Jaime's idea) and the arm's own outline is drawn over the dress where the arm crosses it, as thick as the
    // arm's outline everywhere else, so the crease between arm and dress reads like a bare friend's
    const armLine = (region, id) => `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="100" width="220" height="160"><path d="${region}" fill="#fff"/><path d="${ARMS}" fill="#000"/></mask></defs>` +
      `<path d="${ARMS}" fill="none" stroke="${O}" stroke-width="10" stroke-linejoin="round" mask="url(#${id})"/>`;
    if (OUT.sundress && !OUT.sundress.includes('id="sdam"')) OUT.sundress = offArms(OUT.sundress, "sda") + armLine("M68,180 H132 L141,192 L150,240 H50 L59,192 Z", "sdal");
    if (OUT["sundress-skirt"] && !OUT["sundress-skirt"].includes('id="skam"')) OUT["sundress-skirt"] = offArms(OUT["sundress-skirt"], "ska") + armLine("M57,194 H143 L150,240 H50 Z", "skal");
    // (batch 14) denim: the same dress with classic yellow stitching under the neckline and above the hem trim
    const STITCH = (d) => `<path d="${d}" fill="none" stroke="#f7d46a" stroke-width="1.8" stroke-dasharray="4 4"/>`;
    OUT["sundress-denim"] = (OUT.sundress || "") + STITCH("M71,185 H129");
    OUT["sundress-denim-skirt"] = (OUT["sundress-skirt"] || "") + STITCH("M60,206.5 C80,211.5 120,211.5 140,206.5");
    // (batch 14) the vest: one piece with a V neck that closes at a point, two buttons below it on the opening line; the
    // shorts end above the feet like the overalls' legs. @v1@ is the vest, @v2@ the shorts.
    const LEGS = "M40,206 H160 L150,226 C142,218 108,218 100,230 C92,218 58,218 50,226 Z";
    OUT.vest = sleeves("@v3@") + offArms(inBody(`<rect x="40" y="150" width="120" height="60" fill="@v3@"/>` +
      `<path d="${LEGS}" fill="@v2@"/><path d="M150,226 C142,218 108,218 100,230 C92,218 58,218 50,226" fill="none" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>` +
      `<path d="M100,213 V229" stroke="${O}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M40,150 H74 L100,191 L126,150 H160 V207 H40 Z" fill="@v1@" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>` +
      `<path d="M100,191 V206" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><path d="M48,206 H152" stroke="${O}" stroke-width="3.4"/>` +
      `<circle cx="100" cy="196.5" r="2.5" fill="#ffd166" stroke="${O}" stroke-width="1.6"/><circle cx="100" cy="202.5" r="2.5" fill="#ffd166" stroke="${O}" stroke-width="1.6"/>`, "vb"), "vb") + SEAM;
    OUT["collar-dress"] = sleeves("@n1@") + inBody(`<path d="M40,150 H160 V214 C130,221 70,221 40,214 Z" fill="@n1@"/><path d="M40,214 C70,221 130,221 160,214" fill="none" stroke="${O}" stroke-width="3.6"/>` +
      `<circle cx="100" cy="184" r="3.8" fill="#fffaf2" stroke="${O}" stroke-width="2.2"/><circle cx="100" cy="194" r="3.8" fill="#fffaf2" stroke="${O}" stroke-width="2.2"/>`, "cd") + SEAM +
      `<path d="M100,164 C100,172 93,177 86,177 C78,177 73,172 72,164 Z M100,164 C100,172 107,177 114,177 C122,177 127,172 128,164 Z" fill="#fffaf2" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>`;
    // (2026-12-29, Jaime picked them from the candidates: "these are really cute") the pinafore over a tee, the
    // puff-sleeve smock dress and the cardigan over a sundress, copied as they were drawn in js/closet-candidates.js,
    // with that file's helpers: sleeves to a cuff line (SHORT or LONG, with a ribbed band), and edge(), which leaves a
    // garment's outline out where it runs along the body's own edge. Guide: docs/playbooks/clothes.md.
    {
      const mir = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(200 - x).toFixed(2)},${y}`);   // left to right
      let N = 0; const uid = (s) => "cn" + s + (++N);
      const SHORT = [36, 163, 65, 197], LONG = [33, 180, 62, 205];
      const sleeves = (c, cuff, band, bc) => {   // bc: the cuff band's colour (default @n2@); a darker shade of the sleeve itself
        const [x1, y1, x2, y2] = cuff, id = uid("a");
        const zone = (k) => { const ux = (x2 - x1), uy = (y2 - y1), L = Math.hypot(ux, uy), nx = uy / L, ny = -ux / L;
          const a = [x1 + nx * k, y1 + ny * k], b = [x2 + nx * k, y2 + ny * k];
          return `M${(a[0] - ux * .3).toFixed(1)},${(a[1] - uy * .3).toFixed(1)} L${(b[0] + ux * .3).toFixed(1)},${(b[1] + uy * .3).toFixed(1)} L120,150 L80,108 Z`; };
        const line = (k) => { const ux = (x2 - x1), uy = (y2 - y1), L = Math.hypot(ux, uy), nx = uy / L * k, ny = -ux / L * k;
          return `M${(x1 + nx - ux * .3).toFixed(1)},${(y1 + ny - uy * .3).toFixed(1)} L${(x2 + nx + ux * .3).toFixed(1)},${(y2 + ny + uy * .3).toFixed(1)}`; };
        const Z = zone(0), B = band ? zone(band) : "";
        return `<defs><clipPath id="${id}"><path d="${ARMS}"/></clipPath></defs><g clip-path="url(#${id})">` +
          `<path d="${Z} ${mir(Z)}" fill="${c}"/>` + (band ? `<path d="${Z} ${mir(Z)}" fill="${bc || "@n2@"}"/><path d="${B} ${mir(B)}" fill="${c}"/>` +
            `<path d="${line(band)} ${mir(line(band))}" stroke="${O}" stroke-width="2.6"/>` : "") +
          `<path d="${line(0)} ${mir(line(0))}" stroke="${O}" stroke-width="4"/></g>` + SEAM;
      };
      const inB = (inner) => inBody(inner, uid("b"));
      const offA = (inner) => offArms(inner, uid("m"));
      const armL = (region) => armLine(region, uid("l"));
      const edge = (d, w) => { const id = uid("x"); return `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="220" height="280"><rect x="-10" y="-10" width="220" height="280" fill="#fff"/><path d="${BODY}" fill="none" stroke="#000" stroke-width="5"/></mask></defs>` +
        `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w || 3.4}" stroke-linejoin="round" stroke-linecap="round" mask="url(#${id})"/>`; };
      const skirt = (d, fill, extra) => offA(`<path d="${d}" fill="${fill}"/>${extra || ""}` + edge(d.replace(/^M([\d.]+),([\d.]+) H([\d.]+) (.*) Z$/, "M$3,$2 $4 L$1,$2"))) + armL(d);
      const tee = (c) => sleeves(c, SHORT) + inB(`<rect x="40" y="150" width="120" height="60" fill="${c}"/>`);
      // the pinafore: a wide square bib on wide straps over a tee (@t1@), an A-line skirt with two pleats and a pocket (@n2@)
      OUT.pinafore = tee("@t1@") + inB(
        `<path d="M80,180 L77,156 M120,180 L123,156" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M80,180 L77,156 M120,180 L123,156" stroke="@n1@" stroke-width="8.4" stroke-linecap="round"/>` +
        `<path d="M72,200 V180 C72,177.5 73.5,176 76,176 H124 C126.5,176 128,177.5 128,180 V200 Z" fill="@n1@" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>`);
      const PIN = "M57.5,196 H142.5 L155,220 C120,227 80,227 45,220 Z";
      OUT["pinafore-skirt"] = skirt(PIN, "@n1@", `<path d="M80,203 L75,224 M120,203 L125,224" stroke="${O}" stroke-width="2.8" stroke-linecap="round"/>` +
        `<path d="M93,202 H107 V208 C107,211 105,213 102,213 H98 C95,213 93,211 93,208 Z" fill="@n2@" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`) +
        `<path d="M58,196 H142" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`;
      // the smock dress: round puff sleeves on the shoulders, a high waist with gathers, a full skirt (all @n1@)
      OUT.smock = inB(`<rect x="40" y="150" width="120" height="62" fill="@n1@"/>`);
      const SMK = "M60,186 H140 L156,221 C120,229 80,229 44,221 Z";
      const PUFF = "M83,162 C75,157 61,159 53,166 C45,173 45,183 51,188 C58,192 66,191 72,186 C77,180 80,172 83,162 Z";
      const smocking = [91, 100, 109].map((x) => `<circle cx="${x}" cy="192.5" r="2.2" fill="${O}"/>`).join("");   // three smocking dots (a full row of ticks read as a ruler)
      const puffs = `<path d="${PUFF} ${mir(PUFF)}" fill="@n1@" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>` +
        `<path d="M50,184 C57,189 65,189 72,183 ${mir("M50,184 C57,189 65,189 72,183")}" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M66,164 C63,169 62,175 63,181 ${mir("M66,164 C63,169 62,175 63,181")}" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>`;   // one gather crease a puff
      OUT["smock-skirt"] = offA(`<path d="${SMK}" fill="@n1@"/>${smocking}` +
        edge("M140,186 L156,221 C120,229 80,229 44,221 L60,186")) + armL(SMK) +
        `<path d="M60,186 C80,188.5 120,188.5 140,186" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>` + puffs;
      // the cardigan (@n1@, ribbing @n2@): long sleeves, open over a sundress (@t1@, its hem band @t2@), three buttons
      OUT.cardigan = sleeves("@n1@", LONG, 6) + inB(`<rect x="78" y="180" width="44" height="40" fill="@t1@"/>`);
      const SD = (OUT["sundress-skirt"] || "").split("@n1@").join("@t1@").split("@n2@").join("@t2@");
      const CL = "M40,150 H92 L81,205 H40 Z", CR = "M160,150 H108 L119,205 H160 Z";
      OUT["cardigan-skirt"] = SD + `<path d="M80,180 H120" stroke="${O}" stroke-width="3"/>` + offA(inB(`<path d="${CL} ${CR}" fill="@n1@"/><path d="M40,199 H81.8 M118.2,199 H160" stroke="${O}" stroke-width="2.6"/>` +
        `<path d="M92,150 L81,205 H40 M108,150 L119,205 H160" fill="none" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>` +
        [172, 182, 192].map((y) => `<circle cx="${(92 - (y - 150) * 11 / 55 - 5).toFixed(1)}" cy="${y}" r="3" fill="@t1@" stroke="${O}" stroke-width="1.8"/>`).join(""))) + SEAM;
    // the boys' outfits (Jaime picked all four, 2026-12-29), every one with real trousers (Jaime, 2026-12-29: "I definitely want them to have pants")
    // Trousers (@p1@, shade @p2@) sit in the -skirt layer: from the waist (y 197) two straight legs drop a little past the
    // body's sides and end in a hem just above the feet, split at the centre so a sliver of fur and both feet show; the
    // arms hang in front of them. A top's lower part is drawn after them, so it hangs over the waistband.
    // kind: "jeans" (turn-up cuffs), "jogger" (tapered, ribbed ankle bands), "cargo" (a flap pocket on each leg),
    // "press" (a pressed crease down each leg and a waistband with brace buttons).
    const LEG = "M58,198 H100 V210 L96.5,227.5 C86,229 68,228.5 57.5,226 C56,216 56,206 58,198 Z";
    // (2026-12-30) every kind fills the whole leg: the joggers' leg used to taper to the ankle band, inside the body's
    // outline, so a wedge of fur showed at each ankle (and a stray bit of outline) above sneakers and bare feet.
    // dress-up/tools/check_legs.py checks every outfit with legs on every friend.
    function trousers(kind) {
      const P = `${LEG} ${mir(LEG)}`;
      let det = "";
      if (kind === "jeans") {   // a turned-up cuff on each leg, and a waistband with a button
        const CUF = "M57.1,220.5 C68,223 86,223.5 97.3,222 L96.5,227.5 C86,229 68,228.5 57.5,226 Z";   // one deep turn-up
        det = `<path d="${CUF} ${mir(CUF)}" fill="@p2@" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>` +
          `<path d="M58,203.5 H142" stroke="${O}" stroke-width="2.4"/><circle cx="100" cy="200.4" r="2.2" fill="#f7d46a" stroke="${O}" stroke-width="1.5"/>`;
      } else if (kind === "jogger") {   // a ribbed band at each ankle and a drawstring at the waist
        const RIB = "M56.9,221.6 C68,224 86,224.4 97.2,222.8 L96.5,227.5 C86,229 68,228.5 57.5,226 Z";   // the leg's own hem, a little shallower than the jeans' cuff
        det = `<path d="${RIB} ${mir(RIB)}" fill="@p2@"/>`;   // no line on top: a band of colour, not a stripe
      } else if (kind === "cargo") {   // a big patch pocket with a buttoned flap on each leg's front
        const POK = "M62.5,203 L72.5,203 L72.5,209.5 C72.5,211 71.5,212 70,212 L65,212 C63.5,212 62.5,211 62.5,209.5 Z", FLAP = "M62,201.5 L73,201.5 L73,205 L62,205 Z";   // small, high on the outer thigh (big low ones read as cargo shorts)   // on the outer side of each leg, mid-thigh
        det = `<path d="${POK} ${mir(POK)}" fill="@p1@" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="${FLAP} ${mir(FLAP)}" fill="@p2@" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
          `<circle cx="67.5" cy="203.3" r="1.3" fill="${O}"/><circle cx="132.5" cy="203.3" r="1.6" fill="${O}"/>`;
      } else if (kind === "press") {   // a high waistband, a pressed crease down each leg
        det = `<path d="M58,204 H142" stroke="${O}" stroke-width="2.4"/><path d="M79,206 L78,227 M121,206 L122,227" stroke="@p2@" stroke-width="3" stroke-linecap="round"/>`;
      }
      return offA(`<path d="${P}" fill="@p1@"/>${det}` + edge(P)) + armL(P);
    }

    // 7. Overshirt over a tee, cuffed jeans: a long-sleeved shirt worn open over a tee (@t1@), its sleeves rolled up to
    // a wide cuff, a flap pocket on each chest, its tails hanging over the jeans' waistband.
    OUT["overshirt"] = inB(`<rect x="40" y="150" width="120" height="60" fill="@t1@"/>`) + sleeves("@n1@", [35, 171, 64, 201], 7);   // body first: sleeves on top, so the tee never shows on the arm
    {
      const FL = "M40,150 L90,150 L89,201 C76,203 56,202.5 40,200 Z", FR = mir(FL);   // the tails end at the waist, so the jeans show
      const POC = "M61,176 L77,176 L77,185 C77,187 75.5,188.5 73.5,188.5 L64.5,188.5 C62.5,188.5 61,187 61,185 Z", FLP = "M60,173.5 L78,173.5 L78,178.5 L60,178.5 Z";
      OUT["overshirt-skirt"] = trousers("jeans") + offA(inB(`<path d="${FL} ${FR}" fill="@n1@"/>` +
        `<path d="M90,150 L89,201 C76,203 56,202.5 40,200 ${mir("M90,150 L89,201 C76,203 56,202.5 40,200")}" fill="none" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>` +
        `<path d="${POC} ${mir(POC)}" fill="@n1@" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="${FLP} ${mir(FLP)}" fill="@n2@" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
        [178, 192].map((y) => `<circle cx="${(85.5 - (y - 150) * 2 / 61).toFixed(1)}" cy="${y}" r="2.4" fill="@t1@" stroke="${O}" stroke-width="1.6"/>`).join(""))) + SEAM;
    }

    // 8. Varsity jacket, joggers: the body in one colour, long sleeves in the under colour (@t1@) with ribbed cuffs, a
    // ribbed band at the hips, a row of snaps down the middle and a round patch on the chest.
    OUT["varsity"] = inB(`<rect x="40" y="150" width="120" height="60" fill="@n1@"/>`) + sleeves("@t1@", LONG, 6, "@t2@");   // body first: the contrast sleeves stay clean up to the shoulder seam
    {
      const JK = "M40,150 H160 V199 C130,202 70,202 40,199 Z", RIB = "M40,193 C70,196 130,196 160,193 V199 C130,202 70,202 40,199 Z";   // a waist-length jacket
      OUT["varsity-skirt"] = trousers("jogger") + offA(inB(`<path d="${JK}" fill="@n1@"/><path d="${RIB}" fill="@n2@"/>` +
        `<path d="M40,199 C70,202 130,202 160,199" fill="none" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>` +
        `<path d="M100,164 V194" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>` +
        [172, 184].map((y) => `<circle cx="104.5" cy="${y}" r="2.4" fill="@t1@" stroke="${O}" stroke-width="1.6"/>`).join("") +
        `<circle cx="80" cy="178" r="7.5" fill="@t1@" stroke="${O}" stroke-width="2.6"/><circle cx="80" cy="178" r="3.8" fill="@n2@"/>`)) + SEAM;
    }

    // 9. Utility vest over a long-sleeved tee, cargo trousers: the vest open down the front, a deep flap pocket on
    // each side (the cargo trousers carry the rest of the pockets).
    OUT["utility"] = sleeves("@t1@", LONG) + inB(`<rect x="40" y="150" width="120" height="60" fill="@t1@"/>`);
    {
      const VL = "M40,150 L86,150 L85,198 L40,198 Z";
      const P2 = "M62,178 L81,178 L81,191 C81,193 79.5,194.5 77.5,194.5 L65.5,194.5 C63.5,194.5 62,193 62,191 Z", F2 = "M61,175 L82,175 L82,181 L61,181 Z";
      OUT["utility-skirt"] = trousers("cargo") + offA(inB(`<path d="${VL} ${mir(VL)}" fill="@n1@"/>` +
        `<path d="M86,150 L85,198 L40,198 ${mir("M86,150 L85,198 L40,198")}" fill="none" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>` +
        `<path d="${P2} ${mir(P2)}" fill="@n1@" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
        `<path d="${F2} ${mir(F2)}" fill="@n2@" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`)) + SEAM;
    }

    // 10. Braces and a shirt, pressed trousers: a short-sleeved shirt (@t1@) with its sleeves rolled once and a button
    // placket, braces (@n1@) from the shoulders to buttons on the trousers' high waistband.
    OUT["braces"] = sleeves("@t1@", SHORT, 6, "@t3@") + inB(`<rect x="40" y="150" width="120" height="60" fill="@t1@"/>` +
      [176, 186, 196].map((y) => `<circle cx="100" cy="${y}" r="2.2" fill="@t2@" stroke="${O}" stroke-width="1.5"/>`).join(""));
    OUT["braces-skirt"] = trousers("press") + inB(
      `<path d="M81,201 L77,156 M119,201 L123,156" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M81,201 L77,156 M119,201 L123,156" stroke="@n1@" stroke-width="6.4" stroke-linecap="round"/>` +
      `<circle cx="81" cy="200" r="2.6" fill="@n2@" stroke="${O}" stroke-width="1.6"/><circle cx="119" cy="200" r="2.6" fill="@n2@" stroke="${O}" stroke-width="1.6"/>`);

    // 11. The patissier apron (Jaime, 2026-12-31: "a special apron for Pudding" in the closet, for everyone), worn over
    // a plain tee (@t1@). A crisp cream bib (@n1@, never white) on a walnut neck strap (@w@) that loops up behind the
    // neck, a little whisk-and-cake motif stitched on the bib in walnut and gold thread, walnut waist ties with a bow
    // at the side, and a knee-length apron skirt with one wide front pocket (@n2@). The bib leaves the tee showing at
    // the neck and sides, the arms hang in front of the skirt, and the hem stops above the feet (boots go under it).
    OUT.apron = tee("@t1@") + inB(
      `<path d="M82,178 L88,156 M118,178 L112,156" stroke="${O}" stroke-width="7.4" stroke-linecap="round"/><path d="M82,178 L88,156 M118,178 L112,156" stroke="@w@" stroke-width="3.6" stroke-linecap="round"/>` +
      `<path d="M77,200 V178 C77,175.5 78.5,174 81,174 H119 C121.5,174 123,175.5 123,178 V200 Z" fill="@n1@" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>` +
      // the motif: a two-tier cake with a gold cherry, and a gold whisk beside it
      `<g fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">` +
      `<path d="M88.5,191.5 H101.5 V186.5 H88.5 Z M91,186.5 V182.5 H99 V186.5" stroke="#8a5f40"/>` +
      `<circle cx="95" cy="180.4" r="1.5" fill="#d9a441" stroke="none"/>` +
      `<path d="M108.5,185 C104,181.8 104.8,177 108.5,177 C112.2,177 113,181.8 108.5,185 Z M108.5,185 V177.8 M108.5,185 V191.5" stroke="#d9a441"/></g>`);
    {
      const APR = "M60,198 H140 L150,221 C120,227.5 80,227.5 50,221 Z";
      const POCKET = "M85,205 H115 V213.5 C115,216 113.5,217.5 111,217.5 H89 C86.5,217.5 85,216 85,213.5 Z";
      // the bow: two loops and two short tails, tied at the right of the waist (inside the body, clear of the arm)
      const BOW = `<g transform="translate(127 197.5)" stroke="${O}" stroke-width="2.2" stroke-linejoin="round">` +
        `<path d="M-1,1.5 L-6,15 L-1.6,13 Z M1,1.5 L6,15 L1.6,13 Z" fill="@w@"/>` +
        `<path d="M0,0 C-5,-7 -12.5,-6.5 -12,0 C-12.5,6.5 -5,7 0,0 Z M0,0 C5,-7 12.5,-6.5 12,0 C12.5,6.5 5,7 0,0 Z" fill="@w@"/>` +
        `<circle cx="0" cy="0" r="3" fill="@w@"/></g>`;
      OUT["apron-skirt"] = skirt(APR, "@n1@",
        `<path d="${POCKET}" fill="@n2@" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><path d="M100,205.5 V217" stroke="${O}" stroke-width="2" stroke-linecap="round"/>`) +
        offA(inB(`<rect x="40" y="194.5" width="120" height="6" fill="@w@"/><path d="M40,194.5 H160 M40,200.5 H160" stroke="${O}" stroke-width="2.4"/>` + BOW));
    }
    }
  }
  const OUTFIT_SHARED = [
    ["ov-denim", "Overalls, denim", "overalls", { n1: "#6f9fd8", n2: "#5b88c2" }], ["ov-navy", "Overalls, navy", "overalls", { n1: "#56709f", n2: "#46608c" }],
    ["ov-tomato", "Overalls, tomato", "overalls", { n1: "#ee8079", n2: "#d9655e" }], ["ov-mint", "Overalls, mint", "overalls", { n1: "#8fd3bd", n2: "#72bea5" }],
    ["ov-mustard", "Overalls, mustard", "overalls", { n1: "#ebb54a", n2: "#d29a35" }], ["ov-sage", "Overalls, sage", "overalls", { n1: "#a9c99a", n2: "#8fb37f" }],
    ["ov-gingham", "Overalls, red gingham", "overalls", { n2: "#d8433b" }, pat("gingham", "pog", "#e5534b")],
    ["ov-ticking", "Overalls, ticking stripes", "overalls", { n2: "#7fa7d6" }, pat("stripes", "pot", "#fff4dc", "#7fa7d6")],
    ["sd-coral", "Sundress, coral", "sundress", { n1: "#ff9f8a", n2: "#fff4dc" }], ["sd-sky", "Sundress, sky", "sundress", { n1: "#9fcbf0", n2: "#fff4dc" }],
    ["sd-butter", "Sundress, butter", "sundress", { n1: "#f7d36e", n2: "#fff4dc" }], ["sd-mint", "Sundress, mint", "sundress", { n1: "#9fdcc6", n2: "#fff4dc" }],
    ["sd-cherry", "Sundress, cherry dots", "sundress", { n2: "#fff4dc" }, pat("dots", "psd", "#e5534b", "#fffaf2")],
    ["sd-gingham", "Sundress, sky gingham", "sundress", { n2: "#fff4dc" }, pat("gingham", "psg", "#6fa8de")],
    ["sd-flowers", "Sundress, little flowers", "sundress", { n2: "#9fdcc6" }, pat("flowers", "psf", "#fff4dc", "#ff9f8a")],
    ["sd-stripes", "Sundress, peach stripes", "sundress", { n2: "#ff9f8a" }, pat("stripes", "pss", "#fff4dc", "#ffb59a")],
    // (batch 14) more sundresses
    ["sd-navydots", "Sundress, navy dots", "sundress", { n2: "#fff4dc" }, pat("dots", "psn", "#56709f", "#fffaf2")],
    ["sd-mintging", "Sundress, mint gingham", "sundress", { n2: "#fff4dc" }, pat("gingham", "psm", "#5fb487")],
    ["sd-lemonging", "Sundress, lemon gingham", "sundress", { n2: "#fff4dc" }, pat("gingham", "psl", "#f2c94c")],
    ["sd-redflowers", "Sundress, red flowers", "sundress", { n2: "#9fdcc6" }, pat("flowers", "psr", "#fff4dc", "#e5534b")],
    ["sd-tomato", "Sundress, tomato", "sundress", { n1: "#ee6b5f", n2: "#fff4dc" }], ["sd-sage", "Sundress, sage", "sundress", { n1: "#a3b98a", n2: "#fff4dc" }],
    ["sd-denim", "Sundress, denim", "sundress-denim", { n1: "#6f9fd8", n2: "#fff4dc" }],
    ["sd-butterstripes", "Sundress, butter stripes", "sundress", { n2: "#f2c94c" }, pat("stripes", "psb", "#fff4dc", "#f7d36e")],
    ["sd-skydots", "Sundress, sky dots", "sundress", { n2: "#fff4dc" }, pat("dots", "psk", "#9fcbf0", "#fffaf2")],
    ["sd-cherryflowers", "Sundress, cherry flowers", "sundress", { n2: "#ff9f8a" }, pat("flowers", "psc", "#e5534b", "#fffaf2")],
    ["ov-brown", "Overalls, corduroy brown", "overalls", { n1: "#a0714f", n2: "#8a5f40" }], ["ov-cream", "Overalls, cream", "overalls", { n1: "#f3e3c3", n2: "#e2cda5" }],
    // (batch 14) the striped tee in four colours, all under denim overalls, plus blue stripes under mustard
    ["tee-red", "Red-striped tee, denim overalls", "tee-overalls", { t1: "#fff4dc", t2: "#e5534b", n1: "#6f9fd8", n2: "#5b88c2" }],
    ["tee-yellow", "Yellow-striped tee, denim overalls", "tee-overalls", { t1: "#fff4dc", t2: "#f2c94c", n1: "#6f9fd8", n2: "#5b88c2" }],
    ["tee-blue", "Blue-striped tee, denim overalls", "tee-overalls", { t1: "#fff4dc", t2: "#56709f", n1: "#6f9fd8", n2: "#5b88c2" }],
    ["tee-green", "Green-striped tee, denim overalls", "tee-overalls", { t1: "#fff4dc", t2: "#5fb487", n1: "#6f9fd8", n2: "#5b88c2" }],
    ["tee-blue-mustard", "Blue-striped tee, mustard overalls", "tee-overalls", { t1: "#fff4dc", t2: "#56709f", n1: "#ebb54a", n2: "#d29a35" }],
    ["tee-red-navy", "Red-striped tee, navy overalls", "tee-overalls", { t1: "#fff4dc", t2: "#e5534b", n1: "#56709f", n2: "#46608c" }],
    ["tee-yellow-sage", "Yellow-striped tee, sage overalls", "tee-overalls", { t1: "#fff4dc", t2: "#f2c94c", n1: "#a9c99a", n2: "#8fb37f" }],
    ["tee-green-mustard", "Green-striped tee, mustard overalls", "tee-overalls", { t1: "#fff4dc", t2: "#5fb487", n1: "#ebb54a", n2: "#d29a35" }],
    ["tee-blue-tomato", "Blue-striped tee, tomato overalls", "tee-overalls", { t1: "#fff4dc", t2: "#56709f", n1: "#ee8079", n2: "#d9655e" }],
    ["tee-red-mustard", "Red-striped tee, mustard overalls", "tee-overalls", { t1: "#fff4dc", t2: "#e5534b", n1: "#ebb54a", n2: "#d29a35" }],
    ["vest", "Vest and shorts", "vest", { v1: "#7fa7d6", v2: "#56709f" }],
    ...[["red, navy shorts", "#e5534b", "#56709f"], ["mustard, brown shorts", "#ebb54a", "#8a5f40"], ["sage, brown shorts", "#a3b98a", "#8a5f40"],
      ["navy, denim shorts", "#56709f", "#6f9fd8"], ["grey, navy shorts", "#a9a6b2", "#56709f", "#fdfdfb"], ["charcoal, grey shorts", "#6e6a78", "#a9a6b2", "#fdfdfb"], ["tomato, denim shorts", "#ee8079", "#6f9fd8"], ["green, cream shorts", "#5fb487", "#e2cda5"]]
      .map(([n, v1, v2, v3]) => ["vest-" + n.split(",")[0], "Vest, " + n, "vest", v3 ? { v1, v2, v3 } : { v1, v2 }]),
    // (batch 14) vertical stripes
    ["vest-bluestripe", "Vest, blue stripes, navy shorts", "vest", { v1: "url(#pvb)", v2: "#56709f" }, { defs: PAT.vstripes("pvb", "#fff4dc", "#7fa7d6") }],
    ["vest-redstripe", "Vest, red stripes, denim shorts", "vest", { v1: "url(#pvr)", v2: "#6f9fd8" }, { defs: PAT.vstripes("pvr", "#fff4dc", "#e5534b") }],
    ...[["sky", "#7fb0e6"], ["cherry", "#e5534b"], ["mint", "#8fd0a8"], ["butter", "#f2c94c"], ["navy", "#56709f"], ["coral", "#f28a6b"], ["sage", "#a3b98a"], ["rose", "#f29bb0"]]
      .map(([n, c]) => ["cd-" + n, "Round-collar dress, " + n, "collar-dress", { n1: c }]),
    // (2026-12-29) the three shapes Jaime picked from the candidates, six colourways each
    ...[["denim", "#6f9fd8", "#4f7ab3", "cream", "#fff4dc"], ["berry", "#c96a8a", "#a34866", "cream", "#fff4dc"], ["sage", "#a9c99a", "#7fa36e", "butter", "#f7d36e"],
      ["mustard", "#ebb54a", "#c78b26", "sky", "#9fcbf0"], ["rose", "#f29bb0", "#d4708a", "cream", "#fff4dc"], ["navy", "#56709f", "#3f5680", "butter", "#f7d36e"]]
      .map(([n, n1, n2, tn, t1]) => ["pin-" + n, `Pinafore, ${n}, ${tn} tee`, "pinafore", { n1, n2, t1 }]),
    ...[["coral", "#ff9f8a"], ["butter", "#f7d36e"], ["mint", "#9fdcc6"], ["sky", "#9fcbf0"], ["rose", "#f29bb0"], ["lilac", "#c9b0e0"]]
      .map(([n, c]) => ["smock-" + n, "Smock dress, " + n, "smock", { n1: c }]),
    // (2026-12-31) the patissier apron, over a soft honey-gold tee (Jaime: one of the apron's own colours, not rose; cream
    // or ivory would vanish into Pudding's white fur): cream cloth, a deeper cream pocket, walnut strap and ties
    ["apron", "Patissier apron", "apron", { n1: "#f6ead2", n2: "#ead7b4", w: "#8a5f40", t1: "#e4b25a" }],
    ...[["butter", "#f7d36e", "#e5bd4f", "sky", "#9fcbf0"], ["sage", "#a9c99a", "#8fb37f", "coral", "#ff9f8a"], ["navy", "#56709f", "#46608c", "butter", "#f7d36e"],
      ["coral", "#ff9f8a", "#ec8571", "mint", "#9fdcc6"], ["mustard", "#e0a53a", "#c78b26", "rose", "#f29bb0"], ["rose", "#f29bb0", "#df8399", "sky", "#9fcbf0"]]
      .map(([n, n1, n2, dn, t1]) => ["cardi-" + n, `Cardigan, ${n}, ${dn} sundress`, "cardigan", { n1, n2, t1, t2: "#fff4dc" }]),
    // (Jaime, 2026-12-29, round 4: option A for every boys' slot) the berry, plum and burgundy colourways became ochre,
    // warm stone and olive; the rose braces shirt became oat. Old saved ids move over (MOVED, below).
    // (2026-12-29) the boys' outfits Jaime picked, every one with long trousers, six colourways each. Trouser colours
    // are darker than any friend's fur (indigo, slate teal, olive-grey, slate navy, charcoal); no butter or mustard on
    // the arms (yellow on yellow on Lion and Cheese), and no plain cream long sleeves (they vanish on the pale friends).
    ...[["sage", "#a9c99a", "#8fb37f", "indigo jeans", "#3f5d99", "#344e82"], ["brick", "#c2614a", "#a8503b", "slate jeans", "#4f6390", "#3e4f78"],
      ["stone", "#8f8270", "#7a6e5e", "indigo jeans", "#3f5d99", "#344e82"], ["ochre", "#b07a1f", "#946516", "indigo jeans", "#3f5d99", "#344e82"],
      ["teal", "#6fb3a8", "#579a8f", "olive jeans", "#7f8466", "#666b4f"], ["forest", "#6f9f6a", "#5a8756", "indigo jeans", "#3f5d99", "#344e82"]]
      .map(([n, n1, n2, pn, p1, p2]) => ["os-" + n, `Overshirt, ${n}, ${pn}`, "overshirt", { n1, n2, t1: "#fff4dc", p1, p2 }]),
    // the varsity's contrast sleeves (@t1@) have their own darker cuff band (@t2@), never the body colour
    ...[["sage", "#a9c99a", "#8fb37f", "oat", "#e2c99a", "#c9ae7c", "teal joggers", "#5f8f8c", "#3e6461"], ["navy", "#4f6390", "#3e4f78", "oat", "#e2c99a", "#c9ae7c", "olive joggers", "#7f8466", "#666b4f"],
      ["burgundy", "#9c4f5e", "#843f4d", "oat", "#e2c99a", "#c9ae7c", "indigo joggers", "#3f5d99", "#2f4878"], ["teal", "#5f8f8c", "#47716e", "brick", "#c2614a", "#a8503b", "slate joggers", "#4f6390", "#3e4f78"],
      ["sky", "#9fcbf0", "#7fb0e6", "navy", "#4f6390", "#3e4f78", "olive joggers", "#7f8466", "#666b4f"], ["brick", "#c2614a", "#a8503b", "oat", "#e2c99a", "#c9ae7c", "slate joggers", "#4f6390", "#3e4f78"]]
      .map(([n, n1, n2, sn, t1, t2, pn, p1, p2]) => ["vs-" + n, `Varsity jacket, ${n}, ${sn} sleeves, ${pn}`, "varsity", { n1, n2, t1, t2, p1, p2 }]),
    // (Jaime, 2026-12-29: "I like those tonal sets better") near-monochrome: the vest, a pale tint of it for the tee,
    // the cargos at its dark end
    ...[["olive", "#8d8f55", "#77793f", "pale olive", "#d9dcb8", "olive-grey cargos", "#6a6d52", "#55583f"], ["charcoal", "#6b7380", "#596170", "stone", "#dcd6cc", "slate cargos", "#3a4250", "#2e3540"],
      ["teal", "#3f7f7a", "#336a66", "pale teal", "#d6ebe6", "deep teal cargos", "#2f5552", "#244442"], ["navy", "#4f6390", "#3e4f78", "pale blue", "#d3deee", "denim-slate cargos", "#5d7090", "#4a5b78"],
      ["forest", "#5a8756", "#4a7046", "pale sage", "#d8e6cb", "deep olive cargos", "#5e6b4a", "#4b563a"], ["taupe", "#7a7066", "#665d54", "cream", "#fff4dc", "dark taupe cargos", "#5e554a", "#4b443a"]]
      .map(([n, n1, n2, tn, t1, pn, p1, p2]) => ["uv-" + n, `Utility vest, ${n}, ${tn} tee, ${pn}`, "utility", { n1, n2, t1, p1, p2 }]),
    // the shirt's rolled cuff (@t3@) is a darker shade of the shirt, not the braces' colour
    ...[["sage", "#6f9f6a", "#5a8756", "sky", "#bcdaf2", "#9cc3e6", "slate trousers", "#4f6390", "#3e4f78"], ["brick", "#c2614a", "#a8503b", "oat", "#e2c99a", "#c9ae7c", "indigo trousers", "#3f5d99", "#2f4878"],
      ["navy", "#4f6390", "#3e4f78", "mint", "#bfe3cf", "#9fceb4", "olive trousers", "#7f8466", "#666b4f"], ["ochre", "#b07a1e", "#946516", "sky", "#bcdaf2", "#9cc3e6", "olive trousers", "#7f8466", "#666b4f"],
      ["teal", "#5f8f8c", "#47716e", "oat", "#dcc89c", "#c6b083", "slate trousers", "#4f6390", "#3e4f78"], ["red", "#d9655e", "#c04f49", "oat", "#e2c99a", "#c9ae7c", "indigo trousers", "#3f5d99", "#2f4878"]]
      .map(([n, n1, n2, sn, t1, t3, pn, p1, p2]) => ["br-" + n, `Braces, ${n}, ${sn} shirt, ${pn}`, "braces", { n1, n2, t1, t2: "#fff4dc", t3, p1, p2 }]),
    // (Jaime, 2026-12-29) a white shirt: warm off-white, never #fff; a darker rolled cuff and buttons so it reads on the
    // pale friends, and dark braces
    ...[["white-denim", "denim blue", "#4f6f9c", "#3f5c85", "charcoal trousers", "#3a3f4a", "#2e323b"], ["white-ochre", "dark ochre", "#b07a1e", "#946516", "charcoal trousers", "#2e3440", "#232831"]]
      .map(([n, bn, n1, n2, pn, p1, p2]) => ["br-" + n, `Braces, ${bn}, white shirt, ${pn}`, "braces", { n1, n2, t1: "#fbf6ec", t2: "#d8c9ae", t3: "#e3d8c4", p1, p2 }]),
  ].map(([id, label, key, nc, P]) => [id, label, key, P && P.n1 ? Object.assign({}, nc, { n1: P.n1 }) : nc, P && P.defs]);
  for (const f of FRIENDS) {
    if (f.id === "rosie") continue;
    let p = f.pieces.find((x) => x.id === "overalls");
    if (p) {   // Tumble: his own overalls first, then the sundresses
      // (Jaime, 2026-12-23) his own four colours in the same strapped overalls as everyone's, so overalls look alike everywhere
      p.marker = "OUTFIT"; for (const o of p.options) Object.assign(o, { label: "Overalls, " + o.label.toLowerCase(), outfit: "overalls", nc: { n1: o.c.ov, n2: o.c.ovp }, mine: true });
      for (const [id, label, key, nc, defs] of OUTFIT_SHARED) if (!["ov-denim", "ov-tomato", "ov-mint", "ov-mustard"].includes(id)) p.options.push({ id, label, outfit: key, nc, defs });
      p.options.push({ id: "none", label: "No outfit", f: "none" });
    } else {
      p = { id: "outfit", label: "Outfit", marker: "OUTFIT", options: [{ id: "none", label: "No outfit", f: "none" }]
        .concat(OUTFIT_SHARED.map(([id, label, key, nc, defs]) => ({ id, label, outfit: key, nc, defs }))) };
      f.pieces.splice(Math.min(3, f.pieces.length), 0, p);
    }
    p.label = "Outfit"; p.crop = `${f.dx + 44} 140 112 104`;

  }
  // ---------------- crossover things to hold (Jaime, batch 11): everyone but Rosie (a teapot has no paws) ----------------
  // One thing in the paw at a time, so the four sit in the same In paw tab as a friend's own item (Tumble's sock,
  // Leelee's dim sum, Skunky's cookie, Lion's chess piece...). window.HELD draws each with the paw at 0,0; PAW is where
  // that paw is on each friend (the house kit's right paw by default).
  // Cookie Box's cookies (its own art, drawn into window.HELD by tools/gen.html), one tile each (Jaime, 2026-12-23).
  // Skunky has the whole bakery; everyone else a sampler: each iced shape once, each icing once, and the specials.
  const CK_SHAPES = ["scallop", "heart", "teddy", "flower"], CK_FIN = { sprinkle: "Sprinkly iced", chocDip: "Chocolate-dipped", chocStripe: "Stripy iced", pinkLace: "Pink iced" };
  const CK_SPECIAL = [["jamSwirl", "Jam swirl"], ["cocoaTeddy", "Cocoa teddy"], ["chocChip", "Chocolate chip cookie"], ["pbCross", "Peanut butter cookie"], ["pinwheel", "Pinwheel cookie"], ["macadamia", "Macadamia cookie"]];
  const cookieOpt = (k, label) => ({ id: "cookie-" + k, label, f: "none", held: "cookie-" + k, cookie: true });
  // Hazel's and Skunky's paws are a little bigger than the house size: a cookie grows with the paw holding it
  const GROWN = { hazel: 1.0208, skunky: 1.0208 };
  const ALL_COOKIES = [];
  for (const sh of CK_SHAPES) for (const [fk, adj] of Object.entries(CK_FIN)) ALL_COOKIES.push(cookieOpt(`${sh}-${fk}`, `${adj} ${sh}`));
  for (const [k, label] of CK_SPECIAL) ALL_COOKIES.push(cookieOpt(k, label));
  const SAMPLER = ["heart-sprinkle", "teddy-chocDip", "flower-chocStripe", "scallop-pinkLace", ...CK_SPECIAL.map(([k]) => k)].map((k) => "cookie-" + k);
  for (const f of FRIENDS) for (const p of f.pieces) if (p.options === "COOKIES") {
    p.options = ALL_COOKIES.map((o) => Object.assign({}, o)).concat([{ id: "none", label: "No cookie", f: "none" }]);
    p.home = p.options.find((o) => o.id === "none");   // (Jaime, 2026-12-23) no cookie of her own: same In paw as everyone
  }
  // (Jaime, 2026-12-24) a teacup to hold: a cup on its saucer with a wisp of steam, in three colours. It isn't from a
  // game, so it's drawn here in house style (not by tools/gen.html), with the paw at 0,0 like the rest of window.HELD.
  const TEACUPS = [["cream", "Cream teacup", "#fff4dc", "#ff9f8a"], ["mint", "Mint teacup", "#a9dfcb", "#fff4dc"], ["sky", "Sky teacup", "#a9d0f0", "#fff4dc"]];
  const teacup = (cup, band) => { const O = "#7a4e32";
    return `<g transform="translate(4 -5)"><path d="M-2,-17 C-7,-21 3,-25 -2,-30" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<ellipse cx="0" cy="13" rx="21" ry="5.5" fill="${cup}" stroke="${O}" stroke-width="3.2"/>` +
      `<path d="M13,-3 C25,-5 24,9 10,7" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M13,-3 C25,-5 24,9 10,7" fill="none" stroke="${cup}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M-15,-8 H15 C15,5 9,13 0,13 C-9,13 -15,5 -15,-8 Z" fill="${cup}" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>` +
      `<path d="M-12.5,1 C-6,5 6,5 12.5,1" fill="none" stroke="${band}" stroke-width="3" stroke-linecap="round"/>` +
      `<ellipse cx="0" cy="-8" rx="15" ry="4.2" fill="#d9995a" stroke="${O}" stroke-width="3.2"/></g>`; };
  if (window.HELD) for (const [k, , cup, band] of TEACUPS) window.HELD["teacup-" + k] = teacup(cup, band);
  const HELD_OPTS = [["blimp", "Breezy's blimp"], ["letter", "Parcel Post letter"], ["wand", "Star wand"], ["yarn", "Ball of yarn"], ["lantern", "Paper lantern"],
    ...TEACUPS.map(([k, label]) => ["teacup-" + k, label])];
  const PAW = { hazel: [168, 206], skunky: [168, 206], lion: [166, 202], gator: [166, 202], tumble: [168, 204], rosie: null };
  for (const f of FRIENDS) {
    if (PAW[f.id] === null) continue;
    f.paw = PAW[f.id] || [168, 200];
    let p = f.pieces.find((x) => x.marker === "ITEM" && x.id !== "finish");
    if (!p) { p = { id: "hand", marker: "ITEM", options: [{ id: "none", label: "Nothing in hand", f: "none" }] }; f.pieces.push(p); }
    p.label = "In paw"; p.crop = `${f.paw[0] - 64} ${f.paw[1] - 66} 112 112`;
    for (const o of p.options) if (o.id === "none") o.label = "Nothing in paw";
    const at = p.options.findIndex((o) => o.id === "none"), opts = HELD_OPTS.map(([k, label]) => ({ id: "held-" + k, label, f: "none", held: k,
      crop: k === "blimp" ? `${f.paw[0] - 70} ${f.paw[1] - 230} 108 108` : k === "wand" || k === "lantern" ? `${f.paw[0] - 64} ${f.paw[1] - 100} 112 112` : null }));
    // after their own items, before "nothing"; where nothing is the usual (a new tab, or Jingles' empty paws) it stays first
    p.options.splice(at <= 0 ? p.options.length : at, 0, ...opts);
    // Cheese's saltine cracker, after the seed (Jaime, batch 12)
    if (f.id === "cheese") p.options.splice(1, 0, { id: "cracker", label: "Cracker", f: "none", held: "cracker" });
    // and a cookie sampler from Cookie Box, after everything else (Skunky has the whole bakery already)
    if (!p.options.some((o) => o.held && o.held.startsWith("cookie-"))) {
      const n = p.options.findIndex((o) => o.id === "none");
      p.options.splice(n <= 0 ? p.options.length : n, 0, ...SAMPLER.map((id) => Object.assign({}, ALL_COOKIES.find((o) => o.id === id))));
    }
    // a cookie's tile shows just the cookie and the paw (its centre is just left of and 8 above the paw, 66 across)
    f.grown = GROWN[f.id] || 0;
    const k = f.grown || 1;
    for (const o of p.options) if (o.cookie) o.crop = `${(f.paw[0] - 0.7 * k - 44 * k).toFixed(1)} ${(f.paw[1] - 8 * k - 44 * k).toFixed(1)} ${(88 * k).toFixed(1)} ${(88 * k).toFixed(1)}`;
  }
  // every friend's tabs in one order: their own colour tabs first, then Head, Glasses, Neck, Outfit, In paw
  // (batch 14) charm bracelets, on the left forearm just above the paw (the other paw holds props). Drawn over the arm,
  // in the outfit's own drawing frame, so they line up on friends drawn bigger too.
  const WRIST = {};
  {
    const O = "#7a4e32";
    const pt = (t) => { const x = (1 - t) * (1 - t) * 37 + 2 * (1 - t) * t * 46 + t * t * 58, y = (1 - t) * (1 - t) * 185 + 2 * (1 - t) * t * 194 + t * t * 192; return [x.toFixed(1), y.toFixed(1)]; };
    const string = `<path d="M37,185 Q46,194 58,192" fill="none" stroke="${O}" stroke-width="2"/>`;
    const beads = (cols, r) => [0, 0.2, 0.4, 0.6, 0.8, 1].map((t, i) => { const [x, y] = pt(t); return `<circle cx="${x}" cy="${y}" r="${r}" fill="${cols[i % cols.length]}" stroke="${O}" stroke-width="1.6"/>`; }).join("");
    const heart = (x, y, c) => `<path d="M${x},${y + 7} C${x - 5},${y + 3} ${x - 7},${y} ${x - 4.8},${y - 2.2} C${x - 3},${y - 4} ${x - 0.8},${y - 2.8} ${x},${y - 1} C${x + 0.8},${y - 2.8} ${x + 3},${y - 4} ${x + 4.8},${y - 2.2} C${x + 7},${y} ${x + 5},${y + 3} ${x},${y + 7} Z" fill="${c}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`;
    const starAt = (x, y, c) => `<path d="${[...Array(10)].map((_, i) => { const r = i % 2 ? 2.2 : 5, a = -Math.PI / 2 + i * Math.PI / 5; return (i ? "L" : "M") + (x + r * Math.cos(a)).toFixed(1) + "," + (y + r * Math.sin(a)).toFixed(1); }).join(" ")} Z" fill="${c}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`;
    // (batch 14) turned about 12 degrees so the band sits square across the forearm
    const turn = (g) => `<g transform="rotate(12 47 190)">${g}</g>`;
    WRIST.charmbeads = turn(string + beads(["#ff9f8a", "#f7d36e", "#7fb6e8", "#8fd3bd"], 2.8));
    WRIST.pearls = turn(string + beads(["#fffaf2"], 2.7));
    WRIST.goldstar = turn(`<path d="M37,185 Q46,194 58,192" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M37,185 Q46,194 58,192" fill="none" stroke="#e8bd4f" stroke-width="2.6" stroke-linecap="round"/>`);
    // little shapes on a string: a flower, a heart, a star, between small beads
    const flowerAt = (x, y, c) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + Math.sin(a * Math.PI / 180) * 2.1).toFixed(1)}" cy="${(y - Math.cos(a * Math.PI / 180) * 2.1).toFixed(1)}" r="1.7" fill="${c}" stroke="${O}" stroke-width="1"/>`).join("") + `<circle cx="${x}" cy="${y}" r="1.2" fill="#ffd166"/>`;
    const smallHeart = (x, y, c) => `<path d="M${x},${y + 3.2} C${x - 2.6},${y + 1.4} ${x - 3.6},${y - 0.4} ${x - 2.4},${y - 1.8} C${x - 1.4},${y - 2.8} ${x - 0.4},${y - 2.1} ${x},${y - 1.1} C${x + 0.4},${y - 2.1} ${x + 1.4},${y - 2.8} ${x + 2.4},${y - 1.8} C${x + 3.6},${y - 0.4} ${x + 2.6},${y + 1.4} ${x},${y + 3.2} Z" fill="${c}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`;
    const smallStar = (x, y, c) => `<path d="${[...Array(10)].map((_, i) => { const r = i % 2 ? 1.6 : 3.6, a = -Math.PI / 2 + i * Math.PI / 5; return (i ? "L" : "M") + (x + r * Math.cos(a)).toFixed(1) + "," + (y + r * Math.sin(a)).toFixed(1); }).join(" ")} Z" fill="${c}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`;
    const dot = (t, c) => { const [x, y] = pt(t); return `<circle cx="${x}" cy="${y}" r="1.7" fill="${c}" stroke="${O}" stroke-width="1.2"/>`; };
    const at = (t, fn, c) => { const [x, y] = pt(t); return fn(+x, +y, c); };
    // each round bead its own colour: [b0, b1, b2, b3], or one colour for all four
    const shapes = (b) => { const c = Array.isArray(b) ? b : [b, b, b, b];
      return turn(string + dot(0, c[0]) + at(0.2, flowerAt, "#ff9f8a") + dot(0.38, c[1]) + at(0.52, smallHeart, "#ff7f9c") + dot(0.68, c[2]) + at(0.84, smallStar, "#ffd166") + dot(1, c[3])); };
    // Jaime's pick: blue, teal, purple and green beads between the flower, heart and star
    const MIX = ["#7fb6e8", "#5fb4a8", "#9b86cf", "#7cc47f"];
    WRIST.shapes = shapes(MIX);
    // (2026-12-29, Jaime's idea) watches, on the bracelets' own band line: a strap along it and a face on top at its
    // middle, with two hands. Faces are cream (never pure white); the sporty ones have a square face with a screen.
    const [wx, wy] = pt(0.5).map(Number);
    const strap = (c) => `<path d="M37,185 Q46,194 58,192" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M37,185 Q46,194 58,192" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
    // the strap is clipped to the arm, so it wraps round it instead of poking out past the outline; the whole watch sits
    // a little nearer the paw than the bracelets, but clear of a paw or hoof
    const ARM = "M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z";
    const near = (g) => `<g transform="translate(-2 2.5)">${g}</g>`;
    const onArm = (c) => `<defs><clipPath id="wcl"><path d="${ARM}"/></clipPath></defs><g clip-path="url(#wcl)">${near(turn(strap(c)))}</g>`;
    const round = (strapC, rim) => onArm(strapC) + near(turn(`<circle cx="${wx}" cy="${wy}" r="5.6" fill="${rim}" stroke="${O}" stroke-width="1.8"/><circle cx="${wx}" cy="${wy}" r="3.6" fill="#fff4dc"/>` +
      `<path d="M${wx},${wy} V${(wy - 2.6).toFixed(1)} M${wx},${wy} H${(wx + 2).toFixed(1)}" stroke="${O}" stroke-width="1.1" stroke-linecap="round"/>`));
    const sporty = (strapC, screen) => onArm(strapC) + near(turn(`<rect x="${(wx - 4.7).toFixed(1)}" y="${(wy - 4.7).toFixed(1)}" width="9.4" height="9.4" rx="2.4" fill="#57535f" stroke="${O}" stroke-width="1.8"/>` +
      `<rect x="${(wx - 2.8).toFixed(1)}" y="${(wy - 2.8).toFixed(1)}" width="5.6" height="5.6" rx="1.1" fill="${screen}"/>`));
    WRIST["watch-leather"] = round("#a0714f", "#e8bd4f");
    WRIST["watch-gold"] = round("#c99a3a", "#c99a3a");   // antique brass: plain gold vanished on Lion and Cheese
    WRIST["watch-silver"] = round("#9aa6b8", "#c3cbd6");
    WRIST["watch-sporty-red"] = sporty("#e5534b", "#9fdcc6");
    WRIST["watch-sporty-green"] = sporty("#5fa07a", "#f7d36e");
    // (2026-12-30, Jaime's idea; a letter gift) an Italian charm bracelet: flat square links along the band line, every
    // other one an enamel charm (a heart, a flower, a star), in gold or silver. Like the watch, the band is clipped to the arm.
    const charms = (metal, line) => {
      const ts = [0, 0.2, 0.4, 0.6, 0.8, 1], link = (t, i) => {
        const [x, y] = pt(t).map(Number), [x2, y2] = pt(Math.min(1, t + 0.02)).map(Number), [x1, y1] = pt(Math.max(0, t - 0.02)).map(Number);
        const a = (Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI).toFixed(1);
        const pic = i === 1 ? smallHeart(0, 0.3, "#ff7f9c") : i === 3 ? flowerAt(0, 0, "#fffaf2") : i === 5 ? smallStar(0, 0.2, "#ffd166") : "";
        const enamel = i === 1 ? "#fffaf2" : i === 3 ? "#7fb6e8" : i === 5 ? "#5fb4a8" : null;
        return `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-2.9" y="-3.5" width="5.8" height="7" rx="1" fill="${metal}" stroke="${O}" stroke-width="1.4"/>` +
          (enamel ? `<rect x="-1.9" y="-2.5" width="3.8" height="5" rx=".6" fill="${enamel}"/><g transform="scale(.62)">${pic}</g>` : `<path d="M0,-2.4 V2.4" stroke="${line}" stroke-width="1"/>`) + `</g>`;
      };
      return turn(ts.map(link).join(""));
    };
    WRIST["gift-charms-gold"] = charms("#e8bd4f", "#c99a3a");
    WRIST["gift-charms-silver"] = charms("#cfd6de", "#9aa6b8");
    // (Jaime, 2026-12-30; a letter gift from Daisy) a daisy-chain bracelet: four little daisies on a green stem
    const daisyAt = (t) => { const [x, y] = pt(t).map(Number);
      return `<g transform="translate(${x} ${y})">` + [...Array(8)].map((_, i) => `<ellipse cx="0" cy="-3.5" rx="1.5" ry="2.8" transform="rotate(${i * 45})" fill="#fffaf2" stroke="${O}" stroke-width=".9"/>`).join("") +
        `<circle r="2" fill="#f7c948" stroke="${O}" stroke-width=".9"/></g>`; };
    WRIST["gift-daisychain"] = turn(`<path d="M37,185 Q46,194 58,192" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/><path d="M37,185 Q46,194 58,192" fill="none" stroke="#6fbf5f" stroke-width="1.6" stroke-linecap="round"/>` +
      [0.1, 0.5, 0.9].map(daisyAt).join(""));
    // the second letter gifts (2026-12-30), on the same band line:
    // Leelee: a jade bangle, thick and glossy, a little red silk tassel hanging from a knot under it
    { const [tx, ty] = pt(0.55).map(Number);
      WRIST["gift-jade"] = turn(`<path d="M37,185 Q46,194 58,192" fill="none" stroke="${O}" stroke-width="7.6" stroke-linecap="round"/><path d="M37,185 Q46,194 58,192" fill="none" stroke="#5fae8c" stroke-width="4.4" stroke-linecap="round"/>` +
        `<path d="M38.6,184.2 Q46,191.6 56,190.2" fill="none" stroke="#a6dcc2" stroke-width="1.3" stroke-linecap="round"/>` +
        `<path d="M${tx},${ty + 2} V${ty + 5}" stroke="${O}" stroke-width="1.4"/><circle cx="${tx}" cy="${ty + 5.6}" r="1.8" fill="#d9483f" stroke="${O}" stroke-width="1.2"/>` +
        `<path d="M${tx - 2.2},${ty + 7} L${tx - 3},${ty + 13.4} H${tx + 3} L${tx + 2.2},${ty + 7} Z" fill="#d9483f" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/><path d="M${tx - 1},${ty + 8.4} V${ty + 12.6} M${tx + 1},${ty + 8.4} V${ty + 12.6}" stroke="#a8322c" stroke-width=".8"/>`); }
    // Tumble: four odd buttons threaded on a string, in his socks' colours
    { const btn = (t, c) => { const [x, y] = pt(t).map(Number); return `<circle cx="${x}" cy="${y}" r="3.3" fill="${c}" stroke="${O}" stroke-width="1.4"/><circle cx="${x - 1}" cy="${y}" r=".65" fill="${O}"/><circle cx="${x + 1}" cy="${y}" r=".65" fill="${O}"/>`; };
      WRIST["gift-buttons"] = turn(string + btn(0.06, "#ee8079") + btn(0.36, "#ebb54a") + btn(0.66, "#6f9fd8") + btn(0.95, "#8fd3bd")); }
    // Luigi: a tailor's pincushion on an elastic band: a tomato with its green top and three pins standing in it
    { const pin = (a, c) => { const r = a * Math.PI / 180, x2 = wx + Math.sin(r) * 9.6, y2 = wy - 1 - Math.cos(r) * 9.6;
        return `<path d="M${wx},${wy - 1} L${x2.toFixed(1)},${y2.toFixed(1)}" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="1.5" fill="${c}" stroke="${O}" stroke-width=".9"/>`; };
      WRIST["gift-pincushion"] = onArm("#e8d6b8") + near(turn(pin(-38, "#f7d36e") + pin(8, "#7fb6e8") + pin(44, "#fbf1dc") +
        `<ellipse cx="${wx}" cy="${wy}" rx="6.8" ry="5.6" fill="#e5534b" stroke="${O}" stroke-width="1.6"/><path d="M${wx - 3.4},${wy - 4.6} C${wx - 4.6},${wy - 1} ${wx - 4.6},${wy + 2} ${wx - 3.2},${wy + 4.8} M${wx + 3.4},${wy - 4.6} C${wx + 4.6},${wy - 1} ${wx + 4.6},${wy + 2} ${wx + 3.2},${wy + 4.8}" fill="none" stroke="#b83a34" stroke-width="1"/>` +
        `<path d="M${wx - 3},${wy - 4.8} L${wx},${wy - 3} L${wx + 3},${wy - 4.8} L${wx + 1.2},${wy - 6.4} L${wx},${wy - 5.6} L${wx - 1.2},${wy - 6.4} Z" fill="#6fbf5f" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>`)); }
    // (batch 14) the matching necklace: the same flower, heart and star, a little bigger, on the necklace string
    if (window.NECKS) {
      const nx = (t) => [(1 - t) * (1 - t) * 72 + 2 * (1 - t) * t * 100 + t * t * 128, (1 - t) * (1 - t) * 160 + 2 * (1 - t) * t * 188 + t * t * 160];
      const big = (t, fn, c) => { const [x, y] = nx(t); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1.45) translate(${(-x).toFixed(1)} ${(-y).toFixed(1)})">${fn(x, y, c)}</g>`; };
      const bead = (t, c) => { const [x, y] = nx(t); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="${c}" stroke="${O}" stroke-width="1.6"/>`; };
      NECKS.shapes = `<path d="M72,160 Q100,188 128,160" fill="none" stroke="${O}" stroke-width="2"/>` +
        bead(0, MIX[0]) + bead(0.13, MIX[1]) + big(0.27, flowerAt, "#ff9f8a") + bead(0.4, MIX[2]) + big(0.5, smallHeart, "#ff7f9c") +
        bead(0.6, MIX[3]) + big(0.73, smallStar, "#ffd166") + bead(0.87, MIX[0]) + bead(1, MIX[1]);
    }
  }
  for (const f of FRIENDS) {
    if (f.id === "rosie" || f.pieces.some((p) => p.id === "wrist")) continue;
    f.pieces.push({ id: "wrist", label: "Wrist", marker: "WRIST", crop: `${(f.dx || 0) + 14} 160 70 60`, options: [{ id: "none", label: "Nothing on the wrist", f: "none" },
      { id: "charmbeads", label: "Beaded bracelet", wrist: "charmbeads" }, { id: "shapes", label: "Little shapes bracelet", wrist: "shapes" },
      { id: "goldstar", label: "Gold bangle", wrist: "goldstar" }, { id: "pearls", label: "Pearl bracelet", wrist: "pearls" },
      { id: "watch-leather", label: "Watch, brown leather", wrist: "watch-leather" }, { id: "watch-gold", label: "Watch, gold", wrist: "watch-gold" },
      { id: "watch-silver", label: "Watch, silver", wrist: "watch-silver" }, { id: "watch-sporty-red", label: "Sporty watch, red", wrist: "watch-sporty-red" },
      { id: "watch-sporty-green", label: "Sporty watch, green", wrist: "watch-sporty-green" }] });
  }
  // ---------------- shoes (2026-12-30): a Feet tab with cowboy boots and low-top sneakers ----------------
  // The drawings, each friend's feet and the layering rules are in js/shoes.js (window.SHOES): boots and sneakers go
  // over trousers, jeans, overalls and shorts (tucked in), and under dresses and skirts (their hems cover the tops).
  // Blueberry's hooves take boots only; Rosie wears smaller ones. tools/shoes.html is the try-on page.
  const SHOES = window.SHOES;   // (window: in js/visit.js the closet runs against a private stand-in for it)
  if (SHOES) for (const f of FRIENDS) {
    if (f.pieces.some((p) => p.id === "feet")) continue;
    const options = [{ id: "none", label: "Bare feet", f: "none" }];
    for (const st of SHOES.styles) if (SHOES.fits(f.id, st.id)) for (const c of SHOES.colours[st.id])
      options.push(Object.assign({ id: `${st.id}-${c.id}`, label: c.tile || `${st.id === "cowboy" ? "Cowboy boots" : "Sneakers"}, ${c.label.charAt(0).toLowerCase() + c.label.slice(1)}`, shoe: [st.id, c.id] },
        c.gift ? { gift: c.gift, from: ((window.LETTER_GIFTS || []).find((g) => g.id === c.gift) || {}).from } : {}));   // a letter gift's pair
    f.pieces.push({ id: "feet", label: "Feet", marker: "FEET", crop: `${(f.dx || 0) + 46} 196 108 52`, options });   // close on the feet, so the decals read on a tile
  }
  // ---------------- letter gifts (2026-12-30): one accessory from each friend, sent in a letter ----------------
  // The list and what has arrived are in js/gifts.js (window.LETTER_GIFTS, window.COZY_GIFTS). Every gift is an option
  // for every friend who has its slot, so a saved one always draws (here and in js/visit.js); the closet shows a gift's
  // tile only once it has arrived (?gifts=all shows them all, for a preview). Drawn here in house style:
  //   Head: in the shared head pieces' frame (head top y 52, centre x 100). fit "cap" sits on the crown like the ball
  //         caps (and moves as they do: smaller on Camel and Pickle, higher on Blueberry, none on Rosie's lid); "top"
  //         is a small thing on top, like a fruit; "ear" tucks in where the flower does (drawn round 0,0).
  //   Glasses: on the eyes, placed like the round glasses (see glasses()).   Neck: on the neck anchor, like the necklaces.
  //   In paw: around the house kit's right paw (168,200), like window.HELD.   Wrist: in WRIST above.
  const GIFT_FIT = {};
  const GIFT_SLOT = { Head: "HAT", Glasses: "FACE", Neck: "NECK", Wrist: "WRIST", "In paw": "ITEM", Feet: "FEET" };
  {
    const O = "#7a4e32", H = window.HEADS, N = window.NECKS, P = window.HELD;
    const ol = (w) => `stroke="${O}" stroke-width="${w || 4}" stroke-linejoin="round"`;
    const atPaw = (g) => `<g transform="translate(-168 -200)">${g}</g>`;
    if (H) {
      // Capy: a folded bath towel on top, as capybaras wear in the hot spring
      H["gift-towel"] = `<g transform="translate(100 54) scale(1.25) translate(-100 -54)"><path d="M68,58 C66,46 72,39 84,39 L118,38 C129,38 134,45 133,57 C116,62 84,62 68,58 Z" fill="#a9dfcb" ${ol(3.4)}/>` +
        `<path d="M70,49 C88,46 112,46 132,47" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>` +
        // one end hangs down over the side, with a little fringe
        `<path d="M118,55 C124,56 130,55 133,52 L137,70 C132,73 126,73 121,71 Z" fill="#a9dfcb" ${ol(3.2)}/>` +
        [124, 128.5, 133].map((x) => `<path d="M${x},72.5 L${x + 0.6},76.5" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>`).join("") + `</g>`;
      GIFT_FIT["gift-towel"] = "top";
      // Rosie: a strawberry on a little gold hair clip
      H["gift-berryclip"] = `<g transform="rotate(-20)"><rect x="-13" y="-2.6" width="26" height="5.2" rx="2.6" fill="#e8bd4f" ${ol(2.4)}/></g>` +
        `<path d="M1,-5 C7,-7 11,-3 10,3 C9,8 5,11 1,12 C-3,11 -8,8 -8,2 C-9,-4 -4,-7 1,-5 Z" fill="#e5534b" ${ol(2.6)}/>` +
        `<path d="M-4,-6 C-2,-10 3,-10 5,-6 C3,-4 -2,-4 -4,-6 Z" fill="#6fbf5f" ${ol(2)}/>` +
        [[-3, 0], [3, -1], [0, 5], [5, 5], [-4, 6]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx=".9" ry="1.3" fill="#ffd166"/>`).join("");
      GIFT_FIT["gift-berryclip"] = "ear";
      // Hazel: a beret like an acorn's cap, with its stalk
      H["gift-acorn"] = `<path d="M104,38 C104,29 108,23 115,21" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M104,38 C104,29 108,23 115,21" fill="none" stroke="#8a5f40" stroke-width="3.6" stroke-linecap="round"/>` +
        `<path d="M50,76 C42,56 66,36 102,35 C138,34 160,52 152,73 C138,82 66,84 50,76 Z" fill="#b5804f" ${ol()}/>` +
        [[78, 52], [100, 46], [122, 50], [66, 64], [90, 62], [114, 61], [136, 62]].map(([x, y]) => `<path d="M${x - 5},${y - 2} Q${x},${y + 4} ${x + 5},${y - 2}" fill="none" stroke="#8a5f40" stroke-width="2.4" stroke-linecap="round"/>`).join("") +
        `<path d="M50,76 C66,84 138,82 152,73 L151,80 C136,90 66,92 51,84 Z" fill="#8a5f40" ${ol(3.6)}/>`;
      GIFT_FIT["gift-acorn"] = "cap";
      // Blueberry: a cowboy hat, tan felt with a teal band (his blanket's colour)
      H["gift-cowboy"] = `<path d="M28,74 C36,90 66,92 100,90 C134,92 164,90 172,74 C164,70 150,74 140,80 L60,80 C50,74 36,70 28,74 Z" fill="#c8915a" ${ol()}/>` +
        `<path d="M64,82 C62,58 68,38 80,34 C88,32 94,41 100,41 C106,41 112,32 120,34 C132,38 138,58 136,82 C120,86 80,86 64,82 Z" fill="#d9a66b" ${ol()}/>` +
        `<path d="M64.5,72 C82,76 118,76 135.5,72 L136,81 C120,85 80,85 64,81 Z" fill="#5fb4a8" ${ol(3.4)}/>` +
        `<path d="M100,46 C99,55 99,62 100,68" fill="none" stroke="#b5804f" stroke-width="2.6" stroke-linecap="round"/>`;
      GIFT_FIT["gift-cowboy"] = "cap";
      // Leelee: a satin ribbon bow, tucked in by the ear like the flower (Jaime, 2026-12-30: in place of the steamer hat)
      H["gift-bow"] = `<g transform="rotate(-8) scale(1.15)"><path d="M-2,3 L-9,16 L-5.5,14.5 L-3.5,18 L2,5 Z M2,3 L9,15 L5.5,14 L3.5,17.5 L-1,5 Z" fill="#c4463e" ${ol(2)}/>` +
        `<path d="M0,0 C-5,-9 -16,-12 -16,-3 C-16,5 -6,5 0,0 Z" fill="#ec6a63" ${ol(2.2)}/><path d="M0,0 C5,-9 16,-12 16,-3 C16,5 6,5 0,0 Z" fill="#ec6a63" ${ol(2.2)}/>` +
        `<path d="M-4,-2 C-7,-5 -10,-6 -12,-4 M4,-2 C7,-5 10,-6 12,-4" fill="none" stroke="#c4463e" stroke-width="1.8" stroke-linecap="round"/>` +
        `<rect x="-3.6" y="-4" width="7.2" height="7.6" rx="2.6" fill="#c4463e" ${ol(2)}/><path d="M-11,-6.5 C-9,-8 -7,-8 -5.5,-7" fill="none" stroke="#ff9f8a" stroke-width="1.6" stroke-linecap="round"/></g>`;
      GIFT_FIT["gift-bow"] = "ear";
      // Cheese: a sunflower tucked in by the ear
      H["gift-sunflower"] = [...Array(12)].map((_, i) => `<path d="M0,-6 C3,-10 3,-15 0,-18 C-3,-15 -3,-10 0,-6 Z" transform="rotate(${i * 30})" fill="#f7c948" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`).join("") +
        `<circle r="7.5" fill="#8a5f40" ${ol(2)}/>` + [[-2.5, -2], [2.5, -2], [0, 2.5], [-3.5, 2], [3.5, 2], [0, -4.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#5c3d28"/>`).join("");
      GIFT_FIT["gift-sunflower"] = "ear";
      // Pip: a cream sailor's hat with a navy band
      H["gift-sailor"] = `<g transform="translate(0 -6)"><path d="M62,74 C58,56 76,42 100,42 C124,42 142,56 138,74 Z" fill="#fbf6ec" ${ol()}/>` +
        `<path d="M51,70 C72,62 128,62 149,70 L146,86 C126,78 74,78 54,86 Z" fill="#fbf6ec" ${ol()}/>` +
        `<path d="M51.5,72.5 C72,64.5 128,64.5 148.5,72.5" fill="none" stroke="#56709f" stroke-width="3.4"/></g>`;
      GIFT_FIT["gift-sailor"] = "cap";
      // Pudding: a knitted bobble hat with a turned-up cuff
      H["gift-beanie"] = `<path d="M56,78 C50,50 72,34 100,34 C128,34 150,50 144,78 Z" fill="#e5534b" ${ol()}/>` +
        `<path d="M51,70 C78,78 122,78 149,70 L149,84 C122,93 78,93 51,84 Z" fill="#c9443d" ${ol()}/>` +
        `<circle cx="100" cy="28" r="10" fill="#fbf6ec" ${ol()}/>`;
      GIFT_FIT["gift-beanie"] = "cap";
      // Pickle: a butter-yellow bucket hat: a soft crown, a wide brim sloping down all round with one stitch line, a
      // coral band and a little fish pin (Jaime, 2026-12-30: "could be way more fun")
      H["gift-buckethat"] = `<g transform="translate(0 -7)"><path d="M68,80 C66,60 72,42 100,41 C128,42 134,60 132,80 Z" fill="#f7d36e" ${ol()}/>` +
        `<path d="M67.5,70 C88,74 112,74 132.5,70 L133,80 C112,84 88,84 67,80 Z" fill="#ff8466" ${ol(3.2)}/>` +
        `<path d="M40,96 C46,74 154,74 160,96 C154,102 142,101 134,95 C118,86 82,86 66,95 C58,101 46,102 40,96 Z" fill="#f2c24e" ${ol()}/>` +
        `<path d="M47,94 C54,82 146,82 153,94" fill="none" stroke="#c9973f" stroke-width="1.8" stroke-dasharray="3.5 3" stroke-linecap="round"/>` +
        `<g transform="translate(114 76) rotate(-10)"><path d="M-7,0 C-3,-5 3,-5 6,0 C3,5 -3,5 -7,0 Z M5,0 L10,-4 L10,4 Z" fill="#7fb6e8" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="-3.5" cy="-0.8" r="1" fill="${O}"/></g></g>`;
      GIFT_FIT["gift-buckethat"] = "cap";
      // (second gifts, 2026-12-30) Baba: a gold crescent moon with a little star, on a hair clip tucked in by the ear
      H["gift-moonclip"] = `<g transform="rotate(-18)"><rect x="-12" y="7" width="24" height="5" rx="2.5" fill="#cfd6de" ${ol(2.2)}/></g>` +
        `<path d="M2,-13 A13,13 0 1 0 12.4,6 A10.4,10.4 0 1 1 2,-13 Z" fill="#f2c94c" ${ol(2.4)}/><path d="M-6,-6 C-8,-2 -8,2 -6,5" fill="none" stroke="#fbe39a" stroke-width="1.8" stroke-linecap="round"/>` +
        `<path d="M10,-9 L11.3,-5.6 L14.8,-5.4 L12.1,-3.2 L13,0.2 L10,-1.8 L7,0.2 L7.9,-3.2 L5.2,-5.4 L8.7,-5.6 Z" fill="#fbecc0" ${ol(1.4)}/>`;
      GIFT_FIT["gift-moonclip"] = "ear";
      // Jingles: a ringmaster's little top hat, worn jaunty on top: charcoal felt, a red band with a gold buckle
      H["gift-tophat"] = `<g transform="translate(100 56) scale(1.2) rotate(-9) translate(-100 -56)"><path d="M74,56 C74,51 126,51 126,56 C126,61 74,61 74,56 Z" fill="#4a4448" ${ol(3.4)}/>` +
        `<path d="M85,55 L83,24 C83,20 117,20 117,24 L115,55 C108,58 92,58 85,55 Z" fill="#4a4448" ${ol(3.4)}/>` +
        `<path d="M84.3,45 C94,47.5 106,47.5 115.7,45 L115.2,52.6 C106,55.4 94,55.4 84.8,52.6 Z" fill="#e5534b" ${ol(2.4)}/>` +
        `<rect x="95.6" y="45.6" width="8.8" height="8" rx="1.4" fill="none" stroke="${O}" stroke-width="3.6"/><rect x="95.6" y="45.6" width="8.8" height="8" rx="1.4" fill="none" stroke="#e8bd4f" stroke-width="1.8"/>` +
        `<path d="M88,27 C88,34 88.4,40 89,43" fill="none" stroke="#6e6770" stroke-width="2.4" stroke-linecap="round"/></g>`;
      GIFT_FIT["gift-tophat"] = "top";
    }
    if (N) {
      // Mabel: a beetle brooch: an emerald beetle with little legs on a gold oval with a beaded rim
      N["gift-beetle"] = `<ellipse cx="100" cy="181" rx="10.5" ry="12" fill="#e8bd4f" ${ol(2.4)}/>` +
        [...Array(12)].map((_, i) => { const a = i * Math.PI / 6; return `<circle cx="${(100 + Math.cos(a) * 8.6).toFixed(1)}" cy="${(181 + Math.sin(a) * 10).toFixed(1)}" r="1" fill="#c99a3a"/>`; }).join("") +
        `<path d="M94.5,179 L90.5,177 M94,184 L90,185 M95,188.5 L91.5,191 M105.5,179 L109.5,177 M106,184 L110,185 M105,188.5 L108.5,191" stroke="${O}" stroke-width="1.5" stroke-linecap="round"/>` +
        `<path d="M97.5,172 L95,168.5 M102.5,172 L105,168.5" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>` +
        `<circle cx="100" cy="173.8" r="3" fill="#2f6b55" ${ol(1.6)}/>` +
        `<ellipse cx="100" cy="182.5" rx="6.4" ry="8" fill="#3f9e78" ${ol(2)}/>` +
        `<path d="M100,175.5 V190" stroke="${O}" stroke-width="1.5"/><path d="M98.5,176.5 C95,178 94.6,184 96.5,188 M101.5,176.5 C105,178 105.4,184 103.5,188" fill="none" stroke="#6fc79e" stroke-width="1.2" stroke-linecap="round"/>` +
        `<path d="M96,178.5 C96.6,177.4 97.4,176.8 98.4,176.6" fill="none" stroke="#d8f3e4" stroke-width="1.4" stroke-linecap="round"/>`;
      // Tumble: a knitted scarf whose two ends are odd socks (Sock Drawer's)
      // a sock hangs from each end: its leg from the scarf, a ribbed cuff, the foot turned out (dir -1 left, 1 right)
      const sock = (x, dir, c, toe, dots) => { const w = 15, f = (v) => (x + w / 2 + dir * (v - w / 2)).toFixed(1);
        const d = `M${f(0)},168 H${f(w)} V198 C${f(w)},203 ${f(w + 3)},204 ${f(w + 8)},205 C${f(w + 14)},206 ${f(w + 14)},216 ${f(w + 6)},216 H${f(5)} C${f(1)},216 ${f(0)},212 ${f(0)},207 Z`;
        return `<path d="${d}" fill="${c}" ${ol(3.2)}/>` +
          `<path d="M${f(w)},204 C${f(w + 9)},204 ${f(w + 14)},207 ${f(w + 12)},212 C${f(w + 11)},215 ${f(w + 8)},216 ${f(w + 6)},216 H${f(w)} Z" fill="${toe}"/>` +
          `<path d="M${f(0)},177 H${f(w)} V168 H${f(0)} Z" fill="${toe}"/>` + dots + `<path d="${d}" fill="none" ${ol(3.2)}/>`; };
      const heart = (x, y) => `<path d="M${x},${y + 2.8} C${x - 2.8},${y + 0.9} ${x - 3.6},${y - 1} ${x - 2.1},${y - 2.3} C${x - 1},${y - 3.1} ${x},${y - 2.1} ${x},${y - 1.3} C${x},${y - 2.1} ${x + 1},${y - 3.1} ${x + 2.1},${y - 2.3} C${x + 3.6},${y - 1} ${x + 2.8},${y + 0.9} ${x},${y + 2.8} Z" fill="#fff4dc"/>`;
      N["gift-scarf"] = `<path d="M56,154 Q100,173 144,154 L144,171 Q100,191 56,171 Z" fill="#8fd3bd" ${ol()}/>` +
        sock(62, -1, "#ff9f8a", "#e5534b", [[69, 186], [68, 197], [71, 207]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.1" fill="#fff4dc"/>`).join("")) +
        sock(82, 1, "#9fcbf0", "#56709f", heart(89.5, 188) + heart(89.5, 200));
      // (second gifts, 2026-12-30) worn where the beetle brooch is, or hung on the necklace line (M72,160 Q100,188 128,160)
      const chain = (c) => `<path d="M72,160 Q100,188 128,160" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/><path d="M72,160 Q100,188 128,160" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="2.6 1.6"/>`;
      // Pepper: a pilot's gold wings pin with a blue roundel in the middle
      const wing = (k) => { const x = (v) => (100 + k * v).toFixed(1);
        return `<path d="M${x(4)},176 C${x(12)},171 ${x(22)},170 ${x(27)},171.5 C${x(25)},174 ${x(22)},175 ${x(19)},175.6 C${x(23)},176 ${x(25)},176.8 ${x(24)},178.4 C${x(19)},179.6 ${x(14)},179.6 ${x(10)},179.4 C${x(13)},180.4 ${x(14)},181.4 ${x(13)},182.4 C${x(9)},183.4 ${x(6)},183 ${x(4)},182 Z" fill="#e8bd4f" ${ol(1.8)}/>` +
          `<path d="M${x(9)},176.6 L${x(20)},173.6 M${x(9)},179 L${x(18)},177.8" stroke="#c99a3a" stroke-width="1.2" stroke-linecap="round"/>`; };
      N["gift-wings"] = `<g transform="translate(100 178) scale(1.35) translate(-100 -178)">` + wing(-1) + wing(1) + `<circle cx="100" cy="178.6" r="5.6" fill="#5f86c0" ${ol(1.8)}/><circle cx="100" cy="178.6" r="2.4" fill="#fbecc0"/></g>`;
      // Cheese: a brass gear on a fine chain
      { let d = ""; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, r = i % 2 ? 7.6 : 10.2, a2 = a + Math.PI / 10; d += (i ? "L" : "M") + (100 + Math.cos(a) * r).toFixed(2) + " " + (186 + Math.sin(a) * r).toFixed(2) + " L" + (100 + Math.cos(a2) * r).toFixed(2) + " " + (186 + Math.sin(a2) * r).toFixed(2); }
        N["gift-gear"] = chain("#c99a3a") + `<circle cx="100" cy="174.6" r="2.4" fill="none" stroke="${O}" stroke-width="1.6"/>` + `<path d="${d}Z" fill="#e0b04a" ${ol(2)}/>` +
          `<circle cx="100" cy="186" r="5" fill="none" stroke="#c99a3a" stroke-width="1.4"/><circle cx="100" cy="186" r="2.6" fill="#fbf1dc" ${ol(1.6)}/>`; }
      // Lion: a royal medal on a purple ribbon: a gold medal with a little crown on it
      N["gift-medal"] = `<path d="M84,158 L96,180 H104 L116,158 L108,157 L100,172 L92,157 Z" fill="#7f6aa8" ${ol(2.2)}/><path d="M88,158 L98,177 M112,158 L102,177" stroke="#e8bd4f" stroke-width="1.4"/>` +
        `<circle cx="100" cy="187" r="10" fill="#f2c94c" ${ol(2.4)}/><circle cx="100" cy="187" r="7" fill="none" stroke="#d9a93a" stroke-width="1.4"/>` +
        `<path d="M94.6,190 L93.8,183 L97.4,186 L100,181.6 L102.6,186 L106.2,183 L105.4,190 Z" fill="#e0a83a" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/><circle cx="100" cy="188.2" r="1" fill="#ef7f8f"/>`;
      // Lenteja: a cameo choker, a rose velvet ribbon with a cameo: a cream cat's head on rose, in a gold beaded frame
      N["gift-cameo"] = `<path d="M70,158 Q100,184 130,158" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M70,158 Q100,184 130,158" fill="none" stroke="#e79aa6" stroke-width="4" stroke-linecap="round"/>` +
        `<ellipse cx="100" cy="178" rx="8.6" ry="10.4" fill="#e8bd4f" ${ol(2.2)}/>` + [...Array(14)].map((_, i) => { const a = i * Math.PI / 7; return `<circle cx="${(100 + Math.cos(a) * 7.4).toFixed(1)}" cy="${(178 + Math.sin(a) * 9.2).toFixed(1)}" r=".8" fill="#c99a3a"/>`; }).join("") +
        `<ellipse cx="100" cy="178" rx="5.8" ry="7.4" fill="#d9707e" ${ol(1.4)}/>` +
        `<path d="M96.2,182.4 C95,179.6 95.6,176.6 96.6,175.4 L96.4,171.6 L98.8,173.8 C99.6,173.6 100.4,173.6 101.2,173.8 L103.6,171.6 L103.4,175.4 C104.4,176.6 105,179.6 103.8,182.4 Z" fill="#f6ead0"/>`;
      // Camel: a postage stamp pin: a perforated cream edge round a sky picture of a dune and the sun
      { let d = "M91,170"; const per = (x1, y1, x2, y2, n) => { for (let i = 1; i <= n; i++) { const xa = x1 + (x2 - x1) * (i - 0.5) / n, ya = y1 + (y2 - y1) * (i - 0.5) / n, xb = x1 + (x2 - x1) * i / n, yb = y1 + (y2 - y1) * i / n; d += ` Q${(xa + (y2 - y1 ? 1.4 * Math.sign(x2 - x1 || 0) : 0) + (y2 - y1 ? 1.4 * Math.sign(y2 - y1) : 0)).toFixed(1)},${(ya + (x2 - x1 ? -1.4 * Math.sign(x2 - x1) : 0)).toFixed(1)} ${xb.toFixed(1)},${yb.toFixed(1)}`; } };
        per(91, 170, 109, 170, 6); per(109, 170, 109, 192, 7); per(109, 192, 91, 192, 6); per(91, 192, 91, 170, 7);
        N["gift-stamp"] = `<path d="${d}Z" fill="#fbf1dc" ${ol(1.8)}/><rect x="94" y="173" width="12" height="16" rx="1" fill="#8fc7e8" ${ol(1.4)}/>` +
          `<circle cx="102.6" cy="177.4" r="2.4" fill="#f6c94c" stroke="${O}" stroke-width="1"/><path d="M94,185 C97,181.6 100.4,181.6 106,184.4 V189 H94 Z" fill="#e9b872" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>`; }
      // Typhoon: a raindrop pendant: a drop of aqua glass on a fine gold chain, a little gold cap at the top
      N["gift-raindrop"] = chain("#c99a3a") + `<circle cx="100" cy="174.6" r="2.4" fill="none" stroke="${O}" stroke-width="1.6"/>` +
        `<path d="M100,177 C104,184 110.6,188 110.6,193 A10.6,10.6 0 0 1 89.4,193 C89.4,188 96,184 100,177 Z" fill="#8fd3e3" ${ol(2.4)}/>` +
        `<path d="M100,185 C102,188.4 105.4,190.6 105.4,194 A5.4,5.4 0 0 1 94.6,194 C94.6,190.6 98,188.4 100,185 Z" fill="#bfe8f1"/>` +
        `<rect x="97.6" y="175.6" width="4.8" height="3.4" rx="1.2" fill="#e8bd4f" ${ol(1.4)}/>`;
    }
    if (P) {
      // Baba: a red storybook with a ribbon marker
      P["gift-book"] = atPaw(`<g transform="translate(168 200) scale(1.2) translate(-168 -200)"><g transform="translate(178 186) rotate(-12)"><path d="M-2,15 C-1,21 1,24 3,26" fill="none" stroke="#f7c948" stroke-width="3" stroke-linecap="round"/>` +
        `<rect x="-14" y="-18" width="28" height="34" rx="3" fill="#fff4dc" ${ol(3.2)}/><rect x="-14" y="-18" width="24" height="34" rx="3" fill="#d9655e" ${ol(3.2)}/>` +
        `<path d="M-9,-17 V15" stroke="#b44a44" stroke-width="2.4"/><rect x="-5" y="-10" width="11" height="7" rx="1.6" fill="#fff4dc" ${ol(1.8)}/></g></g>`);
      // Jingles: a red circus balloon on a string
      P["gift-balloon"] = atPaw(`<path d="M168,200 C176,180 164,160 176,134" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>` +
        `<path d="M176,134 L172,139 H181 Z" fill="#c9443d" ${ol(2.2)}/><ellipse cx="177" cy="112" rx="17" ry="21" fill="#e5534b" ${ol(3.4)}/>` +
        `<path d="M167,104 C168,98 171,95 175,94" fill="none" stroke="#ffb3a6" stroke-width="3" stroke-linecap="round"/>`);
      // Skunky: a small bouquet, three flowers and a leaf in a cream paper cone tied with a ribbon, leaning out away from
      // the face (Jaime, 2026-12-30: in place of the rolling pin)
      const bloom = (x, y, c, mid) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + Math.sin(a * Math.PI / 180) * 4).toFixed(1)}" cy="${(y - Math.cos(a * Math.PI / 180) * 4).toFixed(1)}" r="3.4" fill="${c}" stroke="${O}" stroke-width="1.6"/>`).join("") +
        `<circle cx="${x}" cy="${y}" r="2.6" fill="${mid}" stroke="${O}" stroke-width="1.4"/>`;
      P["gift-bouquet"] = atPaw(`<g transform="translate(168 200) scale(1.35) translate(-168 -200) rotate(16 168 200)">` +
        `<path d="M166,190 C160,184 158,178 160,172 C166,174 168,180 166,190 Z" fill="#6fbf5f" ${ol(1.8)}/><path d="M172,190 C180,186 184,180 184,174 C178,175 173,181 172,190 Z" fill="#6fbf5f" ${ol(1.8)}/>` +
        bloom(161, 178, "#ff8466", "#ffd166") + bloom(181, 177, "#f7d36e", "#ff9f5a") + bloom(171, 170, "#9fcbf0", "#fffaf2") +
        `<path d="M156,184 L186,184 L174,214 H168 Z" fill="#fff4dc" ${ol(2.8)}/><path d="M163,186 L171,212" stroke="#e8d6b8" stroke-width="2" stroke-linecap="round"/>` +
        `<path d="M161,197 C166,200 176,200 181,197" fill="none" stroke="#e5534b" stroke-width="3.4" stroke-linecap="round"/>` +
        `<path d="M171,199 C167,204 165,207 166,210 M171,199 C175,204 177,206 178,209" fill="none" stroke="#e5534b" stroke-width="2.2" stroke-linecap="round"/></g>`);
      // Luigi: knitting on two needles, a mint square and its yarn
      P["gift-knitting"] = atPaw(`<g transform="translate(-16 16)"><g transform="translate(168 200) scale(1.2) translate(-168 -200)"><path d="M150,160 L188,214" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M150,160 L188,214" stroke="#c9cfd8" stroke-width="2.2" stroke-linecap="round"/><circle cx="149" cy="158.5" r="3.4" fill="#ff8466" ${ol(1.8)}/>` +
        `<path d="M160,170 L190,164 L193,190 C186,194 172,195 164,193 Z" fill="#8fd3bd" ${ol(3)}/>` +
        [[168, 176], [176, 175], [184, 173], [169, 185], [177, 184], [185, 182]].map(([x, y]) => `<path d="M${x - 2.4},${y - 2} L${x},${y + 2} L${x + 2.4},${y - 2}" fill="none" stroke="#5fae95" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`).join("") +
        `<path d="M155,168 L197,160" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M155,168 L197,160" stroke="#c9cfd8" stroke-width="2.2" stroke-linecap="round"/><circle cx="198.5" cy="159.7" r="3.4" fill="#ff8466" ${ol(1.8)}/>` +
        `<path d="M165,193 C160,204 172,206 166,216" fill="none" stroke="#8fd3bd" stroke-width="2.6" stroke-linecap="round"/></g></g>`);
      // Lenteja: a Spanish folding fan, open, red with a cream edge and a little flower
      const fanPt = (r, a) => `${(166 + r * Math.cos(a * Math.PI / 180)).toFixed(1)},${(196 + r * Math.sin(a * Math.PI / 180)).toFixed(1)}`;
      P["gift-fan"] = atPaw(`<g transform="translate(-8 8)"><path d="M${fanPt(8, -150)} L${fanPt(36, -150)} A36,36 0 0 1 ${fanPt(36, -20)} L${fanPt(8, -20)} A8,8 0 0 0 ${fanPt(8, -150)} Z" fill="#e5534b" ${ol(3.2)}/>` +
        `<path d="M${fanPt(31, -148)} A31,31 0 0 1 ${fanPt(31, -22)}" fill="none" stroke="#fff4dc" stroke-width="4"/>` +
        [-128, -107, -85, -63, -42].map((a) => `<path d="M${fanPt(9, a)} L${fanPt(28, a)}" stroke="#b5383a" stroke-width="1.8" stroke-linecap="round"/>`).join("") +
        `<path d="M${fanPt(36, -150)} A36,36 0 0 1 ${fanPt(36, -20)}" fill="none" ${ol(3.2)}/>` +
        `<circle cx="166" cy="196" r="4.2" fill="#8a5f40" ${ol(2)}/></g>`);
      // Snowball: a snow globe with a little windmill (the town's windmill garden) in the snow, on a two-step wooden base
      const sail = (a) => `<rect x="-1.6" y="-11" width="3.2" height="10" rx="1" transform="rotate(${a})" fill="#fffaf2" stroke="${O}" stroke-width="1.3"/>`;
      P["gift-globe"] = atPaw(`<g transform="translate(168 200) scale(1.2) translate(-168 -200)"><circle cx="176" cy="178" r="17" fill="#d6ecf5" ${ol(3.2)}/>` +
        `<path d="M160.5,184 C167,180 185,180 191.5,184 C190,190 184,194 176,195 C168,194 162,190 160.5,184 Z" fill="#fbf6ec"/>` +
        `<path d="M172.5,186 L174,172 H180 L181.5,186 Z" fill="#e8a07a" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><path d="M173,172.5 L177,167.5 L181,172.5 Z" fill="#c4463e" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>` +
        `<rect x="175.6" y="180.5" width="2.8" height="5.5" rx="1.2" fill="#8a5f40"/>` +
        `<g transform="translate(177 171) rotate(20)">${sail(0)}${sail(90)}${sail(180)}${sail(270)}<circle r="1.6" fill="#8a5f40"/></g>` +
        [[165, 172], [187, 170], [184, 186], [168, 165], [183, 163], [189, 178], [163, 180]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#fbf6ec" stroke="#b9d7e6" stroke-width=".6"/>`).join("") +
        `<path d="M164,170 C165,166 168,163 171,162" fill="none" stroke="#fbf6ec" stroke-width="2.4" stroke-linecap="round"/>` +
        `<path d="M161,193 H191 L192.5,200 H159.5 Z" fill="#b5804f" ${ol(3)}/><path d="M160.5,196.5 H191.5" stroke="#e8bd4f" stroke-width="2.2"/>` +
        `<path d="M157,200 H195 L196,208 C184,210.5 168,210.5 156,208 Z" fill="#8a5f40" ${ol(3)}/></g>`);
      // Camel: a little brown-paper parcel tied with string
      P["gift-parcel"] = atPaw(`<g transform="translate(-8 8)"><g transform="translate(168 200) scale(1.2) translate(-168 -200)"><g transform="translate(176 188) rotate(-8)"><rect x="-17" y="-13" width="34" height="27" rx="2.5" fill="#d9a66b" ${ol(3.2)}/>` +
        `<path d="M0,-13 V14 M-17,0 H17" stroke="#fff4dc" stroke-width="2.4"/>` +
        `<path d="M0,-13 C-6,-21 -12,-17 -8,-13 Z M0,-13 C6,-21 12,-17 8,-13 Z" fill="#fff4dc" ${ol(2)}/><rect x="6" y="3" width="8" height="7" rx="1" fill="#e5534b" ${ol(1.6)}/></g></g></g>`);
    }
    if (P) {
      // (second gifts, 2026-12-30) Capy: a lily-pad umbrella, a pad for its canopy (veins and its notch) with a lotus on top
      { const cx = 182, cy = 140, rib = [-58, -30, 0, 30, 58].map((a) => { const r = a * Math.PI / 180; return `<path d="M${cx},${cy - 26} L${(cx + Math.sin(r) * 30).toFixed(1)},${(cy + 2 - Math.abs(Math.sin(r)) * 3).toFixed(1)}" stroke="#6aa35c" stroke-width="1.8" stroke-linecap="round"/>`; }).join("");
        P["gift-lilybrella"] = atPaw(`<path d="M169,214 C169,220 162,221 161,215" fill="none" stroke="${O}" stroke-width="5.4" stroke-linecap="round"/><path d="M169,214 C169,220 162,221 161,215" fill="none" stroke="#c99a62" stroke-width="2.6" stroke-linecap="round"/>` +
          `<path d="M169,214 L${cx},${cy - 24}" stroke="${O}" stroke-width="5.4" stroke-linecap="round"/><path d="M169,214 L${cx},${cy - 24}" stroke="#c99a62" stroke-width="2.6" stroke-linecap="round"/>` +
          `<path d="M${cx - 34},${cy + 2} C${cx - 33},${cy - 22} ${cx - 16},${cy - 30} ${cx},${cy - 30} C${cx + 16},${cy - 30} ${cx + 33},${cy - 22} ${cx + 34},${cy + 2} C${cx + 28},${cy - 3} ${cx + 22},${cy - 3} ${cx + 17},${cy + 2} C${cx + 11},${cy - 3} ${cx + 6},${cy - 3} ${cx},${cy + 2} L${cx - 3},${cy - 6} L${cx - 6},${cy + 1} C${cx - 11},${cy - 3} ${cx - 15},${cy - 3} ${cx - 17},${cy + 2} C${cx - 22},${cy - 3} ${cx - 28},${cy - 3} ${cx - 34},${cy + 2} Z" fill="#8cc47a" ${ol(3.2)}/>` + rib +
          `<path d="M${cx - 22},${cy - 18} C${cx - 18},${cy - 23} ${cx - 12},${cy - 26} ${cx - 6},${cy - 27}" fill="none" stroke="#b5dca2" stroke-width="2.4" stroke-linecap="round"/>` +
          `<g transform="translate(${cx} ${cy - 32})"><path d="M0,3 C-8,3 -9.6,-1.6 -9.6,-3.2 C-6.4,-3.2 -4,-1.6 -3.2,0 C-4,-4.8 -2.4,-8 0,-9.6 C2.4,-8 4,-4.8 3.2,0 C4,-1.6 6.4,-3.2 9.6,-3.2 C9.6,-1.6 8,3 0,3 Z" fill="#f6b8c4" ${ol(1.8)}/></g>`); }
      // Blueberry: a coiled lasso, the rope's end hanging from the coil with its honda loop
      { const coil = (dx, dy) => `<ellipse cx="${180 + dx}" cy="${194 + dy}" rx="17" ry="13" fill="none" stroke="${O}" stroke-width="6.6"/><ellipse cx="${180 + dx}" cy="${194 + dy}" rx="17" ry="13" fill="none" stroke="#d9b06a" stroke-width="3.4"/>`;
        P["gift-lasso"] = atPaw(`<path d="M193,203 C200,212 196,222 188,226" fill="none" stroke="${O}" stroke-width="6.6" stroke-linecap="round"/><path d="M193,203 C200,212 196,222 188,226" fill="none" stroke="#d9b06a" stroke-width="3.4" stroke-linecap="round"/>` +
          `<ellipse cx="185.6" cy="228" rx="4" ry="3" fill="none" stroke="${O}" stroke-width="5"/><ellipse cx="185.6" cy="228" rx="4" ry="3" fill="none" stroke="#d9b06a" stroke-width="2"/>` +
          coil(4, 4) + coil(2, 2) + coil(0, 0) + `<path d="M168,186 C172,183 176,182 180,181.6 M171,205 C176,207 181,207.4 186,207" fill="none" stroke="#b58a48" stroke-width="1.2" stroke-linecap="round"/>`); }
      // Pip: a brass spyglass, pulled out, pointing up and away
      P["gift-spyglass"] = atPaw(`<g transform="translate(168 200) scale(1.3) translate(-168 -200)"><g transform="translate(168 200) rotate(-40)"><rect x="-10" y="-3.6" width="16" height="7.2" rx="1.6" fill="#e0b04a" ${ol(2.6)}/>` +
        `<rect x="5" y="-4.8" width="16" height="9.6" rx="1.6" fill="#8a5f40" ${ol(2.6)}/><path d="M9,-4.6 V4.6 M17,-4.6 V4.6" stroke="#6b4636" stroke-width="1.4"/>` +
        `<rect x="20" y="-6.2" width="18" height="12.4" rx="2" fill="#e0b04a" ${ol(2.6)}/><path d="M23,-3.6 H35" stroke="#f6dc8c" stroke-width="2" stroke-linecap="round"/>` +
        `<rect x="37" y="-7.6" width="5" height="15.2" rx="1.6" fill="#c99a3a" ${ol(2.4)}/><rect x="-13" y="-2.4" width="4" height="4.8" rx="1" fill="#c99a3a" ${ol(2)}/></g></g>`);
      // Pudding: a mug of cocoa, two marshmallows on top and a curl of steam, a snowflake on the mug
      { let fl = ""; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; fl += `M${(181 + Math.cos(a) * 4.6).toFixed(1)},${(193 + Math.sin(a) * 4.6).toFixed(1)} L${(181 - Math.cos(a) * 4.6).toFixed(1)},${(193 - Math.sin(a) * 4.6).toFixed(1)} `; }
        P["gift-cocoa"] = atPaw(`<g transform="translate(168 200) scale(1.15) translate(-168 -200)"><path d="M198,184 C207,184 207,198 197,198" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M198,184 C207,184 207,198 197,198" fill="none" stroke="#7fa7d6" stroke-width="3.4" stroke-linecap="round"/>` +
          `<path d="M165,178 H197 L195,206 C195,209 192,211 189,211 H173 C170,211 167,209 167,206 Z" fill="#7fa7d6" ${ol(3.2)}/>` +
          `<path d="M166,178 C166,173.6 196,173.6 196,178 C196,182.4 166,182.4 166,178 Z" fill="#8a5c40" ${ol(2.6)}/>` +
          `<rect x="172" y="173" width="7" height="6" rx="1.6" fill="#f6ead0" ${ol(1.6)}/><rect x="182" y="174" width="7" height="6" rx="1.6" transform="rotate(14 185.5 177)" fill="#f6ead0" ${ol(1.6)}/>` +
          `<path d="M181,168 C177,163 185,160 181,154" fill="none" stroke="#e9e1d6" stroke-width="2.6" stroke-linecap="round"/>` +
          `<path d="${fl}" stroke="#fbf1dc" stroke-width="1.8" stroke-linecap="round"/></g>`); }
      // Snowball: a balloon pilot's brass compass, its lid open, the needle pointing north
      P["gift-compass"] = atPaw(`<g transform="translate(168 200) scale(1.2) translate(-168 -200)"><path d="M168,194 C171,190 175,189 178,190" fill="none" stroke="${O}" stroke-width="4.6" stroke-linecap="round"/><path d="M168,194 C171,190 175,189 178,190" fill="none" stroke="#e0b04a" stroke-width="2" stroke-linecap="round"/>` +
        `<rect x="180" y="173.6" width="6" height="4.4" rx="1.2" fill="#c99a3a" ${ol(1.8)}/><ellipse cx="183" cy="168.4" rx="13" ry="6.4" fill="#e0b04a" ${ol(2.8)}/><ellipse cx="183" cy="168.4" rx="9" ry="3.8" fill="#c99a3a"/>` +
        `<circle cx="183" cy="190" r="13" fill="#e0b04a" ${ol(3)}/><circle cx="183" cy="190" r="9.4" fill="#fbf1dc" ${ol(2)}/>` +
        `<path d="M183,182.6 L185.4,190 L180.6,190 Z" fill="#e5534b" stroke="${O}" stroke-width="1" stroke-linejoin="round"/><path d="M183,197.4 L185.4,190 L180.6,190 Z" fill="#8fc7e8" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>` +
        `<circle cx="183" cy="190" r="1.3" fill="${O}"/></g>`);
      // Daisy: a little watering can, held by its side handle, the spout and its rose pointing away, a daisy on it
      P["gift-wateringcan"] = atPaw(`<g transform="translate(168 200) scale(1.15) translate(-168 -200)"><path d="M196,196 L214,176" stroke="${O}" stroke-width="7.4" stroke-linecap="round"/><path d="M196,196 L214,176" stroke="#8fd3bd" stroke-width="3.6" stroke-linecap="round"/>` +
        `<path d="M210.6,172.2 L219.6,179.4 L216.4,183 L208,175.8 Z" fill="#5fae95" ${ol(2.2)}/>` +
        `<path d="M171,190 C164,190 162,206 171,207" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M171,190 C164,190 162,206 171,207" fill="none" stroke="#5fae95" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M171,184 H199 L201,210 C201,213 199,215 196,215 H174 C171,215 169,213 169,210 Z" fill="#8fd3bd" ${ol(3.2)}/><path d="M171,188.6 H199" stroke="#5fae95" stroke-width="2.2"/>` +
        `<g transform="translate(185 200)">${[...Array(8)].map((_, i) => `<ellipse cx="0" cy="-3.6" rx="1.6" ry="2.8" transform="rotate(${i * 45})" fill="#fbf1dc" stroke="${O}" stroke-width=".9"/>`).join("")}<circle r="2" fill="#f7c948" stroke="${O}" stroke-width=".9"/></g></g>`);
      // Skunky: a balloon whisk, wooden handle in the paw, silver wires leaning out
      { const w = (k) => `<path d="M0,-16 C${-k},-28 ${-k * 0.9},-44 0,-47 C${k * 0.9},-44 ${k},-28 0,-16" fill="none" stroke="${O}" stroke-width="4"/><path d="M0,-16 C${-k},-28 ${-k * 0.9},-44 0,-47 C${k * 0.9},-44 ${k},-28 0,-16" fill="none" stroke="#d4dae2" stroke-width="1.8"/>`;
        P["gift-whisk"] = atPaw(`<g transform="translate(168 200) scale(1.25) translate(-168 -200)"><g transform="translate(168 202) rotate(26)">${w(13)}${w(7)}${w(1.5)}<rect x="-4.4" y="-18" width="8.8" height="6" rx="2" fill="#c3cbd6" ${ol(2.2)}/>` +
          `<rect x="-4" y="-13" width="8" height="22" rx="4" fill="#d9a46c" ${ol(2.6)}/><path d="M-1.4,-9 V5" stroke="#e9c08f" stroke-width="1.6" stroke-linecap="round"/></g></g>`); }
      // Pickle: a field magnifying glass, a brass ring on a wooden handle
      P["gift-magnifier"] = atPaw(`<g transform="translate(168 200) scale(1.2) translate(-168 -200)"><g transform="translate(168 202) rotate(34)"><rect x="-3.8" y="-14" width="7.6" height="24" rx="3.8" fill="#8a5f40" ${ol(2.6)}/>` +
        `<rect x="-4.6" y="-19" width="9.2" height="6" rx="1.4" fill="#c99a3a" ${ol(2.2)}/>` +
        `<circle cx="0" cy="-34" r="15" fill="#d6ecf5" ${ol(3)}/><circle cx="0" cy="-34" r="15" fill="none" stroke="${O}" stroke-width="7.4"/><circle cx="0" cy="-34" r="15" fill="none" stroke="#e0b04a" stroke-width="3.8"/>` +
        `<path d="M-8,-38 A9,9 0 0 1 -3,-43" fill="none" stroke="#fbf6ec" stroke-width="2.6" stroke-linecap="round"/></g></g>`);
      // Typhoon: a star jar: a little glass jar with a cork, a few stars and a soft glow inside
      { const st = (x, y, r) => { let d = ""; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * 0.48 : r; d += (i ? "L" : "M") + (x + Math.cos(a) * rr).toFixed(1) + " " + (y + Math.sin(a) * rr).toFixed(1); }
          return `<path d="${d}Z" fill="#f6d77a" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>`; };
        P["gift-starjar"] = atPaw(`<g transform="translate(168 200) scale(1.2) translate(-168 -200)"><rect x="162" y="178" width="28" height="31" rx="8" fill="#d6ecf5" ${ol(3)}/>` +
          `<path d="M163.5,192 H188.5 V200 C188.5,205 185,207.5 181,207.5 H171 C167,207.5 163.5,205 163.5,200 Z" fill="#a9cfe6"/>` +
          `<rect x="165" y="171" width="22" height="9" rx="2.4" fill="#d9a66b" ${ol(2.6)}/><path d="M169,175.4 H183" stroke="#b98552" stroke-width="1.4" stroke-linecap="round"/>` +
          st(171, 196, 4.4) + st(182, 191, 3.6) + st(178, 202, 3.2) + `<circle cx="172" cy="186" r="1.1" fill="#fbecc0"/><circle cx="184" cy="200" r="1" fill="#fbecc0"/><circle cx="176" cy="184" r=".9" fill="#fbecc0"/>` +
          `<rect x="162" y="178" width="28" height="31" rx="8" fill="none" ${ol(3)}/></g>`); }
    }
  }
  // the gift options: after the friend's own things, before the shared ones (drawTiles hides those not yet arrived)
  const GIFTS = (window.LETTER_GIFTS || []).filter((g) => g && GIFT_SLOT[g.slot]);
  for (const f of FRIENDS) for (const g of GIFTS) {
    const marker = GIFT_SLOT[g.slot], p = f.pieces.find((x) => x.marker === marker);
    if (!p || marker === "FEET") continue;   // Feet gifts are boot colourways, already in the Feet tab (js/shoes.js, gift)   // Rosie: no neck, wrists or paws
    const o = { id: g.id, label: g.label, gift: g.id, from: g.from };
    if (marker === "HAT") {
      const fit = GIFT_FIT[g.id];
      if (!window.HEADS || !HEADS[g.id] || (fit === "cap" && f.id === "rosie")) continue;
      if (fit === "cap" && f.headAt["cap-navy"]) f.headAt[g.id] = f.headAt["cap-navy"];
      if (g.id === "gift-buckethat" && f.id === "gator") f.headAt[g.id] = "translate(100,66) scale(.7) translate(-100,-90)";   // bigger than his caps
      if (fit === "top") { const T = { camel: "translate(100,46) scale(.8) translate(-100,-56)", rosie: "translate(0,-6)" }[f.id]; if (T) f.headAt[g.id] = T; }
      // Typhoon (Jaime, 2027-01-02): the cowboy hat sits higher, between and behind the horns; the towel a touch lower;
      // the ringmaster's top hat is drawn jaunty (rotate -9), so turn it back level here
      if (f.id === "typhoon") { const T = { "gift-cowboy": "translate(0,-17)", "gift-towel": "translate(0,6)", "gift-tophat": "translate(0,6) rotate(9 100 56)" }[g.id]; if (T) f.headAt[g.id] = T; }
      o.head = g.id;
    } else if (marker === "FACE") o.face = g.id;
    else if (marker === "NECK") { if (!window.NECKS || !NECKS[g.id]) continue; o.neck = g.id; o.nc = {}; o.c = (p.options[0] || {}).c || {}; }
    else if (marker === "WRIST") { if (!WRIST[g.id]) continue; o.wrist = g.id; }
    else { if (!window.HELD || !HELD[g.id]) continue; o.held = g.id; o.f = "none";
      if (g.id === "gift-balloon") o.crop = `${f.paw[0] - 62} ${f.paw[1] - 126} 120 120`;
      if (g.id === "gift-lilybrella") o.crop = `${f.paw[0] - 52} ${f.paw[1] - 110} 120 120`; }
    p.options.push(o);
  }
  const giftOpen = (o) => !o.gift || !window.COZY_GIFTS || COZY_GIFTS.has(o.gift);
  const SLOT = { HAT: 1, FACE: 2, NECK: 3, OUTFIT: 4, WRIST: 4.5, FEET: 4.7, ITEM: 5 };
  for (const f of FRIENDS) f.pieces = f.pieces.map((p, i) => [p, i]).sort((a, b) => ((SLOT[a[0].marker] || 0) - (SLOT[b[0].marker] || 0)) || a[1] - b[1]).map(([p]) => p);
  // (Jaime, 2026-12-23) one order in every tab, the same for every friend:
  //   1. the bare option ("No hat", "Nothing in hand"...)
  //   2. the friend's own things: the look they have in their own game first (kept as p.home), then the
  //      rest of their own, kind by kind, each kind's colours in COLOURS order
  //   3. the shared things, in the order of that tab's list below: grouped by kind, colours in COLOURS order.
  // A new shared item goes into its tab's list here; one left out still shows, at the end, with a warning in the console.
  const ORDER = {
    HAT: ["chef-ribbon", "chef-pink", "chef-blue", "chef-band", "party", "party-mint",
      "cap-red", "cap-butter", "cap-mint", "cap-sky", "cap-navy",
      "cap-red-cream", "cap-cream-red", "cap-butter-tomato", "cap-mint-cream", "cap-sage-brown", "cap-sky-navy",
      "flower-red", "flower-coral", "flower", "flower-butter", "flower-mint", "flower-sky", "flower-white", "sprout", "leaf", "leaf2", "leafhat", "lily",
      "bird-yellow", "bird-blue", "bird-robin",
      "strawberry", "peach", "orange", "banana", "pineapple", "lime"],
    FACE: ["round", "square", "heart"],
    NECK: [// neckerchiefs
      "knot-red", "knot-sky", "ging-red", "ging-butter", "ging-mint", "ging-sky", "flower-red", "flower-butter", "flower-sky", "dots-red",
      // bows
      "ribbon-coral", "ribbon-butter", "ribbon-sky", "bow-coral", "bow-sky",
      // ties
      "tie-red", "tie-navy", "tie-stripe",
      // necklaces
      "neck-heart", "neck-star", "neck-cherry", "beads", "beads-heart", "shapes", "pearls"],
    OUTFIT: [// overalls
      "ov-tomato", "ov-mustard", "ov-mint", "ov-sage", "ov-denim", "ov-navy", "ov-cream", "ov-brown", "ov-gingham", "ov-ticking",
      // overalls over a striped tee (by the tee's colour)
      "tee-red", "tee-red-navy", "tee-red-mustard", "tee-yellow", "tee-yellow-sage", "tee-green", "tee-green-mustard",
      "tee-blue", "tee-blue-tomato", "tee-blue-mustard",
      // vest and shorts
      "vest", "vest-red", "vest-tomato", "vest-mustard", "vest-green", "vest-sage", "vest-navy", "vest-grey", "vest-charcoal",
      "vest-redstripe", "vest-bluestripe",
      // the boys' outfits with long trousers (2026-12-29): overshirts, varsity jackets, utility vests, braces
      "os-brick", "os-ochre", "os-stone", "os-sage", "os-forest", "os-teal",
      "vs-burgundy", "vs-brick", "vs-sage", "vs-teal", "vs-sky", "vs-navy",
      "uv-olive", "uv-charcoal", "uv-teal", "uv-navy", "uv-forest", "uv-taupe",
      "br-red", "br-ochre", "br-brick", "br-sage", "br-teal", "br-navy", "br-white-denim", "br-white-ochre",
      // sundresses: plain, then dots, gingham, stripes, flowers
      "sd-tomato", "sd-coral", "sd-butter", "sd-mint", "sd-sage", "sd-sky", "sd-denim",
      "sd-cherry", "sd-skydots", "sd-navydots", "sd-lemonging", "sd-mintging", "sd-gingham", "sd-stripes", "sd-butterstripes",
      "sd-redflowers", "sd-cherryflowers", "sd-flowers",
      // cardigans over a sundress, pinafores over a tee, smock dresses (2026-12-29)
      "cardi-coral", "cardi-rose", "cardi-butter", "cardi-mustard", "cardi-sage", "cardi-navy",
      "pin-rose", "pin-berry", "pin-mustard", "pin-sage", "pin-denim", "pin-navy",
      "smock-coral", "smock-rose", "smock-butter", "smock-mint", "smock-sky", "smock-lilac",
      // the patissier apron (2026-12-31)
      "apron",
      // round-collar dresses
      "cd-cherry", "cd-coral", "cd-rose", "cd-butter", "cd-mint", "cd-sage", "cd-sky", "cd-navy"],
    WRIST: ["charmbeads", "shapes", "goldstar", "pearls", "watch-leather", "watch-gold", "watch-silver", "watch-sporty-red", "watch-sporty-green"],
    FEET: SHOES ? SHOES.styles.flatMap((st) => SHOES.colours[st.id].map((c) => `${st.id}-${c.id}`)) : [],
    ITEM: ["held-blimp", "held-letter", "held-wand", "held-yarn", "held-lantern", "held-teacup-cream", "held-teacup-mint", "held-teacup-sky", ...ALL_COOKIES.map((o) => o.id)],
  };
  const COLOURS = ["red", "tomato", "ruby", "cherry", "coral", "rose", "rosebud", "pink", "peach", "butter", "yellow", "lemon", "mustard",
    "gold", "mint", "sage", "green", "meadow", "leaf", "forest", "teal", "sky", "blue", "denim", "navy", "white", "cream", "silver", "brown",
    "grey", "charcoal"];
  const colourOf = (o) => { const w = o.label.toLowerCase().split(/[^a-z]+/); const i = w.map((x) => COLOURS.indexOf(x)).find((i) => i >= 0); return i === undefined ? 99 : i; };
  const kindOf = (o) => o.label.toLowerCase().split(/[^a-z']+/).filter((x) => x && !COLOURS.includes(x) && x !== "and").join(" ");
  const isShared = (o) => !o.mine && (o.head || o.face || o.neck || o.outfit || o.wrist || o.shoe || (o.held && o.id !== "cracker"));
  const unlisted = [];
  for (const f of FRIENDS) for (const p of f.pieces) {
    p.home = p.home || p.options[0];
    const list = ORDER[p.marker] || [], none = p.options.filter((o) => o.id === "none");
    const shared = p.options.filter((o) => o !== p.home && o.id !== "none" && !o.gift && isShared(o));
    const own = p.options.filter((o) => o !== p.home && o.id !== "none" && !o.gift && !isShared(o));
    const gifts = p.options.filter((o) => o.gift);   // letter gifts: after the friend's own things, in js/gifts.js order
    for (const o of shared) if (!list.includes(o.id) && !unlisted.includes(o.id)) unlisted.push(o.id);
    const kinds = [p.home, ...own].map(kindOf).filter((k, i, a) => a.indexOf(k) === i);
    const at = (o) => list.includes(o.id) ? list.indexOf(o.id) : list.length;
    p.options = [...none, ...(p.home.id === "none" ? [] : [p.home]),
      ...own.map((o, i) => [o, i]).sort((a, b) => kinds.indexOf(kindOf(a[0])) - kinds.indexOf(kindOf(b[0])) || colourOf(a[0]) - colourOf(b[0]) || a[1] - b[1]).map(([o]) => o),
      ...gifts,
      ...shared.map((o, i) => [o, i]).sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1]).map(([o]) => o)];
  }
  if (unlisted.length && typeof console !== "undefined") console.warn("closet: add these to ORDER in closet.js:", unlisted.join(", "));
  const home = (p) => p.home || p.options[0];
  function sharedOutfit(o) {
    let g = (window.OUTFITS || {})[o.outfit] || "";
    for (const [t, col] of Object.entries(o.nc || {})) g = g.split(`@${t}@`).join(col);
    g = g.split("@v3@").join("#fff4dc");   // the vest's shirt, cream unless the option says otherwise
    return g;
  }
  function sharedNeck(f, o) {
    let g = (window.NECKS || {})[o.neck] || "";
    for (const [t, col] of Object.entries(o.nc || {})) g = g.split(`@${t}@`).join(col);
    return f.neckT ? `<g transform="${f.neckT}">${g}</g>` : g;
  }
  // a shared head piece, placed for this friend
  function sharedHead(f, key) {
    let g = (window.HEADS || {})[key] || "";
    if (/^flower/.test(key) || GIFT_FIT[key] === "ear") { const [x, y, r] = f.ear || [146, 66, 20]; g = `<g transform="translate(${x} ${y}) rotate(${r}) scale(1.2)">${g}</g>`; }
    // the leaf hat lets the ears through: their shapes are cut out of it, and their outline drawn again over it
    // (outside the head, where an ear's outline shows)
    // Baba's leaf hat is a small one that sits between his ears, so nothing is cut out of it; its lines stay as thick as his
    const small = key === "leafhat" && f.id === "baba";
    if (small) g = g.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${+(w * 1.4).toFixed(2)}"`);
    if (f.headAt && f.headAt[key]) g = `<g transform="${f.headAt[key]}">${g}</g>`;
    const C = (window.CAST || {})[f.id] || {};
    if (key === "leafhat" && C.ears && !small) {
      // (Jaime, batch 12) only the part of each ear above a line inside the leaf comes through, with a little edge where
      // it does, so the ear's base stays under the leaf instead of sitting on top of it
      const R = "M-80,-80 H280 V340 H-80 Z ", LINE = "M10,114 C20,88 58,60 100,54 C142,60 180,88 190,114";
      const CUT = "M-80,-80 H280 V114 H190 C180,88 142,60 100,54 C58,60 20,88 10,114 H-80 Z";
      g = `<defs><clipPath id="lhc"><path d="${CUT}"/></clipPath><clipPath id="lhn"><path d="${C.ears}"/></clipPath><clipPath id="lho"><path d="${R}${C.headD}" clip-rule="evenodd"/></clipPath>` +
        `<mask id="lhm" maskUnits="userSpaceOnUse" x="-80" y="-80" width="360" height="420"><rect x="-80" y="-80" width="360" height="420" fill="#fff"/><path d="${CUT}" fill="#000" clip-path="url(#lhn)"/></mask></defs>` +
        `<g mask="url(#lhm)">${g}</g><clipPath id="lhx"><path d="${R}${C.ears}" clip-rule="evenodd"/></clipPath>` +
        `<g clip-path="url(#lhc)"><g clip-path="url(#lho)"><g clip-path="url(#lhx)"><path d="${C.ears}" fill="none" stroke="#7a4e32" stroke-width="10" stroke-linejoin="round"/></g></g></g>` +
        `<g clip-path="url(#lhn)"><path d="${LINE}" fill="none" stroke="#7a4e32" stroke-width="4" stroke-linecap="round"/></g>`;
    }
    return f.hatT ? `<g transform="${f.hatT}">${g}</g>` : g;
  }
  const BY = Object.fromEntries(FRIENDS.map((f) => [f.id, f]));

  // ---------------- the usual look: everyday clothes, not the home-game costume (Jaime, 2026-12-22) ----------------
  // A friend's costume (the conductor's cap, the jester hat, a chef's hat) belongs to their own game. Everywhere else,
  // and in the closet when nothing is saved, they wear an everyday look; "Back to usual" returns to it. The costume
  // pieces stay in the closet.
  // Jaime (2026-12-22): visiting means just themselves, fully bare. Kept: Capy's yuzu, Jingles' nose (part of his
  // drawing), Rosie (a teapot). Pip's ball comes off cleanly, so it goes too.
  const VISIT = {
    tumble: { overalls: "none", sock: "none" },
    capy: { lei: "none" },
    baba: { head: "none", neck: "none", hand: "none" },
    skunky: { head: "none", hand: "none" },
    leelee: { bow: "none", dimsum: "none" },
    jingles: { head: "none", ruff: "none", hand: "none" },
    daisy: { neck: "none", hand: "none" },
    camel: { head: "none", bag: "none" },
    snowball: { scarf: "none" },
    hazel: { head: "none", hand: "none" },
    lion: { style: "none", hand: "none" },
    pepper: { head: "none", neck: "none" },
    pip: { head: "none" },
    luigi: { bowtie: "none" },
    snowpig: { ribbon: "none", hand: "none" },
    cheese: { hand: "none" },
  };
  // colour choices for a friend's own hat: choosing one puts the hat back on
  const HAT_COLOURS = { baba: ["cap"], jingles: ["hat"], hazel: ["band", "flowers"], lion: ["crown", "gem"], camel: ["cap"], pip: ["ball"] };
  for (const f of FRIENDS) {
    f.usual = {};
    for (const p of f.pieces) { const id = VISIT[f.id] && VISIT[f.id][p.id]; f.usual[p.id] = (id && p.options.find((o) => o.id === id)) || home(p); }
    f.hatColours = HAT_COLOURS[f.id] || [];
    // (2026-12-23) a hat's colour tabs come right after the Head tab
    const cols = f.pieces.filter((p) => f.hatColours.includes(p.id)), rest = f.pieces.filter((p) => !cols.includes(p));
    const h = rest.findIndex((p) => p.marker === "HAT"); if (h >= 0) { rest.splice(h + 1, 0, ...cols); f.pieces = rest; }
  }
  const usualOf = (f, p) => f.usual[p.id] || home(p);
  const hatPiece = (f) => f.hatColours.length ? f.pieces.find((p) => p.marker === "HAT") : null;

  // ---------------- saving ----------------
  const ls = (() => { try { return window.localStorage; } catch (e) { return null; } })();
  const readJSON = (k) => { try { return JSON.parse(ls.getItem(k)) || null; } catch (e) { return null; } };
  // Saves from before the everyday looks (v1) left out pieces still at the home costume. Those pieces are written in
  // explicitly, so anyone who had saved an outfit sees exactly what they saw before (v2: left out = the everyday look).
  // (2026-12-23) Skunky's cookie was two pieces, a shape and an icing; now it's one cookie in her paw
  const oneCookie = (sel, v1) => {
    if (!sel || typeof sel !== "object" || !("shape" in sel || "finish" in sel || v1)) return false;
    const sh = sel.shape || (v1 ? "flower" : "none"), fi = sel.finish || "chocDip";
    delete sel.shape; delete sel.finish;
    if (!("hand" in sel)) { if (sh !== "none") sel.hand = `cookie-${sh}-${fi}`; else if (v1) sel.hand = "none"; }
    return true;
  };
  const upgrade = (w) => {
    if (!w || typeof w !== "object" || Array.isArray(w)) return { v: 2 };
    if (w.v === 2) { if (w.skunky && oneCookie(w.skunky, false)) { upgrade.changed = true; if (!Object.keys(w.skunky).length) delete w.skunky; } return w; }
    if (w.skunky) oneCookie(w.skunky, true);
    const out = { v: 2 };
    for (const [id, sel] of Object.entries(w)) {
      if (id === "v" || !sel || typeof sel !== "object") continue;
      const f = BY[id], copy = Object.assign({}, sel);
      if (f && Object.keys(copy).length) for (const p of f.pieces) if (!(p.id in copy) && usualOf(f, p) !== home(p)) copy[p.id] = home(p).id;
      out[id] = copy;
    }
    return out;
  };
  const noGold = (w) => { for (const [id, sel] of Object.entries(w)) if (sel && typeof sel === "object" && sel.face === "gold") { sel.face = "round"; upgrade.changed = true; } return w; };
  const loadWardrobe = () => { upgrade.changed = false; const raw = readJSON(KEY), w = noGold(upgrade(raw)); return { w, changed: !!raw && (raw.v !== 2 || upgrade.changed) }; };
  let { w: wardrobe, changed: wasOld } = loadWardrobe();
  const own = Object.assign({ friend: "tumble", sound: true, seenHow: false }, readJSON(OWN) || {});
  const saveWardrobe = () => { try { ls.setItem(KEY, JSON.stringify(wardrobe)); } catch (e) { /* private mode: just this visit */ } };
  // only the closet page writes the upgraded save back (js/visit.js reads it as it is)
  if (wasOld && !window.__CLOSET_HEADLESS) saveWardrobe();
  // favourite friends (Jaime, round 3): up to ten closet ids (five until 2026-12-28), in pinned order, shared with the
  // arcade and the shops. Places with five spots show five of them (COZY_VISIT.someFavourites, in js/visit.js).
  const FAV = "cozy.favourites", FAV_MAX = 10;
  const readFavs = () => { const a = readJSON(FAV); return Array.isArray(a) ? [...new Set(a.filter((id) => typeof id === "string" && BY[id]))].slice(0, FAV_MAX) : []; };
  let favs = readFavs();
  const saveFavs = () => { try { if (favs.length) ls.setItem(FAV, JSON.stringify(favs)); else ls.removeItem(FAV); } catch (e) { /* just this visit */ } };
  const saveOwn = () => { try { ls.setItem(OWN, JSON.stringify(own)); } catch (e) { /* ignore */ } };
  // the current choice for a piece (the usual look when nothing is saved, or the saved one no longer exists)
  // colourways that were replaced (Jaime, 2026-12-29): a saved pick of an old id wears its replacement
  const MOVED = { "gift-rollingpin": "gift-bouquet", "gift-steamer": "gift-bow", "os-berry": "os-ochre", "os-plum": "os-stone", "br-burgundy": "br-ochre", "uv-khaki": "uv-taupe", "uv-sage": "uv-forest", "uv-brick": "uv-charcoal" };
  function chosen(f, p) {
    const id = wardrobe[f.id] && wardrobe[f.id][p.id];
    return p.options.find((o) => o.id === id) || (MOVED[id] && p.options.find((o) => o.id === MOVED[id])) || usualOf(f, p);
  }
  function choose(f, p, o) {
    const w = Object.assign({}, wardrobe[f.id]);
    if (o === usualOf(f, p)) delete w[p.id]; else w[p.id] = o.id;
    if (Object.keys(w).length) wardrobe[f.id] = w; else delete wardrobe[f.id];
    saveWardrobe();
  }

  // ---------------- drawing ----------------
  // every drawing gets its own id prefix: each game's mascot code counts its ids from 1, so two friends on one
  // page would otherwise share clip ids, and a shared id is what loses a chin line
  let U = 0;
  // every id in a drawing made unique: a prefix per drawing, and a number for each repeat inside it (a piece the kit draws
  // twice, like the neck inside the chin mask, brings its clip ids twice). Its own defs come before its uses, so each
  // reference points to the copy defined most recently.
  const uniq = (svg) => {
    const p = (window.__CLOSET_IDP || "c") + (++U).toString(36) + "_", seen = {}, cur = {};
    return svg.replace(/ id="([^"]+)"|url\(#([^)]+)\)|href="#([^"]+)"/g, (m, id, u, h) => {
      if (id) { seen[id] = (seen[id] || 0) + 1; cur[id] = p + id + (seen[id] > 1 ? "_" + seen[id] : ""); return ` id="${cur[id]}"`; }
      const r = u || h, to = cur[r] || p + r;
      return u ? `url(#${to})` : `href="#${to}"`;
    });
  };
  // keep the house outline (5 units) at no more than 2.5 px on screen
  // (batch 13) lines keep their full weight at every size, as each game draws them; thinning them on the big stage
  // made the cast look less cute
  const fitStrokes = (svg) => svg;
  // the friend wearing a set of choices (sel: {pieceId: optionId}); vb crops the picture; px is its width on screen
  // the transforms in force where a friend's outfit is drawn, so the skirt layer (drawn last, on top of the legs) lines
  // up exactly with the top half (Tile Garden's Hazel and Skunky are drawn bigger, inside their own groups)
  const BODY_T = {};
  function bodyT(svg) {
    if (svg in BODY_T) return BODY_T[svg];
    const stack = [];
    for (const m of svg.slice(0, svg.indexOf("@OUTFIT@")).matchAll(/<(\/?)g\b([^>]*?)(\/?)>/g)) {
      if (m[3]) continue;
      if (m[1]) stack.pop(); else { const t = m[2].match(/transform="([^"]*)"/); stack.push(t ? t[1] : ""); }
    }
    return (BODY_T[svg] = stack.filter(Boolean).join(" "));
  }
  // (batch 14) a piece tucks under the friend's chin: the head's own shape (and its outline) is cut out of it. Most
  // friends draw their head again over the outfit and neck piece anyway; Skunky and Hazel (drawn bigger in Tile Garden) don't.
  const HEAD_RE = /<path d="(M100,\d+ C[^"]*)" transform="(translate\([^)]*\))"\/>/g;
  function underChin(svg, marker, g) {
    const heads = [...svg.slice(0, svg.indexOf(marker)).matchAll(HEAD_RE)], hd = heads.length && heads[heads.length - 1];
    if (!hd) return g;
    return `<defs><mask id="chin" maskUnits="userSpaceOnUse" x="-100" y="-100" width="400" height="450"><rect x="-100" y="-100" width="400" height="450" fill="#fff"/>` +
      `<path d="${hd[1]}" transform="${hd[2]}" fill="#000" stroke="#000" stroke-width="10"/></mask></defs><g mask="url(#chin)">${g}</g>`;
  }
  // the neck piece needs it only where no head is drawn after it
  const NECK_UNDER = {};
  const neckUnder = (svg) => svg in NECK_UNDER ? NECK_UNDER[svg] :
    (NECK_UNDER[svg] = svg.includes("@NECK@") && ![...svg.slice(svg.indexOf("@NECK@")).matchAll(HEAD_RE)].length);
  function drawFriend(f, sel, vb, px, cls) {
    const C = window.CAST[f.id];
    let s = C.svg;
    const frags = f.frag ? f.frag(sel) : {}, direct = {}; let held = "", skirt = "", wrist = "", shoe = null, worn = null;
    for (const p of f.pieces) {
      const o = p.options.find((x) => x.id === sel[p.id]) || home(p);
      if (o.f && p.marker) frags[p.marker] = o.f;
      if (o.head && p.marker) direct[p.marker] = sharedHead(f, o.head);
      if (o.neck && p.marker) direct[p.marker] = sharedNeck(f, o);
      // an outfit with an "-skirt" layer (the sundress, and any garment that reaches past the body: a flared skirt, puff
      // sleeves) draws that layer too, over the body and legs; docs/playbooks/clothes.md
      if (o.outfit && p.marker) { direct[p.marker] = sharedOutfit(o); if ((window.OUTFITS || {})[o.outfit + "-skirt"]) skirt = underChin(C.svg, "@OUTFIT@", sharedOutfit({ outfit: o.outfit + "-skirt", nc: o.nc })); }
      if (o.face && p.marker) direct[p.marker] = f.hatT ? `<g transform="${f.hatT}">${glasses(f, o.face)}</g>` : glasses(f, o.face);
      if (o.c) for (const [t, col] of Object.entries(o.c)) s = s.split(`@${t}@`).join(col);
      if (o.wrist) wrist = WRIST[o.wrist] || "";
      if (o.shoe) shoe = o.shoe;
      if (o.outfit && p.marker) worn = o.outfit;
      if (o.held && f.paw && window.HELD) held = `<g transform="translate(${f.paw[0]} ${f.paw[1]})${o.cookie && f.grown ? ` scale(${f.grown})` : ""}">${HELD[o.held]}</g>`;
      if (o.defs) s = s.replace(/^(\s*<svg[^>]*>)/, `$1<defs>${o.defs}</defs>`);
    }
    if (skirt) s = s.replace("@NECK@", "@SKIRT@@NECK@");
    // shoes (js/shoes.js): over leg wear and the usual look (after the skirt layer, which holds the trousers), under
    // dresses (before it); a dress with no skirt layer cuts them at its hem
    if (shoe && SHOES) { const lay = SHOES.layer(worn, !!skirt);
      s = SHOES.dress(lay.over && !s.includes("@SKIRT@") ? s.replace("@NECK@", "@SKIRT@@NECK@") : s, f.id, shoe[0], shoe[1], lay);
      // Typhoon's foot claws (drawn last, over everything) would poke out under a boot or sneaker: shoes cover them
      if (f.id === "typhoon") s = s.replace(/<g class="tf-claws">[\s\S]*?<\/g>/, ""); }
    for (const [m, key] of Object.entries(frags)) {
      let frag = (C.frags && C.frags[m] && C.frags[m][key]) || "";
      // colour tokens can sit inside a part too (Leelee's chopstick tips match her bow)
      for (const p of f.pieces) { const o = p.options.find((x) => x.id === sel[p.id]) || home(p); if (o.c) for (const [t, col] of Object.entries(o.c)) frag = frag.split(`@${t}@`).join(col); }
      if (m === "NECK" && neckUnder(C.svg)) frag = underChin(C.svg, "@NECK@", frag);
      s = s.split(`@${m}@`).join(frag);
    }
    // (batch 14) an outfit tucks under the friend's chin: the head's own shape (and its outline) is cut out of it. Most
    // friends draw their head again over the outfit anyway; Skunky and Hazel (drawn bigger in Tile Garden) don't.
    if (direct.OUTFIT) direct.OUTFIT = underChin(C.svg, "@OUTFIT@", direct.OUTFIT);
    if (direct.NECK && neckUnder(C.svg)) direct.NECK = underChin(C.svg, "@NECK@", direct.NECK);
    for (const [m, g] of Object.entries(direct)) s = s.split(`@${m}@`).join(g);
    // under an outfit the belly circle goes (Jaime, batch 12: it showed through below Lion's overalls, and read oddly on the cat and bunny)
    if (direct.OUTFIT) s = s.replace(/<ellipse cx="100" cy="(?:204|199|198)" rx="\d+" ry="\d+" fill="#[0-9a-f]{6}"\/>/g, "");
    // the skirt layer goes just before the neck piece (same drawing frame as the outfit), so a neckerchief's point hangs
    // over the dress instead of being covered by it (Jaime, batch 14); drawn last only if a friend has no neck slot
    if (skirt && s.includes("@SKIRT@")) s = s.replace("@SKIRT@", skirt);
    else if (skirt) { const T = bodyT(C.svg); s = s.replace(/<\/svg>\s*$/, (T ? `<g transform="${T}">${skirt}</g>` : skirt) + "</svg>"); }
    s = s.replace("@SKIRT@", "");
    if (wrist) { const T = C.svg.includes("@OUTFIT@") ? bodyT(C.svg) : ""; s = s.replace(/<\/svg>\s*$/, (T ? `<g transform="${T}">${wrist}</g>` : wrist) + "</svg>"); }
    if (held) s = s.replace(/<\/svg>\s*$/, held + "</svg>");
    // the outer <svg> tag only: our own viewBox, class and size (some games put a class or size there already)
    s = s.replace(/^\s*<svg[^>]*>/, (tag) => tag.replace(/\s(class|width|height|aria-hidden|viewBox)="[^"]*"/g, "")
      .replace("<svg", `<svg class="${cls || ""}" aria-hidden="true" viewBox="${vb || "0 -40 200 290"}"`));
    return uniq(fitStrokes(s, px));
  }
  const selOf = (f) => Object.fromEntries(f.pieces.map((p) => [p.id, chosen(f, p).id]));
  // (Jaime, 2026-12-23) the highlighted tile is always what the friend has on. A colour tab for their own hat (Pip's
  // ball, Baba's cap...) has no tile lit while that hat is off: its tiles show the hat on, and any of them puts it on.
  const hatOff = (f, p) => { const hp = f.hatColours.includes(p.id) && hatPiece(f); return !!hp && chosen(f, hp) !== home(hp); };
  const curOf = (f, p) => hatOff(f, p) ? null : chosen(f, p);
  // what a tile shows: the friend as they are, with that option on (and their hat, for a hat colour; and a partner piece)
  // (the lit tile is just the friend as they are: its partner piece may since have been changed on its own)
  const tileSel = (f, p, o, base) => { if (o === curOf(f, p)) return Object.assign({}, base || selOf(f));
    const hp = f.hatColours.includes(p.id) && hatPiece(f);
    return Object.assign({}, base || selOf(f), hp ? { [hp.id]: home(hp).id } : {}, o.pair || {}, { [p.id]: o.id }); };
  // put an option on: false if it's what they already have on
  function wearOn(f, p, o) {
    if (curOf(f, p) === o) return false;
    choose(f, p, o);
    // a colour for their own hat (Baba's cap, Hazel's hatband) puts the hat back on if it was off
    const hp = f.hatColours.includes(p.id) && hatPiece(f);
    if (hp && chosen(f, hp) !== home(hp)) choose(f, hp, home(hp));
    // a piece that comes with a partner (Jingles' hat and ruff) puts the partner on too
    if (o.pair) for (const [pid, oid] of Object.entries(o.pair)) { const q = f.pieces.find((x) => x.id === pid); const po = q && q.options.find((x) => x.id === oid); if (po) choose(f, q, po); }
    return true;
  }

  // ---------------- sound: Sound Lab's set for the closet (js/sound.js); nothing plays while sound is off ----------------
  function play(kind, n) { if (!window.CLOSET_SOUND) return; CLOSET_SOUND.on = own.sound; CLOSET_SOUND.play(kind, n); }
  // Haptics (the iPhone app only; on the website window.cozyHaptic is missing and nothing happens). They follow
  // their own switch, never the sound switch. select = choosing (a friend, a tab, a wallpaper, lifting a photo),
  // light = putting a thing on, back to the usual look, pinning up or taking down; medium = a whole new look.
  const buzz = (kind) => { if (window.cozyHaptic) window.cozyHaptic(kind); };
  // Jaime (batch 12): no delayed "tucked away" chime after a change, just the one sound per tap
  const saved = () => {};
  if (!window.__CLOSET_HEADLESS && window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => play("tap"));

  // ---------------- the page ----------------
  const $ = (id) => document.getElementById(id);
  let friend = BY[own.friend] || FRIENDS[0];
  let piece = friend.pieces[0];

  // a favourite (pinned on the Photo wall) wears a tiny heart on their circle's shoulder (Jaime: option B, tucked in a
  // little so it overlaps the circle)
  const FAV_BADGE = `<span class="fav-b" title="On the Photo wall"><svg viewBox="0 0 18 17" aria-hidden="true"><path d="M9 15.2 C3.6 11.6 1.6 8.6 1.6 5.9 C1.6 3.4 3.4 1.7 5.5 1.7 C7.1 1.7 8.3 2.6 9 3.9 C9.7 2.6 10.9 1.7 12.5 1.7 C14.6 1.7 16.4 3.4 16.4 5.9 C16.4 8.6 14.4 11.6 9 15.2 Z" fill="#ff8fab" stroke="#7a4e32" stroke-width="1.8" stroke-linejoin="round"/></svg></span>`;
  // a letter gift's tile wears a little brown-paper gift tag on its string, so she knows it came in a letter
  const GIFT_TAG = (o) => `<span class="gtag" title="A gift from ${(BY[o.from] || {}).name || "a friend"}, in a letter"><svg viewBox="0 0 22 16" aria-hidden="true">` +
    `<path d="M1.5,3 C4,1 6,2.5 7,5" fill="none" stroke="#7a4e32" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="M7,4.5 L11.5,1.5 H19.5 C20.3,1.5 21,2.2 21,3 V13 C21,13.8 20.3,14.5 19.5,14.5 H11.5 L7,11.5 Z" fill="#f4d9a8" stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<circle cx="10.6" cy="8" r="1.4" fill="#fdf3e7" stroke="#7a4e32" stroke-width="1.2"/><path d="M15.8,10.8 C13.4,9.2 12.8,7.8 13.6,6.8 C14.3,6 15.3,6.3 15.8,7.1 C16.3,6.3 17.3,6 18,6.8 C18.8,7.8 18.2,9.2 15.8,10.8 Z" fill="#e5534b"/></svg></span>`;
  function drawPicker() {
    $("friends").innerHTML = FRIENDS.map((f) =>
      `<button class="fr${f === friend ? " on" : ""}" data-f="${f.id}" aria-pressed="${f === friend}" aria-label="${f.name}${favs.includes(f.id) ? ", a favourite" : ""}">` +
      `<span class="ring">${drawFriend(f, selOf(f), f.head, 64)}</span>${favs.includes(f.id) ? FAV_BADGE : ""}<span class="nm">${f.name}</span></button>`).join("");
    $("friends").querySelectorAll(".fr").forEach((b) => b.onclick = () => pickFriend(BY[b.dataset.f]));
  }
  function drawStage(hop) {
    const w = Math.min(230, $("stage").clientWidth * 0.62 || 200);
    $("who").innerHTML = drawFriend(friend, selOf(friend), `${friend.dx} -30 200 280`, w, "fig");
    $("who").style.width = w + "px";
    if (hop && !reduced()) { const fig = $("who"); fig.classList.remove("hop"); void fig.offsetWidth; fig.classList.add("hop"); }
  }
  function drawTabs() {
    // (Jaime, 2026-12-23) a hat's colour tabs (Lion's crown colour and jewel, Pip's ball...) only show while that hat is on
    const shown = friend.pieces.filter((p) => !hatOff(friend, p));
    if (!shown.includes(piece)) piece = hatPiece(friend) || shown[0];
    $("tabs").innerHTML = shown.map((p) => `<button class="tab${p === piece ? " on" : ""}" data-p="${p.id}" role="tab" aria-selected="${p === piece}">${p.label}</button>`).join("");
    $("tabs").querySelectorAll(".tab").forEach((b) => b.onclick = () => { const np = friend.pieces.find((p) => p.id === b.dataset.p); if (np !== piece) buzz("select"); piece = np; drawTabs(); drawTiles(); });
  }
  function drawTiles() {
    const cur = curOf(friend, piece), base = selOf(friend), colours = friend.hatColours.includes(piece.id);
    $("tiles").innerHTML = piece.options.filter((o) => giftOpen(o) || o === cur).map((o, i) => {
      const sel = tileSel(friend, piece, o, base);
      return `<button class="tile${o === cur ? " on" : ""}" data-o="${o.id}" aria-pressed="${o === cur}">` +
        (o === cur ? `<span class="tick">${HOUSE_ICONS.svg("check")}</span>` : "") + (o.gift ? GIFT_TAG(o) : "") +
        `<span class="pic">${drawFriend(friend, sel, o.crop || piece.crop, 72)}</span><span class="lb">${o.label}${!colours && o === usualOf(friend, piece) ? "<small>usual</small>" : ""}</span></button>`;
    }).join("");
    $("tiles").querySelectorAll(".tile").forEach((b) => b.onclick = () => wear(piece.options.find((o) => o.id === b.dataset.o)));
    const changed = friend.pieces.some((p) => chosen(friend, p) !== usualOf(friend, p));
    $("reset").disabled = !changed;
    hint();
  }
  function hint(msg) {
    if (msg) { $("hint").textContent = msg; return; }
    const worn = friend.pieces.map((p) => chosen(friend, p)).filter((o, i) => o !== usualOf(friend, friend.pieces[i]) && o.id !== "none").map((o) => o.label.toLowerCase());
    $("hint").textContent = worn.length ? `${friend.name} is wearing: ${worn.join(", ")}. It saves by itself.` : `Tap a tile to try it on ${friend.name}. Everything saves by itself.`;
  }
  function wear(o) {
    const allBefore = friend.pieces.every((p) => chosen(friend, p) !== usualOf(friend, p));
    if (!wearOn(friend, piece, o)) return;
    const allNow = friend.pieces.every((p) => chosen(friend, p) !== usualOf(friend, p));
    // a new thing (a hat, glasses, a tie, an outfit) pops; a new colour dings; a whole new look gets the flourish
    if (allNow && !allBefore) { if (window.CLOSET_SOUND) CLOSET_SOUND.cancelSaved(); play("done"); buzz("medium"); }
    else { buzz("light"); play(o.f || o.head || o.neck || o.face || o.outfit ? "hat" : "wear", piece.options.indexOf(o)); saved(); }
    drawStage(true); drawTabs(); drawTiles(); refreshPickerFace();
    const hp = hatPiece(friend);
    if (piece === hp && o === home(hp)) { const cols = friend.pieces.filter((p) => friend.hatColours.includes(p.id)).map((p) => p.label);
      hint(`${o.label} on. Pick its colours in the ${cols.join(" and ")} tab${cols.length > 1 ? "s" : ""}.`); }
    if (o.pair) hint(`${o.label} hat, with its matching ruff.`);
  }
  function refreshPickerFace() {
    const b = $("friends").querySelector(`[data-f="${friend.id}"] .ring`);
    if (b) b.innerHTML = drawFriend(friend, selOf(friend), friend.head, 64);
  }
  function pickFriend(f) {
    if (f === friend) return;
    friend = f; piece = f.pieces[0]; own.friend = f.id; saveOwn(); buzz("select"); play("friend", FRIENDS.indexOf(f));
    $("friends").querySelectorAll(".fr").forEach((b) => { const on = b.dataset.f === f.id; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    drawStage(true); drawTabs(); drawTiles();
  }
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------- the photo wall: favourite friends on a clothesline ----------------
  // its own page, photo-wall.html (Jaime: "separate. Completely."). Old links to the closet's wall view go there.
  const WALL_LINKS = ["friends", "favourites", "favorites", "wall", "photos", "besties"];
  const NAIL = `<svg class="nail" viewBox="-8 -8 16 16" aria-hidden="true"><circle r="6.2" fill="none" stroke="#7a4e32" stroke-width="2.4"/><circle r="4.2" fill="#c9c1b6" stroke="#7a4e32" stroke-width="1.7"/><circle cx="-1.2" cy="-1.2" r="1.1" fill="#f4efe8"/></svg>`;
  const PIN = `<svg class="pin" viewBox="-7 -11 14 22" aria-hidden="true"><path d="M-3.5 -9 H3.5 C5 -9 5.5 -8 5.5 -7 V7 C5.5 8 5 9 3.5 9 H-3.5 C-5 9 -5.5 8 -5.5 7 V-7 C-5.5 -8 -5 -9 -3.5 -9 Z" fill="#e7b57e" stroke="#7a4e32" stroke-width="1.8" stroke-linejoin="round"/><path d="M0 -8 V8" stroke="#7a4e32" stroke-width="1.3"/><path d="M-5.5 -1 H5.5" stroke="#f9dfb0" stroke-width="2"/></svg>`;
  const TILT = [-4, 3, -2, 4, -3, 3, -3, 2, -4, 4];
  const ROW = 5;   // photos on each clothesline: ten spots hang on two lines of five, so each photo stays its old size
  // a friend's photo: head, shoulders and some of the outfit
  // (follows where the face sits: Rosie's is lower down her teapot, so her photo frames lower too)
  const photo = (f) => drawFriend(f, selOf(f), `${f.dx - 12} ${-30 + (Math.abs(f.dy) > 10 ? f.dy : 0)} 224 224`, 64).replace("<svg", '<svg preserveAspectRatio="xMidYMin slice"');
  // Where each favourite hangs: ten spots (two lines of five), a friend's id or null, kept with the closet's own settings. cozy.favourites
  // (what the games read) is the same friends in spot order. Another page may change the favourites: friends no longer
  // in it come down, and new ones take the first free spots.
  function spots() {
    const L = (Array.isArray(own.wall) ? own.wall : []).slice(0, FAV_MAX).map((id) => (typeof id === "string" && favs.includes(id) ? id : null));
    while (L.length < FAV_MAX) L.push(null);
    for (const id of favs) if (!L.includes(id)) { const i = L.indexOf(null); if (i >= 0) L[i] = id; }
    return L.map((id, i) => (L.indexOf(id) === i ? id : null));
  }
  function setSpots(L) {
    own.wall = L.slice(); saveOwn();
    favs = L.filter(Boolean); saveFavs(); drawWall();
  }
  function drawWall() {
    const L = spots();
    // the rope sags in the middle, tied to a nail at each end (Jaime: anchored, not ending in mid-air); each pin sits on it
    const rope = `<svg class="rope" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q50 24 100 4" fill="none" stroke="#7a4e32" stroke-width="2.6" vector-effect="non-scaling-stroke"/></svg>` +
      NAIL.replace('class="nail"', 'class="nail l"') + NAIL.replace('class="nail"', 'class="nail r"');
    let h = "";
    for (let i = 0; i < FAV_MAX; i++) {
      if (i % ROW === 0) h += (i ? "</div>" : "") + `<div class="row">${rope}`;
      const t = (i % ROW + 0.5) / ROW, sag = 4 + 40 * t * (1 - t), f = L[i] && BY[L[i]];
      const style = `left:${t * 100}%;top:calc(${sag / 20} * var(--rope));transform:translateX(-50%) rotate(${TILT[i]}deg)`;
      h += f ? `<button class="pol" data-spot="${i}" data-id="${f.id}" style="${style}" aria-label="${f.name}. Tap to take down">${PIN}<span class="fr"><span class="ph">${photo(f)}</span><span class="nm">${f.name}</span></span></button>`
        : `<button class="pol blank" data-spot="${i}" style="${style}" aria-label="Empty spot">${PIN}<span class="fr"><span class="ph">+</span><span class="nm"></span></span></button>`;
    }
    $("line").innerHTML = h + "</div>";
    // a long name in a small photo: a touch smaller type rather than cut off
    $("line").querySelectorAll(".pol .nm").forEach((n) => { for (let fs = parseFloat(getComputedStyle(n).fontSize) || 12; n.scrollWidth > n.clientWidth && fs > 9; ) n.style.fontSize = (fs -= 0.5) + "px"; });
    // the whole cast, to pin from
    const left = L.filter((x) => !x).length;
    $("castHead").textContent = left ? `Tap a friend to pin them up (${left} ${left === 1 ? "spot" : "spots"} left)` : "The wall is full. Tap a photo to take it down, or drag a friend onto one to swap.";
    $("castGrid").innerHTML = FRIENDS.map((f) => { const on = L.includes(f.id);
      return `<button class="cf${on ? " on" : ""}" data-f="${f.id}" aria-pressed="${on}" aria-label="${f.name}${on ? ", on the wall. Tap to take down" : ""}"><span class="ring">${drawFriend(f, selOf(f), f.head, 60)}</span>${on ? PIN : ""}<span class="nm">${f.name}</span></button>`; }).join("");
  }
  // tap: a friend in the list goes up in the first free spot (or comes down, if already up); a photo comes straight down
  function tapFriend(id) { const L = spots(), at = L.indexOf(id); if (at >= 0) takeDown(at); else putUp(id, L.indexOf(null)); }
  function putUp(id, i) {
    const L = spots(), f = BY[id];
    if (i < 0) { wallHint("The wall is full. Tap a photo to take it down first."); play("tap"); return; }
    const from = L.indexOf(id), was = L[i];
    if (from === i) return;
    if (from >= 0) { L[from] = was; L[i] = id; setSpots(L); buzz("light"); play("wear", i); wallHint(was ? `${f.name} and ${BY[was].name} swapped spots.` : `${f.name} moved.`); return; }
    L[i] = id; setSpots(L); buzz("light"); play("hat", i);
    wallHint(was ? `${f.name} is up, and ${BY[was].name} is back in the list.` : `${f.name} is up on the wall.`);
  }
  function takeDown(i) {
    const L = spots(), id = L[i]; if (!id) return;
    L[i] = null; setSpots(L); buzz("light"); play("reset"); wallHint(`${BY[id].name} is off the wall.`);
  }
  const wallHint = (m) => { $("wallHint").textContent = m || ""; };

  // Drag a friend (from the list, or a photo on the line) onto a spot: an empty spot takes them, a taken one swaps.
  // Mouse and pen: drag as soon as the pointer moves. Touch: press and hold a moment first, so a swipe still scrolls.
  function wallDrag() {
    const HOLD = 260, MOVE = 6;
    let d = null;   // { id, from (spot or -1), x0, y0, ghost, timer, on, touch, over }
    const spotAt = (x, y) => { const el = document.elementFromPoint(x, y); const p = el && el.closest(".pol"); return p ? +p.dataset.spot : -1; };
    const begin = () => {
      d.on = true; clearTimeout(d.timer);
      const f = BY[d.id], g = document.createElement("div");
      g.className = "drag-ghost"; g.innerHTML = `<span class="ring">${drawFriend(f, selOf(f), f.head, 60)}</span>`;
      document.body.appendChild(g); d.ghost = g; move(d.x, d.y);
      document.body.classList.add("dragging"); d.src.classList.add("lifted"); buzz("select"); play("tap");
    };
    const move = (x, y) => {
      d.ghost.style.transform = `translate(${x - 34}px, ${y - 40}px)`;
      const i = spotAt(x, y);
      if (i !== d.over) { $("line").querySelectorAll(".pol.over").forEach((p) => p.classList.remove("over")); const p = $("line").querySelector(`.pol[data-spot="${i}"]`); if (p) p.classList.add("over"); d.over = i; }
    };
    const end = (drop, x, y) => {
      if (!d) return;
      clearTimeout(d.timer);
      const was = d; d = null;
      if (!was.on) return;
      was.ghost.remove(); was.src.classList.remove("lifted"); document.body.classList.remove("dragging");
      $("line").querySelectorAll(".pol.over").forEach((p) => p.classList.remove("over"));
      suppressClick = true; setTimeout(() => { suppressClick = false; }, 350);
      const i = drop ? spotAt(x, y) : -1;
      if (i >= 0) putUp(was.id, i); else drawWall();
    };
    let suppressClick = false;
    const wall = $("wall");
    wall.addEventListener("pointerdown", (e) => {
      // a new first finger while a drag is still held means the phone never reported the lift: put that photo down first,
      // so it is never left stuck in the air (and later drags still work)
      if (d && e.isPrimary && e.pointerId !== d.pid) end(false);
      if (d || (e.pointerType === "mouse" && e.button !== 0)) return;
      const src = e.target.closest(".cf, .pol[data-id]"); if (!src) return;
      d = { id: src.dataset.f || src.dataset.id, src, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, on: false, over: -1, touch: e.pointerType === "touch", pid: e.pointerId };
      if (d.touch) d.timer = setTimeout(() => { if (d && !d.on) begin(); }, HOLD);
    });
    window.addEventListener("pointermove", (e) => {
      if (!d || e.pointerId !== d.pid) return;
      d.x = e.clientX; d.y = e.clientY;
      const far = Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > MOVE;
      if (!d.on) { if (far) { if (d.touch) { clearTimeout(d.timer); d = null; } else begin(); } return; }   // a touch that moves first is a scroll
      e.preventDefault(); move(e.clientX, e.clientY);
    }, { passive: false });
    window.addEventListener("pointerup", (e) => { if (d && e.pointerId === d.pid) end(true, e.clientX, e.clientY); });
    window.addEventListener("pointercancel", (e) => { if (d && e.pointerId === d.pid) end(false); });
    // the photo goes back where it was, the same as a touch the phone took away
    const dropStale = () => end(false);
    // safety net: some phones (in the app) now and then never say the finger lifted, and the photo stayed in the air until
    // the wall was touched again. With no finger on the glass nothing is held, and nothing stays held in the background.
    window.addEventListener("touchend", (e) => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
    window.addEventListener("touchcancel", (e) => { if (e.touches.length === 0) dropStale(); });
    document.addEventListener("visibilitychange", () => { if (document.hidden) dropStale(); });
    window.addEventListener("pagehide", () => dropStale());
    window.addEventListener("blur", () => dropStale());
    // while a touch drag is on, the page must not scroll (iPhone Safari needs this on touchmove itself)
    window.addEventListener("touchmove", (e) => { if (d && d.on) e.preventDefault(); }, { passive: false });
    wall.addEventListener("contextmenu", (e) => { if (e.target.closest(".cf, .pol")) e.preventDefault(); });
    // taps (and keyboard): Enter/Space on a button gives a click too
    wall.addEventListener("click", (e) => {
      if (suppressClick) { suppressClick = false; e.preventDefault(); e.stopPropagation(); return; }   // the click a drop makes
      const c = e.target.closest(".cf"); if (c) return tapFriend(c.dataset.f);
      const p = e.target.closest(".pol"); if (!p) return;
      if (p.dataset.id) takeDown(+p.dataset.spot); else wallHint("Tap a friend below to pin them up.");
    }, true);
  }

  // the friend row scrolls sideways: a chevron says so (and scrolls on); it goes once the row is at its end
  function chev() {
    const r = $("friends"), end = r.scrollLeft + r.clientWidth >= r.scrollWidth - 4;
    $("chev").hidden = end;
  }

  // how to play: first visit, and the ? button
  function how(open) {
    $("how").hidden = !open;
    if (open) { $("howFig").innerHTML = drawFriend(BY.capy, { fruit: "peach", lei: "seaglass" }, "0 -30 200 280", 110, "fig"); $("howOk").focus(); }
    else if (!own.seenHow) { own.seenHow = true; saveOwn(); }
  }
  function drawSnd() {
    const b = $("snd"); b.innerHTML = HOUSE_ICONS.svg(own.sound ? "sound" : "sound-off");
    b.classList.toggle("muted", !own.sound); b.setAttribute("aria-label", own.sound ? "Sound on" : "Sound off");
  }

  // wallpaper: rosette is the closet's own paper; the house stripes stay as an option
  const PAPERS = [["rosette", "Rosette"], ["trellis", "Trellis"], ["sprig", "Sprig"], ["stripes", "House stripes"]];
  function drawPapers() {
    const w = PAPERS.some((p) => p[0] === own.paper) ? own.paper : "rosette";
    document.body.className = document.body.className.replace(/\bwp-\w+/g, "").trim() + " wp-" + w;
    $("papers").innerHTML = PAPERS.map(([id, name]) =>
      `<button class="paper${id === w ? " on" : ""}" data-w="${id}" aria-label="${name} wallpaper" aria-pressed="${id === w}" title="${name}"></button>`).join("");
    $("papers").querySelectorAll(".paper").forEach((b) => b.onclick = () => {
      if (own.paper === b.dataset.w) return;
      own.paper = b.dataset.w; saveOwn(); buzz("select"); play("paper"); drawPapers();
      hint(`${b.title} wallpaper is up.`);
    });
  }

  function start() {
    if ($("wall")) return startWall();
    // old links to the closet's photo wall view (?view=friends, #friends) go to its own page now
    { const q = new URLSearchParams(location.search).get("view"), hsh = location.hash.slice(1);
      if (WALL_LINKS.includes((q || hsh || "").toLowerCase())) { location.replace("photo-wall.html"); return; } }
    if (!$("friends")) return;   // tools/sheet.html uses the drawings only
    drawPicker(); drawStage(false); drawTabs(); drawTiles(); drawSnd(); drawPapers();
    const on = $("friends").querySelector(".fr.on"); if (on) on.scrollIntoView({ block: "nearest", inline: "center" });
    $("reset").onclick = () => {
      delete wardrobe[friend.id]; saveWardrobe(); buzz("light"); play("reset"); saved();
      drawStage(true); drawTabs(); drawTiles(); refreshPickerFace(); hint(`${friend.name} is back in the usual look.`);
    };
    $("chev").onclick = () => { const r = $("friends"); r.scrollBy({ left: r.clientWidth * 0.7, behavior: reduced() ? "auto" : "smooth" }); };
    $("friends").addEventListener("scroll", chev, { passive: true });
    chev();
    $("snd").onclick = () => { own.sound = !own.sound; saveOwn(); drawSnd(); play("tap"); };
    $("howBtn").onclick = () => how(true);
    $("howOk").onclick = () => how(false);
    // a tap anywhere closes it: the backdrop, the card itself, or its button (iPad fix brief)
    $("how").addEventListener("click", () => how(false));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("how").hidden) how(false); });
    // another tab (or, later, a game) changed the wardrobe: show it
    window.addEventListener("storage", (e) => {
      if (e.key === KEY) { wardrobe = loadWardrobe().w; drawPicker(); drawStage(false); drawTiles(); }
      if (e.key === FAV) { favs = readFavs(); drawPicker(); }
      if (window.COZY_GIFTS && e.key === COZY_GIFTS.KEY) drawTiles();   // a gift arrived in a letter (another tab)
    });
    // back from the Photo wall (a page kept in memory): its favourites may have changed
    window.addEventListener("pageshow", (e) => { if (e.persisted) { Object.assign(own, readJSON(OWN) || {}); favs = readFavs(); drawPicker(); drawSnd(); } });
    let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { drawStage(false); chev(); }, 150); });
    if (!own.seenHow) how(true);
  }
  // the Photo wall page
  function startWall() {
    drawSnd(); drawWall(); wallDrag();
    $("snd").onclick = () => { own.sound = !own.sound; saveOwn(); drawSnd(); play("tap"); };
    window.addEventListener("storage", (e) => {
      if (e.key === KEY) { wardrobe = loadWardrobe().w; drawWall(); }
      if (e.key === FAV) { favs = readFavs(); drawWall(); }
      if (e.key === OWN) { Object.assign(own, readJSON(OWN) || {}); drawSnd(); drawWall(); }
    });
    // back from the closet with new outfits (the page may come from the back/forward cache)
    window.addEventListener("pageshow", (e) => { if (e.persisted) { Object.assign(own, readJSON(OWN) || {}); reread(); drawSnd(); drawWall(); } });
    // a turned phone or iPad: the photos change size, so the names are fitted again
    // (only when the width really changed: a phone's address bar sliding away is a resize too)
    let rz, lastW = window.innerWidth;
    window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (window.innerWidth === lastW || document.body.classList.contains("dragging")) return; lastW = window.innerWidth; drawWall(); }, 150); });
  }
  // reread what's saved (another page may have changed it): used by js/visit.js, which draws visiting friends elsewhere
  const reread = () => { wardrobe = loadWardrobe().w; favs = readFavs(); };
  const outfitOf = (id) => !!(wardrobe[id] && typeof wardrobe[id] === "object" && Object.keys(wardrobe[id]).length);
  window.CLOSET = { FRIENDS, unlisted, curOf, tileSel, wearOn, usualOf, home, forget: (f) => { delete wardrobe[f.id]; }, drawFriend, selOf, reread, favourites: () => favs.slice(), hasOutfit: outfitOf };
  // js/visit.js runs this file away from the closet page: no page to set up there
  if (!window.__CLOSET_HEADLESS) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start(); }
})();
