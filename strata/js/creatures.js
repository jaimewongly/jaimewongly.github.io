/* Strata: every prehistoric creature there is to dig up, the eras, the fair odds, and the collection reader.
 * Pure data and one reader: no page logic, no drawing (drawings: bones.js + bones-N.js), so other places can load it.
 *
 * THE DATA HOOK (the museum's Dinosaur Hall reads it):
 *   <script src="../strata/js/creatures.js"></script>
 *   const c = STRATA_FINDS.collection();   // reads this device's save; never writes
 *   c.sets  -> [{ id, name, era, line, complete, got, of, pieces: [{ id, name, found, at }] }]   drawn creatures only
 *   c.count -> { found, total }   (pieces)
 *   c.items -> [{ id, name, group, line, from, found, at }]   the other finds (Hoodoo Digs' fossils, gems, geodes, amber,
 *              Western and lost finds), one per collection spot (the geode is its four colours); c.itemCount -> { found, total }
 * Save key "strata.found": { found: { pieceId: { at: "YYYY-MM-DD" } } }. A damaged save reads as an empty collection.
 *
 * Adding a creature (toward 100): one line in LIST (id with no "-", name, era, a short true fact, its pieces), then its
 * drawing in a group file. Until it is drawn (STRATA_ART.has(id)), it is left out everywhere. */
