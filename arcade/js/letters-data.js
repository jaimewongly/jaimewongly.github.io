/* Letters from friends: every letter (Jaime, 2026-12-30). The voices are the approved round 2
 * (side notes letters-voices.md + letters-samples-2.md): 2 to 4 sentences, mostly the friend's own news, plain on a
 * first read, no puzzles, no guilt, no "miss you", no counts of days, no exclamation marks, never ending on a
 * question. Each friend keeps their habit (Baba's exact times, Capy starting mid-thought, Jingles's one aside in
 * brackets, Leelee's P.S. clue, Rosie naming her tea, Tumble's drawer list, Pepper's "Anyway.", Hazel opening on the
 * weather, Cheese's "Update:", Mabel's "Field note:", Lion's one chess or kitchen comparison, Blueberry saying what
 * he can see). Bugs: beetles, fireflies, caterpillars and snails only.
 *
 * k: "own" (any time), "season" (s: the town's season), "play" (g: game ids from arcade.played, opened in the last
 * week), "outfit" (w: the closet piece in cozy.wardrobe, {item} filled from its colour). Sign-offs come from SIGN. */
(function () {
  "use strict";
  const SIGN = { baba: "Baba", capy: "Capy", jingles: "Love, Jingles", leelee: "Leelee", rosie: "Love, Rosie", tumble: "Tumble", pepper: "Pepper",
    hazel: "Love, Hazel", cheese: "Cheese", mabel: "Mabel", lion: "Your friend, Lion", blueberry: "Blueberry" };
  // the closet's colour names (dress-up/js/closet.js), as they read in a sentence
  const W = {
    baba: { p: "neck", n: { red: "red", yellow: "yellow", sky: "sky blue", forest: "forest green", dots: "polka dot" } },
    capy: { p: "fruit", n: { peach: "peach", lime: "lime", strawberry: "strawberry", pineapple: "pineapple", orange: "orange", banana: "banana", yuzu: "yuzu" } },
    jingles: { p: "hat", n: { teal: "teal and red", sky: "sky and butter", mint: "mint and coral", navy: "navy and red" } },
    leelee: { p: "bow", n: { mustard: "mustard", mint: "mint", coral: "coral", sky: "sky blue", red: "red" } },
    rosie: { p: "pot", n: { pink: "rosebud pink", sage: "rosebud sage", butter: "rosebud butter", blue: "butter and blue", peach: "peach and sage", dots: "pink polka dot", hearts: "mint hearts", stripes: "cafe stripes" } },
    tumble: { p: "overalls", n: { denim: "denim", tomato: "tomato red", mint: "mint", mustard: "mustard" } },
    pepper: { p: "neck", n: { red: "red", sky: "sky blue", mint: "mint", mustard: "mustard" } },
    hazel: { p: "flowers", n: { pink: "pink", white: "white", yellow: "yellow", coral: "coral" } },
    lion: { p: "crown", n: { gold: "gold", silver: "silver", rose: "rose gold" } },
  };
  const L = [
    // ---------------- Baba: dry, few words, exact times; trains one letter in three, reading and tea the rest ----------------
    { id: "baba-rain-book", f: "baba", k: "own", t: "Rained from 9 until 11, so I sat on the porch with a book and a pot of tea. Finished the book. Good ending. I've started the next one already." },
    { id: "baba-first-snow", f: "baba", k: "season", s: "winter", t: "First snow last night. The 7:15 train was twenty minutes late behind the snowplough, so I made porridge in the station and shared it with the driver. Early night tonight." },
    { id: "baba-capy-visit", f: "baba", k: "own", t: "Walked over to the lagoon at 2 o'clock with a flask of tea for Capy. He was asleep. I drank both cups and sat with him until 3 anyway. A good visit." },
    { id: "baba-car-12", f: "baba", k: "own", t: "The 4:40 freight came in with car 12 coupled on backwards. Nobody noticed but me. I turned it round by 5 and had my tea at 5:10, which is when I like it." },
    { id: "baba-smoky-tea", f: "baba", k: "own", t: "Rosie gave me a tin of smoky tea. I had the first pot at 8 this morning and a second at 8:30. Not sure about it yet. I'll try it again tomorrow." },
    { id: "baba-library", f: "baba", k: "own", t: "Library day. Took three books back at 10 and came home with four. The librarian said nothing about it. Kind of her." },
    { id: "baba-leaves-line", f: "baba", k: "season", s: "autumn", t: "Leaves on the line this morning, so the 6:50 ran slow all the way to the bridge. I don't mind a slow run in autumn. You see more." },
    { id: "baba-summer-step", f: "baba", k: "season", s: "summer", t: "Too warm for tea at noon, so I had it at 6 instead, on the step, with the window open. The last train went by at 9:05. Quiet after that." },
    { id: "baba-spring-puddle", f: "baba", k: "season", s: "spring", t: "Rain from 7 until 10. The puddle by the signal box is back, the one I step round every spring. Read two chapters between trains." },
    { id: "baba-yard", f: "baba", k: "play", g: ["shunting-yard"], t: "Somebody sorted the freight cars in the yard this week, in the right order too. Nothing left for me to do at 3, so I had my tea early. Thank you." },
    { id: "baba-circuit", f: "baba", k: "play", g: ["slitherlink"], t: "You laid some track for me this week. I took the 11:20 round it twice to be sure. Smooth all the way." },
    { id: "baba-neck", f: "baba", k: "outfit", t: "Wore the {item} neckerchief on the 8:15 this morning. The driver said it suits me. I think he's right." },

    // ---------------- Capy: slow and contented, starts in the middle of a thought ----------------
    { id: "capy-float", f: "capy", k: "own", t: "The lagoon was warm enough today to float without trying. A crab sat on my foot most of the afternoon and I didn't have the heart to move him." },
    { id: "capy-golf-ball", f: "capy", k: "play", g: ["teeny-golf"], t: "Another golf ball landed in the lagoon this week. It might be one of yours from the other day, so I've put it on the shelf by the door for you. The fish seemed sorry to see it go." },
    { id: "capy-rain", f: "capy", k: "own", t: "So it rained after all, and I stayed in the water, since I was already wet. Baba came by with tea and an umbrella. We shared both." },
    { id: "capy-flat-rock", f: "capy", k: "own", t: "Which is why I've moved my nap to the flat rock by the reeds. It gets the sun until four. The ducks have agreed to share it." },
    { id: "capy-winter", f: "capy", k: "season", s: "winter", t: "Still too cold for floating, so I sit at the edge with my feet in, just to check. Leelee lent me a long scarf. I've been wearing it to bed." },
    { id: "capy-lilies", f: "capy", k: "season", s: "summer", t: "And then the water lilies opened, all of them on the same morning. I floated past each one very slowly so none of them would feel left out." },
    { id: "capy-frogs", f: "capy", k: "season", s: "spring", t: "Turns out the frogs are back. They sing from dusk until I fall asleep, which isn't long. Good neighbours." },
    { id: "capy-leaves", f: "capy", k: "season", s: "autumn", t: "Mostly leaves on the water this week, red ones and yellow ones. I let a few drift onto my back and wore them home." },
    { id: "capy-lagoons", f: "capy", k: "play", g: ["little-lagoons"], t: "Someone joined up the little lagoons this week, I heard. I went and sat in the biggest one for a while. It was very good." },
    { id: "capy-fruit", f: "capy", k: "outfit", t: "Still wearing the {item} you picked for my head. It stays on even when I float, mostly. A duck tried to take it once and then thought better of it." },

    // ---------------- Jingles: a performer off duty, warm, laughs at himself; one aside in brackets ----------------
    { id: "jingles-tent", f: "jingles", k: "own", t: "Pip and I put the big tent up this morning in record time (a record for us, which isn't saying much). It stood for a whole hour before the middle pole sat down. We had lunch underneath it anyway." },
    { id: "jingles-oranges", f: "jingles", k: "own", t: "Rehearsed the new juggling act all afternoon. I can now keep three oranges in the air for nearly a minute (the fourth is in a hedge somewhere). Pip clapped, which is his job, but I'll take it." },
    { id: "jingles-pancakes", f: "jingles", k: "own", t: "Made pancakes for the whole troupe this morning. The first one went on the ceiling (tradition). The rest were very good, if I say so myself." },
    { id: "jingles-sums", f: "jingles", k: "play", g: ["patchwork-sums"], t: "Somebody did the sums at teatime this week, and every plate came out right. I'd like to say I helped (I ate a scone). Thank you for keeping the tea table honest." },
    { id: "jingles-meadow", f: "jingles", k: "play", g: ["big-top-meadow"], t: "The tents in the meadow are all pitched just so this week, every one in its proper place. I walked round them twice with my hat off. Fine work (much finer than mine)." },
    { id: "jingles-snow", f: "jingles", k: "season", s: "winter", t: "Snow on the big top, so the show is off until it slides down on its own. I spent the day mending costumes by the stove (I sewed one sleeve shut). Pip says it's a new look." },
    { id: "jingles-daisies", f: "jingles", k: "season", s: "spring", t: "The meadow is full of daisies again, so we practised tumbling on the soft grass. I fell over a great deal (artistically, I'd like it noted). Not one bruise." },
    { id: "jingles-lanterns", f: "jingles", k: "season", s: "summer", t: "Long evenings, so we did the show outside under the lanterns. A breeze took my hat halfway through (it came back for the bow). A lovely crowd: Capy, Hazel and three ducks." },
    { id: "jingles-autumn", f: "jingles", k: "season", s: "autumn", t: "Swept the leaves out of the ring this morning, then did a cartwheel and brought half of them back in (my own fault). Pip helped me sweep again. Cocoa after." },
    { id: "jingles-hat", f: "jingles", k: "outfit", t: "Wearing the {item} jester hat today, the one you chose. Its bells are louder than my old ones (I've jingled down the lane all morning). People can hear me coming, which is the point." },

    // ---------------- Leelee: neat and bookish, dry, loves lunch; a P.S. with a plain clue ----------------
    { id: "leelee-pork-buns", f: "leelee", k: "own", t: "Had two pork buns for lunch in the Conservatory, under the big fern. The new vine has reached the second shelf since Monday. I found the word \"tendril\" in a crossword and have been saying it all afternoon.", ps: "A clue for you: green climber on old walls (3 letters)." },
    { id: "leelee-noodles", f: "leelee", k: "own", t: "Lunch today was a bowl of noodles so long I lost track of which end I started at. Then I finished a library book on the bench outside, a mystery where the gardener did it. I suspected him from page four.", ps: "A clue for you: what a panda munches, and what grows up both sides of this paper (6 letters)." },
    { id: "leelee-comfy", f: "leelee", k: "play", g: ["plain-crossword"], t: "You finished one of my crosswords this week, I saw. I checked every square, out of habit, and not one was wrong. I had an egg tart to celebrate on your behalf.", ps: "A clue for you: a red garden flower with thorns (4 letters)." },
    { id: "leelee-dim-sums", f: "leelee", k: "play", g: ["kakuro"], t: "Somebody did the sums at my dim sum counter this week, and every column added up. I put a basket of har gow aside for you as a thank-you. They won't keep, so I may have to eat them.", ps: "A clue for you: half a dozen (3 letters)." },
    { id: "leelee-fog", f: "leelee", k: "season", s: "winter", t: "Cold enough today that the Conservatory windows fogged up on the inside. I wrote the word \"snug\" in one of them, then felt silly and wiped it off. Hot soup for lunch, twice.", ps: "A clue for you: it falls in winter and melts in spring (4 letters)." },
    { id: "leelee-seedlings", f: "leelee", k: "season", s: "spring", t: "The seedlings in the Conservatory are up, all in a row on the bottom shelf. I've labelled every pot in my best writing. One label says \"mystery\", because I forgot what I planted.", ps: "A clue for you: a new shoot, just out of the seed (6 letters)." },
    { id: "leelee-cold-noodles", f: "leelee", k: "season", s: "summer", t: "Too hot for steamed buns, so lunch was cold noodles with cucumber in the shade. I read a whole book of short stories. Each one was just the right length for a glass of iced tea.", ps: "A clue for you: a cool summer drink made with lemons (8 letters)." },
    { id: "leelee-fiddlehead", f: "leelee", k: "season", s: "autumn", t: "The big fern has a new frond, curled up tight like the top of a violin. I looked it up and the word is \"fiddlehead\", which pleased me all afternoon. Pumpkin dumplings for lunch.", ps: "A clue for you: red or green, picked in autumn, good in a pie (5 letters)." },
    { id: "leelee-bow", f: "leelee", k: "outfit", t: "I've been wearing the {item} bow you picked out, and Rosie said it matches her teapot. It doesn't, but it was kind of her. Dumplings for lunch, as always.", ps: "A clue for you: what you tie a ribbon into (3 letters)." },

    // ---------------- Rosie: a warm grand-auntie with opinions; names the tea she's drinking ----------------
    { id: "rosie-pot", f: "rosie", k: "outfit", t: "Thank you for my new {item} pattern. I wore it to open the shop this morning, and three regulars asked where I got it, so I told them a friend picked it out. I'm having jasmine tea as I write this, still wearing it." },
    { id: "rosie-pip-usual", f: "rosie", k: "own", t: "Pip came in this morning and, for the first time ever, didn't order his usual. I was so surprised I forgot to charge him. Earl Grey in my cup today, and the shop smells of the lemon cake I burnt a little." },
    { id: "rosie-lenteja", f: "rosie", k: "own", t: "Lenteja came in for a pot of oolong and stayed three hours, reading every paper on the rack. She left a very good tip and a little cat hair on every chair. Rooibos for me this afternoon, with honey." },
    { id: "rosie-mittens", f: "rosie", k: "season", s: "winter", t: "Snow on the shop step this morning, so I put out a mat and a basket of mittens for anyone who forgot theirs. Baba took a pair and brought them back washed. Ginger tea today, to keep the chill off." },
    { id: "rosie-usual", f: "rosie", k: "play", g: ["the-usual"], t: "Someone has been fetching the regulars their teas this week, and not one tin was wrong. Camel said his was the best he's had in years. I'm having a cup of his blend now, to see what the fuss is about." },
    { id: "rosie-cryptic", f: "rosie", k: "play", g: ["teacup-cryptics"], t: "You solved one of my cryptic crosswords this week. I've been stuck on one clue in the paper since Tuesday, so I'm a little jealous. Peppermint tea today, for clear thinking." },
    { id: "rosie-spot", f: "rosie", k: "play", g: ["spot-of-tea"], t: "I hear you tidied the shop after one of my busy mornings and put every cup back where it goes. I couldn't find a thing out of place. Darjeeling today, in the good cup." },
    { id: "rosie-pansies", f: "rosie", k: "season", s: "spring", t: "The window boxes are full of pansies again, and three customers have asked to buy them. They aren't for sale, but I gave one lady a cutting. Jasmine tea this morning, with the door propped open." },
    { id: "rosie-iced", f: "rosie", k: "season", s: "summer", t: "Iced tea is outselling hot tea for the first time this year, which I take personally. I've made a peach one to win people round. Peach iced tea in my own glass as I write this." },
    { id: "rosie-apples", f: "rosie", k: "season", s: "autumn", t: "Hazel brought me a sack of apples, so the shop has smelled of apple cake all week. Pepper has had three slices and says she's only had one. Chai today, with a cinnamon stick." },

    // ---------------- Tumble: scrappy and honest, owns up; lists what turned up in the drawer ----------------
    { id: "tumble-seed", f: "tumble", k: "own", t: "This week in the drawer: two odd socks, a button, a pencil stub and one of Cheese's sunflower seeds. I ate the seed. I told Cheese, and he said it was fine." },
    { id: "tumble-ruff", f: "tumble", k: "own", t: "I borrowed Jingles's ruff for a day to see how it looked on me. It looked very good, but it was itchy, so I gave it back with a note. The drawer this week had a sock with a hole and a sock with a bigger hole." },
    { id: "tumble-pairs", f: "tumble", k: "play", g: ["sock-drawer"], t: "You sorted the sock drawer this week and matched every pair. I'd hidden one striped sock under the lining as a test. You found that too." },
    { id: "tumble-closet", f: "tumble", k: "play", g: ["dress-up"], t: "You were in the Closet the other day, I could tell, because everything was hung up straighter than I leave it. I've put most things back where you had them. Most." },
    { id: "tumble-overalls", f: "tumble", k: "outfit", t: "I've worn the {item} overalls every day since you picked them out, even to bed. They have a pocket I hadn't noticed before. So far it holds a marble and a peanut." },
    { id: "tumble-mittens", f: "tumble", k: "season", s: "winter", t: "Found in the drawer this week: a mitten, a different mitten, and a scarf that goes with neither. I wore all three to go sledding with Pip. Warm enough." },
    { id: "tumble-leaf-pile", f: "tumble", k: "season", s: "autumn", t: "I meant to rake the leaves outside the Closet and jumped in the pile instead. Then I raked them again, properly. The drawer this week had a sock with a leaf stuck to it, which I've kept." },
    { id: "tumble-hammock", f: "tumble", k: "season", s: "summer", t: "Too hot to nap in the drawer, so I've moved to the hammock by the pond. Found this week: a shell, a bottle cap and one sandal. Nobody has asked for the sandal." },
    { id: "tumble-spring", f: "tumble", k: "season", s: "spring", t: "Spring cleaning. I emptied the whole drawer onto the floor to sort it, and it's still on the floor. So far: nine socks, a kite string and a very old biscuit, which I did not eat." },

    // ---------------- Pepper: confident, wry, a little competitive, brisk; "Anyway." ----------------
    { id: "pepper-cushion", f: "pepper", k: "own", t: "Made the three-cushion shot in the parlour today, first try, with Luigi watching. He says he blinked and missed it. Anyway. The new chalk came, and it's the good blue kind." },
    { id: "pepper-parlour", f: "pepper", k: "play", g: ["billiards"], t: "Saw your score on the parlour board this week. Respectable. I've practised that bank shot every evening since, purely for fun. Anyway, the table has new felt and it runs very fast." },
    { id: "pepper-blimp-play", f: "pepper", k: "play", g: ["masyu"], t: "You took my blimp round the clouds this week, I noticed: my seat cushion had moved. Neat flying. Anyway, I've polished the goggles for next time." },
    { id: "pepper-cake", f: "pepper", k: "own", t: "Baked a lemon cake for the parlour regulars, my first ever, and it rose on one side only. They ate it in under ten minutes. Anyway, I'm calling that a win." },
    { id: "pepper-windy", f: "pepper", k: "season", s: "winter", t: "Too windy for the blimp, so I spent the week indoors beating everyone at the parlour, kindly. Cheese nearly won one game. Anyway, I made us both hot chocolate afterwards." },
    { id: "pepper-sunset", f: "pepper", k: "season", s: "summer", t: "Flew the blimp out over the lagoon at sunset and waved at Capy, who waved back without opening his eyes. Best flight of the year. Anyway, I've got a sunburnt nose." },
    { id: "pepper-autumn", f: "pepper", k: "season", s: "autumn", t: "The view from the blimp is all orange and red this week. I flew low over Hazel's garden and she shook her rake at me, fondly. Anyway, the parlour has a new cue rack." },
    { id: "pepper-spring", f: "pepper", k: "season", s: "spring", t: "First proper flight of the spring, all the way to the far hills and back before lunch. Blueberry tried to race me from the trail. Anyway, he was very close." },
    { id: "pepper-neck", f: "pepper", k: "outfit", t: "Wearing the {item} neckerchief you chose. Lion said it's a winning colour, which I already knew. Anyway, I beat him at nine-ball after." },

    // ---------------- Hazel: a practical gardener; always opens on the weather ----------------
    { id: "hazel-tiles", f: "hazel", k: "own", t: "Grey and still today, good weather for working. The tiles by the windmill had heaved up again, so I spent the morning standing on them one at a time until they settled. My knees have opinions about it." },
    { id: "hazel-frost", f: "hazel", k: "season", s: "winter", t: "Hard frost this morning, the kind that crunches. I put straw over the bulbs and brought the watering can inside before it could freeze. Nothing to do now but wait for spring, which suits me fine." },
    { id: "hazel-tulips", f: "hazel", k: "season", s: "spring", t: "Soft rain all morning, the good kind that soaks in. The tulips by the gate came up overnight, all red but one yellow. I've decided the yellow one is my favourite." },
    { id: "hazel-beans", f: "hazel", k: "season", s: "summer", t: "Hot and dry, so I watered at six this morning before the sun got high. The beans have reached the tops of their poles. I had a nap in their shade after lunch." },
    { id: "hazel-raking", f: "hazel", k: "season", s: "autumn", t: "Windy and bright, perfect for raking. I filled six sacks with leaves and put the best acorns in a jar for the windowsill. My tail is full of twigs." },
    { id: "hazel-tile-garden", f: "hazel", k: "play", g: ["tile-garden"], t: "Clear and cold this morning. I saw you'd been working in the tile garden, every tile matched and cleared. It looks tidier than I ever leave it." },
    { id: "hazel-rain-garden", f: "hazel", k: "play", g: ["rain-garden"], t: "Showers on and off all day. I saw you'd set out the watering cans in the rain garden, and every bed got its share. The flowers looked very pleased with themselves." },
    { id: "hazel-fence", f: "hazel", k: "own", t: "Overcast and mild. Spent the afternoon mending the fence by the windmill, then sat on it to test it. It held." },
    { id: "hazel-flowers", f: "hazel", k: "outfit", t: "Bright and breezy today. I've been wearing my hat with the {item} flowers you picked out, and Daisy asked twice if they were real. I let her sniff them to check." },

    // ---------------- Cheese: an earnest tinkerer, small things are big news; "Update:" ----------------
    { id: "cheese-north-tube", f: "cheese", k: "own", t: "Update: the bend in the north tube is finished. I ran through it eleven times to test it, then once more for fun. My cheeks are full of seeds from the bowl at the end." },
    { id: "cheese-gear", f: "cheese", k: "own", t: "Update: the brass gear in the workshop clock finally turns all the way round without sticking. I oiled it and sang to it, and I think the singing helped. The clock is now only two minutes slow." },
    { id: "cheese-shell", f: "cheese", k: "own", t: "Update: found a shell at the tide pools the size of my paw. It's on the windowsill with the others. That makes the shelf full, so I'm building another shelf." },
    { id: "cheese-tubes", f: "cheese", k: "play", g: ["hamster-tubes"], t: "Update: someone joined up all the tubes this week, so every house reaches the snack bowl. I checked each route personally. All excellent, all tasty." },
    { id: "cheese-clocks", f: "cheese", k: "play", g: ["clockwork-workshop"], t: "Update: every clock in the workshop is ticking at the right speed, thanks to you. I sat in the middle of them and listened for an hour. It sounds like rain." },
    { id: "cheese-crab", f: "cheese", k: "play", g: ["tide-pools"], t: "Update: you got the little crab round every shell at the tide pools and home before the water came in. I watched from the rocks. A very tidy route." },
    { id: "cheese-stove", f: "cheese", k: "season", s: "winter", t: "Update: I built a tube from my bed to the warm spot by the stove, so I never have to touch the cold floor. It's the best thing I've ever made. Pip wants one." },
    { id: "cheese-sunflowers", f: "cheese", k: "season", s: "spring", t: "Update: planted sunflower seeds in a row by the back door, and only ate a few. Two have come up. I check on them every morning before breakfast." },
    { id: "cheese-low-tide", f: "cheese", k: "season", s: "summer", t: "Update: went to the tide pools at low tide to count crabs. Lost count at nine, because one went under a rock and came out somewhere else. I've drawn a map." },
    { id: "cheese-acorn-cups", f: "cheese", k: "season", s: "autumn", t: "Update: Hazel gave me a bag of acorn cups and I've made them into tiny bowls. They hold exactly one seed each. I've set the table for twelve." },

    // ---------------- Mabel: a careful observer, quietly delighted; "Field note:" and exactly where ----------------
    { id: "mabel-stag", f: "mabel", k: "own", t: "Field note: a stag beetle under the third flowerpot from the gate, bigger than last year's. He let me watch him for a whole minute before he walked off, which I took as a kindness." },
    { id: "mabel-fireflies", f: "mabel", k: "season", s: "summer", t: "Field note: the fireflies are out by the pond, starting about half an hour after sunset. I counted eleven, lost track, and just sat and watched instead, which I recommend." },
    { id: "mabel-caterpillar", f: "mabel", k: "own", t: "Field note: a green caterpillar on the bean plant by Hazel's fence, eating one leaf in a very straight line. I came back after lunch and he'd finished it. He looked very satisfied." },
    { id: "mabel-snail", f: "mabel", k: "season", s: "spring", t: "Field note: a snail crossing the path by the museum steps at about nine this morning. I sat on the bottom step and waited for him to reach the other side. It took most of my tea." },
    { id: "mabel-ladybirds", f: "mabel", k: "season", s: "autumn", t: "Field note: three ladybirds tucked together under loose bark on the oak by the pond, settling in for winter. I didn't disturb them. I've tied a ribbon round the tree so nobody else does either." },
    { id: "mabel-winter", f: "mabel", k: "season", s: "winter", t: "Field note: no beetles about at all this week, which is right for the cold. I've been cleaning my magnifying glass instead and sorting last year's notes. Forty-one beetles in them, and I remember every one." },
    { id: "mabel-blue-beetle", f: "mabel", k: "own", t: "Field note: a shiny blue beetle on the Conservatory window ledge, in the sun, around three o'clock. I watched him through the glass so I wouldn't startle him. He polished one leg for a long time." },
    { id: "mabel-match", f: "mabel", k: "play", g: ["beetle-match"], t: "Field note: you've been peeking under the leaves and rocks in Beetle Match, and finding the pairs. I keep the same kind of list at home, though mine fills up more slowly. The ladybird is my favourite." },
    { id: "mabel-circuit", f: "mabel", k: "play", g: ["circuit-trace"], t: "Field note: someone laid every copper trace on my circuit boards this week, with not a crossing anywhere. I checked them all with my magnifying glass. A beetle walked along one of them, which I took as approval." },

    // ---------------- Lion: gracious, a touch formal; one chess or kitchen comparison ----------------
    { id: "lion-pickle", f: "lion", k: "own", t: "Pickle and I played a long game yesterday, and he found a move I had never seen. I shook his paw and asked him to show it to me twice more. Like a good dough, a new idea needs time to rise, and I shall give this one time." },
    { id: "lion-chess", f: "lion", k: "play", g: ["chess-pals"], t: "You played at my board this week, and played well. You pressed your advantage the way a good cook keeps the oven hot: steadily and without fuss. I have been studying your opening since." },
    { id: "lion-jazz", f: "lion", k: "play", g: ["jazz-jam"], t: "I hear you sat in with the band this week and kept time on my old bass. Steady hands, like a chef who never rushes the sauce. The band would gladly have you back." },
    { id: "lion-pizza", f: "lion", k: "play", g: ["sunny-slice"], t: "You worked the pizza oven this week, I'm told, and the orders went out hot. A busy kitchen is much like the middle of a chess game: everything at once, and the calm player wins. Well done." },
    { id: "lion-bread-table", f: "lion", k: "season", s: "winter", t: "The kitchen is the warmest room in winter, so I have moved my chessboard onto the bread table. Daisy beat me there yesterday, fair and square. I blame the smell of the bread, which distracts me terribly." },
    { id: "lion-terrace", f: "lion", k: "season", s: "summer", t: "Summer evenings are made for a slow game on the terrace and a bowl of cold tomato soup. I played Luigi until the light went, and we agreed a draw like gentlemen. The soup, like a well-timed castle, was exactly right." },
    { id: "lion-pear", f: "lion", k: "own", t: "I tried a new pizza this week, pear and walnut. Like a bold opening, it either works or it doesn't, and this one did. It goes on the menu on Monday." },
    { id: "lion-knight", f: "lion", k: "season", s: "autumn", t: "The evenings draw in, and nobody is in a hurry, which suits a long game. I baked a pumpkin loaf and taught Daisy how the knight moves. She picked it up the way good dough rises: quietly, and faster than you'd think." },
    { id: "lion-spring", f: "lion", k: "season", s: "spring", t: "The first basil is up in the kitchen window, so the pizza tastes of spring again. I find a fresh herb works like a fresh opening: the same old board, and suddenly everything is interesting. Pickle agrees." },
    { id: "lion-crown", f: "lion", k: "outfit", t: "I have been wearing the {item} crown you chose, and it suits a quiet game very well. Like a fresh apron, it makes me stand up straighter. Pickle says I look very grand." },

    // ---------------- Blueberry: the newest friend, earnest, plain-spoken, a bit proud; says what he can see ----------------
    { id: "blueberry-lookout", f: "blueberry", k: "own", t: "Made it up to the lookout today without stopping once. From up here I can see the whole ranch, the river, and Baba's train going round the hill. I'm going to sit a while before I go down." },
    { id: "blueberry-trail", f: "blueberry", k: "play", g: ["trail-ride"], t: "You rode me up the trail again this week, one word at a time. From the third bend I could see the sunset coming on, all orange over the cliffs. We got there in time." },
    { id: "blueberry-stuck", f: "blueberry", k: "own", t: "Got stuck on a word halfway up the cliff today, so I stopped and ate a carrot. From the ledge I could see Daisy's carrot patch, which made me feel better about it. Got the word in the end." },
    { id: "blueberry-snow", f: "blueberry", k: "season", s: "winter", t: "Snow on the trail, so I took the low path along the creek. I can see my own hoofprints going all the way back to the ranch. It looks like a long way, and it was." },
    { id: "blueberry-spring", f: "blueberry", k: "season", s: "spring", t: "The trail is all mud and wildflowers now. From the big rock I can see the whole valley gone green. I got to the top without slipping once, which I'm a bit proud of." },
    { id: "blueberry-dawn", f: "blueberry", k: "season", s: "summer", t: "Hot out on the trail, so we started at dawn. From the lookout I can see the river shining and someone's little boat on it. I had a long drink at the trough after." },
    { id: "blueberry-ridge", f: "blueberry", k: "season", s: "autumn", t: "From the ridge today I could see every tree in the valley turning, yellow on our side and red on the far side. I took the long way home just to keep looking. The ranch had apples waiting." },
    { id: "blueberry-shoes", f: "blueberry", k: "own", t: "New shoes from the farrier this week, and they fit just right. From the gate I can see where the trail starts, and I've been looking at it all morning. Going up first thing tomorrow." },
  ];
  window.LETTERS_DATA = { SIGN, W, L };
})();
