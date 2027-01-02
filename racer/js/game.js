// Toot Toot Rally: a cozy kart race round the Windmill Garden. First playable draft.
// A pseudo-3D road on a plain 2D canvas: the track is a list of short road pieces drawn far to near, and every
// kart, tree and parcel is a flat house drawing scaled to fit. All the feel numbers live in K.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  // every track (js/track.js, js/track-harbour.js); T is the one being raced, and its theme draws its world
  const TRACKS = window.TRACKS && window.TRACKS.length ? window.TRACKS : [TRACK];
  let T = TRACKS[0];
  // ---------- how long a race is (cup 7) ----------
  // A loop is raced T.laps times (default K.laps, 3; the Rally Oval sets 7). A JOURNEY (T.legs) is one run from the start
  // line to T.FINISH, a different piece of road between each leg gate: T.legs = [{ name, seg }], the first leg's seg being
  // START. The pieces after FINISH are a run-out (at least K.draw + 300 long, so the wrap back to the start is never in
  // view before the results). unitLen() is "one classic lap" of this race (a third of it), what the feel numbers scale by
  // (rubber banding, the leader's lead, hats, the duck), so a 7-lap oval and a journey feel like the other courses.
  const lapsOf = () => (T.legs ? T.legs.length : (T.laps || K.laps));
  const raceLen = () => (T.legs ? (T.FINISH - T.START) * T.SEG : lapsOf() * T.LEN);
  const unitLen = () => raceLen() / K.laps;
  function stageOf(d) {   // which lap (or leg) a race distance is on, from 0 (a loop's grid, behind the line, is -1)
    if (!T.legs) return Math.floor(d / T.LEN);
    let n = 0; for (let i = 1; i < T.legs.length; i++) if (d >= (T.legs[i].seg - T.START) * T.SEG) n = i;
    return n;
  }
  const A = ART, SEG = T.SEG;
  const THEMES = { garden: window.SCENE, harbour: window.SEASIDE || window.SCENE, west: window.WEST || window.SCENE, mountain: window.MOUNTAIN || window.SCENE, sky: window.SKYWORLD || window.SCENE, jungle: window.JUNGLE || window.SCENE, treetop: window.TREETOP || window.SCENE, pasta: window.PASTA || window.SCENE, dessert: window.DESSERT || window.SCENE, farm: window.FARM || window.SCENE, volcano: window.VOLCANO || window.SCENE, pirate: window.PIRATE || window.SCENE, blossom: window.BLOSSOM || window.SCENE, sea: window.SEA || window.SCENE, mine: window.MINE || window.SCENE, snow: window.SNOWY || window.SCENE, city: window.TWINKLE || window.SCENE, moon: window.MOON || window.SCENE, library: window.LIBRARY || window.SCENE };
  if (window.FAIRGROUND) THEMES.fair = window.FAIRGROUND;   // the Fairground (js/scenery-fair.js)
  if (window.MYROOM) THEMES.room = window.MYROOM;   // ROOM: Tiny in My Room (js/scenery-room.js), a test track for now
  if (window.TOWNRUN) THEMES.town = window.TOWNRUN;   // [track-town] Around the Town (js/scenery-town.js), update 2
  if (window.HIDEAWAY) THEMES.hamster = window.HIDEAWAY;   // [hamster] Hamster Hideaway, a test track (js/scenery-hamster.js)
  if (window.TICKTOCK) THEMES.clock = window.TICKTOCK;   // CLOCK: Tick Tock Speedway (js/scenery-clock.js), cup 7
  if (window.BADLANDS) THEMES.hoodoo = window.BADLANDS;   // HOODOO: Hoodoo Badlands (js/scenery-hoodoo.js), a test track for now
  const J = window.JUMPS || null;   // airborne jumps (js/jumps.js): only tracks with T.jumps use them
  const TH = () => THEMES[T.theme] || SCENE;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, p) => a + (b - a) * p;
  const mod = (v, m) => ((v % m) + m) % m;
  const coarse = matchMedia("(pointer: coarse)").matches;
  const Q = new URLSearchParams(location.search);

  // ---------- every feel number in one place ----------
  const K = {
    roadW: 1300, camH: 1000, fov: 100, draw: 210,
    max: 11000,            // top speed (world units a second): about 55 road pieces a second
    accel: 3600, rev: 0.22, offRoad: 0.56,
    steer: 2.5,            // how fast full steering moves you across the road (road half-widths a second)
    centr: 0.2,            // how hard a bend pushes you outwards
    wall: 1.95,            // the soft hedges either side
    driftPull: 0.72, driftMin: 0.45,
    // drift arc (x normal steering): neutral = driftPull, full counter-steer = driftWide (nearly straight), full into the
    // turn = driftTight. It follows your steering within about driftArcT seconds. driftSlide: a little free sideways
    // nudge on top, either way, so you can still place the kart on the road mid-slide.
    driftWide: 0.08, driftTight: 1.5, driftArcT: 0.08, driftSlide: 0.12,
    // drift direction: it locks the moment you press, from your steering then (past the dead zone). Steering neutral on the
    // press? The first clear steer inside the grace window picks it. Later, only a firm steer can still start one.
    // Once locked it never flips: steering only tightens or widens the slide.
    driftDead: 0.22, driftGrace: 0.25, driftLate: 0.5, hop: 0.26,
    stars: [0.8, 1.6, 2.6],
    boost: [{ t: 0.7, m: 1.2 }, { t: 1.1, m: 1.28 }, { t: 1.7, m: 1.36 }],
    sweet: 0.006, sweetsMax: 10,   // each treasure: +0.6% top speed (was 1%: ten of them made the leaders untouchable)
    kartW: 380, laps: 3,
    rubberAhead: 0.03, rubberBehind: 0.05,
    pad: { t: 1.0, m: 1.3 },
    // a bump is a friendly shove (see bumps()): the kart behind loses `lose` of the speed difference, the one in front
    // gains `give` of it (at most giveMax of top speed); sideways nudges glance (the one behind) and side (the one in
    // front, and both when side by side), road half-widths a second. Under `same` x top speed apart counts as side by
    // side: both lose a little (rub). A boost is cut by boostCut s, never cancelled. cool: a pair's breather (s), easing
    // apart at `ease` meanwhile.
    shove: { lose: 0.1, give: 0.3, giveMax: 0.05, glance: 1.9, side: 1.5, same: 0.04, rub: 0.985, boostCut: 0.12, cool: 0.45, ease: 0.9 },
    tailwind: { t: 3.4, m: 1.2 },   // the Tailwind: a long, steady push, and a gentle pull onto the leader's line
    // the Sleepy Cloud: whoever it lands on dozes for a moment, the same for you and every friend (no spin, nothing
    // dropped). Top speed eases down to m over ease s, holds, then eases back over wake s; dur in all. While dozing the
    // wheel is drowsy: steering follows at steer per second instead of at once. (Was 1.9 s at 78%: Jaime couldn't feel it.)
    sleepy: { dur: 2.2, m: 0.6, ease: 0.3, wake: 0.6, steer: 3.5 },
    // fair play for you: after a hit, a short grace where nothing else can hit you; and at most two hits from friends in
    // any 15 s. The friends hold an item a little while before they use it, and leave you be just after the start.
    hitGrace: 3.5, hitCap: 2, hitWin: 15, botHold: [1.4, 4.6], startCalm: 9,
    whistle: { t: 1.4, m: 1.38 },   // the Toot Toot Whistle item: a strong burst, like a 3-star drift boost (1.7 s x1.36) but snappier
    drop: 3,                // treasures that pop out of your kart when you're hit or need the blimp (none at 0)   // a boost pad on the road: how long, how much (a 2-star drift boost is 1.1 s x1.28)
    tilt: { dead: 3, lock: { gentle: 34, normal: 24, twitchy: 15 }, smooth: 0.06, follow: 16 },   // smooth: the sensor low-pass (s); follow: how fast the wheel follows
  };
  // the camera: a boost widens the view a little (fovNow eases from K.fov up to K.fov + FOV_BOOST and back). The kart stays
  // put on the screen: the camera just sits a touch closer, so the road ahead seems to stretch away faster
  let camDepth = 1 / Math.tan((K.fov / 2) * Math.PI / 180), playerZ = K.camH * camDepth, fovNow = K.fov;
  const FOV_BOOST = 7;
  function setFov(f) { fovNow = f; camDepth = 1 / Math.tan((f / 2) * Math.PI / 180); playerZ = K.camH * camDepth; }
  const KART_HALF = K.kartW / 2 / K.roadW;

  // ---------- the friends who race ----------
  // the whole cast races (js/art.js CAST): everyone the Dress-Up Closet draws, each with their own kart
  const FRIENDS = A.CAST;

  // ---------- saved choices ----------
  const SAVE_KEY = "cozy.tootle-rally";   // the old working title: kept, so nobody loses their settings
  let opts = { pick: "capy", own: true, steer: coarse ? "tilt" : "keys", sens: "normal", sound: true, track: "garden" };
  try { Object.assign(opts, JSON.parse(localStorage.getItem(SAVE_KEY) || "{}")); } catch (e) { /* private mode */ }
  if (!coarse) opts.steer = "keys";
  const save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(opts)); } catch (e) { /* ignore */ } };
  SND.on = opts.sound !== false;
  // best race time on each track (seconds), kept on this device
  const BEST_KEY = "cozy.racer.best";
  let best = {};
  try { best = JSON.parse(localStorage.getItem(BEST_KEY) || "{}") || {}; } catch (e) { best = {}; }
  const saveBest = () => { try { localStorage.setItem(BEST_KEY, JSON.stringify(best)); } catch (e) { /* private mode */ } };
  const fmtTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;

  // ---------- canvas ----------
  const cv = $("road"), g = cv.getContext("2d");
  let W = 0, H = 0, DPR = 1, horizon = 0, dprCap = 1.5, pitch = 0;   // pitch: the camera tips down a little in a jump (px)
  // the screen's real size, from the page's own layout (the canvas is sized by CSS to fill the screen). On an iPhone
  // (the installed app, and the App Store app) innerWidth and innerHeight can keep the OLD way round for a while after the
  // phone turns, even after a refresh, while the page itself is laid out right: sizing by them left half the race blue
  // (Jaime, 2026-12-25). So measure the layout box, with the root element's size as the fallback.
  function measure() {
    const r = cv.getBoundingClientRect(), de = document.documentElement;
    let w = r.width, h = r.height;
    if (!(w > 0 && h > 0)) { w = de.clientWidth || innerWidth; h = de.clientHeight || innerHeight; }
    return [Math.round(w), Math.round(h)];
  }
  function fit(force) {
    const [w, h] = measure(), d = Math.min(window.devicePixelRatio || 1, dprCap);
    if (!force && w === W && h === H && d === DPR) { turnCheck(); return; }
    W = w; H = h; DPR = d;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); pauseDrawn = false;
    horizon = Math.round(H * 0.42);
    turnCheck();
  }
  // after a turn the size can settle late (and a long bake can hold the page up through the turn): measure now and twice more
  let fitTimers = [];
  function refitSoon() { fit(); fitTimers.forEach(clearTimeout); fitTimers = [120, 300, 1000].map((ms) => setTimeout(() => fit(), ms)); }
  addEventListener("resize", refitSoon);
  addEventListener("orientationchange", refitSoon);
  addEventListener("pageshow", refitSoon);
  if (window.visualViewport) visualViewport.addEventListener("resize", refitSoon);
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener("change", refitSoon);
  // upright on a phone: races, the results and the Grand Prix screens ask to be turned sideways (iOS cannot lock the
  // way round from a web page). A race under the card is paused, and it carries on by itself once the phone is sideways.
  const TURN_SCREENS = ["race", "pauseCard", "results", "standings", "cupShow"];
  let autoPaused = false, turnT = 0;
  function upright() { return coarse && H > W; }
  function turnCheck() {
    if (!document.body) return;
    const ask = upright() && TURN_SCREENS.includes(document.body.dataset.screen || "");
    document.body.classList.toggle("turn-ask", ask);
    if (typeof pause !== "function") return;
    if (ask && !paused && (state === "race" || state === "count" || state === "finish")) { pause(true); autoPaused = true; }
    clearTimeout(turnT);
    if (!ask && autoPaused) turnT = setTimeout(() => {
      if (autoPaused && !upright() && paused) { autoPaused = false; pause(false); banner("Off we go!", 1.2, "yay"); } else autoPaused = false;
    }, 500);
  }
  function tryLock() { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(() => {}); } catch (e) { /* iOS: not supported */ } }

  // ---------- baked art ----------
  const SP = {};
  const WORLD_W = { tree0: 1000, tree1: 1050, tree2: 950, bush: 900, flowers0: 1100, flowers1: 1100, flowers2: 1100, tulips: 520,
    beetle0: 560, beetle1: 560, beetle2: 560, chevL: 420, chevR: 420, hedge: 1150, windmill: 1700, gantry: 3200, stall: 1250, greenhouse: 1900, baba: 700 };
  // The bake is long (seconds on an older iPhone). Done in one go it held the page up: a phone turned during
  // "Warming up the karts..." kept the old way round's layout, the card sat off in a corner and the race came up half
  // blue until the bake let go (Jaime, 2026-12-25). So it now stops for breath between pieces: the page can lay itself out
  // for the turn, the viewport fix and the re-measure get to run, and a frame is shown about every 40 ms.
  let breathT = 0;
  function breathe() {
    const now = performance.now();
    if (now - breathT < 40) return Promise.resolve();
    return new Promise((r) => requestAnimationFrame(() => setTimeout(() => { breathT = performance.now(); fit(); r(); }, 0)));
  }
  async function bakeScenery() {
    for (let i = 0; i < 3; i++) { SP["tree" + i] = A.mips(A.tree(i)); await breathe(); }
    SP.bush = A.mips(A.bush());
    for (let i = 0; i < 3; i++) { SP["flowers" + i] = A.mips(A.flowerBed(i + 1)); await breathe(); }
    SP.tulips = A.mips(A.tulips());
    ["#8fd0c8", "#ff9a8f", "#c7a6f0"].forEach((c, i) => { SP["beetle" + i] = A.mips(A.beetleStatue(c)); });
    await breathe();
    SP.chevL = A.mips(A.chevron(-1)); SP.chevR = A.mips(A.chevron(1));
    SP.hedge = A.mips(A.hedge());
    await breathe();
    SP.windmill = A.mips(A.windmillTower()); SP.sails = A.windmillSails();
    await breathe();
    SP.gantry = A.mips(A.gantry("Toot Toot Rally"));
    await breathe();
    SP.stall = A.mips(A.cupcakeStall()); await breathe(); SP.greenhouse = A.mips(A.greenhouse());
    await breathe();
    SP.cloud = A.cloud(); SP.parcel = A.mips(A.postBox());
    SP.pie = A.mips(A.pie()); SP.jelly = A.mips(A.jelly()); SP.fizz = A.mips(A.fizz()); SP.whistle = A.mips(A.whistle());
    SP.tailwind = A.mips(A.tailwind()); SP.sleepy = A.mips(A.sleepy()); SP.popper = A.mips(A.popper()); SP.duck = A.mips(A.duck());
    SP.hats = HAT_COLS.map((c) => A.mips(A.partyHat(c)));
    SP.leafBit = A.toCanvas(null, 2, 2); { const c = document.createElement("canvas"); c.width = 40; c.height = 30; const q = c.getContext("2d"); q.fillStyle = "#f29a4a"; q.strokeStyle = A.O; q.lineWidth = 3; q.beginPath(); q.ellipse(20, 15, 16, 9, 0.3, 0, Math.PI * 2); q.fill(); q.stroke(); q.beginPath(); q.moveTo(6, 18); q.lineTo(34, 12); q.strokeStyle = "#c9672e"; q.lineWidth = 2; q.stroke(); SP.leafBit = c; }
    SP.conf = ["#ff8296", "#8fc6f0", "#ffd45e", "#8fd18a"].map((col) => { const c = document.createElement("canvas"); c.width = 24; c.height = 16; const q = c.getContext("2d"); q.fillStyle = col; q.fillRect(2, 2, 20, 12); q.strokeStyle = A.O; q.lineWidth = 2; q.strokeRect(2, 2, 20, 12); return c; });
    SP.splat = A.mips(A.splat()); SP.screenCream = A.mips(A.splat(true)); SP.star = A.sparkStar("#ffd45e"); SP.star2 = A.sparkStar("#ffad5c"); SP.star3 = A.sparkStar("#ff9fb2");
    SP.puff = A.puff(); SP.flag = A.flag();
    await breathe();
    if (window.SCENE) await SCENE.bake(SP, WORLD_W, T, breathe);   // the beauty layer: more scenery, the start arch, the sky (js/scenery.js)
    await breathe();
    // Each world's own pictures are baked only while that world is raced (all of them at once was over 1 GB:
    // an iPhone closes the page). The garden's beauty layer and the shared art above stay baked.
    vividOn = !!(window.SCENE && SCENE.vividAll && !Q.has("soft"));
    if (vividOn) await vividSoftly(SP);
    for (const k in SP) markVivid(SP[k]);
    baked = true;
    // the menu card pictures: a real in-game view of each course at its showpiece spot, baked once into img/cards/
    // (racer/tools/card_shots.py; re-run it after an art pass). The old hand-drawn sketch (th.card) is only a fallback.
    for (const tr of TRACKS) CARD[tr.id] = `img/cards/${tr.id}.webp`;
    await breathe();
    loadTheme(T.theme);   // the chosen track's world, ready for the menu and the race
    await breathe();
  }
  // the colour lift, a few pictures at a time (it reads and writes every pixel)
  async function vividSoftly(set) {
    const keys = Object.keys(set);
    for (let i = 0; i < keys.length; i += 4) {
      const part = {}; keys.slice(i, i + 4).forEach((k) => { part[k] = set[k]; });
      SCENE.vividAll(part);
      await breathe();
    }
  }
  // ---------- one world's pictures at a time ----------
  const WORLD_BAKE = { harbour: "SEASIDE", west: "WEST", fair: "FAIRGROUND", mountain: "MOUNTAIN", jungle: "JUNGLE", sky: "SKYWORLD", treetop: "TREETOP", pasta: "PASTA", dessert: "DESSERT", farm: "FARM", volcano: "VOLCANO", pirate: "PIRATE", blossom: "BLOSSOM", sea: "SEA", mine: "MINE", snow: "SNOWY", city: "TWINKLE", moon: "MOON", library: "LIBRARY" };
  if (window.MYROOM) WORLD_BAKE.room = "MYROOM";   // ROOM: its world bakes only while it is raced
  if (window.TOWNRUN) WORLD_BAKE.town = "TOWNRUN";   // [track-town] Around the Town
  WORLD_BAKE.hamster = "HIDEAWAY";   // [hamster] Hamster Hideaway's pictures (js/scenery-hamster.js)
  if (window.BADLANDS) WORLD_BAKE.hoodoo = "BADLANDS";   // HOODOO: its world bakes only while it is raced
  if (window.BREAKFAST) { THEMES.pancake = window.BREAKFAST; WORLD_BAKE.pancake = "BREAKFAST"; }   // PANCAKE: Pancake Peaks (js/scenery-pancake.js), cup 7
  if (window.SPLASH) { WORLD_BAKE.splash = "SPLASH"; THEMES.splash = window.SPLASH; }   // SPLASH: Splash Slide Park (js/scenery-splash.js), bakes only while raced
  if (window.TICKTOCK) WORLD_BAKE.clock = "TICKTOCK";   // CLOCK: Tick Tock Speedway's pictures, only while it is raced
  if (window.BEANSTALK) { THEMES.beanstalk = window.BEANSTALK; WORLD_BAKE.beanstalk = "BEANSTALK"; }   // [beanstalk] Up the Beanstalk (js/scenery-beanstalk.js): its world bakes only while it is raced
  let baked = false, vividOn = false, loadedTheme = null, themeKeys = null;
  const VIVID = new WeakSet();
  function markVivid(v) { (Array.isArray(v) ? v : [v]).forEach((c) => { if (c && typeof c === "object") VIVID.add(c); }); }
  function loadTheme(theme, later) {   // later: hand the colour lift back to do softly (raceReady)
    const want = theme && WORLD_BAKE[theme] && window[WORLD_BAKE[theme]] ? theme : null;
    if (want === loadedTheme) return;
    if (themeKeys) {   // let the last world go: put back anything it covered, drop the rest
      for (const k in themeKeys) { if (themeKeys[k] === undefined) delete SP[k]; else SP[k] = themeKeys[k]; }
      themeKeys = null;
    }
    loadedTheme = want;
    if (!want) return;
    const before = Object.assign({}, SP);
    window[WORLD_BAKE[want]].bake(SP, WORLD_W);
    themeKeys = {}; const fresh = {};
    for (const k in SP) if (SP[k] !== before[k]) { themeKeys[k] = before[k]; fresh[k] = SP[k]; }
    if (vividOn) {
      const todo = {};
      for (const k in fresh) { const v = fresh[k], list = (Array.isArray(v) ? v : [v]).filter((c) => c && c.getContext && !VIVID.has(c)); if (list.length) todo[k] = list; }
      if (later) return { todo, fresh };
      SCENE.vividAll(todo);
    }
    for (const k in fresh) markVivid(fresh[k]);
  }
  const CARD = {}, SKETCH = {};
  function sketchCard(id) {   // a picture file didn't load (offline before it was kept?): draw the world's little sketch instead
    if (id in SKETCH) return SKETCH[id];
    const tr = TRACKS.find((t) => t.id === id); let url = "";
    if (tr) {
      loadTheme(tr.theme); const th = THEMES[tr.theme];
      try { url = th && th.card ? th.card(200, 112, SP).toDataURL() : ""; } catch (e) { url = ""; }
      loadTheme(T.theme);
    }
    return (SKETCH[id] = url);
  }

  // the friends' drawings: a face for menus, and the back of the head for the kart
  const FACE = {}, BACK = {};
  const V = () => window.COZY_VISIT;
  async function loadFriend(f) {
    const v = V(); let svg = null;
    try { svg = v && v.drawFriend(f.id, { viewBox: "-40 -70 280 280" }); } catch (e) { svg = null; }
    // the closet's portrait frame (head and shoulders, with ears and hats in, so Daisy keeps her ears); else its head circle
    let box = null;
    try { box = v && v.portrait ? await v.portrait(f.id) : null; } catch (e) { box = null; }
    box = box || (v && v.faceBox && v.faceBox(f.id)) || "12 16 176 176";
    FACE[f.id] = (v && v.drawFriend(f.id, { viewBox: box })) || null;
    // the back of their head (art.js backView); a closet hat may sit over the ears, so those stay as drawn then
    const hat = v && v.hasOutfit && v.hasOutfit(f.id) && /^(baba|jingles|camel|lion|hazel|pip|skunky|capy)$/.test(f.id);
    const img = svg ? await A.svgImage(A.backView(svg, f.id, hat), A.KW * 2, A.KW * 2) : null;
    BACK[f.id] = img ? A.toCanvas(img, A.KW, A.KW) : null;
  }
  let blimpImg = null;
  async function loadBlimp() { const i = await A.svgImage(A.BLIMP, 800, 680); if (i) blimpImg = A.toCanvas(i, 400, 340); }
  // three views per kart: turned to show its left side, straight from behind, turned to show its right side
  // a world may dress every kart for its own race: theme.kartExtra(canvas, driver, friend, view) draws over each view as it's
  // baked, after the driver (js/scenery-moon.js: a glass bubble space helmet on everyone for Starry Moon Run only)
  const kartArt = (f, own) => [-1, 0, 1].map((s) => { const c = A.kart(BACK[f.id], f, own, s, s ? 1.5 : 2); if (TH().kartExtra) TH().kartExtra(c, BACK[f.id], f, s); return A.mips(c); });
  // made ahead by raceReady (a breath between karts), so the start line doesn't stop for them; one race's worth kept
  let kartCache = new Map();
  const kartKey = (f, own) => `${f.id}|${own ? 1 : 0}|${T.theme}`;
  function kartViews(f, own) { const k = kartKey(f, own); let v = kartCache.get(k); if (!v) { v = kartArt(f, own); kartCache.set(k, v); } return v; }
  const loadClose = () => new Promise((ok) => {
    if (window.COZY_VISIT) return ok();
    const s = document.createElement("script"); s.src = "../dress-up/js/visit.js"; s.async = true;
    s.onload = () => (window.COZY_VISIT && COZY_VISIT.ready ? COZY_VISIT.ready.then(ok, ok) : ok()); s.onerror = () => ok();
    document.head.appendChild(s); setTimeout(ok, 9000);
  });

  // ---------- race state ----------
  let karts = [], player = null, shots = [], parts = [], loose = [], state = "loading", raceT = 0, stateT = 0, finishOrder = [];
  let camX = 0, skyX = 0, shake = 0, creamT = 0, creamBlobs = [], blimp = null, stuckT = 0, revT = 0, wrongT = 0;
  // wfx: little things in the world that live a moment (pie crumbs and fizz bubbles behind a shot in flight, Party Popper
  // confetti); roll: your item roulette; cover: Party Popper confetti over your own screen while you're blinded
  let wfx = [], roll = null, cover = null, nameT = 0;
  const segParcels = new Map(), segSweets = new Map(), segPads = new Map();
  let TRZ = TREASURES.KINDS[0];
  // a few lines of treasures out wide on calm straights, off the line the friends drive, for you to go and get
  function wideSweets(tr) {
    if (tr.wideDone) return; tr.wideDone = true;
    const busy = new Set();
    for (const p of tr.parcels) for (let k = -10; k <= 10; k++) busy.add(mod(p.seg + k, tr.N));
    for (const p of tr.pads || []) for (let k = -10; k <= 10 + p.len; k++) busy.add(mod(p.seg + k, tr.N));
    for (const j of tr.jumps || []) for (let k = -30; k <= 40; k++) busy.add(mod(j.seg + k, tr.N));
    for (const w of tr.sweets) for (let k = -12; k <= 12; k++) busy.add(mod(w.seg + k, tr.N));
    const calm = (i) => { for (let k = 0; k < 24; k++) { const q = mod(i + k, tr.N), sg = tr.at(q * tr.SEG); if (busy.has(q) || Math.abs(sg.curve) > 0.7 || sg.stream || sg.gap || sg.deck) return false; } return true; };
    let made = 0, side = 1;
    for (let n = 0; n < 4 && made < 3; n++) {
      const want = Math.floor(tr.N * (0.18 + n * 0.22));
      for (let d = 0; d < tr.N * 0.2; d += 3) { const i = mod(want + d, tr.N); if (i > tr.N - 40 || i < 40) continue;
        if (calm(i)) { for (let k = 0; k < 5; k++) tr.sweets.push({ seg: i + k * 5, x: side * 0.74, col: k % 4, taken: false, wide: true }); side = -side; made++; break; } }
    }
  }
  function setTrack(id) {
    T = TRACKS.find((t) => t.id === id) || TRACKS[0];
    segParcels.clear(); segSweets.clear(); segPads.clear();
    T.parcels.forEach((p) => { (segParcels.get(p.seg) || segParcels.set(p.seg, []).get(p.seg)).push(p); });
    wideSweets(T);
    T.sweets.forEach((s) => { (segSweets.get(s.seg) || segSweets.set(s.seg, []).get(s.seg)).push(s); });
    (T.pads || []).forEach((p) => { for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (segPads.get(i) || segPads.set(i, []).get(i)).push(p); } });
    if (baked) loadTheme(T.theme);
    if (TH().setTrack) TH().setTrack(T);
    if (J) J.setTrack(T);
    TRZ = TREASURES.forTrack(T.id); TREASURES.hud(TRZ); TREASURES.road(TRZ.id);   // this world's treasure on the road and in the counter (js/treasures.js)
    drawMap.base = null;
  }
  setTrack(opts.track);

  function newKart(f, i, isPlayer, own) {
    const row = Math.floor(i / 2), col = i % 2;
    return { f, isPlayer, views: kartViews(f, own), d: -(260 + row * 520 + col * 160), z: 0, x: col ? 0.42 : -0.42, speed: 0, bx: 0,
      lean: 0, top: 1, rubber: 1, sweets: 0, boostT: 0, boostM: 1, drift: { on: false, dir: 0, t: 0, stars: 0, hop: 0, arc: 0 }, latch: false,
      hit: null, item: null, itemT: 0, word: null, finished: false, finishT: 0, lastSeg: -1, bumpT: 0, padHit: null, padT: -9,
      ai: { lane: (Math.random() - 0.5) * 0.7, skill: 0.6, drifting: false, release: 2, phase: Math.random() * 6, dodge: 0 } };
  }
  // the grid: seven rivals picked from the rest of the cast, different every race; the player starts fourth
  let nextOrder = null;
  function pickOrder(me) {
    let rivals = FRIENDS.filter((f) => f !== me);
    for (let i = rivals.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rivals[i], rivals[j]] = [rivals[j], rivals[i]]; }
    rivals.length = 7;
    rivals = cupRivals(me) || rivals;   // Grand Prix: the same seven friends all cup long (js/cup.js)
    return rivals.slice(0, 3).concat([me], rivals.slice(3));   // three to catch, and four to keep behind
  }
  function setupRace() {
    setTrack(opts.track);
    const me = FRIENDS.find((f) => f.id === opts.pick) || FRIENDS[0];
    const order = nextOrder || pickOrder(me); nextOrder = null;
    karts = order.map((f, i) => newKart(f, i, f === me, f === me ? opts.own : true));
    if (T.obstacles) T.obstacles.reset();   // Tumbleweed Gulch: fresh tumbleweed plans, the hay bales back in place
    player = karts.find((k) => k.isPlayer);
    karts.forEach((k, i) => {
      if (k.isPlayer) return;
      k.top = 0.955 + (i < 3 ? 0.022 : 0.014) + Math.random() * 0.012;   // the front of the grid is a little quicker
      if (T.botSpread) k.top -= T.botSpread * ((i < 3 ? i : i - 1) / 6) ** 1.5;   // T.botSpread (Tick Tock's 7-lap oval): the field fans out down the grid, so the back markers get lapped
      k.ai.skill = 0.55 + Math.random() * 0.4 + (i < 3 ? 0.1 : 0);
      k.ai.release = k.ai.skill > 0.8 ? 2.7 : 1.7;
      k.ai.sweetEvery = 9 + Math.random() * 4; k.ai.sweetNext = k.ai.sweetEvery;   // (only a catch-up top-up: they collect real treasures)
    });
    player.ai.skill = 0.9; player.ai.release = 2.7;   // for the autopilot (after the finish, and ?auto)
    karts.forEach((k) => { k.z = mod(T.START * SEG + k.d, T.LEN); });
    shots = []; parts = []; loose = []; finishOrder = []; raceT = 0; stateT = 0; camX = player.x * K.roadW; blimp = null; stuckT = revT = wrongT = 0; creamT = 0;
    wfx = []; roll = null; cover = null; setFov(K.fov);
    T.parcels.forEach((p) => { p.gone = 0; p.pop = 0; }); T.sweets.forEach((s) => { s.taken = false; s.back = 0; s.popT = 0; });
    hud.reset();
  }

  // ---------- input ----------
  const inp = { kl: false, kr: false, keyT: 0, kDrift: false, bDrift: false, zDrift: null, tl: null, tr: null, touchT: 0, itemPress: false, steer: 0 };
  const tilt = { have: false, raw: 0, filt: 0, zero: 0, val: 0, granted: false, lastEv: 0, side: 0, reseed: true };
  const KEYS = { ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r", Space: "drift", ShiftLeft: "drift", ShiftRight: "drift",
    ArrowUp: "item", KeyW: "item", KeyX: "item", Enter: "item", Escape: "pause", KeyP: "pause" };
  addEventListener("keydown", (e) => {
    const k = KEYS[e.code]; if (!k) return;
    if (state === "menu" || state === "results") return;
    e.preventDefault();
    if (k === "l") inp.kl = true; else if (k === "r") inp.kr = true; else if (k === "drift") inp.kDrift = true;
    else if (k === "item" && !e.repeat) inp.itemPress = true;
    else if (k === "pause" && !e.repeat) togglePause();
    if (state === "finish" && stateT > 1.2 && !e.repeat) showResults();
  });
  addEventListener("keyup", (e) => {
    const k = KEYS[e.code]; if (!k) return;
    if (k === "l") inp.kl = false; else if (k === "r") inp.kr = false; else if (k === "drift") inp.kDrift = false;
  });
  const letGo = () => { inp.kl = inp.kr = inp.kDrift = inp.bDrift = false; inp.tl = inp.tr = inp.zDrift = null; $("driftBtn").classList.remove("down"); };
  addEventListener("blur", letGo);
  document.addEventListener("visibilitychange", () => { if (document.hidden) { letGo(); if (state === "race" || state === "count") pause(true); } });
  // touch halves: hold the left or right side of the road to steer (the longer you hold, the harder you turn)
  const touchLayer = $("touch"), driftBtn = $("driftBtn");
  touchLayer.addEventListener("pointerdown", (e) => {
    if (state === "finish" && stateT > 1.2) { showResults(); return; }   // tap to skip the finish
    if (state !== "race" && state !== "count") return;
    if (opts.steer === "tilt") {   // tilt: the whole right side of the screen is the Drift button, so a clumsy thumb still drifts
      if (e.clientX < W * 0.42 || inp.zDrift != null) return;
      e.preventDefault(); try { touchLayer.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
      inp.zDrift = e.pointerId; driftBtn.classList.add("down"); return;
    }
    if (opts.steer !== "touch") return;
    e.preventDefault(); try { touchLayer.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
    if (e.clientX < W / 2) inp.tl = e.pointerId; else inp.tr = e.pointerId; inp.touchT = 0;
  });
  touchLayer.addEventListener("pointermove", (e) => {   // slide your thumb across to switch sides
    if (inp.tl !== e.pointerId && inp.tr !== e.pointerId) return;
    if (e.clientX < W / 2 && inp.tr === e.pointerId) { inp.tr = null; inp.tl = e.pointerId; inp.touchT = 0; }
    else if (e.clientX >= W / 2 && inp.tl === e.pointerId) { inp.tl = null; inp.tr = e.pointerId; inp.touchT = 0; }
  });
  const touchUp = (e) => { if (inp.tl === e.pointerId) inp.tl = null; if (inp.tr === e.pointerId) inp.tr = null;
    if (inp.zDrift === e.pointerId) { inp.zDrift = null; if (!inp.bDrift) driftBtn.classList.remove("down"); } };
  touchLayer.addEventListener("pointerup", touchUp); touchLayer.addEventListener("pointercancel", touchUp); touchLayer.addEventListener("lostpointercapture", touchUp);
  document.addEventListener("touchend", (e) => { if (e.touches.length === 0) { inp.tl = inp.tr = inp.zDrift = null; inp.bDrift = false; $("driftBtn").classList.remove("down"); } }, { passive: true });
  driftBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); inp.bDrift = true; driftBtn.classList.add("down"); try { driftBtn.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } });
  const driftUp = () => { inp.bDrift = false; if (inp.zDrift == null) driftBtn.classList.remove("down"); };
  driftBtn.addEventListener("pointerup", driftUp); driftBtn.addEventListener("pointercancel", driftUp); driftBtn.addEventListener("lostpointercapture", driftUp);
  $("itemBtn").addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); inp.itemPress = true; });

  // tilt: gravity from the motion sensor, turned into how far the screen is turned like a steering wheel
  // which way the screen is turned. The orientation APIs first (window.orientation on older iPhones, screen.orientation
  // elsewhere), then a check against gravity itself, so landscape-left and landscape-right both steer the right way round
  // even if an API is late or missing. 90 = the phone's top to the left, -90 = top to the right.
  function screenAngle(gx) {
    let a = screen.orientation && typeof screen.orientation.angle === "number" ? screen.orientation.angle : typeof window.orientation === "number" ? window.orientation : null;
    if (a != null) { a = mod(a + 180, 360) - 180; if (a === -180) a = 180; }
    const land = W > H;
    if (!land) { tilt.side = 0; return a == null ? 0 : a; }
    // in landscape gravity runs along the phone's long side: -x for "top to the left", +x for "top to the right"
    if (Math.abs(gx) > 0.5) tilt.side = gx < 0 ? 90 : -90;   // gravity is clear: trust it
    else if (!tilt.side) tilt.side = a === 90 || a === -90 ? a : gx < 0 ? 90 : -90;
    return tilt.side;
  }
  const reseed = () => { tilt.reseed = true; };
  addEventListener("orientationchange", reseed);
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener("change", reseed);
  addEventListener("deviceorientation", (e) => {
    if (e.beta == null || e.gamma == null) return;
    const B = e.beta * Math.PI / 180, G = e.gamma * Math.PI / 180;
    const gx = Math.sin(G) * Math.cos(B), gy = -Math.sin(B);   // gravity in the phone's own frame (x right, y up, portrait)
    const ang = screenAngle(gx) * Math.PI / 180;
    const sx = gx * Math.cos(ang) - gy * Math.sin(ang), sUp = gx * Math.sin(ang) + gy * Math.cos(ang);
    if (Math.hypot(sx, sUp) < 0.25) return;   // lying flat: no wheel to read
    const now = performance.now(), raw = Math.atan2(sx, -sUp) * 180 / Math.PI;
    if (tilt.reseed || !tilt.have) { tilt.filt = raw; tilt.reseed = false; }   // straight after a turn-round: no smoothing across the jump
    tilt.raw = raw; tilt.have = true; tilt.lastEv = now;
    if (!tilt.zeroSet) calibrate();   // the first reading after a late "Allow": that is straight
  });
  function askTilt() {   // must run inside the tap itself (iPhone Safari asks "Allow motion?" once)
    const D = window.DeviceOrientationEvent;
    // no readings a moment after it's allowed (no sensor, or tilt turned off in Settings): touch steering instead
    const check = () => setTimeout(() => { if (opts.steer === "tilt" && !tilt.have) tiltFallback("Tilt isn't on, so touch steering it is."); }, 1600);
    if (tilt.granted) return check();
    if (D && typeof D.requestPermission === "function") {
      try {
        D.requestPermission().then((r) => { tilt.granted = r === "granted"; if (!tilt.granted) tiltFallback("No motion, no problem: touch steering it is."); else check(); })
          .catch(() => tiltFallback("Tilt isn't available, so touch steering it is."));
      } catch (e) { tiltFallback("Tilt isn't available, so touch steering it is."); }
    } else { tilt.granted = true; check(); }
  }
  function tiltFallback(msg) {
    if (opts.steer !== "tilt") return;
    opts.steer = "touch"; save(); syncSteerUI();
    banner(msg + " Hold the left or right side.", 3.2);
  }
  const calibrate = () => { tilt.zero = tilt.raw; tilt.filt = tilt.raw; tilt.val = 0; tilt.zeroSet = tilt.have; };
  const readSteerPeek = () => (opts.steer === "tilt" && tilt.have ? tilt.val : inp.steer);
  function readSteer(dt) {
    let target = 0;
    if (opts.steer === "tilt" && tilt.have) {
      // a low-pass filter on the wheel angle, so sensor fizz and the bump of a thumb press don't jiggle the kart
      tilt.filt += (mod(tilt.raw - tilt.filt + 180, 360) - 180) * (1 - Math.exp(-dt / K.tilt.smooth));
      let a = tilt.filt - tilt.zero; a = mod(a + 180, 360) - 180;
      const lock = K.tilt.lock[opts.sens] || 24, d = K.tilt.dead;
      target = Math.sign(a) * clamp((Math.abs(a) - d) / (lock - d), 0, 1);
      tilt.val += (target - tilt.val) * Math.min(1, dt * K.tilt.follow);
      return tilt.val;
    }
    const l = inp.kl || inp.tl != null, r = inp.kr || inp.tr != null;
    if (l !== r) { inp.touchT += dt; target = (r ? 1 : -1) * Math.min(1, 0.4 + inp.touchT * 2.6); } else inp.touchT = 0;
    inp.steer += (target - inp.steer) * Math.min(1, dt * 16);
    return inp.steer;
  }

  // ---------- driving (the same for you and every friend) ----------
  function drive(k, steer, driftHeld, dt, help) {
    const seg = T.at(k.z), base = K.max;
    let top = base * k.top * (1 + K.sweet * k.sweets) * k.rubber;
    if (k.hit) { const p = k.hit.t / k.hit.dur; top *= 0.35 + 0.65 * p * p; }
    const dz = dozeF(k);
    if (k.doze) { k.doze.t += dt; top *= 1 - (1 - K.sleepy.m) * dz; if (k.doze.t >= k.doze.dur) wake(k); }
    if (k.windT > 0) {   // the Tailwind carries you gently onto the best line: the inside of the next bend, round any jelly
      k.windT -= dt; k.windX = windLine(k);
      k.x += clamp(k.windX - k.x, -0.5 * dt, 0.5 * dt);
    }
    if (Math.abs(k.x) > 1.02 && !k.air) top *= K.offRoad;
    if (k.boostT > 0) { k.boostT -= dt; top *= k.boostM; }
    let reversing = false;
    const dr = k.drift, slow = K.driftMin * base;
    if (driftHeld && !k.hit) {
      if (!k.held) {   // the press: a little hop, and the grace window opens
        k.held = true; k.pressT = 0; k.latch = false;
        if (k.speed > slow) { dr.hop = K.hop; if (k.isPlayer) SND.hop(); }
      } else k.pressT += dt;
      if (!dr.on && !k.latch) {
        // the direction comes only from your own steering, past a dead zone: never from the bend, never from sensor fizz
        let dir = Math.abs(steer) > K.driftDead ? Math.sign(steer) : 0;
        if (!dir && help && Math.abs(seg.curve) > 1) dir = Math.sign(seg.curve);   // the friends' autopilot only
        const late = k.pressT > K.driftGrace;
        if (late && Math.abs(steer) < K.driftLate && !help) dir = 0;   // after the grace window it takes a firm steer
        if (dir && k.speed > slow) {
          dr.on = true; dr.dir = dir; dr.t = 0; dr.stars = 0; dr.arc = K.driftPull;
          if (late && dr.hop <= 0) { dr.hop = K.hop; if (k.isPlayer) SND.hop(); }
        }
      }
      if (!dr.on && k.speed < 0.1 * base) reversing = true;   // stopped: holding Drift backs you up
    } else {
      k.held = false; k.latch = false;
      if (dr.on) endDrift(k, true);
    }
    if (dr.on) {
      if (k.speed < 0.35 * base || k.hit) { endDrift(k, false); k.latch = true; }   // this press is used up: no flip-flop restarts
      else {
        dr.t += dt * ((Math.abs(seg.curve) > 0.8 || steer * dr.dir > 0.3) ? 1 : 0.4);
        const s = dr.t >= K.stars[2] ? 3 : dr.t >= K.stars[1] ? 2 : dr.t >= K.stars[0] ? 1 : 0;
        if (s > dr.stars) { dr.stars = s; if (k.isPlayer) { dr.at = raceT; SND.star(s); buzz(s >= 3 ? 30 : 12); } }
      }
    }
    if (dr.hop > 0) dr.hop -= dt;
    // locked drift: steering into it tightens (up to driftTight), steering out eases it right off (down to driftWide,
    // nearly straight), but the slide itself never turns the other way
    let eff = steer;
    if (dr.on) {
      const a = clamp(dr.dir * steer, -1, 1), want = a < 0 ? K.driftPull + a * (K.driftPull - K.driftWide) : K.driftPull + a * (K.driftTight - K.driftPull);
      dr.arc += (want - dr.arc) * (1 - Math.exp(-dt / K.driftArcT));
      eff = dr.dir * dr.arc + steer * K.driftSlide;
    }
    if (reversing) k.speed = Math.max(k.speed - K.accel * 0.5 * dt, -K.rev * base);
    else if (k.speed < top) k.speed = Math.min(top, k.speed + K.accel * dt * (k.speed < 0 ? 3 : k.boostT > 0 ? 2.2 : 1) * (k.speed < 0.5 * base ? 1.25 : 1));
    else k.speed = top + (k.speed - top) * Math.exp(-dt * 1.6);
    const pct = k.speed / base, auth = Math.min(1, Math.abs(pct) * 1.6) * (J ? J.grip(k) : 1);   // in the air: a little air control
    // a drowsy wheel: while dozing, the steering catches up slowly (always tracked, so it never jumps)
    k.dzSteer = k.dzSteer == null ? eff : k.dzSteer + (eff - k.dzSteer) * Math.min(1, dt * K.sleepy.steer);
    if (dz > 0) eff = lerp(eff, k.dzSteer, dz);
    k.x += eff * dt * K.steer * auth;
    if (pct > 0) k.x -= dt * K.steer * pct * pct * seg.curve * K.centr * (J ? J.grip(k) : 1);
    k.x += k.bx * dt; k.bx *= Math.exp(-dt * 5);
    if (T.push && k.speed > 0) k.x += T.push(k.z, k.x) * dt;   // conveyor belts and the turntable carry you sideways (js/track-fair.js)
    const wall = seg.wall || K.wall;   // the boardwalk's rails are closer in than the hedges
    if (Math.abs(k.x) > wall) {   // the hedges are soft: a bounce back towards the road and a short slow-down
      const s = Math.sign(k.x); k.x = s * wall; k.bx = -s * 1.7; k.speed *= 0.62; k.bumpT = 0.35;
      if (dr.on) { endDrift(k, false); if (k.held) k.latch = true; }
      if (k.isPlayer) { SND.bump(); shake = 0.25; buzz(20); }
    }
    k.lean += (eff - k.lean) * Math.min(1, dt * 8);
    if (k.bumpT > 0) k.bumpT -= dt;
    k.d += k.speed * dt; k.z = mod(T.START * SEG + k.d, T.LEN);
    if (J) J.step(k, T, dt, base);   // take off, fly, land
  }
  // the Tailwind's line: a little to the inside of the bend coming up (the same aim the friends' autopilot takes), steered
  // round a jelly sitting on it
  function windLine(k) {
    const ahead = T.at(k.z + 16 * SEG);
    let x = 0.4 * Math.sign(ahead.curve) * Math.min(1, Math.abs(ahead.curve) / 3);
    for (const s of shots) if (s.kind === "jelly" && s.pop == null) { const dd = lapGap(s.d, k.d); if (dd > 0 && dd < 2400 && Math.abs(s.x - x) < 0.32) x = s.x + (x <= s.x ? -0.42 : 0.42); }
    return clamp(x, -0.75, 0.75);
  }
  function endDrift(k, boost) {
    const dr = k.drift;
    if (boost && dr.stars > 0) {
      const b = K.boost[dr.stars - 1]; k.boostT = b.t; k.boostM = b.m;
      k.speed = Math.max(k.speed, K.max * k.top * 1.02);
      if (k.isPlayer) { SND.boost(dr.stars); SND.whoosh(0.5 + dr.stars * 0.2); buzz(25 + dr.stars * 10); for (let i = 0; i < 6 + dr.stars * 5; i++) puffAt(); }
    }
    dr.on = false; dr.t = 0; dr.stars = 0;
  }

  // ---------- the friends' driving ----------
  function aiInput(k, dt) {
    const seg = T.at(k.z), ahead = T.at(k.z + 14 * SEG), pct = k.speed / K.max, ai = k.ai;
    let target = ai.lane + 0.34 * Math.sign(ahead.curve) * Math.min(1, Math.abs(ahead.curve) / 3);
    let room = null;
    for (const o of karts) {   // pass a slower friend instead of shunting them (by the gap on the road: on the oval, a kart a lap down is right there)
      if (o === k) continue; const dd = lapGap(o.d, k.d);
      if (dd > 0 && dd < 1100 && Math.abs(o.x - target) < 0.34) target = o.x + (k.x <= o.x ? -0.42 : 0.42);
      if (dd < 0 && dd > -1600 && o.d - k.d > T.LEN * 0.5 && !o.finished) room = o;   // being lapped: someone a lap up is closing from behind
    }
    if (room && !k.finished) target = lerp(target, room.x > 0 ? -0.62 : 0.62, 0.8);   // lapped traffic: move over and let them by
    for (const s of shots) if (s.kind === "jelly" && s.pop == null) {   // a sharp-eyed friend steers round a jelly
      const dd = lapGap(s.d, k.d); if (dd > 0 && dd < 1500 && Math.abs(s.x - target) < 0.3 && ai.skill > 0.7) target = s.x + (k.x <= s.x ? -0.45 : 0.45);
    }
    // boost pads: a friend goes for the next pad some of the time (the sharper drivers more often)
    if (T.pads.length) {
      const cur = Math.floor(k.z / SEG); let next = null, nd = 30;
      for (const p of T.pads) { const dd = mod(p.seg - cur, T.N); if (dd > 0 && dd < nd) { nd = dd; next = p; } }
      if (next && ai.padFor !== next) { ai.padFor = next; ai.padGo = Math.random() < 0.05 + 0.3 * ai.skill; }
      if (next && ai.padGo && nd < 26) target = lerp(target, next.x, 0.9);
    }
    {   // treasures: a friend often edges over for a line of treasures just ahead (the sharper drivers more often)
      const cur = Math.floor(k.z / SEG); let tx = null;
      for (let n = 3; n < 18 && tx == null; n++) { const ss = segSweets.get((cur + n) % T.N); if (ss) for (const w of ss) if (!w.taken && Math.abs(w.x - target) < 0.6) { tx = w.x; break; } }
      if (tx == null) ai.sweetGo = null; else { if (ai.sweetGo == null) ai.sweetGo = Math.random() < 0.15 + 0.22 * ai.skill; if (ai.sweetGo) target = lerp(target, tx, 0.8); }
    }
    if (T.obstacles) target = dodgeFair(k, target);   // steer round hay bales, puddles, the eraser... (most of the time)
    target = clamp(target + Math.sin(raceT * 0.6 + ai.phase) * (ai.padGo && T.pads.length ? 0.04 : 0.12), -0.85, 0.85);
    const want = Math.max(0, pct) * seg.curve * K.centr * pct + (target - k.x) * 2.4;
    let drift = false;
    if (k.drift.on) drift = Math.abs(seg.curve) > 0.9 && k.drift.t < ai.release;
    else drift = Math.abs(seg.curve) >= 2.4 && pct > 0.65 && Math.random() < dt * 3 * ai.skill;
    let steer = want;
    if (k.drift.on) {   // the drift map above, run backwards: which steer gives the arc the friend wants
      const w = want * k.drift.dir - K.driftPull;
      steer = k.drift.dir * w / (w < 0 ? K.driftPull - K.driftWide + K.driftSlide : K.driftTight - K.driftPull + K.driftSlide);
    }
    if (k.blind) steer += Math.sin(k.blind.t * 7.5 + ai.phase) * 0.75 * blindF(k);   // blinded by a Party Popper: wobbly steering
    steer = clamp(steer, -1, 1);
    return { steer, drift };
  }
  function aiItems(k, dt) {
    if (!k.item) return; k.itemT += dt;
    if (k.isPlayer && roll) return;   // the autopilot waits for your roulette to land, like you do
    if (k.ai.holdFor == null) k.ai.holdFor = K.botHold[0] + Math.random() * (K.botHold[1] - K.botHold[0]) + (Math.random() < 0.25 ? 4 + Math.random() * 5 : 0);
    if (k.itemT < k.ai.holdFor) return;
    // the first seconds of a race, a pie, fizz or jelly is never used while you're in the bunch close by
    if (k.item !== "whistle" && k.item !== "tailwind" && raceT < K.startCalm && Math.abs(k.d - player.d) < 2600) return;
    if (k.item === "duck") { useItem(k); return; }
    if (k.item === "popper") {   // the Party Popper: popped when a friend is close behind
      const behind = karts.some((o) => o !== k && k.d - o.d > 150 && k.d - o.d < POP_RANGE * 0.85);
      if ((behind && Math.random() < dt * 1.5) || k.itemT > 14) useItem(k);
      return;
    }
    if (k.item === "tailwind") { if (!k.air && !k.hit && Math.random() < dt * 1.5) useItem(k); return; }
    if (k.item === "sleepy") { if (rank(k) > 0 && Math.random() < dt * 1.2) useItem(k); else if (k.itemT > 14) { k.item = null; k.ai.holdFor = null; } return; }
    if (k.item === "whistle") {   // the whistle: blown on a clear straight (never mid-bend, never in the air)
      const here = T.at(k.z), ahead = T.at(k.z + 22 * SEG);
      if ((!k.air && !k.hit && Math.abs(here.curve) < 0.5 && Math.abs(ahead.curve) < 0.9 && Math.random() < dt * 1.2) || k.itemT > 14) useItem(k);
    } else if (k.item === "jelly") {
      const behind = karts.some((o) => o !== k && k.d - o.d > 0 && k.d - o.d < 1400);
      if ((behind && Math.random() < dt * 0.8) || k.itemT > 16) useItem(k);
    } else {
      const tgt = targetAhead(k, 5200);
      if ((tgt && Math.abs(tgt.x - k.x) < 0.9 && Math.random() < dt * 0.7) || k.itemT > 16) useItem(k);
    }
  }

  // ---------- items: kind, silly and very satisfying ----------
  // tip: the plain line the Item Guide shows for each (the menu's "Item Guide" card)
  const ITEMS = {
    pie: { name: "Cream Pie", word: "Splat!", tip: "Lobbed at the friend just ahead. Splat! They wobble and slow down." },
    fizz: { name: "Fizzy Pop", word: "Pop!", tip: "Zooms up the road and finds a friend ahead. Pop! Up they go." },
    jelly: { name: "Jelly Wobble", word: "Boing!", tip: "Dropped behind you. Whoever drives into it bounces." },
    whistle: { name: "Toot Toot Whistle", word: "Toot toot!", tip: "A short, strong burst of speed, with a toot and a puff of steam." },
    tailwind: { name: "Tailwind", word: "Whoosh!", tip: "A long breeze at your back that carries you onto a good line." },
    sleepy: { name: "Sleepy Cloud", word: "Zzz...", tip: "Floats up to whoever is in front, who dozes for a moment." },
    popper: { name: "Party Popper", word: "Hooray!", tip: "Confetti bursts out behind you: friends close behind can't see for a moment." },
    duck: { name: "Rubber Duck", word: "Squeak!", tip: "Rides on your bonnet and blocks the next item that would hit you." },
    weed: { name: "Tumbleweed", word: "Boing!" },   // not an item: a tumbleweed on Tumbleweed Gulch (js/track-west.js)
  };
  const ITEM_KEYS = ["pie", "jelly", "fizz", "whistle", "tailwind", "sleepy", "popper", "duck"];
  const POP_RANGE = 3200, BLIND_T = 1.5;   // the Party Popper: how far behind you it reaches, how long they can't see
  const DUCK_T = 20;                       // the Rubber Duck rides for a lap or this long, whichever comes first
  function rollItem(k) {
    // the place you're in sets the odds: the leaders mostly get jellies and pies, a duck to keep them safe or a popper for
    // the friends on their tail; the further back, the better the help (whistles, Tailwinds, the Sleepy Cloud)
    const r = rank(k), far = leaderGap(k) > unitLen() * 0.12;
    const w = r === 0 ? { pie: 3, jelly: 5, fizz: 0.6, whistle: 0.2, tailwind: 0, sleepy: 0, popper: 0.7, duck: 0.7 }
      : r <= 2 ? { pie: 4, jelly: 3, fizz: 2, whistle: 1.2, tailwind: 0.6, sleepy: 0.5, popper: 0.5, duck: 0.5 }
      : r <= 4 ? { pie: 3, jelly: 1.5, fizz: 3, whistle: 2.5, tailwind: 1.8, sleepy: 1.2, popper: 0.35, duck: 0.35 }
      : { pie: 2, jelly: 0.6, fizz: 3.5, whistle: 3.5, tailwind: 3.5, sleepy: 2.2, popper: 0, duck: 0 };
    if (far) { w.tailwind += 2; w.sleepy += 1.5; w.jelly *= 0.5; w.popper = 0; w.duck = 0; }
    let s = Math.random() * ITEM_KEYS.reduce((a, key) => a + w[key], 0);
    for (const key of ITEM_KEYS) { if ((s -= w[key]) < 0) return key; }
    return "pie";
  }
  function leaderGap(k) { let best = -1e9; for (const o of karts) if (o !== k) best = Math.max(best, o.d); return best - k.d; }
  function targetAhead(k, range) {
    let best = null, bd = range;
    for (const o of karts) { if (o === k || o.finished && !o.isPlayer && false) continue; const dd = o.d - k.d; if (dd > 120 && dd < bd) { bd = dd; best = o; } }
    return best;
  }
  // how loud a friend's item or hit is for you: full close by, fading out down the road (nothing from the far side of the track)
  function nearVol(k) {
    if (!player || k.isPlayer) return 1;
    const dd = Math.abs(lapGap(k.d, player.d));
    return dd < 1800 ? 0.75 : dd > 9000 ? 0 : 0.75 * (1 - (dd - 1800) / 7200);
  }
  function useItem(k) {
    const it = k.item; if (!it) return;
    if (!k.isPlayer) (api.stats.botUse || (api.stats.botUse = [])).push(k.itemT);
    k.item = null; k.itemT = 0; k.ai.holdFor = null;
    const q = nearVol(k); if (q > 0.04) SND.launch(it, q);   // every item has its own launch sound (a friend's, quieter)
    if (k.isPlayer) hud.item(null);
    if (it === "tailwind") {   // a long, steady breeze: a boost like a drift's, but longer, and you drift onto the best line
      const b = K.tailwind;
      k.boostM = k.boostT > 0 ? Math.max(k.boostM, b.m) : b.m; k.boostT = Math.max(k.boostT, b.t);
      k.speed = Math.max(k.speed, K.max * k.top); k.windT = b.t; k.windAt = raceT;
      if (!k.isPlayer) k.word = { text: ITEMS.tailwind.word, t: 0, kind: "tailwind" };
      if (k.isPlayer) { buzz(25); for (let i = 0; i < 14; i++) leafAt(); }
      return;
    }
    if (it === "sleepy") {   // the cloud floats off up the road to whoever's leading
      let lead = null; for (const o of karts) if (o !== k && !o.finished && (!lead || o.d > lead.d)) lead = o;
      if (lead && lead.d > k.d) shots.push({ kind: "sleepy", owner: k, d: k.d + 200, x: k.x, t: 0, h: 0, target: lead, v: Math.max(k.speed, 0) + 9000, life: 9 });
      return;
    }
    if (it === "popper") {   // a bang of confetti out behind you: everyone close behind can't see for a moment. Party hats all round
      for (const o of karts) if (Math.abs(o.d - k.d) < 5200) { o.hat = { until: Math.max(T.legs ? 0 : (Math.floor(o.d / T.LEN) + 1) * T.LEN, o.d + unitLen() * 0.5), col: HAT_COLS[karts.indexOf(o) % HAT_COLS.length], at: raceT }; }
      k.word = { text: ITEMS.popper.word, t: 0, kind: "popper" };
      for (let i = 0; i < 34; i++) {   // the confetti cloud, out of the back of the kart and hanging in the air behind it
        const a = Math.random() * Math.PI * 2;
        wfx.push({ wfx: "conf", d: k.d - 120, x: k.x, h: 160, vd: Math.max(0, k.speed) * (0.35 + Math.random() * 0.3) - 400 - Math.random() * 900, vx: Math.cos(a) * (0.25 + Math.random() * 0.5),
          vh: 500 + Math.random() * 900, t: 0, life: 1.3 + Math.random() * 0.6, col: CONF_COLS[i % CONF_COLS.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12, size: 50 + Math.random() * 35 });
      }
      for (const o of karts) {
        const behind = k.d - o.d;
        if (o === k || o.finished || behind <= 60 || behind > POP_RANGE) continue;
        if (o.isPlayer && (safe(o) || blimp || (J && J.h(o) > 120))) continue;   // fair: not in your grace after a hit
        blindKart(o);
      }
      if (k.isPlayer) { buzz(20); for (let i = 0; i < 26; i++) confettiAt(); }
      return;
    }
    if (it === "duck") {   // a rubber duck rides on your bonnet for a lap (or DUCK_T s): it takes the next hit for you
      k.duck = { until: k.d + unitLen(), end: raceT + DUCK_T, at: raceT };
      return;
    }
    if (it === "whistle") {   // a short, punchy burst: the same boost as a pad or a drift (boostT / boostM), with a kick off the line
      const b = K.whistle;
      k.boostM = k.boostT > 0 ? Math.max(k.boostM, b.m) : b.m; k.boostT = Math.max(k.boostT, b.t);
      k.speed = Math.max(k.speed, K.max * k.top * 1.12); k.whistleT = b.t;
      if (!k.isPlayer) k.word = { text: ITEMS.whistle.word, t: 0, kind: "whistle" };   // yours is the toot and the steam: nothing over the road
      if (k.isPlayer) { buzz(30); steamBurst(); shake = Math.max(shake, 0.08); }
      return;
    }
    if (it === "jelly") {
      shots.push({ kind: "jelly", owner: k, d: k.d - 300, x: k.x, t: 0, h: 0 });
      // jellies never melt away: they wait until a kart hits them. Only past JELLY_CAP on the track does the oldest pop
      const live = shots.filter((s) => s.kind === "jelly" && s.pop == null);
      if (live.length > JELLY_CAP) { let old = live[0]; for (const s of live) if (s.t > old.t) old = s; old.pop = JELLY_POP; }
      if (k.isPlayer) jellyToss();
    } else {
      const tgt = targetAhead(k, it === "pie" ? 7000 : 12000);
      const gap = tgt ? tgt.d - k.d : 6000;
      // a pie is lobbed to land where its friend will be after a set flight time; a fizzy pop zooms and homes in
      const PIE_T = 0.75;
      shots.push({ kind: it, owner: k, d: k.d + 200, x: k.x, t: 0, h: 0, target: tgt,
        v: it === "pie" ? Math.max(0, tgt ? tgt.speed : k.speed) + Math.max(1500, (gap - 200) / PIE_T) : Math.max(k.speed, 0) + 7600, life: it === "pie" ? PIE_T : 3.4 });
    }
  }
  // can a friend's item hit you right now? not in the grace after a hit, nor past two hits in the last 15 s
  function safe(k) {
    if (!k.isPlayer || !k.hits) return false;
    const recent = k.hits.filter((t) => raceT - t < K.hitWin);
    return (recent.length && raceT - recent[recent.length - 1] < K.hitGrace) || recent.length >= K.hitCap;
  }
  // the Rubber Duck takes a hit (a pie, a fizzy pop, a jelly or the Sleepy Cloud): a squeak, and it pops off the bonnet
  function duckBlock(k, by) {
    k.duck = null; k.duckOff = { t: 0, seed: Math.random() < 0.5 ? -1 : 1 }; k.burst = { kind: "duck", t: 0, seed: Math.random() * 6 };
    k.word = { text: "Squeak!", t: 0, kind: "duck" };
    const q = nearVol(k); if (q > 0.04) SND.duckBlock(q);
    if (k.isPlayer) { api.stats.blocked = (api.stats.blocked || 0) + 1; buzz(20); }
    if (by && by.isPlayer && !k.isPlayer) api.stats.blockedMine = (api.stats.blockedMine || 0) + 1;
  }
  function hitKart(k, kind, by) {
    if (k.finished && k.isPlayer) return;
    if (k.duck && kind !== "weed") { duckBlock(k, by); return; }
    if (k.isPlayer && kind !== "weed") (k.hits || (k.hits = [])).push(raceT);
    if (k.drift.on) { endDrift(k, false); if (k.held) k.latch = true; }
    dropTreasures(k);   // a wipe-out shakes a few treasures loose
    // a hit on you is shorter and stays on your kart (no banner); friends get the full silly show
    const dur = kind === "pie" ? 2.6 : kind === "fizz" ? 2.3 : kind === "weed" ? 1.4 : 2.1;
    k.hit = { kind, t: 0, dur: k.isPlayer ? dur * 0.6 : dur, seed: Math.random() * 6 };
    k.speed *= kind === "weed" ? 0.62 : 0.4; k.boostT = 0; k.whistleT = 0; k.windT = 0;
    k.word = { text: ITEMS[kind].word, t: 0 };
    k.burst = { kind, t: 0, seed: Math.random() * 6 };   // a splat, a pop or a boing burst right at the kart
    const q = by && by.isPlayer ? 1 : nearVol(k); if (q > 0.04) SND.hit(kind, q);
    if (by && by.isPlayer && !k.isPlayer) { api.stats.got++; SND.gotcha(); }   // yours landed: a bright little "got 'em" ding
    if (k.isPlayer) { api.stats.ow++; if (kind === "weed") api.stats.owCourse = (api.stats.owCourse || 0) + 1; }   // owCourse: hits from the course itself
    // no banners for hits either way (they cover the road): the word over the kart, the burst, the wobble and the sounds say it
    if (k.isPlayer) { shake = 0.14; buzz(40);
      // a Cream Pie is the one hit made to block your view a little (Jaime: "that's great"): a few splats of cream land on
      // the screen's EDGES (never the middle of the road), slide a touch and fade away by themselves
      if (kind === "pie") {
        creamT = CREAM_T; const sides = [-1, 1, -1, 1, Math.random() < 0.5 ? -1 : 1];
        creamBlobs = sides.map((sd, i) => i < 4
          ? { x: sd < 0 ? -0.03 + Math.random() * 0.1 : 0.93 + Math.random() * 0.1, y: (i < 2 ? 0.12 : 0.42) + Math.random() * 0.22, s: 0.75 + Math.random() * 0.35, r: (Math.random() - 0.5) * 1.2, at: i * 0.05 }
          : { x: sd < 0 ? 0.12 + Math.random() * 0.12 : 0.76 + Math.random() * 0.12, y: -0.05 + Math.random() * 0.06, s: 0.6 + Math.random() * 0.25, r: Math.PI + (Math.random() - 0.5) * 0.8, at: 0.12 });
      } }
    else { setTimeout(() => SND.giggle(), 380); if (by && by.isPlayer) buzz(30); }
  }
  const CREAM_T = 1.8;
  // the Party Popper: a kart close behind can't see for a moment. You: confetti over your screen (never all of it).
  // A friend: wobbly steering (they can't see either), the same length of time
  function blindKart(o) {
    o.blind = { t: 0, dur: BLIND_T };
    if (!o.word) o.word = { text: "Whoa!", t: 0, kind: "popper" };
    if (o.isPlayer) { api.stats.blindMe = (api.stats.blindMe || 0) + 1; makeCover(); SND.confettiHit(); buzz(25); }
  }
  function blindF(k) { const b = k.blind; if (!b) return 0; return clamp(Math.min(b.t / 0.12, (b.dur - b.t) / 0.45), 0, 1); }
  // the Sleepy Cloud lands: a gentle doze (slower for a moment, a "Zzz"), no spin, nothing dropped
  function doze(k) {
    if (k.duck) { duckBlock(k, null); return; }
    k.doze = { t: 0, dur: K.sleepy.dur }; k.boostT = 0; k.word = { text: ITEMS.sleepy.word, t: 0, kind: "sleepy" };
    api.stats.dozeAny = (api.stats.dozeAny || 0) + 1;
    if (k.isPlayer) { api.stats.dozeMe = (api.stats.dozeMe || 0) + 1; shake = 0.05; buzz(30); if (!MUSIC.doze(true)) SND.yawn(); }   // a lullaby in the music (or a yawn), and the music slows
    else if (nearVol(k) > 0.04) setTimeout(() => SND.giggle(), 300);
  }
  // how deep the doze is, 0..1: eases in, holds, eases back out as they wake
  function dozeF(k) {
    const d = k.doze; if (!d) return 0;
    const e = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
    return Math.min(e(d.t / K.sleepy.ease), e((d.dur - d.t) / K.sleepy.wake));
  }
  function wake(k) {
    k.doze = null; k.word = { text: "Wake up!", t: 0, kind: "wake" };
    if (k.isPlayer) { MUSIC.doze(false); SND.wake(); buzz(20); }
  }
  // ---------- the item roulette: yours spins in the slot (soft ticks, slowing), lands with a ding, and its name shows ----------
  function rollStart(it) {
    const ticks = []; let t = 0, iv = 0.05;
    while (t < 0.95) { ticks.push(t); t += iv; iv *= 1.16; }
    roll = { it, t: 0, ticks, n: 0, end: t, shown: null };
    hud.rolling(true);
  }
  function rollStep(dt) {
    if (!roll) return;
    roll.t += dt;
    while (roll.n < roll.ticks.length && roll.t >= roll.ticks[roll.n]) {
      let show; do show = ITEM_KEYS[(Math.random() * ITEM_KEYS.length) | 0]; while (show === roll.shown);
      roll.shown = show; hud.spin(show); SND.rollTick(roll.n); roll.n++;
    }
    if (roll.t >= roll.end) {
      const it = roll.it; roll = null; hud.rolling(false);
      if (player.item === it) { hud.item(it); hud.name(ITEMS[it].name); SND.itemGet(); buzz(12); }
    }
  }
  const HAT_Y = 0.63;   // where a party hat sits: on the driver's head
  const HAT_COLS = ["#ff8296", "#8fc6f0", "#ffd45e", "#8fd18a", "#c7a6f2"];
  const CONF_COLS = ["#ff8296", "#8fc6f0", "#ffd45e", "#8fd18a", "#c7a6f2", "#ffad5c"];
  const JELLY_CAP = 12, JELLY_POP = 0.35;
  // ---------- dropped treasures: a hit (or the rescue blimp) pops a few out of your kart ----------
  // They arc out ahead and to the sides, land on the road with a little bounce, and anyone can drive through them
  // for a few seconds (you too, once they've landed) before they blink and fade.
  const LOOSE_LIFE = 5.5;
  function dropTreasures(k) {
    const n = Math.min(K.drop, k.sweets); if (n <= 0) return;
    k.sweets -= n;
    if (!k.isPlayer) k.ai.sweetNext = Math.max(k.ai.sweetNext, raceT + k.ai.sweetEvery);
    for (let i = 0; i < n; i++) {
      const side = i === 0 ? -1 : i === 1 ? 1 : (Math.random() < 0.5 ? -1 : 1), far = i === 2 ? 0.2 + Math.random() * 0.25 : 0.38 + Math.random() * 0.45;
      loose.push({ loose: true, owner: k, d: k.d + 120, x: k.x, x0: k.x, x1: clamp(k.x + side * far, -1.05, 1.05), v: Math.max(0, k.speed) * 0.55 + 1400 + Math.random() * 1500,
        t: 0, fly: 0.62 + Math.random() * 0.18, h: 0, seed: Math.random() * 6 });
    }
    if (loose.length > 40) loose.splice(0, loose.length - 40);
    if (k.isPlayer) { SND.plink(n, TRZ.pitch); hud.sweets(k.sweets, true); api.stats.dropped = (api.stats.dropped || 0) + n; }
  }
  function updateLoose(dt) {
    for (let i = loose.length - 1; i >= 0; i--) {
      const o = loose[i]; o.t += dt;
      if (o.t >= LOOSE_LIFE) { loose.splice(i, 1); continue; }
      if (o.t < o.fly) { const q = o.t / o.fly; o.d += o.v * dt; o.x = lerp(o.x0, o.x1, 1 - (1 - q) * (1 - q)); o.h = Math.sin(q * Math.PI) * 650; continue; }
      const b = o.t - o.fly; o.h = b < 0.28 ? Math.sin(b / 0.28 * Math.PI) * 110 : 0; o.x = o.x1;
      for (const k of karts) {
        if ((k === o.owner && o.t < 1.1) || (k.isPlayer && blimp) || (J && J.h(k) > 120)) continue;
        if (Math.abs(lapGap(k.d, o.d)) < 200 && Math.abs(k.x - o.x) < 0.28) {
          if (k.sweets < K.sweetsMax) k.sweets++;
          if (k.isPlayer) { SND.sweet(TRZ.pitch); hud.sweets(k.sweets); }
          loose.splice(i, 1); break;
        }
      }
    }
  }
  // the little things in the world: they drift, rise or fall, and are gone in a moment
  function updateWfx(dt) {
    for (let i = wfx.length - 1; i >= 0; i--) {
      const o = wfx[i]; o.t += dt;
      if (o.t >= o.life) { wfx.splice(i, 1); continue; }
      o.d += (o.vd || 0) * dt; o.x += (o.vx || 0) * dt; o.h = Math.max(0, o.h + (o.vh || 0) * dt);
      if (o.wfx === "conf") { o.vh -= 1500 * dt; o.vx *= Math.exp(-dt * 2); if (o.h <= 0) { o.vh = 0; o.vd *= Math.exp(-dt * 6); } }
      o.rot += (o.vr || 0) * dt;
    }
    if (wfx.length > 260) wfx.splice(0, wfx.length - 260);
  }
  // a jelly sits still for good, so it's hit on any lap: the gap between two race distances, wrapped to one lap (-LEN/2..LEN/2)
  const lapGap = (a, b) => mod(a - b + T.LEN / 2, T.LEN) - T.LEN / 2;
  function updateShots(dt) {
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i]; s.t += dt;
      if (s.kind === "jelly") {
        if (s.pop != null) { s.pop -= dt; if (s.pop <= 0) shots.splice(i, 1); continue; }   // popping (the cap): no more hits
        for (const k of karts) {
          if (k.hit || (k === s.owner && s.t < 1.5) || (k.isPlayer && blimp) || (J && J.h(k) > 120) || safe(k)) continue;   // flying over it (or your grace)
          if (Math.abs(lapGap(k.d, s.d)) < 160 && Math.abs(k.x - s.x) < 0.27) { hitKart(k, "jelly", s.owner); shots.splice(i, 1); break; }
        }
        continue;
      }
      s.d += s.v * dt;
      if (s.target && s.kind !== "sleepy" && (s.target.d < s.d - 500)) s.target = null;
      if (!s.target && s.kind === "fizz") s.target = targetAhead({ d: s.d, x: s.x }, 6000);
      if (s.target) { const rate = s.kind === "pie" ? 2.4 : 3.2; s.x += clamp(s.target.x - s.x, -rate * dt, rate * dt); }
      if (s.kind === "sleepy") { s.h = 900 + Math.sin(s.t * 3) * 80; if (s.target) s.x += clamp(s.target.x - s.x, -2 * dt, 2 * dt); if (!s.target || s.target.finished) s.t = s.life + 1; }
      else if (s.kind === "pie") { s.h = Math.sin(Math.PI * Math.min(1, s.t / s.life)) * 900; }
      else s.h = 120 + Math.sin(s.t * 18) * 30;
      // a trail through the air: pie crumbs and cream flecks, fizzy bubbles, soft dream puffs behind the cloud
      s.trailT = (s.trailT || 0) - dt;
      if (s.trailT <= 0) { s.trailT = s.kind === "sleepy" ? 0.07 : 0.025;
        wfx.push({ wfx: s.kind, d: s.d - 60, x: s.x + (Math.random() - 0.5) * 0.06, h: s.h * (s.kind === "pie" ? 1 : 0.9) + (s.kind === "pie" ? 120 : 0), vh: s.kind === "fizz" ? 260 : s.kind === "pie" ? -300 : 40,
          vd: s.v * 0.85, vx: 0, t: 0, life: s.kind === "sleepy" ? 0.7 : 0.42, alt: Math.random() < 0.35, rot: Math.random() * 6, vr: 0, size: s.kind === "sleepy" ? 170 : s.kind === "fizz" ? 70 + Math.random() * 40 : 70 + Math.random() * 40 }); }
      let done = s.t > s.life;
      for (const k of karts) {
        if (k === s.owner || k.hit || (k.isPlayer && blimp) || (s.kind === "sleepy" ? k !== s.target : false) || safe(k)) continue;
        if (s.kind === "sleepy") { if (Math.abs(k.d - s.d) < 420) { doze(k); done = true; break; } continue; }
        if (Math.abs(k.d - s.d) < 340 && Math.abs(k.x - s.x) < 0.33 && (s.kind !== "pie" || s.t > s.life * 0.6)) { hitKart(k, s.kind, s.owner); done = true; break; }
      }
      if (done) shots.splice(i, 1);
    }
  }

  // ---------- pickups ----------
  const PARCEL_POP = 0.35, SWEET_POP = 0.4;   // SWEET_POP: the little sparkle when a treasure is taken   // how long a picked-up parcel's pop lasts (s)
  function pickups(k) {
    const cur = Math.floor(k.z / SEG);
    if (k.lastSeg < 0) { k.lastSeg = cur; return; }
    let i = k.lastSeg, n = 0;
    while (i !== cur && n++ < 8) {
      i = (i + 1) % T.N;
      const ps = segParcels.get(i);
      // driving through a parcel always pops it, even with an item already in hand: no second item, but a rival can't have it
      if (ps) for (const p of ps) if (p.gone <= 0 && Math.abs(k.x - p.x) < 0.3) {
        p.gone = 2.2; p.pop = PARCEL_POP;
        if (!k.item) { k.item = rollItem(k); k.itemT = 0; if (k.isPlayer) { SND.parcel(); rollStart(k.item); buzz(10); } }
        else if (k.isPlayer) SND.parcelTaken();
      }
      const pp = segPads.get(i);   // a boost pad: a burst of speed, a zip and twinkles
      if (pp) for (const p of pp) if (Math.abs(k.x - p.x) < 0.26 + KART_HALF * 0.6 && (k.padHit !== p || raceT - k.padT > 1.5)) {
        k.padHit = p; k.padT = raceT; k.padN = (k.padN || 0) + 1;
        k.boostM = k.boostT > 0 ? Math.max(k.boostM, K.pad.m) : K.pad.m; k.boostT = Math.max(k.boostT, K.pad.t);
        k.speed = Math.max(k.speed, K.max * k.top * 1.04);
        if (k.isPlayer) { SND.pad(); SND.whoosh(0.7); buzz(18); padBurst(); api.stats.pads = (api.stats.pads || 0) + 1; }
      }
      // the world's treasures: anyone who drives through one takes it (the friends really collect them too). Yours come back
      // as a fresh line every lap; one a friend took comes back after a little while, so the friends ahead can't eat the lot
      const ss = segSweets.get(i);
      if (ss && !(J && J.h(k) > 120)) for (const s of ss) if (!s.taken && Math.abs(k.x - s.x) < 0.26) {
        s.taken = true; s.popT = SWEET_POP; s.back = k.isPlayer ? 0 : raceT + 8;
        if (k.sweets < K.sweetsMax) k.sweets++;
        if (k.isPlayer) { hud.sweets(k.sweets); SND.sweet(TRZ.pitch); }
      }
      if (k.isPlayer && i === T.START) T.sweets.forEach((s) => { s.taken = false; s.back = 0; });   // a fresh line of sweets every lap
    }
    k.lastSeg = cur;
  }
  // Bumps: a friendly shove, the same rule for you and every friend (Jaime, 2026-12-26: a bump felt "like hitting a
  // wall"; the kart behind used to drop to the front kart's speed). Now a faster kart that runs into a slower one keeps
  // most of its speed and glances off to one side; the slower one gets a little push forward and a clear nudge the other
  // way. Side by side at about the same speed, both just ease apart. No spins, nothing dropped, a boost keeps going (a
  // touch shorter), and a shove never pushes anyone off the road. Each pair shoves once, then has a short breather
  // (K.shove.cool) in which they only ease apart, so karts slide past each other instead of sticking.
  const shoveAt = new Map();
  function bumps() {
    const S = K.shove;
    for (let a = 0; a < karts.length; a++) for (let b = a + 1; b < karts.length; b++) {
      const p = karts[a], q = karts[b], dd = q.d - p.d, dx = q.x - p.x;
      if (J && (p.air || q.air) && J.apart(p, q)) continue;   // one is flying over the other
      if (Math.abs(dd) >= 300 || Math.abs(dx) >= KART_HALF * 1.8) continue;
      const s = dx > 0 ? 1 : dx < 0 ? -1 : p.x >= 0 ? 1 : -1;   // p goes -s, q goes +s (dead level: p towards the middle)
      const back = dd > 0 ? p : q, front = dd > 0 ? q : p, key = a * 16 + b, last = shoveAt.get(key);
      if (last != null && raceT >= last && raceT - last < S.cool) { apart(p, -s, S.ease, q); apart(q, s, S.ease, p); continue; }
      shoveAt.set(key, raceT);
      const v0 = back.speed, dv = back.speed - front.speed;
      if (dv > S.same * K.max) {   // a shove from behind: the faster kart glances off, the slower one is pushed along
        back.speed -= S.lose * dv;
        front.speed += Math.min(S.give * dv, S.giveMax * K.max, back.speed - front.speed);
        if (back.boostT > 0) back.boostT = Math.max(0, back.boostT - S.boostCut);
        apart(back, back === p ? -s : s, S.glance, front); apart(front, front === p ? -s : s, S.side, back);
      } else {   // side by side: both ease apart, hardly slower
        p.speed *= S.rub; q.speed *= S.rub;
        apart(p, -s, S.side, q); apart(q, s, S.side, p);
      }
      bumpStat(back, v0, key);
      if ((p.isPlayer || q.isPlayer) && performance.now() - (bumps.last || 0) > 400) { bumps.last = performance.now(); SND.bump(); if (player.duck) { player.duck.sq = raceT; SND.squeak(); } }
    }
  }
  // a sideways nudge (bx, road half-widths a second, fading at 5/s so it carries about v/5): never off the road's edge
  // (or, if already off it, never into the hedge); what one kart can't take, the other takes instead
  const roomFor = (k, dir) => Math.max(0, (Math.abs(k.x) <= 1 ? 0.97 : (T.at(k.z).wall || K.wall) - 0.1) - dir * k.x) * 5;
  function apart(k, dir, v, other) {
    const got = Math.min(v, roomFor(k, dir));
    if (k.bx * dir < got) k.bx = dir * got;
    if (got < v && other) { const w = Math.min(2 * v - got, roomFor(other, -dir)); if (other.bx * -dir < w) other.bx = -dir * w; }
  }
  // test hooks: what bumps cost the kart behind (api.stats: bumpN contacts, bumpLoss their speed lost as a share of top speed)
  const bumpSeen = new Map();
  function bumpStat(k, v0, key) {
    const st = api.stats, lost = Math.max(0, v0 - k.speed) / K.max, gap = raceT - (bumpSeen.get(key) ?? -9), fresh = !(gap >= 0 && gap < 0.05);
    bumpSeen.set(key, raceT);
    if (fresh) st.bumpAllN = (st.bumpAllN || 0) + 1; st.bumpAllLoss = (st.bumpAllLoss || 0) + lost;
    if (k.isPlayer) { if (fresh) st.bumpN = (st.bumpN || 0) + 1; st.bumpLoss = (st.bumpLoss || 0) + lost; }
  }
  function rank(k) {
    const list = karts.slice().sort((a, b) => (b.finished - a.finished) || (a.finished && b.finished ? a.finishT - b.finishT : b.d - a.d));
    return list.indexOf(k);
  }

  // ---------- one step of the world (1/60 s) ----------
  const DT = 1 / 60;
  function step() {
    stateT += DT;
    if (state === "count") {
      if (stateT >= 3.6) { state = "race"; stateT = 0; SND.count(0); hud.count("Go!"); MUSIC.race(T.song); }   // music: the race tune starts on Go
      else { const n = 3 - Math.floor((stateT - 0.6)); if (stateT >= 0.6 && n !== step.lastN) { step.lastN = n; SND.count(n); hud.count(String(n)); } }
      if (opts.steer === "tilt") calibrate();   // straight is however you hold the phone during the countdown
      fxUpdate(DT);
      return;
    }
    if (state !== "race" && state !== "finish") return;
    raceT += DT;
    const steerIn = readSteer(DT);
    // rubber banding: friends ahead ease off a little, friends behind find a little extra
    for (const k of karts) if (!k.isPlayer) {
      const diff = k.d - player.d, span = unitLen() * 0.15;
      k.rubber = diff > 0 ? 1 - K.rubberAhead * clamp(diff / span, 0, 1) : 1 + K.rubberBehind * clamp(-diff / span, 0, 1);
      if (player.finished) k.rubber = 1;
    }
    for (const k of karts) {
      if (k.hit) { k.hit.t += DT; if (k.hit.t >= k.hit.dur) k.hit = null; }
      if (k.word) { k.word.t += DT; if (k.word.t > 1.4) k.word = null; }
      // the friends collect real treasures off the road now; one far behind you gets a gentle top-up now and then
      if (!k.isPlayer && raceT > k.ai.sweetNext) { k.ai.sweetNext = raceT + k.ai.sweetEvery; if (k.sweets < 5 && k.d < player.d - unitLen() * 0.2) k.sweets++; }
      if (k.whistleT > 0) k.whistleT -= DT;
      if (k.hat && k.d >= k.hat.until) k.hat = null;
      if (k.duck && (k.d >= k.duck.until || raceT >= k.duck.end)) { k.duck = null; k.duckOff = { t: 0, seed: 1, quiet: true }; }   // its time's up: it hops off
      if (k.duckOff) { k.duckOff.t += DT; if (k.duckOff.t > 0.8) k.duckOff = null; }
      if (k.burst) { k.burst.t += DT; if (k.burst.t > 0.6) k.burst = null; }
      if (k.blind) { k.blind.t += DT; if (k.blind.t >= k.blind.dur) k.blind = null; }
      if (k.isPlayer && k.duck && k.boostT > 0 && !k.duck.boosting) { k.duck.boosting = true; k.duck.sq = raceT; SND.squeak(); } else if (k.duck && k.boostT <= 0) k.duck.boosting = false;
      if (k.isPlayer && blimp) continue;
      if (k.isPlayer && !k.finished && !auto) {
        drive(k, steerIn, inp.kDrift || inp.bDrift || inp.zDrift != null, DT, false);
        if (inp.itemPress && !roll) useItem(k);   // your roulette has to land first
      } else {
        const c = aiInput(k, DT); drive(k, c.steer, c.drift, DT, true);
        if (!k.isPlayer || auto) aiItems(k, DT);
      }
      pickups(k);
      if (!k.finished && k.d >= raceLen()) {
        k.finished = true; k.finishT = raceT; finishOrder.push(k);
        if (k.isPlayer) finishRace();
      }
    }
    inp.itemPress = false;
    camX += (player.x * K.roadW - camX) * Math.min(1, DT * 6);   // the camera follows you sideways, a little behind
    bumps(); updateShots(DT); updateLoose(DT); updateWfx(DT); rollStep(DT);
    if (T.obstacles) { T.obstacles.step(DT, OBST); verge(T.obstacles.list); }   // the course's own obstacles (js/track-*.js), then the verge rule
    T.parcels.forEach((p) => { if (p.gone > 0) p.gone -= DT; if (p.pop > 0) p.pop -= DT; });
    for (const w of T.sweets) { if (w.popT > 0) w.popT -= DT; if (w.taken && w.back && raceT > w.back) { w.taken = false; w.back = 0; } }
    rescueCheck(DT);
    // lap chime
    const lap = stageOf(player.d), laps = lapsOf();
    if (lap !== step.lap && step.lap != null && lap === laps - 1) MUSIC.finalLap();   // music: the final-lap (final-leg) lift
    if (lap !== step.lap) {
      if (step.lap != null && lap > 0 && lap < laps) { SND.lap(); banner(T.legs ? `${lap === laps - 1 ? "Last leg" : "Leg " + (lap + 1)}: ${T.legs[lap].name}` : lap === laps - 1 ? "Last lap!" : `Lap ${lap + 1}`, T.legs ? 2 : 1.4); }
      step.lap = lap;
    }
    if (state === "finish" && stateT > 5) showResults();
    fxUpdate(DT);
    if (api.probe) api.probe();   // test hook: the robot's per-step measurements
  }

  // ---------- the rescue blimp and the wrong-way sign ----------
  function rescueCheck(dt) {
    if (state !== "race" || player.finished) return;
    if (blimp) {
      blimp.t += dt;
      const p = blimp.t;
      if (p > 0.8 && p < 1.7) { player.x = lerp(blimp.x0, 0, (p - 0.8) / 0.9); }
      if (p >= 2.1 && !blimp.dropped) { blimp.dropped = true; player.speed = 0; player.bx = 0; }
      if (p >= 2.6) blimp = null;
      return;
    }
    if (player.speed < 0.12 * K.max && !player.hit) stuckT += dt; else stuckT = 0;
    if (player.speed < -0.02 * K.max) { revT += dt; wrongT += dt; } else { revT = 0; wrongT = Math.max(0, wrongT - dt * 3); }
    if (player.speed < 0 && Math.floor(raceT * 2.5) !== rescueCheck.b) { rescueCheck.b = Math.floor(raceT * 2.5); SND.beep(); }
    hud.wrong(wrongT > 0.4);
    if (stuckT > 2.2 || revT > 3) {   // Pepper's blimp floats down and pops you back on the road
      blimp = { t: 0, x0: player.x, dropped: false }; stuckT = revT = wrongT = 0; hud.wrong(false);
      dropTreasures(player);   // a wipe-out: a few treasures tumble out
      if (player.drift.on) endDrift(player, false);
      SND.horn(); banner("Pepper's blimp to the rescue!", 2);
    }
  }

  // ---------- particles and little effects ----------
  function puffAt() {
    const w = K.kartW / K.camH * W / 2;
    for (const s of [-1, 1]) parts.push({ img: SP.puff, x: W / 2 + playerScreenDX() + s * w * 0.22, y: H - w * 0.1, vx: s * (40 + Math.random() * 60), vy: 40 + Math.random() * 50, t: 0, life: 0.5 + Math.random() * 0.3, size: w * (0.18 + Math.random() * 0.12), rot: 0, vr: 0 });
  }
  if (J) J.step.onLand = (k, hard) => {   // a happy landing: a dust puff out both sides of the kart
    const d = api.drawn; if (!d) return;
    for (let i = 0; i < 6 + Math.round(hard * 10); i++) { const s = i % 2 ? 1 : -1;
      parts.push({ img: SP.puff, x: d.sx + s * d.w * (0.2 + Math.random() * 0.25), y: d.y - d.w * 0.06, vx: s * (60 + Math.random() * 140) * (0.6 + hard), vy: -(20 + Math.random() * 60), t: 0, life: 0.5 + Math.random() * 0.35, size: d.w * (0.2 + Math.random() * 0.16), rot: 0, vr: 0 }); }
    shake = Math.max(shake, 0.1 + hard * 0.18); buzz(Math.round(15 + hard * 30));
  };
  function steamBurst() {   // the whistle: a big round puff of steam out of the top of your kart, and a ring of puffs out the back
    const w = K.kartW / K.camH * W / 2, h = w * A.KH / A.KW;
    for (let i = 0; i < 9; i++) parts.push({ img: SP.puff, x: W / 2 + playerScreenDX() + (Math.random() - 0.5) * w * 0.4, y: H - h * 0.8, vx: (Math.random() - 0.5) * 220, vy: -(120 + Math.random() * 160), g: 40,
      t: 0, life: 0.5 + Math.random() * 0.3, size: w * (0.13 + Math.random() * 0.09), rot: 0, vr: 0 });
    for (let i = 0; i < 10; i++) puffAt();
  }
  function jellyToss() {   // your jelly: a wobbly pink blob tossed out the back, and a little puff where it plops down
    const w = K.kartW / K.camH * W / 2, h = w * A.KH / A.KW;
    parts.push({ img: SP.jelly[2] || SP.jelly[0], x: W / 2 + playerScreenDX(), y: H - h * 0.5, vx: (Math.random() - 0.5) * 60, vy: 140, g: 500, t: 0, life: 0.38, size: w * 0.34, rot: 0, vr: 0, keep: true });
    for (let i = 0; i < 4; i++) puffAt();
  }
  // the Party Popper's confetti over your screen: big flat pieces and curly streamers fluttering down, thick round the
  // edges and the sky, thin over the road just in front of you, so the view is partly covered, never all of it
  function makeCover() { cover = { t: 0, list: coverList() }; }
  // [hamster] the layout on its own, so a world can lay its own cover the same way (Hamster Hideaway's seed splash)
  function coverList() {
    const n = 80, list = [];
    for (let i = 0; i < n; i++) {
      let x, y, tries = 0;
      do { x = Math.random(); y = Math.random() * 0.95; tries++; }
      while (tries < 8 && x > 0.28 && x < 0.72 && y > 0.22 && Math.random() < 0.88);   // keep the road ahead, up to the horizon, mostly clear
      const mid = x > 0.3 && x < 0.7;
      list.push({ x, y, s: (0.035 + Math.random() * 0.045) * (mid ? 0.6 : 1), col: CONF_COLS[i % CONF_COLS.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 7, vy: 0.05 + Math.random() * 0.12, vx: (Math.random() - 0.5) * 0.08,
        kind: i % 7 === 0 ? "curl" : i % 3 === 0 ? "dot" : "slip", ph: Math.random() * 6 });
    }
    for (let i = 0; i < 4; i++) {   // a few huge near pieces sweeping across the top, like the hen house's near chicks
      const sd = i % 2 ? 1 : -1;
      list.push({ x: sd < 0 ? -0.1 : 1.1, y: 0.05 + Math.random() * 0.3, s: 0.09 + Math.random() * 0.05, col: CONF_COLS[(i * 2) % CONF_COLS.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 5,
        vy: 0.1, vx: -sd * (0.5 + Math.random() * 0.3), kind: "slip", ph: Math.random() * 6 });
    }
    return list;
  }
  function leafAt() {   // the Tailwind: autumn leaves swirl past your kart
    const w = K.kartW / K.camH * W / 2, sd = Math.random() < 0.5 ? -1 : 1;
    parts.push({ img: SP.leafBit, x: W / 2 + playerScreenDX() + sd * w * (0.3 + Math.random() * 0.4), y: H - w * (0.2 + Math.random() * 0.5), vx: sd * (60 + Math.random() * 120), vy: -(140 + Math.random() * 200), g: 120,
      t: 0, life: 0.8 + Math.random() * 0.5, size: w * (0.1 + Math.random() * 0.06), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 8 });
  }
  function confettiAt() {   // the Party Popper: a bang of paper confetti over your kart
    const w = K.kartW / K.camH * W / 2, a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 220 + Math.random() * 320;
    parts.push({ img: SP.conf[(Math.random() * SP.conf.length) | 0], x: W / 2 + playerScreenDX(), y: H - w * 0.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 380,
      t: 0, life: 1.1 + Math.random() * 0.6, size: w * (0.05 + Math.random() * 0.03), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12 });
  }
  function padBurst() {   // twinkly stars fly up off the pad round your kart
    const w = K.kartW / K.camH * W / 2, imgs = [SP.star, SP.star2, SP.star3];
    for (let i = 0; i < 14; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 160 + Math.random() * 220;
      parts.push({ img: imgs[i % 3], x: W / 2 + playerScreenDX() + (Math.random() - 0.5) * w * 0.6, y: H - w * 0.2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 420,
        t: 0, life: 0.55 + Math.random() * 0.35, size: w * (0.08 + Math.random() * 0.06), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10 });
    }
    for (let i = 0; i < 6; i++) puffAt();
  }
  function fxUpdate(dt) {
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t >= p.life) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; p.rot += p.vr * dt; }
    if (parts.length > 220) parts.splice(0, parts.length - 220);
    // drift stars fizz off the back wheels
    const dr = player && player.drift;
    if (dr && dr.on && !blimp) {
      const rate = 10 + dr.stars * 16, w = K.kartW / K.camH * W / 2;
      if (Math.random() < rate * dt * 2) for (const s of [-1, 1]) if (Math.random() < 0.5) {
        const img = dr.stars >= 3 ? SP.star3 : dr.stars === 2 ? SP.star2 : SP.star;
        parts.push({ img, x: W / 2 + playerScreenDX() + s * w * 0.4 - dr.dir * w * 0.05, y: H - w * 0.12, vx: s * (30 + Math.random() * 90) - dr.dir * 60, vy: -(60 + Math.random() * 110), g: 320,
          t: 0, life: 0.45 + Math.random() * 0.3, size: w * (0.07 + dr.stars * 0.025 + Math.random() * 0.04), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10 });
      }
      if (dr.stars >= 3 && Math.random() < dt * 22) {   // at MAX the whole kart sparkles, so you know you can let go
        const h = w * A.KH / A.KW, a = Math.random() * Math.PI * 2;
        parts.push({ img: SP.star3, x: W / 2 + playerScreenDX() + Math.cos(a) * w * 0.48, y: H - h * 0.5 + Math.sin(a) * h * 0.45, vx: Math.cos(a) * 30, vy: -40 - Math.random() * 50, g: 0,
          t: 0, life: 0.4 + Math.random() * 0.25, size: w * (0.09 + Math.random() * 0.05), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 8 });
      }
      SND.driftOn(dr.stars);
    } else SND.driftOff();
    if (player && player.boostT > 0 && Math.random() < dt * 30) puffAt();
    if (player && player.windT > 0 && Math.random() < dt * 16) leafAt();
    // the view widens a little while you boost (a touch more for the first moment of a whistle), easing in and out
    if (player) {
      const bs = player.boostT > 0 && !blimp ? clamp((player.boostM - 1) / 0.36, 0.45, 1) + (player.whistleT > K.whistle.t - 0.3 ? 0.35 : 0) : 0;
      const want = K.fov + FOV_BOOST * Math.min(1.3, bs), nf = fovNow + (want - fovNow) * (1 - Math.exp(-dt / (want > fovNow ? 0.16 : 0.5)));
      if (Math.abs(nf - fovNow) > 0.005) setFov(nf); else if (fovNow !== want && Math.abs(want - fovNow) < 0.005) setFov(want);
    }
    if (cover) {   // the popper's confetti: falls, flutters and clears
      cover.t += dt;
      for (const c of cover.list) { c.y += c.vy * dt; c.x += c.vx * dt; c.rot += c.vr * dt; }
      if (!player || !player.blind) cover = null;
    }
    if (player && player.whistleT > 0 && Math.random() < dt * 16) {   // little steam puffs while the whistle boost lasts
      const w = K.kartW / K.camH * W / 2, h = w * A.KH / A.KW;
      parts.push({ img: SP.puff, x: W / 2 + playerScreenDX() + (Math.random() - 0.5) * w * 0.3, y: H - h * 0.8, vx: (Math.random() - 0.5) * 50, vy: -(80 + Math.random() * 50), g: 0, t: 0, life: 0.4, size: w * (0.07 + Math.random() * 0.05), rot: 0, vr: 0 });
    }
    if (shake > 0) shake -= dt;
    if (creamT > 0) creamT -= dt;
    if (nameT > 0) { nameT -= dt; if (nameT <= 0) hud.name(null); }
    if (state === "finish" && stateT < 3 && Math.random() < dt * 40) confetti();
  }
  function confetti() {
    const cols = ["#ff9fb2", "#ffd45e", "#8fc6f0", "#8fdc9a", "#c7a6f0", "#fffaf3"];
    parts.push({ conf: cols[Math.floor(Math.random() * cols.length)], x: Math.random() < 0.5 ? -10 : W + 10, y: H * (0.2 + Math.random() * 0.4),
      vx: 0, vy: -(100 + Math.random() * 200), g: 260, t: 0, life: 2.4, size: 6 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12, sx: true });
    const p = parts[parts.length - 1]; p.vx = (p.x < 0 ? 1 : -1) * (120 + Math.random() * 260);
  }
  function buzz(ms) { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ms); } catch (e) { /* ignore */ } }

  // ---------- drawing ----------
  function project(p, cx, cy, cz) {
    const c = p.camera;
    c.x = -cx; c.y = p.world.y - cy; c.z = p.world.z - cz;
    toScreen(p);
  }
  function toScreen(p) {
    const c = p.camera, s = p.screen;
    s.scale = camDepth / c.z;
    s.x = W / 2 + s.scale * c.x * W / 2; s.y = horizon - pitch - s.scale * c.y * (H - horizon); s.w = s.scale * K.roadW * W / 2;
  }
  // The near plane. A road piece whose near end is almost on the camera projects to points hundreds of thousands of
  // pixels away, and phones (and Chrome) draw shapes and thick lines that far out wrongly: a giant brown slab flashing
  // for a frame (Jaime's bridge flicker). Nothing this close is on screen anyway (the road under the bottom edge is
  // over twice as far), so a near piece is cut off at NEAR, and the things on it (and karts this close) are not drawn.
  // Karts are drawn from their own exact spot (plain pictures, no long shapes), so they may come closer: a friend
  // catching up from behind slides up from the bottom edge, and only goes once it's wholly under the screen.
  const NEAR = 200, KART_NEAR = 60;
  function nearClip(a, b) {
    const c = a.camera, d = b.camera, f = (NEAR - c.z) / (d.z - c.z);
    c.x += (d.x - c.x) * f; c.y += (d.y - c.y) * f; c.z = NEAR;
    toScreen(a);
  }
  function poly(x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function drawSegment(s, p1, p2) { TH().segment(g, s, p1, p2, W, T.START); }   // grass, kerbs and road paint (js/scenery.js, the track's theme)
  function sprite(m, sx, sy, worldW, clipY, anchor) {
    const w = worldW, h = w * m[0].height / m[0].width;
    let dx = sx - w / 2, dy = sy - h * (anchor == null ? 1 : anchor);
    if (dx > W || dx + w < 0 || w < 1.5) return;
    const img = A.pick(m, w * DPR);
    if (clipY != null && dy + h > clipY) {
      const vis = clipY - dy; if (vis <= 0) return;
      g.drawImage(img, 0, 0, img.width, img.height * vis / h, dx, dy, w, vis);
    } else g.drawImage(img, dx, dy, w, h);
  }
  // ---------- the verge rule (Jaime 2026-12-27: "as soon as you see it, it's already hit you") ----------
  // Things that roll, fall or cross onto the road (tumbleweeds, pumpkins, snowballs, meatballs, barrels, water balls,
  // gumballs, temari, coconuts, pencils, the mine's crossing carts and falling crystals) were timed to reach the road
  // just as YOU got there, often aimed at your line, and the friends steered round them knowing their paths. Now none
  // of them ever comes onto the road: whatever rolls in from the side bumps the verge and rolls back out; whatever
  // falls lands on the verge and rolls away from the road. They're harmless scenery for everyone, you and the friends
  // alike, and the friends no longer look at them. What stays on the road is what you can see well ahead and is the
  // same for everyone: hay bales, puddles and petal drifts, the dominoes, the eraser, the swinging baskets, the
  // drifting moon rocks, the beetles, the bubble vents and lava mounds, the level crossing (two seconds of lights).
  const MOVERS = new Set(["temari", "gumball", "pumpkin", "snowball", "meatball", "barrel", "wball", "pencil", "coconut", "weed", "xcart", "drop"]);
  const FALLERS = new Set(["meatball", "wball", "drop"]);
  const VERGE = 1.45;   // road half-widths from the middle: the road is 1, a kart sits about 0.15 either side of its x
  const NOHIT = { has: () => true, add() { return this; }, delete() { return false; }, clear() {}, get() { return 0; }, set() { return this; } };
  const velSign = (o) => (o.dir != null ? Math.sign(o.dir) : Math.sign(o.v || 0));
  const goOut = (o, side) => { if (o.dir != null) o.dir = side * Math.abs(o.dir || 1); else if (o.v != null) o.v = side * Math.abs(o.v); };
  function verge(list) {
    for (const o of list) {
      if (!MOVERS.has(o.kind)) continue;
      if (!o.vg) {   // first sight: pick its side of the road
        o.hits = NOHIT; o.dodge = new Map();
        if (FALLERS.has(o.kind)) {
          o.vg = Math.sign(o.x) || (Math.random() < 0.5 ? -1 : 1);
          if (Math.abs(o.x) < VERGE + 0.1) o.x = o.vg * (VERGE + 0.1 + Math.random() * 0.35);
        } else {
          o.vg = -velSign(o) || Math.sign(o.x) || 1;   // the side it rolls in from
          if (o.vg * o.x < VERGE + 0.3) o.x = o.vg * (VERGE + 0.5);
        }
        if (FALLERS.has(o.kind)) goOut(o, o.vg);
      }
      if (o.vg * o.x < VERGE) {   // at the verge: a little bump, and back the way it came
        o.x = o.vg * VERGE; goOut(o, o.vg);
        if (o.squash != null) o.squash = 1;
      }
    }
  }
  // the friends steer round the obstacles that stay on the road, by the same rules as you see them (movers are scenery)
  function dodgeFair(k, target) {
    const L = T.obstacles.list;
    if (!L.some((o) => o.vg)) return T.obstacles.dodge(k, target);
    const all = L.slice(); L.length = 0; for (const o of all) if (!o.vg) L.push(o);
    try { return T.obstacles.dodge(k, target); } finally { L.length = 0; for (const o of all) L.push(o); }
  }
  // what the obstacles may do to a kart: a goofy tumbleweed spin, or a soft bounce off a hay bale
  const OBST = {
    get karts() { return karts; }, get player() { return player; }, rescued: () => !!blimp,
    hit: (k, kind) => hitKart(k, kind, null),
    bump: (k) => { if (k.drift.on) { endDrift(k, false); if (k.held) k.latch = true; } if (k.isPlayer) { SND.bump(); shake = 0.25; buzz(20); } },
  };
  function hitPose(k, h) {   // lift, roll and squash for a friend who just got a pie, a fizz or a jelly
    let lift = 0, rot = 0, sx = 1, sy = 1;
    const hit = k.hit;
    if (hit) {
      const t = hit.t, p = t / hit.dur;
      if (hit.kind === "weed") {   // a tumbleweed: one quick goofy spin round and a little hop, then a wobble
        const sp = k.isPlayer ? 0.55 : 0.8, dir = hit.seed > 3 ? 1 : -1;
        if (t < sp) { const q = t / sp; rot = (1 - Math.pow(1 - q, 2)) * Math.PI * 2 * dir; lift = Math.sin(q * Math.PI) * (k.isPlayer ? 0.05 : 0.3); }
        else { const q = (t - sp) / Math.max(0.01, hit.dur - sp); rot = Math.sin(q * 16) * 0.12 * (1 - q); }
      } else if (hit.kind === "pie") { rot = Math.sin(t * 13) * 0.32 * (1 - p); lift = Math.abs(Math.sin(t * 6.5)) * 0.08 * (1 - p); }
      else if (hit.kind === "fizz") {
        const fl = k.isPlayer ? 0.7 : 1.05;   // your own pop is a short, low hop so it never blocks the road
        if (t < fl) { const q = t / fl; lift = Math.sin(q * Math.PI) * (k.isPlayer ? 0.45 : 1.15); rot = q * Math.PI * 2 * (hit.seed > 3 ? 1 : -1); }
        else { const q = (t - fl) / (hit.dur - fl); lift = Math.abs(Math.sin(q * Math.PI * 2)) * 0.22 * (1 - q); rot = Math.sin(q * 20) * 0.1 * (1 - q); }
      } else {
        const q = p * 3, b = Math.floor(q), f = q - b, amp = [0.75, 0.42, 0.18][Math.min(2, b)];
        lift = Math.sin(f * Math.PI) * amp; const land = f < 0.15 || f > 0.85;
        if (land) { sx = 1.22; sy = 0.78; } else { sx = 0.92; sy = 1.1; }
        rot = Math.sin(t * 9) * 0.12;
      }
    }
    if (k.drift.hop > 0) lift += Math.sin((K.hop - k.drift.hop) / K.hop * Math.PI) * 0.11;
    if (k.bumpT > 0) rot += Math.sin(k.bumpT * 40) * 0.06;
    const jp = J && (k.air || k.landT != null) ? J.pose(k) : null;   // a stretch in the air, a squash and bounce on landing
    if (jp) { sx *= jp[0]; sy *= jp[1]; lift += jp[2]; }
    return { lift: lift * h, rot, sx, sy };
  }
  function drawKart(k, sx, sy, w, clipY, air) {   // air: how high it's flying (pixels); sy stays on the road, for the shadow
    // which view: a kart off to one side shows its inner side; steering or drifting turns the nose
    const side = (W / 2 - sx) / (W * 0.22) - k.lean * 0.9 - (k.drift.on ? k.drift.dir * 0.8 : 0);
    const h = w * A.KH / A.KW, img = A.pick(k.views[side > 0.7 ? 2 : side < -0.7 ? 0 : 1], w * DPR), pose = hitPose(k, h);
    air = air || 0; pose.lift += air;
    let rot = pose.rot + k.lean * 0.05 + (k.drift.on ? k.drift.dir * 0.13 : 0);
    const slide = k.drift.on ? -k.drift.dir * w * 0.05 : 0;
    if (pose.lift > 2 && (clipY == null || sy <= clipY + 2) && sy < H + h) { g.fillStyle = air > 2 ? "rgba(60,40,30,.3)" : "rgba(60,40,30,.16)"; g.beginPath(); g.ellipse(sx, sy - h * 0.03, w * 0.42 * Math.max(0.4, 1 - pose.lift / h * 0.5), h * 0.035, 0, 0, Math.PI * 2); g.fill(); }
    // below the clip line (behind a crest, or a friend catching up from behind you with its wheels still under the
    // screen's bottom edge): show the part above the line, so it slides into view instead of popping in when level
    const cut = clipY != null && !k.isPlayer && sy - air > clipY + 2;
    if (cut) {
      if (sy - pose.lift - h * 1.2 >= clipY) return;
      g.save(); g.beginPath(); g.rect(-W, -H, W * 3, clipY + H); g.clip();
    }
    if (k.hat && raceT - k.hat.at < 0.5) pose.lift += Math.sin((raceT - k.hat.at) / 0.5 * Math.PI) * h * 0.18;   // a happy little hop
    const dzf = dozeF(k);
    if (k.doze) { rot += Math.sin(k.doze.t * 3) * 0.06 * dzf; pose.lift -= h * 0.03 * dzf; }   // a sleepy sway, and a slump
    if (k.windT > 0 && w > 8) windRing(k, sx, sy - pose.lift - h * 0.45, w, h, false);   // the Tailwind's leaves, behind the kart
    g.save(); g.translate(sx + slide, sy - pose.lift - h * 0.45); g.rotate(rot); g.scale(pose.sx, pose.sy); g.translate(0, h * 0.45);
    g.drawImage(img, -w / 2, -h, w, h);
    if (k.boostT > 0 && !k.hit && w > 8) flames(k, w, h);   // a boost: flames out of the back
    if (k.hat && w > 10) { const hw = w * 0.2, m = SP.hats[HAT_COLS.indexOf(k.hat.col)] || SP.hats[0], hh = hw * m[0].height / m[0].width;
      g.save(); g.translate(w * 0.03, -h * HAT_Y); g.rotate(-0.18); g.drawImage(A.pick(m, hw * DPR), -hw / 2, -hh, hw, hh); g.restore(); }
    if (k.duck && w > 10 && !(((k.duck.end - raceT < 2.5) || (k.duck.until - k.d < 0.08 * unitLen())) && Math.sin(raceT * 22) < -0.3)) { const dw = w * 0.24, m = SP.duck, dh = dw * m[0].height / m[0].width, sq = k.duck.sq && raceT - k.duck.sq < 0.3 ? 1 + Math.sin((raceT - k.duck.sq) / 0.3 * Math.PI) * 0.18 : 1;
      g.save(); g.translate(-w * 0.27, -h * 0.4); g.rotate(Math.sin(raceT * 7) * 0.08); g.scale(2 - sq, sq); g.drawImage(A.pick(m, dw * DPR), -dw / 2, -dh, dw, dh); g.restore(); }
    const hit = k.hit;
    if (hit && hit.kind === "pie") {   // cream on top, and little stars going round
      const a = Math.min(1, (hit.dur - hit.t) / 0.4);
      g.globalAlpha = a; const sw = w * 0.62; g.drawImage(A.pick(SP.splat, sw * DPR), -sw / 2, -h * 0.98, sw, sw * 0.65); g.globalAlpha = 1;
    }
    if (hit && (hit.kind === "pie" || hit.kind === "jelly")) {
      for (let i = 0; i < 3; i++) { const a = hit.t * 5 + i * 2.1, r = w * 0.36; const ss = w * 0.12;
        g.drawImage(SP.star, Math.cos(a) * r - ss / 2, -h * 0.92 + Math.sin(a) * r * 0.25 - ss / 2, ss, ss); }
    }
    if (hit && hit.kind === "fizz" && hit.t < 0.5) {   // a burst of fizz bubbles
      const q = hit.t / 0.5; g.strokeStyle = A.O; g.lineWidth = Math.max(1, w * 0.012); g.fillStyle = "rgba(255,255,255,.85)";
      for (let i = 0; i < 9; i++) { const a = i * 0.7 + hit.seed, r = w * (0.2 + q * 0.6); g.globalAlpha = 1 - q; g.beginPath(); g.arc(Math.cos(a) * r, -h * 0.5 + Math.sin(a) * r * 0.7, w * 0.05 * (1 - q * 0.5), 0, Math.PI * 2); g.fill(); g.stroke(); }
      g.globalAlpha = 1;
    }
    g.restore();
    if (k.whistleT > 0 && !k.isPlayer && w > 8) {   // a friend's whistle: little steam puffs rising off the kart
      for (let i = 0; i < 3; i++) { const q = ((k.whistleT * 2.2 + i / 3) % 1), pw = w * (0.16 + q * 0.18);
        g.globalAlpha = 1 - q; g.drawImage(SP.puff, sx - pw / 2 + Math.sin(i * 2.4 + q * 3) * w * 0.12, sy - pose.lift - h * (0.95 + q * 0.7) - pw / 2, pw, pw * SP.puff.height / SP.puff.width); }
      g.globalAlpha = 1;
    }
    if (k.doze && w > 8) drawDoze(k, sx, sy - pose.lift, w, h, dzf);
    if (k.windT > 0 && w > 8) windRing(k, sx, sy - pose.lift - h * 0.45, w, h, true);
    if (k.duckOff && w > 8) drawDuckOff(k, sx, sy - pose.lift, w, h);
    if (k.blind && !k.isPlayer && w > 8) drawDazed(k, sx, sy - pose.lift, w, h);
    if (k.burst) drawBurst(k, k.burst.kind === "duck" ? sx - w * 0.27 : sx, sy - pose.lift - h * (k.burst.kind === "duck" ? 0.5 : 0.55), w);
    if (k.word) {   // "Splat!" over their head
      const t = k.word.t, sc = t < 0.15 ? t / 0.15 * 1.2 : t < 0.25 ? 1.2 - (t - 0.15) * 2 : 1, a = t > 1.1 ? 1 - (t - 1.1) / 0.3 : 1;
      const fz = Math.max(17, w * 0.2) * sc;   // a floor, so a friend's "Boing!" reads even far down the road
      g.globalAlpha = clamp(a, 0, 1); g.font = `600 ${fz}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
      g.lineWidth = fz * 0.22; g.strokeStyle = A.O; g.fillStyle = WORD_COL[hit ? hit.kind : k.word.kind || ""] || "#fffaf3"; const y = sy - pose.lift - h * 1.08 - fz * 0.35 - t * Math.max(w, 60) * 0.2;
      g.strokeText(k.word.text, sx, y); g.fillText(k.word.text, sx, y); g.globalAlpha = 1;
    }
    if (cut) g.restore();
  }
  const WORD_COL = { jelly: "#ffc2d1", pie: "#fffaf3", fizz: "#d9f1ff", whistle: "#ffe08a", tailwind: "#ffd2a6", sleepy: "#dfe6fb", wake: "#ffe08a", popper: "#ffe08a", duck: "#fff2b8" };
  // a doze, on anyone (you or a friend, so a cloud thrown at the leader is plain to see): the Sleepy Cloud settles low
  // over the driver's head, and Z's drift up off it, small to big, fading as they go
  function drawDoze(k, sx, top, w, h, f) {
    const t = k.doze.t, a = clamp(f * 1.4, 0, 1), cw = w * 0.8, m = SP.sleepy, ch = cw * m[0].height / m[0].width;
    const settle = (1 - clamp(t / K.sleepy.ease, 0, 1)) * h * 0.5, bob = Math.sin(t * 2.6) * h * 0.025;
    const cy = top - h * (HAT_Y - 0.02) - settle + bob;   // its base just on the driver's head
    g.globalAlpha = a; g.drawImage(A.pick(m, cw * DPR), sx - cw / 2, cy - ch, cw, ch);
    const fz0 = Math.max(11, w * 0.15);
    g.font = `600 ${fz0}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.strokeStyle = A.O; g.fillStyle = "#dfe6fb";
    for (let i = 0; i < 3; i++) {
      const q = (t * 0.7 + i / 3) % 1, fz = fz0 * (0.8 + q * 0.9), zx = sx + cw * 0.32 + q * w * 0.22 + Math.sin(q * 6 + i) * w * 0.03, zy = cy - ch * 0.75 - q * h * 0.55;
      g.globalAlpha = a * (q < 0.15 ? q / 0.15 : 1 - (q - 0.15) / 0.85);
      g.font = `600 ${fz}px Fredoka, Nunito, system-ui, sans-serif`; g.lineWidth = fz * 0.24;
      g.strokeText("z", zx, zy); g.fillText("z", zx, zy);
    }
    g.globalAlpha = 1;
  }
  function drawLoose(o, sx, sy, sc, clip, t) {   // a dropped treasure: the world's own sprite, arcing out, then bobbing and blinking away
    const ww = 200 * sc, lift = o.h * sc * (H - horizon) / (W / 2), left = LOOSE_LIFE - o.t;
    let a = left < 1.2 ? (Math.sin(o.t * 22) > -0.2 ? 1 : 0.35) * Math.min(1, left / 0.4) : 1;
    if (a <= 0) return;
    const bob = o.t > o.fly + 0.3 ? Math.sin(t * 4 + o.seed) * 0.05 : 0, y = sy - lift - ww * (0.3 + bob);
    g.globalAlpha = a;
    sprite(TREASURES.shadow(), sx, sy, ww * Math.max(0.25, 0.6 - lift / Math.max(1, ww) * 0.3), clip, 0.5);
    sprite(TREASURES.road(TRZ.id), sx, y, ww, clip);
    if (o.t > o.fly && y < clip) SCENE.glint(g, sx, y - ww * 0.3, ww, t + o.seed);
    g.globalAlpha = 1;
  }
  function drawShot(s, sx, sy, scale) {
    const m = SP[s.kind], ww = (s.kind === "jelly" ? 330 : s.kind === "pie" ? 300 : s.kind === "sleepy" ? 380 : 230) * scale * W / 2;
    const lift = s.h * scale * (H - horizon);
    if (s.kind !== "jelly") { g.fillStyle = "rgba(60,40,30,.15)"; g.beginPath(); g.ellipse(sx, sy, ww * 0.4, ww * 0.08, 0, 0, Math.PI * 2); g.fill(); }
    if (s.kind === "jelly" && s.pop != null) {   // the oldest jelly past the cap: it swells, fades and a puff bursts out
      const f = 1 - s.pop / JELLY_POP, m0 = SP.jelly, pw = ww * (1.2 + f * 1.2), im = A.pick(m0, ww * (1 + f * 0.6) * DPR), hh0 = ww * m0[0].height / m0[0].width;
      g.save(); g.globalAlpha = 1 - f; g.translate(sx, sy); g.scale(1 + f * 0.6, 1 + f * 0.3); g.drawImage(im, -ww / 2, -hh0, ww, hh0); g.restore();
      g.save(); g.globalAlpha = (1 - f) * 0.9; g.drawImage(SP.puff, sx - pw / 2, sy - ww * 0.45 - pw / 2, pw, pw * SP.puff.height / SP.puff.width); g.restore();
      return;
    }
    let sq = 1; if (s.kind === "jelly") {
      sq = 1 + Math.sin(s.t * 9) * 0.09;
      // a soft pulsing warning ring on the road and a little "!" bubble, so it reads as "go round me"
      const pu = 0.5 + 0.5 * Math.sin(s.t * 6), lw = Math.max(1.5, ww * 0.03);
      g.lineWidth = lw; g.strokeStyle = `rgba(255,90,110,${0.35 + 0.35 * pu})`; g.beginPath(); g.ellipse(sx, sy - ww * 0.02, ww * (0.55 + 0.06 * pu), ww * (0.11 + 0.012 * pu), 0, 0, Math.PI * 2); g.stroke();
      if (ww > 18) {
        const by = sy - ww * 0.95 - Math.abs(Math.sin(s.t * 4)) * ww * 0.06, br = ww * 0.13;
        g.fillStyle = "#fffaf3"; g.strokeStyle = A.O; g.lineWidth = Math.max(1, br * 0.22); g.beginPath(); g.arc(sx, by, br, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = "#e9556b"; g.beginPath(); g.roundRect ? g.roundRect(sx - br * 0.16, by - br * 0.62, br * 0.32, br * 0.78, br * 0.16) : g.rect(sx - br * 0.16, by - br * 0.62, br * 0.32, br * 0.78); g.fill();
        g.beginPath(); g.arc(sx, by + br * 0.45, br * 0.17, 0, Math.PI * 2); g.fill();
      }
    }
    const img = A.pick(m, ww * DPR), hh = ww * m[0].height / m[0].width;
    g.save(); g.translate(sx, sy - lift); if (s.kind === "pie") g.rotate(Math.sin(s.t * 8) * 0.25); g.scale(2 - sq, sq);
    g.drawImage(img, -ww / 2, -hh, ww, hh); g.restore();
  }
  // ---------- the items' little moments, drawn ----------
  const speedLines = { a: 0 };
  // (12-28, Jaime and both reviewers: the old ones, a straight stroke of one width with a see-through outline, read as
  // "broken sticks"). Each is now one smooth streak: a fine point toward the middle of the view swelling to a rounded
  // tail at the screen's edge, cream with the house outline, solid (it grows in and thins out instead of fading, so
  // the outline never shows through the cream)
  function streak(x0, y0, x1, y1, w) {   // a tapered streak from its point (x0, y0) to its round tail (x1, y1), w wide there
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2, ux = dx / l * w / 2, uy = dy / l * w / 2;
    g.moveTo(x0, y0);
    g.quadraticCurveTo(x0 + dx * 0.55 + nx * 1.25, y0 + dy * 0.55 + ny * 1.25, x1 + nx, y1 + ny);
    g.bezierCurveTo(x1 + nx + ux * 1.3, y1 + ny + uy * 1.3, x1 - nx + ux * 1.3, y1 - ny + uy * 1.3, x1 - nx, y1 - ny);
    g.quadraticCurveTo(x0 + dx * 0.55 - nx * 1.25, y0 + dy * 0.55 - ny * 1.25, x0, y0); g.closePath();
  }
  function drawSpeedLines(str, a, t) {
    const cx = W / 2, cy = (horizon - pitch) * 0.92, n = 18, ol = Math.max(1, Math.min(W, H) * 0.003);
    g.save(); g.lineJoin = "round"; g.strokeStyle = "rgba(122,78,50,.38)"; g.fillStyle = "#fffaf3"; g.lineWidth = ol;   // (a pale outline: a dark one made them toothpicks)
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1, e = -0.42 + ((i * 0.618) % 1) * 0.9, dx = side * Math.cos(e), dy = Math.sin(e);
      const L = Math.min((side > 0 ? W - cx : cx) / Math.abs(dx), dy < 0 ? cy / -dy : (H - cy) / Math.max(1e-3, dy));
      const p = (t * (1.5 + str * 1.3) + i * 0.381) % 1, f0 = 0.62 + 0.42 * p, f1 = Math.min(1.08, f0 + 0.15 + 0.1 * str);
      const k = a * (p < 0.18 ? p / 0.18 : 1), w = Math.max(2, Math.min(W, H) * (0.014 + 0.014 * p)) * k;
      if (w < 1.2) continue;
      g.beginPath(); streak(cx + dx * L * f0, cy + dy * L * f0, cx + dx * L * f1, cy + dy * L * f1, w); g.fill(); g.stroke();
    }
    g.restore();
  }
  function drawWfx(o, sx, sy, scl, clip) {
    const ww = o.size * scl * W / 2; if (ww < 0.8) return;
    const lift = o.h * scl * (H - horizon), y = sy - lift, p = o.t / o.life, oz = camDepth / scl;
    if (y - ww > clip) return;
    const near = o.wfx === "conf" ? clamp((oz - 500) / 1000, 0, 1) : clamp((oz - 700) / 1300, 0, 1);   // nothing balloons up right at the camera
    if (near <= 0) return;
    const lw = Math.max(1, ww * 0.1);
    if (o.wfx === "guide") {   // a breeze dash on the road
      if (sy > clip) return;
      g.globalAlpha = o.a * 0.85; g.lineWidth = Math.max(1.2, ww * 0.05); g.strokeStyle = A.O; g.fillStyle = "#fffaf3";
      g.beginPath(); g.ellipse(sx, sy - ww * 0.03, ww * 0.5, ww * 0.11, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.globalAlpha = 1; return;
    }
    g.globalAlpha = clamp((1 - p) * 1.6, 0, 1) * near;
    if (o.wfx === "pie") {   // crumbs of crust and flecks of cream
      g.fillStyle = o.alt ? "#d9a066" : "#fffaf3"; g.strokeStyle = A.O; g.lineWidth = lw;
      g.beginPath(); g.arc(sx, y, ww * 0.5 * (1 - p * 0.45), 0, Math.PI * 2); g.fill(); g.stroke();
    } else if (o.wfx === "fizz") {   // fizzy bubbles, and the odd pink sparkle
      if (o.alt) { const st = ww * 1.3; g.drawImage(SP.star3, sx - st / 2, y - st / 2, st, st); }
      else { g.fillStyle = "#e6f4ff"; g.strokeStyle = A.O; g.lineWidth = lw; g.beginPath(); g.arc(sx, y, ww * 0.5 * (0.7 + p * 0.5), 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = "#fffaf3"; g.beginPath(); g.arc(sx - ww * 0.15, y - ww * 0.15, ww * 0.12, 0, Math.PI * 2); g.fill(); }
    } else if (o.wfx === "sleepy") {   // soft dream puffs and a twinkle
      if (o.alt) { const st = ww * 0.45; g.drawImage(SP.star, sx - st / 2, y - st / 2, st, st); }
      else { const pw = ww * (0.7 + p * 0.6); g.globalAlpha *= 0.85; g.drawImage(SP.puff, sx - pw / 2, y - pw / 2, pw, pw * SP.puff.height / SP.puff.width); }
    } else if (o.wfx === "conf") {   // a bit of Party Popper confetti, fluttering as it falls
      const fl = 0.3 + 0.7 * Math.abs(Math.cos(o.rot * 1.3));
      g.save(); g.translate(sx, y); g.rotate(o.rot); g.fillStyle = o.col; g.strokeStyle = A.O; g.lineWidth = Math.max(1, ww * 0.08);
      g.fillRect(-ww / 2, -ww * 0.28 * fl, ww, ww * 0.56 * fl); g.strokeRect(-ww / 2, -ww * 0.28 * fl, ww, ww * 0.56 * fl); g.restore();
    }
    g.globalAlpha = 1;
  }
  // a boost's flames: two flat little flames out of the back of the kart, flickering (kart-local, y down)
  function flameTip(ln, wd) { g.beginPath(); g.moveTo(-wd, 0); g.quadraticCurveTo(-wd * 1.2, ln * 0.45, -wd * 0.35, ln * 0.7); g.lineTo(-wd * 0.15, ln * 0.55); g.lineTo(0, ln);
    g.lineTo(wd * 0.2, ln * 0.6); g.lineTo(wd * 0.45, ln * 0.72); g.quadraticCurveTo(wd * 1.2, ln * 0.45, wd, 0); g.arc(0, 0, wd, 0, Math.PI, true); g.closePath(); }
  function flames(k, w, h) {
    const str = clamp((k.boostM - 1) / 0.36, 0.5, 1), fade = clamp(k.boostT / 0.25, 0, 1);
    for (let sd = -1; sd <= 1; sd += 2) {
      const f = 1 + 0.2 * Math.sin(raceT * 47 + sd * 2) + 0.1 * Math.sin(raceT * 83 + sd);
      const len = w * (0.17 + 0.1 * str) * f * fade, wid = w * 0.07 * (0.8 + 0.3 * str) * Math.max(0.4, fade);
      if (len < 1) continue;
      g.save(); g.translate(sd * w * 0.36, -h * 0.2); g.rotate(-sd * 1.15);   // out of the back corners, flaring out to the sides
      flameTip(len, wid); g.fillStyle = "#ff9a3c"; g.fill(); g.strokeStyle = A.O; g.lineWidth = Math.max(1.4, w * 0.013); g.stroke();
      flameTip(len * 0.6, wid * 0.55); g.fillStyle = "#ffd45e"; g.fill();
      g.restore();
    }
  }
  // the Tailwind round a kart: leaves riding a ring of breeze (back half drawn before the kart, front half after)
  function windRing(k, sx, cy, w, h, front) {
    const a = clamp(Math.min((raceT - (k.windAt || 0)) / 0.3, k.windT / 0.5), 0, 1); if (a <= 0) return;
    g.globalAlpha = a;
    // two curls of breeze, cream with the brown line, sweeping round
    g.lineCap = "round";
    for (let i = 0; i < 2; i++) {
      const a0 = raceT * 4 + i * Math.PI, sweep = 1.3;
      const ok = Math.sin(a0 + sweep / 2) > 0; if (ok !== front) continue;
      g.beginPath(); g.ellipse(sx, cy, w * 0.62, h * 0.38, 0, a0, a0 + sweep);
      g.strokeStyle = A.O; g.lineWidth = Math.max(2.5, w * 0.03); g.stroke(); g.strokeStyle = "#fffaf3"; g.lineWidth = Math.max(1.2, w * 0.014); g.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const an = raceT * 4.4 + i * 1.2566, sn = Math.sin(an); if ((sn > 0) !== front) continue;
      const lx = sx + Math.cos(an) * w * 0.66, ly = cy + sn * h * 0.4 - Math.sin(raceT * 3 + i) * h * 0.06, ls = w * 0.13;
      g.save(); g.translate(lx, ly); g.rotate(an * 1.5 + i); g.drawImage(SP.leafBit, -ls / 2, -ls * 0.375, ls, ls * 0.75); g.restore();
    }
    g.globalAlpha = 1;
  }
  // a hit, right at the kart: a cream splat, a fizzy pop or a jelly boing (outside the kart's own wobble)
  function drawBurst(k, sx, cy, w) {
    const b = k.burst, t = b.t, q = t / 0.6, bw = Math.max(w, 72), lw = Math.max(1.5, bw * 0.02);
    const pop = t < 0.08 ? t / 0.08 : 1, star = t < 0.24 ? 1 - Math.max(0, t - 0.12) / 0.12 : 0;
    g.save(); g.lineJoin = "round"; g.strokeStyle = A.O; g.lineWidth = lw;
    const burstStar = (r, pts, col) => { g.beginPath(); for (let i = 0; i < pts * 2; i++) { const a = b.seed + i * Math.PI / pts, rr = i % 2 ? r * 0.55 : r; g.lineTo(sx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8); } g.closePath(); g.fillStyle = col; g.fill(); g.stroke(); };
    if (b.kind === "pie") {
      if (star > 0) { g.globalAlpha = star; burstStar(bw * 0.55 * pop, 9, "#fffaf3"); }
      g.globalAlpha = clamp((1 - q) * 1.5, 0, 1);
      for (let i = 0; i < 9; i++) { const a = b.seed + i * 0.7, r = bw * (0.2 + 0.75 * Math.sqrt(q)), yy = cy + Math.sin(a) * r * 0.7 + q * q * bw * 0.5;
        g.fillStyle = i % 4 === 0 ? "#ff6b7a" : "#fffaf3"; g.beginPath(); g.arc(sx + Math.cos(a) * r, yy, bw * (i % 4 === 0 ? 0.045 : 0.07) * (1 - q * 0.4), 0, Math.PI * 2); g.fill(); g.stroke(); }
    } else if (b.kind === "fizz") {
      if (star > 0) { g.globalAlpha = star; burstStar(bw * 0.5 * pop, 8, "#ffd45e"); }
      g.globalAlpha = clamp((1 - q) * 1.4, 0, 1);
      for (let i = 0; i < 10; i++) { const a = b.seed + i * 0.63, r = bw * (0.25 + 0.8 * q);
        g.fillStyle = "#e6f4ff"; g.beginPath(); g.arc(sx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.75 - q * bw * 0.3, bw * 0.055 * (1 - q * 0.4), 0, Math.PI * 2); g.fill(); g.stroke(); }
    } else if (b.kind === "duck") {   // the duck takes the hit: a yellow star burst right on the bonnet
      if (t < 0.3) { g.globalAlpha = 1 - t / 0.3; burstStar(bw * 0.4 * (0.6 + pop * 0.6), 8, "#ffd45e"); }
    } else if (b.kind === "jelly") {
      g.globalAlpha = clamp((1 - q) * 1.3, 0, 1);
      for (let i = 0; i < 2; i++) { const qq = clamp(q * 1.4 - i * 0.25, 0, 1); if (qq <= 0) continue;
        g.beginPath(); g.ellipse(sx, cy + bw * 0.25, bw * (0.3 + qq * 0.6), bw * (0.09 + qq * 0.16), 0, 0, Math.PI * 2);
        g.lineWidth = lw * 3.2; g.strokeStyle = A.O; g.stroke(); g.lineWidth = lw * 1.4; g.strokeStyle = "#ff8296"; g.stroke(); }
      g.lineWidth = lw; g.strokeStyle = A.O;
      for (let i = 0; i < 6; i++) { const a = b.seed + i * 1.05, r = bw * (0.2 + 0.6 * q);
        g.fillStyle = "#ff8296"; g.beginPath(); g.arc(sx + Math.cos(a) * r, cy - Math.abs(Math.sin(a)) * r * 0.8 + q * q * bw * 0.6, bw * 0.05, 0, Math.PI * 2); g.fill(); g.stroke(); }
    }
    g.restore(); g.globalAlpha = 1;
  }
  // the Rubber Duck pops off the bonnet after taking a hit (or hops off when its time is up)
  function drawDuckOff(k, sx, top, w, h) {
    const d = k.duckOff, q = d.t / 0.8, dw = w * 0.24 * (1 + (d.quiet ? 0 : 0.25 * Math.sin(Math.min(1, q * 3) * Math.PI))), m = SP.duck, dh = dw * m[0].height / m[0].width;
    const x = sx - w * 0.27 + d.seed * w * (d.quiet ? 0.3 : 0.7) * q, y = top - h * 0.4 - h * (d.quiet ? 0.6 : 1.4) * (q * 2 - q * q * 1.2);
    g.save(); g.globalAlpha = clamp((1 - q) * 2.5, 0, 1); g.translate(x, y); g.rotate(d.seed * q * (d.quiet ? 1.2 : 5)); g.drawImage(A.pick(m, dw * DPR), -dw / 2, -dh, dw, dh); g.restore();
    if (!d.quiet && d.t < 0.25) { const pw = w * (0.3 + d.t * 1.6); g.globalAlpha = 1 - d.t / 0.25; g.drawImage(SP.puff, sx - w * 0.27 - pw / 2, top - h * 0.5 - pw / 2, pw, pw * SP.puff.height / SP.puff.width); }
    g.globalAlpha = 1;
  }
  // a friend blinded by your Party Popper: confetti whirling round their head
  function drawDazed(k, sx, top, w, h) {
    const f = blindF(k); if (f <= 0) return;
    g.globalAlpha = f; g.strokeStyle = A.O; g.lineWidth = Math.max(1, w * 0.01);
    for (let i = 0; i < 6; i++) { const a = k.blind.t * 6 + i * 1.047, s = Math.max(5, w * 0.07), x = sx + Math.cos(a) * w * 0.4, y = top - h * 0.85 + Math.sin(a) * h * 0.12;
      g.fillStyle = CONF_COLS[i]; g.save(); g.translate(x, y); g.rotate(a * 2); g.fillRect(-s / 2, -s * 0.28, s, s * 0.56); g.strokeRect(-s / 2, -s * 0.28, s, s * 0.56); g.restore(); }
    g.globalAlpha = 1;
  }
  // your screen after a Party Popper: confetti everywhere but the road just ahead, falling and clearing
  function drawCover() {
    const a = blindF(player); if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.strokeStyle = A.O; g.lineJoin = "round"; g.lineCap = "round";
    const S = Math.max(W, H * 1.6);
    for (const c of cover.list) {
      const x = c.x * W, y = c.y * H, sz = c.s * S, fl = 0.3 + 0.7 * Math.abs(Math.cos(raceT * 5 + c.ph));
      g.save(); g.translate(x, y); g.rotate(c.rot); g.fillStyle = c.col; g.lineWidth = Math.max(1.5, sz * 0.07);
      if (c.kind === "dot") { g.beginPath(); g.ellipse(0, 0, sz * 0.38, sz * 0.38 * fl, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
      else if (c.kind === "curl") { g.beginPath(); g.moveTo(-sz, 0); g.bezierCurveTo(-sz * 0.4, -sz * 0.6, sz * 0.2, sz * 0.6, sz, 0); g.lineWidth = sz * 0.3; g.strokeStyle = A.O; g.stroke(); g.lineWidth = sz * 0.17; g.strokeStyle = c.col; g.stroke(); }
      else { g.fillRect(-sz / 2, -sz * 0.3 * fl, sz, sz * 0.6 * fl); g.strokeRect(-sz / 2, -sz * 0.3 * fl, sz, sz * 0.6 * fl); }
      g.restore();
    }
    g.restore(); g.globalAlpha = 1;
  }
  const playerScreenDX = () => (player.x * K.roadW - camX) / K.camH * W / 2;
  let frameNo = 0;
  const GUIDE_DASH = Array.from({ length: 7 }, (_, i) => ({ wfx: "guide", d: 0, x: 0, h: 0, t: 0, life: 1, a: 1, n: i + 1, size: 220 }));   // the Tailwind's dashes, made once
  function render() {
    frameNo++;
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    const jv = J ? J.view(player) : null, flying = !!(jv && (jv.back > 0.5 || jv.h > 0.5 || jv.lift < -0.5));   // a jump: the camera swoops up and back
    const camZ = mod(player.z - playerZ - (flying ? jv.back : 0), T.LEN), base = T.at(camZ), basePct = (camZ % SEG) / SEG;
    const pSeg = T.at(player.z), pPct = (player.z % SEG) / SEG;
    const playerY = lerp(pSeg.p1.world.y, pSeg.p2.world.y, pPct);
    const camY = playerY + K.camH + (flying ? jv.lift : 0);
    pitch = 0;
    if (flying) {   // tip the camera down just enough to keep the road under you (and your shadow) in view
      const ys = horizon + (K.camH + jv.lift) / (K.camH + jv.back / camDepth) * (H - horizon);
      pitch = clamp(ys - H * 0.9, 0, H * 0.32);
    }
    let shx = 0, shy = 0;
    if (shake > 0) { shx = (Math.random() - 0.5) * 10 * shake; shy = (Math.random() - 0.5) * 8 * shake; }
    g.translate(shx, shy);
    const th = TH();
    th.sky(g, W, H, horizon - pitch, skyX, raceT, DPR);   // sky, sun, clouds, hills (js/scenery.js, the track's theme)
    // the road, near to far
    for (const s of T.segs) s.cars.length = 0;
    for (const k of karts) T.at(k.z).cars.push(k);
    for (const s of shots) { s.z = mod(T.START * SEG + s.d, T.LEN); T.at(s.z).cars.push(s); }
    if (T.obstacles) for (const o of T.obstacles.list) T.at(o.z).cars.push(o);
    for (const o of loose) { o.z = mod(T.START * SEG + o.d, T.LEN); T.at(o.z).cars.push(o); }
    for (const o of wfx) { o.z = mod(T.START * SEG + o.d, T.LEN); T.at(o.z).cars.push(o); }
    if (player.windT > 0 && player.windX != null && !blimp) {   // the Tailwind's line: a row of breeze dashes on the road, showing where it carries you
      const a = clamp(Math.min((raceT - (player.windAt || 0)) / 0.3, player.windT / 0.6), 0, 1);
      for (let n = 1; n <= 7; n++) { const o = GUIDE_DASH[n - 1]; o.d = player.d + 300 + n * 480; o.x = lerp(player.x, player.windX, Math.min(1, n / 4)); o.a = a;
        o.z = mod(T.START * SEG + o.d, T.LEN); T.at(o.z).cars.push(o); }
    }
    let x = 0, dx = -(base.curve * basePct), maxy = H;
    const vis = [];
    for (let n = 0; n < K.draw; n++) {
      const s = T.segs[(base.i + n) % T.N], looped = s.i < base.i, cz = camZ - (looped ? T.LEN : 0);
      s.clip = maxy;
      project(s.p1, camX - x, camY, cz); project(s.p2, camX - x - dx, camY, cz);
      const c1 = s.p1.camera; s.nx = c1.x; s.ny = c1.y; s.nz = c1.z;   // the near end's true place (karts use it)
      if (c1.z < NEAR && s.p2.camera.z > NEAR) nearClip(s.p1, s.p2);
      x += dx; dx += s.curve;
      vis.push(s);
      if (s.p1.camera.z <= camDepth || s.p2.screen.y >= s.p1.screen.y || s.p2.screen.y >= maxy) continue;
      drawSegment(s, s.p1.screen, s.p2.screen);
      maxy = s.p2.screen.y;
    }
    th.haze(g, W, H, horizon - pitch);
    // roadside things, parcels, sweets and karts, far to near
    const t = performance.now() / 1000;
    for (let n = vis.length - 1; n >= 0; n--) {
      const s = vis[n], p1 = s.p1.screen, near = s.nz < NEAR;   // near: the piece starts past the near plane (its things are off screen)
      if (s.p2.camera.z <= KART_NEAR) continue;
      const sc = p1.scale, half = W / 2, clip = s.clip;
      if (!near) for (const sp of s.sprites) {
        const ww = (WORLD_W[sp.kind] || 600) * sc * half, sx = p1.x + sc * sp.x * K.roadW * half;
        if (sp.kind === "windmill") {
          sprite(SP.windmill, sx, p1.y, ww, clip);
          const th = ww * SP.windmill[0].height / SP.windmill[0].width, sw = ww * 1.75;
          if (p1.y - th * 0.82 < clip) { g.save(); g.translate(sx, p1.y - th * 0.8); g.rotate(t * 0.6); const im = A.pick([SP.sails], sw * DPR); g.drawImage(im, -sw / 2, -sw / 2, sw, sw); g.restore(); }
        } else if (sp.kind === "baba") { /* no race marshal any more (Jaime): Baba races with everyone */ }
        else if (sp.tie && window.TIEINS) TIEINS.draw(g, sp, sx, p1.y, ww, clip, t, sprite, W);   // nods to the other games (js/tieins.js)
        else if (!(th.special && th.special(g, sp, sx, p1.y, ww, clip, t, sprite, SP, DPR))) sprite(SP[sp.kind], sx, p1.y, ww, clip);   // bobbing boats, flapping flags...
      }
      const ps = near ? null : segParcels.get(s.i);
      if (ps) for (const p of ps) {
        const ww = 300 * sc * half, px = p1.x + sc * p.x * K.roadW * half;
        if (p.gone <= 0) sprite(SP.parcel, px, p1.y - Math.abs(Math.sin(t * 3 + p.x * 4)) * ww * 0.15, ww, clip);
        else if (p.pop > 0 && p1.y - ww < clip) {   // the pop: the box swells and fades while a cream puff bursts out
          const f = 1 - p.pop / PARCEL_POP, pw = ww * (1.4 + f * 1.2);
          g.save(); g.globalAlpha = 1 - f;
          sprite(SP.parcel, px, p1.y - f * ww * 0.25, ww * (1 + f * 0.5), clip);
          g.drawImage(SP.puff, px - pw / 2, p1.y - ww * 0.55 - pw / 2, pw, pw * SP.puff.height / SP.puff.width);
          g.restore();
        }
      }
      const ss = near ? null : segSweets.get(s.i);
      if (ss) {   // the world's treasures, bobbing over their own shadow on the road
        const trz = TREASURES.road(TRZ.id), shd = TREASURES.shadow();
        for (const w of ss) if (!w.taken) {
          const ww = 200 * sc * half, wx = p1.x + sc * w.x * K.roadW * half, bob = Math.sin(t * 4 + w.seg) * 0.06, wy = p1.y - ww * (0.3 + bob);
          sprite(shd, wx, p1.y, ww * (0.6 - bob), clip, 0.5); sprite(trz, wx, wy, ww, clip);
          if (wy < clip) SCENE.glint(g, wx, wy - ww * 0.3, ww, t + w.seg * 0.7);
        } else if (w.popT > 0) {   // just taken: a little burst of sparkle stars where it was
          const ww = 200 * sc * half, wx = p1.x + sc * w.x * K.roadW * half, wy = p1.y - ww * 0.4, f = 1 - w.popT / SWEET_POP;
          if (wy < clip && ww > 4) { g.globalAlpha = 1 - f;
            for (let n = 0; n < 5; n++) { const a = n * 1.256 + w.seg, r = ww * (0.15 + f * 0.55), st = ww * 0.22 * (1 - f * 0.4);
              g.drawImage(n % 2 ? SP.star : SP.star2, wx + Math.cos(a) * r - st / 2, wy + Math.sin(a) * r * 0.7 - st / 2, st, st); }
            g.globalAlpha = 1; }
        }
      }
      if (s.cars.length > 1) s.cars.sort((a, b) => a.z - b.z);
      for (let c = s.cars.length - 1; c >= 0; c--) {
        // each kart, shot or obstacle is projected from its own spot on the piece (not a blend of the ends' screen
        // places, which goes wild when the near end is right on the camera); closer than KART_NEAR it's under the screen
        const o = s.cars[c], pc = (o.z % SEG) / SEG, c2 = s.p2.camera, oz = s.nz + (c2.z - s.nz) * pc;
        if (o === player || oz < KART_NEAR) continue;
        const scl = camDepth / oz;
        const ox = W / 2 + scl * (s.nx + (c2.x - s.nx) * pc) * half + scl * o.x * K.roadW * half, oy = horizon - pitch - scl * (s.ny + (c2.y - s.ny) * pc) * (H - horizon);
        if (o.obst) { th.obstacle(g, o, ox, oy, scl * half, clip, DPR, SP); continue; }   // a tumbleweed or a hay bale
        if (o.loose) { drawLoose(o, ox, oy, scl * half, clip, t); continue; }   // a dropped treasure
        if (o.wfx) { drawWfx(o, ox, oy, scl, clip); continue; }   // crumbs, bubbles, confetti, the Tailwind's dashes
        if (o.kind) { drawShot(o, ox, oy, scl); continue; }
        drawKart(o, ox, oy, K.kartW * scl * half, clip, o.air && J ? J.h(o) * scl * (H - horizon) : 0);
      }
      if (s === pSeg) drawPlayer(t, flying ? jv : null);
    }
    if (!vis.includes(pSeg)) drawPlayer(t, flying ? jv : null);
    // speed lines while boosting (and soaring off the big jump): flat cream streaks rushing out past the screen's sides,
    // never over the road in the middle
    const sl = player.boostT > 0 && !blimp ? clamp((player.boostM - 1) / 0.36, 0.5, 1) : player.air && player.air.big ? 0.6 : 0;
    const slOn = sl > 0 && !(T.calmLines && player.boostM < 1.3 && !(player.air && player.air.big));   // HOODOO: a track may keep them for the big boosts only
    speedLines.a += ((slOn ? 1 : 0) - speedLines.a) * (slOn ? 0.35 : 0.12);
    if (speedLines.a > 0.02) drawSpeedLines(Math.max(sl, 0.5), speedLines.a, t);
    // particles (screen space)
    for (const p of parts) {
      const a = 1 - p.t / p.life; g.globalAlpha = Math.min(1, a * 1.5);
      g.save(); g.translate(p.x, p.y); g.rotate(p.rot);
      if (p.conf) { g.fillStyle = p.conf; g.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); }
      else { const s = p.size * (p.img === SP.puff ? 1 + p.t * 2 : 1); g.drawImage(p.img, -s / 2, -s / 2, s, s); }
      g.restore();
    }
    g.globalAlpha = 1;
    if (api.drawn) SCENE.fx(g, { W, H, x: api.drawn.sx, y: api.drawn.y, w: api.drawn.w, drift: player.drift, boost: player.boostT > 0, speed: Math.max(0, player.speed / K.max), curve: base.curve, live: !paused && state !== "results", petals: T.theme === "garden" });   // petals, drift dust, boost twinkles
    if (api.drawn && th !== SCENE && th.fx) th.fx(g, { W, H, horizon, speed: Math.max(0, player.speed / K.max), curve: base.curve, live: !paused && state !== "results", seaL: pSeg.seaL, seaR: pSeg.seaR });   // the track's own atmosphere
    if (api.drawn && player.drift.on && !blimp && state === "race") drawCharge(api.drawn);
    // dozing: the screen's edges dim, a flat soft rim in two steps (no glow), eased in and out with the doze
    const pdz = dozeF(player);
    if (pdz > 0 && !blimp) {
      const r1 = Math.min(W, H) * 0.06, r2 = Math.min(W, H) * 0.13;
      g.fillStyle = "#2e3352";
      for (let rn = 0; rn < 2; rn++) {
        const ins = rn ? r2 : r1, al = rn ? 0.16 : 0.32;
        g.globalAlpha = al * pdz; g.beginPath(); g.rect(0, 0, W, H);
        if (g.roundRect) g.roundRect(ins, ins, W - ins * 2, H - ins * 2, ins * 1.6); else g.rect(ins, ins, W - ins * 2, H - ins * 2);
        g.fill("evenodd");
      }
      g.globalAlpha = 1;
    }
    // cream on the screen after a pie: a few splats land round the EDGES (a quick splat-in), slide a little and fade by themselves
    if (creamT > 0) {
      const age = CREAM_T - creamT, a = Math.min(1, creamT / 0.6);
      for (const b of creamBlobs) {
        const la = age - b.at; if (la < 0) continue;
        const pop = la < 0.09 ? 0.5 + la / 0.09 * 0.62 : la < 0.17 ? 1.12 - (la - 0.09) / 0.08 * 0.12 : 1, slide = Math.max(0, la - 0.3) * H * 0.035;
        const sw = Math.min(W * 0.24, H * 0.5) * b.s * pop;
        g.globalAlpha = a; g.save(); g.translate(b.x * W, b.y * H + slide); g.rotate(b.r); g.drawImage(A.pick(SP.screenCream, sw * DPR), -sw / 2, -sw * 0.32, sw, sw * 0.65); g.restore();
      }
      g.globalAlpha = 1;
    }
    if (cover && player.blind && !blimp) drawCover();
    if (blimp) drawBlimp();
    // the background slides sideways in bends
    skyX += base.curve * Math.max(0, player.speed / K.max) * 2.2;
    hud.update();
  }
  function drawPlayer(t, jv) {
    let w = K.kartW / K.camH * W / 2, air = 0;
    let y = H - H * 0.015, sx = W / 2 + playerScreenDX();
    if (jv) {   // flying (or the camera settling after): where the camera now sees the road under you, and you above it
      const sc = 1 / (K.camH + jv.back / camDepth);
      y = horizon - pitch + sc * (K.camH + jv.lift) * (H - horizon) - H * 0.015; air = sc * jv.h * (H - horizon);
      w = K.kartW * sc * W / 2; sx = W / 2 + sc * (player.x * K.roadW - camX) * W / 2;
    }
    if (blimp) { const p = blimp.t; const lift = p < 0.8 ? 0 : p < 1.4 ? (p - 0.8) / 0.6 : p < 1.7 ? 1 : p < 2.1 ? 1 - (p - 1.7) / 0.4 : 0; y -= lift * H * 0.32; }
    drawKart(player, sx, y, w, null, air);
    api.drawn = { sx, y: y - air, w, f: frameNo };
  }
  // the drift-charge meter: three round pips in a small pill just above your kart. Each lights up with a pop as its charge
  // level arrives (a rising ding plays in sound.js); at three the pill turns pink and glows, and "MAX!" flashes over it
  const PIP_COL = ["#ffd45e", "#ff9a3c", "#ff5f9e"];
  function drawCharge(d) {
    const dr = player.drift, n = dr.stars, since = raceT - (dr.at || 0), h = d.w * A.KH / A.KW;
    const r = 8, gap = 6, pw = r * 6 + gap * 2 + 14, ph = r * 2 + 10;
    const cx = d.sx, cy = d.y - h * 0.72 - ph / 2;   // just over the driver's head (the kart picture has headroom)
    const max = n >= 3, pulse = max ? 0.5 + 0.5 * Math.sin(raceT * 14) : 0;
    g.save();
    // (no shadowBlur: a blur every frame is slow on a phone. At MAX a flat pink halo rings the pill instead, pulsing)
    const pill = (grow) => { g.beginPath(); g.roundRect ? g.roundRect(cx - pw / 2 - grow, cy - ph / 2 - grow, pw + grow * 2, ph + grow * 2, ph / 2 + grow) : g.rect(cx - pw / 2 - grow, cy - ph / 2 - grow, pw + grow * 2, ph + grow * 2); };
    if (max) { const hg = 4 + pulse * 4; g.fillStyle = "#ff5f9e"; g.globalAlpha = 0.22; pill(hg); g.fill(); g.globalAlpha = 0.4; pill(hg * 0.5); g.fill(); g.globalAlpha = 1; }
    g.fillStyle = max ? "#ffe3ee" : "rgba(255,250,243,.92)"; g.strokeStyle = A.O; g.lineWidth = 2.5;
    pill(0); g.fill(); g.stroke();
    for (let i = 0; i < 3; i++) {
      const px = cx + (i - 1) * (r * 2 + gap), on = i < n;
      const fresh = on && i === n - 1 && since < 0.3, sc = fresh ? 1 + Math.sin(since / 0.3 * Math.PI) * 0.6 : 1;
      g.beginPath(); g.arc(px, cy, r * sc, 0, Math.PI * 2);
      g.fillStyle = on ? (max ? PIP_COL[2] : PIP_COL[n - 1]) : "#e4d6c4"; g.fill(); g.lineWidth = 2; g.strokeStyle = A.O; g.stroke();
      if (on) { g.fillStyle = "rgba(255,255,255,.75)"; g.beginPath(); g.arc(px - r * 0.3 * sc, cy - r * 0.32 * sc, r * 0.3 * sc, 0, Math.PI * 2); g.fill(); }
      if (fresh) { g.globalAlpha = 1 - since / 0.3; g.strokeStyle = on ? PIP_COL[Math.min(2, n - 1)] : "#fff"; g.lineWidth = 3; g.beginPath(); g.arc(px, cy, r + since * 60, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1; }
    }
    if (max) {   // "MAX!": a big pop-in, then a gentle pulse while you hold it
      const s0 = since < 0.25 ? 0.6 + since / 0.25 * 0.9 : since < 0.4 ? 1.5 - (since - 0.25) / 0.15 * 0.5 : 1 + pulse * 0.08;
      const fz = 22 * s0, y = cy - ph / 2 - 4 - fz * 0.45;
      g.font = `600 ${fz}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
      g.lineJoin = "round";
      g.globalAlpha = 0.35 + pulse * 0.2; g.lineWidth = fz * 0.24 + 6 + pulse * 4; g.strokeStyle = "#ff5f9e"; g.strokeText("MAX!", cx, y); g.globalAlpha = 1;   // a flat pink halo (was a blur)
      g.lineWidth = fz * 0.24; g.strokeStyle = A.O; g.strokeText("MAX!", cx, y); g.fillStyle = "#fffaf3"; g.fillText("MAX!", cx, y);
      if (since < 0.35) {   // a quick bright flash round the kart the moment it lands
        const a = 1 - since / 0.35, rr = d.w * (0.6 + since * 2);
        // flat soft rings, pink outside and white in the middle (no gradient)
        g.fillStyle = "#ff8cbe"; g.globalAlpha = 0.2 * a; g.beginPath(); g.arc(cx, d.y - h * 0.5, rr, 0, Math.PI * 2); g.fill();
        g.globalAlpha = 0.25 * a; g.beginPath(); g.arc(cx, d.y - h * 0.5, rr * 0.7, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#ffffff"; g.globalAlpha = 0.4 * a; g.beginPath(); g.arc(cx, d.y - h * 0.5, rr * 0.35, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      }
    }
    g.restore();
  }
  function drawBlimp() {
    const p = blimp.t, w = W * 0.34, kw = K.kartW / K.camH * W / 2;
    const lift = p < 0.8 ? 0 : p < 1.4 ? (p - 0.8) / 0.6 : p < 1.7 ? 1 : p < 2.1 ? 1 - (p - 1.7) / 0.4 : 0;
    const hookY = H - kw * 1.05 - lift * H * 0.32;
    let by = p < 0.8 ? lerp(-w, hookY - w * 0.78, p / 0.8) : p < 2.1 ? hookY - w * 0.78 : lerp(hookY - w * 0.78, -w * 1.2, (p - 2.1) / 0.5);
    const bx = W / 2 + playerScreenDX() + Math.sin(p * 3) * 6;
    if (blimpImg) g.drawImage(blimpImg, bx - w * 0.575, by, w, w * 0.85);
    if (p > 0.6 && p < 2.15) { g.strokeStyle = A.O; g.lineWidth = 3; g.beginPath(); g.moveTo(bx, by + w * 0.8); g.lineTo(bx, hookY); g.stroke(); }
  }
  // ---------- the heads-up display ----------
  const ORD = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];
  const itemIcons = {};
  const hud = {
    last: {},
    set(id, v, f) { if (this.last[id] === v) return; this.last[id] = v; f(v); },
    reset() { this.last = {}; this.item(null); this.rolling(false); this.name(null); this.sweets(0); this.wrong(false); $("banner").className = "banner"; },
    update() {
      const r = rank(player);
      this.set("place", r, (v) => { $("placeNum").textContent = ORD[v].slice(0, -2); $("placeSuf").textContent = ORD[v].slice(-2); });
      const lap = clamp(stageOf(Math.max(0, player.d)) + 1, 1, lapsOf());
      const skip = state === "finish" && stateT > 1.2;
      this.set("skip", skip, (v) => { if (v) $("steerHint").textContent = coarse ? "Tap to skip" : "Press Space to skip"; });
      this.set("hint", !skip && (raceT > 5 || state === "finish"), (v) => { $("steerHint").classList.toggle("fade", v); });
      this.set("lap", lap, (v) => { $("lap").textContent = `${T.legs ? "Leg" : "Lap"} ${v}/${lapsOf()}`; });
      const tt = player.finished ? player.finishT : raceT;
      this.set("time", Math.floor(tt), (v) => { $("time").textContent = `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`; });
      const st = player.drift.on ? player.drift.stars : 0;
      this.set("stars", st + (player.drift.on ? 10 : 0), () => { document.querySelectorAll("#meter i").forEach((el, i) => el.classList.toggle("on", i < st)); $("meter").classList.toggle("live", player.drift.on); $("meter").classList.toggle("max", st >= 3); });
      drawMap();
    },
    item(it) {
      const b = $("itemBtn"); b.classList.toggle("has", !!it);
      $("itemPic").innerHTML = it ? `<img alt="${ITEMS[it].name}" src="${itemIcons[it]}">` : "";
      b.setAttribute("aria-label", it ? "Use " + ITEMS[it].name : "No item yet");
      if (it) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
      else this.name(null);
    },
    // the roulette: the slot spins through the items (a little bump each tick) until yours lands
    rolling(on) { $("itemBtn").classList.toggle("rolling", !!on); if (on) $("itemBtn").setAttribute("aria-label", "Your item is coming"); },
    spin(it) { const p = $("itemPic"); let im = p.firstElementChild; if (!im || im.tagName !== "IMG") { p.innerHTML = '<img alt="">'; im = p.firstElementChild; } im.alt = ""; im.src = itemIcons[it];   // (the same img: no new HTML every tick)
      p.classList.remove("tick"); void p.offsetWidth; p.classList.add("tick"); },
    // its name, for a moment, just above the slot (no pop-up, nothing over the road)
    name(text) { const n = $("itemName"); if (!n) return; if (text) { n.textContent = text; n.classList.remove("on"); void n.offsetWidth; n.classList.add("on"); nameT = 1.8; } else { n.classList.remove("on"); nameT = 0; } },
    sweets(n, drop) { $("sweets").textContent = n; const j = $("jarPill"); j.classList.remove("pop", "shake"); void j.offsetWidth; j.classList.add(drop ? "shake" : "pop"); },   // a drop shakes the counter
    wrong(on) { $("wrong").classList.toggle("on", !!on); },
    count(txt) { const c = $("count"); c.textContent = txt; c.classList.remove("on"); void c.offsetWidth; c.classList.add("on"); },
  };
  const mapCv = $("map"), mg = mapCv.getContext("2d");
  function drawMap() {
    const w = mapCv.clientWidth, h = mapCv.clientHeight; if (!w) return;
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (mapCv.width !== Math.round(w * d)) { mapCv.width = Math.round(w * d); mapCv.height = Math.round(h * d); drawMap.base = null; }
    const pad = 7, bw = w - pad * 2, bh = h - pad * 2, s = Math.min(bw / T.mapAspect, bh), ox = pad + (bw - s * T.mapAspect) / 2, oy = pad + (bh - s) / 2;
    const ma = s * T.mapAspect, N = T.N, map = T.map;
    // the track's outline never changes in a race: drawn once into its own canvas (same size and scale), then copied
    // each frame under the karts' dots (the heat pass, 2026-12-27)
    let base = drawMap.base;
    if (!base || drawMap.T !== T || base.width !== mapCv.width || base.height !== mapCv.height || drawMap.d !== d || drawMap.w !== w || drawMap.h !== h) {
      base = drawMap.base = drawMap.base || document.createElement("canvas"); base.width = mapCv.width; base.height = mapCv.height;
      drawMap.T = T; drawMap.d = d; drawMap.w = w; drawMap.h = h;
      const bg = base.getContext("2d"); bg.setTransform(d, 0, 0, d, 0, 0);
      const open = !!T.legs, i0 = open ? T.START : 0, end = open ? T.FINISH : N;   // a journey's route is open: drawn start to finish, no closing line
      bg.lineJoin = "round"; bg.lineCap = "round"; bg.beginPath();
      for (let i = i0; i < end; i += 6) { const m = map[i % N], px = ox + m[0] * ma, py = oy + m[1] * s; i > i0 ? bg.lineTo(px, py) : bg.moveTo(px, py); }
      if (open) { const m = map[end % N]; bg.lineTo(ox + m[0] * ma, oy + m[1] * s); } else bg.closePath();
      bg.strokeStyle = A.O; bg.lineWidth = 6; bg.stroke(); bg.strokeStyle = "#fff3e4"; bg.lineWidth = 3; bg.stroke();
      if (open) {   // the leg gates (little gold dots) and the finish (a bigger cream one)
        const dot = (i, r, col) => { const m = map[i % N]; bg.beginPath(); bg.arc(ox + m[0] * ma, oy + m[1] * s, r, 0, Math.PI * 2); bg.fillStyle = col; bg.fill(); bg.lineWidth = 1.4; bg.strokeStyle = A.O; bg.stroke(); };
        for (let n = 1; n < T.legs.length; n++) dot(T.legs[n].seg, 2.6, "#ffd45e");
        dot(T.FINISH, 3.6, "#fffaf3");
      }
    }
    mg.setTransform(1, 0, 0, 1, 0, 0); mg.clearRect(0, 0, mapCv.width, mapCv.height); mg.drawImage(base, 0, 0);
    mg.setTransform(d, 0, 0, d, 0, 0);
    for (let pass = 0; pass < 2; pass++) for (const k of karts) {   // the friends first, then you on top
      if (!!k.isPlayer !== (pass === 1)) continue;
      const m = map[Math.floor(k.z / SEG) % N], px = ox + m[0] * ma, py = oy + m[1] * s;
      if (k.word && !k.word.kind && k.word.t < 1.4 && !k.isPlayer) { const q = (k.word.t * 2.5) % 1; mg.beginPath(); mg.arc(px, py, 4 + q * 7, 0, Math.PI * 2); mg.lineWidth = 2.2; mg.strokeStyle = `rgba(233,85,107,${1 - q})`; mg.stroke(); }
      mg.beginPath(); mg.arc(px, py, k.isPlayer ? 4.6 : 3.2, 0, Math.PI * 2); mg.fillStyle = k.isPlayer ? "#ff7a6b" : (k.f.body); mg.fill(); mg.lineWidth = 1.6; mg.strokeStyle = A.O; mg.stroke(); }
  }
  let bannerT = 0;
  function banner(text, sec, kind) {
    const b = $("banner"); b.textContent = text; b.className = "banner" + (kind ? " " + kind : ""); void b.offsetWidth; b.classList.add("on");
    clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.remove("on"), (sec || 1.6) * 1000);
  }

  // ---------- screens ----------
  let paused = false, auto = Q.has("auto") || Q.has("demo");
  function show(id) { document.querySelectorAll(".screen").forEach((s) => { s.hidden = s.id !== id; }); document.body.dataset.screen = id || "race"; turnCheck(); }
  // Before the countdown: this world's pictures, the colour lift, the eight karts and the world's own big pieces are made
  // under the "Warming up the karts..." card, a breath between each. Made at the first frame instead, the countdown stood
  // still for seconds on a phone (Jaime, 2026-12-25).
  let readying = 0;
  let tiesReady = null;
  async function raceReady() {
    show("loading"); state = "menu";
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));   // the card shows before the work starts
    if (tiesReady) await tiesReady;
    const want = TRACKS.find((t) => t.id === opts.track) || TRACKS[0];
    if (baked) { const v = loadTheme(want.theme, true); if (v) { await breathe(); await vividSoftly(v.todo); for (const k in v.fresh) markVivid(v.fresh[k]); } }
    setTrack(want.id);
    await breathe();
    const me = FRIENDS.find((f) => f.id === opts.pick) || FRIENDS[0];
    nextOrder = pickOrder(me);
    const keep = new Map();
    for (const f of nextOrder) {
      const own = f === me ? opts.own : true, k = kartKey(f, own);
      keep.set(k, kartCache.get(k) || kartArt(f, own));
      await breathe();
    }
    kartCache = keep;
    if (TH().warm) await TH().warm(() => breathe());   // a world's own lazy pieces, a few at a time (js/scenery.js: the garden)
  }
  // now: start at once, the old way (the test robot and tools/card-shot.js step the race straight after calling it)
  async function startRace(now) {
    const my = ++readying;
    fit(true);
    SND.unlock();
    if (opts.steer === "tilt") askTilt();   // asked while the tap is still fresh (iPhone wants that for tilt)
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();   // Space must drift, not press the button again
    MUSIC.hush();   // music: quiet for the countdown
    if (!now) { try { await raceReady(); } catch (e) { /* draw it all at the start line instead, as before */ } }
    if (my !== readying) return;   // tapped again (or back to the menu) while warming up: the newest wins
    fit(true);   // measure afresh at the start line, however the phone was held while loading
    setupRace();
    if (!now) {   // one frame under the card: the sky and road pieces made now
      try { render(); } catch (e) { /* the first real frame draws it */ }
      await breathe();
      if (my !== readying) return;
    }
    state = "count"; stateT = 0; step.lastN = null; step.lap = null; paused = false; autoPaused = false;
    tryLock(); show(null); syncSteerUI();
    banner(opts.steer === "tilt" ? "Hold your phone how you like it: that's straight" : opts.steer === "touch" ? "Hold the left or right side to steer" : "Arrow keys to steer, Space to drift", 2.6);
  }
  function finishRace() {
    state = "finish"; stateT = 0;
    const r = finishOrder.indexOf(player);
    banner(r === 0 ? "First place! What a drive!" : `Finished ${ORD[r]}!`, 3.5, "yay");
    SND.fanfare(); buzz(80);
    finishRace.newBest = !auto && (!best[T.id] || player.finishT < best[T.id]);   // a best time for this track
    if (finishRace.newBest) { best[T.id] = +player.finishT.toFixed(2); saveBest(); if (window.HOUSE_BESTS) HOUSE_BESTS.record('racer', 'race:' + T.id, 'lap', best[T.id], T.name); }
    if (!auto && r === 0) if (window.HOUSE_BESTS) HOUSE_BESTS.record('racer', 'win', 'event', 1, T.name);   // for the friends' letters
    MUSIC.hush();   // music: the fanfare has the finish to itself
  }
  const KIND = ["First place! What a drive!", "So close! A lovely second place.", "Third! Onto the podium you go.", "What a race! Fourth place.",
    "Lovely driving! Fifth place.", "Sixth, and every lap a joy.", "Seventh! The garden enjoyed the show.", "Eighth, with style! Fancy another go?"];
  function showResults() {
    if (state === "results") return;
    state = "results"; SND.engineOff(); SND.driftOff();
    const est = (k) => k.finished ? k.finishT : raceT + (raceLen() - k.d) / Math.max(K.max * 0.8, k.speed);
    const order = karts.slice().sort((a, b) => est(a) - est(b)), me = order.indexOf(player);
    const fmt = fmtTime;
    if (cupRaceDone(order)) return;   // Grand Prix: the cup's standings card instead (js/cup.js)
    $("resLine").textContent = KIND[me];
    $("podium").innerHTML = [1, 0, 2].map((i) => { const k = order[i]; return `<div class="step s${i + 1}${k.isPlayer ? " me" : ""}"><div class="face">${FACE[k.f.id] || ""}</div><div class="blk">${ORD[i]}</div></div>`; }).join("");
    $("resList").innerHTML = order.map((k, i) => `<li class="${k.isPlayer ? "me" : ""}"><b>${ORD[i]}</b><span class="mini">${FACE[k.f.id] || ""}</span><span class="nm">${k.f.name}${k.isPlayer ? " (you)" : ""}</span><span class="tm">${fmt(est(k))}</span></li>`).join("");
    const bt = best[T.id];
    $("resSweets").textContent = `${TREASURES.count(player.sweets, TRZ)} collected` + (bt ? ` · ${T.name} best: ${fmtTime(bt)}${finishRace.newBest ? " (a new best!)" : ""}` : "");
    if (window.HOUSE_BOARD) HOUSE_BOARD.button($("resSweets"), T.id);   // the app's Leaderboard button (house/js/leaderboard.js)
    show("results");
    MUSIC.results();   // music: the podium jingle
  }
  function pause(on) {
    if (state !== "race" && state !== "count" && state !== "finish") return;
    paused = on; show(on ? "pauseCard" : null); letGo();
    if (on) { SND.engineOff(); SND.driftOff(); }
    MUSIC.pause(on);   // music: rests while paused
  }
  function togglePause() { pause(!paused); }
  $("pauseBtn").addEventListener("click", () => pause(true));
  $("goOn").addEventListener("click", () => { autoPaused = false; pause(false); });
  $("straight").addEventListener("click", () => { calibrate(); pause(false); banner("Straightened up!", 1.2); });
  $("again").addEventListener("click", () => startRace());
  $("toMenu").addEventListener("click", () => { if (cupOn()) { window.CUP.askQuit("pauseCard"); return; } state = "menu"; paused = false; SND.engineOff(); openMenu(); });
  $("resAgain").addEventListener("click", () => startRace());
  $("resMenu").addEventListener("click", () => { state = "menu"; openMenu(); });
  $("results").addEventListener("click", (e) => { if (e.target === $("results")) { /* tapping outside the card does nothing */ } });
  $("pauseCard").querySelectorAll("[data-steer]").forEach((b) => b.addEventListener("click", () => { opts.steer = b.dataset.steer; save(); syncSteerUI(); if (opts.steer === "tilt") { askTilt(); calibrate(); } }));
  $("snd").addEventListener("change", (e) => { opts.sound = e.target.checked; SND.on = opts.sound; save(); });
  $("snd2").addEventListener("change", (e) => { opts.sound = e.target.checked; SND.on = opts.sound; save(); $("snd").checked = opts.sound; });
  $("helpBtn").addEventListener("click", () => { const d = $("help"), h = $("helpTitle"); d.showModal(); if (h) { h.tabIndex = -1; h.style.outline = "none"; h.focus({ preventScroll: true }); } d.scrollTop = 0; });
  function syncSteerUI() {
    document.body.dataset.steer = opts.steer; document.body.dataset.device = coarse ? "touch" : "desk";
    document.querySelectorAll("[data-steer]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.steer === opts.steer)));
    document.querySelectorAll("[data-sens]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.sens === opts.sens)));
    document.querySelectorAll("[data-own]").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.own === "1") === opts.own)));
    $("snd").checked = $("snd2").checked = opts.sound !== false;
    $("steerHint").textContent = opts.steer === "tilt" ? "Tilt to steer, hold the right side to drift" : opts.steer === "touch" ? "Hold a side to steer" : "Arrows steer, Space drifts";
  }
  // the menu: pick a friend, their own kart or a town kart, and how to steer
  function openMenu() {
    state = "menu"; show("menu"); $("banner").className = "banner";
    MUSIC.menu();   // music: the menu tune
    const grid = $("pick");
    grid.innerHTML = FRIENDS.map((f) => `<button class="pal" data-id="${f.id}" aria-pressed="${f.id === opts.pick}"><span class="face">${FACE[f.id] || ""}</span><span class="nm">${f.name}</span></button>`).join("");
    grid.querySelectorAll(".pal").forEach((b) => b.addEventListener("click", () => { opts.pick = b.dataset.id; save(); grid.querySelectorAll(".pal").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); preview(); }));
    const on = grid.querySelector('[aria-pressed="true"]'); if (on && on.scrollIntoView) on.scrollIntoView({ block: "nearest" });
    syncSteerUI(); preview();
    if (window.CUP) CUP.menu();   // the Grand Prix trophies on the racers (js/cup.js)
  }
  function preview() {
    const f = FRIENDS.find((x) => x.id === opts.pick) || FRIENDS[0], c = $("preview"), pg = c.getContext("2d");
    const k = A.kart(BACK[f.id], f, opts.own, 0);
    pg.clearRect(0, 0, c.width, c.height); pg.drawImage(k, (c.width - c.height * A.KW / A.KH) / 2, 0, c.height * A.KW / A.KH, c.height);
    $("kartName").textContent = opts.own ? `${f.name}'s ${f.kart}` : `${f.name}'s town kart`;
  }
  document.querySelectorAll("#menu [data-own]").forEach((b) => b.addEventListener("click", () => { opts.own = b.dataset.own === "1"; save(); syncSteerUI(); preview(); }));
  document.querySelectorAll("#menu [data-steer]").forEach((b) => b.addEventListener("click", () => { opts.steer = b.dataset.steer; save(); syncSteerUI(); }));
  document.querySelectorAll("[data-sens]").forEach((b) => b.addEventListener("click", () => { opts.sens = b.dataset.sens; save(); syncSteerUI(); }));
  $("goBtn").addEventListener("click", () => (window.CUP ? CUP.modes() : openTracks()));   // Grand Prix or Single Race (js/cup.js)
  // the track picker (Single Race): a card for each track with its little picture, its name and your best time
  function openTracks() {
    show("tracks");
    $("trackList").innerHTML = TRACKS.filter((tr) => !(tr.test || tr.preview) || Q.get("track") === tr.id).map((tr) =>   // a test track (tr.test or tr.preview) shows only when asked for by ?track=
      `<button class="trk" data-id="${tr.id}" aria-pressed="${tr.id === opts.track}">` +
      `<span class="pic">${CARD[tr.id] ? `<img alt="" src="${CARD[tr.id]}" width="500" height="280" decoding="async">` : ""}</span><span class="tn">${tr.name}</span>` +
      `<span class="tb">${tr.blurb || ""}</span><span class="tt">${best[tr.id] ? "Best " + fmtTime(best[tr.id]) : "No time yet"}</span></button>`).join("");
    $("trackList").querySelectorAll(".trk").forEach((b) => b.addEventListener("click", () => { opts.track = b.dataset.id; save(); startRace(); }));
    $("trackList").querySelectorAll(".trk .pic img").forEach((im) => im.addEventListener("error", () => {
      const id = im.closest(".trk").dataset.id, url = sketchCard(id);
      if (url) im.src = url; else im.remove();
    }, { once: true }));
    const cur = $("trackList").querySelector('[aria-pressed="true"]'); if (cur && !coarse) cur.focus();
  }
  $("trBack").addEventListener("click", () => (window.CUP ? CUP.modes() : openMenu()));
  // ---------- the Item Guide: a card on the "How shall we race?" screen opens a page with every item, its picture and one
  // plain line on what it does. Until it's been opened once, its card wears a little "New? See the items" tag ----------
  function guideTag() { const t = $("mdGuideNew"); if (t) t.hidden = !!opts.guideSeen; const p = $("mdGuidePic"); if (p && itemIcons.pie && !p.firstChild) p.innerHTML = `<img alt="" src="${itemIcons.pie}">`; }
  function openGuide() {
    const row = (icon, name, tip) => `<li><span class="ig-pic"><img alt="" src="${icon}"></span><span class="ig-tx"><b>${name}</b><span>${tip}</span></span></li>`;
    $("igList").innerHTML = row(itemIcons.parcel, "Item parcel", "Drive through one for a surprise item. It spins in the Item button, then tap Item to use it.") +
      ITEM_KEYS.map((k) => row(itemIcons[k], ITEMS[k].name, ITEMS[k].tip)).join("");
    show("itemGuide"); $("itemGuide").scrollTop = 0;
    if (!opts.guideSeen) { opts.guideSeen = true; save(); guideTag(); }
    if (!coarse) $("igBack").focus();
  }
  const closeGuide = () => (window.CUP ? CUP.modes() : openMenu());
  $("mdGuide").addEventListener("click", openGuide);
  $("igBack").addEventListener("click", closeGuide);
  $("igDone").addEventListener("click", closeGuide);
  $("itemGuide").addEventListener("click", (e) => { if (e.target === $("itemGuide")) closeGuide(); });   // a tap on the backdrop closes it
  addEventListener("keydown", (e) => { if (e.code === "Escape" && document.body.dataset.screen === "itemGuide") closeGuide(); });

  // ---------- Grand Prix hooks: js/cup.js runs the cup (menu, standings, podium); these are all it needs from here ----------
  const cupOn = () => !!(window.CUP && CUP.active());
  const cupRivals = (me) => (cupOn() ? CUP.rivals(me, FRIENDS) : null);
  const cupRaceDone = (order) => {
    if (!cupOn()) return false;
    SND.engineOff(); SND.driftOff();
    CUP.raceDone(order.map((k) => ({ id: k.f.id, name: k.f.name, me: k.isPlayer })), T);
    return true;
  };
  const cupApi = {
    face: (id) => FACE[id] || "", friends: () => FRIENDS, pick: () => opts.pick, tracks: () => TRACKS, ORD,
    card: (id) => CARD[id] || "", show, openMenu, openTracks,
    race(id) { opts.track = id; startRace(); },   // a cup race: the track is the cup's, not saved as your Single Race pick
    toMenu() { state = "menu"; paused = false; SND.engineOff(); SND.driftOff(); openMenu(); },
    idle() { state = "menu"; },   // the podium covers the whole screen: no need to keep drawing the road under it
  };

  // ---------- the loop: fixed 1/60 s steps, drawn every frame ----------
  let last = 0, acc = 0, perfN = 0, perfSum = 0, due = 0, pauseDrawn = false;
  const FRAME_MS = 1000 / 60;
  const realNow = performance.now.bind(performance), sceneClock = { held: 0, at: 0 };
  const sceneNow = () => realNow() - sceneClock.held - (sceneClock.at ? realNow() - sceneClock.at : 0);
  frame.n = 0;
  const api = { manual: false, stats: { got: 0, ow: 0 } };
  function frame(now) {
    requestAnimationFrame(frame);
    if (api.manual) return;
    // (the heat pass, 2026-12-27) no more than 60 drawn frames a second, also on a 90 or 120 Hz screen: the race runs
    // in fixed 1/60 s steps anyway, so the extra frames only warmed the phone. A frame that comes early waits for the next.
    if (now < due - 3) return;
    due = Math.max(due, now - FRAME_MS) + FRAME_MS;
    const t0 = performance.now();
    if (!last) last = now; let dt = (now - last) / 1000; last = now; dt = Math.min(dt, 0.1);
    if ((++frame.n & 31) === 0) fit();   // cheap: re-measure now and then, also on the menus and the results
    if (state === "menu") padGrid();
    if (state === "menu" || state === "results" || !player) { if (player && state === "results") render(); return; }
    if (!paused) { acc += dt; let n = 0; while (acc >= DT && n++ < 6) { step(); acc -= DT; } if (n >= 6) acc = 0; }
    // paused: the whole view holds still. The scenery files animate from performance.now() (clouds, sails, water,
    // critters), so while the road is drawn they read a clock that stops whenever the race is paused (Jaime, 2026-12-25)
    if (paused && !sceneClock.at) sceneClock.at = realNow(); else if (!paused && sceneClock.at) { sceneClock.held += realNow() - sceneClock.at; sceneClock.at = 0; }
    // a paused race holds still: it's drawn once (and again if the screen changes size), not 60 times a second
    if (!paused) pauseDrawn = false;
    if (!paused || !pauseDrawn) {
      performance.now = sceneNow;
      try { render(); } finally { performance.now = realNow; }
      if (paused) pauseDrawn = true;
    }
    engineSound();
    // quiet fallback for a slow phone: less sharpness if frames keep running long
    perfSum += performance.now() - t0; perfN++;
    if (perfN === 120) { if (perfSum / perfN > 13 && dprCap > 1) { dprCap = 1; fit(); } perfN = 0; perfSum = 0; }
  }
  // iPad: the menu floats over the start line. The karts are put on the grid (no race starts: the state stays "menu",
  // nothing steps) and the scene is drawn once, again only when the screen, the driver or the kart changes. A world
  // whose pictures aren't baked yet shows the Windmill Garden instead (iPad wave 1, 2026-12-31). Phones: as before.
  const PAD = window.matchMedia("(min-width: 700px) and (min-height: 700px)");
  let gridKey = "";
  function padGrid() {
    const on = document.body.dataset.screen === "menu";   // phones too since the phone menus pass (2026-12-31)
    document.body.classList.toggle("pad-grid", on && PAD.matches); document.body.classList.toggle("phone-grid", on && !PAD.matches);
    if (!on) { gridKey = ""; return; }
    const ready = (th) => (th && WORLD_BAKE[th] && window[WORLD_BAKE[th]] ? th : null) === loadedTheme;
    if (!ready(T.theme)) setTrack("garden");
    const key = [W, H, DPR, T.id, opts.pick, opts.own].join();
    if (key === gridKey) return;
    gridKey = key;
    const keep = nextOrder, track = opts.track;
    opts.track = T.id;
    try { setupRace(); performance.now = sceneNow; render(); } catch (e) { /* the plain menu, as before */ } finally { performance.now = realNow; opts.track = track; nextOrder = keep; }
  }
  function engineSound() {
    if (paused || state === "menu" || state === "results") return;
    SND.engine(Math.abs(player.speed) / K.max, player.boostT > 0);
    if (SND.deck) SND.deck(!!T.at(player.z).deck && !blimp, Math.abs(player.speed) / K.max);   // the boardwalk's wooden clatter
  }

  // test hooks for the robot (and the GIF): ?auto drives you round by itself
  Object.defineProperty(api, "state", { get: () => state });
  Object.defineProperty(api, "auto", { get: () => auto, set: (v) => { auto = !!v; } });
  Object.assign(api, {
    steps(n) { for (let i = 0; i < n; i++) step(); render(); },
    start() { startRace(true); },
    info() { return { state, raceT, place: player ? rank(player) + 1 : 0, lap: player ? stageOf(player.d) + 1 : 0, laps: lapsOf(), raceLen: raceLen(), speed: player ? player.speed / K.max : 0, item: player && player.item, sweets: player && player.sweets, karts: karts.map((k) => ({ id: k.f.id, d: Math.round(k.d), x: +k.x.toFixed(2), hit: k.hit && k.hit.kind })) }; },
    drift() { return player ? { on: player.drift.on, dir: player.drift.dir, stars: player.drift.stars, hop: player.drift.hop, held: !!player.held, latch: !!player.latch, steer: readSteerPeek(), x: player.x, speed: player.speed / K.max } : null; },
    tilt, inp, calibrate: () => calibrate(),
    hitMe(kind) { if (player) hitKart(player, kind || "pie", karts.find((k) => !k.isPlayer)); },
    hitKart(i, kind) { const k = karts[i]; if (k) hitKart(k, kind || "pie", player); },
    dozeMe() { if (player) doze(player); },
    dozeKart(i) { const k = karts[i]; if (k) doze(k); },
    jellyAhead(dd) { if (player) shots.push({ kind: "jelly", owner: karts[1], d: player.d + (dd || 2600), x: player.x, t: 2, h: 0 }); },
    give(it, spin) { if (player) { player.item = it; player.itemT = 0; if (spin) rollStart(it); else { roll = null; hud.rolling(false); hud.item(it); } } },
    blindMe() { if (player) { player.blind = null; blindKart(player); } },
    coverList: () => coverList(),   // [hamster] the Party Popper's cover layout (js/scenery-hamster.js: the seed splash)
    botUse(i, it) { const k = karts[i]; if (k && !k.isPlayer) { k.item = it; useItem(k); } },
    place(i, dd, x) { const k = karts[i]; if (k && player) { k.d = player.d + dd; if (x != null) k.x = x; k.z = mod(T.START * SEG + k.d, T.LEN); k.lastSeg = -1; } },
    fx: () => ({ fov: fovNow, roll: roll && { t: roll.t, n: roll.n }, cover: !!cover, cream: creamT, wfx: wfx.length, nameT }),
    openGuide: () => openGuide(),
    shots: () => shots, loose: () => loose,
    use() { if (player) useItem(player); },
    shape: () => ({ laps: lapsOf(), raceLen: raceLen(), unit: unitLen(), legs: T.legs ? T.legs.map((l) => ({ name: l.name, seg: l.seg })) : null, finish: T.legs ? T.FINISH : null }),   // the race's length (cup 7: laps per track, journeys)
    K, karts: () => karts, player: () => player, parcels: () => T.parcels, SEG, TRACKS, best: () => best,
    track(id) { opts.track = id; setTrack(id); },
    cup: cupApi,
  });
  Object.defineProperty(api, "T", { get: () => T });
  window.__racer = api;

  // ---------- start up ----------
  async function boot() {
    fit(true); show("loading");
    try { await Promise.race([document.fonts.load("600 40px Fredoka"), new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* the art falls back to a system font */ }
    await bakeScenery();
    ITEM_KEYS.forEach((k) => { itemIcons[k] = SP[k][0].toDataURL(); });
    itemIcons.parcel = SP.parcel[0].toDataURL();
    guideTag();
    await loadClose();
    // one friend at a time with a breath between (all at once ran as one long stretch with no frame: 4 s on a slow phone)
    for (const f of FRIENDS) { await loadFriend(f); await breathe(); }
    await loadBlimp(); await breathe();
    $("snd").checked = opts.sound !== false;
    refitSoon();   // the phone may have turned while the karts were warming up (the bake holds the page up)
    requestAnimationFrame(frame);
    if (Q.get("track")) opts.track = Q.get("track");
    // the pictures borrowed from other games (js/tieins.js) are only needed on the road: fetched once the menu is up
    // (about 3 s sooner to the menu on a slow phone); a race waits for them in raceReady if they're not in yet
    tiesReady = window.TIEINS ? new Promise((r) => setTimeout(r, 0)).then(() => TIEINS.load(SP, WORLD_W)).catch(() => {}) : Promise.resolve();
    if (Q.has("demo")) { startRace(); return; }
    openMenu();
  }
  boot();
})();