window.STRATA_FINDS = (() => {
  "use strict";
  const KEY = "strata.found", LEGACY = "hoodoodigs.v1";

  // the eras, top of the cliff to the bottom; layers: how many layers of each a cliff has
  const ERAS = [
    { id: "iceage", name: "Ice Age", ago: "10,000 to 2.5 million years ago", short: "10,000 years", layers: 2 },
    { id: "cretaceous", name: "Cretaceous", ago: "66 to 145 million years ago", short: "66 million years", layers: 4 },
    { id: "jurassic", name: "Jurassic", ago: "145 to 201 million years ago", short: "145 million years", layers: 2 },
    { id: "triassic", name: "Triassic", ago: "201 to 252 million years ago", short: "201 million years", layers: 1 },
    { id: "permian", name: "Permian", ago: "252 to 299 million years ago", short: "252 million years", layers: 1 },
  ];

  // [piece id, its name]; the piece's full name is "<creature> <name>"
  const C = (id, name, era, line, pieces, extra) => Object.assign({ id, name, era, line, pieces: pieces.map(([p, n]) => ({ id: id + "-" + p, part: p, name: name + " " + n })) }, extra || {});
  const SK = ["skull", "skull"], BODY = ["body", "ribs"], TAIL = ["tail", "tail"], LEGS = ["legs", "legs"];
  const LIST = [
    // ---- Ice Age (not dinosaurs: they lived long after them) ----
    C("mammoth", "Woolly mammoth", "iceage", "Not a dinosaur: it lived 65 million years after them. Some were still alive when the pyramids were built.", [SK, ["tusks", "tusks"], BODY, LEGS]),
    C("smilodon", "Sabre-toothed cat", "iceage", "Smilodon's two long top teeth grew up to 28 cm. Over 2,000 have been found in the tar pits of Los Angeles.", [SK, BODY, LEGS]),
    C("direwolf", "Dire wolf", "iceage", "Yes, it was real! A big, heavy wolf of the Ice Age, about the size of the biggest grey wolves today.", [SK, BODY, LEGS]),
    C("woollyrhino", "Woolly rhino", "iceage", "A shaggy rhino with a long flat front horn that it may have used to sweep snow off the grass.", [SK, BODY, LEGS]),
    C("megatherium", "Giant ground sloth", "iceage", "Megatherium was as big as an elephant. It could stand up on its back legs to pull down leafy branches.", [SK, ["arms", "arms"], BODY, LEGS]),
    C("glyptodont", "Glyptodont", "iceage", "A giant armadillo cousin as big as a small car, under a domed shell of over a thousand bony tiles.", [SK, ["shell", "shell"], BODY, TAIL]),
    C("shortbear", "Short-faced bear", "iceage", "One of the biggest bears ever: standing up, it was over 3 metres tall, with long legs for running.", [SK, BODY, LEGS]),
    C("megaloceros", "Irish elk", "iceage", "Not just Irish, and not an elk: a giant deer whose antlers spread up to 3.6 metres, the widest of any deer ever.", [SK, ["antlers", "antlers"], BODY, LEGS]),
    C("mastodon", "American mastodon", "iceage", "Not a mammoth: a lower, stockier cousin that browsed on twigs and leaves. Its name comes from the round bumps on its teeth.", [SK, ["tusks", "tusks"], BODY, LEGS]),
    C("cavebear", "Cave bear", "iceage", "Cave bears ate mostly plants. So many slept through the winters in caves that whole caves in Europe are full of their bones.", [SK, BODY, LEGS]),
    C("cavelion", "Cave lion", "iceage", "Bigger than lions today. People of the Ice Age painted them on the walls of Chauvet Cave in France.", [SK, BODY, LEGS]),
    C("castoroides", "Giant beaver", "iceage", "A beaver as big as a black bear, about 2 metres long, with front teeth up to 15 cm long.", [SK, BODY, LEGS]),
    C("toxodon", "Toxodon", "iceage", "A rhino-sized plant-eater from South America. Charles Darwin bought one of the first Toxodon skulls from a farmer, for eighteen pence.", [SK, BODY, LEGS]),
    C("macrauchenia", "Macrauchenia", "iceage", "Charles Darwin dug up its bones in Patagonia. A long-necked plant-eater whose nose holes sat high on its head, so it may have had a short trunk.", [SK, ["neck", "neck"], BODY, LEGS]),
    C("diprotodon", "Diprotodon", "iceage", "The biggest pouched animal ever: a wombat cousin as big as a hippo, from Australia. Mothers carried their babies in a pouch.", [SK, BODY, LEGS]),
    C("titanis", "Terror bird", "iceage", "Titanis was a tall bird that could not fly, with a huge hooked beak. It is the only terror bird known to have reached North America.", [SK, BODY, LEGS]),
    C("moa", "Giant moa", "iceage", "A bird from New Zealand with no wings at all, not even tiny ones. The females were much bigger than the males: up to 3.6 metres tall, neck stretched up.", [SK, ["neck", "neck"], BODY, LEGS]),
    C("elasmothere", "Elasmotherium", "iceage", "A giant rhino nicknamed the 'Siberian unicorn'. The great dome of bone on its forehead held up one huge horn.", [SK, BODY, LEGS]),
    // ---- Cretaceous ----
    C("alberto", "Albertosaurus", "cretaceous", "Alberta's own tyrannosaur, named after the province. A whole family of them was found together at Dry Island.", [SK, BODY, TAIL, LEGS]),
    C("velo", "Velociraptor", "cretaceous", "Really only about the size of a turkey, and covered in feathers. The movies made it much bigger.", [SK, BODY, TAIL, LEGS]),
    C("borealo", "Borealopelta", "cretaceous", "Found by a miner near Fort McMurray, Alberta, so well kept you can still see its armour and its reddish colour.", [SK, ["armour", "armour"], BODY, TAIL]),
    C("styraco", "Styracosaurus", "cretaceous", "Up to six long spikes stood round its frill. It lived in Alberta, and its name means 'spiked lizard'.", [SK, BODY, TAIL]),
    C("edmonto", "Edmontosaurus", "cretaceous", "Named after the rocks near Edmonton, Alberta. Its beak was backed by hundreds of little grinding teeth.", [SK, BODY, TAIL, LEGS]),
    C("pachy", "Pachycephalosaurus", "cretaceous", "The top of its skull was a solid dome of bone, about 25 cm thick: a built-in helmet.", [SK, BODY, TAIL, LEGS]),
    C("spino", "Spinosaurus", "cretaceous", "Longer than a T. rex, with a tall sail on its back. It waded in rivers and caught fish with a crocodile-like snout.", [SK, ["sail", "sail"], BODY, TAIL, LEGS]),
    C("iguano", "Iguanodon", "cretaceous", "It had a spiky thumb. The first scientists to find one put the spike on its nose by mistake.", [SK, BODY, TAIL, LEGS]),
    C("ptera", "Pteranodon", "cretaceous", "Not a dinosaur but a flying reptile. Its wings spread about 6 metres, and its name means 'wings and no teeth'.", [SK, ["wings", "wings"], BODY], { pose: "fly" }),
    C("mosa", "Mosasaurus", "cretaceous", "A giant sea lizard, not a dinosaur, as long as a school bus. Its closest living cousins may be monitor lizards.", [SK, BODY, ["flippers", "flippers"], TAIL], { pose: "swim" }),
    C("carno", "Carnotaurus", "cretaceous", "Its name means 'meat-eating bull', for the two horns over its eyes. Its arms were even tinier than a T. rex's.", [SK, BODY, TAIL, LEGS]),
    C("therizino", "Therizinosaurus", "cretaceous", "It had the longest finger bones of any animal ever, yet it was a gentle giant that ate plants.", [SK, ["arms", "arms"], BODY, LEGS]),
    C("micro", "Microraptor", "cretaceous", "A crow-sized dinosaur with four wings, one on each arm and leg. Its feathers were glossy black, like a crow's.", [SK, ["wings", "wings"], BODY], { pose: "fly" }),
    C("proto", "Protoceratops", "cretaceous", "About the size of a sheep. Its skulls in the desert may have started old stories of griffins.", [SK, BODY, TAIL]),
    C("dasple", "Daspletosaurus", "cretaceous", "A heavier cousin of T. rex that lived in Alberta and Montana. Its name means 'frightful lizard'.", [SK, BODY, TAIL, LEGS]),
    C("giga", "Giganotosaurus", "cretaceous", "One of the biggest meat-eaters ever, a little longer than T. rex. A fossil hunter found it in Argentina in 1993.", [SK, BODY, TAIL, LEGS]),
    C("baryonyx", "Baryonyx", "cretaceous", "Found in a clay pit in England by a fossil hunter who spotted its huge thumb claw. Fish scales were found in its tummy.", [SK, BODY, TAIL, LEGS]),
    C("deinony", "Deinonychus", "cretaceous", "Its big curved toe claw helped show scientists that dinosaurs could be quick and lively, more like birds than lizards.", [SK, BODY, TAIL, LEGS]),
    C("ornitho", "Ornithomimus", "cretaceous", "Built like an ostrich, with a toothless beak and long legs for running. Ones with feathers were found in Alberta.", [SK, BODY, TAIL, LEGS]),
    C("chasmo", "Chasmosaurus", "cretaceous", "Its long, wide frill had two big windows in it, so it was lighter than it looks. It lived in Alberta.", [SK, BODY, TAIL]),
    C("centro", "Centrosaurus", "cretaceous", "One long horn on its nose and two hooks on its frill. Thousands were found together in Alberta, a whole herd.", [SK, BODY, TAIL]),
    C("pachyrhino", "Pachyrhinosaurus", "cretaceous", "Instead of a nose horn it had a big, flat, bumpy pad of bone. Dozens were found together near Grande Prairie, Alberta.", [SK, BODY, TAIL]),
    C("corytho", "Corythosaurus", "cretaceous", "Its tall round crest looks like an old Greek helmet. The crest was hollow, so it may have made deep, booming calls.", [SK, BODY, TAIL, LEGS]),
    C("maia", "Maiasaura", "cretaceous", "Its name means 'good mother lizard'. Its nests were found with babies in them, so we know the parents looked after their young.", [SK, BODY, ["legs", "tail and legs"], ["nest", "nest"]]),
    C("ourano", "Ouranosaurus", "cretaceous", "A plant-eater with a tall sail on its back, from the Sahara, which was green and full of rivers back then.", [SK, ["sail", "sail"], BODY, TAIL, LEGS]),
    C("patago", "Patagotitan", "cretaceous", "One of the biggest animals ever to walk on land. Its cast in a New York museum is so long that its head pokes out of the room.", [SK, ["neck", "neck"], BODY, TAIL, LEGS]),
    C("quetzal", "Quetzalcoatlus", "cretaceous", "A flying reptile, not a dinosaur, with wings about 10 metres wide. Standing on the ground, it was as tall as a giraffe.", [SK, ["wings", "wings"], BODY]),
    C("elasmo", "Elasmosaurus", "cretaceous", "Its neck was so long that the first scientist to describe it put the head on the end of the tail by mistake.", [SK, ["neck", "neck"], BODY, ["flippers", "flippers"]], { pose: "swim" }),
    C("deinosuchus", "Deinosuchus", "cretaceous", "A giant alligator cousin, not a dinosaur. Its skull alone was nearly as long as a grown-up is tall.", [SK, ["armour", "armour"], BODY, TAIL]),
    C("ovirap", "Oviraptor", "cretaceous", "Its name means 'egg thief', but the eggs it was found with were most likely its own. Its cousins were found sitting on their nests, just like birds.", [SK, BODY, TAIL, LEGS]),
    C("psittaco", "Psittacosaurus", "cretaceous", "Its name means 'parrot lizard', for its beak. One was kept so well that we know its colours: darker on top, paler underneath.", [SK, BODY, TAIL, LEGS]),
    C("euoplo", "Euoplocephalus", "cretaceous", "Even its eyelids had little plates of bone. It lived in Alberta and carried a heavy club of bone on the end of its stiff tail.", [SK, ["armour", "armour"], BODY, ["club", "tail club"]]),
    C("archelon", "Archelon", "cretaceous", "The biggest sea turtle ever found, about 4 metres long. Its shell was a light frame of bony struts instead of a solid dome.", [SK, ["shell", "shell"], BODY, ["flippers", "flippers"]], { pose: "swim" }),
    C("troodon", "Troodon", "cretaceous", "A light, quick hunter with big eyes and a big brain for its size. Its eggs were laid two at a time, standing upright in the nest.", [SK, BODY, TAIL, LEGS]),
    C("kosmo", "Kosmoceratops", "cretaceous", "The most horned face of any dinosaur known: fifteen horns and hooks, ten of them curling down over the top of its frill like a fringe.", [SK, BODY, TAIL]),
    C("amarga", "Amargasaurus", "cretaceous", "A long-neck from Argentina with two rows of tall spines running down its neck. Skin between them may have made a pair of sails.", [SK, ["neck", "neck"], BODY, TAIL, LEGS]),
    C("hesper", "Hesperornis", "cretaceous", "A big diving bird with teeth in its beak. Its wings were tiny stubs, and it swam by kicking its big feet, like a loon.", [SK, BODY, LEGS], { pose: "swim" }),
    C("trex", "T. rex", "cretaceous", "The biggest meat-eater of the badlands, with a huge head and tiny arms.", [["skull", "skull"], ["torso", "ribs"], ["tail", "tail"], ["legs", "legs"]]),
    C("trike", "Triceratops", "cretaceous", "Three horns and a great frill, munching ferns all day.", [["skull", "skull"], ["body", "ribs and front legs"], ["tail", "hips and tail"]]),
    C("ankylo", "Ankylosaurus", "cretaceous", "Covered in armour, with a club on the end of its tail.", [["skull", "skull"], ["body", "armour"], ["tail", "club tail"]]),
    C("para", "Parasaurolophus", "cretaceous", "A duck-billed plant-eater with a long hollow crest it could hoot through.", [["skull", "crested skull"], ["body", "body"], ["tail", "tail"]]),
    // ---- Jurassic ----
    C("diplo", "Diplodocus", "jurassic", "One of the longest dinosaurs ever, about 26 metres from nose to tail, and most of that is neck and tail.", [SK, ["neck", "neck"], BODY, TAIL, LEGS]),
    C("allo", "Allosaurus", "jurassic", "The big meat-eater of its day, about 80 million years before T. rex, with a little bony horn in front of each eye.", [SK, BODY, TAIL, LEGS]),
    C("archaeo", "Archaeopteryx", "jurassic", "Feathered wings like a bird, but a long bony tail like a dinosaur. It was about the size of a raven.", [SK, ["wings", "wings"], BODY], { pose: "fly" }),
    C("compso", "Compsognathus", "jurassic", "One of the smallest dinosaurs, about the size of a chicken. One was found with a lizard in its tummy: its last lunch.", [SK, BODY, TAIL]),
    C("kentro", "Kentrosaurus", "jurassic", "Stegosaurus's smaller cousin from Africa. Its back plates turn into long spikes down its tail.", [SK, ["plates", "plates and spikes"], BODY, TAIL]),
    C("plesio", "Plesiosaurus", "jurassic", "Not a dinosaur: a sea reptile that 'flew' through the water on four flippers. Mary Anning found the first one.", [SK, BODY, ["flippers", "flippers"], TAIL], { pose: "swim" }),
    C("ichthyo", "Ichthyosaurus", "jurassic", "A sea reptile shaped like a dolphin. Its babies were born alive in the sea instead of hatching from eggs.", [SK, BODY, TAIL], { pose: "swim" }),
    C("camara", "Camarasaurus", "jurassic", "The most common big long-neck in North America's Jurassic rocks, with a short, boxy head and spoon-shaped teeth.", [SK, ["neck", "neck"], BODY, TAIL, LEGS]),
    C("dilopho", "Dilophosaurus", "jurassic", "Two thin, rounded crests ran along the top of its head. It didn't really spit or have a neck frill: that was the movies.", [SK, BODY, TAIL, LEGS]),
    C("cerato", "Ceratosaurus", "jurassic", "It had a blade-like horn on its nose and a row of little bony bumps running down its back.", [SK, BODY, TAIL, LEGS]),
    C("megalo", "Megalosaurus", "jurassic", "The first dinosaur ever named, in England in 1824, almost 20 years before the word 'dinosaur' was made up.", [SK, BODY, TAIL, LEGS]),
    C("rhampho", "Rhamphorhynchus", "jurassic", "A flying reptile with a long tail that ended in a little diamond-shaped vane, like a kite's tail. Its teeth pointed forward for catching fish.", [SK, ["wings", "wings"], BODY, TAIL], { pose: "fly" }),
    C("liopleuro", "Liopleurodon", "jurassic", "A short-necked sea reptile with a huge head and four strong flippers, one of the top hunters of the Jurassic seas.", [SK, BODY, ["flippers", "flippers"], TAIL], { pose: "swim" }),
    C("bronto", "Brontosaurus", "jurassic", "Its name means 'thunder lizard'. For a hundred years it was filed under Apatosaurus, until a big study in 2015 gave it its own name back.", [SK, ["neck", "neck"], BODY, TAIL, LEGS]),
    C("mamenchi", "Mamenchisaurus", "jurassic", "A long-neck from China whose neck was about half its whole length, one of the longest necks of any animal ever.", [SK, ["neck", "neck"], BODY, TAIL, LEGS]),
    C("cryolo", "Cryolophosaurus", "jurassic", "Found high on a mountain in Antarctica, which was warmer then. Its crest ran sideways across its head like a fan, so it was nicknamed 'Elvisaurus'.", [SK, BODY, TAIL, LEGS]),
    C("guanlong", "Guanlong", "jurassic", "An early, much smaller cousin of T. rex from China, with a tall thin crest along its snout. Its name means 'crowned dragon'.", [SK, BODY, TAIL, LEGS]),
    C("hetero", "Heterodontosaurus", "jurassic", "A turkey-sized plant-eater with three kinds of teeth, little tusks included, a bit like a mammal's. Its name means 'different-toothed lizard'.", [SK, BODY, TAIL, LEGS]),
    C("dimorpho", "Dimorphodon", "jurassic", "A flying reptile with a big, deep head, a little like a puffin's. Its name means 'two kinds of teeth'. Mary Anning found the first one.", [SK, ["wings", "wings"], BODY, TAIL], { pose: "fly" }),
    C("pterodact", "Pterodactylus", "jurassic", "The very first flying reptile ever found. The first scientist to study it thought it might be a swimming animal.", [SK, ["wings", "wings"], BODY], { pose: "fly" }),
    C("stego", "Stegosaurus", "jurassic", "Big plates down its back and a spiky tail, with a teeny head.", [["skull", "skull"], ["body", "back plates"], ["tail", "spiked tail"]]),
    C("brachio", "Brachiosaurus", "jurassic", "The tallest of them all: a neck like a crane, and front legs longer than its back ones.", [["skull", "skull"], ["neck", "long neck"], ["body", "body"], ["tail", "tail"], ["legs", "legs"]]),
    // ---- Triassic ----
    C("coelo", "Coelophysis", "triassic", "One of the very first dinosaurs. A Coelophysis skull has even been to space, on a space shuttle in 1998.", [SK, BODY, TAIL]),
    C("plateo", "Plateosaurus", "triassic", "One of the first big long-necked plant-eaters. It walked on its back legs, and over a hundred have been found.", [SK, BODY, TAIL, LEGS]),
    C("herrera", "Herrerasaurus", "triassic", "One of the earliest dinosaurs. It is named after Victorino Herrera, the goat farmer who found it in Argentina.", [SK, BODY, TAIL, LEGS]),
    C("posto", "Postosuchus", "triassic", "Not a dinosaur: a crocodile cousin that may have walked on its back legs. It was the top hunter of its time.", [SK, BODY, TAIL, LEGS]),
    C("eoraptor", "Eoraptor", "triassic", "One of the very first dinosaurs, only about a metre long. Its name means 'dawn thief', and it was found in Argentina in 1991.", [SK, BODY, TAIL]),
    C("shoni", "Shonisaurus", "triassic", "A giant ichthyosaur about 15 metres long. It is Nevada's state fossil, and more than 30 were found together in one place.", [SK, BODY, ["flippers", "flippers"], TAIL], { pose: "swim" }),
    C("tanystro", "Tanystropheus", "triassic", "Its neck was longer than its body, yet it had only 13 neck bones, each one very long. It probably fished at the water's edge.", [SK, ["neck", "neck"], BODY, TAIL]),
    C("desmato", "Desmatosuchus", "triassic", "A crocodile cousin that mostly ate plants, covered in bony armour, with long spikes sticking out from its shoulders.", [SK, ["armour", "armour"], BODY, TAIL]),
    C("eudimorpho", "Eudimorphodon", "triassic", "One of the oldest flying reptiles known. It had over a hundred tiny teeth, many of them with little points like a crown.", [SK, ["wings", "wings"], BODY, TAIL], { pose: "fly" }),
    C("placodus", "Placodus", "triassic", "A stocky sea reptile with flat teeth like paving stones, just right for crunching shellfish off the sea floor.", [SK, BODY, LEGS, TAIL], { pose: "swim" }),
    // ---- Permian ----
    C("dimetro", "Dimetrodon", "permian", "Older than the dinosaurs and not one at all: it's a closer cousin of mammals, like us, than of any dinosaur.", [SK, ["sail", "sail"], BODY, TAIL]),
    C("edapho", "Edaphosaurus", "permian", "It had a sail like Dimetrodon's, but its spines had little crossbars, like a tree's twigs. And it ate plants.", [SK, ["sail", "sail"], BODY, TAIL]),
    C("lystro", "Lystrosaurus", "permian", "A tusked, pig-sized plant-eater that lived through the biggest extinction ever. Afterwards it lived nearly everywhere, even Antarctica.", [SK, BODY, LEGS]),
    C("gorgonops", "Gorgonops", "permian", "Older than the dinosaurs: a mammal cousin with long sabre teeth, the top hunter of its time.", [SK, BODY, TAIL, LEGS]),
    C("diplocaulus", "Diplocaulus", "permian", "An amphibian with a head shaped like a boomerang. The wide wings of its skull may have helped it glide through the water.", [SK, BODY, TAIL]),
    C("scuto", "Scutosaurus", "permian", "A stocky plant-eater as big as a cow, with bony knobs on its cheeks and studs of armour over its back.", [SK, ["armour", "armour"], BODY, LEGS]),
    C("moschops", "Moschops", "permian", "A heavy plant-eater with a very thick, rounded skull roof. It may have pushed rivals head to head.", [SK, BODY, LEGS]),
    C("eryops", "Eryops", "permian", "A big early amphibian, about 2 metres long, with a wide flat head like a crocodile's. It lived in swamps and ate fish.", [SK, BODY, TAIL, LEGS]),
    C("meso", "Mesosaurus", "permian", "A small swimming reptile found in both South America and Africa. It helped show that the two lands were once joined.", [SK, BODY, TAIL], { pose: "swim" }),
  ];
  const BY = Object.fromEntries(LIST.map((c) => [c.id, c]));
  const PIECE = {}; LIST.forEach((c) => c.pieces.forEach((p) => { PIECE[p.id] = Object.assign({ set: c.id }, p); }));

  // ---------- the other finds (moved over from Hoodoo Digs, 2027-01-01) ----------
  // One drawing each (FOSSIL_ART.find, dino-art.js), the same ids and names as the old game, so finds saved there still
  // count. group: fossil = fossils and gems (the museum's Fossils & Gems wall and amber showcase), west = Western finds,
  // lost = lost and found. eras: how likely it is to turn up in each era's layers (0 or missing: never there). Lost
  // things and Western finds were dropped not long ago, so they lie in the top layers (the Ice Age, a little in the
  // Cretaceous); fossils and gems sit in the eras they really come from; the geode and gold turn up anywhere.
  const ANY = { iceage: 0.5, cretaceous: 0.5, jurassic: 0.5, triassic: 0.5, permian: 0.5 };
  const I = (id, name, group, eras, line, extra) => Object.assign({ id, name, group, eras, line }, extra || {});
  const TOP = { iceage: 1, cretaceous: 0.3 };
  const ITEMS = [
    I("ammonite", "Ammonite", "fossil", { cretaceous: 1, jurassic: 1, triassic: 0.5 }, "A curled-up sea shell from when the prairie was an ocean."),
    I("trilobite", "Trilobite", "fossil", { permian: 1 }, "One of the oldest fossils of all, from the bottom of an ancient sea."),
    I("fish", "Fossil fish", "fossil", { jurassic: 1, cretaceous: 1 }, "A little fish pressed flat in the mud of an old river, every bone still in place."),
    I("wood", "Petrified wood", "fossil", { triassic: 1, jurassic: 0.6, cretaceous: 0.4 }, "A branch from an old forest, slowly turned to stone."),
    I("ammolite", "Ammolite", "fossil", { cretaceous: 1 }, "A rare rainbow gem made from ammonite shell. Only found in a few places.", { rare: true }),
    I("amber", "Amber beetle", "fossil", { cretaceous: 1, jurassic: 0.4 }, "A tiny beetle snug inside golden amber for millions of years.", { rare: true }),
    I("geode", "Geode", "fossil", ANY, "A plain round rock with a surprise inside."),
    I("gold", "Gold nugget", "fossil", ANY, "A shiny lump of real gold from the riverbed."),
    I("spur", "Old spur", "west", TOP, "Jingle, jangle. Lost off a cowboy boot long ago."),
    I("horseshoe", "Horseshoe", "west", TOP, "A lucky horseshoe from the old trail."),
    I("boot", "Little cowboy boot", "west", TOP, "Tooled leather and a stacked heel. Somebody's favourite pair."),
    I("golfball", "Golf ball", "lost", TOP, "A ball that went a very long way off the course.", { from: "Teeny Golf" }),
    I("hubcap", "Hubcap", "lost", TOP, "It came off in a race and rolled all the way out here.", { from: "Toot Toot Rally" }),
    I("teacup", "Teacup", "lost", TOP, "Empty, but not a chip on it. Rosie will be pleased.", { from: "Spot of Tea" }),
    I("pin", "Bowling pin", "lost", TOP, "Strike! This one flew right out of the lanes.", { from: "Roly Poly Lanes" }),
    I("pinball", "Steel ball", "lost", TOP, "It shot clean out of the pinball table and kept on rolling.", { from: "Little Pinball" }),
    I("pawn", "Chess pawn", "lost", TOP, "Lion has been looking everywhere for this one.", { from: "Chess Pals" }),
  ];
  // the geode is one find in the cliff, but opens to one of four colours, and each colour is its own collection spot
  const GEODES = [
    { id: "geode-amethyst", name: "Amethyst geode", line: "Cracked open: deep purple crystals inside." },
    { id: "geode-quartz", name: "Quartz geode", line: "Cracked open: clear, glassy crystals inside." },
    { id: "geode-citrine", name: "Citrine geode", line: "Cracked open: warm golden crystals inside." },
    { id: "geode-agate", name: "Banded agate", line: "Cracked open: rings of rust, cream and blue-grey, like tree rings in stone." },
  ];
  const ITEM = Object.fromEntries(ITEMS.map((x) => [x.id, x]));
  // every collection spot, in order (the geode becomes its four colours); group "fossil" is the museum wall
  const SPOTS = [];
  ITEMS.forEach((x) => { if (x.id === "geode") GEODES.forEach((g) => SPOTS.push(Object.assign({}, g, { group: "fossil", of: "geode", from: "" }))); else SPOTS.push(Object.assign({ from: "" }, x)); });
  const SPOT = Object.fromEntries(SPOTS.map((s) => [s.id, s]));
  // is this find still worth digging for (not found yet)? the geode: while any of its four colours is missing
  const itemOpen = (id, found) => id === "geode" ? GEODES.some((g) => !found[g.id]) : !found[id];
  // which collection spot a freed find becomes: a geode opens to a colour not found yet (any, once all are)
  function spotOf(id, found, rnd) {
    if (id !== "geode") return id;
    const r = rnd || Math.random, open = GEODES.filter((g) => !found[g.id]), from = open.length ? open : GEODES;
    return from[Math.floor(r() * from.length)].id;
  }
  const drawn = (id) => !window.STRATA_ART || window.STRATA_ART.has(id);
  const live = () => LIST.filter((c) => drawn(c.id));
  const eraOf = (id) => ERAS.find((e) => e.id === id) || ERAS[0];

  // ---------- the save (the game writes it; the museum only reads) ----------
  const isObj = (o) => o && typeof o === "object" && !Array.isArray(o);
  const DATE = /^\d{4}-\d{2}-\d{2}$/;
  function readFound(storage) {
    const out = {};
    try {
      const s = JSON.parse((storage || window.localStorage).getItem(KEY) || "null"), raw = isObj(s) && isObj(s.found) ? s.found : {};
      for (const [id, v] of Object.entries(raw)) if (PIECE[id] || SPOT[id]) out[id] = { at: isObj(v) && typeof v.at === "string" && DATE.test(v.at) ? v.at : "" };
      // Hoodoo Digs was retired 2027-01-01 and its six dinosaurs and all its other finds live here now with the same ids:
      // everything found there still counts (read only; the game writes them into strata.found on its next save)
      const old = JSON.parse((storage || window.localStorage).getItem(LEGACY) || "null"), oldFound = isObj(old) && isObj(old.found) ? old.found : {};
      for (const [id, v] of Object.entries(oldFound)) if ((PIECE[id] || SPOT[id]) && !out[id]) out[id] = { at: isObj(v) && typeof v.at === "string" && DATE.test(v.at) ? v.at : "" };
    } catch (e) { /* damaged: an empty collection */ }
    return out;
  }
  function collection(storage) {
    const found = readFound(storage);
    const sets = live().map((c) => {
      const pieces = c.pieces.map((p) => ({ id: p.id, name: p.name, part: p.part, found: !!found[p.id], at: found[p.id] ? found[p.id].at : "" }));
      const got = pieces.filter((p) => p.found).length;
      return { id: c.id, name: c.name, era: c.era, line: c.line, pose: c.pose || "stand", complete: got === pieces.length, got, of: pieces.length, pieces };
    });
    const total = sets.reduce((n, s) => n + s.of, 0), have = sets.reduce((n, s) => n + s.got, 0);
    const items = SPOTS.map((s) => ({ id: s.id, name: s.name, group: s.group, line: s.line, from: s.from || "", found: !!found[s.id], at: found[s.id] ? found[s.id].at : "" }));
    return { found, sets, items, count: { found: have, total }, itemCount: { found: items.filter((x) => x.found).length, total: items.length } };
  }

  // ---------- fair odds: which piece the next fossil block holds ----------
  // Always a piece not found yet (no droughts, no repeats) while any are left. At most two creatures are "on the go"
  // at once, and a started one is favoured, so skeletons fill up one by one; the layer's era is favoured, but any era
  // is fine when its own are all found. Once everything is found, any piece turns up again (it adds to the score).
  // found: { pieceId: ... }, era: era id, rnd: () => 0..1, skip: piece ids already on the board
  // one drop in five is one of the other finds (while any that lie in this era are not found yet; rare ones 3x less),
  // so the dinosaurs still come at about four drops in five. Found ones never come again (no spares).
  const ITEM_P = 0.2;
  function pickItem(found, era, r, no) {
    const w = ITEMS.map((x) => ((x.eras[era] || 0) * (x.rare ? 0.35 : 1))).map((v, i) => (v > 0 && !no.has(ITEMS[i].id) && itemOpen(ITEMS[i].id, found) ? v : 0));
    let t = w.reduce((a, b) => a + b, 0) * r(); if (t <= 0) return null;
    for (let i = 0; i < ITEMS.length; i++) { t -= w[i]; if (w[i] > 0 && t <= 0) return ITEMS[i].id; }
    return null;
  }
  function pick(found, era, rnd, skip) {
    const no = new Set(skip || []), r = rnd || Math.random;
    if (r() < ITEM_P) { const it = pickItem(found, era, r, no); if (it) return it; }   // now and then, one of the other finds
    const sets = live();
    const open = sets.map((c) => ({ c, left: c.pieces.filter((p) => !found[p.id] && !no.has(p.id)), got: c.pieces.filter((p) => found[p.id]).length })).filter((x) => x.left.length);
    if (!open.length) { const all = sets.flatMap((c) => c.pieces).filter((p) => !no.has(p.id)); return all.length ? all[Math.floor(r() * all.length)].id : null; }
    const started = open.filter((x) => x.got > 0);
    let pool;
    if (started.length >= 2) pool = started;                                    // finish one of these first
    else {
      const w = open.map((x) => (x.got > 0 ? 3 : 1) * (x.c.era === era ? 4 : 1));   // started ones 3x, this era 4x
      let t = w.reduce((a, b) => a + b, 0) * r();
      for (let i = 0; i < open.length; i++) { t -= w[i]; if (t <= 0) return open[i].left[Math.floor(r() * open[i].left.length)].id; }
      pool = open;
    }
    const pw = pool.map((x) => (x.c.era === era ? 3 : 1) * (1 + x.got));
    let t = pw.reduce((a, b) => a + b, 0) * r();
    for (let i = 0; i < pool.length; i++) { t -= pw[i]; if (t <= 0) return pool[i].left[Math.floor(r() * pool[i].left.length)].id; }
    const x = pool[pool.length - 1]; return x.left[0].id;
  }

  return { KEY, ERAS, LIST, BY, PIECE, ITEMS, ITEM, GEODES, SPOTS, SPOT, itemOpen, spotOf, live, eraOf, readFound, collection, pick };
})();
