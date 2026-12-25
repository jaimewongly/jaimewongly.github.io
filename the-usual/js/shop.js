// The shop's rules, with no drawing in them: the regulars and their favourite teas, the tins, and the seeded
// shelf maker. A tin is { lid, band, shape, motif, bow }. A shelf always holds exactly one of each wanted tin,
// plus look-alikes that get closer as the level rises (0 = easy, 5 = trickiest). Same seed, same shelf.
// treat: the Sweet Sleuth chocolate that comes on that friend's saucer.
window.SHOP = (() => {
  "use strict";
  const LIDS = ["blue", "coral", "butter", "green", "pink", "cocoa"];
  const SHAPES = ["round", "square", "scallop"];
  const MOTIFS = ["leaf", "twin", "flower", "dot", "star", "heart"];
  const T = (lid, motif, shape, bow, band) => ({ lid, band: band || lid, shape, motif, bow: bow ? 1 : 0 });
  const key = (t) => [t.lid, t.band, t.shape, t.motif, t.bow].join("|");

  // every regular: their favourite tea, the colour it brews, its one fixed tin, and a line for the regulars' book.
  // ids are the Dress-Up Closet's ids; the names are only used if the closet can't be reached.
  const REG = {
    capy: { name: "Capy", tea: "Yuzu green", treat: "mint", cup: "#cfe08a", tin: T("blue", "leaf", "round"), says: "Best sipped very, very slowly." },
    tumble: { name: "Tumble", tea: "Campfire chai", treat: "chestnut", cup: "#c98a52", tin: T("coral", "star", "square"), says: "Tastes like a story by the fire." },
    baba: { name: "Baba", tea: "Orange Pekoe", treat: "orange", cup: "#e08a3c", tin: T("cocoa", "dot", "round"), says: "A proper cup to start the day." },
    skunky: { name: "Skunky", tea: "Vanilla rooibos", treat: "vanilla", cup: "#e08a5a", tin: T("pink", "flower", "round"), says: "Sweet, and it smells wonderful." },
    leelee: { name: "Leelee", tea: "Jasmine pearl", treat: "sakura", cup: "#e9e2a0", tin: T("green", "flower", "round", 1), says: "The little pearls open like flowers." },
    jingles: { name: "Jingles", tea: "Candy-apple red tea", treat: "cherry", cup: "#e86a5e", tin: T("coral", "heart", "round", 1), says: "It tastes like the fair!" },
    pip: { name: "Pip", tea: "Iced peach tea", treat: "coconut", cup: "#ffc08a", tin: T("butter", "dot", "round"), says: "Extra peachy, with a splash." },
    daisy: { name: "Daisy", tea: "Carrot-cake chai", treat: "truffle", cup: "#e0a060", tin: T("butter", "twin", "square"), says: "Cake in a cup. Need I say more?" },
    snowball: { name: "Pudding", tea: "Peppermint", treat: "mint", cup: "#bfe6c0", tin: T("green", "leaf", "square"), says: "Cool as a snowy morning." },
    snowpig: { name: "Snowball", tea: "Apple and cinnamon", treat: "maple", cup: "#e8b070", tin: T("pink", "heart", "square"), says: "Warm apples, all the way down." },
    hazel: { name: "Hazel", tea: "Hazelnut oolong", treat: "hazelnut", cup: "#c9a06a", tin: T("cocoa", "leaf", "square"), says: "Nutty. I approve, of course." },
    lion: { name: "Lion", tea: "Honey chamomile", treat: "caramel", cup: "#f6d870", tin: T("butter", "flower", "round"), says: "A golden cup before a nap." },
    gator: { name: "Pickle", tea: "Lime and mint", treat: "pistachio", cup: "#cfe6a0", tin: T("green", "twin", "round"), says: "Zingy. That's kind of a big deal." },
    camel: { name: "Camel", tea: "Date and cardamom", treat: "coffee", cup: "#b5794a", tin: T("cocoa", "star", "round"), says: "A long sip for a long walk." },
    pepper: { name: "Pepper", tea: "Ginger and orange", treat: "orange", cup: "#f2a04a", tin: T("coral", "dot", "square"), says: "A little spice is very nice." },
    luigi: { name: "Luigi", tea: "Warm milk tea", treat: "pbcup", cup: "#ead2b0", tin: T("blue", "heart", "round"), says: "Mostly milk. Just how I like it." },
    lenteja: { name: "Lenteja", tea: "Spanish orange blossom", treat: "rose", cup: "#f6c07a", tin: T("pink", "star", "round", 1), says: "It smells like a sunny courtyard." },
    cheese: { name: "Cheese", tea: "Toasted rice tea", treat: "bark", cup: "#d9c27a", tin: T("butter", "star", "square"), says: "Toasty! Like a tiny warm snack." },
    mabel: { name: "Mabel", tea: "Blackberry and rose", treat: "rose", cup: "#b0668a", tin: T("blue", "flower", "square", 1), says: "A parcel of berries, with a bow on." },
  };
  const IDS = Object.keys(REG);
  // each regular's usual cup (a fine-china key, see ART.CHINA_CUPS) and toppings (sugar is a count of cubes, 0 to 3).
  // Milk turns the tea milky. Every regular takes at least one topping.
  const USUAL = {
    capy: ["ws", { lemon: 1 }], tumble: ["pg", { milk: 1, honey: 1 }], baba: ["wr", { milk: 1, sugar: 2 }],
    skunky: ["ph", { honey: 1 }], leelee: ["sh", { sugar: 1 }], jingles: ["yb", { sugar: 3 }],
    pip: ["bd", { lemon: 1, mint: 1 }], daisy: ["yb", { milk: 1, sugar: 1 }], snowball: ["br", { mint: 1 }],
    snowpig: ["pg", { honey: 1, sugar: 1 }], hazel: ["sr", { milk: 1 }], lion: ["br", { honey: 1, lemon: 1, sugar: 2 }],
    gator: ["sh", { mint: 1, lemon: 1 }], camel: ["bd", { milk: 1, sugar: 2 }], pepper: ["ws", { honey: 1, lemon: 1 }],
    luigi: ["wb", { milk: 1, sugar: 1 }], lenteja: ["ph", { honey: 1 }], cheese: ["yb", { sugar: 1 }], mabel: ["pg", { lemon: 1, sugar: 1 }],
  };
  for (const id of Object.keys(REG)) { const u = USUAL[id] || ["wr", { sugar: 1 }]; REG[id].china = u[0]; REG[id].tops = Object.assign({ lemon: 0, honey: 0, mint: 0, milk: 0, sugar: 0 }, u[1]); }
  const CUP_KEYS = ["wr", "wb", "ws", "pg", "ph", "br", "bd", "sh", "sr", "yb"];
  const base = (k) => k.replace("+", "");
  const twinCup = (k) => (k.endsWith("+") ? base(k) : k + "+");
  // the six cups on the dresser: the wanted one, and five others. Cups that share its body colour or its print come
  // first, so there is something to look at; on the trickier days (level 4 up) its near-twin, with one more gold band, is there too.
  function rack(cup, level, seed) {
    const r = rng(seed + ":rack"), CH = window.ART && ART.CHINA_CUPS, out = [cup];
    const like = (k) => CH && CH[k] && CH[base(cup)] && (CH[k][0] === CH[base(cup)][0] || CH[k][1] === CH[base(cup)][1]);
    if (level >= 4) out.push(twinCup(cup));
    const rest = shuffle(r, CUP_KEYS.filter((k) => k !== base(cup)));
    for (const k of rest.filter(like).concat(rest.filter((k) => !like(k)))) { if (out.length >= 6) break; if (!out.includes(k)) out.push(k); }
    const cups = shuffle(r, out);
    return { cups, want: cups.indexOf(cup) };
  }
  // the chocolates on the stand: 5, 4 and 3 a tier, round the plates. The wanted one is somewhere on it, and a look-alike
  // or two (same shell colour) are there too, any day. turn: the stand's starting turn, which usually leaves the
  // wanted one round the back, so it has to be spun into view.
  const SHELL = { rose: "w", coconut: "w", vanilla: "w", sakura: "w", caramel: "m", hazelnut: "m", pbcup: "m", chestnut: "m", maple: "m", coffee: "m",
    cherry: "d", mint: "d", pistachio: "d", orange: "d", truffle: "d", bark: "d" };
  function stand(treat, level, seed) {
    const r = rng(seed + ":stand"), all = Object.keys(SHELL).filter((k) => k !== treat);
    const like = shuffle(r, all.filter((k) => SHELL[k] === SHELL[treat])), other = shuffle(r, all.filter((k) => SHELL[k] !== SHELL[treat]));
    const pickN = like.slice(0, 2).concat(other).slice(0, 11);
    const list = shuffle(r, [treat].concat(pickN));
    const tiers = [list.slice(0, 5), list.slice(5, 9), list.slice(9, 12)];
    const at = tiers.findIndex((t) => t.includes(treat)), i = tiers[at].indexOf(treat), n = tiers[at].length;
    // start with the wanted one turned somewhere from the side to the back (from 100 to 260 degrees round from the front)
    const turn = 100 + Math.floor(r() * 160) - (i * 360) / n;
    return { tiers, want: [at, i], turn };
  }

  // ---------- steady dice ----------
  function hash(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function rng(seed) {
    let a = (typeof seed === "string" ? hash(seed) : seed) >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- how alike two tins look ----------
  // the details that differ. A lid and band of one colour read as one thing ("the blue tin"), so when both tins are
  // one-colour tins a colour change counts once.
  function diffs(a, b) {
    const d = [];
    if (a.motif !== b.motif) d.push("motif");
    if (a.shape !== b.shape) d.push("shape");
    if (a.bow !== b.bow) d.push("bow");
    const plain = a.lid === a.band && b.lid === b.band;
    if (a.lid !== b.lid) d.push("lid");
    if (a.band !== b.band && !(plain && a.lid !== b.lid)) d.push("band");
    return d;
  }
  // coral and green lids are the hard pair for colour-blind eyes: a tin never differs from the wanted one by that alone
  const weakPair = (x, y) => (x === "coral" && y === "green") || (x === "green" && y === "coral");

  const COUNT = [6, 9, 9, 12, 12, 12];     // tins on the shelf at each level (never more than 12)
  const NEAR = [0, 0, 1, 2, 3, 4];         // look-alikes one detail away from a wanted tin
  const SAME = [0, 2, 2, 2, 2, 2];         // same lid colour, two or more details away
  const NEAR_ATTRS = [[], [], ["motif"], ["motif", "shape"], ["motif", "shape", "bow", "band"], ["motif", "shape", "bow", "band", "lid"]];

  function variant(r, t, attr, level) {
    const v = Object.assign({}, t);
    if (attr === "motif") {
      const twins = { leaf: "twin", twin: "leaf" };   // one leaf or two: the subtle pair, kept for the later levels
      v.motif = level >= 4 && twins[t.motif] && r() < 0.6 ? twins[t.motif] : pick(r, MOTIFS.filter((m) => m !== t.motif && (level >= 3 || twins[t.motif] !== m)));
    } else if (attr === "shape") v.shape = pick(r, SHAPES.filter((s) => s !== t.shape));
    else if (attr === "bow") v.bow = t.bow ? 0 : 1;
    else if (attr === "band") v.band = pick(r, LIDS.filter((c) => c !== t.band && !weakPair(c, t.band)));
    else if (attr === "lid") v.lid = pick(r, LIDS.filter((c) => c !== t.lid && !weakPair(c, t.lid)));
    return v;
  }
  function randomTin(r, level, lids) {
    const lid = pick(r, lids || LIDS);
    return { lid, band: level >= 4 && r() < 0.25 ? pick(r, LIDS) : lid, shape: pick(r, level >= 1 ? SHAPES : SHAPES.slice(0, 2)), motif: pick(r, MOTIFS), bow: r() < 0.2 ? 1 : 0 };
  }

  function attempt(targets, level, r) {
    const n = COUNT[level], cols = n === 12 ? 4 : 3;
    const tins = targets.map((t) => Object.assign({}, t)), seen = new Set(tins.map(key)), nearOf = new Map();
    const far = (t) => targets.every((g) => { const d = diffs(t, g); return d.length >= 2 && !(d.length === 2 && d.includes("lid") && d.includes("band")); });
    const add = (t, of) => { const k = key(t); if (seen.has(k)) return false; seen.add(k); tins.push(t); if (of != null) nearOf.set(t, of); return true; };
    // 1. one detail away, each on a different detail while there are details left
    const attrs = shuffle(r, NEAR_ATTRS[level]);
    for (let i = 0, guard = 0; i < NEAR[level] && guard < 60; guard++) {
      const of = i % targets.length, attr = attrs[(i + Math.floor(guard / 6)) % attrs.length];
      const v = variant(r, targets[of], attr, level);
      if (targets.some((g, gi) => gi !== of && diffs(v, g).length < 2)) continue;   // must not be a twin of the other wanted tin
      if (add(v, of)) i++;
    }
    // 2. the same lid colour, but two or more details away
    for (let i = 0, guard = 0; i < SAME[level] && guard < 80 && tins.length < n; guard++) {
      const g = targets[i % targets.length], t = randomTin(r, level, [g.lid]); t.band = g.band === g.lid ? t.lid : t.band;
      if (far(t) && add(t)) i++;
    }
    // 3. the rest. On the easiest shelf every other tin has its own lid colour, so the colour alone finds the answer.
    let lids = level === 0 ? shuffle(r, LIDS.filter((c) => targets.every((g) => g.lid !== c))) : null;
    for (let guard = 0; tins.length < n && guard < 400; guard++) {
      const t = randomTin(r, level, lids && lids.length ? [lids[0]] : level === 0 ? LIDS.filter((c) => targets.every((g) => g.lid !== c)) : null);
      if (far(t) && add(t)) { if (lids) lids = lids.slice(1); }
    }
    if (tins.length < n) return null;
    // 4. places: a one-detail look-alike never sits right beside (or diagonal to) the tin it copies
    let order = null;
    for (let s = 0; s < 40 && !order; s++) {
      const o = shuffle(r, tins), at = (t) => { const i = o.indexOf(t); return [i % cols, Math.floor(i / cols)]; };
      let ok = true;
      for (const [t, of] of nearOf) { const [x, y] = at(t), [gx, gy] = at(tins[of]); if (Math.abs(x - gx) <= 1 && Math.abs(y - gy) <= 1) { ok = false; break; } }
      if (ok || s === 39) order = o;
    }
    // 5. checked: exactly one of each wanted tin, and no two tins alike
    if (new Set(order.map(key)).size !== order.length) return null;
    const want = targets.map((g) => { const k = key(g), hits = order.map((t, i) => (key(t) === k ? i : -1)).filter((i) => i >= 0); return hits.length === 1 ? hits[0] : -1; });
    if (want.includes(-1)) return null;
    return { tins: order, cols, want };
  }
  // the shelf for an order: targets is one tin, or two for "one for me, one for a friend"
  function shelf(targets, level, seed) {
    level = Math.max(0, Math.min(5, level | 0));
    for (let i = 0; i < 80; i++) { const s = attempt(targets, level, rng(seed + ":" + i)); if (s) return s; }
    // never reached in testing; a plain safe shelf so the game can always go on
    const r = rng(seed + ":safe"), tins = targets.slice(), seen = new Set(tins.map(key));
    for (const lid of LIDS) for (const motif of MOTIFS) { const t = T(lid, motif, "round"); if (tins.length < 6 && !seen.has(key(t)) && targets.every((g) => diffs(t, g).length >= 2)) { seen.add(key(t)); tins.push(t); } }
    const order = shuffle(r, tins);
    return { tins: order, cols: 3, want: targets.map((g) => order.findIndex((t) => key(t) === key(g))) };
  }
  // which detail to look at: the one that tells the wanted tin from its closest look-alike still on the shelf
  function hintAttr(sh, wantIdx, gone) {
    const g = sh.tins[wantIdx]; let best = null;
    sh.tins.forEach((t, i) => { if (i === wantIdx || (gone && gone.includes(i))) return; const d = diffs(t, g); if (!best || d.length < best.length) best = d; });
    return best && best.length ? best[0] : "lid";
  }

  // ---------- who comes by, and how tricky each cup is ----------
  const levelAt = (base, i) => Math.max(0, Math.min(5, Math.floor(base * 0.7 + i * 0.35)));
  // a day of eight cups: each day starts a little easier than it ends, and days rise gently up to day 7
  function dayPlan(day) {
    const base = Math.min(Math.max(1, day | 0) - 1, 6), plan = [];
    for (let i = 0; i < 8; i++) plan.push({ level: levelAt(base, i), two: day >= 5 ? i === 3 || i === 6 : day >= 3 ? i === 5 : false });
    return plan;
  }
  const dailyPlan = () => dayPlan(4);
  // eight different friends from the pool (fewer in the pool: they come round again)
  function guests(pool, seed, n = 8) {
    const r = rng(seed + ":guests"); let out = [];
    while (out.length < n) { const more = shuffle(r, pool).filter((id) => pool.length < n || !out.includes(id)); if (out.length && more[0] === out[out.length - 1]) more.push(more.shift()); out = out.concat(more); }
    return out.slice(0, n);
  }
  // one order: who, which tin(s), which shelf
  function order(o) {
    const me = REG[o.friend], targets = [me.tin];
    let plus = null;
    if (o.two) { const r = rng(o.seed + ":plus"); plus = pick(r, IDS.filter((id) => id !== o.friend)); targets.push(REG[plus].tin); }
    return { friend: o.friend, plus, targets, level: o.level, shelf: shelf(targets, o.level, o.seed),
      cup: me.china, tops: me.tops, treat: me.treat, rack: rack(me.china, o.level, o.seed), stand: stand(me.treat, o.level, o.seed) };
  }
  // twelve tins for the closing-time shelf: today's teas first, then other regulars' tins
  function display(ids, seed) {
    const r = rng(seed + ":display"), out = [], seen = new Set();
    for (const id of ids.concat(shuffle(r, IDS))) { const t = REG[id] && REG[id].tin; if (t && !seen.has(key(t)) && out.length < 12) { seen.add(key(t)); out.push(t); } }
    return shuffle(r, out);
  }

  return { LIDS, SHAPES, MOTIFS, REG, IDS, CUP_KEYS, SHELL, rack, stand, key, diffs, hash, rng, pick, shuffle, shelf, hintAttr, dayPlan, dailyPlan, levelAt, guests, order, display };
})();
