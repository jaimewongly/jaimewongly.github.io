/* Holiday cards (Jaime, 2026-12-30): folded cards from friends for the holidays she picked, a kind of seasonal card
 * (js/letters-cards.js draws them the same way: a baked front with the friend standing in it live, the inside cover and
 * the note). No religious themes anywhere, and Halloween stays cute.
 *   arcadeday  Arcade Day, the town's birthday (Dec 27, the app's launch day): a different friend hosts each year, the whole cast signs
 *   newyear    New Year's, fireworks and a fresh start
 *   lunar      Lunar New Year: lanterns, dumplings, red envelopes, the year's animal (cultural only); dates in LNY
 *   valentine  Valentine's Day, the friendship kind
 *   fools      April Fools' Day: the front pretends to be something else, the inside lets the joke out
 *   earth      Earth Day: gardens and tree planting
 *   harvest    Harvest Thanks, mid-October (for Canada, the US and everywhere): a harvest table among friends
 *   halloween  the Halloween SEASON, all of October: twenty cards, about one a week (four Octobers' worth)
 *
 * WHEN THEY COME (the rule; js/letters.js follows it):
 *  - Each holiday has a window (WIN below, the town's own clock): a one-day holiday from 3 days before to 3 days after
 *    (Arcade Day Dec 24-30, New Year's Dec 29-Jan 4, Valentine's Feb 11-17, April Fools' Mar 29-Apr 4, Earth Day
 *    Apr 19-25), Lunar New Year from 3 days before its first day to 6 after, Harvest Thanks Oct 8-16. While it is open,
 *    that holiday has one turn a year: one card (Halloween has one turn a WEEK of October: Oct 1-7, 8-14, 15-21,
 *    22-28 and 29-31).
 *  - A holiday card goes ahead of everything else: the season's card, postcards and letters wait for the next mail.
 *  - It may come EARLY: when its window is open and nothing is pinned on the board, it comes even though the usual
 *    3 to 5 day wait isn't over, as long as the last piece of mail was read at least 20 hours ago (so a one-day
 *    holiday is never missed, and two pieces never land on top of each other). After it, the usual wait starts again.
 *  - Two holidays open at once (Valentine's inside the Lunar New Year fortnight, Harvest Thanks inside Halloween
 *    week two): the one first in ORDER comes first, the other with the next mail while its window is still open.
 *  - The season's card still comes once a season: a holiday never takes its turn, it only goes first; the season's
 *    card comes with the next mail after it (the Christmas card still comes Dec 21 to Jan 6, around New Year's).
 *  - Each holiday is its own loop group ("card:<holiday>", js/letters-loop.js): nothing of it repeats until every
 *    card of that holiday has come; then from the beginning. The Halloween twenty take four Octobers to see them all.
 * Saved with the letters (cozy.letters.v1) as S.hol = { "<holiday>": "<turn>" } (turn: "2027", or "2027-w2" for a
 * Halloween week).
 *
 * {town} in a card's words or greeting is the town's name as she has it now (js/town-name.js, COZY_TOWN.get(), the default
 * unless she renamed it in Edit town), filled in when the card is shown, so a renamed town shows its own name.
 * {animal} in a Lunar New Year card is that year's animal (LNY).
 * window.LETTERS_HOLIDAYS = { town(), ORDER, WIN, LNY, cards, LOOK, turn(s, d), fill(text, d), lunar(y) } */
