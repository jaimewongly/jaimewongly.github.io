/* Cozy Arcade rooms: Carousel Hall, REFINED (room.html?b=fair2). A second look, unlisted (Jaime, 2026-12-26 night:
 * "lean into the Studio Ghibli style... a little away from kid-ish... everything looks like toys"). REFINED.md in the hub
 * notes is the look. Same slots and the same Carousel Ride as Carousel Hall (room-fair.js); only the drawing grows up:
 * muted earthy paint, brass instead of yellow, thinner lines, an evening hall with tall arched windows at dusk, warm
 * brass lanterns, plants trailing over the stall, flat contact shadows, and a few things lying about.
 *
 * The fair's games, each with a little nod in the room:
 *   Carousel          the carousel itself, its horses drawn the Carousel game's way (white horse, coloured mane, gold trim)
 *   Bonk-a-Clown      the clown plushie on the prize shelf (Bonk-a-Clown's own clown drawings) and its balls on the shelf below
 *   Roly-Poly Lanes   bowling pins and a bowling ball on the prize shelf
 *   Balloon Heights   the bunch of balloons tied to the treat cart
 *   Little Pinball    the pinball machine on the right
 *   Big Top Meadow    the pinball's backglass: a big top tent beside a tree (the puzzle's tent and tree)
 *
 * Lively, gently: the horses ride up and down, the balloons sway, the flag on top waves, steam/sparkle none (no strobe,
 * the bulbs never blink). Scene 390 x 600; the wall meets the floor at y 440. */