(function () {
  "use strict";
  // the town's name, always fresh (js/town-name.js); "our town" only if that file is missing
  const town = () => { try { const n = window.COZY_TOWN ? window.COZY_TOWN.get() : window.TOWN_NAME; if (n) return String(n); } catch (e) { /* below */ } return "our town"; };
  const O = "#7a4e32";
  const ol = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

  // ---------- when ----------
  // Lunar New Year's first day, and the year's animal, by year
  const LNY = {
    2026: ["02-17", "Horse"], 2027: ["02-06", "Goat"], 2028: ["01-26", "Monkey"], 2029: ["02-13", "Rooster"], 2030: ["02-03", "Dog"],
    2031: ["01-23", "Pig"], 2032: ["02-11", "Rat"], 2033: ["01-31", "Ox"], 2034: ["02-19", "Tiger"], 2035: ["02-08", "Rabbit"],
    2036: ["01-28", "Dragon"], 2037: ["02-15", "Snake"], 2038: ["02-04", "Horse"], 2039: ["01-24", "Goat"], 2040: ["02-12", "Monkey"],
    2041: ["02-01", "Rooster"], 2042: ["01-22", "Dog"], 2043: ["02-10", "Pig"], 2044: ["01-30", "Rat"], 2045: ["02-17", "Ox"],
  };
  // the windows, as "MM-DD" from and to (a window that runs over New Year's belongs to the year it ends in).
  // lunar: days around LNY's first day instead. weekly: one turn a week of the window.
  const WIN = {
    arcadeday: { name: "Arcade Day", win: ["12-24", "12-30"] },
    newyear: { name: "New Year's", win: ["12-29", "01-04"] },
    valentine: { name: "Valentine's Day", win: ["02-11", "02-17"] },
    fools: { name: "April Fools' Day", win: ["03-29", "04-04"] },
    earth: { name: "Earth Day", win: ["04-19", "04-25"] },
    lunar: { name: "Lunar New Year", lunar: [-3, 6] },
    harvest: { name: "Harvest Thanks", win: ["10-08", "10-16"] },
    halloween: { name: "Halloween", win: ["10-01", "10-31"], weekly: true },
  };
  const ORDER = ["arcadeday", "newyear", "valentine", "fools", "earth", "lunar", "harvest", "halloween"];
  const DAY = 864e5;
  const day0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dateOf = (y, md) => new Date(y, +md.slice(0, 2) - 1, +md.slice(3, 5));
  function lunar(y) { const e = LNY[y]; return e ? { day: dateOf(y, e[0]), animal: e[1] } : null; }
  // the holiday's turn on day d ("2027", "2027-w2"), or null when its window is shut
  function turn(s, d = new Date()) {
    const w = WIN[s]; if (!w) return null;
    const t = day0(d), y = t.getFullYear();
    if (w.lunar) {
      for (const yy of [y, y + 1]) {
        const l = lunar(yy); if (!l) continue;
        const a = (t - l.day) / DAY; if (a >= w.lunar[0] - 0.01 && a <= w.lunar[1] + 0.01) return String(yy);
      }
      return null;
    }
    let from = dateOf(y, w.win[0]), to = dateOf(y, w.win[1]), ky = y;
    if (from > to) {   // over New Year's
      if (t >= from) { to = dateOf(y + 1, w.win[1]); ky = y + 1; } else from = dateOf(y - 1, w.win[0]);
    }
    if (t < from || t > to) return null;
    return w.weekly ? `${ky}-w${Math.floor(Math.round((t - from) / DAY) / 7)}` : String(ky);
  }
  // {animal} filled in (and {town}, unless keepTown: a delivered card keeps {town}, so a rename reaches old mail too)
  function fill(text, d = new Date(), keepTown) {
    let s = String(text == null ? "" : text);
    if (s.indexOf("{animal}") >= 0) {
      const y = d.getFullYear(), now = lunar(y), l = now && day0(d) >= new Date(now.day - DAY) ? now : lunar(y - 1) || now;
      s = s.split("{animal}").join(l ? l.animal : "New Year");
    }
    return keepTown ? s : s.split("{town}").join(town());
  }

  // ---------- the cards ----------
  // s: the holiday. scene: card-scenes-h.js. greetIn: the inside's greeting when it differs (April Fools' fronts
  // pretend). sign: the sign-off when it isn't the friend's own. all: every friend's seal under the note.
  const cards = [
    { id: "card-hol-arcadeday-baba", f: "baba", s: "arcadeday", scene: "hol-arcadeday-baba", greet: "Happy Birthday, {town}!", sign: "Baba, and all of us", all: true,
      t: "It's {town}'s birthday today, so we've hung bunting all the way from the station to the square. Lion baked the cake, Pudding did the icing and Jingles carried it across, very slowly, with both hands. Everyone has signed this card, even the ones whose paws are too big for the pen. Happy birthday to our town, and thank you for being part of it." },
    { id: "card-hol-newyear-pepper", f: "pepper", s: "newyear", scene: "hol-newyear-pepper", greet: "Happy New Year",
      t: "Took the blimp up at a quarter to midnight to watch the fireworks from above, which is the only proper way to see them. They went off right under me, gold and pink and green, all over the square. Anyway, the year has started, and I'm calling it a good one already." },
    { id: "card-hol-newyear-blueberry", f: "blueberry", s: "newyear", scene: "hol-newyear-blueberry", greet: "Hello, New Year",
      t: "Rode up the trail to the top of the hill before midnight, with a flask of cocoa and a blanket. When the fireworks started I could see the whole town lit up below me. A fresh start, and the trail clear all the way ahead. Happy New Year." },
    { id: "card-hol-lunar-leelee", f: "leelee", s: "lunar", scene: "hol-lunar-leelee", greet: "Happy Lunar New Year",
      t: "Folded dumplings all afternoon for the reunion supper, two hundred and twelve of them, and Lion only ate four before they were cooked. The red lanterns are up along the bamboo path for the Year of the {animal}. Wishing you a lucky, peaceful year.",
      ps: "A clue for you: round and red, they hang along the path all week (8)." },
    { id: "card-hol-lunar-lion", f: "lion", s: "lunar", scene: "hol-lunar-lion", greet: "Year of the {animal}",
      t: "The square is full of lanterns tonight, and a red envelope comes with this card, for luck in the Year of the {animal}. Somebody asked me to lead the lion dance this year. I told them I've been practising my whole life." },
    { id: "card-hol-valentine-rosie", f: "rosie", s: "valentine", scene: "hol-valentine-rosie", greet: "Happy Valentine's Day",
      t: "I've baked heart-shaped shortbread for everyone who comes in for tea this week, because a friend is a friend whatever the date. Rooibos today, with a drop of honey. There's a cup saved for you by the window." },
    { id: "card-hol-valentine-capy", f: "capy", s: "valentine", scene: "hol-valentine-capy", greet: "To a good friend",
      t: "...and then I made paper hearts for everyone at the lagoon and floated them out on leaf boats, one for each friend. Yours was the yellow one. It went the furthest." },
    { id: "card-hol-fools-jingles", f: "jingles", s: "fools", scene: "hol-fools-jingles", greet: "Merry Christmas", greetIn: "April Fools'",
      t: "April Fools'. It isn't Christmas at all, I checked the calendar twice. I found this card at the bottom of the costume trunk and it seemed a shame to waste it, so Pip and I made the snow out of paper. It took all morning, and most of it is still in my hat. Happy first of April." },
    { id: "card-hol-fools-cheese", f: "cheese", s: "fools", scene: "hol-fools-cheese", greet: "Big news", greetIn: "April Fools'",
      t: "Update: I can now confirm that the moon is made of cheese. I saw the holes myself, through the big telescope at the observatory. (April Fools'. It's rock. I checked twice, and I'm still a little disappointed.)" },
    { id: "card-hol-earth-hazel", f: "hazel", s: "earth", scene: "hol-earth-hazel", greet: "Happy Earth Day",
      t: "Planted six little oaks along the lane today, one for every acorn I buried last autumn and forgot about. Daisy brought the watering can and the moles brought nothing, but they watched very kindly. In fifty years there'll be shade all the way to the windmill." },
    { id: "card-hol-harvest-camel", f: "camel", s: "harvest", scene: "hol-harvest-camel", greet: "Harvest thanks",
      t: "Delivered: four pies, two loaves, a basket of apples and one enormous squash, all to the same long table in the orchard. Everyone brought something, and everyone stayed until the lanterns came on. Thankful for good friends and a full table." },
    { id: "card-hol-arcadeday-rosie", f: "rosie", s: "arcadeday", scene: "hol-arcadeday-rosie", greet: "Happy Birthday, {town}", sign: "Rosie, and all of us", all: true,
      t: "We held {town}'s birthday tea outside the shop this year, with every teapot I own and two I borrowed. Skunky brought a cake as tall as the door, and Baba poured for an hour without spilling a drop. Everyone has signed this card, so it's rather crowded. Happy birthday to our town." },
    { id: "card-hol-arcadeday-capy", f: "capy", s: "arcadeday", scene: "hol-arcadeday-capy", greet: "Happy Birthday, {town}", sign: "Capy, and all of us", all: true,
      t: "...and then we had {town}'s birthday party at the lagoon, with the cake on a raft so everyone could reach it. Mostly it drifted. Pip kept pushing it back. Everyone signed the card, some of them with wet paws. Happy birthday to our town." },
    { id: "card-hol-arcadeday-jingles", f: "jingles", s: "arcadeday", scene: "hol-arcadeday-jingles", greet: "Happy Birthday, {town}", sign: "Jingles, and all of us", all: true,
      t: "Pip and I put the big tent up for {town}'s birthday, and this time it stayed up all evening. I juggled three cupcakes and only dropped the one I was going to eat anyway. Everybody has signed this card, even Pip, with his nose. Happy birthday to our town." },
    { id: "card-hol-newyear-snowball", f: "snowball", s: "newyear", scene: "hol-newyear-snowball", greet: "Happy New Year",
      t: "Kept the shop open until midnight, with cocoa on the counter for anyone walking home from the fireworks. Nineteen cups by my count, and Jingles had three of them. In the shop window this week: gold-dusted truffles, for the new year." },
    { id: "card-hol-newyear-pip", f: "pip", s: "newyear", scene: "hol-newyear-pip", greet: "Happy New Year",
      t: "Every boat in the harbour sounded its horn at midnight, and the fireworks went up right over the lighthouse. Balanced on my nose for the whole countdown: a party hat. It stayed on for the cheer, too. Happy New Year from the pier." },
    { id: "card-hol-lunar-skunky", f: "skunky", s: "lunar", scene: "hol-lunar-skunky", greet: "Happy Lunar New Year",
      t: "Baked almond cookies and little pineapple tarts all week for the Year of the {animal}, and wrapped them in red paper with gold string. Leelee showed me how to fold the corners. Got to go, the second tray is nearly done." },
    { id: "card-hol-lunar-camel", f: "camel", s: "lunar", scene: "hol-lunar-camel", greet: "Year of the {animal}",
      t: "Delivered: thirty bags of mandarins, a box of red envelopes and one very long paper dragon, carried in three trips. Every door on the lane has a lantern up for the Year of the {animal}. Wishing you a lucky, happy year." },
    { id: "card-hol-valentine-hazel", f: "hazel", s: "valentine", scene: "hol-valentine-hazel", greet: "Happy Valentine's Day",
      t: "Planted a heart of crocus bulbs in the garden last autumn and forgot all about it, as usual. This morning, there it was, purple and gold. I'm counting it as a valentine from my past self, and sending you this one from my present self." },
    { id: "card-hol-valentine-luigi", f: "luigi", s: "valentine", scene: "hol-valentine-luigi", greet: "To a dear friend",
      t: "The kittens made valentines at the kitchen table all afternoon, one for every friend in town and one for the music box. There is glitter on everything, mostly on them. Tonight's tune on the music box: a slow waltz, for friends." },
    { id: "card-hol-fools-tumble", f: "tumble", s: "fools", scene: "hol-fools-tumble", greet: "Lost: one sock", greetIn: "April Fools'",
      t: "April Fools'. It isn't lost at all, I'm wearing it, and its pair is on my other foot. I put up eleven posters before breakfast, and Mabel has already been round twice to help me look. I'll tell her soon. Happy first of April." },
    { id: "card-hol-fools-gator", f: "gator", s: "fools", scene: "hol-fools-gator", greet: "Spotted at the pond", greetIn: "April Fools'",
      t: "April Fools'. It was me the whole time, behind the reeds, holding up a garden hose with a sock on the end. I practised the wave for a week and wrote every step down in my notebook. Daisy believed it for nearly an hour." },
    { id: "card-hol-earth-daisy", f: "daisy", s: "earth", scene: "hol-earth-daisy", greet: "Happy Earth Day",
      t: "Planted a whole new row today: carrots, radishes, and one sunflower for the moles, who asked nicely. I've started a compost heap behind the shed, and the moles are very proud of it. Happy Earth Day from the patch." },
    { id: "card-hol-earth-mabel", f: "mabel", s: "earth", scene: "hol-earth-mabel", greet: "Happy Earth Day",
      t: "Field note: sowed a strip of wildflowers along the hedge today, for the beetles, and built them a little house of logs and pinecones. Two ladybirds moved in before I had even finished the roof. I've written them both down." },
    { id: "card-hol-earth-pip", f: "pip", s: "earth", scene: "hol-earth-pip", greet: "Happy Earth Day",
      t: "Tidied the whole beach this morning with a bucket and a long stick: bottle caps, string, and one boot, which turned out to be Baba's. Balanced on my nose afterwards: the empty bucket, for a full minute. The sand looks lovely." },
    { id: "card-hol-harvest-lion", f: "lion", s: "harvest", scene: "hol-harvest-lion", greet: "Harvest thanks",
      t: "Made pumpkin soup in the biggest pot in town, enough for everyone and a second bowl for Jingles. Somebody asked if I'd grown the pumpkins myself. I told them a lion has many talents. Thankful for full bowls and good company." },
    { id: "card-hol-harvest-hazel", f: "hazel", s: "harvest", scene: "hol-harvest-hazel", greet: "Harvest thanks",
      t: "Gathered hazelnuts all week and filled nine baskets, then remembered where I'd hidden last year's, which made eleven. I've shared them all round town. Thankful for friends who don't mind nuts in everything." },
    { id: "card-hol-harvest-baba", f: "baba", s: "harvest", scene: "hol-harvest-baba", greet: "Harvest thanks",
      t: "The 3:10 harvest special came in with cars of apples, pumpkins and squash, and I had every crate unloaded by 4:45. Then we all had pie on the platform at 5. Thankful for a full train and a quiet track home." },
    // Halloween: twenty, about one a week through October (four Octobers to see them all)
    { id: "card-hol-halloween-luigi", f: "luigi", s: "halloween", scene: "hol-halloween-luigi", greet: "Happy Halloween",
      t: "The kittens have chosen their costumes: two ghosts, a pumpkin and a ball of yarn, which was nobody's idea but has stuck. Tonight's tune on the music box: something spooky, played softly, so nobody gets frightened." },
    { id: "card-hol-halloween-skunky", f: "skunky", s: "halloween", scene: "hol-halloween-skunky", greet: "Trick or treat",
      t: "Pumpkin cookies with orange icing all week, and ginger cats with currant eyes. Trick-or-treaters get two each at the bakery door, three if the costume is very good. Got to go, a small ghost is knocking." },
    { id: "card-hol-halloween-tumble", f: "tumble", s: "halloween", scene: "hol-halloween-tumble", greet: "Happy Halloween",
      t: "This week in the drawer: a pirate hat, one eye patch, a paper crown and every sweet wrapper from last night, smoothed out flat. I went trick-or-treating as a sock. Nobody guessed, but everyone gave me a sweet anyway." },
    { id: "card-hol-halloween-daisy", f: "daisy", s: "halloween", scene: "hol-halloween-daisy", greet: "Pumpkin time",
      t: "The pumpkin patch came in enormous this year, and the biggest one is taller than me. The moles and I carved faces into the little ones and lit them along the carrot rows. They look friendly, mostly. The moles say boo." },
    { id: "card-hol-halloween-pip", f: "pip", s: "halloween", scene: "hol-halloween-pip", greet: "Happy Halloween",
      t: "We put a pumpkin lantern at the top of the lighthouse, so every boat coming in tonight gets a grin. Balanced on my nose today: a small pumpkin, for nearly a minute. Then it rolled into the harbour, and a boat brought it back." },
    { id: "card-hol-halloween-snowpig", f: "snowpig", s: "halloween", scene: "hol-halloween-snowpig", greet: "Spooky skies",
      t: "Took the balloon up at dusk to see the pumpkin lanterns all over town, and the moon came up as orange as one of them. Highest tonight: level with the old house on the hill, where someone was waving a sheet out of the top window. Probably Jingles." },
    { id: "card-hol-halloween-lenteja", f: "lenteja", s: "halloween", scene: "hol-halloween-lenteja", greet: "Happy Halloween",
      t: "Someone keeps turning the pumpkin by the tea shop door to face the wall, so I keep turning it back to the street, where it belongs. I'm going to the party as a cat. It's a very good costume, everyone says so." },
    { id: "card-hol-halloween-mabel", f: "mabel", s: "halloween", scene: "hol-halloween-mabel", greet: "Hello, October",
      t: "Field note: a snail on the porch pumpkin this evening, going slowly round it twice, which I'm counting as trick-or-treating. The pumpkin lanterns were lit all along the garden path by six. I'm dressing up as a toadstool." },
    { id: "card-hol-halloween-jingles", f: "jingles", s: "halloween", scene: "hol-halloween-jingles", greet: "Happy Halloween",
      t: "Led the costume parade down the high street this evening, with my drum and my best hat. Pip went as a pumpkin and I went as a slightly bigger pumpkin. Nobody fell over, which is a first for a parade of ours." },
    { id: "card-hol-halloween-pepper", f: "pepper", s: "halloween", scene: "hol-halloween-pepper", greet: "Sweet swap",
      t: "Held a sweet swap on the parlour porch after trick-or-treating. I traded two toffees for one peppermint, which was a bad trade, and I'd make it again. Anyway, the best costume was Cheese, dressed as a wedge of cheese." },
    { id: "card-hol-halloween-leelee", f: "leelee", s: "halloween", scene: "hol-halloween-leelee", greet: "Happy Halloween",
      t: "Led the lantern walk along the bamboo path tonight, forty little lanterns bobbing in a line. Lion carried the biggest one, then asked someone to hold it for him. Pumpkin dumplings for everyone at the end.",
      ps: "A clue for you: it grins on the step and glows all night (7)." },
    { id: "card-hol-halloween-capy", f: "capy", s: "halloween", scene: "hol-halloween-capy", greet: "Happy Halloween",
      t: "...and then we bobbed for apples at the lagoon, which is a little bit cheating, because the apples float right up to you. I got four. A crab got one. Happy Halloween from the water." },
    { id: "card-hol-halloween-snowball", f: "snowball", s: "halloween", scene: "hol-halloween-snowball", greet: "Happy Halloween",
      t: "Dressed the shop window up as a haunted house this week, with marshmallow ghosts in every room and a chocolate cat on the roof. Nobody was frightened, but everyone was hungry. In the shop window this week: pumpkin fudge." },
    { id: "card-hol-halloween-blueberry", f: "blueberry", s: "halloween", scene: "hol-halloween-blueberry", greet: "Moonlit hayride",
      t: "Pulled the hay wagon up the trail and back three times tonight, under a moon as big as a pumpkin. Everyone sang the whole way, mostly the same song. Lanterns on every fence post, and the trail clear all the way home." },
    { id: "card-hol-halloween-rosie", f: "rosie", s: "halloween", scene: "hol-halloween-rosie", greet: "Happy Halloween",
      t: "Every teapot in the shop is wearing a little knitted pumpkin cosy this week, and the meringues have come out shaped like ghosts. Spiced apple tea in my cup today, with cinnamon. Do come by in your costume." },
    { id: "card-hol-halloween-lion", f: "lion", s: "halloween", scene: "hol-halloween-lion", greet: "Happy Halloween",
      t: "Judged the pumpkin carving in the square today. Forty pumpkins and forty winners, because I could not choose, and a lion is always fair. Mine had a crown carved in it, naturally. It was not in the contest." },
    { id: "card-hol-halloween-hazel", f: "hazel", s: "halloween", scene: "hol-halloween-hazel", greet: "Happy Halloween",
      t: "Hung tiny lanterns all through the oak by my door, one on every branch. I'd planned to fill the hollow with acorns for trick-or-treaters, then forgot where the hollow was, so they're in a basket on the step. Happy Halloween from the oak." },
    { id: "card-hol-halloween-gator", f: "gator", s: "halloween", scene: "hol-halloween-gator", greet: "Happy Halloween",
      t: "Raced a hollowed-out pumpkin across the pond this afternoon. I had a steering plan written in my notebook, which the pumpkin did not read. Came second of three, and the pumpkin was very good about it." },
    { id: "card-hol-halloween-camel", f: "camel", s: "halloween", scene: "hol-halloween-camel", greet: "Happy Halloween",
      t: "Delivered: nine costumes, one cape, two pairs of cardboard wings and a box of face paint, all before the trick-or-treating started. The post office has a pumpkin on every step this week. Happy Halloween." },
    { id: "card-hol-halloween-baba", f: "baba", s: "halloween", scene: "hol-halloween-baba", greet: "Happy Halloween",
      t: "Ran the 6:30 lantern special tonight, with a jack-o'-lantern on the engine's lamp and a little one in every carriage window. Back in the station by 7:15. Then cocoa, at 7:20, which is when I like it." },
    // Typhoon (2027-01-01), the water dragon of the floating castles: scenes in card-scenes-t.js
    { id: "card-hol-newyear-typhoon", f: "typhoon", s: "newyear", scene: "hol-newyear-typhoon", greet: "Happy New Year",
      t: "Every castle let off its fireworks at midnight, one after another, and the sky answered with stars. I watched from the top of the keep with my wings wrapped round my knees. The first minute of the year was very quiet, and then it was very bright. Sky tonight: clear, with a great many stars." },
    { id: "card-hol-earth-typhoon", f: "typhoon", s: "earth", scene: "hol-earth-typhoon", greet: "Happy Earth Day",
      t: "Planted a small tree in the castle garden today, in the rain, which felt like the right weather for it. The clouds watered it for me, so I only held the stake. It is no taller than my claw, for now. Sky tonight: light rain, then clearing." },
    { id: "card-hol-halloween-typhoon", f: "typhoon", s: "halloween", scene: "hol-halloween-typhoon", greet: "Happy Halloween",
      t: "Lit a pumpkin on every step of the castle wall, and the low clouds drifted over to look. One of them was nearly a ghost, if you squinted, and very polite about it. I left a lantern out for anyone passing. Sky tonight: a big round moon, and a few high clouds." },
  ];

  // ---------- the inside covers: each holiday's colours and motifs ----------
  const star = (r = 8, f = "#f6d77a") => { let p = ""; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * 0.48 : r; p += (i ? "L" : "M") + (Math.cos(a) * rr).toFixed(1) + " " + (Math.sin(a) * rr).toFixed(1); } return `<path d="${p}Z" fill="${f}" ${ol(1.3)}/>`; };
  const heart = (f = "#e86f6a", r = 9) => `<path d="M0 ${r * 0.9} C${-r * 1.3} ${-r * 0.1} ${-r * 0.9} ${-r * 1.1} 0 ${-r * 0.45} C${r * 0.9} ${-r * 1.1} ${r * 1.3} ${-r * 0.1} 0 ${r * 0.9}Z" fill="${f}" ${ol(1.3)}/>`;
  const burst = (c = "#f2c14e") => { let g = ""; for (let i = 0; i < 8; i++) g += `<path d="M0 -4 L0 -11" stroke="${c}" stroke-width="2.6" stroke-linecap="round" transform="rotate(${i * 45})"/>`; return g + `<circle r="2.6" fill="${c}" ${ol(1)}/>`; };
  const lantern = () => `<path d="M0 -13 V-10" stroke="${O}" stroke-width="1.4"/><rect x="-5" y="-11" width="10" height="3" rx="1" fill="#f2c14e" ${ol(1.1)}/><ellipse cy="0" rx="9" ry="8" fill="#e5534b" ${ol(1.3)}/><path d="M-3 -7.5 Q-5 0 -3 7.5 M3 -7.5 Q5 0 3 7.5" fill="none" stroke="#c23f3a" stroke-width="1"/><rect x="-5" y="7" width="10" height="3" rx="1" fill="#f2c14e" ${ol(1.1)}/><path d="M0 10 V15" stroke="#f2c14e" stroke-width="2" stroke-linecap="round"/>`;
  const envelopeRed = () => `<rect x="-7" y="-10" width="14" height="20" rx="2" fill="#e5534b" ${ol(1.3)}/><path d="M-7 -5 L0 0 L7 -5" fill="none" stroke="#c23f3a" stroke-width="1.2"/><circle cy="2" r="3" fill="#f2c14e" ${ol(1)}/>`;
  const dumpling = () => `<path d="M-10 4 Q-10 -6 0 -7 Q10 -6 10 4 Q0 7 -10 4Z" fill="#f6ead4" ${ol(1.3)}/><path d="M-5 -5 Q-4 -1 -5 2 M0 -6 V1 M5 -5 Q4 -1 5 2" fill="none" stroke="#d9c4a2" stroke-width="1.1"/>`;
  const envelope = (f = "#fbe3d6") => `<rect x="-10" y="-7" width="20" height="14" rx="2" fill="${f}" ${ol(1.3)}/><path d="M-10 -6 L0 2 L10 -6" fill="none" ${ol(1.1)}/>` + `<g transform="translate(0 2) scale(.32)">${heart("#e86f6a")}</g>`;
  const tulip = (f = "#f4a7b9") => `<path d="M0 12 V0" stroke="#6f9a52" stroke-width="2.2" stroke-linecap="round"/><path d="M-6 -2 Q-7 -10 -4 -14 L-1.5 -8 L0 -15 L1.5 -8 L4 -14 Q7 -10 6 -2 Q0 3 -6 -2Z" fill="${f}" ${ol(1.2)}/>`;
  const nose = () => `<circle r="7" fill="#e5534b" ${ol(1.3)}/><circle cx="-2.4" cy="-2.4" r="2" fill="#f2918a"/>`;
  const cheese = () => `<path d="M-10 6 L10 6 L10 -2 L-10 -8Z" fill="#f6cf5a" ${ol(1.3)}/><path d="M-10 -8 L10 -2" fill="none" ${ol(1.1)}/><circle cx="-3" cy="1" r="1.8" fill="#e2b444"/><circle cx="4" cy="3" r="1.3" fill="#e2b444"/>`;
  const sprout = () => `<path d="M0 10 V-2" stroke="#6f9a52" stroke-width="2.2" stroke-linecap="round"/><path d="M0 -2 C-3 -9 -10 -9 -11 -4 C-6 -1 -3 -1 0 -2Z" fill="#8fc47a" ${ol(1.2)}/><path d="M0 -4 C3 -12 11 -12 12 -6 C6 -3 3 -3 0 -4Z" fill="#a6cc7c" ${ol(1.2)}/>`;
  const acorn = () => `<path d="M-6 -1 C-6 7 -2 10 0 11 C2 10 6 7 6 -1Z" fill="#d9a05b" ${ol(1.4)}/><path d="M-8 -1 C-8 -7 8 -7 8 -1Z" fill="#9a6a3f" ${ol(1.4)}/>`;
  const jack = () => `<path d="M0 -10 Q-2 -14 1 -16" fill="none" stroke="#7c9a4e" stroke-width="2.2" stroke-linecap="round"/><ellipse rx="12" ry="10" fill="#f0a25c" ${ol(1.4)}/><path d="M-4 -9 Q-6 0 -4 9 M4 -9 Q6 0 4 9" fill="none" stroke="#de8a46" stroke-width="1.2"/><circle cx="-4.5" cy="-2" r="2" fill="#7a4e32"/><circle cx="4.5" cy="-2" r="2" fill="#7a4e32"/><path d="M-5 3 Q0 7 5 3" fill="none" stroke="#7a4e32" stroke-width="1.6" stroke-linecap="round"/>`;
  const ghost = () => `<path d="M-9 9 V-2 Q-9 -12 0 -12 Q9 -12 9 -2 V9 Q6 6 4.5 9 Q2 6 0 9 Q-2 6 -4.5 9 Q-6 6 -9 9Z" fill="#f6efe2" ${ol(1.3)}/><circle cx="-3" cy="-3" r="1.5" fill="#7a4e32"/><circle cx="3" cy="-3" r="1.5" fill="#7a4e32"/><ellipse cx="-5.5" cy="0.5" rx="1.8" ry="1" fill="#f2b7a8"/><ellipse cx="5.5" cy="0.5" rx="1.8" ry="1" fill="#f2b7a8"/>`;
  const candy = (f = "#9b7fd0") => `<path d="M-7 0 L-12 -5 L-12 5Z M7 0 L12 -5 L12 5Z" fill="${f}" ${ol(1.2)}/><ellipse rx="7.5" ry="5.5" fill="${f}" ${ol(1.3)}/><path d="M-3 -4.5 Q-1 0 -3 4.5 M2 -5 Q4 0 2 5" fill="none" stroke="#fdf3e2" stroke-width="1.4"/>`;
  const moon = () => `<path d="M3 -10 A10 10 0 1 0 9 6 A8 8 0 1 1 3 -10Z" fill="#f6d77a" ${ol(1.3)}/>`;
  const apple = () => `<path d="M0 -7 Q-1 -11 1 -13" fill="none" stroke="#8a5e40" stroke-width="1.6"/><path d="M0 -6 C-6 -10 -11 -5 -9 2 C-7 8 -3 9 0 7 C3 9 7 8 9 2 C11 -5 6 -10 0 -6Z" fill="#e0604f" ${ol(1.3)}/><path d="M1 -9 Q6 -13 8 -9 Q4 -7 1 -9Z" fill="#8fc47a" ${ol(1)}/>`;
  const wheat = () => `<path d="M0 12 V-12" stroke="#c99a3a" stroke-width="1.6" stroke-linecap="round"/>` + [-8, -3, 2].map((y) => `<ellipse cx="-3" cy="${y}" rx="2.4" ry="4" fill="#f0c95e" transform="rotate(-25 -3 ${y})" ${ol(1)}/><ellipse cx="3" cy="${y}" rx="2.4" ry="4" fill="#f0c95e" transform="rotate(25 3 ${y})" ${ol(1)}/>`).join("") + `<ellipse cy="-12" rx="2.2" ry="4" fill="#f0c95e" ${ol(1)}/>`;
  const oak = (f = "#e8954f") => `<path d="M0 12 L0 8 C-4 8 -7 6 -6 3 C-10 3 -10 -1 -7 -2 C-10 -4 -9 -8 -5 -7 C-6 -11 -3 -13 0 -14 C3 -13 6 -11 5 -7 C9 -8 10 -4 7 -2 C10 -1 10 3 6 3 C7 6 4 8 0 8" fill="${f}" ${ol(1.4)}/>`;
  const flag = (f) => `<path d="M-8 -8 H8 L0 9Z" fill="${f}" ${ol(1.3)}/>`;
  const cakeBit = () => `<rect x="-9" y="-4" width="18" height="11" rx="2" fill="#f6c6b0" ${ol(1.3)}/><path d="M-9 -1 Q-6 3 -3 -1 Q0 3 3 -1 Q6 3 9 -1 V-4 H-9Z" fill="#fdf3e2" ${ol(1.1)}/><path d="M0 -4 V-10" stroke="#9bc4e2" stroke-width="2.4" stroke-linecap="round"/><path d="M0 -11 Q-2 -14 0 -16 Q2 -14 0 -11Z" fill="#f2c14e" ${ol(0.9)}/>`;
  const LOOK = {
    arcadeday: { wall: "#fbf0d6", win: "#d3e7ee", rib: "#e0874a", page: "#fdf7e8", ink: "#d07a3a", motifs: [() => flag("#e0604f"), () => flag("#7fb0d8"), () => flag("#f2c14e"), cakeBit, () => star(7)] },
    newyear: { wall: "#e4e6f4", win: "#3d4a7e", rib: "#e2b44c", page: "#fbf7ee", ink: "#7d6fb0", motifs: [() => burst("#f2c14e"), () => burst("#e8818a"), () => burst("#7fc4a8"), () => star(7)] },
    lunar: { wall: "#fbe9dc", win: "#f6d7b8", rib: "#d9473f", page: "#fdf6ea", ink: "#c0473e", motifs: [lantern, envelopeRed, dumpling] },
    valentine: { wall: "#fbeae4", win: "#fbe0d4", rib: "#e0605a", page: "#fdf7ef", ink: "#d0605a", motifs: [() => heart("#e86f6a"), () => heart("#f2a65a"), envelope] },
    fools: { wall: "#eef3e0", win: "#d9eef8", rib: "#7fb0d8", page: "#fdf8ea", ink: "#5f97c4", motifs: [nose, () => tulip("#f6b48e"), () => tulip("#f8d877"), cheese] },
    earth: { wall: "#e8f2dc", win: "#d3ecee", rib: "#6fa86e", page: "#fbf7ea", ink: "#5f8f56", motifs: [sprout, acorn, () => oak("#8fc47a")] },
    harvest: { wall: "#f8e8d2", win: "#fbe2bf", rib: "#d0743e", page: "#fcf4e6", ink: "#b8643e", motifs: [apple, wheat, () => oak("#e8954f"), () => oak("#f2c25a")] },
    halloween: { wall: "#efe4f2", win: "#5e4f8e", rib: "#ef9341", page: "#fdf6ea", ink: "#8a62b0", motifs: [jack, ghost, () => candy("#9b7fd0"), () => candy("#7fc4a8"), moon] },
  };

  window.LETTERS_HOLIDAYS = { town, ORDER, WIN, LNY, cards, LOOK, turn, fill, lunar };
})();