(function () {
  "use strict";
  const R = window.COZY_ROOMS, INK = R.INK;
  // thinner lines than the kid rooms (REFINED.md: 2.2 on big things, 1.6 to 1.8 on small, 1.3 on tiny)
  const S = (w = 2.4) => R.S(w >= 2.4 ? 2.2 : w >= 2 ? 1.8 : w >= 1.6 ? 1.5 : 1.3);
  const C = Object.assign({}, R.C, { wood: "#c48e58", woodDark: "#8a5a3a", woodLight: "#d8a874", soft: "#8f8270", cream: "#f5ecd6" });
  const W = 390, H = 600, FLOOR = 440;
  const GOLD = "#c9a050", WHITE = "#f5ecd6";

  // ---------- Bonk-a-Clown's clowns (their standing drawings, from bonk-a-clown/img/art.json), as plushies ----------
  const CLOWN_ART = {
    bear: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 156\" width=\"120\" height=\"156\"><g stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M41 109L26 126\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"18.8\" stroke-linecap=\"round\"/><path d=\"M41 109L26 126\" fill=\"none\" stroke=\"#4ecdc4\" stroke-width=\"10\" stroke-linecap=\"round\"/><circle cx=\"24\" cy=\"128\" r=\"7\" fill=\"#d9a066\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><path d=\"M79 109L94 126\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"18.8\" stroke-linecap=\"round\"/><path d=\"M79 109L94 126\" fill=\"none\" stroke=\"#4ecdc4\" stroke-width=\"10\" stroke-linecap=\"round\"/><circle cx=\"96\" cy=\"128\" r=\"7\" fill=\"#d9a066\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><clipPath id=\"bear-stand-b\"><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\"/></clipPath><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\" fill=\"#4ecdc4\" /><g clip-path=\"url(#bear-stand-b)\"><path d=\"M24 138Q60 147 96 138\" fill=\"none\" stroke=\"#ffd166\" stroke-width=\"9\" stroke-linecap=\"butt\"/></g><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><circle cx=\"60\" cy=\"118\" r=\"4.6\" fill=\"#ffd166\" stroke=\"#7a4e32\" stroke-width=\"3\"/><circle cx=\"60\" cy=\"131.5\" r=\"4.6\" fill=\"#ffd166\" stroke=\"#7a4e32\" stroke-width=\"3\"/><ellipse cx=\"46\" cy=\"144.5\" rx=\"12.5\" ry=\"6.2\" fill=\"#f4705a\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><ellipse cx=\"74\" cy=\"144.5\" rx=\"12.5\" ry=\"6.2\" fill=\"#f4705a\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><path d=\"M84.6 103.4Q90.7 107.6 76.9 107.5Q75.3 112.2 63.8 109.6Q55 113.2 49.5 108.9Q36.3 110.4 38.5 105.7Q25.2 104.5 34.4 101Q25 97.6 38.4 96.3Q36 91.7 49.2 93.1Q54.6 88.8 63.5 92.4Q74.9 89.8 76.7 94.4Q90.5 94.3 84.5 98.5Q96.4 100.9 84.6 103.4Z\" fill=\"#fffaf3\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><ellipse cx=\"60\" cy=\"100\" rx=\"15.5\" ry=\"4.7\" fill=\"#f3e2c4\" /><circle cx=\"32\" cy=\"45\" r=\"11.5\" fill=\"#d9a066\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><circle cx=\"32\" cy=\"45\" r=\"5.5\" fill=\"#ffb6c6\" /><circle cx=\"88\" cy=\"45\" r=\"11.5\" fill=\"#d9a066\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><circle cx=\"88\" cy=\"45\" r=\"5.5\" fill=\"#ffb6c6\" /><ellipse cx=\"60\" cy=\"68\" rx=\"34\" ry=\"29.5\" fill=\"#d9a066\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><clipPath id=\"bear-stand-f\"><ellipse cx=\"60\" cy=\"68\" rx=\"34\" ry=\"29.5\"/></clipPath><g clip-path=\"url(#bear-stand-f)\"><ellipse cx=\"60\" cy=\"83\" rx=\"16\" ry=\"12\" fill=\"#fbe3c4\" /></g><ellipse cx=\"60\" cy=\"68\" rx=\"34\" ry=\"29.5\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><ellipse cx=\"46\" cy=\"68\" rx=\"4.9\" ry=\"7.4\" fill=\"#fffaf2\" /><ellipse cx=\"46\" cy=\"68\" rx=\"3.2\" ry=\"5.9\" fill=\"#7a4e32\" /><circle cx=\"47.1\" cy=\"65.4\" r=\"1.1\" fill=\"#fff\" /><ellipse cx=\"35\" cy=\"80\" rx=\"6.2\" ry=\"3.9\" fill=\"#ffb0c0\" /><ellipse cx=\"74\" cy=\"68\" rx=\"4.9\" ry=\"7.4\" fill=\"#fffaf2\" /><ellipse cx=\"74\" cy=\"68\" rx=\"3.2\" ry=\"5.9\" fill=\"#7a4e32\" /><circle cx=\"75.1\" cy=\"65.4\" r=\"1.1\" fill=\"#fff\" /><ellipse cx=\"85\" cy=\"80\" rx=\"6.2\" ry=\"3.9\" fill=\"#ffb0c0\" /><path d=\"M54.5 88.5Q57.2 92.1 60 88.5Q62.8 92.1 65.5 88.5\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"2.8\" /><circle cx=\"60\" cy=\"78\" r=\"6.6\" fill=\"#ff6b6b\" stroke=\"#7a4e32\" stroke-width=\"3\"/><circle cx=\"57.8\" cy=\"75.8\" r=\"1.5\" fill=\"#ffd0cc\" /><g transform=\"rotate(-5 60 44)\"><clipPath id=\"bear-stand-h\"><path d=\"M44 42 Q60 37 76 42 L62.5 7 Q60 2 57.5 7Z\"/></clipPath><path d=\"M44 42 Q60 37 76 42 L62.5 7 Q60 2 57.5 7Z\" fill=\"#f4705a\" /><g clip-path=\"url(#bear-stand-h)\"><circle cx=\"53\" cy=\"34\" r=\"2.7\" fill=\"#ffd166\" /><circle cx=\"66\" cy=\"33\" r=\"2.7\" fill=\"#ffd166\" /><circle cx=\"60\" cy=\"24\" r=\"2.7\" fill=\"#ffd166\" /><circle cx=\"57\" cy=\"14.5\" r=\"2.7\" fill=\"#ffd166\" /><circle cx=\"71\" cy=\"40\" r=\"2.7\" fill=\"#ffd166\" /><circle cx=\"48\" cy=\"41\" r=\"2.7\" fill=\"#ffd166\" /></g><path d=\"M44 42 Q60 37 76 42 L62.5 7 Q60 2 57.5 7Z\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><path d=\"M40.5 42.5 Q40 37.5 45 37.5 Q60 34.5 75 37.5 Q80 37.5 79.5 42.5 Q79.5 46.5 75 45.5 Q60 42.5 45 45.5 Q40.500 46.5 40.5 42.5Z\" fill=\"#ffd166\" stroke=\"#7a4e32\" stroke-width=\"3\" /><circle cx=\"60\" cy=\"6\" r=\"6\" fill=\"#ffd166\" stroke=\"#7a4e32\" stroke-width=\"3\"/></g></g></svg>",
    bunny: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 156\" width=\"120\" height=\"156\"><g stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M41 109L26 126\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"18.8\" stroke-linecap=\"round\"/><path d=\"M41 109L26 126\" fill=\"none\" stroke=\"#f4705a\" stroke-width=\"10\" stroke-linecap=\"round\"/><circle cx=\"24\" cy=\"128\" r=\"7\" fill=\"#fffdf8\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><path d=\"M79 109L94 126\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"18.8\" stroke-linecap=\"round\"/><path d=\"M79 109L94 126\" fill=\"none\" stroke=\"#f4705a\" stroke-width=\"10\" stroke-linecap=\"round\"/><circle cx=\"96\" cy=\"128\" r=\"7\" fill=\"#fffdf8\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><clipPath id=\"bunny-stand-b\"><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\"/></clipPath><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\" fill=\"#f4705a\" /><g clip-path=\"url(#bunny-stand-b)\"><path d=\"M24 138Q60 147 96 138\" fill=\"none\" stroke=\"#ffd0c4\" stroke-width=\"9\" stroke-linecap=\"butt\"/></g><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><circle cx=\"60\" cy=\"118\" r=\"4.6\" fill=\"#fffaf3\" stroke=\"#7a4e32\" stroke-width=\"3\"/><circle cx=\"60\" cy=\"131.5\" r=\"4.6\" fill=\"#fffaf3\" stroke=\"#7a4e32\" stroke-width=\"3\"/><ellipse cx=\"46\" cy=\"144.5\" rx=\"12.5\" ry=\"6.2\" fill=\"#4ecdc4\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><ellipse cx=\"74\" cy=\"144.5\" rx=\"12.5\" ry=\"6.2\" fill=\"#4ecdc4\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><path d=\"M84.6 103.4Q90.7 107.6 76.9 107.5Q75.3 112.2 63.8 109.6Q55 113.2 49.5 108.9Q36.3 110.4 38.5 105.7Q25.2 104.5 34.4 101Q25 97.6 38.4 96.3Q36 91.7 49.2 93.1Q54.6 88.8 63.5 92.4Q74.9 89.8 76.7 94.4Q90.5 94.3 84.5 98.5Q96.4 100.9 84.6 103.4Z\" fill=\"#ffd166\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><ellipse cx=\"60\" cy=\"100\" rx=\"15.5\" ry=\"4.7\" fill=\"#f2b43a\" /><ellipse cx=\"36\" cy=\"27\" rx=\"9.5\" ry=\"24\" fill=\"#fffdf8\" stroke=\"#7a4e32\" stroke-width=\"4.4\" transform=\"rotate(-13 36 27)\"/><ellipse cx=\"36\" cy=\"29\" rx=\"4.2\" ry=\"15\" fill=\"#ffb8c8\" transform=\"rotate(-13 36 29)\"/><ellipse cx=\"84\" cy=\"27\" rx=\"9.5\" ry=\"24\" fill=\"#fffdf8\" stroke=\"#7a4e32\" stroke-width=\"4.4\" transform=\"rotate(13 84 27)\"/><ellipse cx=\"84\" cy=\"29\" rx=\"4.2\" ry=\"15\" fill=\"#ffb8c8\" transform=\"rotate(13 84 29)\"/><ellipse cx=\"60\" cy=\"68\" rx=\"34\" ry=\"29.5\" fill=\"#fffdf8\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><ellipse cx=\"46\" cy=\"68\" rx=\"4.9\" ry=\"7.4\" fill=\"#fffaf2\" /><ellipse cx=\"46\" cy=\"68\" rx=\"3.2\" ry=\"5.9\" fill=\"#7a4e32\" /><circle cx=\"47.1\" cy=\"65.4\" r=\"1.1\" fill=\"#fff\" /><ellipse cx=\"35\" cy=\"80\" rx=\"6.2\" ry=\"3.9\" fill=\"#ffb0c0\" /><ellipse cx=\"74\" cy=\"68\" rx=\"4.9\" ry=\"7.4\" fill=\"#fffaf2\" /><ellipse cx=\"74\" cy=\"68\" rx=\"3.2\" ry=\"5.9\" fill=\"#7a4e32\" /><circle cx=\"75.1\" cy=\"65.4\" r=\"1.1\" fill=\"#fff\" /><ellipse cx=\"85\" cy=\"80\" rx=\"6.2\" ry=\"3.9\" fill=\"#ffb0c0\" /><path d=\"M54.5 88.5Q57.2 92.1 60 88.5Q62.8 92.1 65.5 88.5\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"2.8\" /><circle cx=\"60\" cy=\"78\" r=\"6.6\" fill=\"#ff6b6b\" stroke=\"#7a4e32\" stroke-width=\"3\"/><circle cx=\"57.8\" cy=\"75.8\" r=\"1.5\" fill=\"#ffd0cc\" /><g transform=\"rotate(0 60 44)\"><clipPath id=\"bunny-stand-h\"><path d=\"M44 42 Q60 37 76 42 L62.5 7 Q60 2 57.5 7Z\"/></clipPath><path d=\"M44 42 Q60 37 76 42 L62.5 7 Q60 2 57.5 7Z\" fill=\"#4ecdc4\" /><g clip-path=\"url(#bunny-stand-h)\"><path d=\"M40 33l5 -5l5 5l5 -5l5 5l5 -5l5 5l5 -5l5 5\" fill=\"none\" stroke=\"#fffaf3\" stroke-width=\"3.2\" /><path d=\"M48 19l4 -4l4 4l4 -4l4 4l4 -4l4 4\" fill=\"none\" stroke=\"#fffaf3\" stroke-width=\"2.8\" /></g><path d=\"M44 42 Q60 37 76 42 L62.5 7 Q60 2 57.5 7Z\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><path d=\"M40.5 42.5 Q40 37.5 45 37.5 Q60 34.5 75 37.5 Q80 37.5 79.5 42.5 Q79.5 46.5 75 45.5 Q60 42.5 45 45.5 Q40.500 46.5 40.5 42.5Z\" fill=\"#fffaf3\" stroke=\"#7a4e32\" stroke-width=\"3\" /><circle cx=\"60\" cy=\"6\" r=\"6\" fill=\"#fffaf3\" stroke=\"#7a4e32\" stroke-width=\"3\"/></g></g></svg>",
    cat: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 156\" width=\"120\" height=\"156\"><g stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M41 109L26 126\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"18.8\" stroke-linecap=\"round\"/><path d=\"M41 109L26 126\" fill=\"none\" stroke=\"#ffd166\" stroke-width=\"10\" stroke-linecap=\"round\"/><circle cx=\"24\" cy=\"128\" r=\"7\" fill=\"#aab4c8\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><path d=\"M79 109L94 126\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"18.8\" stroke-linecap=\"round\"/><path d=\"M79 109L94 126\" fill=\"none\" stroke=\"#ffd166\" stroke-width=\"10\" stroke-linecap=\"round\"/><circle cx=\"96\" cy=\"128\" r=\"7\" fill=\"#aab4c8\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><clipPath id=\"cat-stand-b\"><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\"/></clipPath><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\" fill=\"#ffd166\" /><g clip-path=\"url(#cat-stand-b)\"><path d=\"M24 138Q60 147 96 138\" fill=\"none\" stroke=\"#f4705a\" stroke-width=\"9\" stroke-linecap=\"butt\"/></g><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><circle cx=\"60\" cy=\"118\" r=\"4.6\" fill=\"#f4705a\" stroke=\"#7a4e32\" stroke-width=\"3\"/><circle cx=\"60\" cy=\"131.5\" r=\"4.6\" fill=\"#f4705a\" stroke=\"#7a4e32\" stroke-width=\"3\"/><ellipse cx=\"46\" cy=\"144.5\" rx=\"12.5\" ry=\"6.2\" fill=\"#5cb9ea\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><ellipse cx=\"74\" cy=\"144.5\" rx=\"12.5\" ry=\"6.2\" fill=\"#5cb9ea\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><path d=\"M84.6 103.4Q90.7 107.6 76.9 107.5Q75.3 112.2 63.8 109.6Q55 113.2 49.5 108.9Q36.3 110.4 38.5 105.7Q25.2 104.5 34.4 101Q25 97.6 38.4 96.3Q36 91.7 49.2 93.1Q54.6 88.8 63.5 92.4Q74.9 89.8 76.7 94.4Q90.5 94.3 84.5 98.5Q96.4 100.9 84.6 103.4Z\" fill=\"#fffaf3\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><ellipse cx=\"60\" cy=\"100\" rx=\"15.5\" ry=\"4.7\" fill=\"#f3e2c4\" /><g transform=\"translate(60 68) scale(-1 1)\"><path d=\"M-33 -4 L-33 -33 Q-32 -39 -26 -36 L-6 -24Z\" fill=\"#aab4c8\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><path d=\"M-28 -12 L-28 -29 L-15 -22Z\" fill=\"#ffb8c8\" /></g><g transform=\"translate(60 68) scale(1 1)\"><path d=\"M-33 -4 L-33 -33 Q-32 -39 -26 -36 L-6 -24Z\" fill=\"#aab4c8\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><path d=\"M-28 -12 L-28 -29 L-15 -22Z\" fill=\"#ffb8c8\" /></g><ellipse cx=\"60\" cy=\"68\" rx=\"34\" ry=\"29.5\" fill=\"#aab4c8\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><clipPath id=\"cat-stand-f\"><ellipse cx=\"60\" cy=\"68\" rx=\"34\" ry=\"29.5\"/></clipPath><g clip-path=\"url(#cat-stand-f)\"><ellipse cx=\"60\" cy=\"84\" rx=\"15\" ry=\"11\" fill=\"#fffdf8\" /></g><ellipse cx=\"60\" cy=\"68\" rx=\"34\" ry=\"29.5\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><ellipse cx=\"46\" cy=\"68\" rx=\"4.9\" ry=\"7.4\" fill=\"#fffaf2\" /><ellipse cx=\"46\" cy=\"68\" rx=\"3.2\" ry=\"5.9\" fill=\"#7a4e32\" /><circle cx=\"47.1\" cy=\"65.4\" r=\"1.1\" fill=\"#fff\" /><ellipse cx=\"35\" cy=\"80\" rx=\"6.2\" ry=\"3.9\" fill=\"#ffb0c0\" /><ellipse cx=\"74\" cy=\"68\" rx=\"4.9\" ry=\"7.4\" fill=\"#fffaf2\" /><ellipse cx=\"74\" cy=\"68\" rx=\"3.2\" ry=\"5.9\" fill=\"#7a4e32\" /><circle cx=\"75.1\" cy=\"65.4\" r=\"1.1\" fill=\"#fff\" /><ellipse cx=\"85\" cy=\"80\" rx=\"6.2\" ry=\"3.9\" fill=\"#ffb0c0\" /><path d=\"M54.5 88.5Q57.2 92.1 60 88.5Q62.8 92.1 65.5 88.5\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"2.8\" /><circle cx=\"60\" cy=\"78\" r=\"6.6\" fill=\"#ff6b6b\" stroke=\"#7a4e32\" stroke-width=\"3\"/><circle cx=\"57.8\" cy=\"75.8\" r=\"1.5\" fill=\"#ffd0cc\" /><g transform=\"rotate(6 60 44)\"><path d=\"M43 42 C42 18 78 18 77 42Z\" fill=\"#5cb9ea\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><path d=\"M44.5 36.5Q60 32 75.5 36.5\" fill=\"none\" stroke=\"#f4705a\" stroke-width=\"4.2\" stroke-linecap=\"butt\"/><path d=\"M35 42 Q35 38.5 39 38.5 Q60 35.5 81 38.5 Q85 38.5 85 42 Q85 45.5 81 45 Q60 42 39 45 Q35 45.500 35 42Z\" fill=\"#5cb9ea\" stroke=\"#7a4e32\" stroke-width=\"3\" /><circle cx=\"60\" cy=\"20\" r=\"5\" fill=\"#f4705a\" stroke=\"#7a4e32\" stroke-width=\"3\"/></g></g></svg>",
    panda: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 156\" width=\"120\" height=\"156\"><g stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M41 109L26 126\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"18.8\" stroke-linecap=\"round\"/><path d=\"M41 109L26 126\" fill=\"none\" stroke=\"#8fd9a8\" stroke-width=\"10\" stroke-linecap=\"round\"/><circle cx=\"24\" cy=\"128\" r=\"7\" fill=\"#fffdf8\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><path d=\"M79 109L94 126\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"18.8\" stroke-linecap=\"round\"/><path d=\"M79 109L94 126\" fill=\"none\" stroke=\"#8fd9a8\" stroke-width=\"10\" stroke-linecap=\"round\"/><circle cx=\"96\" cy=\"128\" r=\"7\" fill=\"#fffdf8\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><clipPath id=\"panda-stand-b\"><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\"/></clipPath><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\" fill=\"#8fd9a8\" /><g clip-path=\"url(#panda-stand-b)\"><path d=\"M24 138Q60 147 96 138\" fill=\"none\" stroke=\"#f4705a\" stroke-width=\"9\" stroke-linecap=\"butt\"/></g><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><circle cx=\"60\" cy=\"118\" r=\"4.6\" fill=\"#f4705a\" stroke=\"#7a4e32\" stroke-width=\"3\"/><circle cx=\"60\" cy=\"131.5\" r=\"4.6\" fill=\"#f4705a\" stroke=\"#7a4e32\" stroke-width=\"3\"/><ellipse cx=\"46\" cy=\"144.5\" rx=\"12.5\" ry=\"6.2\" fill=\"#ffd166\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><ellipse cx=\"74\" cy=\"144.5\" rx=\"12.5\" ry=\"6.2\" fill=\"#ffd166\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><path d=\"M84.6 103.4Q90.7 107.6 76.9 107.5Q75.3 112.2 63.8 109.6Q55 113.2 49.5 108.9Q36.3 110.4 38.5 105.7Q25.2 104.5 34.4 101Q25 97.6 38.4 96.3Q36 91.7 49.2 93.1Q54.6 88.8 63.5 92.4Q74.9 89.8 76.7 94.4Q90.5 94.3 84.5 98.5Q96.4 100.9 84.6 103.4Z\" fill=\"#fffaf3\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><ellipse cx=\"60\" cy=\"100\" rx=\"15.5\" ry=\"4.7\" fill=\"#f3e2c4\" /><circle cx=\"32\" cy=\"45\" r=\"11.5\" fill=\"#5a4a52\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><circle cx=\"88\" cy=\"45\" r=\"11.5\" fill=\"#5a4a52\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><ellipse cx=\"60\" cy=\"68\" rx=\"34\" ry=\"29.5\" fill=\"#fffdf8\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><clipPath id=\"panda-stand-f\"><ellipse cx=\"60\" cy=\"68\" rx=\"34\" ry=\"29.5\"/></clipPath><g clip-path=\"url(#panda-stand-f)\"><ellipse cx=\"45.5\" cy=\"68\" rx=\"8.5\" ry=\"11\" fill=\"#5a4a52\" transform=\"rotate(14 45.5 68)\"/><ellipse cx=\"74.5\" cy=\"68\" rx=\"8.5\" ry=\"11\" fill=\"#5a4a52\" transform=\"rotate(-14 74.5 68)\"/></g><ellipse cx=\"60\" cy=\"68\" rx=\"34\" ry=\"29.5\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><ellipse cx=\"46\" cy=\"68\" rx=\"4.9\" ry=\"7.4\" fill=\"#fffaf2\" /><ellipse cx=\"46\" cy=\"68\" rx=\"3.2\" ry=\"5.9\" fill=\"#7a4e32\" /><circle cx=\"47.1\" cy=\"65.4\" r=\"1.1\" fill=\"#fff\" /><ellipse cx=\"35\" cy=\"80\" rx=\"6.2\" ry=\"3.9\" fill=\"#ffb0c0\" /><ellipse cx=\"74\" cy=\"68\" rx=\"4.9\" ry=\"7.4\" fill=\"#fffaf2\" /><ellipse cx=\"74\" cy=\"68\" rx=\"3.2\" ry=\"5.9\" fill=\"#7a4e32\" /><circle cx=\"75.1\" cy=\"65.4\" r=\"1.1\" fill=\"#fff\" /><ellipse cx=\"85\" cy=\"80\" rx=\"6.2\" ry=\"3.9\" fill=\"#ffb0c0\" /><path d=\"M54.5 88.5Q57.2 92.1 60 88.5Q62.8 92.1 65.5 88.5\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"2.8\" /><circle cx=\"60\" cy=\"78\" r=\"6.6\" fill=\"#ff6b6b\" stroke=\"#7a4e32\" stroke-width=\"3\"/><circle cx=\"57.8\" cy=\"75.8\" r=\"1.5\" fill=\"#ffd0cc\" /><g transform=\"rotate(4 60 44)\"><clipPath id=\"panda-stand-h\"><path d=\"M44 42 Q60 37 76 42 L62.5 7 Q60 2 57.5 7Z\"/></clipPath><path d=\"M44 42 Q60 37 76 42 L62.5 7 Q60 2 57.5 7Z\" fill=\"#ffd166\" /><g clip-path=\"url(#panda-stand-h)\"><path d=\"M40 33Q60 28 80 33\" fill=\"none\" stroke=\"#f4705a\" stroke-width=\"5\" stroke-linecap=\"butt\"/><path d=\"M46 19Q60 15.5 74 19\" fill=\"none\" stroke=\"#f4705a\" stroke-width=\"4.2\" stroke-linecap=\"butt\"/></g><path d=\"M44 42 Q60 37 76 42 L62.5 7 Q60 2 57.5 7Z\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><path d=\"M40.5 42.5 Q40 37.5 45 37.5 Q60 34.5 75 37.5 Q80 37.5 79.5 42.5 Q79.5 46.5 75 45.5 Q60 42.5 45 45.5 Q40.500 46.5 40.5 42.5Z\" fill=\"#f4705a\" stroke=\"#7a4e32\" stroke-width=\"3\" /><circle cx=\"60\" cy=\"6\" r=\"6\" fill=\"#f4705a\" stroke=\"#7a4e32\" stroke-width=\"3\"/></g></g></svg>",
    fox: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 156\" width=\"120\" height=\"156\"><g stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M41 109L26 126\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"18.8\" stroke-linecap=\"round\"/><path d=\"M41 109L26 126\" fill=\"none\" stroke=\"#5cb9ea\" stroke-width=\"10\" stroke-linecap=\"round\"/><circle cx=\"24\" cy=\"128\" r=\"7\" fill=\"#f5a25a\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><path d=\"M79 109L94 126\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"18.8\" stroke-linecap=\"round\"/><path d=\"M79 109L94 126\" fill=\"none\" stroke=\"#5cb9ea\" stroke-width=\"10\" stroke-linecap=\"round\"/><circle cx=\"96\" cy=\"128\" r=\"7\" fill=\"#f5a25a\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><clipPath id=\"fox-stand-b\"><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\"/></clipPath><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\" fill=\"#5cb9ea\" /><g clip-path=\"url(#fox-stand-b)\"><path d=\"M24 138Q60 147 96 138\" fill=\"none\" stroke=\"#cfeaf9\" stroke-width=\"9\" stroke-linecap=\"butt\"/></g><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><circle cx=\"60\" cy=\"118\" r=\"4.6\" fill=\"#fffaf3\" stroke=\"#7a4e32\" stroke-width=\"3\"/><circle cx=\"60\" cy=\"131.5\" r=\"4.6\" fill=\"#fffaf3\" stroke=\"#7a4e32\" stroke-width=\"3\"/><ellipse cx=\"46\" cy=\"144.5\" rx=\"12.5\" ry=\"6.2\" fill=\"#ffd166\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><ellipse cx=\"74\" cy=\"144.5\" rx=\"12.5\" ry=\"6.2\" fill=\"#ffd166\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><path d=\"M84.6 103.4Q90.7 107.6 76.9 107.5Q75.3 112.2 63.8 109.6Q55 113.2 49.5 108.9Q36.3 110.4 38.5 105.7Q25.2 104.5 34.4 101Q25 97.6 38.4 96.3Q36 91.7 49.2 93.1Q54.6 88.8 63.5 92.4Q74.9 89.8 76.7 94.4Q90.5 94.3 84.5 98.5Q96.4 100.9 84.6 103.4Z\" fill=\"#fffaf3\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><ellipse cx=\"60\" cy=\"100\" rx=\"15.5\" ry=\"4.7\" fill=\"#f3e2c4\" /><g transform=\"translate(60 68) scale(-1 1)\"><path d=\"M-34 -2 L-37 -38 Q-36 -45 -29 -41 L-4 -24Z\" fill=\"#f5a25a\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><path d=\"M-29 -12 L-31 -33 L-14 -22Z\" fill=\"#5a4a52\" /></g><g transform=\"translate(60 68) scale(1 1)\"><path d=\"M-34 -2 L-37 -38 Q-36 -45 -29 -41 L-4 -24Z\" fill=\"#f5a25a\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><path d=\"M-29 -12 L-31 -33 L-14 -22Z\" fill=\"#5a4a52\" /></g><ellipse cx=\"60\" cy=\"68\" rx=\"34\" ry=\"29.5\" fill=\"#f5a25a\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><clipPath id=\"fox-stand-f\"><ellipse cx=\"60\" cy=\"68\" rx=\"34\" ry=\"29.5\"/></clipPath><g clip-path=\"url(#fox-stand-f)\"><ellipse cx=\"36\" cy=\"88\" rx=\"19\" ry=\"15\" fill=\"#fffdf8\" /><ellipse cx=\"84\" cy=\"88\" rx=\"19\" ry=\"15\" fill=\"#fffdf8\" /><ellipse cx=\"60\" cy=\"90\" rx=\"14\" ry=\"10\" fill=\"#fffdf8\" /></g><ellipse cx=\"60\" cy=\"68\" rx=\"34\" ry=\"29.5\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><ellipse cx=\"46\" cy=\"68\" rx=\"4.9\" ry=\"7.4\" fill=\"#fffaf2\" /><ellipse cx=\"46\" cy=\"68\" rx=\"3.2\" ry=\"5.9\" fill=\"#7a4e32\" /><circle cx=\"47.1\" cy=\"65.4\" r=\"1.1\" fill=\"#fff\" /><ellipse cx=\"35\" cy=\"80\" rx=\"6.2\" ry=\"3.9\" fill=\"#ffb0c0\" /><ellipse cx=\"74\" cy=\"68\" rx=\"4.9\" ry=\"7.4\" fill=\"#fffaf2\" /><ellipse cx=\"74\" cy=\"68\" rx=\"3.2\" ry=\"5.9\" fill=\"#7a4e32\" /><circle cx=\"75.1\" cy=\"65.4\" r=\"1.1\" fill=\"#fff\" /><ellipse cx=\"85\" cy=\"80\" rx=\"6.2\" ry=\"3.9\" fill=\"#ffb0c0\" /><path d=\"M54.5 88.5Q57.2 92.1 60 88.5Q62.8 92.1 65.5 88.5\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"2.8\" /><circle cx=\"60\" cy=\"78\" r=\"6.6\" fill=\"#ff6b6b\" stroke=\"#7a4e32\" stroke-width=\"3\"/><circle cx=\"57.8\" cy=\"75.8\" r=\"1.5\" fill=\"#ffd0cc\" /><g transform=\"rotate(0 60 44)\"><path d=\"M60 42 C57 24 50 14 38 12 C33.5 11.5 32 16 36 18 C42 23 44 32 43 42Z\" fill=\"#4ecdc4\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><path d=\"M60 42 C63 24 70 14 82 12 C86.5 11.5 88 16 84 18 C78 23 76 32 77 42Z\" fill=\"#f4705a\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><path d=\"M40.5 42.5 Q40 37.5 45 37.5 Q60 34.5 75 37.5 Q80 37.5 79.5 42.5 Q79.5 46.5 75 45.5 Q60 42.5 45 45.5 Q40.500 46.5 40.5 42.5Z\" fill=\"#ffd166\" stroke=\"#7a4e32\" stroke-width=\"3\" /><circle cx=\"35\" cy=\"13.5\" r=\"5.2\" fill=\"#fffaf3\" stroke=\"#7a4e32\" stroke-width=\"3\"/><circle cx=\"85\" cy=\"13.5\" r=\"5.2\" fill=\"#fffaf3\" stroke=\"#7a4e32\" stroke-width=\"3\"/></g></g></svg>",
    koala: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 156\" width=\"120\" height=\"156\"><g stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M41 109L26 126\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"18.8\" stroke-linecap=\"round\"/><path d=\"M41 109L26 126\" fill=\"none\" stroke=\"#f4705a\" stroke-width=\"10\" stroke-linecap=\"round\"/><circle cx=\"24\" cy=\"128\" r=\"7\" fill=\"#b9bfcc\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><path d=\"M79 109L94 126\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"18.8\" stroke-linecap=\"round\"/><path d=\"M79 109L94 126\" fill=\"none\" stroke=\"#f4705a\" stroke-width=\"10\" stroke-linecap=\"round\"/><circle cx=\"96\" cy=\"128\" r=\"7\" fill=\"#b9bfcc\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><clipPath id=\"koala-stand-b\"><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\"/></clipPath><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\" fill=\"#f4705a\" /><g clip-path=\"url(#koala-stand-b)\"><path d=\"M24 138Q60 147 96 138\" fill=\"none\" stroke=\"#ffd166\" stroke-width=\"9\" stroke-linecap=\"butt\"/></g><path d=\"M38 99 C27 115 25 135 32 143 Q60 150 88 143 C95 135 93 115 82 99Z\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><circle cx=\"60\" cy=\"118\" r=\"4.6\" fill=\"#ffd166\" stroke=\"#7a4e32\" stroke-width=\"3\"/><circle cx=\"60\" cy=\"131.5\" r=\"4.6\" fill=\"#ffd166\" stroke=\"#7a4e32\" stroke-width=\"3\"/><ellipse cx=\"46\" cy=\"144.5\" rx=\"12.5\" ry=\"6.2\" fill=\"#8fd9a8\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><ellipse cx=\"74\" cy=\"144.5\" rx=\"12.5\" ry=\"6.2\" fill=\"#8fd9a8\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><path d=\"M84.6 103.4Q90.7 107.6 76.9 107.5Q75.3 112.2 63.8 109.6Q55 113.2 49.5 108.9Q36.3 110.4 38.5 105.7Q25.2 104.5 34.4 101Q25 97.6 38.4 96.3Q36 91.7 49.2 93.1Q54.6 88.8 63.5 92.4Q74.9 89.8 76.7 94.4Q90.5 94.3 84.5 98.5Q96.4 100.9 84.6 103.4Z\" fill=\"#fffaf3\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><ellipse cx=\"60\" cy=\"100\" rx=\"15.5\" ry=\"4.7\" fill=\"#f3e2c4\" /><path d=\"M40.6 58.5Q40.4 65.9 33.1 67.5Q27.7 72.6 21.5 68.6Q14.1 68.4 12.5 61.1Q7.4 55.7 11.4 49.5Q11.6 42.1 18.9 40.5Q24.3 35.4 30.5 39.4Q37.9 39.6 39.5 46.9Q44.6 52.3 40.6 58.5Z\" fill=\"#b9bfcc\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><circle cx=\"26\" cy=\"55\" r=\"8\" fill=\"#f3e6ea\" /><path d=\"M108.6 58.5Q108.4 65.9 101.1 67.5Q95.7 72.6 89.5 68.6Q82.1 68.4 80.5 61.1Q75.4 55.7 79.4 49.5Q79.6 42.1 86.9 40.5Q92.3 35.4 98.5 39.4Q105.9 39.6 107.5 46.9Q112.6 52.3 108.6 58.5Z\" fill=\"#b9bfcc\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><circle cx=\"94\" cy=\"55\" r=\"8\" fill=\"#f3e6ea\" /><ellipse cx=\"60\" cy=\"68\" rx=\"34\" ry=\"29.5\" fill=\"#b9bfcc\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><clipPath id=\"koala-stand-f\"><ellipse cx=\"60\" cy=\"68\" rx=\"34\" ry=\"29.5\"/></clipPath><g clip-path=\"url(#koala-stand-f)\"><ellipse cx=\"60\" cy=\"85\" rx=\"14\" ry=\"10\" fill=\"#e4e6ee\" /></g><ellipse cx=\"60\" cy=\"68\" rx=\"34\" ry=\"29.5\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"4.4\"/><ellipse cx=\"46\" cy=\"68\" rx=\"4.9\" ry=\"7.4\" fill=\"#fffaf2\" /><ellipse cx=\"46\" cy=\"68\" rx=\"3.2\" ry=\"5.9\" fill=\"#7a4e32\" /><circle cx=\"47.1\" cy=\"65.4\" r=\"1.1\" fill=\"#fff\" /><ellipse cx=\"35\" cy=\"80\" rx=\"6.2\" ry=\"3.9\" fill=\"#ffb0c0\" /><ellipse cx=\"74\" cy=\"68\" rx=\"4.9\" ry=\"7.4\" fill=\"#fffaf2\" /><ellipse cx=\"74\" cy=\"68\" rx=\"3.2\" ry=\"5.9\" fill=\"#7a4e32\" /><circle cx=\"75.1\" cy=\"65.4\" r=\"1.1\" fill=\"#fff\" /><ellipse cx=\"85\" cy=\"80\" rx=\"6.2\" ry=\"3.9\" fill=\"#ffb0c0\" /><path d=\"M54.5 88.5Q57.2 92.1 60 88.5Q62.8 92.1 65.5 88.5\" fill=\"none\" stroke=\"#7a4e32\" stroke-width=\"2.8\" /><circle cx=\"60\" cy=\"78\" r=\"6.6\" fill=\"#ff6b6b\" stroke=\"#7a4e32\" stroke-width=\"3\"/><circle cx=\"57.8\" cy=\"75.8\" r=\"1.5\" fill=\"#ffd0cc\" /><g transform=\"rotate(-6 60 44)\"><path d=\"M46 41 L44.5 17 Q44.5 13 48.5 13 H71.5 Q75.5 13 75.5 17 L74 41Z\" fill=\"#8fd9a8\" stroke=\"#7a4e32\" stroke-width=\"4.4\" /><path d=\"M45.8 33.5H74.200\" fill=\"none\" stroke=\"#ffd166\" stroke-width=\"5\" stroke-linecap=\"butt\"/><path d=\"M36 42 Q36 38.5 40 38.5 Q60 36 80 38.5 Q84 38.5 84 42 Q84 45.5 80 45 Q60 42.5 40 45 Q36 45.500 36 42Z\" fill=\"#8fd9a8\" stroke=\"#7a4e32\" stroke-width=\"3\" /><circle cx=\"60\" cy=\"12.5\" r=\"4.6\" fill=\"#ffd166\" stroke=\"#7a4e32\" stroke-width=\"3\"/></g></g></svg>"
  };
  let CN = 0;
  // the clowns keep their own drawings and colours (picky run2 review: muting them to the room's palette lost them on the shelf)
  const clownSvg = (id, x, y, w, h) => {
    const n = ++CN, src = CLOWN_ART[id] || "";
    return src
      .replace(/id="([^"]+)"/g, `id="$1-fc${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-fc${n})`).replace(/href="#([^"]+)"/g, `href="#$1-fc${n}"`)
      .replace(/^<svg[^>]*>/, `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 120 156" aria-hidden="true" focusable="false">`);
  };
  // the prize plushie: the clown standing with its feet on baseY
  const clownPlush = (id, cx, baseY, w) => {
    const h = w * 1.3, x = cx - w / 2, y = baseY - h;
    return clownSvg(id, x, y, w, h);
  };

  // ---------- the slots ----------
  // riders: the horses' manes and saddles (Carousel's band colours), one all-gold set, and unicorns with a gold horn
  const RIDERS = [
    { id: "rainbow", name: "Painted Ponies", horses: ["coral", "blue", "gold", "mint", "plum", "teal"] },   // (Jaime: "3 red... too many reds") six horses, six manes
    { id: "coral", name: "Rust Manes", horses: ["coral"] },
    { id: "blue", name: "Indigo Manes", horses: ["blue"] },
    { id: "mint", name: "Moss Manes", horses: ["mint"] },
    { id: "gold", name: "Gilded", horses: ["goldbody"] },
    { id: "unicorn", name: "Unicorns", horses: ["unicorn"] },
  ];
  const HORSE = {
    coral: { body: "#efe4cc", far: "#dccfae", hair: "#b8643e", deep: "#8f4a2c" },
    blue: { body: "#efe4cc", far: "#dccfae", hair: "#7d97b5", deep: "#4f6688" },
    mint: { body: "#efe4cc", far: "#dccfae", hair: "#7d8f55", deep: "#5d6e3c" },
    gold: { body: "#efe4cc", far: "#dccfae", hair: "#d4a843", deep: "#a8823a" },
    plum: { body: "#efe4cc", far: "#dccfae", hair: "#8a5a7a", deep: "#6a4060" },
    teal: { body: "#efe4cc", far: "#dccfae", hair: "#5f8f8a", deep: "#44706b" },
    goldbody: { body: "#c9a050", far: "#a8823a", hair: "#efe4cc", deep: "#8a6a2e" },
    unicorn: { body: "#efe4cc", far: "#dccfae", hair: "#8a5a7a", deep: "#6a4060", horn: true },
  };
  // the canopy: two panel colours and a trim (painted canvas and gilt)
  const CANOPIES = [
    { id: "cherry", name: "Rust and Linen", a: "#b8643e", b: "#efe4cc", trim: "#8f4a2c" },
    { id: "mint", name: "Moss and Linen", a: "#7d8f55", b: "#efe4cc", trim: "#5d6e3c" },
    { id: "sky", name: "Indigo and Mustard", a: "#4f6688", b: "#d4a843", trim: "#3e5272" },
    { id: "rose", name: "Madder and Linen", a: "#c98478", b: "#efe4cc", trim: "#a8604f" },
    { id: "teal", name: "Teal and Brass", a: "#7fa3a0", b: "#e6cc96", trim: "#5e8280" },
  ];
  const CLOWNS = [
    { id: "bear", name: "Bear Clown" }, { id: "bunny", name: "Bunny Clown" }, { id: "cat", name: "Cat Clown" },
    { id: "panda", name: "Panda Clown" }, { id: "fox", name: "Fox Clown" }, { id: "koala", name: "Koala Clown" },
  ];
  const TREATS = [
    { id: "candyfloss", name: "Candy Floss" }, { id: "apple", name: "Candy Apple" }, { id: "popcorn", name: "Popcorn" },
    { id: "pretzel", name: "Pretzel" }, { id: "snowcone", name: "Snow Cone" }, { id: "churro", name: "Churros" },
  ];
  // the hall: wallpaper (big shapes, no stripes), floor, the bunting across the top
  const WALLS = [
    { id: "giltochre", name: "Gilt Ochre Damask", base: "#c4954a", a: "#e0bd72", kind: "rosettes" },
    { id: "peacock", name: "Peacock Teal", base: "#4f7f7c", a: "#c9a050", kind: "rosettes" },
    { id: "claret", name: "Claret Damask", base: "#7e3b36", a: "#8c4740", kind: "rosettes" },
    { id: "navy", name: "Navy Stars", base: "#3e5272", a: "#a8823a", kind: "stars" },
    { id: "rosepanel", name: "Dusty Rose", base: "#c08a80", a: "#b57f75", kind: "diamonds" },
    { id: "olive", name: "Olive Damask", base: "#7b8653", a: "#717c4a", kind: "rosettes" },
    { id: "teal", name: "Teal Diamonds", base: "#7fa3a0", a: "#739895", kind: "diamonds" },
    { id: "tealstar", name: "Teal Stars", base: "#6a8e8b", a: "#62847f", kind: "stars" },
    { id: "sage", name: "Sage Diamonds", base: "#b9c4a0", a: "#aab68f", kind: "diamonds" },
    { id: "ochre", name: "Ochre Damask", base: "#d9b878", a: "#caa766", kind: "rosettes" },
    { id: "linen", name: "Linen Diamonds", base: "#ece0c4", a: "#e2d5b6", kind: "diamonds" },
    { id: "moss", name: "Moss Damask", base: "#8f9a63", a: "#86915a", kind: "rosettes" },
    { id: "rose", name: "Madder Hearts", base: "#d9b0a4", a: "#cfa497", kind: "hearts" },
  ];
  const FLOORS = [
    { id: "honey", name: "Honey Oak", a: "#c48e58", b: "#a8743f", kind: "boards" },
    { id: "walnut", name: "Walnut", a: "#8a5a3a", b: "#74482d", kind: "boards" },
    { id: "weathered", name: "Weathered Boards", a: "#a89a84", b: "#8f8270", kind: "boards" },
    { id: "terrazzo", name: "Sand Terrazzo", a: "#e2d3ae", b: "#c4a263", c: "#7d97b5", d: "#b8643e", kind: "terrazzo" },
    { id: "tiles", name: "Terracotta Tiles", a: "#d98a6a", b: "#b8643e", c: "#d4a843", kind: "tiles" },
  ];
  const BUNTINGS = [
    { id: "pennants", name: "Party Pennants", kind: "pennants" },
    { id: "match", name: "Canopy Colours", kind: "match" },
    { id: "swags", name: "Fabric Swags", kind: "swags" },
    { id: "stars", name: "Star Garland", kind: "stars" },
    { id: "lanterns", name: "Paper Lanterns", kind: "lanterns" },
    { id: "hearts", name: "Heart Garland", kind: "hearts" },
  ];
  // the stall's middle and bottom shelves (the top one holds the clown plushie)
  const SHELF_MID = [
    { id: "pins", name: "Bowling Pins" }, { id: "goldfish", name: "Goldfish Bag" }, { id: "pinwheels", name: "Pinwheels" },
    { id: "duckies", name: "Rubber Ducks" }, { id: "candy", name: "Candy Jar" }, { id: "kart", name: "Toy Kart" },
  ];
  const SHELF_LOW = [
    { id: "balls", name: "Bonk Balls" }, { id: "rings", name: "Ring Toss" }, { id: "globe", name: "Snow Globe" },
    { id: "tops", name: "Spinning Tops" }, { id: "horse", name: "Hobby Horse" },
  ];
  // the treat cart's paint
  const CARTS = [
    { id: "mint", name: "Moss Cart", body: "#7d8f55", panel: "#d9dcbf", trim: "#efe4cc", motif: "stars" },
    { id: "berry", name: "Madder Cart", body: "#b85a4a", panel: "#ecd7c8", trim: "#efe4cc", motif: "hearts" },
    { id: "sky", name: "Indigo Cart", body: "#4f6688", panel: "#d8dfe0", trim: "#efe4cc", motif: "clouds" },
    { id: "lemon", name: "Mustard Cart", body: "#d4a843", panel: "#efe0b8", trim: "#efe4cc", motif: "flowers" },
    { id: "wood", name: "Walnut Wagon", body: "#6a4430", panel: "#efe0b8", trim: "#e6cc96", motif: "carved" },
    { id: "lilac", name: "Plum Cart", body: "#8a5a7a", panel: "#e0d2d6", trim: "#efe4cc", motif: "stars" },
  ];
  const BALLOONS = [
    { id: "rainbow", name: "Fair Mix", cols: ["#b8643e", "#d4a843", "#7d8f55", "#7d97b5", "#8a5a7a"] },
    { id: "pink", name: "Madder Rose", cols: ["#c98478", "#b85a4a", "#d9b0a4", "#a8604f", "#c98478"] },
    { id: "sky", name: "Evening Blue", cols: ["#7d97b5", "#4f6688", "#94b6b2", "#6a83a3", "#a7b8c4"] },
    { id: "hearts", name: "Hearts", cols: ["#b85a4a", "#c98478", "#b85a4a", "#d9b0a4", "#a8604f"], shape: "heart" },
    { id: "stars", name: "Brass Stars", cols: ["#c9a050", "#d4a843", "#a8823a", "#e6cc96", "#c9a050"], shape: "star" },
  ];

  // ---------- drawing bits ----------
  // the Carousel game's horse (white body, the band colour in a blown-back mane, saddle a shade deeper, gold trim),
  // facing right in a 62-tall box round 0,0, here with its colours passed in
  const BODY = "M-14 2C-9.6 -.4-3.4 -.2 3 .2 1 -5 1.6 -14 8.6 -18.8 11 -21 15.5 -21.5 18.4 -18.6C21.6 -15.6 25.4 -12.4 28 -10.2 30.2 -8.2 29.4 -5 26.4 -4.9L16.5 -5.8C15.2 -2.4 15.4 .8 15.6 4 16 7.4 15.4 9.6 14 11.4L18.6 14.8C20 15.8 20.2 17.6 19 18.6L16.8 22.4C15.8 24 13.4 23.4 13.8 21.6L15.4 18.2 10.4 15.6C6 17.2-1.6 17.6-6.8 16.2L-9.4 19.8-15.6 23.8C-17.4 25-19.6 23.4-18.4 21.8L-13.4 18C-15 15.6-16.4 12-16.2 8.4-16 5.6-15.4 3.2-14 2Z";
  function leg(pts, fill, w) {
    const d = "M" + pts.map((p) => p.join(" ")).join("L"), [hx, hy] = pts[pts.length - 1];
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${4.6 + 2 * w}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="${fill}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="${hx}" cy="${hy}" r="2.5" fill="${GOLD}" stroke="${INK}" stroke-width="${w * .8}"/>`;
  }
  function horse(kind, api, w = 1.4) {
    const c = HORSE[kind] || HORSE.coral, id = api.uid("hz");
    const st = `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    const thin = `fill="none" stroke="${INK}" stroke-width="${w * .7}" stroke-linecap="round" opacity=".55"`;
    let s = leg([[6, 11], [13, 16.5], [10.8, 22]], c.far, w) + leg([[-10, 11], [-15, 18.5], [-21, 20.5]], c.far, w);
    s += `<path d="M-13.5 4.5C-20 1.5-27 5-28.5 13-29.5 19-27 25-23.5 28.5-25 23-24.5 18.5-22 15.5-22.5 20-20.5 24-17.5 26-19 20-18 13.5-14 9.5Z" fill="${c.hair}" ${st}/><path d="M-21.5 9C-24.5 13-25 18-23.5 23.5" ${thin}/>`;
    s += `<path d="M10 -20.4C5.4 -24.2-1.4 -23.4-5 -18.6-7.2 -15.6-9.6 -14.4-12.6 -14.8-10.4 -12.6-8 -11.4-6 -11.2-8.4 -8.6-11 -7.4-13.8 -7.6-11.2 -5-8 -4.2-5.4 -4.6-6.2 -2.6-7.6 -1.2-9.6 -.4-6.6 .6-3.4 .4-.8 -1L3 .2C1 -5 1.6 -14 8.6 -18.8Z" fill="${c.hair}" ${st}/>` +
      `<path d="M6.6 -20.6C1.6 -20.6-3 -17.6-7 -13.6M1.6 -13C-1.2 -10.4-4.4 -8-8.6 -6.6M.6 -5.6C-1.4 -3.8-3.6 -2.6-6 -1.8" ${thin}/>`;
    // (round 2, "the same but better") two more carved locks in the tail, with a gold band where it starts
    s += `<path d="M-15 7C-22 9-25 15-24 22-22 18-19 15-15 13Z" fill="${c.hair}" ${st}/><path d="M-14 9.5C-18 13-19 18-17.5 23-16 19-14 16-12 14Z" fill="${c.hair}" ${st}/>` +
      `<path d="M-19.6 11.4C-21.2 14-21.6 17-21 19.6" fill="none" stroke="${c.deep}" stroke-width="${w * .8}" stroke-linecap="round"/><rect x="-16.8" y="3.6" width="4.4" height="5.6" rx="1.4" fill="${GOLD}" ${st} transform="rotate(-35 -14.6 6.4)"/>`;
    s += `<path d="${BODY}" fill="${c.body}" ${st}/><circle cx="15.6" cy="23.2" r="2.4" fill="${GOLD}" stroke="${INK}" stroke-width="${w * .8}"/><circle cx="-17.6" cy="24" r="2.4" fill="${GOLD}" stroke="${INK}" stroke-width="${w * .8}"/>`;
    // carved mane locks laid over the neck (each a curl with a groove in the deeper colour)
    s += `<path d="M8.4 -19C5 -18.4 3.4 -15.6 4.4 -12.6 5.6 -14.6 7.4 -15.4 9.4 -15.2Z" fill="${c.hair}" ${st}/><path d="M4.6 -12C1.8 -10.8 1 -7.8 2.4 -5.4 3.2 -7.6 4.8 -8.6 6.6 -8.8Z" fill="${c.hair}" ${st}/>` +
      `<path d="M7.6 -17.6C6 -16.8 5.4 -15.6 5.4 -14.4M4.2 -10.6C3 -9.8 2.6 -8.6 2.8 -7.4" fill="none" stroke="${c.deep}" stroke-width="${w * .7}" stroke-linecap="round"/>`;
    // the saddle blanket: a scalloped cloth under the saddle, gold-dotted
    s += `<path d="M-12.4 2.4C-12.8 6-12.2 9.6-11.4 12.6 -9.6 11.2-8 12.6-6.4 11.4 -4.8 12.8-3 11.6-1.4 12.8 .2 11.6 1.8 12.8 3.4 11.6 5 12.6 6.6 11.4 8 12 8.8 10.6 9.2 6.4 8.4 1.2Z" fill="${c.hair}" ${st}/>` +
      [-9.2, -4.6, 0, 4.6].map((x) => `<circle cx="${x}" cy="10" r="1" fill="${GOLD}" stroke="${INK}" stroke-width="${w * .4}"/>`).join("");
    s += `<path d="M-1.6 9.6V14.4" stroke="${INK}" stroke-width="1.2"/><rect x="-3.4" y="13.6" width="3.6" height="2.4" rx=".8" fill="${GOLD}" stroke="${INK}" stroke-width="1"/>` +
      `<path d="M-10.4 1.2C-9.4 -1.6-4.2 -2.6.6 -2.6 4.4 -2.6 6.6 -1.4 7.2 1.2L7 8.6C1 10.8-5 10.8-10.8 8.6Z" fill="${c.deep}" ${st}/>` +
      `<path d="M-9.4 6.6C-4.2 8.5 1 8.5 6 6.6" fill="none" stroke="${GOLD}" stroke-width="1.7" stroke-linecap="round"/><circle cx="5.2" cy="-.6" r="1.5" fill="${GOLD}" stroke="${INK}" stroke-width="${w * .6}"/>` +
      `<path d="M-10.6 1.6C-11.6 -.8-11 -3.4-9 -4.2-8.2 -2.4-8.6 -.4-9.4 1.4Z" fill="${GOLD}" ${st}/>` +
      `<path d="M7.4 2.4C10 3.6 12.6 3.6 15.2 2" fill="none" stroke="${INK}" stroke-width="${2.6 + w}" stroke-linecap="round"/><path d="M7.4 2.4C10 3.6 12.6 3.6 15.2 2" fill="none" stroke="${c.deep}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<circle cx="11.4" cy="3.3" r="1.9" fill="${c.hair}" stroke="${INK}" stroke-width="${w * .6}"/><circle cx="11" cy="2.9" r=".6" fill="#fff"/>`;
    s += `<path d="M9.8 -18.6L10.4 -26.2 14.4 -19.8Z" fill="${c.body}" ${st}/>`;
    if (c.horn) s += `<path d="M15.6 -19.4L22.6 -29.6 18.4 -17.8Z" fill="${GOLD}" ${st}/><path d="M17.2 -21.6L19.6 -21.2M18.6 -24.2L20.8 -23.6" stroke="${INK}" stroke-width="${w * .6}"/>`;
    s += `<path d="M11.2 -20.6C12.4 -24 17.6 -24.4 19 -20.6 17.8 -21.6 15.8 -21.4 15.2 -20 16.2 -19 15.8 -17.2 14.2 -16.8 14.6 -18 13.8 -19.2 12.2 -19Z" fill="${c.hair}" ${st}/>`;
    s += `<path d="M16.2 -21.6C14.2 -25.6 8.8 -26.2 5.6 -22.6 4.2 -21 3.8 -19 4.4 -17.2 5.6 -19.6 7.6 -20.8 9.8 -20.4 9 -19.2 8.8 -17.6 9.6 -16.4 10.8 -19 13.2 -20.6 16.2 -21.6Z" fill="${c.hair}" ${st}/><path d="M14.4 -22.6C12 -23.8 8.8 -23.4 6.8 -21.4" fill="none" stroke="${c.deep}" stroke-width="${w * .6}" stroke-linecap="round"/>` +
      `<rect x="12.6" y="-22.4" width="4.2" height="2.6" rx="1" fill="${GOLD}" ${st} transform="rotate(-18 14.7 -21.1)"/>`;
    s += `<path d="M13.1,-15.6 Q15.2,-17.2 17.3,-15.4" fill="none" stroke="${INK}" stroke-width=".8" stroke-linecap="round"/><circle cx="15.2" cy="-14" r="1.7" fill="${INK}"/><circle cx="15.7" cy="-14.6" r=".55" fill="#fff"/><ellipse cx="18.2" cy="-9.8" rx="2.3" ry="1.4" fill="#dd9aa7" opacity=".85"/>` +
      `<clipPath id="${id}"><path d="${BODY}"/></clipPath><g clip-path="url(#${id})"><path d="M22 -15.6L16.4 -5" fill="none" stroke="${c.deep}" stroke-width="2.4"/>` +
      `<path d="M23.2 -15L17.6 -4.4M20.8 -16.2L15.2 -5.6" fill="none" stroke="${INK}" stroke-width="${w * .8}"/><path d="M23.6 -13.2L26.2 -5" fill="none" stroke="${c.deep}" stroke-width="2"/></g><path d="M26.4 -8.6C27 -8.2 27.4 -7.6 27.4 -7" fill="none" stroke="${INK}" stroke-width="${w * .7}" stroke-linecap="round"/><path d="M27.6 -5.6C26.6 -5.3 25.4 -5.4 24.6 -5.9" fill="none" stroke="${c.deep}" stroke-width="${w * .6}" stroke-linecap="round"/>` +
      `<circle cx="17.4" cy="-6.6" r="2.2" fill="${GOLD}" stroke="${INK}" stroke-width="${w * .7}"/><circle cx="17.4" cy="-6.6" r=".9" fill="${c.deep}"/>` +
      `<path d="M18.6 -5.4C14 -1.6 10 -1 6.4 -1.6" fill="none" stroke="${c.deep}" stroke-width="${w * .9}" stroke-linecap="round"/>`;
    return s;
  }
  // the brass pole a horse rides on (a twist of gold)
  const pole = (x, y0, y1, w = 7) => `<rect x="${x - w / 2}" y="${y0}" width="${w}" height="${y1 - y0}" rx="${w / 2}" fill="${GOLD}" ${S(2.2)}/>` +
    `<path d="${Array.from({ length: Math.floor((y1 - y0) / 16) }, (_, i) => `M${x - w / 2 + 1},${y0 + 10 + i * 16} L${x + w / 2 - 1},${y0 + 4 + i * 16}`).join(" ")}" stroke="#b9985f" stroke-width="2"/>`;

  // the carousel's roof: panels from the top point down to the rim, then a scalloped valance with gold bulbs; the bulbs chase round (on and off, no glow)
  // a light bulb: gold when off, with a pale "on" face that softly comes and goes, chasing round in three turns
  // (two flat states, no glow; a plain gold bulb when the motion is off)
  const bulb = (x, y, r, k, live, i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${GOLD}" ${S(1.8 * k)}/>` +
    (live ? `<circle class="rm-anim fr-bulb" style="animation-delay:${(-.7 * (i % 3)).toFixed(1)}s" cx="${x}" cy="${y}" r="${r - .9 * k}" fill="#e1d8a6"/>` : "");
  function canopy(cp, cx, top, rimY, half, k = 1, live = false) {
    let s = "";
    const n = 8;
    for (let i = 0; i < n; i++) {
      const x0 = cx - half + (2 * half / n) * i, x1 = x0 + 2 * half / n;
      s += `<path d="M${cx},${top} L${x0},${rimY} Q${(x0 + x1) / 2},${rimY + 6 * k} ${x1},${rimY}Z" fill="${i % 2 ? cp.b : cp.a}" ${S(2.4 * k)}/>`;
    }
    // valance: scallops
    for (let i = 0; i < n; i++) {
      const x0 = cx - half + (2 * half / n) * i, x1 = x0 + 2 * half / n, m = (x0 + x1) / 2;
      s += `<path d="M${x0},${rimY + 8 * k} H${x1} V${rimY + 16 * k} Q${m},${rimY + 36 * k} ${x0},${rimY + 16 * k}Z" fill="${i % 2 ? cp.a : cp.b}" ${S(2.4 * k)}/>` +
        bulb(m, rimY + 18 * k, 4.4 * k, k, live, i);
    }
    s += `<rect x="${cx - half - 4 * k}" y="${rimY - 6 * k}" width="${2 * half + 8 * k}" height="${16 * k}" rx="${5 * k}" fill="${cp.trim}" ${S(2.4 * k)}/>`;
    for (let i = 0; i <= n; i++) s += bulb(cx - half + (2 * half / n) * i, rimY + 2 * k, 3.4 * k, k, live, i + 1);
    // painted medallions round the rounding board: hearts and stars on cream ovals
    for (let i = 0; i < n; i++) {
      const m = cx - half + (2 * half / n) * (i + .5), y = rimY + 2 * k;
      s += `<ellipse cx="${m}" cy="${y}" rx="${9 * k}" ry="${5.6 * k}" fill="${WHITE}" ${S(1.8 * k)}/>` + (i % 2
        ? `<path d="M${m},${y + 3.4 * k} C${m - 6 * k},${y} ${m - 4 * k},${y - 5 * k} ${m},${y - 2 * k} C${m + 4 * k},${y - 5 * k} ${m + 6 * k},${y} ${m},${y + 3.4 * k}Z" fill="${cp.a}"/>`
        : `<circle cx="${m}" cy="${y}" r="${2.8 * k}" fill="${GOLD}" ${S(1.2 * k)}/>`);
    }
    return s;
  }
  // the top: a gold ball and a little waving flag
  const finial = (cp, cx, top, api, k = 1) => `<path d="M${cx},${top} V${top - 34 * k}" ${S(2.6 * k)}/>` +
    `<g class="${api && !api.reduced ? "rm-anim " : ""}fr-flag"><path d="M${cx + 1},${top - 34 * k} C${cx + 12 * k},${top - 38 * k} ${cx + 18 * k},${top - 28 * k} ${cx + 30 * k},${top - 31 * k} L${cx + 26 * k},${top - 22 * k} C${cx + 16 * k},${top - 19 * k} ${cx + 10 * k},${top - 27 * k} ${cx + 1},${top - 22 * k}Z" fill="${cp.a}" ${S(2 * k)}/></g>` +
    `<circle cx="${cx}" cy="${top - 2 * k}" r="${7 * k}" fill="${GOLD}" ${S(2.2 * k)}/>`;


  // ---------- the refined hall: tall arched windows at dusk, brass lanterns, shadow and lamplight ----------
  // a tall arched window, its sill at y1; the evening sky in flat bands with the far hills, the frame with its depth
  function archWindow(x, y0, w, y1, api) {
    const id = api.uid("aw"), r = w / 2, shape = `M${x},${y1} V${y0 + r} A${r},${r} 0 0 1 ${x + w},${y0 + r} V${y1}Z`;
    let s = `<defs><clipPath id="${id}"><path d="${shape}"/></clipPath></defs>`;
    s += `<path d="M${x - 8},${y1 + 4} V${y0 + r} A${r + 8},${r + 8} 0 0 1 ${x + w + 8},${y0 + r} V${y1 + 4}Z" fill="#8a5a3a" ${S(2.2)}/>`;
    s += `<g clip-path="url(#${id})"><rect x="${x}" y="${y0}" width="${w}" height="${y1 - y0}" fill="#7d97b5"/>` +
      `<rect x="${x}" y="${y0 + (y1 - y0) * .42}" width="${w}" height="${y1 - y0}" fill="#b9a3b0"/>` +
      `<rect x="${x}" y="${y0 + (y1 - y0) * .62}" width="${w}" height="${y1 - y0}" fill="#d9a88a"/>` +
      `<rect x="${x}" y="${y0 + (y1 - y0) * .76}" width="${w}" height="${y1 - y0}" fill="#e6cc96"/>` +
      winView(x, w, y1) +
      `<path d="M${x + w * .3},${y0 + r * .9} l1.6,4 4,1.6 -4,1.6 -1.6,4 -1.6,-4 -4,-1.6 4,-1.6Z" fill="#f5ecd6"/></g>`;
    // the glazing bars and the inner frame edge (lit on the window's left)
    s += `<path d="${shape}" fill="none" stroke="#74482d" stroke-width="5"/><path d="M${x + w / 2},${y0} V${y1} M${x},${y0 + r + 30} H${x + w} M${x},${y0 + r + 90} H${x + w} M${x},${y0 + r + 150} H${x + w}" stroke="#74482d" stroke-width="3.4"/>` +
      `<path d="M${x + 2},${y1} V${y0 + r}" stroke="#9e6c48" stroke-width="2"/>`;
    // the sill: a ledge with its front edge and depth
    s += `<rect x="${x - 12}" y="${y1}" width="${w + 24}" height="7" rx="2" fill="#9e6c48" ${S(2)}/><rect x="${x - 10}" y="${y1 + 7}" width="${w + 20}" height="6" fill="#74482d" ${S(1.6)}/>`;
    return s;
  }
  // the view out of a window whose sill is at y1 (w wide from x): three hills going back into the dusk, the near one
  // with tufts of grass, two round-crowned trees standing on the middle hill (trunk, a crown in three greens), a hedge line
  function winView(x, w, y1) {
    const hy = (t, a, b, c) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * b + t * t * c;
    const hill = (a, b, c, fill) => `<path d="M${x - 2},${y1 - a} Q${x + w * .5},${y1 - b} ${x + w + 2},${y1 - c} V${y1 + 2} H${x - 2}Z" fill="${fill}"/>`;
    let s = hill(50, 72, 46, "#a7a98a") + hill(34, 52, 40, "#8a9a7a");
    // two trees on the middle hill: their trunks stand on the hill line
    for (const [t, k] of [[.66, 1], [.82, .78]]) {
      const tx = x + w * t, ty = y1 - hy(t, 34, 52, 40) + 1.5, h = 15 * k, r = 7 * k;
      s += leafTree(tx, ty, .8 * k, Math.round(t * 10));
    }
    s += hill(16, 30, 22, "#6f7f5a");
    // a hedge line along the near hill and grass tufts on it
    s += leafy(x + w * .1, y1 - 15, w * .13, 4.6, LG1, 3) + leafy(x + w * .3, y1 - 17, w * .14, 5.2, LG4, 4, LGD) + leafy(x + w * .2, y1 - 19, w * .08, 3, LG2, 6);
    for (let i = 0; i < 6; i++) { const gx = x + w * (.1 + i * .16), gy = y1 - 6 - (i % 2) * 3;
      s += `<path d="M${gx - 2},${gy} l1,-3 M${gx},${gy} l0,-3.6 M${gx + 2},${gy} l-1,-3" stroke="#55663f" stroke-width="1" stroke-linecap="round"/>`; }
    return s;
  }
  // ---------- foliage (from room-conservatory.js: no circle blobs; pointed leaf tips, 3-4 greens) ----------
  const LG1 = "#4f7a45", LG2 = "#6e9a52", LG3 = "#97b872", LG4 = "#5d8a50", LGD = "#3f6338";
  const leafP = (l, w) => `M0,0 C${w},${-l * .3} ${w},${-l * .75} 0,${-l} C${-w},${-l * .75} ${-w},${-l * .3} 0,0Z`;
  // leafy(cx, cy, rx, ry, fill, seed, dark): a far tree crown or bush as an uneven outline of pointed leaf tips
  function leafy(cx, cy, rx, ry, fill, seed = 1, dark) {
    const n = Math.max(9, Math.round((rx + ry) / 3)), pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, wob = 1 + .12 * Math.sin(i * 2.7 + seed * 1.9) + .06 * Math.cos(i * 5.1 + seed);
      pts.push([cx + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob * (Math.sin(a) > .55 ? .86 : 1)]);
    }
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      d += ` Q${(mx + (cx - mx) * .16).toFixed(1)},${(my + (cy - my) * .16).toFixed(1)} ${q[0].toFixed(1)},${q[1].toFixed(1)}`;
    }
    let s = `<path d="${d}Z" fill="${fill}"/>`;
    if (dark) for (let i = 0; i < Math.round(n / 3); i++) {
      const a = i * 2.39 + seed, r = .55 * Math.sqrt((i + .5) / (n / 3)), x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
      s += `<path d="M${x.toFixed(1)},${y.toFixed(1)} q${(rx * .12).toFixed(1)},${(-ry * .14).toFixed(1)} ${(rx * .24).toFixed(1)},${(-ry * .05).toFixed(1)}" fill="none" stroke="${dark}" stroke-width="${Math.max(.6, rx / 14).toFixed(1)}" stroke-linecap="round"/>`;
    }
    return s;
  }
  // cluster(cx, cy, r, n, sz, seed, cols): many small pointed leaves round (cx, cy), the back ones darker, each pointing out
  function cluster(cx, cy, r, n, sz, seed = 0, cols = [LG1, LG4, LG2, LG3]) {
    let back = "", front = "";
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed, d = r * Math.sqrt((i + .6) / n), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .85;
      const rot = (a * 180 / Math.PI) + 90 + Math.sin(i * 3.1) * 25, l = sz * (.8 + .4 * ((i * 7) % 5) / 5);
      const lf = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})"><path d="${leafP(l, l * .3)}" fill="${cols[(i * 3) % 4]}" ${S(1)}/><path d="M0,-1.5 V${(-l + 2.5).toFixed(1)}" stroke="${LGD}" stroke-opacity=".35" stroke-width=".9"/></g>`;
      if (i < n * .45) back += lf; else front += lf;
    }
    return back + front;
  }
  // leafTree(x, y, k): a far tree, its trunk's foot on (x, y): the trunk forks into three branches, and three crowns of
  // leaf-tipped foliage (dark at the back, mid, light on top) sit on the branch ends with the branches showing between
  function leafTree(x, y, k = 1, seed = 1) {
    const f = (n) => (n * k).toFixed(1), X = (n) => (x + n * k).toFixed(1), Y = (n) => (y - n * k).toFixed(1);
    return `<path d="M${X(-1.5)},${y} C${X(-1.1)},${Y(5)} ${X(-.9)},${Y(8)} ${X(-.4)},${Y(11)} H${X(.4)} C${X(.9)},${Y(8)} ${X(1.1)},${Y(5)} ${X(1.5)},${y}Z" fill="#6b4e36"/>` +
      `<path d="M${X(0)},${Y(7)} Q${X(-3)},${Y(9)} ${X(-6)},${Y(13)} M${X(.2)},${Y(8.5)} Q${X(3)},${Y(10)} ${X(6)},${Y(14)} M${X(0)},${Y(10)} V${Y(16)}" fill="none" stroke="#6b4e36" stroke-width="${f(1)}" stroke-linecap="round"/>` +
      leafy(x, y - 17.5 * k, 6.6 * k, 5 * k, LG1, seed + 4) + leafy(x - 5.8 * k, y - 15.5 * k, 6 * k, 4.8 * k, LG1, seed) + leafy(x + 6 * k, y - 16 * k, 5.8 * k, 4.6 * k, LG4, seed + 2) +
      leafy(x + .4 * k, y - 21 * k, 7 * k, 5.2 * k, LG2, seed + 1, LGD) + leafy(x - 2 * k, y - 23.2 * k, 3.6 * k, 2.6 * k, LG3, seed + 3) +
      `<path d="M${X(-3)},${Y(12.6)} Q${X(-4.6)},${Y(14)} ${X(-5.6)},${Y(13)} M${X(3.4)},${Y(13)} Q${X(4.6)},${Y(14.6)} ${X(5.8)},${Y(13.6)}" fill="none" stroke="#6b4e36" stroke-width="${f(.8)}" stroke-linecap="round"/>` +
      `<ellipse cx="${x}" cy="${(y + .4).toFixed(1)}" rx="${f(5)}" ry="${f(1)}" fill="#3f5a34" opacity=".35"/>`;
  }
  // a little brass ceiling rose with a ring, where a chain or cord hangs from the ceiling
  const ceilRose = (x) => `<path d="M${x - 7},0 H${x + 7} L${x + 5},4 H${x - 5}Z" fill="#c9a050" ${S(1.4)}/><circle cx="${x}" cy="6.2" r="2.3" fill="none" stroke="#7a5a2e" stroke-width="1.4"/>`;
  // a hanging brass lantern, its top at y, with a flat pool of lamplight under it
  const lantern = (x, y, len) => `<path d="M${x},8 V${y + len - 3}" stroke="#6a4a34" stroke-width="1.6"/>${ceilRose(x)}<circle cx="${x}" cy="${y + len - 1.6}" r="2" fill="none" stroke="#a8823a" stroke-width="1.4"/>` +
    `<path d="M${x - 7},${y + len} H${x + 7} L${x + 9},${y + len + 6} H${x - 9}Z" fill="#c9a050" ${S(1.6)}/><rect x="${x - 8}" y="${y + len + 6}" width="16" height="18" rx="2" fill="#e8a33a" ${S(1.6)}/><rect x="${x - 5}" y="${y + len + 9}" width="10" height="12" rx="1.5" fill="#f5d58a"/>` +
    `<path d="M${x - 3},${y + len + 6} V${y + len + 24} M${x + 3},${y + len + 6} V${y + len + 24}" stroke="#a8823a" stroke-width="1.4"/><path d="M${x - 10},${y + len + 24} H${x + 10} L${x + 6},${y + len + 30} H${x - 6}Z" fill="#c9a050" ${S(1.6)}/>`;
  // trailing ivy: a stem from (x, y) hanging down by len, its leaves in three greens
  function ivy(x, y, len, k = 1) {
    let s = `<path d="M${x},${y} C${x + 6 * k},${y + len * .3} ${x - 6 * k},${y + len * .65} ${x + 2 * k},${y + len}" fill="none" stroke="#5d8a50" stroke-width="1.6"/>`;
    for (let i = 1; i <= 6; i++) { const t = i / 6.4, yy = y + len * t, xx = x + Math.sin(t * 7) * 5 * k, side = i % 2 ? 1 : -1, f = ["#4f7a45", "#6e9a52", "#97b872"][i % 3];
      s += `<path d="M${xx},${yy} q${7 * side * k},${-3 * k} ${9 * side * k},${3 * k} q${-4 * side * k},${4 * k} ${-9 * side * k},${-3 * k}Z" fill="${f}" stroke="${INK}" stroke-width="1.2"/>`; }
    return s;
  }
  // a fern in a clay pot, the pot's foot on y
  const fern = (x, y, k = 1) => `<ellipse cx="${x}" cy="${y + 1}" rx="${18 * k}" ry="${4 * k}" fill="#5a3e2a" opacity=".16"/>` +
    [[-1, -.2], [-.6, -.7], [0, -1], [.6, -.7], [1, -.2]].map(([a, b], i) => `<path d="M${x},${y - 18 * k} Q${x + a * 14 * k},${y - 18 * k + b * 26 * k} ${x + a * 26 * k},${y - 18 * k + b * 18 * k + 8 * k} Q${x + a * 12 * k},${y - 18 * k + b * 12 * k} ${x},${y - 18 * k}Z" fill="${["#5d8a50", "#6e9a52", "#4f7a45"][i % 3]}" stroke="${INK}" stroke-width="1.3"/>`).join("") +
    `<path d="M${x - 11 * k},${y - 18 * k} H${x + 11 * k} L${x + 8 * k},${y} H${x - 8 * k}Z" fill="#b87048" ${S(1.8)}/><rect x="${x - 12.5 * k}" y="${y - 21 * k}" width="${25 * k}" height="${5 * k}" rx="1.5" fill="#c98a5e" ${S(1.6)}/>`;
  function hallDecor(api) {
    let s = "";
    // a soft shadow along the top of the wall (the ceiling's edge) and in the far right corner
    s += `<rect width="${W}" height="26" fill="#3a2a1a" opacity=".1"/><path d="M${W - 84},0 H${W} V${H} H${W - 40}Z" fill="#3a2a1a" opacity=".12"/><rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#3a2a1a" opacity=".05"/>`;
    // the tall arched windows on the back wall, dusk outside; a fern on the left sill
    s += archWindow(12, 44, 74, 330, api) + archWindow(232, 44, 74, 330, api) + fern(48, 330, .9);
    // the window's light: a flat warm shaft from the left window down to a patch on the floor
    s += `<path d="M86,120 L86,330 L250,${FLOOR + 90} L330,${FLOOR + 90} L176,330 L176,250Z" fill="#fff3d6" opacity=".22"/>` +
      `<path d="M150,${FLOOR + 52} L228,${FLOOR + 52} L264,${FLOOR + 96} L186,${FLOOR + 96}Z M238,${FLOOR + 52} L316,${FLOOR + 52} L352,${FLOOR + 96} L274,${FLOOR + 96}Z" fill="#fff3d6" opacity=".32"/>`;
    // a brass clock over the prize stall
    s += `<path d="M354,8 V58" stroke="#6a4a34" stroke-width="1.4"/>${ceilRose(354)}<circle cx="354" cy="84" r="25" fill="#c9a050" ${S(2)}/><circle cx="354" cy="84" r="19" fill="#f5ecd6" ${S(1.6)}/>` +
      [0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2; return `<path d="M${(354 + Math.cos(a) * 14).toFixed(1)},${(84 + Math.sin(a) * 14).toFixed(1)} L${(354 + Math.cos(a) * 17).toFixed(1)},${(84 + Math.sin(a) * 17).toFixed(1)}" stroke="#8a5a3a" stroke-width="2"/>`; }).join("") +
      `<path d="M354,84 L354,71 M354,84 L363,88" stroke="#4a4a48" stroke-width="2" stroke-linecap="round"/>`;
    // a hanging basket spilling ivy, in front of the left window
    const basket = (x, y, len) => `${ceilRose(x)}<path d="M${x},8 V${y - 14} M${x - 14},${y} L${x},${y - 16} L${x + 14},${y}" stroke="#6a4a34" stroke-width="1.3" fill="none"/>` +
      ivy(x - 10, y + 6, len * .8) + ivy(x + 9, y + 6, len, -.9) + ivy(x, y + 8, len * .55) +
      `<path d="M${x - 16},${y} H${x + 16} Q${x + 14},${y + 14} ${x},${y + 15} Q${x - 14},${y + 14} ${x - 16},${y}Z" fill="#b87048" ${S(1.8)}/><path d="M${x - 14},${y + 5} H${x + 14}" stroke="#8f5434" stroke-width="1.4"/>` +
      cluster(x, y - 4, 13, 18, 8, 2);
    s += basket(40, 120, 64);
    // brass lanterns from the ceiling
    s += lantern(95, 0, 52) + lantern(255, 0, 46);
    // flat contact shadows under the carousel, the stall, the cart and the pinball
    s += `<ellipse cx="166" cy="${392 + 42}" rx="140" ry="12" fill="#5a3e2a" opacity=".16"/><rect x="318" y="${FLOOR - 4}" width="72" height="10" fill="#5a3e2a" opacity=".16"/>` +
      `<ellipse cx="88" cy="588" rx="84" ry="8" fill="#5a3e2a" opacity=".16"/><ellipse cx="330" cy="590" rx="58" ry="6" fill="#5a3e2a" opacity=".16"/>`;
    // things lying about: a wicker basket of spare brass rings, and the sun from the left window on the boards
    s += `<g transform="translate(66 -30)"><ellipse cx="208" cy="531" rx="34" ry="5" fill="#5a3e2a" opacity=".2"/>` +
      [[-10, 0], [2, -3], [13, 0]].map(([dx, dy]) => `<ellipse cx="${206 + dx}" cy="${498 + dy}" rx="9" ry="4" fill="none" stroke="${INK}" stroke-width="5"/><ellipse cx="${206 + dx}" cy="${498 + dy}" rx="9" ry="4" fill="none" stroke="#c9a050" stroke-width="2.6"/>`).join("") +
      `<rect x="180" y="499" width="52" height="31" rx="2" fill="#c48e58" ${S(1.8)}/><path d="M180,509 H232 M180,520 H232" stroke="#a8743f" stroke-width="1.4"/>` +
      `<rect x="180" y="499" width="7" height="31" fill="#a8743f" ${S(1.4)}/><rect x="225" y="499" width="7" height="31" fill="#a8743f" ${S(1.4)}/><rect x="180" y="499" width="52" height="4" fill="#d8a874" ${S(1.2)}/>` +
      `<text x="206" y="519" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="8.5" font-weight="700" letter-spacing="1" fill="#74482d">RINGS</text>` +
      `<ellipse cx="242" cy="530" rx="8" ry="2" fill="#5a3e2a" opacity=".24"/><g transform="rotate(-12 240 520)"><ellipse cx="240" cy="520" rx="5.5" ry="10" fill="none" stroke="${INK}" stroke-width="5"/><ellipse cx="240" cy="520" rx="5.5" ry="10" fill="none" stroke="#c9a050" stroke-width="2.6"/></g></g>`;
    return s;
  }

  // ---------- the hall's wallpaper, floor and bunting ----------
  const starPath = (x, y, r, q = .5) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * q : r; d += (i ? "L" : "M") + (x + rr * Math.cos(a)).toFixed(1) + "," + (y + rr * Math.sin(a)).toFixed(1); } return d + "Z"; };
  const heartPath = (x, y, k) => `M${x},${y + 6 * k} C${x - 10 * k},${y - 1 * k} ${x - 6 * k},${y - 10 * k} ${x},${y - 4.6 * k} C${x + 6 * k},${y - 10 * k} ${x + 10 * k},${y - 1 * k} ${x},${y + 6 * k}Z`;
  // the wallpaper as a pattern (k scales it for the picker tiles)
  function wallPattern(id, o, k = 1) {
    const t = (n) => (n * k).toFixed(1), z = 64, open = `<pattern id="${id}" width="${t(z)}" height="${t(z)}" patternUnits="userSpaceOnUse"><rect width="${t(z)}" height="${t(z)}" fill="${o.base}"/>`;
    let m = "";
    if (o.kind === "stars") m = `<path d="${starPath(16 * k, 18 * k, 10 * k)}" fill="${o.a}" stroke="${o.a}" stroke-width="${t(2)}" stroke-linejoin="round"/><path d="${starPath(48 * k, 50 * k, 8 * k)}" fill="${o.a}" stroke="${o.a}" stroke-width="${t(2)}" stroke-linejoin="round"/>`;
    else if (o.kind === "diamonds") m = `<path d="M${t(16)},${t(4)} L${t(28)},${t(18)} L${t(16)},${t(32)} L${t(4)},${t(18)}Z M${t(48)},${t(36)} L${t(60)},${t(50)} L${t(48)},${t(64)} L${t(36)},${t(50)}Z" fill="${o.a}"/>`;
    else if (o.kind === "clouds") m = `<path d="M${t(6)},${t(24)} c0,${t(-8)} ${t(10)},${t(-10)} ${t(14)},${t(-5)} c${t(3)},${t(-8)} ${t(16)},${t(-6)} ${t(16)},${t(2)} c${t(6)},0 ${t(7)},${t(8)} ${t(1)},${t(8)} h${t(-28)} c${t(-6)},0 ${t(-7)},${t(-5)} ${t(-3)},${t(-5)}z M${t(36)},${t(54)} c0,${t(-6)} ${t(8)},${t(-8)} ${t(11)},${t(-4)} c${t(2)},${t(-6)} ${t(12)},${t(-5)} ${t(12)},${t(2)} c${t(5)},0 ${t(5)},${t(6)} 0,${t(6)} h${t(-21)} c${t(-5)},0 ${t(-5)},${t(-4)} ${t(-2)},${t(-4)}z" fill="${o.a}"/>`;
    else if (o.kind === "rosettes") { for (const [x, y] of [[16, 16], [48, 48]]) {
      const P = (dx, dy) => `${t(x + dx)},${t(y + dy)}`;
      m += `<path d="M${P(0, -11)} C${P(6.5, -5)} ${P(6.5, 4)} ${P(0, 11)} C${P(-6.5, 4)} ${P(-6.5, -5)} ${P(0, -11)}Z" fill="${o.a}"/>` +
        `<path d="M${P(0, -6)} C${P(2.6, -2)} ${P(2.6, 3)} ${P(0, 6)} C${P(-2.6, 3)} ${P(-2.6, -2)} ${P(0, -6)}Z" fill="${o.base}"/><circle cx="${t(x)}" cy="${t(y)}" r="${t(1.4)}" fill="${o.a}"/>` +
        `<path d="M${P(-3, 7)} C${P(-11, 10)} ${P(-14, 1)} ${P(-9.5, -2)} C${P(-6.6, -3.6)} ${P(-5, -.6)} ${P(-7.2, .6)} M${P(3, 7)} C${P(11, 10)} ${P(14, 1)} ${P(9.5, -2)} C${P(6.6, -3.6)} ${P(5, -.6)} ${P(7.2, .6)}" fill="none" stroke="${o.a}" stroke-width="${t(1.9)}" stroke-linecap="round"/>` +
        `<path d="M${P(0, -12.5)} C${P(-2.2, -14.5)} ${P(-1.2, -17)} ${P(0, -17.6)} C${P(1.2, -17)} ${P(2.2, -14.5)} ${P(0, -12.5)}Z M${P(-1.3, 11)} L${P(0, 15.5)} L${P(1.3, 11)}Z" fill="${o.a}"/>`; } }
    else if (o.kind === "confetti") m = `<rect x="${t(8)}" y="${t(10)}" width="${t(12)}" height="${t(6)}" rx="${t(3)}" fill="${o.a}" transform="rotate(30 ${t(14)} ${t(13)})"/><circle cx="${t(44)}" cy="${t(16)}" r="${t(5)}" fill="${o.b}"/>` +
      `<rect x="${t(36)}" y="${t(44)}" width="${t(12)}" height="${t(6)}" rx="${t(3)}" fill="${o.c}" transform="rotate(-40 ${t(42)} ${t(47)})"/><path d="${starPath(14 * k, 46 * k, 6 * k)}" fill="${o.a}"/>`;
    else m = `<path d="${heartPath(16 * k, 16 * k, 1.1 * k)}" fill="${o.a}"/><path d="${heartPath(48 * k, 48 * k, 1.1 * k)}" fill="${o.a}"/>`;
    return open + m + `</pattern>`;
  }
  // the floor from y0 down to y1, across x0..x1
  function floorArt(o, x0, y0, x1, y1) {
    let s = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${o.a}"/>`;
    if (o.kind === "boards") for (let y = y0 + 28, i = 0; y < y1 + 30; y += 30, i++) s += `<path d="M${x0},${Math.min(y, y1)} H${x1}" stroke="${o.b}" stroke-width="2.4"/><path d="M${x0 + (i * 97 + 60) % (x1 - x0)},${y - 30} V${Math.min(y, y1)} M${x0 + (i * 97 + 250) % (x1 - x0)},${y - 30} V${Math.min(y, y1)}" stroke="${o.b}" stroke-width="2.4"/>`;
    else if (o.kind === "terrazzo") { let r = 7; for (let y = y0 + 12, j = 0; y < y1; y += 26, j++) for (let x = x0 + (j % 2) * 20 + 8; x < x1; x += 40) { r = (r * 7 + 3) % 11; const f = [o.b, o.c, o.d][r % 3]; s += `<path d="M${x},${y} l${5 + r % 4},-3 l3,6 l-6,3Z" fill="${f}"/>`; } }
    else { for (let y = y0 + 40; y < y1; y += 40) s += `<path d="M${x0},${y} H${x1}" stroke="${o.b}" stroke-width="2.4"/>`; for (let x = x0 + 40; x < x1; x += 40) s += `<path d="M${x},${y0} V${y1}" stroke="${o.b}" stroke-width="2.4"/>`;
      // (picky run2: "lone brass stars read as stray decals") a small mustard diamond inlaid where every four tiles
      // meet, and a fine lighter line round each tile's face
      for (let y = y0; y < y1; y += 40) for (let x = x0; x < x1; x += 40) s += `<path d="M${x + 4},${y + 4} H${x + 36} V${y + 36}" fill="none" stroke="#e8a888" stroke-width="1.2" opacity=".55"/>`;
      for (let y = y0 + 40; y < y1; y += 40) for (let x = x0 + 40; x < x1; x += 40) s += `<path d="M${x},${y - 5} L${x + 5},${y} L${x},${y + 5} L${x - 5},${y}Z" fill="${o.c}" opacity=".45" stroke="${o.b}" stroke-width="1" stroke-linejoin="round"/>`; }
    return s;
  }
  // the bunting across the top, sagging to the middle; cp gives the canopy colours for "match"
  // the house paper lantern (props:lantern v0) re-dyed: its red paper's lit, mid and shade tones and rib lines all
  // mixed from one colour c
  const mixHex = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
  const paperLantern = (c, x, y, size) => window.HOUSE_PROPS.svg("lantern", { x, y, size, variant: 0 }).replace(/#c9574a/g, c).replace(/#a8463c/g, mixHex(c, "#3a2a1a", .22))
    .replace(/#dc7a62/g, mixHex(c, "#fff3d6", .28)).replace(/#8e3c32/g, mixHex(c, "#3a2a1a", .4)).replace(/#e8a090/g, mixHex(c, "#fff3d6", .5));
  function buntingArt(b, cp, x0, x1, y0, sag, n, api, k = 1, gap = null) {
    const mid = (x0 + x1) / 2, half = (x1 - x0) / 2, at = (x) => y0 + sag * (1 - Math.pow((x - mid) / half, 2));
    const mix = ["#b8643e", "#d4a843", "#7d97b5", "#c98478", "#7d8f55"], cols = b.kind === "match" ? [cp.a, cp.b, cp.trim] : mix;
    const sw = !api || api.reduced ? "" : "rm-anim ";
    let s = b.kind === "swags" ? "" : `<path d="M${x0},${y0} Q${mid},${y0 + sag * 2} ${x1},${y0}" fill="none" ${S(2.2 * k)}/>`;
    const step = (x1 - x0) / n;
    for (let i = 0; i <= n; i++) {
      if (api !== undefined && api !== null && b.kind !== "swags" && (i === 0 || i === n)) continue;
      const x = x0 + i * step + (gap && b.kind !== "swags" ? gap.off : 0);
      if (gap && b.kind !== "swags" && gap.skip.some(([gx, gw]) => Math.abs(x - gx) < gw)) continue;
      const y = at(x), c = cols[i % cols.length], g = (inner) => `<g class="${sw}fr-flut${i % 2 ? " d1" : ""}" style="transform-origin:${x.toFixed(1)}px ${y.toFixed(1)}px">${inner}</g>`;
      // (picky run2: "bare flat triangles and stars") cloth pennants folded over the cord with a hem band, a stitched
      // edge and a little dot or diamond; the paper stars stay plain (picky run2 review: the folded ones read smaller and paler)
      if (b.kind === "pennants" || b.kind === "match") { const xl = x - 11 * k, xr = x + 11 * k, yl = at(xl), yr = at(xr), ty = y + 19 * k, hb = 3.6 * k;
        s += g(`<path d="M${f1(xl)},${f1(yl)} L${f1(xr)},${f1(yr)} L${f1(x)},${f1(ty)}Z" fill="${c}" ${S(2 * k)}/>` +
          `<path d="M${f1(xl + 1.4 * k)},${f1(yl + hb)} L${f1(xr - 1.4 * k)},${f1(yr + hb)}" stroke="#3a2a1a" stroke-width="${f1(1 * k)}" opacity=".3"/>` +
          `<path d="M${f1(xl + 4.4 * k)},${f1(yl + hb + 2 * k)} L${f1(x)},${f1(ty - 4.6 * k)} L${f1(xr - 4.4 * k)},${f1(yr + hb + 2 * k)}" fill="none" stroke="#f5ecd6" stroke-width="${f1(.9 * k)}" stroke-dasharray="${f1(1.6 * k)} ${f1(1.4 * k)}" opacity=".75"/>` +
          (i % 2 ? `<circle cx="${f1(x)}" cy="${f1(y + 8 * k)}" r="${f1(2.2 * k)}" fill="#f5ecd6" opacity=".85"/>` : `<path d="M${f1(x)},${f1(y + 5.4 * k)} l${f1(2.2 * k)},${f1(2.8 * k)} l${f1(-2.2 * k)},${f1(2.8 * k)} l${f1(-2.2 * k)},${f1(-2.8 * k)}Z" fill="#f5ecd6" opacity=".85"/>`)); }
      else if (b.kind === "stars") s += g(`<path d="M${x},${y} V${y + 5 * k}" ${S(1.4 * k)}/><path d="${starPath(x, y + 13 * k, 9 * k)}" fill="${i % 2 ? "#cfb670" : "#e4d1ad"}" ${S(1.8 * k)}/>`);
      else if (b.kind === "hearts") s += g(`<path d="M${x},${y} V${y + 5 * k}" ${S(1.4 * k)}/><path d="${heartPath(x, y + 11 * k, 1.1 * k)}" fill="${i % 2 ? "#d8899c" : "#e0a3b0"}" ${S(1.8 * k)}/>`);
      // (picky run2: "plainest paper-lantern string in the house") the house paper lantern (props:lantern v0: loop, brass
      // caps, a ribbed paper body, a tassel), its red paper re-dyed in this string's colour
      else if (b.kind === "lanterns") s += g(paperLantern(c, x, y + 27 * k, 28 * k));
      else if (b.kind === "swags" && i < n) { const xb = x + step, yb = at(xb), xm = (x + xb) / 2, ym = (y + yb) / 2;
        s += `<path d="M${x},${y} Q${xm},${ym + 24 * k} ${xb},${yb} Q${xm},${ym + 12 * k} ${x},${y}Z" fill="${mix[i % 5]}" ${S(2 * k)}/>`; }
    }
    if (b.kind === "swags") for (let i = 0; i <= n; i++) { const x = x0 + i * step; s += `<circle cx="${x}" cy="${at(x)}" r="${4.4 * k}" fill="${GOLD}" ${S(1.6 * k)}/>`; }
    return s;
  }

  // ---------- the stall's prizes: what stands on the middle and bottom shelves (feet on y, middle at x) ----------
  const pinArt = (x, y, k) => {
    const P = `M${x},${y - 34 * k} C${x - 6 * k},${y - 34 * k} ${x - 6 * k},${y - 24 * k} ${x - 3.4 * k},${y - 20 * k} C${x - 9 * k},${y - 12 * k} ${x - 9 * k},${y - 2 * k} ${x - 5 * k},${y} H${x + 5 * k} C${x + 9 * k},${y - 2 * k} ${x + 9 * k},${y - 12 * k} ${x + 3.4 * k},${y - 20 * k} C${x + 6 * k},${y - 24 * k} ${x + 6 * k},${y - 34 * k} ${x},${y - 34 * k}Z`;
    return `<ellipse cx="${x}" cy="${y}" rx="${8 * k}" ry="${1.8 * k}" fill="#5a3e2a" opacity=".2"/><path d="${P}" fill="#efe4cc" ${S(2)}/>` +
      `<path d="M${x + 2 * k},${y - 18 * k} C${x + 7 * k},${y - 12 * k} ${x + 7 * k},${y - 3 * k} ${x + 4 * k},${y - .5 * k} H${x + 1 * k} C${x + 3 * k},${y - 6 * k} ${x + 3 * k},${y - 13 * k} ${x + 2 * k},${y - 18 * k}Z" fill="#d9caa8"/>` +
      `<path d="M${x - 3.8 * k},${y - 23 * k} H${x + 3.8 * k} M${x - 3.6 * k},${y - 19.6 * k} H${x + 3.6 * k}" stroke="#b85a4a" stroke-width="${1.8 * k}"/>` +
      `<path d="M${x - 3 * k},${y - 31 * k} C${x - 4 * k},${y - 28 * k} ${x - 4 * k},${y - 26 * k} ${x - 3 * k},${y - 25 * k} M${x - 4.6 * k},${y - 15 * k} C${x - 6 * k},${y - 10 * k} ${x - 5.6 * k},${y - 6 * k} ${x - 4.4 * k},${y - 3 * k}" fill="none" stroke="#fffaf0" stroke-width="${1.6 * k}" stroke-linecap="round"/>`;
  };
  const ball = (x, y, r, f) => `<ellipse cx="${x}" cy="${y + r - 1}" rx="${r * .8}" ry="${r * .18}" fill="#5a3e2a" opacity=".2"/><circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${S(2)}/>` +
    `<path d="M${x - r * .92},${y + r * .3} A${r},${r} 0 0 0 ${x + r * .92},${y + r * .3} C${x + r * .4},${y + r * .62} ${x - r * .4},${y + r * .62} ${x - r * .92},${y + r * .3}Z" fill="#3a2a1a" opacity=".16"/>` +
    `<path d="M${x - r * .98},${y - r * .1} C${x - r * .4},${y + r * .3} ${x + r * .4},${y + r * .3} ${x + r * .98},${y - r * .1}" fill="none" stroke="#f5ecd6" stroke-width="1.4" stroke-dasharray="2.4 2.2"/>` +
    `<path d="M${x - r * .5},${y - r * .42} q${r * .18},${-r * .26} ${r * .45},${-r * .3}" fill="none" stroke="#fffaf0" stroke-width="2.2" stroke-linecap="round"/>`;
  // (strict Mr. Picky, Jaime 2026-12-27: "all these customisation options... need a Mr. Picky pass") the prizes that
  // didn't read at 3x are redrawn here with real silhouettes and two or three telling details each
  const f1 = (n) => +n.toFixed(1);
  const DUCK = (cx, y, k, flip) => `<g transform="translate(${cx} ${y}) scale(${flip ? -k : k} ${k}) translate(-20 -33)">` +
    `<path d="M19.9 9.4q-1.6-2.8.6-3.4 0 1.2.7 1.9.3-2.5 2.5-2.2-1 1.3-.3 3.3" fill="#e6c25a" ${S(1.6)}/>` +
    `<path d="M5.6 19.6C7.6 21.6 10.6 22 13.4 21 13 19.8 12.8 18.4 12.8 17 12.8 12.4 16.4 8.8 21 8.8S29.2 12.4 29.2 17C29.2 18.6 28.8 20 28 21.2 31.8 22 33.8 24.6 32.6 27.2 31.2 30.6 27 32.4 22 32.4H15.6C9.4 32.4 4.6 27 5.6 19.6Z" fill="#e6c25a" ${S(2)}/>` +
    `<path d="M12.2 23.2c2.2-2 6.4-1.6 7.8 1-.9 3.2-5 4.4-7.4 2.8.8-1.2.6-2.6-.4-3.8Z" fill="#d4a843"/><path d="M28.3 13.4l6 2.9-5.8 2.9Z" fill="#c47a52" ${S(1.4)}/><path d="M29.4 16.3h3.6" fill="none" ${S(1.1)}/>` +
    `<ellipse cx="24.3" cy="14.2" rx="1.35" ry="1.95" fill="${INK}"/><ellipse cx="22.3" cy="18.9" rx="2.3" ry="1.5" fill="#d9a0a0"/></g>`;
  function prize2(id, x, y, live) {
    // (picky run2: "half the height of the other prizes") a little zinc tub of water with the big duck afloat in it and
    // the small one perched on the rim
    if (id === "duckies") return `<ellipse cx="${x}" cy="${y}" rx="24" ry="2" fill="#5a3e2a" opacity=".2"/>` +
      `<ellipse cx="${x}" cy="${y - 20}" rx="22" ry="4.4" fill="#c4d2d3" ${S(1.8)}/><ellipse cx="${x - 1}" cy="${y - 19.6}" rx="19" ry="3.2" fill="#94b6b2"/>` +
      DUCK(x - 4, y - 15, 1.05, false) +
      `<path d="M${x - 22},${y - 20} L${x - 19},${y} H${x + 19} L${x + 22},${y - 20} C${x + 12},${y - 16.4} ${x - 12},${y - 16.4} ${x - 22},${y - 20}Z" fill="#a9b4b4" ${S(2)}/><path d="M${x - 20.6},${y - 11} H${x + 20.6}" stroke="#8a9696" stroke-width="1.6"/>` +
      `<path d="M${x + 13},${y - 16} L${x + 11},${y - 3}" stroke="#c8d0cc" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M${x - 15},${y - 18.6} q2,1 4,0 M${x + 6},${y - 18.4} q2,1 4,0" fill="none" stroke="#e6eeec" stroke-width="1.1" stroke-linecap="round"/>` +
      DUCK(x + 15, y - 22, .6, true);
    if (id === "candy") {   // a glass sweet jar: a knob lid, peppermints, wrapped toffees and a lollipop inside, a tied tag
      const mint = (a, b, r, f) => `<circle cx="${x + a}" cy="${y + b}" r="${r}" fill="#f5ecd6" ${S(1.3)}/><path d="M${x + a},${y + b} L${x + a},${y + b - r} A${r},${r} 0 0 1 ${f1(x + a + r * .87)},${f1(y + b - r * .5)}Z M${x + a},${y + b} L${f1(x + a - r * .87)},${f1(y + b + r * .5)} A${r},${r} 0 0 1 ${x + a},${y + b + r}Z" fill="${f}"/>`;
      const wrap = (a, b, f, rot) => `<g transform="rotate(${rot} ${x + a} ${y + b})"><path d="M${x + a - 9},${y + b - 3.4} L${x + a - 4},${y + b} L${x + a - 9},${y + b + 3.4}Z M${x + a + 9},${y + b - 3.4} L${x + a + 4},${y + b} L${x + a + 9},${y + b + 3.4}Z" fill="${f}" ${S(1.1)}/><ellipse cx="${x + a}" cy="${y + b}" rx="5.2" ry="4" fill="${f}" ${S(1.3)}/></g>`;
      return `<ellipse cx="${x}" cy="${y}" rx="18" ry="2" fill="#5a3e2a" opacity=".2"/>` +
        `<path d="M${x - 12},${y - 38} H${x + 12} V${y - 34} C${x + 19},${y - 32} ${x + 20},${y - 26} ${x + 20},${y - 20} V${y - 5} C${x + 20},${y - 1} ${x + 17},${y} ${x + 13},${y} H${x - 13} C${x - 17},${y} ${x - 20},${y - 1} ${x - 20},${y - 5} V${y - 20} C${x - 20},${y - 26} ${x - 19},${y - 32} ${x - 12},${y - 34}Z" fill="#d6e4e3" ${S(2)}/>` +
        mint(-10, -7, 5.4, "#b85a4a") + wrap(4, -6, "#d4a843", -12) + mint(12, -9, 4.6, "#7d8f55") + wrap(-8, -18, "#8a5a7a", 20) + mint(5, -19, 5, "#4f6688") + wrap(13, -21, "#c98478", 60) + mint(-12, -27, 4, "#c47a52") +
        `<path d="M${x - 15},${y - 28} C${x - 16},${y - 20} ${x - 16},${y - 12} ${x - 15},${y - 6}" fill="none" stroke="#fffaf0" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>` +
        `<rect x="${x - 14}" y="${y - 44}" width="28" height="7" rx="2.6" fill="#b85a4a" ${S(1.8)}/><rect x="${x - 4}" y="${y - 48}" width="8" height="5" rx="2" fill="#b85a4a" ${S(1.6)}/>` +
        `<path d="M${x - 12},${y - 37} C${x - 16},${y - 33} ${x - 20},${y - 33} ${x - 22},${y - 30}" fill="none" stroke="${C.soft}" stroke-width="1.2"/><rect x="${x - 30}" y="${y - 31}" width="12" height="8" rx="1.6" fill="#f5ecd6" ${S(1.3)} transform="rotate(-10 ${x - 24} ${y - 27})"/>`;
    }
    if (id === "goldfish") {   // a tied water bag (the fair kind): the knot and ribbon on top, a little goldfish swimming
      return `<ellipse cx="${x}" cy="${y}" rx="15" ry="2" fill="#5a3e2a" opacity=".2"/>` +
        `<path d="M${x - 4},${y - 34} C${x - 14},${y - 30} ${x - 20},${y - 14} ${x - 16},${y - 5} C${x - 13},${y + 1} ${x + 13},${y + 1} ${x + 16},${y - 5} C${x + 20},${y - 14} ${x + 14},${y - 30} ${x + 4},${y - 34}Z" fill="#d6e4e3" ${S(2)}/>` +
        `<path d="M${x - 17},${y - 16} C${x - 8},${y - 19} ${x + 8},${y - 14} ${x + 17},${y - 16} C${x + 18},${y - 8} ${x + 14},${y - 2} ${x},${y - 1} C${x - 14},${y - 2} ${x - 18},${y - 8} ${x - 17},${y - 16}Z" fill="#a9c6cf"/>` +
        `<g class="${live}fr-swim"><path d="M${x - 7},${y - 9} C${x - 5},${y - 14} ${x + 4},${y - 14} ${x + 6},${y - 9} C${x + 4},${y - 5} ${x - 5},${y - 5} ${x - 7},${y - 9}Z M${x + 5},${y - 9} L${x + 11},${y - 13} L${x + 10},${y - 5}Z" fill="#d98a4a" ${S(1.4)}/><circle cx="${x - 3.6}" cy="${y - 10}" r="1.1" fill="${INK}"/></g>` +
        `<path d="M${x - 11},${y - 24} C${x - 12},${y - 18} ${x - 12},${y - 12} ${x - 10},${y - 8}" fill="none" stroke="#fffaf0" stroke-width="2" stroke-linecap="round" opacity=".8"/>` +
        `<path d="M${x - 4},${y - 34} L${x - 2.6},${y - 40} H${x + 2.6} L${x + 4},${y - 34}Z" fill="#d6e4e3" ${S(1.6)}/>` +
        `<path d="M${x},${y - 38} C${x - 7},${y - 44} ${x - 11},${y - 39} ${x - 6},${y - 36}Z M${x},${y - 38} C${x + 7},${y - 44} ${x + 11},${y - 39} ${x + 6},${y - 36}Z" fill="#b85a4a" ${S(1.3)}/><path d="M${x - 1},${y - 38} l-4,8 M${x + 1},${y - 38} l4,8" stroke="#b85a4a" stroke-width="1.8" stroke-linecap="round"/><circle cx="${x}" cy="${y - 38}" r="2" fill="#b85a4a" ${S(1.2)}/>`;
    }
    if (id === "kart") {   // a little wind-up racing kart: a seat, a steering wheel, big rear wheels, a number roundel
      const wh = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#4a4a48" ${S(1.8)}/><circle cx="${cx}" cy="${cy}" r="${r * .45}" fill="#c9a050" ${S(1.2)}/>`;
      return `<ellipse cx="${x}" cy="${y}" rx="24" ry="2" fill="#5a3e2a" opacity=".2"/>` +
        `<path d="M${x - 24},${y - 9} C${x - 24},${y - 16} ${x - 19},${y - 18} ${x - 12},${y - 18} H${x + 4} L${x + 12},${y - 13} H${x + 22} C${x + 25},${y - 13} ${x + 26},${y - 10} ${x + 25},${y - 7} L${x + 22},${y - 5} H${x - 22}Z" fill="#b85a4a" ${S(2)}/>` +
        `<path d="M${x - 12},${y - 18} C${x - 14},${y - 26} ${x - 10},${y - 30} ${x - 5},${y - 30} C${x - 3},${y - 25} ${x - 3},${y - 21} ${x - 4},${y - 18}Z" fill="#7d97b5" ${S(1.6)}/>` +
        `<path d="M${x + 2},${y - 18} L${x + 6},${y - 26}" ${S(1.8)}/><ellipse cx="${x + 6.5}" cy="${y - 27}" rx="4.6" ry="1.8" transform="rotate(-25 ${x + 6.5} ${y - 27})" fill="none" ${S(1.8)}/>` +
        `<circle cx="${x - 13}" cy="${y - 11}" r="4" fill="#f5ecd6" ${S(1.2)}/><path d="M${x - 13.6},${y - 13} l1,-.6 v4" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>` +
        `<path d="M${x - 21},${y - 12} C${x - 10},${y - 13} ${x + 8},${y - 12} ${x + 23},${y - 10}" fill="none" stroke="#efe4cc" stroke-width="2.2" stroke-linecap="round"/>` +
        `<path d="M${x - 20},${y - 15} C${x - 18},${y - 17} ${x - 15},${y - 17.4} ${x - 12},${y - 17.4}" fill="none" stroke="#e0a090" stroke-width="1.6" stroke-linecap="round"/>` +
        `<path d="M${x - 22},${y - 7} H${x + 22}" stroke="#8a3e32" stroke-width="1.4" opacity=".7"/>` +
        `<rect x="${x - 29}" y="${y - 12}" width="6" height="3.6" rx="1.4" fill="#8f8270" ${S(1.2)}/>` +
        wh(x - 14, y - 6, 6.6) + wh(x + 16, y - 5, 5.2);
    }
    if (id === "globe") {   // a snow globe: a cottage and a fir tree on a snowy mound, flakes as little stars, a turned wooden base
      return `<ellipse cx="${x}" cy="${y}" rx="18" ry="2" fill="#5a3e2a" opacity=".2"/><circle cx="${x}" cy="${y - 27}" r="17" fill="#cfe3e6" ${S(2.2)}/>` +
        `<path d="M${x - 15},${y - 19} C${x - 8},${y - 25} ${x + 8},${y - 25} ${x + 15},${y - 19} A17,17 0 0 1 ${x - 15},${y - 19}Z" fill="#f5ecd6"/>` +
        `<path d="M${x - 9},${y - 23} V${y - 31} L${x - 3},${y - 37} L${x + 3},${y - 31} V${y - 23}Z" fill="#c48e58" ${S(1.3)}/><path d="M${x - 10.5},${y - 30} L${x - 3},${y - 38.5} L${x + 4.5},${y - 30}" fill="none" stroke="#b85a4a" stroke-width="2.4" stroke-linejoin="round"/><rect x="${x - 4.6}" y="${y - 29}" width="3.2" height="3.2" fill="#e6cc96"/>` +
        `<path d="M${x + 9},${y - 22} V${y - 24} M${x + 9},${y - 37} L${x + 4},${y - 28} H${x + 14}Z M${x + 9},${y - 33} L${x + 3.6},${y - 24} H${x + 14.4}Z" fill="#5d8a50" stroke="#5d8a50" stroke-width="1"/>` +
        [[-10, -36], [6, -40], [12, -31], [-12, -28]].map(([a, b]) => `<path d="M${x + a},${y + b - 2.2} V${y + b + 2.2} M${x + a - 2.2},${y + b} H${x + a + 2.2}" stroke="#fffaf0" stroke-width="1.2" stroke-linecap="round"/>`).join("") +
        `<path d="M${x - 10},${y - 39} C${x - 6},${y - 43} ${x - 1},${y - 44} ${x + 3},${y - 43}" fill="none" stroke="#fffaf0" stroke-width="2" stroke-linecap="round" opacity=".8"/><circle cx="${x}" cy="${y - 27}" r="17" fill="none" ${S(2.2)}/>` +
        `<path d="M${x - 15},${y} L${x - 12},${y - 11} H${x + 12} L${x + 15},${y}Z" fill="#8a5a3a" ${S(2)}/><rect x="${x - 13}" y="${y - 13}" width="26" height="4" rx="1.6" fill="#c9a050" ${S(1.3)}/><path d="M${x - 13.6},${y - 5} H${x + 13.6}" stroke="#74482d" stroke-width="1.4"/>`;
    }
    if (id === "horse") {   // a hobby horse: a carved head with a mane, a bridle and a brass rein ring, on a pole with a little wheel
      return `<ellipse cx="${x + 6}" cy="${y}" rx="16" ry="2" fill="#5a3e2a" opacity=".2"/>` +
        `<path d="M${x + 16},${y - 5} L${x - 2},${y - 36}" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M${x + 16},${y - 5} L${x - 2},${y - 36}" stroke="${C.wood}" stroke-width="2.6" stroke-linecap="round"/>` +
        `<circle cx="${x + 17}" cy="${y - 4.6}" r="4.4" fill="#8a5a3a" ${S(1.6)}/><circle cx="${x + 17}" cy="${y - 4.6}" r="1.4" fill="#c9a050"/>` +
        `<g transform="translate(${x - 3} ${y - 38})"><path d="M-7,10 C-11,1 -8,-11 2,-14 C6,-15 9,-13 11,-10 L18,-3 C20,0 18,3 15,3 L9,2 C8,7 4,11 -1,12Z" fill="#efe4cc" ${S(1.8)}/>` +
        `<path d="M-7,10 C-14,4 -15,-6 -9,-13 C-6,-16 -2,-16 2,-14 C-3,-10 -6,-3 -4,6 Z" fill="#b8643e" ${S(1.6)}/><path d="M-9,-6 c2,-2 4,-2 5,0 M-10,1 c2,-2 4,-2 5,0" fill="none" stroke="#8f4a2c" stroke-width="1.2" stroke-linecap="round"/>` +
        `<path d="M1,-14 L1,-20 L5,-14Z" fill="#efe4cc" ${S(1.4)}/><ellipse cx="7" cy="-7" rx="1.3" ry="1.8" fill="${INK}"/><ellipse cx="15.5" cy="-.5" rx="1" ry="1.3" fill="#8f8270"/>` +
        `<path d="M4,-11 C6,-4 9,1 11,2 M4,-11 L13,-6" fill="none" stroke="#b85a4a" stroke-width="2" stroke-linecap="round"/><circle cx="10.6" cy="1.6" r="2.2" fill="none" stroke="#c9a050" stroke-width="1.5"/></g>`;
    }
    return "";
  }
  function prize(id, x, y, api) {
    const live = api && !api.reduced ? "rm-anim " : "";
    const p2 = prize2(id, x, y, live); if (p2) return p2;
    if (id === "pins") return pinArt(x - 17, y, 1) + pinArt(x - 3, y, 1) + `<circle cx="${x + 17}" cy="${y - 11}" r="11" fill="#83a4c3" ${S(2.2)}/><circle cx="${x + 14}" cy="${y - 15}" r="1.9" fill="${INK}"/><circle cx="${x + 19}" cy="${y - 16}" r="1.9" fill="${INK}"/><circle cx="${x + 17}" cy="${y - 10}" r="1.9" fill="${INK}"/>`;
    if (id === "goldfish") return `<path d="M${x - 15},${y - 32} C${x - 24},${y - 18} ${x - 20},${y} ${x},${y} C${x + 20},${y} ${x + 24},${y - 18} ${x + 15},${y - 32}Z" fill="#b9d2e8" ${S(2.2)}/><path d="M${x - 19},${y - 22} C${x - 8},${y - 25} ${x + 8},${y - 19} ${x + 19},${y - 22} C${x + 20},${y - 10} ${x + 12},${y - 2} ${x},${y - 2} C${x - 12},${y - 2} ${x - 20},${y - 10} ${x - 19},${y - 22}Z" fill="#98b9d3"/>` +
      `<g class="${live}fr-swim"><path d="M${x - 8},${y - 12} C${x - 6},${y - 19} ${x + 6},${y - 19} ${x + 8},${y - 12} C${x + 6},${y - 6} ${x - 6},${y - 6} ${x - 8},${y - 12}Z M${x + 7},${y - 12} L${x + 14},${y - 17} L${x + 13},${y - 7}Z" fill="#ca935f" ${S(1.8)}/><circle cx="${x - 3.6}" cy="${y - 13.4}" r="1.4" fill="${INK}"/></g>` +
      `<path d="M${x - 15},${y - 32} L${x - 6},${y - 38} H${x + 6} L${x + 15},${y - 32}" fill="none" ${S(2.2)}/><path d="M${x - 6},${y - 38} C${x - 12},${y - 44} ${x - 6},${y - 48} ${x},${y - 40} C${x + 6},${y - 48} ${x + 12},${y - 44} ${x + 6},${y - 38}Z" fill="#d78a86" ${S(1.8)}/>`;
    // (picky run2: "two flat pinwheels in a plain pink pot; reads as flowers") three folded paper pinwheels, each blade
    // a lit face and a shaded fold, a brass pin, on striped wooden sticks standing in a turned wooden stand
    if (id === "pinwheels") { const pw = (cx, cy, r, a, b, d) => `<path d="M${cx},${cy} V${y - 11}" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M${cx},${cy} V${y - 11}" stroke="${C.woodLight}" stroke-width="1.8" stroke-linecap="round"/>` +
        `<g class="${live}fr-spin" style="transform-origin:${cx}px ${cy}px;animation-delay:${d}s">` + [0, 1, 2, 3].map((i) => `<g transform="rotate(${i * 90} ${cx} ${cy})"><path d="M${cx},${cy} L${cx},${f1(cy - r)} Q${f1(cx + r * .8)},${f1(cy - r * .9)} ${f1(cx + r * .72)},${f1(cy - r * .3)}Z" fill="${i % 2 ? a : b}" ${S(1.6)}/>` +
        `<path d="M${cx},${cy} L${f1(cx + r * .72)},${f1(cy - r * .3)} L${f1(cx + r * .3)},${f1(cy - r * .55)}Z" fill="#3a2a1a" opacity=".16"/></g>`).join("") + `</g><circle cx="${cx}" cy="${cy}" r="2.6" fill="${GOLD}" ${S(1.4)}/>`;
      return pw(x - 12, y - 44, 12, "#c98478", "#efe4cc", 0) + pw(x + 11, y - 38, 11, "#7d97b5", "#d4a843", -1) + pw(x, y - 26, 9, "#7d8f55", "#efe4cc", -.5) +
        `<rect x="${x - 19}" y="${y - 10}" width="38" height="10" rx="2" fill="${C.wood}" ${S(2)}/><path d="M${x - 17},${y - 6.4} H${x + 17}" stroke="${C.woodDark}" stroke-width="1.2"/><rect x="${x - 19}" y="${y - 12}" width="38" height="3.4" rx="1.4" fill="${C.woodLight}" ${S(1.4)}/>` +
        `<path d="M${x - 24},${y - 3} h5 M${x + 19},${y - 3} h5" stroke="none"/>`; }
    if (id === "duckies") { const dk = (cx, k) => `<path d="M${cx - 11 * k},${y} C${cx - 14 * k},${y - 10 * k} ${cx - 8 * k},${y - 14 * k} ${cx - 2 * k},${y - 12 * k} C${cx - 6 * k},${y - 26 * k} ${cx + 10 * k},${y - 26 * k} ${cx + 6 * k},${y - 12 * k} C${cx + 14 * k},${y - 12 * k} ${cx + 14 * k},${y} ${cx + 6 * k},${y}Z" fill="#cfb670" ${S(2)}/>` +
      `<path d="M${cx + 7 * k},${y - 19 * k} l${7 * k},${1.6 * k} l${-6 * k},${3 * k}Z" fill="#ca935f" ${S(1.4)}/><circle cx="${cx + 3.6 * k}" cy="${y - 19.6 * k}" r="${1.5 * k}" fill="${INK}"/>`;
      return dk(x + 14, .7) + dk(x - 6, 1.15); }
    if (id === "candy") return `<path d="M${x - 16},${y - 36} H${x + 16} C${x + 21},${y - 30} ${x + 21},${y - 4} ${x + 16},${y} H${x - 16} C${x - 21},${y - 4} ${x - 21},${y - 30} ${x - 16},${y - 36}Z" fill="#b9d2e8" ${S(2.2)}/>` +
      [[-8, -8, "#c98478"], [5, -8, "#d4a843"], [12, -17, "#7d8f55"], [-5, -19, "#7d97b5"], [8, -26, "#8a5a7a"], [-11, -28, "#d4a843"]].map(([a, b, f], i) => `<g transform="rotate(${[-20, 15, 70, -35, 10, 40][i]} ${x + a} ${y + b})"><path d="M${x + a - 10},${y + b - 3} L${x + a - 5},${y + b} L${x + a - 10},${y + b + 3}Z M${x + a + 10},${y + b - 3} L${x + a + 5},${y + b} L${x + a + 10},${y + b + 3}Z" fill="${f}" ${S(1.2)}/><ellipse cx="${x + a}" cy="${y + b}" rx="5.6" ry="4" fill="${f}" ${S(1.4)}/></g>`).join("") +
      `<rect x="${x - 18}" y="${y - 44}" width="36" height="9" rx="3" fill="#d78a86" ${S(2)}/>`;
    if (id === "kart") return `<path d="M${x - 6},${y - 20} C${x - 8},${y - 32} ${x + 2},${y - 34} ${x + 2},${y - 20}Z" fill="#c4a64d" ${S(2)}/><path d="M${x - 22},${y - 8} C${x - 22},${y - 18} ${x - 14},${y - 20} ${x - 6},${y - 20} H${x + 10} C${x + 18},${y - 20} ${x + 24},${y - 14} ${x + 24},${y - 8}Z" fill="#ac4e5d" ${S(2.2)}/>` +
      `<circle cx="${x - 13}" cy="${y - 7}" r="7" fill="#554c54" ${S(2)}/><circle cx="${x + 14}" cy="${y - 6}" r="6" fill="#554c54" ${S(2)}/><circle cx="${x - 13}" cy="${y - 7}" r="2.6" fill="#c4a64d"/><circle cx="${x + 14}" cy="${y - 6}" r="2.2" fill="#c4a64d"/>` +
      `<circle cx="${x + 5}" cy="${y - 14}" r="4" fill="#e9ddbe" ${S(1.4)}/>`;
    // the bottom shelf
    if (id === "balls") return ball(x - 13, y - 11, 11, "#c67b6e") + ball(x + 13, y - 11, 11, "#d1b574") + ball(x, y - 30, 11, "#68aaa5");
    // (picky run2: "flat silhouettes") a turned peg with a knob on a round base, rings stacked on it, each with a lit edge
    if (id === "rings") return `<ellipse cx="${x}" cy="${y}" rx="18" ry="2" fill="#5a3e2a" opacity=".2"/><path d="M${x - 15},${y} L${x - 13},${y - 6} H${x + 13} L${x + 15},${y}Z" fill="${C.woodDark}" ${S(1.6)}/><rect x="${x - 15}" y="${y - 8}" width="30" height="3.4" rx="1.6" fill="${C.wood}" ${S(1.3)}/>` +
      `<rect x="${x - 3}" y="${y - 46}" width="6" height="40" rx="3" fill="${C.wood}" ${S(2)}/><circle cx="${x}" cy="${y - 48}" r="4.4" fill="${C.woodDark}" ${S(1.6)}/><path d="M${x - 1.6},${y - 50} a2,2 0 0 1 2.4,-1" fill="none" stroke="#d8a874" stroke-width="1.2" stroke-linecap="round"/>` +
      [["#c98478", 12], ["#d4a843", 20], ["#7d97b5", 28]].map(([f, d]) => `<ellipse cx="${x}" cy="${y - d}" rx="${15 - d * .2}" ry="4.4" fill="none" stroke="${INK}" stroke-width="7"/><ellipse cx="${x}" cy="${y - d}" rx="${15 - d * .2}" ry="4.4" fill="none" stroke="${f}" stroke-width="3.8"/>` +
        `<path d="M${f1(x - (15 - d * .2) * .8)},${f1(y - d - 2.4)} Q${x},${f1(y - d - 5.2)} ${f1(x + (15 - d * .2) * .5)},${f1(y - d - 3.8)}" fill="none" stroke="#f5ecd6" stroke-width="1.1" stroke-linecap="round" opacity=".8"/>`).join("");
    if (id === "globe") return `<circle cx="${x}" cy="${y - 27}" r="18" fill="#b0cde5" ${S(2.4)}/>` +
      `<path d="M${x - 13},${y - 15} A14,5 0 0 0 ${x + 13},${y - 15} A18,18 0 0 1 ${x - 13},${y - 15}Z" fill="#e9ddbe"/><path d="M${x},${y - 36} L${x - 10},${y - 28} H${x + 10}Z" fill="#d78a86" ${S(1.6)}/><rect x="${x - 7}" y="${y - 28}" width="14" height="12" fill="#e4d1ad" ${S(1.6)}/>` +
      `<circle cx="${x - 9}" cy="${y - 37}" r="1.8" fill="#e9ddbe"/><circle cx="${x + 10}" cy="${y - 32}" r="1.8" fill="#e9ddbe"/><circle cx="${x + 5}" cy="${y - 41}" r="1.8" fill="#e9ddbe"/>` +
      `<path d="M${x - 17},${y} L${x - 13},${y - 11} H${x + 13} L${x + 17},${y}Z" fill="#bf7871" ${S(2.2)}/>`;
    // (picky run2: "two plain cones") two turned wooden spinning tops: a round shoulder, painted bands, the underside in
    // shade, a steel tip, a knob handle, a shine
    if (id === "tops") { const tp = (cx, a, b, d) => `<g class="${live}fr-top" style="transform-origin:${cx}px ${y}px;animation-delay:${d}s">` +
        `<path d="M${cx},${y} L${cx - 14},${y - 15} C${cx - 16},${y - 25} ${cx + 16},${y - 25} ${cx + 14},${y - 15}Z" fill="${a}" ${S(2.2)}/>` +
        `<path d="M${cx},${y} L${cx - 14},${y - 15} C${cx - 6},${y - 12} ${cx + 6},${y - 12} ${cx + 14},${y - 15}Z" fill="#3a2a1a" opacity=".18"/>` +
        `<path d="M${cx - 14.6},${y - 18} C${cx - 5},${y - 15} ${cx + 5},${y - 15} ${cx + 14.6},${y - 18}" fill="none" stroke="${b}" stroke-width="3.4"/><path d="M${cx - 9},${y - 10} C${cx - 3},${y - 8.4} ${cx + 3},${y - 8.4} ${cx + 9},${y - 10}" fill="none" stroke="${b}" stroke-width="2"/>` +
        `<path d="M${cx - 10},${y - 21} C${cx - 7},${y - 23.4} ${cx - 3},${y - 24} ${cx},${y - 24}" fill="none" stroke="#fffaf0" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>` +
        `<rect x="${cx - 2.4}" y="${y - 32}" width="4.8" height="10" rx="2" fill="${C.wood}" ${S(1.6)}/><circle cx="${cx}" cy="${y - 33}" r="3.4" fill="${C.woodDark}" ${S(1.4)}/><path d="M${cx - 1.4},${y - 1.6} L${cx},${y + 1} L${cx + 1.4},${y - 1.6}" fill="#8f8270" ${S(.9)}/></g>`;
      return tp(x - 13, "#7d97b5", "#d4a843", 0) + tp(x + 13, "#c98478", "#efe4cc", -.8); }
    // a hobby horse: a little carousel-horse head on a stick, leaning on the stall
    return `<path d="M${x + 14},${y - 2} L${x - 2},${y - 38}" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="M${x + 14},${y - 2} L${x - 2},${y - 38}" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>` +
      `<g transform="translate(${x - 4} ${y - 34})"><path d="M-6,8 C-10,-2 -6,-14 4,-16 L15,-8 C17,-5 15,-2 12,-2 L7,-2 C7,5 5,10 1,12Z" fill="#e9ddbe" ${S(2)}/><path d="M-6,8 C-14,2 -14,-10 -6,-16 C-4,-18 0,-18 4,-16 C-2,-12 -4,-4 -2,4Z" fill="#d79586" ${S(2)}/><circle cx="6" cy="-9" r="1.5" fill="${INK}"/><path d="M1,-16 L2,-22 L5.6,-16Z" fill="#e9ddbe" ${S(1.6)}/><path d="M7,-2 L12,-2" stroke="#bf7871" stroke-width="2.4"/></g>`;
  }

  // the treat cart in its paint (the wheels stand on the floor at y 585)
  function cartArt(c) {
    const motif = (x, y) => c.motif === "hearts" ? `<path d="${heartPath(x, y, 1.2)}" fill="#b85a4a" ${S(1.8)}/>` : c.motif === "clouds" ? `<path d="M${x - 12},${y + 5} c0,-6 8,-8 11,-4 c2,-6 13,-5 13,1 c5,0 5,6 0,6 h-22 c-5,0 -5,-3 -2,-3z" fill="#e9ddbe" ${S(1.8)}/>` :
      c.motif === "flowers" ? [0, 1, 2, 3, 4].map((i) => { const a = i * 72 * Math.PI / 180; return `<circle cx="${(x + 6 * Math.sin(a)).toFixed(1)}" cy="${(y - 6 * Math.cos(a)).toFixed(1)}" r="4.4" fill="#e9ddbe" ${S(1.4)}/>`; }).join("") + `<circle cx="${x}" cy="${y}" r="3.6" fill="#ca935f" ${S(1.4)}/>` :
      c.motif === "carved" ? `<path d="M${x - 14},${y + 2} C${x - 8},${y - 9} ${x - 2},${y + 8} ${x + 4},${y - 3} C${x + 8},${y - 10} ${x + 14},${y - 2} ${x + 12},${y + 5}" fill="none" stroke="${C.woodDark}" stroke-width="3" stroke-linecap="round"/><circle cx="${x - 14}" cy="${y + 2}" r="2.8" fill="${C.woodDark}"/>` :
      `<path d="${starPath(x, y, 10)}" fill="#d7c186" ${S(1.8)}/>`;
    return `<path d="M146,500 L170,478" fill="none" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/><path d="M146,500 L170,478" fill="none" stroke="${C.wood}" stroke-width="3.6" stroke-linecap="round"/><rect x="163" y="470" width="16" height="9" rx="4" fill="#b8643e" ${S(2)} transform="rotate(-42 171 474)"/>` +
      `<rect x="26" y="490" width="120" height="66" rx="8" fill="${c.body}" ${S(2.4)}/><path d="M30,494 V552" stroke="#fffaf0" stroke-width="2" opacity=".3"/>` +
      (c.motif === "carved" ? `<path d="M28,497 C50,495 60,499 84,496 C108,493 124,498 144,496 M28,549 C52,547 70,551 92,548 C112,546 128,550 144,548" fill="none" stroke="#8a5a3a" stroke-width="1.4"/>` : "") + `<rect x="34" y="500" width="104" height="44" rx="6" fill="${c.panel}" ${S(2)}/>` +
      `<rect x="39" y="505" width="94" height="34" rx="4" fill="none" stroke="#c9a050" stroke-width="2"/><rect x="42" y="508" width="88" height="28" rx="3" fill="none" stroke="#c9a050" stroke-width="1" opacity=".7"/>` +
      `<text x="86" y="527" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="13" font-weight="700" letter-spacing="1.5" fill="${c.body}">TREATS</text>` +
      `<g transform="translate(49 512) scale(.45)">${motif(0, 0)}</g><g transform="translate(123 512) scale(.45)">${motif(0, 0)}</g><g transform="translate(49 532) scale(.45)">${motif(0, 0)}</g><g transform="translate(123 532) scale(.45)">${motif(0, 0)}</g>` +
      `<path d="M28,554 Q42,566 56,554 Q70,566 86,554 Q100,566 114,554 Q128,566 144,554 V556 H28Z" fill="${c.trim}" ${S(2)}/>` +
      `<rect x="20" y="482" width="132" height="12" rx="5" fill="${C.wood}" ${S(2.4)}/><path d="M42,486 c-7,-6 -13,-2 -11,2 c2,4 7,2 11,-2Z M42,486 c7,-6 13,-2 11,2 c-2,4 -7,2 -11,-2Z" fill="#b85a4a" ${S(1.4)}/><path d="M41,487 l-4,8 M43,487 l4,8" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M41,487 l-4,8 M43,487 l4,8" stroke="#b85a4a" stroke-width="1.8" stroke-linecap="round"/><circle cx="42" cy="486" r="2.4" fill="#8f4a2c" ${S(1.2)}/>` +
      `<rect x="44" y="565" width="84" height="6" rx="3" fill="#5a3e2a" ${S(1.6)}/><path d="M36,556 Q48,562 48,566 Q48,562 60,556 M112,556 Q124,562 124,566 Q124,562 136,556" fill="none" stroke="#5a3e2a" stroke-width="2.6" stroke-linecap="round"/>` +
      [42, 70, 100, 128].map((tx) => `<path d="M${tx},563 c-2.4,3 -2.4,6 0,7.4 c2.4,-1.4 2.4,-4.4 0,-7.4Z" fill="#c9a050" ${S(1)}/>`).join("") +
      [48, 124].map((wx) => `<circle cx="${wx}" cy="568" r="17" fill="#8a5a3a" ${S(2.2)}/><circle cx="${wx}" cy="568" r="13" fill="${c.trim}" ${S(1.4)}/>` +
        Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${wx},568 L${(wx + Math.cos(a) * 12.5).toFixed(1)},${(568 + Math.sin(a) * 12.5).toFixed(1)}" stroke="#8a5a3a" stroke-width="2.2" stroke-linecap="round"/>`; }).join("") +
        `<circle cx="${wx}" cy="568" r="4.6" fill="#c9a050" ${S(1.6)}/><circle cx="${wx}" cy="568" r="1.6" fill="#8a5a3a"/>`).join("");
  }

  // a treat (its middle at x, sitting on y)
  function treat(id, x, y, k = 1) {
    const g = (s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
    if (id === "candyfloss") return g(`<path d="M-7,-25 L0,0 L7,-25Z" fill="#efe4cc" ${S(1.8)}/><path d="M-6.4,-22.6 L5.6,-25 L4.8,-21.6 L-5.4,-19.2Z M-4.2,-14.6 L3.8,-16.2 L3,-12.8 L-3.4,-11.4Z M-2.2,-6.8 L2,-7.6 L1.4,-4.6 L-1.4,-4.2Z" fill="#b85a4a"/>` +
      `<path d="M-19,-30 C-26,-34 -26,-46 -17,-48 C-18,-58 -6,-62 0,-55 C5,-63 18,-60 17,-50 C26,-48 26,-35 18,-31 C12,-24 -12,-24 -19,-30Z" fill="#d9a0b0" ${S(1.8)}/>` +
      `<path d="M-16,-35 C-20,-41 -15,-47 -9,-45 C-8,-53 2,-55 5,-48 C11,-52 17,-46 13,-40 C9,-34 -10,-30 -16,-35Z" fill="#e8bcc8"/>` +
      `<path d="M-6,-50 C-3,-54 3,-54 5,-50 M-14,-38 C-11,-41 -7,-41 -5,-38 M6,-38 C9,-42 13,-41 14,-37" fill="none" stroke="#f5dde3" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M-12,-28 C-6,-26 6,-26 12,-28" fill="none" stroke="#c98a9c" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M18,-44 C23,-46 26,-43 24,-40 M-19,-46 C-24,-49 -27,-45 -25,-42 M3,-58 C5,-62 9,-62 10,-59" fill="none" stroke="#d9a0b0" stroke-width="1.4" stroke-linecap="round"/>`);
    // (strict Mr. Picky) a candy apple: a glossy red candy shell with a gleam, the shell's puddle on a square of wax paper,
    // a wooden stick, a few chopped nuts stuck at the bottom
    if (id === "apple") return g(`<path d="M-20,-1 L-14,-7 H16 L21,-2 Z" fill="#efe4cc" ${S(1.4)}/>` +
      `<path d="M-15,-6 C-16,-10 -6,-12 0,-11 C8,-12 17,-10 15,-5 C10,-3 -10,-3 -15,-6Z" fill="#a8423a" ${S(1.6)}/>` +
      `<path d="M0,-34 L1,-60" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M0,-34 L1,-60" stroke="#c4a27a" stroke-width="2.8" stroke-linecap="round"/>` +
      `<path d="M0,-33 C-9,-40 -22,-35 -21,-21 C-20,-10 -10,-5 0,-7 C10,-5 20,-10 21,-21 C22,-35 9,-40 0,-33Z" fill="#b84a40" ${S(2.2)}/>` +
      `<path d="M-20,-17 C-15,-11 -6,-8 0,-8.5 C6,-8 15,-11 20,-17 C19,-11 12,-6 0,-7 C-12,-6 -19,-11 -20,-17Z" fill="#9a3a33"/>` +
      `<path d="M-13,-31 C-11,-34 -7,-35 -4,-34" fill="none" stroke="#fffaf0" stroke-width="2.6" stroke-linecap="round"/><path d="M-16,-24 l.4,2" stroke="#fffaf0" stroke-width="2.2" stroke-linecap="round"/>` +
      [[-10, -10], [-4, -8.6], [3, -8.4], [10, -9.6]].map(([a, b]) => `<path d="M${a - 1.6},${b} l1.6,-1.8 1.8,1.4 -1.2,1.6Z" fill="#d8a874"/>`).join(""));
    // (Jaime: "the popcorn is being cut off by the outline of the popcorn holder") popcorn: a striped paper box with a
    // rolled rim and a star label, and the popcorn heaped ABOVE the rim, drawn in front of it, a few pieces spilling
    if (id === "popcorn") {
      let box = `<path d="M-15,-30 L-11,0 H11 L15,-30Z" fill="#f5ecd6"/>`;
      [1, 3].forEach((i) => { box += `<path d="M${-15 + 6 * i},-30 L${-11 + 4.4 * i},0 H${-6.6 + 4.4 * i} L${-9 + 6 * i},-30Z" fill="#b85a4a"/>`; });
      box += `<path d="M-15,-30 L-11,0 H11 L15,-30Z" fill="none" ${S(2)}/>`;
      const k1 = (a, b, f, r = 1) => `<path d="M${a - 5 * r},${b + 1 * r} c${-1 * r},${-4 * r} ${2 * r},${-7 * r} ${5 * r},${-6 * r} c${1 * r},${-3 * r} ${6 * r},${-3 * r} ${6 * r},${1 * r} c${3 * r},${1 * r} ${3 * r},${5 * r} 0,${6 * r} c${-1 * r},${3 * r} ${-5 * r},${4 * r} ${-7 * r},${2 * r} c${-3 * r},${1 * r} ${-5 * r},${-1 * r} ${-4 * r},${-3 * r}Z" fill="${f}" ${S(1.4)}/>`;
      const heap = [[-12, -33], [-5, -35], [3, -34], [11, -33], [-9, -40], [0, -42], [8, -40], [-3, -47], [5, -47]];
      return g(box + `<circle cx="0" cy="-14" r="6" fill="#f5ecd6" ${S(1.4)}/><path d="M0,-18.4 l1.3,2.7 3,.4 -2.2,2 .5,3 -2.6,-1.4 -2.6,1.4 .5,-3 -2.2,-2 3,-.4Z" fill="#d4a843"/>` +
        heap.map(([a, b], i) => k1(a, b, i % 3 ? "#f5ecd6" : "#efd9a6")).join("") +
        `<rect x="-16.5" y="-32" width="33" height="5" rx="2.4" fill="#efe4cc" ${S(1.6)}/>` +
        [[-14, -30], [13, -30]].map(([a, b], i) => k1(a, b, i ? "#efd9a6" : "#f5ecd6", .8)).join("") + k1(-20, -2, "#f5ecd6", .7));
    }
    // a soft pretzel on a square of parchment (picky run2: "the loops are filled in... a lumpy bun"): a fat glossy rope
    // with two open loops you can see through, the twist in the middle and its ends pressed onto the belly, a lighter
    // baked sheen along the top of the rope, a darker underside, coarse salt
    if (id === "pretzel") {
      const P = "M0,-21 C-5,-30 -10,-40 -17,-40 C-26,-40 -29,-29 -24,-21 C-19,-12 -9,-8 0,-8 C9,-8 19,-12 24,-21 C29,-29 26,-40 17,-40 C10,-40 5,-30 0,-21";
      const T = "M-4,-17 C-7,-14 -10,-12 -13,-10.6 M4,-17 C7,-14 10,-12 13,-10.6";
      return g(`<path d="M-27,0 L-23,-6 H25 L29,0Z" fill="#efe4cc" ${S(1.4)}/><path d="M-21,-3 H21" stroke="#d8c7a4" stroke-width="1"/>` +
        `<path d="${P} ${T}" fill="none" stroke="${INK}" stroke-width="10.4" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="${P} ${T}" fill="none" stroke="#a0662f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="M-22,-19 C-17,-11 -8,-9.4 0,-9.4 C8,-9.4 17,-11 22,-19" fill="none" stroke="#7e4c26" stroke-width="2.4" stroke-linecap="round"/>` +
        `<path d="M-25,-28 C-25,-35 -21,-38.4 -17,-38.4 M15,-38.4 C20,-38.4 24,-35 25,-29 M-11,-35 C-8,-31 -5,-27 -2,-23" fill="none" stroke="#c98e4e" stroke-width="2" stroke-linecap="round"/>` +
        [[-20, -34, 20], [-24, -24, -30], [17, -36, 60], [23, -25, 10], [-9, -12, -50], [9, -12, 40], [-6, -27, 15], [6, -28, -20], [0, -10, 0]].map(([a, b, r]) => `<rect x="${a - 1.5}" y="${b - .9}" width="3" height="1.8" rx=".6" fill="#f5ecd6" transform="rotate(${r} ${a} ${b})"/>`).join(""));
    }
    // a snow cone: a paper cone with its fold, a domed scoop of shaved ice in two syrups that drip over the rim, a spoon straw
    if (id === "snowcone") return g(`<path d="M-13,-24 L0,0 L13,-24Z" fill="#efe4cc" ${S(2.2)}/><path d="M-4,-24 L0,0" stroke="#d8c7a4" stroke-width="1.6"/><path d="M-6,-24 C-5,-17 -3,-9 -1,-3" fill="none" stroke="#d8c7a4" stroke-width="1"/>` +
      `<path d="M2,-40 L9,-62" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M2,-40 L9,-62" stroke="#c98478" stroke-width="2.2" stroke-linecap="round"/><path d="M7.4,-58 l4,-1.4" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>` +
      `<path d="M-15,-24 C-18,-30 -15,-35 -11,-36 C-12,-42 -5,-47 0,-44 C5,-47 12,-42 11,-36 C15,-35 18,-30 15,-24Z" fill="#7d97b5"/>` +
      `<path d="M-15,-24 C-18,-30 -15,-35 -11,-36 C-12,-42 -5,-47 0,-44 C1,-36 0,-30 -2,-24Z" fill="#c98478"/>` +
      `<path d="M-10,-24 C-10,-20 -8,-19 -8,-22 M6,-24 C6,-19 8,-18 8,-22" fill="#7d97b5" stroke="#7d97b5" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M-8,-38 l2,-1 M-3,-33 l2,1 M5,-40 l2,-.6 M9,-31 l1.6,1 M-11,-29 l1.6,.8" stroke="#f5ecd6" stroke-width="1.3" stroke-linecap="round"/>` +
      `<path d="M-15,-24 C-18,-30 -15,-35 -11,-36 C-12,-42 -5,-47 0,-44 C5,-47 12,-42 11,-36 C15,-35 18,-30 15,-24Z" fill="none" ${S(2)}/><path d="M-15,-24 H15" ${S(1.6)}/>`);
    // churros: three ridged churros dusted with cinnamon sugar, in a paper cup with a scalloped rim and a heart label
    // (picky run2: "three plain sticks") fat fried churros: a golden rope with three deep ridges, a plain end cut at an angle,
    // a crisp darker side, a dusting of cinnamon sugar
    const ch = (d, ex, ey) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#c98e4e" stroke-width="7.4" stroke-linecap="round"/>` +
      `<g transform="translate(1.6 0)"><path d="${d}" fill="none" stroke="#a0662f" stroke-width="2.4" stroke-linecap="round"/></g><g transform="translate(-1.8 0)"><path d="${d}" fill="none" stroke="#a8743f" stroke-width="1" stroke-linecap="round"/></g>` +
      `<path d="${d}" fill="none" stroke="#e2b77a" stroke-width="1" stroke-linecap="round" stroke-dasharray="2 3"/>` +
      `<ellipse cx="${ex}" cy="${ey + 1}" rx="4.4" ry="2.4" transform="rotate(-18 ${ex} ${ey + 1})" fill="#dcae6e" ${S(1.2)}/><path d="M${ex - 2.4},${ey + 1.6} l1.2,-1.4 M${ex},${ey + 1.2} l1.2,-1.4 M${ex + 2.2},${ey + .5} l1,-1.2" stroke="#a0662f" stroke-width=".9" stroke-linecap="round"/>`;
    return g(ch("M-9,-46 C-10,-36 -8,-24 -6,-12", -9, -46) + ch("M1,-52 C0,-40 1,-26 2,-12", 1, -52) + ch("M10,-44 C11,-34 9,-24 8,-12", 10, -44) +
      [[-12, -38], [-8, -30], [-2, -44], [3, -36], [12, -36], [7, -27], [-11, -24], [0, -28]].map(([a, b], i) => `<path d="M${a - 1},${b} l2,${i % 2 ? -1 : 1}" stroke="#f5ecd6" stroke-width="1.3" stroke-linecap="round"/>`).join("") +
      `<path d="M-14,-20 L-10,0 H10 L14,-20Z" fill="#efe4cc" ${S(2)}/><path d="M-14,-20 q2.3,3 4.6,0 q2.3,3 4.6,0 q2.3,3 4.6,0 q2.3,3 4.6,0 q2.3,3 4.6,0 q2.3,3 4.6,0" fill="#efe4cc" ${S(1.4)}/>` +
      `<path d="${heartPath(0, -10, .55)}" fill="#b85a4a"/>`);
  }

  // what a treat stands in on the cart: cones go in a little wooden holder, the rest sit on a plate
  const stand = (id, x, y) => (id === "candyfloss" || id === "snowcone")
    ? `<path d="M${x - 16},${y} L${x - 13},${y - 12} H${x + 13} L${x + 16},${y}Z" fill="${C.woodLight}" ${S(2.4)}/><ellipse cx="${x}" cy="${y - 12}" rx="7" ry="2.6" fill="${C.woodDark}" ${S(1.8)}/>`
    : `<ellipse cx="${x}" cy="${y - 5}" rx="30" ry="6" fill="${WHITE}" ${S(2.4)}/><ellipse cx="${x}" cy="${y - 6}" rx="19" ry="3" fill="#d4cab5"/>`;
  // one balloon at (x, y), radius r, its knot below
  function balloon(b, i, x, y, r) {
    const col = b.cols[i % b.cols.length];
    const knot = `<path d="M${x - 3},${y + r + 4} L${x},${y + r - 1} L${x + 3},${y + r + 4}Z" fill="${col}" ${S(1.8)}/>`;
    if (b.shape === "heart") return `<path d="M${x},${y + r} C${x - r * 1.5},${y + r * .1} ${x - r * 1.05},${y - r * 1.15} ${x},${y - r * .45} C${x + r * 1.05},${y - r * 1.15} ${x + r * 1.5},${y + r * .1} ${x},${y + r}Z" fill="${col}" ${S(2.4)}/>` + knot +
      `<path d="M${x - r * .55},${y - r * .35} q${r * .15},-${r * .25} ${r * .4},-${r * .3}" fill="none" stroke="#e9ddbe" stroke-width="3" stroke-linecap="round"/>`;
    // Brass Stars (picky run2: "flat stars, no gloss or side shade"): puffy foil star balloons, each arm folded into a
    // lit and a shaded facet, a crimped seam just inside the edge, a gloss streak and glint, a little neck and knot
    if (b.shape === "star") {
      const P = Array.from({ length: 10 }, (_, j) => { const a = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? r * .56 : r * 1.04; return [x + q * Math.cos(a), y + q * Math.sin(a)]; });
      const d = (k) => P.map(([px, py], j) => (j ? "L" : "M") + (x + (px - x) * k).toFixed(1) + "," + (y + (py - y) * k).toFixed(1)).join("") + "Z";
      let fac = "";
      for (let j = 0; j < 10; j += 2) { const [tx, ty] = P[j], [nx, ny] = P[j + 1]; fac += `M${x},${y} L${tx.toFixed(1)},${ty.toFixed(1)} L${nx.toFixed(1)},${ny.toFixed(1)}Z`; }
      const by = y + r * .56;
      return `<path d="M${x},${by} V${(y + r + 3).toFixed(1)}" stroke="${C.soft}" stroke-width="1.8"/>` +
        `<path d="${d(1)}" fill="${col}" ${S(2.4)}/><path d="${fac}" fill="#3a2a1a" opacity=".16"/>` +
        `<path d="${d(.8)}" fill="none" stroke="#f6e7bf" stroke-width="1" stroke-linejoin="round" stroke-dasharray="1.6 1.4" opacity=".7"/>` +
        P.filter((_, j) => j % 2 === 0).map(([tx, ty]) => `<path d="M${x},${y} L${((x + tx) / 2 + (tx - x) * .25).toFixed(1)},${((y + ty) / 2 + (ty - y) * .25).toFixed(1)}" stroke="#3a2a1a" stroke-width=".9" opacity=".22" stroke-linecap="round"/>`).join("") +
        `<path d="M${(x - r * .42).toFixed(1)},${(y - r * .2).toFixed(1)} Q${(x - r * .26).toFixed(1)},${(y - r * .36).toFixed(1)} ${(x - r * .14).toFixed(1)},${(y - r * .6).toFixed(1)}" fill="none" stroke="#f6ead0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>` +
        `<circle cx="${(x - r * .5).toFixed(1)}" cy="${(y - r * .06).toFixed(1)}" r="${(r * .07).toFixed(1)}" fill="#f6ead0" opacity=".9"/>` +
        `<path d="M${x - 2.6},${by + 4} L${x},${by - 1} L${x + 2.6},${by + 4}Z" fill="${col}" ${S(1.6)}/>`;
    }
    return `<path d="M${x},${(y + r).toFixed(1)} C${(x - r * 1.18).toFixed(1)},${(y + r * .3).toFixed(1)} ${(x - r * .98).toFixed(1)},${(y - r).toFixed(1)} ${x},${(y - r).toFixed(1)} C${(x + r * .98).toFixed(1)},${(y - r).toFixed(1)} ${(x + r * 1.18).toFixed(1)},${(y + r * .3).toFixed(1)} ${x},${(y + r).toFixed(1)}Z" fill="${col}" ${S(2)}/>` +
      `<path d="M${(x + r * .3).toFixed(1)},${(y + r * .7).toFixed(1)} C${(x + r * .75).toFixed(1)},${(y + r * .3).toFixed(1)} ${(x + r * .82).toFixed(1)},${(y - r * .2).toFixed(1)} ${(x + r * .7).toFixed(1)},${(y - r * .5).toFixed(1)}" fill="none" stroke="#3a2a1a" stroke-width="${(r * .22).toFixed(1)}" stroke-linecap="round" opacity=".14"/>` + knot +
      `<path d="M${(x - r * .5).toFixed(1)},${(y - r * .3).toFixed(1)} q${(r * .1).toFixed(1)},${(-r * .34).toFixed(1)} ${(r * .42).toFixed(1)},${(-r * .46).toFixed(1)}" fill="none" stroke="#fffaf0" stroke-width="2.6" stroke-linecap="round" opacity=".85"/><ellipse cx="${(x - r * .48).toFixed(1)}" cy="${(y + r * .05).toFixed(1)}" rx="${(r * .08).toFixed(1)}" ry="${(r * .13).toFixed(1)}" fill="#fffaf0" opacity=".7"/>`;
  }
  // the bunch: five balloons on strings to (ax, ay)
  function bunch(b, ax, ay, api, k = 1) {
    const spots = [[-20, -128, 19], [6, -142, 21], [30, -122, 18], [-6, -104, 17], [20, -96, 16]];
    let s = `<g class="${api && !api.reduced ? "rm-anim " : ""}fr-sway" style="transform-origin:${ax}px ${ay}px">`;
    spots.forEach(([dx, dy, r]) => { s += `<path d="M${ax},${ay} Q${ax + dx * k * .4},${ay + dy * k * .5} ${ax + dx * k},${ay + (dy + r + 3) * k}" fill="none" stroke="${C.soft}" stroke-width="1.8"/>`; });
    spots.forEach(([dx, dy, r], i) => { s += balloon(b, i, ax + dx * k, ay + dy * k, r * k); });
    return s + `</g>`;
  }

  // the little carousel for the top bar
  const MARK = `<svg viewBox="0 0 60 46" width="56" height="43" aria-hidden="true"><path d="M30,3 V9" ${S(2)}/><path d="M30,1 l9,3 -9,3Z" fill="#d78a86" ${S(1.6)}/>` +
    `<path d="M30,8 L6,20 H54Z" fill="#d78a86" ${S(2.2)}/><path d="M30,8 L18,20 H30Z M30,8 L42,20 H54 L30,8Z" fill="#e4d1ad" ${S(1.6)}/><rect x="4" y="19" width="52" height="5" rx="2.5" fill="#bf7871" ${S(2)}/>` +
    `<path d="M15,24 V40 M30,24 V40 M45,24 V40" stroke="${GOLD}" stroke-width="3"/><path d="M15,24 V40 M30,24 V40 M45,24 V40" ${S(1)} opacity=".5"/>` +
    `<ellipse cx="30" cy="40" rx="26" ry="4.5" fill="#caae88" ${S(2.2)}/></svg>`;

  // ---------- the scene ----------
  function draw(api) {
    const rd = api.pick("riders"), cp = api.pick("canopy"), cl = api.pick("clown"), tr = api.pick("treat"), bl = api.pick("balloons");
    const wl = api.pick("wall"), fl = api.pick("floor"), bn = api.pick("bunting"), m2 = api.pick("shelf2"), m3 = api.pick("shelf3"), ct = api.pick("cart"), pW = api.uid("fw");
    const anim = api.reduced ? "" : "rm-anim ";
    let s = `<defs><style>.rm-anim.fr-ride{animation:fr-ride 3s ease-in-out infinite}.rm-anim.fr-ride.d1{animation-delay:-1s}.rm-anim.fr-ride.d2{animation-delay:-2s}` +
      `.rm-anim.fr-sway{animation:fr-sway 5s ease-in-out infinite}.rm-anim.fr-flag{animation:fr-flag 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:0 50%}` +
      `.rm-anim.fr-wob{animation:fr-wob 6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}` +
      `.rm-anim.fr-flut{animation:fr-flut 2.6s ease-in-out infinite}.rm-anim.fr-flut.d1{animation-delay:-1.3s}.rm-anim.fr-spin{animation:fr-spin 4s linear infinite}` +
      `.rm-anim.fr-swim{animation:fr-swim 3.4s ease-in-out infinite}.rm-anim.fr-top{animation:fr-top 1.6s ease-in-out infinite}` +
      `@keyframes fr-flut{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}@keyframes fr-spin{to{transform:rotate(360deg)}}@keyframes fr-swim{0%,100%{transform:translateX(-3px)}50%{transform:translateX(3px)}}` +
      `@keyframes fr-top{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}` +
      `.rm-anim.fr-bulb{animation:fr-bulb 2.1s ease-in-out infinite}@keyframes fr-bulb{0%,30%{opacity:1}45%,85%{opacity:0}100%{opacity:1}}` +
      `@keyframes fr-ride{0%,100%{transform:translateY(-9px)}50%{transform:translateY(9px)}}@keyframes fr-sway{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}` +
      `@keyframes fr-flag{0%,100%{transform:skewY(0) scaleY(1)}50%{transform:skewY(-6deg) scaleY(.92)}}@keyframes fr-wob{0%,80%,100%{transform:rotate(0)}86%{transform:rotate(-5deg)}93%{transform:rotate(4deg)}}</style></defs>`;

    // the hall: wallpaper and floor (tap either to change it), the skirting between them
    s += `<defs>${wallPattern(pW, wl)}</defs><rect data-slot="wall" width="${W}" height="${FLOOR}" fill="url(#${pW})"/>`;
    s += `<g data-slot="floor" data-hop="floor">${floorArt(fl, 0, FLOOR, W, H)}</g><rect y="${FLOOR - 12}" width="${W}" height="12" fill="${C.woodLight}" ${S(2.4)}/>`;
    s += hallDecor(api);
    // the bunting across the top (picky run2: spaced so no flag sits behind the carousel flag or on a lamp cord)
    s += `<g data-slot="bunting" data-hop="bunting">${buntingArt(bn, cp, 10, 380, 14, 14, 9, api, 1, { off: -20, skip: [[196, 20], [40, 14]] })}<circle cx="10" cy="14" r="3.4" fill="#c9a050" ${S(1.4)}/><circle cx="380" cy="14" r="3.4" fill="#c9a050" ${S(1.4)}/></g>`;

    // ---- the carousel (tap it to change the riders; tap its roof for the canopy) ----
    const CX = 166, TOP = 62, RIM = 126, HALF = 128, DECK = 392, DR = 138;
    const kinds = rd.horses, kindAt = (i) => kinds[i % kinds.length];
    // the underside of the roof, the centre column with its little mirrors
    s += `<ellipse cx="${CX}" cy="${RIM + 24}" rx="${HALF - 6}" ry="14" fill="#d8c4a0" ${S(2.4)}/>`;
    // the carousel turns (round 2, Jaime: "the carousel could most certainly spin"): six horses ride round an oval,
    // big and bright in front, smaller and in the shade behind the centre column. Each horse is drawn twice, once behind
    // the column (facing the other way) and once in front; the two fade across at the sides. Slow and calm; still under
    // reduced motion, where the horses simply stand at their places round the ring.
    const NH = 6, OR = 112, TURN = 44, ang = (i) => 90 - 60 * i, dep = (a) => Math.sin(a * Math.PI / 180);
    const front = (d) => Math.max(0, Math.min(1, (d + .045) / .09));
    const at = (a) => { const d = dep(a); return { x: (OR * Math.cos(a * Math.PI / 180)).toFixed(1), dy: (15 * d).toFixed(1), y: (288 + 8 * d).toFixed(1), k: (1.45 + .3 * d).toFixed(3), f: front(d).toFixed(2), b: (1 - front(d)).toFixed(2) }; };
    if (!api.reduced) {
      let kF = "", kB = "", kK = "";
      // (picky run1: at the sides both copies showed half see-through at once, ghost horses) the copies now hand over one
      // after the other: the one going out fades in 2 degrees of turn, then the other fades in, so only one shows
      const fOf = (j) => (j <= 17.6 ? 1 : j < 18 ? (18 - j) / .4 : j <= 54 ? 0 : j < 54.4 ? (j - 54) / .4 : 1);
      const bOf = (j) => (j <= 18 ? 0 : j < 18.4 ? (j - 18) / .4 : j <= 53.6 ? 1 : j < 54 ? (54 - j) / .4 : 0);
      const js = Array.from({ length: 73 }, (_, j) => j).concat([17.6, 18.4, 53.6, 54.4]).sort((x, y) => x - y);
      for (const j of js) { const p = (j / 72 * 100).toFixed(3), q = at(90 - j * 5);
        kF += `${p}%{transform:translate(${q.x}px,${q.dy}px);opacity:${fOf(j).toFixed(2)}}`; kB += `${p}%{transform:translate(${q.x}px,${q.dy}px);opacity:${bOf(j).toFixed(2)}}`; kK += `${p}%{transform:translate(0,${q.y}px) scale(${q.k})}`; }
      s += `<defs><style>.rm-anim.fr-orF{animation:fr-orF ${TURN}s linear infinite}.rm-anim.fr-orB{animation:fr-orB ${TURN}s linear infinite}.rm-anim.fr-orK{animation:fr-orK ${TURN}s linear infinite}` +
        `@keyframes fr-orF{${kF}}@keyframes fr-orB{${kB}}@keyframes fr-orK{${kK}}</style></defs>`;
    }
    const rider = (i, back) => { const q = at(ang(i)), dl = `style="animation-delay:${(-TURN * i / NH).toFixed(2)}s"`;
      return `<g class="${anim}fr-or${back ? "B" : "F"}" ${dl} transform="translate(${q.x} ${q.dy})" opacity="${back ? q.b : q.f}">` + pole(0, RIM + 24, DECK, 6.4) +
        `<g class="${anim}fr-ride d${i % 3}"><g class="${anim}fr-orK" ${dl} transform="translate(0 ${q.y}) scale(${q.k})"><g${back ? ` transform="scale(-1 1)"` : ""}>${horse(kindAt(i), api, 1.45)}</g></g></g></g>`; };
    s += `<g data-slot="riders"><g transform="translate(${CX} 0)">` + Array.from({ length: NH }, (_, i) => rider(i, true)).join("") + `</g>` +
      `<rect x="${CX - HALF + 8}" y="${RIM + 22}" width="${2 * HALF - 16}" height="${DECK - RIM - 22}" fill="${INK}" opacity=".09"/></g>`;
    s += `<rect x="${CX - 15}" y="${RIM + 14}" width="30" height="${DECK - RIM - 14}" fill="${cp.b}" ${S(2.4)}/>` +
      [0, 1, 2].map((i) => { const my = RIM + 36 + i * 62; return `<rect x="${CX - 9}" y="${my}" width="18" height="40" rx="9" fill="#b9d6d3" ${S(2)}/><rect x="${CX - 6}" y="${my + 3}" width="12" height="34" rx="6" fill="#cfe3e2" stroke="#9fc0bf" stroke-width="1"/>` +
        `<path d="M${CX - 3.4},${my + 12} V${my + 26}" stroke="#e9ddbe" stroke-width="1.6" stroke-linecap="round" opacity=".9"/><path d="M${CX + 2.6},${my + 6.5} l.9,2.4 2.4,.9 -2.4,.9 -.9,2.4 -.9,-2.4 -2.4,-.9 2.4,-.9Z" fill="#e9ddbe"/>`; }).join("");
    // the brass ring, hung on a hook on the centre column: your keepsake from your first ringer at the Ring Toss
    if (api.pick("ring").id === "got") s += `<path d="M${CX},${RIM + 16} V${RIM + 26}" ${S(2.4)}/>` + brass(CX, RIM + 37, 9);
    // the deck, on a low wooden plinth that sits on the floor
    s += `<path d="M${CX - DR + 6},${DECK + 24} A${DR - 6},22 0 0 0 ${CX + DR - 6},${DECK + 24} V${DECK + 36} A${DR - 6},22 0 0 1 ${CX - DR + 6},${DECK + 36}Z" fill="${C.woodDark}" ${S(2.4)}/>`;
    s += `<path d="M${CX - DR},${DECK} A${DR},22 0 0 0 ${CX + DR},${DECK} V${DECK + 26} A${DR},22 0 0 1 ${CX - DR},${DECK + 26}Z" fill="${cp.trim}" ${S(2.6)}/>` +
      Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.12 + 0.76 * i / 8), x = CX - DR * Math.cos(a), y = DECK + 22 * Math.sin(a) + 13; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${GOLD}" ${S(1.8)}/>`; }).join("") +
      `<ellipse cx="${CX}" cy="${DECK}" rx="${DR}" ry="22" fill="#caae88" ${S(2.6)}/><ellipse cx="${CX}" cy="${DECK}" rx="${DR - 26}" ry="15" fill="none" stroke="#b49270" stroke-width="2.4"/>` +
      Array.from({ length: 14 }, (_, i) => { const a = Math.PI * (i + .5) / 7; return `<path d="M${(CX + (DR - 26) * Math.cos(a)).toFixed(1)},${(DECK + 15 * Math.sin(a)).toFixed(1)} L${(CX + (DR - 3) * Math.cos(a)).toFixed(1)},${(DECK + 20.5 * Math.sin(a)).toFixed(1)}" stroke="#b49270" stroke-width="1.4" opacity=".75"/>`; }).join("");
    s += `<g data-slot="riders" data-hop="riders"><g transform="translate(${CX} 0)">` + Array.from({ length: NH }, (_, i) => rider(i, false)).join("") + `</g></g>`;
    // the roof, on top of the poles
    s += `<g data-slot="canopy" data-hop="canopy">${finial(cp, CX, TOP, api, 1)}${canopy(cp, CX, TOP, RIM, HALF, 1, !api.reduced)}</g>`;

    // ---- the prize stall shelf (right): the clown plushie on top, Roly-Poly's pins, Bonk-a-Clown's balls ----
    const SX = 324, SW = 62;
    s += `<rect x="${SX}" y="150" width="${SW}" height="${FLOOR - 150}" rx="4" fill="#8a5a3a" ${S(2.6)}/><rect x="${SX + 6}" y="160" width="${SW - 12}" height="${FLOOR - 170}" rx="3" fill="#e6cc96" ${S(2)}/>`;
    // the stall's little scalloped awning
    for (let i = 0; i < 4; i++) { const x0 = SX - 6 + i * 19, x1 = x0 + 19; s += `<path d="M${x0},140 H${x1} V148 Q${(x0 + x1) / 2},164 ${x0},148Z" fill="${i % 2 ? "#efe4cc" : "#b8643e"}" ${S(2.2)}/>`; }
    s += `<rect x="${SX - 8}" y="132" width="${SW + 16}" height="10" rx="4" fill="#8f4a2c" ${S(2.4)}/>` + ivy(SX - 2, 138, 70) + ivy(SX + SW + 2, 138, 46, .9) +
      cluster(SX + 8, 128, 10, 12, 8, 1) + cluster(SX + 30, 127, 11, 13, 8, 2) + cluster(SX + 54, 128, 10, 12, 8, 3);
    const plank = (y) => `<rect x="${SX + 2}" y="${y}" width="${SW - 4}" height="8" rx="3" fill="${C.wood}" ${S(2.2)}/>`;
    s += plank(262) + plank(336) + plank(408) +
      `<rect x="${SX + 6}" y="416" width="${SW - 12}" height="${FLOOR - 426}" fill="#c48e58" ${S(1.8)}/><rect x="${SX + 10}" y="419" width="${(SW - 24) / 2}" height="${FLOOR - 432}" rx="1.5" fill="none" stroke="#a8743f" stroke-width="1.4"/>` +
      `<rect x="${SX + 14 + (SW - 24) / 2}" y="419" width="${(SW - 24) / 2}" height="${FLOOR - 432}" rx="1.5" fill="none" stroke="#a8743f" stroke-width="1.4"/><circle cx="${SX + SW / 2}" cy="${(416 + FLOOR - 10) / 2}" r="2" fill="#c9a050" ${S(1)}/>`;
    // each shelf is its own pick: the clown plushie on top, then a prize on the middle and bottom shelves
    s += `<g data-slot="clown" data-say="clown"><g class="${anim}fr-wob" data-hop="clown">${clownPlush(cl.id, SX + SW / 2, 263, 58)}</g></g>`;
    s += `<g data-slot="shelf2" data-hop="shelf2">${prize(m2.id, SX + SW / 2, 336, api)}</g><g data-slot="shelf3" data-hop="shelf3">${prize(m3.id, SX + SW / 2, 408, api)}</g>`;
    // ---- the treat cart (left front) with the balloons tied to its handle ----
    s += `<g data-slot="balloons" data-hop="balloons">${bunch(bl, 42, 486, api)}</g>`;
    s += `<g data-slot="cart" data-hop="cart">${cartArt(ct)}</g><g data-slot="treat">` +
      `<g data-hop="treat">${stand(tr.id, 86, 484)}${treat(tr.id, 86, 474, 1.3)}</g></g>`;

    // ---- Little Pinball's machine (right front, a little smaller, on a low wooden stand so the Ride pill has room);
    // its backglass shows Big Top Meadow's tent and tree ----
    const PX = 238;
    s += `<g transform="translate(75 107.5) scale(.82)"><rect x="${PX - 2}" y="584" width="136" height="9" rx="3" fill="${C.wood}" ${S(2.4)}/>` + `<rect x="${PX + 8}" y="540" width="9" height="46" rx="3" fill="${C.woodDark}" ${S(2.2)}/><rect x="${PX + 112}" y="528" width="9" height="58" rx="3" fill="${C.woodDark}" ${S(2.2)}/>` +
      `<path d="M${PX},548 L${PX + 128},522 V546 L${PX},566Z" fill="#8a5a3a" ${S(2.6)}/><path d="M${PX},548 L${PX + 128},522 L${PX + 116},512 L${PX + 4},538Z" fill="#b9d6d3" ${S(2.4)}/>` +
      `<path d="M${PX + 30},540 L${PX + 104},523 M${PX + 24},534 L${PX + 98},517" stroke="#9fc0bf" stroke-width="1.3"/><path d="M${PX + 12},542 l9,-4 M${PX + 10},536 l10,0" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M${PX + 12},542 l9,-4 M${PX + 10},536 l10,0" stroke="#c9a050" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M${PX + 92},521 l8,-6 l2,5Z" fill="#b85a4a" stroke="${INK}" stroke-width="1"/>` +
      `<circle cx="${PX + 40}" cy="${532}" r="6" fill="#b85a4a" ${S(1.8)}/><circle cx="${PX + 70}" cy="${526}" r="6" fill="#c9a050" ${S(1.8)}/><circle cx="${PX + 58}" cy="${537}" r="4.4" fill="#e9ddbe" ${S(1.8)}/>` +
      `<path d="M${PX - 8},553 H${PX + 2}" ${S(3)}/><circle cx="${PX - 10}" cy="553" r="4.5" fill="#b85a4a" ${S(1.8)}/><rect x="${PX + 22}" y="548" width="7" height="6" rx="2" fill="${GOLD}" ${S(1.6)}/>` +
      `<rect x="${PX + 102}" y="470" width="28" height="56" rx="5" fill="#8a5a3a" ${S(2.6)}/>` +
      `<rect x="${PX + 82}" y="448" width="66" height="54" rx="7" fill="#74482d" ${S(2.6)}/><rect x="${PX + 88}" y="454" width="54" height="42" rx="4" fill="#cfe3e6" ${S(2)}/>` +
      `<g transform="translate(0 30)"><path d="M${PX + 88},458 C${PX + 104},452 ${PX + 126},452 ${PX + 142},458 V466 H${PX + 88}Z" fill="#9fbf98"/>` +
      `<path d="M${PX + 94},458 L${PX + 96},447 Q${PX + 106},440 ${PX + 106},434 Q${PX + 106},440 ${PX + 116},447 L${PX + 118},458Z" fill="#f0e4c8" ${S(1.6)}/>` +
      `<path d="M${PX + 100},458 L${PX + 101},444 Q${PX + 105},440 ${PX + 106},434 L${PX + 104},458Z M${PX + 108},458 L${PX + 106},434 Q${PX + 107},440 ${PX + 111},444 L${PX + 112},458Z" fill="#b85a4a"/>` +
      `<path d="M${PX + 103},458 V452 Q${PX + 106},449 ${PX + 109},452 V458Z" fill="#74482d"/><path d="M${PX + 106},434 V429 l5,2 -5,2" fill="#d4a843" ${S(1.2)}/>` +
      leafTree(PX + 130.5, 458, .9, 5) + `<path d="M${PX + 88},458 H${PX + 142}" stroke="#7f9f78" stroke-width="1.2"/></g>` +
      `<rect x="${PX + 88}" y="454" width="54" height="42" rx="4" fill="none" ${S(2)}/></g>`;
    return s;
  }

  // ---------- the activity: Ring Toss (Jaime 2026-12-27 picked it over a faster ring ride: "if it were me, I'd rather play
  // ring toss"). A stall with two prize shelves and two rows of bottles under them: the back row's bottles win the clown
  // plushies on the top shelf, the front row's win the fair treats on the shelf below. Pull back on your ring and let go
  // to toss it (a dotted arc shows where it will go, and the prize it would win gives a little hop). A ring that lands
  // drops over the bottle's neck and slides down to rest on its shoulder; a miss bounces off the counter and rolls
  // away. Eight rings a round, then a long showy win (tap to skip) with your prizes, which you can put in your room.
  // Gentle: no timer, no score, no fail screen (no prize at all and the clowns give you a treat anyway).
  const brass = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${INK}" stroke-width="${r * .55 + 2.6}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#c09f5e" stroke-width="${r * .55}"/>` +
    `<path d="M${x - r * .7},${y - r * .7} A${r},${r} 0 0 1 ${x + r * .2},${y - r}" fill="none" stroke="#dfd29e" stroke-width="${r * .22}" stroke-linecap="round"/>`;
  // a toss ring seen in perspective: an ellipse rx by rx * .36; part "back" is its far half, "front" its near half
  const RING_COLS = ["#b85a4a", "#d4a843", "#5e7590", "#7d8f55", "#8a5a7a", "#c47a52", "#4f7a78", "#a86a5c"];
  function tossRing(x, y, rx, col, part) {
    const ry = rx * .36, w = Math.max(3, rx * .3);
    const arc = part === "back" ? `M${x - rx},${y} A${rx},${ry} 0 0 1 ${x + rx},${y}` : part === "front" ? `M${x - rx},${y} A${rx},${ry} 0 0 0 ${x + rx},${y}` : null;
    if (arc) return `<path d="${arc}" fill="none" stroke="${INK}" stroke-width="${w + 2.8}" stroke-linecap="round"/><path d="${arc}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
      (part === "front" ? `<path d="M${x - rx * .55},${y + ry * .78} Q${x},${y + ry * 1.02} ${x + rx * .3},${y + ry * .92}" fill="none" stroke="#f5ecd6" stroke-width="${Math.max(1, w * .28)}" stroke-linecap="round" opacity=".6"/>` : "");
    return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${INK}" stroke-width="${w + 2.8}"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${col}" stroke-width="${w}"/>` +
      `<path d="M${x - rx * .55},${y + ry * .78} Q${x},${y + ry * 1.02} ${x + rx * .3},${y + ry * .92}" fill="none" stroke="#f5ecd6" stroke-width="${Math.max(1, w * .28)}" stroke-linecap="round" opacity=".6"/>`;
  }
  // a glass bottle standing at (0, 0), k its size: a long neck with a lip, sloping shoulders, a paper label, a glint.
  // NECK: where its neck starts (the lip's top), SHOULDER: where a ring that drops over it comes to rest
  const BOTTLE_COLS = ["#6e8a5a", "#8a6a3a", "#5e7590", "#4f7a78"];
  const NECK = -40, SHOULDER = -24;
  const bottle = (c) => `<ellipse cx="0" cy="0" rx="12" ry="2.6" fill="#3a2a1a" opacity=".18"/>` +
    `<path d="M-3.6,-38 V-28 C-3.6,-24 -10,-22 -10,-13 V-3 C-10,-.6 -8,.6 -5.6,.6 H5.6 C8,.6 10,-.6 10,-3 V-13 C10,-22 3.6,-24 3.6,-28 V-38Z" fill="${c}" ${S(1.8)}/>` +
    `<rect x="-4.8" y="-41" width="9.6" height="4.4" rx="1.8" fill="${c}" ${S(1.5)}/>` +
    `<rect x="-10" y="-15" width="20" height="8.4" fill="#efe4cc"/><path d="M-10,-15 H10 M-10,-6.6 H10" stroke="${INK}" stroke-width="1.1"/><path d="${starPath(0, -10.8, 2.8, .45)}" fill="#b8643e"/>` +
    `<path d="M-6.4,-19 C-7,-16 -7,-6 -6.4,-3.4" fill="none" stroke="#f5ecd6" stroke-width="1.8" stroke-linecap="round" opacity=".55"/><path d="M-1.6,-36 V-29" stroke="#f5ecd6" stroke-width="1.3" stroke-linecap="round" opacity=".55"/>`;
  const TOSS_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.6,4 V8 C10.6,9.4 8,10 8,13 V20 C8,21 8.6,21.4 9.4,21.4 H14.6 C15.4,21.4 16,21 16,20 V13 C16,10 13.4,9.4 13.4,8 V4Z" fill="#6e8a5a" ${S(1.6)}/>` +
    `<path d="M5.4,13 A6.6,2.4 0 0 1 18.6,13" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M5.4,13 A6.6,2.4 0 0 1 18.6,13" fill="none" stroke="#b85a4a" stroke-width="2.2" stroke-linecap="round"/>` +
    `<path d="M5.4,13 A6.6,2.4 0 0 0 18.6,13" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M5.4,13 A6.6,2.4 0 0 0 18.6,13" fill="none" stroke="#b85a4a" stroke-width="2.2" stroke-linecap="round"/></svg>`;

  // a treat standing on a shelf top at y: cones in their little wooden holder, the rest on their own box, cup or paper
  const onShelf = (id, x, y, k) => (id === "candyfloss" || id === "snowcone") ? `<g transform="translate(${x} ${y}) scale(${k})">${stand(id, 0, 0)}${treat(id, 0, -10.4, 1)}</g>` : treat(id, x, y, k);
  function ringToss(host) {
    const el = host.el, api = host.api, reduced = host.reduced, snd = host.sound;
    const cp = host.pick("canopy"), cl = host.pick("clown"), tr = host.pick("treat");
    const timers = [], later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
    const RINGS = 8, COLS = [78, 156, 234, 312];
    // the prizes: four clown plushies (not the one already on your shelf) and four treats (not the one on your cart)
    const others = (list, cur) => { const i = Math.max(0, list.indexOf(cur)); return [1, 2, 3, 4].map((d) => list[(i + d) % list.length]); };
    const clowns = others(CLOWNS, cl), treats = others(TREATS, tr);
    // the bottles: the back row (on a step) under the clowns, the front row under the treats
    const ROWS = [{ y: 318, k: 1.14, prizes: clowns, slot: "clown", shelfY: 132 }, { y: 386, k: 1.36, prizes: treats, slot: "treat", shelfY: 238 }];
    const bottles = [];
    ROWS.forEach((r, ri) => COLS.forEach((x, i) => bottles.push({ ri, i, x, y: r.y, k: r.k, c: BOTTLE_COLS[(i + ri * 2) % 4], prize: r.prizes[i], slot: r.slot, rings: [] })));
    const START = [195, 446], RX0 = 23;
    let left = RINGS, flying = false, aim = null, drag = null, won = [], ended = false, skipShow = null;
    const pat = api.uid("rt");

    el.innerHTML = `<style>
      .rt-stage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}
      .rt-stage svg{display:block;border:3px solid ${INK};border-radius:22px;background:#7fa3a0;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}
      .rt-cap{margin:0;text-align:center;font-weight:900;font-size:15px;color:#9a6e50;min-height:2.6em;display:flex;align-items:center;justify-content:center;padding:0 8px}
      .rt-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;height:54px}
      .rt-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:50px;padding:0 16px;border-radius:16px;background:#f5ecd6;border:2.5px solid ${INK};box-shadow:0 3px 0 ${INK};font:inherit;font-size:15px;font-weight:900;color:${INK};cursor:pointer}
      .rt-btn:active{transform:translateY(3px);box-shadow:none}
      .rt-btn.on{background:#efd9a6}
      .rt-btn svg{width:34px;height:34px}
      .rt-hop{animation:rt-hop .5s ease-out}
      @keyframes rt-hop{0%,100%{transform:translateY(0)}40%{transform:translateY(-9px)}}
      .rt-cheer{animation:rt-cheer .6s ease-in-out 3}
      @keyframes rt-cheer{0%,100%{transform:translateY(0) rotate(0)}30%{transform:translateY(-12px) rotate(-5deg)}60%{transform:translateY(-4px) rotate(4deg)}}
      .rt-pop{animation:rt-pop .5s cubic-bezier(.3,1.6,.5,1) both}
      @keyframes rt-pop{from{transform:scale(.2);opacity:0}to{transform:scale(1);opacity:1}}
      .rt-twinkle{animation:rt-tw 1.2s ease-in-out infinite}
      @keyframes rt-tw{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(.7)}}
      @media (prefers-reduced-motion: reduce){.rt-hop,.rt-cheer,.rt-pop,.rt-twinkle{animation:none!important}}
    </style>
    <div class="rt-stage"><svg id="rt-svg" viewBox="0 0 390 470" preserveAspectRatio="xMidYMid meet" role="img" aria-label="The ring toss stall: two shelves of prizes, two rows of bottles on the counter, your ring in front"></svg></div>
    <p class="rt-cap" id="rt-cap" aria-live="polite">Pull back on your ring, aim, and let go to toss it.</p>
    <div class="rt-row" id="rt-row"></div>`;
    const $ = (id) => el.querySelector("#" + id), svg = $("rt-svg"), cap = $("rt-cap"), row = $("rt-row");

    // ---- the stall (drawn once): the back wall, awning, sign, two shelves with their prizes, the counter ----
    function stall() {
      let s = `<defs><pattern id="${pat}" width="48" height="60" patternUnits="userSpaceOnUse"><rect width="48" height="60" fill="#7fa3a0"/><path d="M24,14 c-6,-7 -6,-12 0,-16 c6,4 6,9 0,16Z M0,44 c-6,-7 -6,-12 0,-16 c6,4 6,9 0,16Z M48,44 c-6,-7 -6,-12 0,-16 c6,4 6,9 0,16Z" fill="#739895"/></pattern></defs>`;
      // the back wall goes up as far as a tall phone shows; the awning's canvas slopes up above its scallops
      s += `<rect x="-10" y="-260" width="410" height="580" fill="url(#${pat})"/>`;
      s += Array.from({ length: 8 }, (_, i) => `<path d="M${-30 + i * 56},-10 L${-60 + i * 62},-260 H${-2 + i * 62} L${26 + i * 56},-10Z" fill="${i % 2 ? cp.a : cp.b}" ${S(2)}/>`).join("");
      s += `<rect x="-10" y="-14" width="410" height="12" fill="${cp.trim}" ${S(2.2)}/>`;
      for (let i = 0; i < 9; i++) { const x0 = -8 + i * 46; s += `<path d="M${x0},-3 H${x0 + 46} V2 Q${x0 + 23},26 ${x0},2Z" fill="${i % 2 ? cp.a : cp.b}" ${S(2)}/>`; }
      // two posts at the sides
      s += [4, 372].map((x) => `<rect x="${x}" y="-4" width="14" height="330" fill="${C.woodDark}" ${S(2.2)}/><path d="M${x + 4},0 V322" stroke="#a8743f" stroke-width="2"/>`).join("");
      // the sign, hung on two chains from the awning
      s += `<path d="M132,10 V30 M258,10 V30" stroke="#6a6a66" stroke-width="2" stroke-dasharray="3 2"/><rect x="112" y="28" width="166" height="38" rx="9" fill="#efe4cc" ${S(2.2)}/>` +
        `<rect x="118" y="34" width="154" height="26" rx="6" fill="none" stroke="${GOLD}" stroke-width="2"/><text x="195" y="53.5" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="17" font-weight="700" letter-spacing="2.5" fill="#b8643e">RING TOSS</text>` +
        [[124, 47], [266, 47]].map(([x, y]) => `<path d="${starPath(x, y, 4.4, .45)}" fill="${GOLD}" ${S(1)}/>`).join("");
      // the shelves: each a plank on two brackets, the prizes standing ON it (feet on the plank top, a soft shadow),
      // and the plank's front lip drawn in front of their feet
      ROWS.forEach((r) => {
        const y = r.shelfY;
        s += [30, 360].map((x) => `<path d="M${x},${y + 8} V${y + 26} L${x + (x < 200 ? 14 : -14)},${y + 8}Z" fill="${C.woodDark}" ${S(1.6)}/>`).join("");
        s += `<rect x="18" y="${y}" width="354" height="6" fill="#a8743f" ${S(1.8)}/>`;
        r.prizes.forEach((p, i) => {
          const x = COLS[i];
          s += `<ellipse cx="${x}" cy="${y + 1.2}" rx="${r.slot === "clown" ? 20 : 22}" ry="2.6" fill="#3a2a1a" opacity=".22"/>`;
          s += `<g id="rt-p${r.slot}${i}" style="transform-box:fill-box;transform-origin:50% 100%">` +
            (r.slot === "clown" ? clownPlush(p.id, x, y + 3.4, 60) : onShelf(p.id, x, y + 1, 1.05)) + `</g>`;
        });
        s += `<rect x="16" y="${y + 3}" width="358" height="8" rx="2" fill="#c48e58" ${S(1.8)}/><path d="M20,${y + 5.4} H370" stroke="#d8a874" stroke-width="1.4"/>`;
        // a rosette waits under each prize you win
        r.prizes.forEach((p, i) => { s += `<g id="rt-w${r.slot}${i}"></g>`; });
      });
      // the counter: its top (receding), the step at the back for the far bottles, the front panel with gold studs
      s += `<path d="M24,288 H366 L388,402 H2Z" fill="#e6cc96" ${S(2.2)}/><path d="M30,294 H360" stroke="#d8bf86" stroke-width="2"/>` +
        `<path d="M44,296 H346 L350,322 H40Z" fill="#c48e58" ${S(2)}/><path d="M42,310 H348" stroke="#a8743f" stroke-width="1.4"/><path d="M40,322 H350 L351,326 H39Z" fill="#a8743f" ${S(1.2)}/>`;
      s += `<path d="M2,402 H388 V480 H2Z" fill="#a8743f" ${S(2.2)}/><path d="M2,408 H388" stroke="#c48e58" stroke-width="3"/>` +
        [30, 98, 166, 234, 302, 370].map((x) => `<circle cx="${x}" cy="436" r="4.2" fill="${GOLD}" ${S(1.3)}/>`).join("") + `<path d="M2,454 H388" stroke="#8a5a3a" stroke-width="2"/>`;
      // a peg for your waiting rings, on the counter between two front bottles
      s += `<ellipse cx="273" cy="394" rx="16" ry="3" fill="#3a2a1a" opacity=".2"/><rect x="269.5" y="348" width="7" height="46" rx="3" fill="#8a5a3a" ${S(1.6)}/><g id="rt-peg"></g>`;
      return s;
    }
    // each bottle as its own group, so a ring on it can sit behind and in front of its neck
    const bottleG = (b) => `<g id="rt-b${b.ri}${b.i}" transform="translate(${b.x} ${b.y})"><g transform="scale(${b.k})">` +
      b.rings.map((r) => tossRing(0, r.y, r.rx, r.col, "back")).join("") + bottle(b.c) + b.rings.map((r) => tossRing(0, r.y, r.rx, r.col, "front")).join("") + `</g></g>`;
    // the cast cheering at the ends of the counter (two clowns that aren't prizes)
    const fans = CLOWNS.filter((c) => !clowns.includes(c)).concat(CLOWNS).slice(0, 2);
    function draw() {
      svg.innerHTML = stall() + `<g id="rt-bottles">${bottles.map(bottleG).join("")}</g>` +
        `<g id="rt-fanL" style="transform-box:fill-box;transform-origin:50% 100%">${clownPlush(fans[0].id, 32, 470, 72)}</g><g id="rt-fanR" style="transform-box:fill-box;transform-origin:50% 100%">${clownPlush(fans[1].id, 358, 470, 72)}</g>` +
        `<g id="rt-aim"></g><g id="rt-hand"></g><g id="rt-fly"></g><g id="rt-fx"></g><g id="rt-show"></g>`;
      pegRings(); handRing();
    }
    // the waiting rings on their peg: every ring's far half, then the peg, then every ring's near half
    function pegRings() {
      const n = Math.max(0, left - 1), cs = Array.from({ length: n }, (_, i) => [390 - i * 5.2, RING_COLS[(RINGS - left + 1 + i) % RING_COLS.length]]);
      $("rt-peg").innerHTML = cs.map(([y, c]) => tossRing(273, y, 14, c, "back")).join("") + `<rect x="269.5" y="348" width="7" height="46" rx="3" fill="#8a5a3a" ${S(1.6)}/>` +
        cs.map(([y, c]) => tossRing(273, y, 14, c, "front")).join("");
    }
    function handRing(dx = 0, dy = 0) {
      $("rt-hand").innerHTML = left > 0 && !flying && !ended ? tossRing(START[0] + dx, START[1] + dy, RX0, RING_COLS[(RINGS - left) % RING_COLS.length]) : "";
    }

    // ---- aiming: the drag (pull back) sets where the ring lands on the counter ----
    const pt = (e) => { const m = svg.getScreenCTM(); if (!m) return [0, 0]; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [p.x, p.y]; };
    function target(dx, dy) {
      const p = Math.max(0, Math.min(1.2, dy / 170));
      return { x: Math.max(14, Math.min(376, START[0] - dx * 1.5)), y: 404 - p * 120, p };
    }
    function hitOf(t) {
      let best = null, bd = 1e9;
      bottles.forEach((b) => { const ax = Math.abs(t.x - b.x), ay = Math.abs(t.y - b.y); if (ax < 15 * b.k && ay < (b.ri ? 22 : 16)) { const d = ax + ay; if (d < bd) { bd = d; best = b; } } });
      return best;
    }
    // where the flight ends: over the neck if it will land, else on the counter (or against the step at the back)
    const endOf = (t, b) => b ? [b.x, b.y + NECK * b.k - 4] : [t.x, Math.max(t.y, 300)];
    const scaleAt = (y) => .62 + .38 * Math.max(0, Math.min(1, (y - 300) / (START[1] - 300)));
    function showAim(t) {
      const b = hitOf(t), [ex, ey] = endOf(t, b), mx = (START[0] + ex) / 2, my = Math.min(START[1], ey) - 70 - t.p * 40;
      let s = `<path d="M${START[0]},${START[1] - 6} Q${mx.toFixed(1)},${my.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}" fill="none" stroke="#fffaf0" stroke-width="3.2" stroke-dasharray="1 9" stroke-linecap="round"/>` +
        `<ellipse cx="${t.x.toFixed(1)}" cy="${Math.max(t.y, 300).toFixed(1)}" rx="${(13 * scaleAt(t.y)).toFixed(1)}" ry="${(4.6 * scaleAt(t.y)).toFixed(1)}" fill="none" stroke="#fffaf0" stroke-width="2" stroke-dasharray="3 3"/>`;
      $("rt-aim").innerHTML = s;
      if (b !== aim) { aim = b; if (b && !reduced) hop($(`rt-p${b.slot}${b.i}`)); }
    }
    const hop = (g) => { if (!g) return; g.classList.remove("rt-hop"); void g.getBBox(); g.classList.add("rt-hop"); };
    svg.addEventListener("pointerdown", (e) => {
      if (flying || ended || left <= 0) { if (skipShow) skipShow(); return; }
      drag = { x0: pt(e)[0], y0: pt(e)[1] }; try { svg.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
    });
    svg.addEventListener("pointermove", (e) => {
      if (!drag) return; const [x, y] = pt(e), dx = x - drag.x0, dy = y - drag.y0;
      drag.dx = dx; drag.dy = dy;
      handRing(Math.max(-30, Math.min(30, dx * .25)), Math.max(0, Math.min(18, dy * .12)));
      if (Math.hypot(dx, dy) > 14 && dy > 0) { showAim(target(dx, dy)); cap.textContent = aim ? `Aiming for ${aim.prize.name}... let go!` : "Let go to toss!"; }
      else { $("rt-aim").innerHTML = ""; aim = null; }
    });
    const release = () => {
      if (!drag) return; const d = drag; drag = null; $("rt-aim").innerHTML = "";
      if (!d.dy || d.dy < 14) { handRing(); cap.textContent = "Pull back (drag down) on your ring, then let go."; return; }
      toss(target(d.dx, d.dy));
    };
    svg.addEventListener("pointerup", release); svg.addEventListener("pointercancel", () => { drag = null; $("rt-aim").innerHTML = ""; handRing(); });

    // ---- the toss ----
    function toss(t) {
      const b = hitOf(t), col = RING_COLS[(RINGS - left) % RING_COLS.length];
      host.buzz("light"); flying = true; left--; handRing(); pegRings(); aim = null;
      const [ex, ey] = endOf(t, b), mx = (START[0] + ex) / 2, my = Math.min(START[1], ey) - 70 - t.p * 40;
      if (snd) snd.hush(0, .22, { freq: 900, q: .7, vol: .08 });
      const fly = $("rt-fly"), dur = reduced ? 0 : 620, t0 = performance.now();
      const at = (k) => [(1 - k) * (1 - k) * START[0] + 2 * (1 - k) * k * mx + k * k * ex, (1 - k) * (1 - k) * START[1] + 2 * (1 - k) * k * my + k * k * ey];
      const step = (now) => {
        const k = dur ? Math.min(1, (now - t0) / dur) : 1, [x, y] = at(k), sc = scaleAt(y);
        fly.innerHTML = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(Math.sin(k * 9) * 8).toFixed(1)})">${tossRing(0, 0, RX0 * scaleAt(y), col)}</g>`;
        if (k < 1) requestAnimationFrame(step); else { fly.innerHTML = ""; b ? land(b, col) : miss(t, col); }
      };
      requestAnimationFrame(step);
    }
    // a landed ring: it drops over the neck and slides down to rest on the shoulder (on top of any ring already there)
    function land(b, col) {
      const r = { y: NECK - 2, rx: 9.4, col }, rest = SHOULDER - b.rings.length * 3.4;
      b.rings.push(r);
      const g = () => { const old = $(`rt-b${b.ri}${b.i}`); if (old) old.outerHTML = bottleG(b); };
      const t0 = performance.now(), dur = reduced ? 0 : 380;
      const slide = (now) => { const k = dur ? Math.min(1, (now - t0) / dur) : 1; r.y = NECK - 2 + (rest - NECK + 2) * (k * k); g(); if (k < 1) requestAnimationFrame(slide); else after(); };
      requestAnimationFrame(slide);
      const first = !won.some((w) => w.b === b);
      const after = () => {
        host.buzz("medium");
        if (snd) { snd.tone(1175, 0, .12, { type: "triangle", vol: .16 }); snd.notes([[784, 1, 1], [988, 2, 1], [1175, 3, 2]], 300, { vol: .14 }); }
        cheer();
        if (first) {
          if (host.pick("ring").id !== "got") host.setPick("ring", "got");
          won.push({ b, prize: b.prize, slot: b.slot });
          rosette(b); hop($(`rt-p${b.slot}${b.i}`));
          cap.textContent = [`Ringer! You won ${b.prize.name}!`, `On the neck! ${b.prize.name} is yours!`, `Clink! ${b.prize.name} for you!`][won.length % 3];
        } else cap.textContent = `Another one on that bottle! ${b.prize.name} is already yours.`;
        next(900);
      };
    }
    // a miss: it lands on the counter, bounces, tips up on its edge and rolls away off the side
    function miss(t, col) {
      const fx = $("rt-fx"), x0 = t.x, y0 = Math.max(t.y, 300), dir = x0 < 195 ? -1 : 1, sc = scaleAt(y0), t0 = performance.now(), dur = reduced ? 0 : 1500;
      if (snd) { snd.tone(220, 0, .08, { type: "sine", vol: .14 }); snd.tone(196, .22, .07, { type: "sine", vol: .1 }); }
      const step = (now) => {
        const k = dur ? Math.min(1, (now - t0) / dur) : 1;
        const bounce = k < .3 ? Math.abs(Math.sin(k / .3 * Math.PI * 2)) * 16 * (1 - k / .3) : 0, roll = Math.max(0, (k - .25) / .75);
        const x = x0 + dir * (k * 30 + roll * roll * 260), y = y0 - bounce, upright = Math.min(1, roll * 3), op = 1 - Math.max(0, (roll - .6) / .4);
        const rx = RX0 * sc * (1 - upright * .62), ry = RX0 * sc * (.36 + upright * .5);
        fx.innerHTML = `<g opacity="${op.toFixed(2)}" transform="translate(${x.toFixed(1)} ${(y - ry * upright).toFixed(1)})"><ellipse rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="none" stroke="${INK}" stroke-width="${(RX0 * sc * .3 + 2.8).toFixed(1)}"/><ellipse rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(RX0 * sc * .3).toFixed(1)}"/></g>`;
        if (k < 1) requestAnimationFrame(step); else { fx.innerHTML = ""; }
      };
      requestAnimationFrame(step);
      cap.textContent = ["Boing! It bounced off. Try a little harder or softer.", "So close! It rolled away.", "Off it goes, rolling! Have another go."][left % 3];
      next(reduced ? 600 : 1300);
    }
    const cheer = () => { if (reduced) return; ["rt-fanL", "rt-fanR"].forEach((id) => { const g = $(id); g.classList.remove("rt-cheer"); void g.getBBox(); g.classList.add("rt-cheer"); }); };
    // a prize you have won gets a little rosette pinned to the shelf's lip under it (short ribbons, clear of the bottles)
    function rosette(b) {
      const y = ROWS[b.ri].shelfY + 7, x = COLS[b.i] + 22;
      $(`rt-w${b.slot}${b.i}`).innerHTML = `<g class="${reduced ? "" : "rt-pop"}" style="transform-box:fill-box;transform-origin:50% 0%"><path d="M${x - 4},${y + 3} L${x - 6},${y + 13} L${x - 2.4},${y + 11} L${x},${y + 14} L${x + .6},${y + 4}Z M${x + 4},${y + 3} L${x + 6},${y + 13} L${x + 2.4},${y + 11} L${x + .6},${y + 4}Z" fill="#b85a4a" ${S(1.1)}/>` +
        Array.from({ length: 10 }, (_, q) => { const a = q * Math.PI / 5; return `<circle cx="${(x + 5.4 * Math.cos(a)).toFixed(1)}" cy="${(y + 5.4 * Math.sin(a)).toFixed(1)}" r="2.3" fill="${GOLD}" ${S(.9)}/>`; }).join("") +
        `<circle cx="${x}" cy="${y}" r="4.4" fill="#efe4cc" ${S(1.1)}/><path d="${starPath(x, y, 2.8, .45)}" fill="${GOLD}"/></g>`;
    }
    function next(ms) {
      later(() => { flying = false; if (left > 0) { handRing(); if (left === 1) cap.textContent = "Last ring! Make it a good one."; } else show(); }, ms);
    }

    // ---- the win: every prize you won comes down to the counter on a ribbon board, the clowns cheer, a fanfare plays.
    // It is long and showy; a tap skips to the end. Then: put a prize in your room, toss again, or go back. ----
    function show() {
      ended = true; handRing(); host.buzz("success");
      let prizes = won.slice();
      if (!prizes.length) { const b = bottles.find((x) => x.ri === 1); prizes = [{ b, prize: b.prize, slot: "treat", gift: true }]; }
      const g = $("rt-show"), n = prizes.length, w = Math.min(84, 330 / n), x0 = 195 - (n - 1) * w / 2;
      const art = (p, x, y, s) => p.slot === "clown" ? clownPlush(p.prize.id, x, y, 56 * s) : onShelf(p.prize.id, x, y, s);
      let s = `<rect x="-10" y="-270" width="410" height="760" fill="#3a2a1a" opacity=".32"/>` +
        `<g class="${reduced ? "" : "rt-pop"}" style="transform-box:fill-box;transform-origin:50% 0%"><path d="M30,110 H360 L372,128 L360,146 H30 L18,128Z" fill="#b8643e" ${S(2.2)}/><path d="M36,116 H354" stroke="#d68a6a" stroke-width="1.6"/>` +
        `<text x="195" y="135" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="19" font-weight="700" letter-spacing="2" fill="#f5ecd6">${prizes[0].gift ? "A TREAT FOR TRYING!" : n > 1 ? "YOUR PRIZES!" : "YOUR PRIZE!"}</text></g>` +
        `<rect x="20" y="168" width="350" height="128" rx="14" fill="#efe4cc" ${S(2.2)}/><rect x="28" y="176" width="334" height="112" rx="10" fill="none" stroke="${GOLD}" stroke-width="2"/><rect x="34" y="268" width="322" height="7" rx="3" fill="#c48e58" ${S(1.6)}/>`;
      prizes.forEach((p, i) => { s += `<g id="rt-sp${i}" data-take="${i}" style="cursor:pointer" opacity="${reduced ? 1 : 0}"><rect x="${(x0 + i * w - w / 2).toFixed(1)}" y="180" width="${w.toFixed(1)}" height="92" fill="#efe4cc" opacity="0"/><ellipse cx="${(x0 + i * w).toFixed(1)}" cy="269" rx="${(w * .3).toFixed(1)}" ry="2.4" fill="#3a2a1a" opacity=".2"/>${art(p, +(x0 + i * w).toFixed(1), p.slot === "clown" ? 270 : 268, Math.min(1, w / 76))}</g>`; });
      s += Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2, x = 195 + 178 * Math.cos(a), y = 232 + 98 * Math.sin(a); return `<g class="${reduced ? "" : "rt-twinkle"}" style="transform-box:fill-box;transform-origin:50% 50%;animation-delay:${(i * .12).toFixed(2)}s"><path d="${starPath(x, y, i % 2 ? 7 : 10, .45)}" fill="${i % 3 ? GOLD : "#efd9a6"}" ${S(1.2)}/></g>`; }).join("");
      g.innerHTML = s;
      cap.textContent = prizes[0].gift ? "No ringers this time, so the clowns give you a treat anyway!" : `You won ${n} prize${n > 1 ? "s" : ""}! Tap to skip.`;
      // the fanfare, and each prize popping in, one after another
      if (snd) snd.notes([[523, 0, 1], [659, 1, 1], [784, 2, 1], [1047, 3, 2], [784, 5, 1], [1047, 6, 3], [880, 10, 1], [988, 11, 1], [1047, 12, 1], [1319, 13, 4]], 220, { vol: .16 });
      const pops = prizes.map((p, i) => later(() => { const e = $(`rt-sp${i}`); if (!e) return; e.setAttribute("opacity", "1"); e.classList.add("rt-pop"); e.style.transformBox = "fill-box"; e.style.transformOrigin = "50% 100%"; cheer(); if (snd) snd.tone(880 + i * 110, 0, .14, { vol: .12 }); }, reduced ? 0 : 900 + i * 650));
      let done = false;
      const finish = () => {
        if (done) return; done = true; skipShow = null; pops.forEach(clearTimeout); prizes.forEach((p, i) => { const e = $(`rt-sp${i}`); if (e) e.setAttribute("opacity", "1"); });
        cap.textContent = prizes[0].gift ? "A treat for trying! Tap it to put it on your cart." : n > 1 ? "Tap a prize to put it in your room." : "Tap your prize to put it in your room.";
        row.innerHTML = `<button type="button" class="rt-btn" id="rt-again">Toss again</button>`;
        takeFrom = prizes;
        $("rt-again").addEventListener("click", restart);
      };
      skipShow = finish;
      later(finish, reduced ? 400 : 900 + n * 650 + 2600);
    }
    // after the win: tap a prize on the board to put it in your room (a tick shows it's gone home)
    let takeFrom = null;
    svg.addEventListener("click", (e) => {
      const t = takeFrom && e.target.closest && e.target.closest("[data-take]"); if (!t) return;
      const i = +t.dataset.take, p = takeFrom[i], x = +(t.querySelector("rect").getAttribute("x")) + +(t.querySelector("rect").getAttribute("width")) / 2;
      host.setPick(p.slot, p.prize.id);
      takeFrom.forEach((q, k) => { const m = $(`rt-tk${k}`); if (m && q.slot === p.slot) m.remove(); });
      t.insertAdjacentHTML("beforeend", `<g id="rt-tk${i}" class="${reduced ? "" : "rt-pop"}" style="transform-box:fill-box;transform-origin:50% 50%"><circle cx="${x}" cy="190" r="9" fill="#7d8f55" ${S(1.6)}/><path d="M${x - 4},190 l3,3 l5,-6" fill="none" stroke="#f5ecd6" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`);
      cap.textContent = p.slot === "clown" ? `${p.prize.name} is on your top shelf now!` : `${p.prize.name} is on your treat cart now!`;
      if (snd) snd.notes([[784, 0, 1], [1047, 1, 2]], 320, { vol: .14 });
    });
    function restart() {
      takeFrom = null; left = RINGS; won = []; ended = false; flying = false; aim = null; row.innerHTML = "";
      bottles.forEach((b) => { b.rings = []; });
      draw(); cap.textContent = "Pull back on your ring, aim, and let go to toss it.";
    }

    draw();
    host.fit(el.querySelector(".rt-stage"), svg, { w: 390, h: 470, maxH: 690 });
    return () => timers.forEach(clearTimeout);
  }

  // ---------- picker tiles (viewBox 0 0 80 80) ----------
  const ridersTile = (o, api) => `<rect x="6" y="6" width="68" height="68" rx="16" fill="#e4d1ad" ${S(2.4)}/>` +
    (o.horses.length > 1 ? `<g transform="translate(26 44) scale(.8)">${horse(o.horses[0], api, 2.4)}</g><g transform="translate(52 40) scale(.8)">${horse(o.horses[1], api, 2.4)}</g>`
      : `<g transform="translate(38 42) scale(1.05)">${horse(o.horses[0], api, 2.2)}</g>`);
  // (strict Mr. Picky: the canopy tile was a roof floating in the air) the canopy now sits on its little carousel: brass poles,
  // the centre column and the round platform
  const canopyTile = (o) => `<ellipse cx="40" cy="73" rx="30" ry="5" fill="#caae88" ${S(1.8)}/><path d="M17,58 V71 M63,58 V71 M28,60 V74 M52,60 V74" stroke="${GOLD}" stroke-width="2.4"/><rect x="36" y="56" width="8" height="18" rx="2" fill="#efe4cc" ${S(1.4)}/>` +
    `<g transform="translate(0 2)">${canopy(o, 40, 16, 44, 32, .7)}</g><circle cx="40" cy="16" r="4.5" fill="${GOLD}" ${S(1.6)}/>`;
  const clownTile = (o) => clownPlush(o.id, 40, 78, 56);
  const treatTile = (o) => treat(o.id, 40, 72, 1.15);
  // (strict Mr. Picky: the strings met in mid-air) the bunch is now tied to a little brass weight
  const balloonsTile = (o, api) => bunch(o, 40, 72, null, .44) + `<path d="M34,79 L36,72 H44 L46,79Z" fill="${GOLD}" ${S(1.6)}/><circle cx="40" cy="71" r="2" fill="none" ${S(1.2)}/>`;
  const wallTile = (o, api) => { const id = api.uid("fwt"); return `<defs>${wallPattern(id, o, .62)}</defs><rect x="6" y="6" width="68" height="68" rx="16" fill="url(#${id})" ${S(2.6)}/>`; };
  const floorTile = (o, api) => { const id = api.uid("fft"); return `<defs><clipPath id="${id}"><rect x="6" y="6" width="68" height="68" rx="16"/></clipPath></defs><g clip-path="url(#${id})"><g transform="translate(6 6) scale(.6)">${floorArt(o, 0, 0, 114, 114)}</g></g><rect x="6" y="6" width="68" height="68" rx="16" fill="none" ${S(2.6)}/>`; };
  const buntingTile = (o) => `<rect x="6" y="6" width="68" height="68" rx="16" fill="#e4d1ad" ${S(2.4)}/>` + buntingArt(o, CANOPIES[0], 2, 78, 22, 10, 3, null, 1.15);
  const prizeTile = (o) => `<rect x="10" y="64" width="60" height="7" rx="3" fill="${C.wood}" ${S(2)}/>` + prize(o.id, 40, 65, null);
  const cartTile = (o) => `<g transform="translate(-4 -248) scale(.56)">${cartArt(o)}</g>`;

  // the room's music (room-music.js plays it; Jaime 2026-12-27: "add some music to all of the special rooms"):
  // a band-organ waltz, soft and slow (the carousel's own tune, turned right down), with the
  // glockenspiel taking the tune now and then. C major, 3/4 at 80; about 2 minutes
  const MUSIC = {
    bpm: 80, meter: 3, level: 5.32, echo: [1.5, 0.2], accLo: 48, pattern: "waltz3",
    inst: { lead: "organ", alt: "glock", acc: "organ", bass: "organ" }, mix: { acc: 0.32, bass: 0.55 },
    sections: {
      A: { chords: "C Am Dm G7 C A7 Dm G7",
        tune: "E5:2 G5:1 | C6:2 A5:1 | F5:2 D5:1 | B4:1 D5:1 F5:1 | E5:2 G5:1 | C#5:1 E5:1 G5:1 | F5:2 A5:1 | G5:2 r:1" },
      A2: { chords: "C Am Dm G7 C A7 Dm,G7 C",
        tune: "E5:2 G5:1 | C6:2 A5:1 | F5:2 D5:1 | B4:1 D5:1 F5:1 | E5:2 G5:1 | C#5:1 E5:1 G5:1 | F5:2 D5:1 | C5:3" },
      B: { chords: "F Dm C A7 Dm G7 C G7",
        tune: "A5:2 F5:1 | D5:1 F5:1 A5:1 | G5:2 E5:1 | E5:1 C#5:1 A4:1 | F5:2 D5:1 | B4:1 D5:1 G5:1 | E5:2 C5:1 | D5:2 r:1" },
    },
    form: [{ s: "A" }, { s: "A2" }, { s: "B", lead: "alt", oct: 1 }, { s: "A2" }, { s: "B" }, { s: "A2", lead: "alt", oct: 1 }],
  };
  R.add({
    music: MUSIC,
    id: "fair2", title: "Carousel Hall", sub: "at the Fair", building: "fair", view: [W, H], mark: MARK, needs: [],
    slots: [
      { id: "riders", label: "Riders", options: RIDERS, tile: ridersTile, pickTitle: "Pick the carousel's riders" },
      { id: "canopy", label: "Canopy", options: CANOPIES, tile: canopyTile, pickTitle: "Pick the carousel's canopy" },
      { id: "clown", label: "Top Shelf", options: CLOWNS, tile: clownTile, pickTitle: "Which clown plushie did you win?" },
      { id: "shelf2", label: "Middle Shelf", options: SHELF_MID, tile: prizeTile, pickTitle: "Pick a prize for the middle shelf" },
      { id: "shelf3", label: "Bottom Shelf", options: SHELF_LOW, tile: prizeTile, pickTitle: "Pick a prize for the bottom shelf" },
      { id: "treat", label: "Treat", options: TREATS, tile: treatTile, pickTitle: "Pick a fair treat" },
      { id: "balloons", label: "Balloons", options: BALLOONS, tile: balloonsTile, pickTitle: "Pick your balloons" },
      { id: "cart", label: "Cart", options: CARTS, tile: cartTile, pickTitle: "Pick the treat cart's paint" },
      { id: "bunting", label: "Bunting", options: BUNTINGS, tile: buntingTile, pickTitle: "Pick the bunting" },
      { id: "wall", label: "Wallpaper", options: WALLS, tile: wallTile },
      { id: "floor", label: "Floor", options: FLOORS, tile: floorTile },
      { id: "ring", label: "Brass Ring", hidden: true, options: [{ id: "none", name: "Not yet" }, { id: "got", name: "Brass Ring" }], tile: () => "" },
    ],
    activities: [{ id: "toss", label: "Ring Toss", title: "Ring Toss", sub: "at Carousel Hall", icon: TOSS_ICON, pin: { x: 38.5, y: 72 }, open: ringToss }],
    talk: { clown: ["Honk honk! I'm the prize!", "You won me fair and square.", "Have you tried the ring toss?", "Best seat in the hall, up here.", "I can see the whole carousel from here!"] },
    groups: [
      { id: "carousel", label: "Carousel", slots: ["riders", "canopy"] },
      { id: "stall", label: "Prize Stall", slots: ["clown", "shelf2", "shelf3"] },
      { id: "treats", label: "Treats", slots: ["treat", "cart", "balloons"] },
      { id: "hall", label: "Hall", slots: ["wall", "floor", "bunting"] },
    ],
    draw,
  });
})();
