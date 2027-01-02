/* Cozy Arcade Museum: the page (museum.html). App only: js/museum-gate.js has already sent everyone else to the town.
 *
 * Views, by the address's #: "" the entrance hall; #aquarium, #cafe, #bugzoo, #lounge a room (the Jazz Lounge has no
 * collection: its band plays, a tap on a friend is their solo and the gold bar picks the song); #aquarium/all (and so on) that
 * room's collection menu, a scrolling grid. Tapping anything on show opens its plaque card; tapping a portrait
 * opens that person's credits card. Arrows on a card step through the set; swiping is never needed.
 *
 * Reads (never writes) fins-frosting-v1 and beetlematch.v1 through museum-data.js, which also holds the
 * secret-tier rule. Of its own it stores only which playthings have been tried (cozy.museum.found) and which rooms
 * have shown their one-time tip (cozy.museum.tips). The café's guest, the friend serving, the drink and the treat are a
 * new draw on every visit. The aquarium (the dive, update 2) is drawn by js/museum-aqua.js and lives in
 * js/museum-aqua-life.js: here it only opens and closes, and hands over its taps. Under its deep shelf the aquarium goes on
 * down with the deep-sea friends found in Trench Lights (MUSEUM_DATA.shown("deep"), drawn by MUSEUM_DEEP): the room's
 * list is the sea friends, then the deep-sea friends, and its count line gives both. */
(function () {
  "use strict";
  const G = window.COZY_MUSEUM || { on: false, q: "" };
  if (!G.on) return;   // the gate is already sending this visitor to the town
  const D = window.MUSEUM_DATA, A = window.MUSEUM_ART, F = window.MUSEUM_FISH, DP = window.MUSEUM_DEEP;
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const buzz = (k) => { try { if (window.cozyHaptic) window.cozyHaptic(k); } catch (x) { /* fine */ } };

  // ---------- the three rooms ----------
  const ROOMS = {
    aquarium: { kind: "fish", name: "Aquarium", things: "sea friends", plaque: "Sea friends", game: "Two by Two", hint: "Tap a sea friend for its plaque. Tap or hold the water, and try the chest too." },
    cafe: { kind: "cupcake", name: "Café", things: "cupcakes", plaque: "The cupcake menu", game: "Two by Two", hint: "Tap a cupcake for its plaque. Try the bell, the jar, the cup, the plate and the window." },
    bugzoo: { kind: "beetle", name: "Bug Zoo", things: "beetles", plaque: "The beetle book", game: "Beetle Match", hint: "Tap a beetle for its plaque. Tap or hold anywhere else and see what happens." },
  };
  ROOMS.lounge = { kind: null, name: "Jazz Lounge", sub: "the house band, live", hint: "During the house tunes, tap a friend for a solo. Tap Next for another song: every song you've played in Jazz Jam can be requested too." };
  // the Dinosaur Hall (2026-12-27): Strata's six hall dinosaurs, in a tall gallery (js/museum-dino.js)
  ROOMS.dinohall = { kind: "fossil", name: "Dinosaur Hall", things: "creatures", plaque: "The fossil book", game: "Strata", hint: "Tap a plate or a find for its plaque, and a finished skeleton to see it dance." };
  // the Conservatory (2026-12-30): the house's plant drawings in a tall glasshouse (js/museum-conservatory.js). The five
  // plant games fill ONE shared plant book (plants.found, house/js/plant-reward.js); a plant not grown yet is a seed
  ROOMS.conservatory = { kind: "plant", name: "Conservatory", things: "plants", plaque: "The plant book", game: "the plant games", hint: "Tap a plant for its plaque." };
  const CV = window.MUSEUM_CONS;
  const ORDER = ["aquarium", "cafe", "bugzoo"];   // the collections (the Jazz Lounge's card comes after them)
  // the Bug Zoo's giant tree (update 2): js/museum-bugzoo.js runs the room (the old zoo below stays as its fallback)
  const BZ = window.MUSEUM_BUGZOO;
  const L = window.MUSEUM_LOUNGE;
  // the café's patisserie, Pudding & Co. (js/museum-patisserie.js): the game's cakes, through the café's archway
  const PAT = window.MUSEUM_PAT, patOn = () => !!(PAT && PAT.on());
  let CF = A.CAFE;   // the café's layout in use: A.CAFE (short, with the window) or A.CAFE_T (tall, the vitrine on the back wall)

  // Two by Two's own cupcake drawings (its stickers.js). If that file is missing, the cupcakes simply have no picture.
  const CAKE_URL = [];
  const cakeUrl = (i) => {
    if (CAKE_URL[i] === undefined) { try { CAKE_URL[i] = window.FF_STICKERS.cupcake[i]() || ""; } catch (e) { CAKE_URL[i] = ""; } }
    return CAKE_URL[i];
  };
  const artOf = (kind, it) => it.deep ? (DP ? DP.draw(it.id, { mini: it.size === "long" }) : "<svg viewBox=\"0 0 10 10\"></svg>") : kind === "fish" ? F.draw(it.id)
    : kind === "cupcake" ? (cakeUrl(it.tier - 1) ? `<img src="${cakeUrl(it.tier - 1)}" alt="">` : "<svg viewBox=\"0 0 10 10\"></svg>")
    : kind === "fossil" ? fossilArt(it.id, !it.found)
    : kind === "plant" ? (CV ? CV.art(it.id, !it.big).replace("<img ", `<img class="cv-art" `) : "<svg viewBox=\"0 0 10 10\"></svg>")
    : `<img src="${esc(it.img)}" alt="" loading="lazy" decoding="async">`;
  function fossilArt(id, ghost) { try { return window.FOSSIL_ART ? window.FOSSIL_ART.find(id, { ghost }).replace(/^<svg /, ghost ? '<svg class="mu-ghost mu-fos" ' : '<svg class="mu-fos" ') : "<svg viewBox=\"0 0 10 10\"></svg>"; } catch (e) { return "<svg viewBox=\"0 0 10 10\"></svg>"; } }
  // ---------- the entrance statues' counts ----------
  // Each statue adds up EVERY collection on show in its room (2027-01-02, Jaime: the café's said "Cupcakes 11 of 11" and
  // forgot the cakes and the tarts). A new collection in a room goes in PART and in its room's STATUE_SUMS line:
  // tools/check_collect.py FAILS a museum collection (a MUSEUM_DATA kind, or a museum-*.js module with a count()) that
  // no statue counts.
  const NONE = { got: 0, of: 0 };
  const PART = {
    fish: () => D.count("fish"), deep: () => D.count("deep"),   // the aquarium: Two by Two's sea friends and Trench Lights
    cupcake: () => D.count("cupcake"),   // the café: Two by Two's cupcakes, Pudding & Co.'s cakes, Tartlet's tarts
    cakes: () => patOn() ? { got: PAT.count().got, of: PAT.count().of } : NONE,
    tarts: () => patOn() ? { got: PAT.count().tarts, of: PAT.count().tartsOf } : NONE,
    plant: () => D.count("plant"), clovers: () => window.MUSEUM_CLOVERS ? window.MUSEUM_CLOVERS.count() : NONE,   // the Conservatory and its Herbarium
    beetle: () => D.count("beetle"), fossil: () => D.count("fossil"),
  };
  const STATUE_SUMS = { fish: ["fish", "deep"], pastry: ["cupcake", "cakes", "tarts"], plant: ["plant", "clovers"], beetle: ["beetle"], fossil: ["fossil"] };
  const statueCount = (k) => STATUE_SUMS[k].reduce((a, p) => { let c = NONE; try { c = PART[p]() || NONE; } catch (e) { /* not loaded: nothing */ } return { got: a.got + c.got, of: a.of + c.of }; }, { got: 0, of: 0 });
  const countLine = (room) => { const c = D.count(ROOMS[room].kind);
    if (room === "conservatory") { const p = statueCount("plant"); return D.collection && D.collection() ? `${c.of} plants on show` : `${p.got} of ${p.of} grown`; }
    if (room === "aquarium") { const d = D.count("deep"); if (d.of) return `${c.got + d.got} of ${c.of + d.of} sea friends`; }
    return `${c.got} of ${c.of} ${ROOMS[room].things}`; };
  // the room's whole list: the aquarium shows the Trench Lights friends under its sea friends
  const roomList = (id) => id === "aquarium" ? D.shown("fish").concat(D.shown("deep")) : D.shown(ROOMS[id].kind);

  // a thing not found yet, in a scene: its shape in one flat colour (no "?" here; the book and the card keep theirs)
  const urlOf = (kind, it) => kind === "fish" ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(F.draw(it.id).replace(/^<svg(?![^>]*xmlns)/, '<svg xmlns="http://www.w3.org/2000/svg"'))
    : kind === "cupcake" ? cakeUrl(it.tier - 1) : it.img;
  const shape = (kind, it, colour) => { const u = String(urlOf(kind, it) || "").replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29");
    return `<span class="mu-sil" style="background-color:${colour};-webkit-mask-image:url('${esc(u)}');mask-image:url('${esc(u)}')"><img src="${esc(u)}" alt=""></span>`; };
  const SHADE = { fish: "#7fb4cf", cupcake: "#e2c9a4", leaf: "#3f8558", bark: "#7a5038" };

  // ---------- the café's people (a new draw every visit): a guest at the table and a second friend serving, both
  // dressed in their closet outfits by the closet's own code ----------
  const drink = A.DRINKS[(/[?&]drink=(\d)/.exec(location.search) || [])[1]] || pick(A.DRINKS), treat = pick(A.TREATS);   // ?drink=0..3 picks the drink, for checking
  let guest = null, server = null;   // { id, name } once the closet's drawings have loaded
  function friendSvg(who, box) {
    const V = window.COZY_VISIT; if (!who || !V) return "";
    let s = null; try { s = V.drawFriend(who.id, { viewBox: "-50 -40 300 290" }); } catch (e) { s = null; }
    if (typeof s !== "string" || !/^\s*<svg[\s>]/.test(s)) return "";
    return s.replace(/^\s*<svg/, `<svg x="${box.x.toFixed(1)}" y="${box.y.toFixed(1)}" width="${box.w.toFixed(1)}" height="${box.h.toFixed(1)}"`);
  }
  // where a friend's mouth is in the scene. MOUTH: the middle of each friend's drawn mouth, [x, y] in their own
  // drawing's units (read off each drawing in the Dress-Up Closet's cast; they all smile on the centre line). A friend
  // not listed falls back to a little under the middle of the closet's head circle.
  const MOUTH = { tumble: [100, 129], capy: [100, 132], baba: [100, 132], skunky: [100, 129], leelee: [100, 135], jingles: [100, 132], daisy: [100, 128], mabel: [100, 128], snowball: [100, 133],
    hazel: [100, 129], lion: [100, 133], pepper: [100, 130], lenteja: [100, 127], pip: [100, 128], luigi: [100, 128], cheese: [100, 131], gator: [100, 133], camel: [100, 133], blueberry: [100, 154], typhoon: [100, 140] };
  function mouthOf(id, box) {
    let m = MOUTH[id];
    if (!m) { const V = window.COZY_VISIT; let h = null; try { h = V && V.faceBox(id); } catch (e) { h = null; }
      const v = typeof h === "string" ? h.trim().split(/[\s,]+/).map(Number) : null; if (!v || v.length < 4 || v.some(isNaN)) return null; m = [v[0] + v[2] / 2, v[1] + v[3] * .66]; }
    const k = box.w / 300;
    return [box.x + (m[0] + 50) * k, box.y + (m[1] + 40) * k];
  }
  function seatGuest() {
    const c = $("muCafeGuest"); if (c) c.innerHTML = friendSvg(guest, A.stand(...CF.guest));
    const b = $("muCafeServer"); if (b) b.innerHTML = friendSvg(server, A.stand(...CF.server));
    const d = $("muCafeDrink"); if (d) { d.classList.toggle("mu-sip", !!guest); const m = guest && mouthOf(guest.id, A.stand(...CF.guest));
      // the drink's sip point (its straw tip, or the rim on the guest's side) is carried to the guest's mouth, and the
      // drink tips towards them about that point. Units: the table's own (the drink sits at 21,-4 on it, at .7 size).
      if (m && drink && drink.sip) { const [tx, ty, k] = CF.table, ax = 21 + .7 * drink.sip[0], ay = -4 + .7 * drink.sip[1];
        d.style.transformBox = "view-box"; d.style.transformOrigin = `${ax.toFixed(1)}px ${ay.toFixed(1)}px`;
        d.style.setProperty("--sx", ((m[0] - tx) / k - ax).toFixed(1) + "px"); d.style.setProperty("--sy", ((m[1] - ty) / k - ay).toFixed(1) + "px"); d.style.setProperty("--sr", drink.sip[2] + "deg"); } }
    const sc = $("mu-scene"); if (sc && route.room === "cafe" && guest) sc.setAttribute("aria-label", `The café. ${guest.name} is in today, with ${drink.name} and ${treat.name}.${server ? ` ${server.name} is behind the counter.` : ""}`);
    if (sc && route.room === "cafe" && guest && !meal) startMeal(sc);   // the guest may arrive after the room is drawn
  }
  const addScript = (src, then) => { const s = document.createElement("script"); s.src = src; s.async = true; s.onload = then; document.head.appendChild(s); };
  function loadGuest() {
    addScript("../dress-up/js/visit.js", () => {
      const V = window.COZY_VISIT; if (!V || typeof V.drawFriend !== "function") return;
      Promise.resolve(V.ready).then(() => {
        const cast = (V.friends() || []).filter((f) => f && typeof f.id === "string");
        if (!cast.length) return;
        castReady = true; if (route.room === "lounge" && !route.all) drawRoom();   // the band can take the stage
        server = cast.find((f) => f.id === "rosie") || null;   // Rosie the teapot keeps the café: always her behind the counter
        const want = (/[?&]guest=([\w-]+)/.exec(location.search) || [])[1];   // ?guest=<id> seats one friend, for checking sizes
        const others = cast.filter((f) => !server || f.id !== server.id); guest = others.find((f) => f.id === want) || pick(others) || null;
        seatGuest();
      }).catch(() => { /* the table stays set, with nobody at it */ });
    });
  }
  // real cookies from Cookie Box for the jar and a Cake Stacks cake for under the dome: those games' own drawings,
  // shrunk (outlines kept bold enough to read). If either file is missing, the plain drawn ones stay.
  // every cookie is drawn by Cookie Box's own cookies.js (Art.design): its menu cookies, plus the yellow star and the
  // blue flower, which Jaime is bringing back into the game
  const JAR = [["chocChip", -11, -9], ["pinkLace-heart", 9, -10], ["mintFlower", -1, -20], ["chocDip-teddy", -12, -31], ["twinkleStar", 10, -32], ["jamSwirl", -1, -38]];
  const SHOWER = ["jamSwirl", "twinkleStar", "mintFlower", "pinkLace-heart", "chocChip", "chocDip-teddy", "pinwheel", "sprinkle-scallop", "chocStripe-flower", "cocoaTeddy"];
  let treats = { jar: "", cake: "" };
  function fillTreats() {
    const j = $("muJar"); if (j && treats.jar) j.innerHTML = treats.jar;
    const c = $("muDomeCake"); if (c && treats.cake) c.innerHTML = treats.cake;
  }
  function loadTreats() {
    addScript("../cookie-box/js/cookies.js", () => { try {
      /* global Art */ const CB = typeof Art !== "undefined" ? Art : null; if (!CB || typeof CB.design !== "function") return;
      treats.jar = JAR.map(([key, x, y]) => { const s = CB.design(key, 17); if (typeof s !== "string" || !/^<svg/.test(s)) throw new Error("no cookie");
        return s.replace(/ width="[^"]*" height="[^"]*"/, "").replace(/^<svg/, `<svg x="${x - 8.5}" y="${y - 8.5}" width="17" height="17"`).replace('stroke-width="3.4"', 'stroke-width="12.5"'); }).join("");   // the outline thickened for this small size; the shapes are untouched
      treats.shower = SHOWER.map((key) => CB.design(key, 40)).filter((x) => typeof x === "string" && /^<svg/.test(x)).map((x) => x.replace('stroke-width="3.4"', 'stroke-width="8"'));
      fillTreats(); } catch (e) { treats.jar = ""; } });
    addScript("../cake-stacks/js/art.js", () => { try {
      const s = window.ART && typeof window.ART.cake === "function" ? window.ART.cake(3, 4) : ""; if (typeof s !== "string" || !/^<svg/.test(s)) return;
      treats.cake = s.replace(/^<svg/, `<svg x="-28" y="-60.4" width="56" height="56"`); fillTreats(); } catch (e) { treats.cake = ""; } });
  }

  // every cupcake stands by its paper cup: all the cups one width, every cup's foot on the shelf, toppings free to
  // rise. Each drawing is measured once (the lowest painted row is the cup's foot; the cup's width is read just above it).
  // A tall one (the birthday cupcake's candle) is shrunk to keep a little headroom under the shelf above: its drawn
  // height is at most CUP_H of the compartment (the case sets --cell, a compartment's width over its height). The tall
  // café's compartments are tall enough (12-31) that none is shrunk: all eleven stand at the one cup width.
  const CUP = [], CUP_W = .57, CUP0 = { w: 1.36, drop: .13 }, cupH = () => CF.cupH || .86;
  const cupStyle = (i) => { const c = CUP[i] || CUP0; return `width:${c.h ? `min(${(100 * c.w).toFixed(1)}%, calc(${(100 * cupH() / c.h).toFixed(1)}% / var(--cell, 1)))` : (100 * c.w).toFixed(1) + "%"};transform:translate(-50%,${(100 * c.drop).toFixed(1)}%)`; };
  function measureCups(n) {
    for (let t = 0; t < n; t++) { const url = cakeUrl(t); if (!url || CUP[t] !== undefined) continue; CUP[t] = null;
      const im = new Image();
      im.onload = () => { try {
        const N = 228, cv = document.createElement("canvas"); cv.width = cv.height = N; const cx = cv.getContext("2d"); cx.drawImage(im, 0, 0, N, N);
        const d = cx.getImageData(0, 0, N, N).data, on = (x, y) => d[(y * N + x) * 4 + 3] > 128;
        let foot = -1; for (let y = N - 1; y >= 0 && foot < 0; y--) for (let x = 0; x < N; x++) if (on(x, y)) { foot = y; break; }
        if (foot < 20) return;
        let a = N, b = -1; for (let x = 0; x < N; x++) if (on(x, foot - 8)) { if (x < a) a = x; b = x; }
        if (b <= a) return;
        let top = 0; for (let y = 0; y < foot && !top; y++) for (let x = 0; x < N; x++) if (on(x, y)) { top = y || 1; break; }
        CUP[t] = { w: CUP_W / (((b - a + 1) / N) * 25 / 18), drop: (N - 1 - foot) / N, h: (foot - top + 1) / N };
        document.querySelectorAll(`.mu-case .mv[data-tier="${t}"]`).forEach((m) => { m.style.cssText = cupStyle(t); });
      } catch (e) { /* the usual size stays */ } };
      im.src = url; }
  }

  // ---------- soft sounds (the aquarium's feeding), each with its light buzz ----------
  // They share one audio context with the music (js/museum-music.js) and follow the same sound switch; the buzz
  // has its own switch in the app, so it comes first.
  const M = window.MUSEUM_MUSIC;
  const soundOn = () => !M || M.isOn();
  let ac = null;
  // going: a sound in a show a tap already started (the Dinosaur Hall's bones), so it may play once that tap's moment
  // has passed, as long as the sound is already awake
  function blip(kind, quiet, going) {
    if (!quiet) buzz("light");
    if (!soundOn()) return;
    try {
      if (navigator.userActivation && !navigator.userActivation.isActive && !(going && ac && ac.state === "running")) return;   // sound only ever follows a real tap
      ac = (M && M.ctx()) || ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = "sine";
      const [f0, f1, vol, len] = { ding: [1760, 1740, .06, .7], swish: [760, 240, .035, .3], scurry: [320, 560, .03, .14], gull: [1250, 820, .03, .22], creak: [150, 240, .05, .4], pop: [520, 980, .05, .09], tap: [420, 330, .05, .07], clack: [700, 300, .05, .06], chime: [1320, 1316, .1, .9], chime2: [1760, 1756, .08, 1], sip: [520, 700, .035, .2], drop: [640, 300, .07, .24], nib: [900, 1350, .04, .11], tick: [300, 260, .035, .05], gig: [820, 1180, .045, .1], munch: [260, 170, .045, .1], puff: [230, 140, .06, .45], shake: [320, 190, .05, .26], rain: [1500, 1000, .028, .6] }[kind] || [640, 300, .05, .2];
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len * .7); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .7);
    } catch (e) { /* no sound, no matter */ }
  }

  // ---------- routing ----------
  let route = { room: null, all: false };
  function parse() {
    const [r, sub] = location.hash.replace(/^#/, "").split("/");
    return ROOMS[r] ? { room: r, all: sub === "all" && !!ROOMS[r].kind } : { room: null, all: false };
  }
  const go = (hash) => { if (location.hash.replace(/^#/, "") === hash) show(); else location.hash = hash; };

  function header() {
    const r = route.room ? ROOMS[route.room] : null, back = $("mu-back");
    $("mu-back-ic").innerHTML = A.ICON.back + (r ? "" : A.ICON.town);
    $("mu-back-t").textContent = !r ? "Town" : route.all ? r.name : "Museum";
    back.setAttribute("href", !r ? "town.html" + G.q : "#" + (route.all ? route.room : ""));
    back.setAttribute("aria-label", !r ? "Back to the town" : route.all ? `Back to the ${r.name}` : "Back to the museum's hall");
    $("mu-h").textContent = !r ? "Museum" : route.all ? r.plaque : r.name; $("mu-h").classList.toggle("mu-h-long", route.room === "lounge" || (route.room === "conservatory" && !route.all)); $("mu-h").classList.toggle("mu-h-dino", route.room === "dinohall" && !route.all);
    $("mu-sub").textContent = !r ? "your collections, on show" : route.room === "cafe" && !route.all && patOn() ? (n => `${n} ${n === 1 ? "pastry" : "pastries"}`)(D.count("cupcake").got + PAT.count().got + PAT.count().tarts) : r.sub || countLine(route.room);
    const mk = $("mu-mark"); mk.innerHTML = A.ICON.museum;   // inside a room, the little museum is a way back to the hall
    if (r) { mk.removeAttribute("aria-hidden"); mk.setAttribute("role", "link"); mk.setAttribute("tabindex", "0"); mk.setAttribute("aria-label", "Back to the museum's hall"); mk.classList.add("mu-tap"); }
    else { mk.setAttribute("aria-hidden", "true"); mk.removeAttribute("role"); mk.removeAttribute("tabindex"); mk.removeAttribute("aria-label"); mk.classList.remove("mu-tap"); }
    document.title = r ? `${r.name}: Cozy Arcade Museum` : "Cozy Arcade Museum";
    soundButton();
  }
  // the sound switch: the music and the museum's little sounds together
  function soundButton() {
    const b = $("mu-snd"); if (!b) return;
    if (!M) { b.hidden = true; return; }
    const on = M.isOn(); b.innerHTML = on ? A.ICON.sound : A.ICON.soundOff;
    b.setAttribute("aria-pressed", on ? "true" : "false"); b.setAttribute("aria-label", on ? "Sound and music on. Tap to turn them off." : "Sound and music off. Tap to turn them on.");
  }

  // ---------- the entrance hall ----------
  function drawHall() {
    // each collection's count, for the statues (wood until complete, then gold) and the cards
    // every statue counts its whole room (STATUE_SUMS above), and turns gold only when all of it is found
    const cnt = {}, done = {}; Object.keys(STATUE_SUMS).forEach((k) => { const c = statueCount(k); cnt[k] = [c.got, c.of]; done[k] = c.of > 0 && c.got >= c.of; });
    const coll = !!(D.collection && D.collection()); if (coll) { cnt.plant = [null, cnt.plant[1]]; done.plant = false; }   // the Conservatory's own collection: a count, not "found", and no gold
    const fresh = !isTried("dinohall", "visit"), fc = cnt.fossil;
    // the Dinosaur Hall's wide card first, with a "New" tag until the first visit (as the Lounge's had)
    const skull = (() => { try { return window.FOSSIL_ART ? window.FOSSIL_ART.find("trex-skull") : ""; } catch (e) { return ""; } })();
    // (2026-12-30) the two wings side by side: the Conservatory (new) and the Dinosaur Hall, over the four room cards
    const cvNew = !isTried("conservatory", "visit"), pc = cnt.plant;
    // (2027-01-01) all six doors one style, in the arches' order: a picture badge, the name, the count line
    const newTag = (on) => on ? `<i class="mu-new" aria-hidden="true">New</i>` : "";
    const door = (id, cls, bg, pic, name, line, label, tag) => `<button type="button" class="mu-door-card mu-wing ${cls}" data-room="${id}"${label ? ` aria-label="${label}"` : ""}>
      <span class="pic" style="background:${bg}">${pic}</span><span class="tx"><b>${name}</b><small>${line}</small></span>${tag || ""}</button>`;
    const roomCard = (id) => door(id, "", { aquarium: "#cfeaf7", cafe: "#ffe9c4", bugzoo: "#dcefc4" }[id],
      { aquarium: F.draw("clownfish"), cafe: cakeUrl(1) ? `<img src="${cakeUrl(1)}" alt="">` : "", bugzoo: `<img src="../beetle-match/img/beetles/golden.svg" alt="">` }[id],
      ROOMS[id].name, id === "aquarium" ? `${cnt.fish[0]} of ${cnt.fish[1]}` : id === "cafe" ? `${cnt.pastry[0]} of ${cnt.pastry[1]}` : countLine(id).replace(/ of (\d+) .*/, " of $1"));
    $("mu-cards").innerHTML = roomCard("aquarium") + roomCard("cafe")
      + (CV ? door("conservatory", "mu-cons-card", "#cfe5d6", CV.thumb(), "Conservatory", coll ? `${pc[1]} plants` : `${pc[0]} of ${pc[1]}`,
        `Go into the Conservatory, ${coll ? `${pc[1]} plants` : `${pc[0]} of ${pc[1]} grown`}${cvNew ? ", new" : ""}`, newTag(cvNew)) : "")
      + roomCard("bugzoo")
      + door("dinohall", "mu-dino-card", "#f8e7c6", skull, "Dinosaur Hall", `${fc[0]} of ${fc[1]} found`,
        `Go into the Dinosaur Hall, ${fc[0]} of ${fc[1]} creatures found${fresh ? ", new" : ""}`, newTag(fresh))
      + (L ? door("lounge", "mu-jz-card", "#cdd3ee", L.thumb(), "Lounge", "live jazz",
        `Go into the Jazz Lounge${isTried("lounge", "visit") ? "" : ", new"}`, newTag(!isTried("lounge", "visit"))) : "");
    const layout = +((/[?&]entrance=(\d)/.exec(location.search) || [])[1] || 1);
    const hall = (/[?&]hall=([abc])/.exec(location.search) || [])[1];   // the entrance floor's arrangement, for comparing (museum-art.js)
    $("mu-hall-art").innerHTML = A.hall({ done, counts: cnt, end: hallEnd(), layout, hall });
  }
  // How far down the hall picture may go (in its own units) so it and the room buttons fit on the screen, above
  // the home bar. Only the floor gives way, down to a set least depth; below that (the smallest phones) the page
  // simply scrolls, as before.
  // the layout's own size (an iPhone app can keep innerWidth/innerHeight the old way round after a turn)
  const VW = () => document.documentElement.clientWidth || window.innerWidth, VH = () => document.documentElement.clientHeight || window.innerHeight;
  function hallEnd() {
    const H = A.HALL; if (!H) return 0;
    const art = $("mu-hall-art"), w = art.clientWidth; if (!w) return H.END;
    const top = art.getBoundingClientRect().top + window.scrollY, cards = $("mu-cards").offsetHeight;
    const pad = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
    const room = VH() - top - cards - pad - 6;   // 6: the picture's top and bottom lines
    return H.TOP + room * H.W / w;
  }
  let fitW = VW(), fitH = VH(), fitT = 0;
  addEventListener("resize", () => {   // a turn of the phone, or a new window size (not the toolbar sliding on a scroll)
    if (Math.abs(VW() - fitW) < 2 && Math.abs(VH() - fitH) < 120) return;
    fitW = VW(); fitH = VH(); clearTimeout(fitT);
    fitT = setTimeout(() => { if (!route.room && !card) { const y = window.scrollY; drawHall(); window.scrollTo(0, y); } }, 150);
  });

  // ---------- the rooms ----------
  // one thing on show, as a button over the scene: x, y, w in scene units (W wide, H tall)
  function item(it, i, x, y, w, W, H, o = {}) {
    return `<button type="button" class="mu-it${it.found ? "" : " locked"}${o.cls ? " " + o.cls : ""}" data-i="${i}" aria-label="${esc(it.found ? it.name : "Not found yet")}" style="left:${(100 * x / W).toFixed(2)}%;top:${(100 * y / H).toFixed(2)}%;width:${(100 * w / W).toFixed(2)}%">
      <span class="rot"${o.rot ? ` style="transform:rotate(${o.rot}deg)"` : ""}><span class="mv"${o.mv ? ` style="${o.mv}"` : ""}>${o.art}</span></span></button>`;
  }
  let list = [];   // what the open room shows, in the order the cards step through
  function drawRoom() {
    const id = route.room, R = ROOMS[id], sc = $("mu-scene");
    $("mu-room").className = "mu-view mu-room-" + id; $("mu-all").hidden = id === "lounge"; $("mu-jz").hidden = id !== "lounge";
    $("mu-jzplay").hidden = id !== "lounge" || (window.ARCADE_HIDDEN || []).includes("jazz-jam");
    if (!$("mu-jzgo").children.length) $("mu-jzgo").insertAdjacentHTML("beforeend", A.ICON.next);
    $("mu-chips").hidden = id !== "dinohall" && !(id === "bugzoo" && BZ) && !(id === "conservatory" && CV) && !(id === "cafe" && patOn()); $("mu-more").hidden = true;
    stopPat();
    if (id === "lounge") { list = []; $("mu-hint").textContent = R.hint; sc.setAttribute("role", "group"); drawLounge(sc); return; }
    list = roomList(id);
    const c = D.count(R.kind), full = c.of > 0 && c.got >= c.of, dc = id === "aquarium" ? D.count("deep") : { of: 0 };
    $("mu-room").className = "mu-view mu-room-" + id;
    const cvColl = id === "conservatory" && D.collection && D.collection();
    $("mu-all").innerHTML = cvColl ? `${A.ICON.plaque}<span class="t">${esc(R.plaque)}<small>${c.of} plants<i> in the Conservatory's own collection</i></small></span><span class="go">See all${A.ICON.next}</span>` : `${A.ICON.plaque}<span class="t">${esc(R.plaque)}<small>${dc.of ? `${c.got} of ${c.of}<i> in ${esc(R.game)}</i> · ${dc.got} of ${dc.of}<i> in Trench Lights</i>` : id === "dinohall" ? `${c.got} of ${c.of} creatures<i> from Strata</i>` : (R.kind === "plant" ? `${c.got} of ${c.of} grown<i> from the plant games</i>` : `${c.got} of ${c.of} found<i> in ${esc(R.game)}</i>`)}</small></span><span class="go">See all${A.ICON.next}</span>`;
    $("mu-hint").textContent = id === "aquarium" && calm() ? "Tap a sea friend for its plaque." : id === "cafe" && patOn() ? "Tap a cupcake or a cake for its plaque, all the way up the cabinet. Try the bell, the jar, the cup and the plate." : R.hint;
    sc.setAttribute("role", "group"); sc.setAttribute("aria-label", "The " + R.name);
    if (id === "dinohall") { drawDinoHall(sc, c, D.creatures ? D.creatures().pieces : c); return; }
    if (id === "conservatory" && CV) { CV.draw(sc, { list, collection: !!cvColl, api: { isTried, tried, ICON: A.ICON, openCard: (i) => openCard({ type: "item", i }) } }); return; }
    if (id === "bugzoo" && BZ) { BZ.draw(sc, { list, failed: beetlesFailed, api: { isTried, tried, ICON: A.ICON, openCard: (i) => openCard({ type: "item", i }) } }); return; }
    if (id === "aquarium") {   // the dive (js/museum-aqua-life.js)
      tank = AQL ? AQL.start(sc, { list, calm, tried, isTried, store, isCard: () => !!card, fillGems, ICON: A.ICON }) : null;
    } else if (id === "cafe") {
      const C = CF = patOn() ? A.CAFE_T : A.CAFE, box = C.caseFor(list.length), [x, y, w, h, cols, rows] = box; sc.style.setProperty("--ar", C.w / C.h);
      const cells = list.map((it, i) => `<button type="button" class="mu-it${it.found ? "" : " locked"}" data-i="${i}" aria-label="${esc(it.found ? it.name : "Not found yet")}"><span class="mv" data-tier="${it.tier - 1}" style="${cupStyle(it.tier - 1)}">${it.found ? artOf("cupcake", it) : shape("cupcake", it, SHADE.cupcake)}</span></button>`).join("");
      sc.innerHTML = A.cafeRoom({ box, drink, treat, got: c.got, of: c.of, tall: C.tall ? PAT.vitrine() : null, glass: C.tall && PAT.glass }) + `<div class="mu-case" style="left:${100 * x / C.w}%;top:${100 * y / C.h}%;width:${100 * w / C.w}%;height:${100 * h / C.h}%;grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr)">${cells}</div>` + (C.tall ? A.cafeSheen() : "");
      sc.querySelector(".mu-case").style.setProperty("--cell", ((w / cols) / (h / rows)).toFixed(3)); measureCups(15); seatGuest(); fillTreats(); startMeal(sc); if (patOn()) startPat(sc);
    } else {
      const Z = A.ZOO; sc.style.removeProperty("--ar");
      const bugs = list.map((it, i) => { const p = Z.spots[i % Z.spots.length], walk = p[3] === 2, dur = walk ? 24 + (i % 5) * 2 : 5 + (i % 4);
        return item(it, i, p[0], p[1], 38, Z.w, Z.h, { art: it.found ? artOf("beetle", it) : shape("beetle", it, Z.onLeaf(p[0], p[1]) ? SHADE.leaf : SHADE.bark), rot: p[2], cls: walk ? "walk" : "sit",
          mv: `animation-duration:${dur}s;animation-delay:${(-((i * 37) % 100) / 100 * dur).toFixed(1)}s` }); }).join("");
      // the sacred scarab (or the dung beetle), once found, rolls its ball across the ground now and then
      const roller = list.find((it) => it.found && it.id === "scarab") || list.find((it) => it.found && it.id === "dung");
      sc.innerHTML = A.zooRoom({ shade: new URLSearchParams(location.search).get("zoo") }) + bugs
        + (roller ? `<span class="mu-roller" aria-hidden="true"><img src="${esc(roller.img)}" alt=""><i></i></span>` : "")
        + (list.length ? "" : `<p class="mu-empty">${beetlesFailed ? "The beetles are hiding just now. Come back in a moment." : "The beetles are on their way."}</p>`);
    }
    startHints(id, sc); if (id === "cafe") startJoke(sc);
  }

  // ---------- the café's patisserie (js/museum-patisserie.js draws it) ----------
  // The tall café: Pudding & Co.'s vitrine fills the back wall behind the counter. The page opens at the counter
  // (the scene's foot at the screen's foot) and scrolls UP through the cakes to the carved crown. Two chips under the
  // top bar ("Café", "Cake cabinet") follow the scroll and jump; two brass up-chevrons by the walls show on arrival and
  // go once the cabinet has been scrolled into (cozy.museum.found cafe: "cabinet" the first time).
  let pat = null;   // { onScroll }
  function stopPat() { clearTimeout(sheenT); const ch = $("mu-chips"); if (ch && ch.getAttribute("aria-label") === "The café's sections") ch.setAttribute("aria-label", "The Dinosaur Hall's sections"); if (pat) { removeEventListener("scroll", pat.onScroll); removeEventListener("resize", pat.onScroll); pat = null; } }
  const patFoot = () => { const sc = $("mu-scene"); if (!sc) return 0; const b = sc.getBoundingClientRect(); return Math.max(0, Math.round(b.bottom + window.scrollY - innerHeight)); };   // the scroll that shows the counter
  // the café's home view: the counter at the screen's foot, or on a short screen (a 320 x 568 phone) a little higher, so
  // the vitrine's bottom shelf of cakes still shows whole over the counter (CF.shelf: that shelf's top, less a margin)
  const patHome = () => { const sc = $("mu-scene"), foot = patFoot(); if (!sc || !CF.shelf) return foot;
    const bars = (document.querySelector(".mu-top") || {}).offsetHeight + ($("mu-chips") || {}).offsetHeight || 0, k = sc.getBoundingClientRect().width / CF.w;
    return Math.max(0, Math.min(foot, Math.round(sc.getBoundingClientRect().top + window.scrollY + CF.shelf * k - bars))); };
  function patJump(up) { window.scrollTo({ top: up ? 0 : patHome(), behavior: calm() ? "auto" : "smooth" }); }
  // the glint: every 6 to 9 s a soft sheen slides across a pane of glass that is on screen (the vitrine's doors or the
  // cupcake counter), 0.8 s (stylesheet, .mu-glint.go). Never with reduced motion, nor while the page is hidden.
  let sheenT = 0;
  function sheenNext(sc) {
    clearTimeout(sheenT);
    sheenT = setTimeout(() => {
      if (!pat || !document.contains(sc)) return;
      if (!document.hidden && !calm()) {
        const b = sc.getBoundingClientRect(), k = b.width / CF.w, bar = (document.querySelector(".mu-top") || {}).offsetHeight || 0;
        const on = [...sc.querySelectorAll(".mu-glint")].filter((g) => b.top + g.dataset.y0 * k < innerHeight - 30 && b.top + g.dataset.y1 * k > bar + 30);
        if (on.length) { const g = pick(on); g.classList.remove("go"); void g.getBoundingClientRect(); g.classList.add("go"); setTimeout(() => g.classList.remove("go"), 900); }
      }
      sheenNext(sc);
    }, 6000 + Math.random() * 3000);
  }
  function startPat(sc) {
    PAT.fill(sc, CF.h);
    const chips = $("mu-chips"); chips.setAttribute("aria-label", "The café's sections");
    chips.innerHTML = `<button type="button" class="mu-chip on" data-pat="0" aria-current="true">Café</button><button type="button" class="mu-chip" data-pat="1">Cake cabinet<svg class="mu-chip-up" viewBox="0 0 12 10" aria-hidden="true"><path d="M1.5,7.5 L6,2.5 L10.5,7.5"/></svg></button>`;
    $("mu-more").hidden = true;
    let low = 0;   // the lowest the page has been (the counter view); scrolled well above it, the cabinet is on show
    const onScroll = () => {
      if (!pat || !document.contains(sc)) return; chips.style.top = document.querySelector(".mu-top").offsetHeight + "px";
      const foot = patHome(); low = Math.max(low, Math.min(window.scrollY, foot)); const at = foot > 160 && window.scrollY < foot - 200 ? 1 : 0;
      chips.querySelectorAll(".mu-chip").forEach((c, i) => { c.classList.toggle("on", i === at); if (i === at) c.setAttribute("aria-current", "true"); else c.removeAttribute("aria-current"); });
      if (at && !isTried("cafe", "cabinet")) tried("cafe", "cabinet");
      sc.classList.toggle("up-seen", isTried("cafe", "cabinet") || foot < 40 || window.scrollY < foot - 90);   // the up-chevrons: until the cabinet has been seen once
    };
    pat = { onScroll }; addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll);
    if (!calm()) sheenNext(sc);
    requestAnimationFrame(() => { if (!pat || !document.contains(sc)) return; window.scrollTo(0, patHome()); onScroll(); });   // come in at the counter
  }

  // ---------- the Dinosaur Hall (js/museum-dino.js draws it; this places it and runs its wayfinding) ----------
  // The floor-guide chips stick under the top bar: the one for the section on screen is yellow, and a tap scrolls there.
  // The yellow "Scroll down for more" pill bobs at the bottom until the first scroll, ever (cozy.museum.found).
  // With nothing dug up yet, a welcome in the T. rex's sky points to Strata.
  const MD = window.MUSEUM_DINO;
  let dino = null;   // { sections, onScroll }
  function stopDino() { stopDrop(); stopDances(); stopCues(); if (dino) { removeEventListener("scroll", dino.onScroll); removeEventListener("resize", dino.onScroll); dino = null; } const m = $("mu-more"); if (m) m.hidden = true; }

  // ---------- new bones drop into place (2026-12-27) ----------
  // Pieces dug up since the last visit wait as ghosts, then drop onto their skeleton one by one: a clack, a light buzz
  // and a little sparkle each. When one finishes a dinosaur, it settles with a burst of sparkles, its plate gets the
  // star, and a short chime plays. The hall scrolls to each dinosaur in turn. A tap anywhere skips to the end; with
  // reduced motion the bones fade in. Which pieces the hall has shown lives in cozy.museum.dino { shown: [ids] }, so
  // each drops only once. No Strata (or old Hoodoo Digs) save: no show.
  let drop = null;   // { t: [timeouts], skip }
  function stopDrop() { if (!drop) return; drop.t.forEach(clearTimeout); removeEventListener("pointerdown", drop.skip, true); removeEventListener("keydown", drop.skip, true); const k = $("mu-skip"); if (k) k.remove(); drop = null; }
  const shownSave = () => { const v = store("cozy.museum.dino"); return v && Array.isArray(v.shown) ? v : { shown: [] }; };
  function newBones() {
    try { if (!window.STRATA_FINDS || (localStorage.getItem("strata.found") == null && localStorage.getItem("hoodoodigs.v1") == null)) return []; } catch (e) { return []; }
    const seen = new Set(shownSave().shown), out = [];
    D.dinos().forEach((st) => st.pieces.forEach((p) => { if (p.found && !seen.has(p.id)) out.push(p.id); }));
    return out;
  }
  function markShown(ids) { const v = shownSave(); ids.forEach((id) => { if (v.shown.indexOf(id) < 0) v.shown.push(id); }); store("cozy.museum.dino", v); }
  function startDrop(sc, c, queue) {
    const sets = D.dinos(), order = sets.filter((st) => st.pieces.some((p) => queue.indexOf(p.id) >= 0));
    const still = calm(), T = (fn, ms) => { drop.t.push(setTimeout(fn, ms)); };
    drop = { t: [], skip: null };
    const finish = () => { const left = queue.slice(); stopDrop(); markShown(left); redraw(sc, c, []); };
    drop.skip = (e) => { if (e.type === "keydown" && e.key !== "Escape" && e.key !== " " && e.key !== "Enter") return; e.preventDefault(); e.stopPropagation(); finish(); };
    addEventListener("pointerdown", drop.skip, true); addEventListener("keydown", drop.skip, true);
    const k = document.createElement("div"); k.id = "mu-skip"; k.className = "mu-skip"; k.textContent = "New bones! Tap to skip"; document.body.appendChild(k);
    let i = 0;
    const nextSet = () => {
      if (i >= order.length) { stopDrop(); return; }
      const st = order[i++], mine = st.pieces.filter((p) => queue.indexOf(p.id) >= 0).map((p) => p.id);
      // bring each new bone into view before it drops (the Brachiosaurus's neck and head are far above his body)
      const look = (el, smooth) => { if (!el) return 0; const b = el.getBoundingClientRect(), bar = $("mu-chips").getBoundingClientRect().bottom, room = innerHeight - bar;
        if (b.top >= bar && b.bottom <= innerHeight && b.height < room) return 0;
        window.scrollTo({ top: Math.max(0, scrollY + b.top - bar - Math.max(40, (room - Math.min(b.height, room - 40)) / 2)), behavior: smooth ? "smooth" : "auto" }); return 1; };
      look(sc.querySelector(`[data-dance="${st.id}"]`), !still);
      let at = still ? 300 : 750, got = st.got - mine.length;
      mine.forEach((pid) => {
        const g0 = () => sc.querySelector(`.md-drop[data-p="${pid}"]`);
        if (st.id === "brachio") { T(() => look(g0(), !still), at - (still ? 100 : 500)); at += still ? 0 : 300; }
        T(() => { const g = g0(); if (!g) return; g.classList.add("go");
          T(() => { blip("clack", true, true); buzz("light"); twinkle(g, 1); plateCount(sc, st, ++got); }, still ? 120 : 430); }, at);
        at += still ? 420 : 640;
      });
      T(() => {   // this dinosaur's new bones are all down: draw it for real (its plate counts them), then on to the next
        queue = queue.filter((id) => mine.indexOf(id) < 0); markShown(mine); redraw(sc, c, queue);
        if (st.complete) {
          const sk = sc.querySelector(`.md-sk[data-set="${st.id}"]`); if (sk && !still) sk.classList.add("settle");
          burst(sc, st.id); blip("chime", true, true); T(() => blip("chime2", true, true), 220); buzz("success");
          T(nextSet, still ? 900 : 1800);
        } else T(nextSet, still ? 400 : 700);
      }, at + (still ? 200 : 420));
    };
    T(nextSet, still ? 200 : 500);
  }
  // the plate under a dinosaur counts each bone as it lands
  function plateCount(sc, st, n) {
    sc.querySelectorAll("svg.mu-bg text").forEach((t) => { if (t.textContent.indexOf(st.name + " · ") === 0) t.textContent = `${st.name} · ${n} of ${st.of}`; });
  }
  function redraw(sc, c, hold) {
    const r = MD.room({ sets: D.dinos(), list, hold }), keep = scrollY;
    const svg = sc.querySelector("svg.mu-bg"); if (!svg) return;
    const tmp = document.createElement("div"); tmp.innerHTML = r.svg + r.over;
    sc.querySelectorAll(".mu-dino, .mu-fd, .mu-dome, .mu-cousins").forEach((el) => el.remove());
    svg.replaceWith(tmp.firstElementChild); while (tmp.firstChild) sc.appendChild(tmp.firstChild);
    if (scrollY !== keep) window.scrollTo(0, keep);
  }
  // a flat four-point sparkle popping over a fresh bone (in its own drawing's space)
  const SPARK = "M0,-5 Q.6,-.6 5,0 Q.6,.6 0,5 Q-.6,.6 -5,0 Q-.6,-.6 0,-5 Z";
  function twinkle(g, n) {
    try { const b = g.getBBox(), host = g.ownerSVGElement, ns = "http://www.w3.org/2000/svg";
      for (let j = 0; j < n; j++) { const p = document.createElementNS(ns, "path"); p.setAttribute("d", SPARK); p.setAttribute("class", "md-tw");
        p.setAttribute("transform", `translate(${(b.x + b.width * (.7 - j * .4)).toFixed(1)} ${(b.y + 2).toFixed(1)}) scale(2.4)`); p.setAttribute("fill", "#ffffff"); p.setAttribute("stroke", "#9a7430"); p.setAttribute("stroke-width", ".5");
        host.appendChild(p); setTimeout(() => p.remove(), 900); } } catch (e) { /* no sparkle, no matter */ }
  }
  // a finished dinosaur: sparkles all round it, and one by its plate's new star
  function burst(sc, id) {
    const svg = sc.querySelector("svg.mu-bg"), sp = MD.SPOT[id]; if (!svg || !sp) return;
    const [x, w, feet, p0, p1] = sp, top = feet - 126 * w / 240, ns = "http://www.w3.org/2000/svg", g = document.createElementNS(ns, "g");
    const pts = [[.12, .55], [.3, .15], [.55, .05], [.8, .2], [.92, .6], [.45, .45]].map(([fx, fy]) => [x + w * fx, top + (feet - top) * fy]);
    pts.push([(p0 + p1) / 2 + 62, feet + 4]);
    g.innerHTML = pts.map(([px, py], j) => `<path class="md-tw md-tw-big" style="animation-delay:${j * 90}ms" transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${j === pts.length - 1 ? 1.8 : 2.2})" d="${SPARK}" fill="#fffdf6" stroke="#b08a3c" stroke-width=".5"/>`).join("");
    svg.appendChild(g); setTimeout(() => g.remove(), 2000);
  }

  // ---------- a finished dinosaur dances (2026-12-27) ----------
  // A tap on a finished skeleton plays its win dance, the same moves as Strata's show (strata/js/win.js): two happy
  // hops (the grand Brachiosaurus a third, bigger one), then its jaw snaps open and shut ten times in two bursts of
  // five, round its hinge, with the win's little shiver on each clack, and settles back exactly as it was. The whole
  // skeleton moves as one, so every bone stays on its joint; only the jaw swings, on its own hinge.
  // With the band playing in the hall, the dance starts on its next beat and the clacks fall on its triplets (the
  // win's four a second, near enough), and the room's own clack layer rests until the dance is done. Each clack has
  // its buzz. One dance at a time per skeleton: a tap mid-dance is let be. An unfinished one only gives a tiny wobble.
  // With reduced motion: one small, slow bob, nothing else.
  const dances = {};   // setId -> { raf, stop }
  function stopDances() { Object.keys(dances).forEach((id) => { const q = dances[id]; cancelAnimationFrame(q.raf); q.stop(); delete dances[id]; }); }
  function dinoDance(sc, id) {
    if (drop || dances[id]) return;
    // a hall skeleton (.md-sk), or one in the Strata wing (.ms-sk), which dances the same way
    const g = sc.querySelector(`.md-sk[data-set="${id}"]`) || sc.querySelector(`.ms-sk[data-set="${id}"]`);
    const st = D.dinos().find((q) => q.id === id) || (D.strata ? D.strata().find((q) => q.id === id) : null); if (!g || !st) return;
    const still = calm(), b = g.getBBox(), cx = b.x + b.width / 2, foot = b.y + b.height;
    const sp = MD.SPOT[id], k = sp ? sp[1] / 240 : 1, sh = sp ? (id === "brachio" ? 146 : 130) * k : b.height;   // the skeleton's height, the Brachiosaurus without his long neck
    const jaw = g.querySelector("g.fd-jaw"), mjaw = g.querySelector("mask g[data-hx]");   // the jaw, and its copy in the bone texture's mask
    const hinge = jaw ? `${jaw.dataset.hx} ${jaw.dataset.hy}` : "0 0";
    const set = (y, r, open) => { g.setAttribute("transform", y || r ? `translate(0 ${(-y).toFixed(2)}) rotate(${r.toFixed(2)} ${cx.toFixed(1)} ${foot.toFixed(1)})` : "");
      [jaw, mjaw].forEach((j) => { if (j) { if (open > 0) j.setAttribute("transform", `rotate(${(open * 16).toFixed(2)} ${hinge})`); else j.removeAttribute("transform"); } }); };
    const bump = (t, s0, d) => { const p = (t - s0) / d; return p <= 0 || p >= 1 ? 0 : Math.sin(p * Math.PI); };
    let plan;
    if (!st.complete) { if (still) return; buzz("light"); plan = { end: 0.5, at: (t) => [0, Math.sin(t * Math.PI * 8) * 1.4 * (1 - t / 0.5) * (id === "brachio" ? 0.2 : 1), 0] }; }
    else if (still) { tried("dinohall", "dance"); buzz("light"); plan = { end: 1.4, at: (t) => [bump(t, 0, 1.4) * 3, 0, 0] }; }
    else {
      // the win's own timings (hops at 0 and 0.55 s, the first clack 1.8 s in, then every 0.26 s with a 0.55 s breath
      // after the fifth); on the band's beat, the clacks on its triplets
      tried("dinohall", "dance");
      const grand = id === "brachio", bt = M && M.dance && soundOn() ? M.dance.beat() : null;
      const C0 = bt ? 2 * bt.beat : 1.8, CL = bt ? bt.beat / 3 : 0.26, GAP = bt ? 2 * CL : 0.55, wait = bt ? bt.wait : 0;
      const clackAt = (i) => C0 + i * CL + (i >= 5 ? GAP : 0), END = clackAt(9) + 0.7, rock = grand ? 0.12 : 0.6;
      const cues = Array.from({ length: 10 }, (_, i) => clackAt(i));
      let hush = () => {};
      if (soundOn() && M && M.dance) { hush = M.dance.clacks(cues.map((c, i) => [wait + c, i % 2 === 1])); M.dance.rest(wait, END); }
      plan = { end: END, wait, stop: hush, cue: (i) => { if (i < cues.length) return cues[i]; return Infinity; },
        at: (t) => {
          const hop = bump(t, 0, 0.45) + bump(t, 0.55, 0.45) + (grand ? bump(t, 1.1, 0.5) * 1.3 : 0);
          let open = 0; for (let i = 0; i < 10; i++) { const a = t - (clackAt(i) - CL * 0.55); if (a > 0 && a < CL * 0.55) open = Math.max(open, Math.sin((a / (CL * 0.55)) * Math.PI)); }
          return [hop * sh * 0.08 + open * sh * 0.012, open * Math.sin(t * 40) * rock, open];
        } };
    }
    const q = dances[id] = { raf: 0, stop: plan.stop || (() => {}) };
    let t0 = 0, n = 0;
    const done = () => { set(0, 0, 0); delete dances[id]; };
    const loop = (now) => {
      if (!document.contains(g) || dances[id] !== q) { q.stop(); if (dances[id] === q) delete dances[id]; return; }
      if (!t0) t0 = now + (plan.wait || 0) * 1000;
      const t = Math.max(0, (now - t0) / 1000);
      while (plan.cue && t >= plan.cue(n)) { n++; buzz("select"); }
      if (t >= plan.end) { done(); return; }
      const [y, r, open] = plan.at(t); set(y, r, open);
      q.raf = requestAnimationFrame(loop);
    };
    q.raf = requestAnimationFrame(loop);
  }

  // ---------- the hint that a finished skeleton dances (2026-12-27, Jaime: "give some kind of a hint") ----------
  // Now and then ONE finished skeleton on screen gives a silent cue: its jaw makes one small clack-wiggle and a tiny
  // flat sparkle glints by its skull (with reduced motion, just the sparkle). Until the player has made one dance
  // (cozy.museum.found dinohall "dance"), a cue comes every 6 to 8 s, taking turns round the skeletons; after that
  // only every 20 to 30 s, so the hall stays alive without nagging. The very first time a finished one is on screen,
  // the house tip bubble over it says "Tap a skeleton to see it dance!" (once, ever: cozy.museum.tips "dinohall").
  // It never sounds, and it waits while a card is open, the page is hidden, new bones drop or that skeleton dances.
  let cues = null;   // { t: timeout, n: turn }
  function stopCues() { if (cues) { clearTimeout(cues.t); cues = null; } }
  function startCues(sc) {
    stopCues(); cues = { t: 0, n: 0 };
    const next = (first) => { const done = isTried("dinohall", "dance"), ms = first ? 2200 : done ? 20000 + Math.random() * 10000 : 6000 + Math.random() * 2000;
      cues.t = setTimeout(() => { if (!cues) return; next(false); try { cue(sc); } catch (e) { /* no cue this time */ } }, ms); };
    next(true);
  }
  function cue(sc) {
    if (card || document.hidden || drop || route.room !== "dinohall" || route.all || !document.contains(sc)) return;
    const bar = $("mu-chips").getBoundingClientRect().bottom;
    const ids = D.dinos().filter((st) => st.complete && !dances[st.id]).map((st) => st.id).filter((id) => {
      const el = sc.querySelector(`.md-sk[data-set="${id}"] g.fd-jaw`); if (!el) return false; const r = el.getBoundingClientRect(); return r.top > bar + 20 && r.bottom < innerHeight - 10; });
    if (!ids.length) return;
    const id = ids[cues.n++ % ids.length], g = sc.querySelector(`.md-sk[data-set="${id}"]`), jaw = g.querySelector("g.fd-jaw"), mjaw = g.querySelector("mask g[data-hx]");
    const tips = store("cozy.museum.tips"), seen = Array.isArray(tips) ? tips : [];
    if (seen.indexOf("dinohall") < 0 && !isTried("dinohall", "dance")) {   // the first time: the house tip bubble over this skeleton
      store("cozy.museum.tips", seen.concat("dinohall"));
      const bt = sc.querySelector(`[data-dance="${id}"]`), sb = sc.getBoundingClientRect(), r = bt.getBoundingClientRect(), tp = document.createElement("p");
      tp.className = "mu-tip"; tp.textContent = "Tap a skeleton to see it dance!";
      tp.style.left = (100 * Math.min(Math.max(r.left + r.width / 2 - sb.left, 120), sb.width - 120) / sb.width).toFixed(2) + "%";
      tp.style.top = (100 * (Math.max(r.top, bar + 60) - sb.top + 8) / sb.height).toFixed(2) + "%";
      sc.appendChild(tp); setTimeout(() => tp.classList.add("bye"), HINT.tip); setTimeout(() => tp.remove(), HINT.tip + 500);
    }
    // the glint: a tiny flat four-point sparkle just above the front of the skull, in the skull's own drawing space
    try { const b = jaw.getBBox(), sp = document.createElementNS("http://www.w3.org/2000/svg", "path");
      sp.setAttribute("d", SPARK); sp.setAttribute("class", "md-tw md-cue"); sp.setAttribute("fill", "#fffaf0"); sp.setAttribute("stroke", "#7a4e32"); sp.setAttribute("stroke-width", ".6"); sp.setAttribute("stroke-linejoin", "round");
      sp.setAttribute("transform", `translate(${(b.x + b.width - 10).toFixed(1)} ${(b.y - 14).toFixed(1)}) scale(1.6)`);
      jaw.parentNode.appendChild(sp); setTimeout(() => sp.remove(), 900); } catch (e) { /* no glint, no matter */ }
    if (calm()) return;
    const hinge = `${jaw.dataset.hx} ${jaw.dataset.hy}`, D0 = performance.now();   // one small clack-wiggle round its hinge
    const step = (now) => { const p = (now - D0) / 360;
      if (dances[id] || !document.contains(jaw)) return;   // a tap made it dance: the dance has the jaw now
      [jaw, mjaw].forEach((j) => { if (!j) return; if (p >= 1) j.removeAttribute("transform"); else j.setAttribute("transform", `rotate(${(Math.sin(p * Math.PI) * 9).toFixed(2)} ${hinge})`); });
      if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  function drawDinoHall(sc, c, pcs) {   // c: the creatures (of 100), pcs: every piece found (the welcome, the new bones)
    stopDino(); tried("dinohall", "visit");
    const queue = pcs.got ? newBones() : [];
    const r = MD.room({ sets: D.dinos(), list, hold: queue });
    sc.style.removeProperty("--ar");
    const wl = MD.WELCOME, pc = (v, of) => (100 * v / of).toFixed(2) + "%";
    sc.innerHTML = r.svg + r.over + (pcs.got ? "" : `<div class="mu-welcome" style="left:${pc(wl.x, r.W)};top:${pc(wl.y, r.H)};width:${pc(wl.w, r.W)}">
      <b>Nothing dug up yet</b><span>Dinosaur bones you find in Strata will stand right here.</span><a href="../strata/">Play Strata${A.ICON.next}</a></div>`);
    sc.setAttribute("aria-label", `The Dinosaur Hall. ${c.got} of ${c.of} creatures complete.`);
    $("mu-hint").innerHTML = `${esc(ROOMS.dinohall.hint)} <a class="mu-dig" href="../strata/">Dig for more in Strata${A.ICON.next}</a>`;
    $("mu-chips").innerHTML = r.sections.map((q, i) => `<button type="button" class="mu-chip${i ? "" : " on"}" data-sec="${i}">${esc(q.name)}</button>`).join("");
    dino = { sections: r.sections, onScroll: () => dinoScroll() };
    addEventListener("scroll", dino.onScroll, { passive: true }); addEventListener("resize", dino.onScroll);
    const more = $("mu-more"); more.hidden = isTried("dinohall", "scroll") || queue.length > 0;
    dinoScroll();
    if (queue.length) startDrop(sc, c, queue);
    startCues(sc);
  }
  function dinoScroll() {
    if (!dino) return;
    const chips = $("mu-chips"); chips.style.top = document.querySelector(".mu-top").offsetHeight + "px";
    if (window.scrollY > 30 && !isTried("dinohall", "scroll")) { tried("dinohall", "scroll"); $("mu-more").hidden = true; }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 120) $("mu-more").hidden = true;   // nothing more below: no pill
    const b = $("mu-scene").getBoundingClientRect(), k = b.width / MD.W, line = chips.getBoundingClientRect().bottom + 40;
    let on = 0; dino.sections.forEach((q, i) => { if (b.top + q.y * k <= line) on = i; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) on = dino.sections.length - 1;   // the very end: the last chip
    chips.querySelectorAll(".mu-chip").forEach((el, i) => { el.classList.toggle("on", i === on); if (i === on) el.setAttribute("aria-current", "true"); else el.removeAttribute("aria-current"); });
  }
  function dinoJump(i) {
    if (!dino || !dino.sections[i]) return;
    const b = $("mu-scene").getBoundingClientRect(), k = b.width / MD.W, bar = $("mu-chips").getBoundingClientRect().bottom;
    const q = dino.sections[i], y = !i ? 0 : q.foot ? b.top + window.scrollY + q.foot * k - innerHeight : b.top + window.scrollY + q.y * k - bar + 2;   // foot: the Brachiosaurus's chip lands at his feet
    window.scrollTo({ top: Math.max(0, y), behavior: calm() ? "auto" : "smooth" });
  }

  // The friend at the counter answers the bell: "wah-wah-wah-wah", a small sweet voice in our own Sound Lab voice
  // style (as Wobble Rock's heads: a soft vocal-fold pulse through three mouth resonances that move through the
  // vowel, each word scooping up into its note), pitched high and quick for somebody little.
  let pulse = null;
  function babble() {
    try {
      if (!ac || ac.state !== "running" || !soundOn()) return;
      if (!pulse) { const N = 512, H = 40, re = new Float32Array(H + 1), im = new Float32Array(H + 1), g = (t) => t < .42 ? .5 * (1 - Math.cos(Math.PI * t / .42)) : t < .64 ? Math.cos(Math.PI * (t - .42) / .44) : 0;
        for (let k = 1; k <= H; k++) { let a = 0, b = 0; for (let i = 0; i < N; i++) { const d = g(((i + 1) % N) / N) - g(i / N), w = 2 * Math.PI * k * i / N; a += d * Math.cos(w); b += d * Math.sin(w); } re[k] = a; im[k] = b; }
        pulse = ac.createPeriodicWave(re, im); }
      const U = [420, 950, 2900], AH = [1000, 1500, 3300], BW = [110, 140, 220];
      [[0, 392, .17], [.21, 440, .17], [.42, 392, .17], [.63, 523, .3]].forEach(([at, hz, dur]) => {
        const t = ac.currentTime + .5 + at, o = ac.createOscillator(), v = ac.createGain(), out = ac.createGain(); o.setPeriodicWave(pulse);
        o.frequency.setValueAtTime(hz * .9, t); o.frequency.exponentialRampToValueAtTime(hz, t + .05); o.frequency.exponentialRampToValueAtTime(hz * (dur > .2 ? .86 : 1.02), t + dur);
        let node = o.connect(v);
        [0, 1, 2].forEach((k) => { const r = ac.createBiquadFilter(); r.type = "lowpass"; r.Q.value = 20 * Math.log10(U[k] / BW[k]); r.frequency.setValueAtTime(U[k], t); r.frequency.linearRampToValueAtTime(AH[k], t + dur * .45); r.frequency.linearRampToValueAtTime(AH[k] * .9, t + dur); node = node.connect(r); });
        v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(1, t + .04); v.gain.setValueAtTime(1, t + dur * .55); v.gain.exponentialRampToValueAtTime(.0001, t + dur);
        out.gain.value = .05; node.connect(out); out.connect(ac.destination); o.start(t); o.stop(t + dur + .05);
      });
    } catch (e) { /* no voice, no matter */ }
  }

  // ---------- finding the playthings: gentle hints that fade as each thing is tried ----------
  // 1 an idle nudge: every HINT.wiggle ms ONE untried thing gives a tiny wiggle. 2 a twinkle: every HINT.twinkle ms a
  // small flat sparkle beside ONE untried thing (it starts HINT.offset ms after the wiggles, so the two never land
  // together). 3 once a thing has been tapped it never hints again (saved in cozy.museum.found); a room with
  // everything tried is quiet. 4 the first time in each room, ever, somebody there says HINT.say for HINT.tip ms.
  // With reduced motion: no wiggle, and the sparkle simply shows and goes.
  const HINT = { wiggle: 8000, twinkle: 11000, offset: 4500, tip: 6000, tipAfter: 1400, say: "Psst... try tapping around!" };
  // every plaything: [name, x, y of its sparkle in scene units, has a wiggle of its own]
  const TOYS = {
    aquarium: (window.MUSEUM_AQUA && window.MUSEUM_AQUA.TOYS) || [],
    cafe: [["menus", 146, 64, 1], ["bell", 196, 384, 1], ["cup", 300, 606, 1], ["food", 238, 612, 1], ["jar", 252, 352, 1], ["window", 300, 176, 0]],
    bugzoo: [["fruit", 300, 962, 0], ["rock", 196, 818, 1], ["log", 300, 838, 1], ["hold", 300, 470, 0], ["flower", 128, 786, 1], ["trunk", 196, 620, 0], ["canopy", 250, 112, 0]],
  };
  // who gives the tip, and where the bubble sits (scene units: its foot, or in the bug zoo its top): Rosie behind the
  // café counter, the aquarium's hermit crab, and in the bug zoo the tree itself (the tail points up into its crown)
  const TIP_AT = { aquarium: (window.MUSEUM_AQUA && window.MUSEUM_AQUA.TIP) || [90, 410], cafe: [326, 318], bugzoo: [196, 392] };
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: hints just repeat */ } return null; };
  const found = (() => { const v = store("cozy.museum.found"); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; })();
  const isTried = (room, toy) => Array.isArray(found[room]) && found[room].indexOf(toy) >= 0;
  function tried(room, toy) { if (isTried(room, toy)) return; found[room] = (Array.isArray(found[room]) ? found[room] : []).concat(toy); store("cozy.museum.found", found); }
  let hints = null;
  function stopHints() { if (hints) { hints.t.forEach(clearTimeout); hints.i.forEach(clearInterval); hints = null; } }
  function startHints(room, sc) {
    stopHints();
    const toys = room === "cafe" && CF.toys ? CF.toys : TOYS[room], W = { aquarium: AQD, cafe: CF, bugzoo: A.ZOO }[room], still = calm(); let n = 0;
    const left = (own) => toys.filter((t) => !isTried(room, t[0]) && (!own || t[3]));
    const quiet = () => card || document.hidden || !document.contains(sc);
    const wiggle = () => { if (quiet() || still) return; const l = left(true); if (!l.length) return; flash(sc, "hint-" + l[n++ % l.length][0], 1300); };
    const twinkle = () => { if (quiet()) return; const l = left(false); if (!l.length) return; const t = l[n++ % l.length], el = document.createElement("i");
      el.className = "mu-twk"; el.setAttribute("aria-hidden", "true"); el.style.left = (100 * t[1] / W.w).toFixed(2) + "%"; el.style.top = (100 * t[2] / W.h).toFixed(2) + "%";
      el.innerHTML = `<svg viewBox="-6 -6 12 12"><path d="M0,-5.500 Q1.300,-1.300 5.500,0 Q1.300,1.300 0,5.500 Q-1.300,1.300 -5.500,0 Q-1.300,-1.300 0,-5.500Z" fill="#fffaf0" stroke="#7a4e32" stroke-width=".9" stroke-linejoin="round"/></svg>`.replace(/(\d\.\d)00/g, "$1");
      sc.appendChild(el); hints.t.push(setTimeout(() => el.remove(), 1700)); };
    hints = { t: [], i: [setInterval(wiggle, HINT.wiggle)] };
    hints.t.push(setTimeout(() => { if (hints) hints.i.push(setInterval(twinkle, HINT.twinkle)); twinkle(); }, HINT.offset));
    const seen = store("cozy.museum.tips"), tips = Array.isArray(seen) ? seen : [];
    if (tips.indexOf(room) < 0) hints.t.push(setTimeout(() => { if (quiet()) return; const [x, y] = room === "cafe" && CF.tip ? CF.tip : TIP_AT[room], b = document.createElement("p");
      b.className = "mu-tip"; b.textContent = HINT.say; b.style.left = (100 * x / W.w).toFixed(2) + "%"; b.style.top = (100 * y / W.h).toFixed(2) + "%"; sc.appendChild(b);
      store("cozy.museum.tips", tips.concat(room)); hints.t.push(setTimeout(() => b.classList.add("bye"), HINT.tip), setTimeout(() => b.remove(), HINT.tip + 500)); }, HINT.tipAfter));
  }

  // ---------- the café's play: the bell, the guest's cup, the cookie jar, the window ----------
  const rest = {};
  const ready = (k, ms) => { const now = Date.now(); if ((rest[k] || 0) > now) return false; rest[k] = now + ms; return true; };
  const flash = (sc, c, ms) => { sc.classList.remove(c); void sc.offsetWidth; sc.classList.add(c); setTimeout(() => sc.classList.remove(c), ms); };
  function cafePlay(sc, what) {
    if (what !== "joke") tried("cafe", what);
    if (what === "joke") { jokeTap(sc); return; }
    if (what === "menus") { blip("tap"); openCard({ type: "menus" }); return; }
    if (what === "bell") { if (!ready("bell", 3500)) return; blip("ding"); flash(sc, "ding", 800); if (server) { setTimeout(() => { if (document.contains(sc)) flash(sc, "hello", 2100); }, 450); babble(); setTimeout(() => buzz("light"), 500); } }
    else if (what === "food") gobble(sc);
    else if (what === "cup") { if (!guest || (meal && meal.busy) || !ready("cup", 3500)) return; blip("sip"); flash(sc, "sip", 3400); }
    else if (what === "jar") { if (!ready("jar", 3600)) return; blip("pop"); flash(sc, "jar", 3100); cookieShower(sc); }
    else if (what === "window") { if (!ready("window", 5500)) return; blip("gull"); setTimeout(() => blip("gull"), 320); flash(sc, "gull", 5000); }
  }
  // Rosie's jokes (js/museum-jokes.js, MUSEUM_JOKES: { q, a }): on each visit to the café her bubble has a new setup
  // with a gold "Tell me!" pill. A tap: a tiny drumroll, the punchline, and Rosie giggles. Another tap tucks the bubble
  // away. The jokes go round in a shuffled order kept in cozy.museum.jokes ({ n, order, i }), so they rarely repeat
  // and Move my progress carries the place. Nothing is counted or shown.
  let joke = null;
  function stopJoke() { if (joke) { joke.t.forEach(clearTimeout); if (joke.el) joke.el.remove(); joke = null; } }
  function nextJoke() {
    const all = window.MUSEUM_JOKES; if (!Array.isArray(all) || !all.length) return null;
    let st = store("cozy.museum.jokes"); // a saved order only counts if it still fits today's list exactly (the list can change between versions): the same
    // length, every joke in it once, and a place inside it; anything else starts a fresh shuffle
    const ok = st && typeof st === "object" && st.n === all.length && Array.isArray(st.order) && st.order.length === all.length && Number.isInteger(st.i) && st.i >= 0 && st.i < all.length
      && new Set(st.order.filter((x) => Number.isInteger(x) && x >= 0 && x < all.length)).size === all.length;
    if (!ok || st.i + 1 >= all.length) { const last = ok ? st.order[st.i] : -1, order = all.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      if (order.length > 1 && order[0] === last) [order[0], order[1]] = [order[1], order[0]];
      st = { n: all.length, order, i: 0 }; } else st.i++;
    store("cozy.museum.jokes", st); const good = (j) => j && typeof j.q === "string" && typeof j.a === "string" && j.q && j.a;
    const j = all[st.order[st.i]]; return good(j) ? j : all.find(good) || null;
  }
  function startJoke(sc) {
    stopJoke(); if (!window.MUSEUM_JOKES) return;
    const seen = store("cozy.museum.tips"), first = !(Array.isArray(seen) && seen.indexOf("cafe") >= 0);   // the one-time tip speaks first
    joke = { t: [], el: null, step: 0 };
    joke.t.push(setTimeout(function show() {
      if (!joke || !document.contains(sc)) return;
      if (card || sc.querySelector(".mu-tip")) { joke.t.push(setTimeout(show, 700)); return; }   // never over a plaque or the tip
      const j = nextJoke(); if (!j) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "mu-joke"; b.setAttribute("data-play", "joke");
      b.innerHTML = `<span class="mu-joke-q">${esc(j.q)}</span><span class="mu-joke-pill">Tell me!</span><span class="mu-joke-a" hidden>${esc(j.a)}</span>`;
      b.setAttribute("aria-label", `${server ? server.name : "The café"} has a joke: ${j.q} Tap for the answer.`);
      if (CF.jokeR) { b.classList.add("side"); b.style.top = "auto"; b.style.bottom = (100 * (CF.h - CF.joke) / CF.h).toFixed(2) + "%"; b.style.right = (100 * (CF.w - CF.jokeR) / CF.w).toFixed(2) + "%"; }   // the tall café: up by Rosie's spout, over the vitrine's foot, clear of the cupcakes
      else if (CF.joke) b.style.top = (100 * CF.joke / CF.h).toFixed(2) + "%";
      sc.appendChild(b); joke.el = b;
    }, first ? HINT.tipAfter + HINT.tip + 900 : 900));
  }
  function jokeTap(sc) {
    const J = joke, b = J && J.el; if (!b || J.busy) return;
    if (J.step === 0) {   // drumroll, then the punchline and a giggle
      J.busy = true; b.classList.add("roll"); blip("tick"); [90, 180, 260].forEach((ms) => J.t.push(setTimeout(() => { if (joke === J) blip("tick", true); }, ms)));
      J.t.push(setTimeout(() => { if (joke !== J) return; J.step = 1; J.busy = false; b.classList.remove("roll"); b.classList.add("told");
        b.querySelector(".mu-joke-pill").hidden = true; const a = b.querySelector(".mu-joke-a"); a.hidden = false; b.setAttribute("aria-label", `${a.textContent} Tap to close.`);
        blip("gig"); [110, 220].forEach((ms) => J.t.push(setTimeout(() => { if (joke === J) blip("gig", true); }, ms)));
        if (server && !calm()) flash(sc, "giggle", 1300); }, 420));
    } else {   // tucked away until the next visit
      blip("tap"); J.busy = true; b.classList.add("bye"); J.t.push(setTimeout(() => { if (joke === J) { b.remove(); J.el = null; } }, 320));
    }
  }
  // The guest's plate: they eat it by themselves, a bite every few seconds between sips (quietly: no sound, no buzz).
  // A tap on the food and they gobble up whatever is left, with soft munches. When the plate is empty, after a short
  // pause a little cloud poofs and the food is back, whole. The bites are Cookie Box's: one big round bite with two
  // little tooth scallops, cut out of the food through a mask, with a few crumbs.
  // With reduced motion nothing happens by itself; a tap takes a single bite and the food gently fades back.
  const MEAL = { bites: 4, first: 3500, every: 4600, quick: 250, pause: 1300 };
  let meal = null;
  function stopMeal() { if (meal) { clearInterval(meal.i); meal.t.forEach(clearTimeout); meal = null; } }
  function startMeal(sc) {
    stopMeal(); if (!guest || !$("muCafeFood") || !$("muBites")) return;
    meal = { n: 0, busy: false, next: Date.now() + MEAL.first, t: [], i: setInterval(() => {
      if (!meal || meal.busy || card || document.hidden || calm() || !document.contains(sc) || Date.now() < meal.next || sipping(sc)) return;
      meal.next = Date.now() + MEAL.every; bite(sc); if (meal.n >= MEAL.bites) refill(sc, false); }, 400) };
  }
  // is the cup up, or about to be? (the idle sip is a 12 s stylesheet loop that lifts the cup from 76% on)
  function sipping(sc) {
    if (sc.classList.contains("sip")) return true;
    try { const d = $("muCafeDrink"), a = d && d.getAnimations().find((x) => x.animationName === "mu-sip"); if (!a) return false;
      const ph = ((a.currentTime || 0) % 12000) / 12000; return ph > .7 || ph < .02; } catch (e) { return false; }
  }
  function bite(sc) {
    const g = $("muBites"), f = $("muCafeFood"), j = meal.n++, cx = 26.5 - j * 10, cy = j % 2 ? -7 : -9, c = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
    g.insertAdjacentHTML("beforeend", c(cx, cy, 16.5) + c(cx - 15, cy - 8, 5) + c(cx - 15, cy + 8, 5));
    if (meal.n >= MEAL.bites) f.classList.add("gone");
    if (calm()) return;
    const who = $("muCafeGuest"); [f, who].forEach((el) => { if (el) { el.classList.remove("chomp"); void el.getBoundingClientRect(); el.classList.add("chomp"); } });
    const [tx, ty, k] = CF.table, cr = document.createElement("i"); cr.className = "mu-crumb"; cr.setAttribute("aria-hidden", "true");
    cr.style.left = (100 * (tx + k * (-22 + .7 * (cx - 15))) / CF.w).toFixed(2) + "%"; cr.style.top = (100 * (ty + k * (-2 + .7 * cy)) / CF.h).toFixed(2) + "%";
    sc.appendChild(cr); setTimeout(() => cr.remove(), 600);
  }
  // the empty plate, a short pause, then the cloud, and the food is whole again
  function refill(sc, loud) {
    const m = meal; m.busy = true;
    m.t.push(setTimeout(() => { if (meal !== m) return; if (loud) blip("puff", true); flash(sc, "poof", 1000); }, MEAL.pause),
      setTimeout(() => { if (meal !== m) return; const g = $("muBites"), f = $("muCafeFood"); if (g) g.innerHTML = "";
        if (f) { f.classList.remove("gone", "chomp"); void f.getBoundingClientRect(); f.classList.add("back"); } m.n = 0; }, MEAL.pause + 330),
      setTimeout(() => { if (meal !== m) return; const f = $("muCafeFood"); if (f) f.classList.remove("back"); m.busy = false; m.next = Date.now() + MEAL.every; }, MEAL.pause + 1000));
  }
  function gobble(sc) {
    const m = meal; if (!guest || !m || m.busy) return;
    if (calm()) {   // one bite, then a gentle fade back
      m.busy = true; blip("munch"); if (!m.n) bite(sc); const f = $("muCafeFood");
      m.t.push(setTimeout(() => { if (meal === m && f) f.classList.add("gone"); }, 1500),
        setTimeout(() => { if (meal !== m) return; const g = $("muBites"); if (g) g.innerHTML = ""; if (f) f.classList.remove("gone"); m.n = 0; m.busy = false; }, 2000));
      return; }
    m.busy = true; buzz("light"); const left = MEAL.bites - m.n;
    for (let i = 0; i < left; i++) m.t.push(setTimeout(() => { if (meal !== m) return; blip("munch", true); bite(sc); if (m.n >= MEAL.bites) refill(sc, true); }, i * MEAL.quick));
  }
  // the cookie jar's surprise: its lid pops off (stylesheet) and a shower of real Cookie Box cookies arcs up and tumbles
  // down onto the counter with little bounces, then fades as the lid drops back on with a clink.
  // With reduced motion the lid just lifts and the cookies in the jar peek up (stylesheet).
  const POOF = `<svg viewBox="-20 -20 40 40">${[[-8, 2, 8], [8, 3, 8.5], [0, -6, 10]].map(([x, y, r], n) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fffaf0" stroke="#7a4e32" stroke-width="2.6" style="animation-delay:${n * .03}s"/>`).join("")}</svg>`;
  function cookieShower(sc) {
    if (calm()) { setTimeout(() => blip("ding"), 1100); return; }
    const C = CF, K = sc.getBoundingClientRect().width / C.w, N = 16, [x0, y0] = C.jar || [228, 352], L0 = C.land || 396, pics = treats.shower || [];
    for (let i = 0; i < N; i++) {
      const el = document.createElement("i"); el.className = "mu-ck"; el.setAttribute("aria-hidden", "true"); el.innerHTML = pics.length ? pics[i % pics.length] : "";
      // they fan out wide and high over the café, and every one comes down onto the counter top (never the floor);
      // every point of the path is kept inside the scene, which also clips, so the page never grows
      const side = i % 2 ? 1 : -1, dx = side * (14 + ((i * 53) % 190)), top = Math.min(y0 - 26, 120 + ((i * 67) % 190)), land = L0 + ((i * 13) % 4), spin = side * (200 + (i * 47) % 260);
      const X = Math.max(14, Math.min(C.w - 14, x0 + dx)) - x0, at = (fx, y, r, o = 1) => ({ transform: `translate(${(fx * X * K).toFixed(1)}px, ${((y - y0) * K).toFixed(1)}px) translate(-50%, -50%) rotate(${r.toFixed(0)}deg)`, opacity: o });
      el.style.left = (100 * x0 / C.w).toFixed(2) + "%"; el.style.top = (100 * y0 / C.h).toFixed(2) + "%"; sc.appendChild(el);
      // up and out, down, a clear bounce and a little one, then a good rest on the counter before it fades
      // each one rests on the counter, then pops away in its own little cloud, one after another like popcorn
      const gone = 2150 + ((i * 7) % N) * 35, D = gone + 120, k = (o, ms, e) => Object.assign(o, { offset: ms / D }, e ? { easing: e } : {}), end = at(1, land, spin, 0); end.transform += " scale(.3)";
      const a = el.animate([k(at(0, y0, 0, 0), 0), k(at(.12, y0 - 20, spin * .1), 140), k(at(.55, y0 - top, spin * .45), 616, "ease-in"), k(at(.9, land, spin * .9), 1288, "ease-out"),
        k(at(.96, land - 20, spin * .96), 1484, "ease-in"), k(at(1, land, spin), 1680, "ease-out"), k(at(1, land - 6, spin), 1806, "ease-in"), k(at(1, land, spin), 1932),
        k(at(1, land, spin), gone), k(end, D)], { duration: D, easing: "linear", fill: "both" });
      a.onfinish = () => el.remove(); setTimeout(() => el.remove(), D + 400);
      setTimeout(() => { if (!document.contains(sc)) return; const c = document.createElement("i"); c.className = "mu-ckpoof"; c.setAttribute("aria-hidden", "true"); c.innerHTML = POOF;
        c.style.left = (100 * (x0 + X) / C.w).toFixed(2) + "%"; c.style.top = (100 * land / C.h).toFixed(2) + "%"; sc.appendChild(c); setTimeout(() => c.remove(), 460); if (i % 4 === 0) blip("pop", true); }, gone + 30);
      if (i % 2 === 0) setTimeout(() => { if (!document.contains(sc)) return; const c = document.createElement("i"); c.className = "mu-crumb"; c.setAttribute("aria-hidden", "true");   // a tiny puff of crumbs where it lands
        c.style.left = (100 * (x0 + .9 * X) / C.w).toFixed(2) + "%"; c.style.top = (100 * (land + 6) / C.h).toFixed(2) + "%"; sc.appendChild(c); setTimeout(() => c.remove(), 520); }, 1288);
    }
    [1290, 1340, 1400, 1470, 1680, 1760, 1930].forEach((ms, i) => setTimeout(() => { if (document.contains(sc)) blip(i % 2 ? "tap" : "nib"); }, ms));
    setTimeout(() => { if (document.contains(sc)) blip("ding"); }, 2800);
  }
  // Sparkle Swap's own gems for the aquarium's treasure chest (shrunk, not simplified)
  let gems = "";
  function fillGems() { const g = $("muChestGems"); if (g && gems) g.innerHTML = gems; }
  function loadGems() {
    addScript("../sparkle-swap/js/gems.js", () => { try {
      const G = window.GEMS; if (!G || typeof G.url !== "function") return;
      gems = [["red", -13, -34, 13], ["blue", -2, -37, 14], ["green", 9, -34, 13], ["purple", -7, -29, 11], ["yellow", 4, -29, 11]].map(([k, x, y, w]) => { const u = G.url(G.DEFAULT_SET, k); if (typeof u !== "string" || !u) throw new Error("no gem"); return `<image href="${esc(u)}" x="${x}" y="${y}" width="${w}" height="${w}"/>`; }).join("");
      fillGems(); } catch (e) { gems = ""; } });
  }

  // ---------- the bug zoo's play (its answer to feeding the fish). A tap that is not on a beetle does one of four
  // things, by where it lands: the giant flower puffs its pong, the trunk shakes the tree, the leaves bring a
  // little shower, and anywhere else a slice of fruit drops for the nearest found beetles to walk over and nibble.
  // Each has its soft sound and buzz and a short rest before it can go again. With reduced motion nothing walks.
  const zoo = { rest: {}, fruit: null };
  // the three playthings on the ground, in scene units. A tap on one is for it, even with a beetle sitting on it or
  // crowding round (Jaime, 2026-12-25: the beetles kept getting the taps); those beetles' plaques are in the beetle book.
  function zooProp(x, y) {
    if (x > 226 && x < 372 && y > 842 && y < 894) return "log";
    if (Math.pow((x - 218) / 40, 2) + Math.pow((y - 832) / 28, 2) < 1) return "rock";
    if (Math.hypot(x - 86, y - 826) < 60) return "flower";
    return null;
  }
  function zooPlay(sc, x, y) {   // x, y in scene units
    const Z = A.ZOO, still = calm(), now = Date.now(), box = sc.getBoundingClientRect(), K = box.width / Z.w;
    const ready = (k, ms) => { if ((zoo.rest[k] || 0) > now) return false; zoo.rest[k] = now + ms; return true; };
    const later = (ms, fn) => setTimeout(() => { if (document.contains(sc) && route.room === "bugzoo" && !route.all) fn(); }, ms);
    const add = (html) => { const t = document.createElement("div"); t.innerHTML = html; const el = t.firstElementChild; sc.appendChild(el); return el; };
    const bugs = [...sc.querySelectorAll(".mu-it")].map((el) => { const i = +el.dataset.i, p = Z.spots[i % Z.spots.length]; return { el, x: p[0], y: p[1], turn: p[2], found: !el.classList.contains("locked") }; });
    const cls = (list, c, ms) => { list.forEach((b) => b.el.classList.add(c)); later(ms, () => list.forEach((b) => b.el.classList.remove(c))); };
    // a beetle walks (dx, dy) from its spot, facing the way it goes; home() brings it back
    const walk = (b, dx, dy) => { const a = Math.atan2(dx, -dy) * 180 / Math.PI, turn = b.turn + ((a - b.turn + 540) % 360 - 180);
      b.el.classList.add("go", "busy"); b.el.querySelector(".rot").style.transform = `rotate(${turn.toFixed(0)}deg)`; b.el.style.transform = `translate(calc(-50% + ${(dx * K).toFixed(1)}px), calc(-50% + ${(dy * K).toFixed(1)}px))`; };
    const home = (b) => { b.el.style.transform = ""; b.el.querySelector(".rot").style.transform = b.turn ? `rotate(${b.turn}deg)` : ""; later(2600, () => b.el.classList.remove("go", "busy")); };
    const near = (cx, cy, r) => bugs.filter((b) => b.found && Math.hypot(b.x - cx, b.y - cy) < r).sort((p, q) => Math.hypot(p.x - cx, p.y - cy) - Math.hypot(q.x - cx, q.y - cy));
    const at = (px, py) => `left:${(100 * px / Z.w).toFixed(2)}%;top:${(100 * py / Z.h).toFixed(2)}%`;
    const prop = zooProp(x, y), onLog = prop === "log", onRock = prop === "rock";
    if (onLog || onRock) {   // the rock or the log sprouts little legs and scuttles about, as the hiding spots do in Beetle Match, then settles just where it was
      const w = onLog ? "log" : "rock"; tried("bugzoo", w);
      if (!ready(w, 4400)) return;
      blip("scurry"); if (!still) [800, 1600, 2400, 3200].forEach((ms) => later(ms, () => blip("scurry")));   // a slow shuffle: one soft step sound a step
      const c = "scut-" + w, on = onLog ? (b) => b.x > 222 && b.x < 372 && b.y > 836 && b.y < 896 : (b) => Math.hypot(b.x - 220, b.y - 838) < 34;
      const riders = bugs.filter((b) => on(b) && !b.el.classList.contains("busy"));   // whoever is sitting on it rides along
      sc.style.setProperty("--u", K.toFixed(4) + "px"); sc.classList.add(c); riders.forEach((b) => b.el.classList.add("ride-" + w));
      later(still ? 1300 : 4100, () => { sc.classList.remove(c); riders.forEach((b) => b.el.classList.remove("ride-" + w)); });
    } else if (prop === "flower") {   // the stinky flower puffs
      tried("bugzoo", "flower");
      // Every tap puffs again, no waiting (Jaime, 2026-12-25): a fresh puff drifts up each time, a little to one side,
      // and at most four hang in the air at once (the oldest goes). The beetles' fuss has its own short rest.
      const puffs = sc.querySelectorAll(".mu-stink"); for (let j = 0; j <= puffs.length - 4; j++) puffs[j].remove();
      zoo.puffs = (zoo.puffs || 0) + 1;
      const c = add(`<span class="mu-stink" style="${at(86 + [0, -9, 8, -4, 5][zoo.puffs % 5], 780)}" aria-hidden="true"><svg viewBox="0 0 60 44"><path d="M12,40 c-9,-10 9,-16 0,-28 M30,42 c-9,-11 9,-18 0,-32 M48,40 c-9,-10 9,-16 0,-28" fill="none" stroke="#b9c4a0" stroke-width="5.5" stroke-linecap="round"/></svg></span>`);
      setTimeout(() => c.remove(), 3000); blip("puff");
      if (still || !ready("puff", 2600)) return;
      const list = near(86, 826, 170).filter((b) => !b.el.classList.contains("busy")).slice(0, 6); cls(list, "wig", 2200);
      list.forEach((b) => { const d = Math.hypot(86 - b.x, 826 - b.y) || 1, s = Math.min(16, Math.max(0, d - 44)); if (s > 2) { walk(b, (86 - b.x) / d * s, (826 - b.y) / d * s); later(2800, () => home(b)); } });
    } else if (x > 160 && x < 232 && y > 372 && y < 800) {   // shake the tree
      tried("bugzoo", "trunk");
      if (!ready("shake", 4000)) return;
      blip("shake");
      for (let j = 0; j < 7; j++) { const lf = add(`<i class="mu-leaf" style="${at(50 + (j * 53 + 17) % 300, 300 + (j * 37) % 70)};--dx:${(j % 2 ? 1 : -1) * (10 + j * 4)}px;animation-delay:${(j * .13).toFixed(2)}s;background:${["#68b676", "#93cf8a", "#4c9462"][j % 3]}" aria-hidden="true"></i>`); later(3800, () => lf.remove()); }
      if (still) return;
      sc.classList.add("shake"); later(1400, () => sc.classList.remove("shake"));
      cls(bugs.filter((b) => b.y < 770), "hop", 1500);
    } else if ((Math.pow((x - 196) / 190, 2) + Math.pow((y - 226) / 150, 2) < 1) || y < 60) {   // a jungle shower
      tried("bugzoo", "canopy");
      if (!ready("rain", 6500)) return;
      blip("rain"); later(260, () => blip("rain"));
      let d = ""; for (let j = 0; j < 30; j++) d += `<i class="mu-drop" style="${at((j * 131 + 20) % 380 + 5, (j * 197) % 520 + 30)};animation-delay:${((j * 7) % 16 / 10).toFixed(1)}s"></i>`;
      const rain = add(`<div class="mu-rain" aria-hidden="true">${d}</div>`); later(3600, () => rain.remove());
      sc.classList.add("wet"); later(3600, () => sc.classList.remove("wet"));
    } else {   // a fruit snack
      tried("bugzoo", "fruit");
      if (zoo.fruit && document.contains(zoo.fruit)) return;
      if (!ready("fruit", 1500)) return;
      const mango = Math.random() < .5;
      const f = zoo.fruit = add(`<span class="mu-fruit" style="${at(x, y)}" aria-hidden="true"><svg viewBox="-16 -14 32 28">${mango
        ? `<path d="M-13,-4 C-10,-13 10,-13 13,-4 C10,10 -10,10 -13,-4 Z" fill="#f6a93a" stroke="#7a4e32" stroke-width="2.4" stroke-linejoin="round"/><path d="M-8,-4 C-5,-9 5,-9 8,-4" fill="none" stroke="#ffd27a" stroke-width="2.4" stroke-linecap="round"/><path d="M-12,-5 C-9,-13 9,-13 12,-5" fill="none" stroke="#e8604e" stroke-width="2" stroke-linecap="round"/>`
        : `<ellipse rx="12" ry="10" fill="#ffe08a" stroke="#7a4e32" stroke-width="2.4"/><ellipse rx="8" ry="6.4" fill="#fff6d6"/><circle cx="-2.5" cy="-1" r="1.1" fill="#b98a4a"/><circle cx="2.5" cy="-1" r="1.1" fill="#b98a4a"/><circle cx="0" cy="2.6" r="1.1" fill="#b98a4a"/>`}</svg></span>`);
      blip("drop");
      if (still) { later(6000, () => f.remove()); return; }
      const list = near(x, y, 190).filter((b) => !b.el.classList.contains("busy")).slice(0, 3);
      list.forEach((b, k) => { const d = Math.hypot(x - b.x, y - b.y) || 1, s = Math.max(0, d - 24); walk(b, (x - b.x) / d * s + (k - 1) * 5, (y - b.y) / d * s); });
      later(list.length ? 2500 : 600, () => { f.classList.add("gone"); list.forEach((b) => b.el.classList.add("nib")); if (list.length) { blip("nib"); later(1500, () => blip("nib")); later(3200, () => blip("nib")); } });
      later((list.length ? 2500 : 600) + 6000, () => { f.remove(); list.forEach((b) => { b.el.classList.remove("nib"); home(b); }); });
    }
  }

  // ---------- the aquarium: js/museum-aqua-life.js runs it; tank is its handle ({ stop, click, hold, drop, puff }) ----------
  const calm = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const AQ = window.MUSEUM_AQUA, AQL = window.MUSEUM_AQUA_LIFE, AQD = AQ ? { w: AQ.W, h: AQ.H } : { w: 390, h: 2280 };
  let tank = null;
  function stopTank() { if (tank) { tank.stop(); tank = null; } }
  function drawList() {
    const R = ROOMS[route.room], c = D.count(R.kind), dc = route.room === "aquarium" ? D.count("deep") : { of: 0 };
    list = roomList(route.room);
    let order = list.map((it, i) => i), head = () => "";
    if (dc.of) {   // the aquarium: the sea friends, then the deep-sea friends by depth (as they live in the tank)
      const zones = DP ? DP.ZONES : [], firstDeep = list.findIndex((it) => it.deep);
      const sea = order.filter((i) => !list[i].deep), deep = zones.map((z) => order.filter((i) => list[i].deep && list[i].zone === z.id));
      list = sea.concat(...deep).map((i) => list[i]); order = list.map((it, i) => i);
      const starts = {}; let k0 = sea.length; deep.forEach((g, j) => { if (g.length) starts[k0] = zones[j].name; k0 += g.length; });
      const sub = (k) => `<h3 class="mu-section mu-sub">${esc(starts[k])}</h3>`;
      head = (k) => k === 0 && sea.length ? `<h2 class="mu-section">Sea friends<small> from Two by Two</small></h2>`
        : k === sea.length && starts[k] ? `<h2 class="mu-section">Sea friends<small> from Trench Lights</small></h2>${sub(k)}` : starts[k] ? sub(k) : "";
      if (firstDeep < 0) head = () => "";
    }
    if (R.kind === "fossil") {   // the dinosaurs piece by piece, then the fossils and gems, each under its heading
      const first = list.findIndex((it) => it.group === "fossil");
      head = (k) => k === 0 && list.length ? `<h2 class="mu-section">Dinosaurs<small> from Strata, piece by piece</small></h2>` : k === first ? `<h2 class="mu-section">Fossils and gems<small> from Strata</small></h2>` : "";
    }
    if (R.kind === "plant") {   // the plant book: by where they live, from the pond up
      const Z = CV ? CV.ZONES : [], NAME = { pond: "Water garden", floor: "Forest floor", under: "Understory", canopy: "Canopy", dry: "Dry house" };
      const groups = Z.map((z) => order.filter((i) => list[i].zone === z.id)); order = [].concat(...groups);
      const starts = {}; let k0 = 0; groups.forEach((g, j) => { if (g.length) starts[k0] = NAME[Z[j].id]; k0 += g.length; });
      list = order.map((i) => list[i]); order = list.map((it, i) => i);
      head = (k) => starts[k] ? `<h2 class="mu-section">${esc(starts[k])}</h2>` : "";
    }
    if (R.kind === "beetle") {   // found first, then the ones still to find, each under its heading
      const got = order.filter((i) => list[i].found), not = order.filter((i) => !list[i].found);
      order = got.concat(not);
      head = (k) => k === 0 && got.length ? `<h2 class="mu-section">Found</h2>` : k === got.length && not.length ? `<h2 class="mu-section">Not found yet</h2>` : "";
      list = order.map((i) => list[i]); order = list.map((it, i) => i);
    }
    const cr = R.kind === "fossil" && D.creatures ? D.creatures() : null;
    $("mu-intro").textContent = cr ? `${cr.got} of ${cr.of} creatures complete: ${cr.hall.got} of ${cr.hall.of} in the main hall and ${cr.strata.got} of ${cr.strata.of} in the Strata wing, all from Strata. Tap one to read its plaque.`
      : R.kind === "plant" && D.collection && D.collection() ? `${c.of} plants in the Conservatory's own collection, from the water garden up to the Dry House. Tap one to read its plaque.`
      : R.kind === "plant" ? `${c.got} of ${c.of} plants grown, from the water garden up to the Dry House. Each one comes from a plant game: Hanagrams, Vine Weaver, Garden Strands, Hedge Slide or Word Square Garden. The rest are still seeds. Tap one to read its plaque.`
      : dc.of ? `${c.got + dc.got} of ${c.of + dc.of} sea friends found: ${c.got} of ${c.of} in ${R.game} and ${dc.got} of ${dc.of} in Trench Lights. Tap one to read its plaque.`
      : c.of ? `${c.got} of ${c.of} ${R.things} found in ${R.game}. Tap one to read its plaque.` : "Nothing here just yet.";
    $("mu-grid").innerHTML = order.map((i, k) => { const it = list[i];
      return `${head(k)}<button type="button" class="mu-cell${it.found ? "" : " locked"}${it.deep ? " mu-deep" : ""}" data-i="${i}"><span class="art">${artOf(R.kind, it)}${it.found ? "" : `<span class="mu-q" aria-hidden="true">?</span>`}</span><b>${it.found ? esc(it.name) : "Not found yet"}</b></button>`; }).join("") + (cr ? strataBook() : "");
  }
  // the fossil book's Strata wing: every Strata creature, its skeleton so far (a tap opens its plaque, as in the hall)
  function strataBook() {
    const sets = D.strata ? D.strata() : [], SA = window.STRATA_ART; if (!sets.length) return "";
    return `<h2 class="mu-section">The Strata wing<small> from Strata, ${sets.filter((s) => s.complete).length} of ${sets.length} rebuilt</small></h2>` + sets.map((st) => {
      let sk = ""; try { sk = SA ? SA.skeleton(st.id, st.pieces.filter((p) => p.found).map((p) => p.id), { ground: false }) : ""; } catch (e) { sk = ""; }
      const lbl = st.got ? `${st.name}: ${st.got} of ${st.of} pieces${st.complete ? ", complete" : ""}` : "Not found yet";
      return `<button type="button" class="mu-cell mu-strata-cell${st.got ? "" : " locked"}" data-strata="${esc(st.id)}" aria-label="${esc(lbl)}"><span class="art">${sk}${st.got ? "" : `<span class="mu-q" aria-hidden="true">?</span>`}</span><b>${st.got ? esc(st.name) : "Not found yet"}</b>${st.got && !st.complete ? `<small class="mu-pc">${st.got} of ${st.of}</small>` : ""}</button>`; }).join("");
  }

  function show() {
    closeCard(true); pressEnd(); zooHeld.clear(); stopTank(); stopHints(); stopMeal(); stopJoke(); stopSolo(); stopDino(); stopPat(); if (BZ) BZ.stop(); if (CV) CV.stop();
    route = parse();
    if (M) M.room(route.room || "hall");   // each room colours the music a little
    header();
    $("mu-hall").hidden = !!route.room; $("mu-room").hidden = !route.room || route.all; $("mu-list").hidden = !route.room || !route.all;
    if (!route.room) drawHall(); else if (route.all) drawList(); else drawRoom();
    window.scrollTo(0, 0);
    if (BZ && BZ.on) BZ.home();
    if (CV && CV.on) CV.home();   // the Conservatory opens at its pond   // the Bug Zoo opens at its roots
  }

  // ---------- the plaque card and the credits card ----------
  let card = null, lastFocus = null;   // card: { type: "item", i } or { type: "person", name }
  const NAMES = Object.keys(A.PEOPLE);
  // the other games' own menu pages, opened from the café's MENUS button: [game folder, game name, what is on it].
  // Each page has a back button that comes back to the café when it is opened with ?from=museum.
  const MENUS = [["cake-stacks", "Cake Stacks", "every cake in the caf\u00e9"], ["sweet-sleuth", "Sweet Sleuth", "every chocolate in the shop"], ["snug-lunch", "Snug Lunch", "every food in the kitchen"],
    ["cookie-box", "Cookie Box", "every cookie in the bakery"], ["kakuro", "Dim Sums", "every dish on the cart"],
    ["icing-on-top", "Pudding & Co.", "every cake in the patisserie"], ["parcel-post", "Tartlet", "every tart in the patisserie"]];
  // each game's name comes from games.js (the master list), the one written here only if it can't be found; a hidden game's menu is left out
  const MENU_GAME = (dir) => (window.ARCADE_GAMES || []).find((g) => typeof g.url === "string" && g.url.startsWith(`/${dir}/`));   // the app build adds index.html
  const menus = () => MENUS.filter(([dir]) => !(window.ARCADE_HIDDEN || []).includes((MENU_GAME(dir) || {}).id)).map(([dir, name, what]) => [dir, (MENU_GAME(dir) || {}).name || name, what]);
  function cardHtml() {
    const nav = (n, of, what) => `<div class="nav"><button type="button" data-step="-1" aria-label="Previous ${what}">${A.ICON.back}</button><span>${n} of ${of}</span><button type="button" data-step="1" aria-label="Next ${what}">${A.ICON.next}</button></div>`;
    const close = `<button type="button" class="close" data-close>Close</button>`;
    if (card.type === "menus") return `<p class="eyebrow">From the other games</p><h2 id="mu-card-h">Menus</h2><span class="flo">${A.ICON.flourish}</span>
      <p class="fact">Every treat you have met in each game. Tap a menu to open it.</p>
      <div class="mu-menu-list">${menus().map(([id, name, what]) => `<a class="mu-menu-row" href="../${id}/menu.html?from=museum${G.q ? "&museum=1" : ""}"><img src="img/${id}.jpg" alt="" loading="lazy"><span><b>${esc(name)}</b><small>${esc(what)}</small></span>${A.ICON.next}</a>`).join("")}</div>${close}`;
    if (card.type === "person") {
      const p = A.PEOPLE[card.name];
      return `<div class="art person"><svg viewBox="-16 -26 132 164" aria-hidden="true">${A.framed(card.name)}</svg></div>
        <p class="eyebrow">Very special thanks</p><h2 id="mu-card-h">${esc(card.name)}</h2><span class="flo">${A.ICON.flourish}</span><p class="fact">${esc(p.line)}</p>${nav(NAMES.indexOf(card.name) + 1, NAMES.length, "portrait")}${close}`;
    }
    if (card.type === "dino") {   // a whole dinosaur: its skeleton, how many pieces, and which
      const sets = D.dinos(), n = sets.findIndex((q) => q.id === card.set), st = sets[n]; if (!st) return close;
      let sk = ""; try { sk = window.FOSSIL_ART.skeleton(st.id, st.pieces.filter((p) => p.found).map((p) => p.id)); } catch (e) { sk = ""; }
      return `<div class="art" style="background:#f3e3c4">${sk}</div><h2 id="mu-card-h">${esc(st.name)}</h2><span class="from">${st.got} of ${st.of} pieces${st.complete ? " · complete" : ""}</span><span class="flo">${A.ICON.flourish}</span>
        <p class="fact">${esc(st.line)}</p><ul class="mu-pieces">${st.pieces.map((p) => `<li class="${p.found ? "got" : ""}"><span>${esc(p.name.replace(st.name + " ", "").replace(/^./, (ch) => ch.toUpperCase()))}</span><i>${p.found ? "found" : "not found yet"}</i></li>`).join("")}</ul>
        ${st.got < st.of ? `<p class="fact mu-small">Dig for the rest in Strata.</p>` : ""}${nav(n + 1, sets.length, "dinosaur")}${close}`;
    }
    if (card.type === "strata") {   // a Strata creature (the Strata wing): its skeleton so far, its era, its pieces
      const sets = D.strata(), n = sets.findIndex((q) => q.id === card.set), st = sets[n]; if (!st) return close;
      const E = window.STRATA_FINDS && window.STRATA_FINDS.eraOf(st.era);
      let sk = ""; try { sk = window.STRATA_ART.skeleton(st.id, st.pieces.filter((p) => p.found).map((p) => p.id)); } catch (e) { sk = ""; }
      return `<div class="art" style="background:#f3e3c4">${sk}</div><p class="eyebrow">${esc(E ? E.name + ", " + E.ago : "")}</p><h2 id="mu-card-h">${esc(st.name)}</h2><span class="from">${st.got} of ${st.of} pieces${st.complete ? " · complete" : ""}</span><span class="flo">${A.ICON.flourish}</span>
        <p class="fact">${esc(st.line)}</p><ul class="mu-pieces">${st.pieces.map((p) => `<li class="${p.found ? "got" : ""}"><span>${esc(p.name.replace(st.name + " ", "").replace(/^./, (ch) => ch.toUpperCase()))}</span><i>${p.found ? "found" : "not found yet"}</i></li>`).join("")}</ul>
        ${st.got < st.of ? `<p class="fact mu-small">Dig for the rest in Strata.</p>` : ""}${nav(n + 1, sets.length, "creature")}${close}`;
    }
    if (card.type === "cake") {   // one of the game's cakes in Pudding & Co.'s cabinet
      const k = PAT.card(card.i);
      return `<div class="art${k.found ? "" : " locked"}" style="background:#f6eedd">${k.art}${k.found ? "" : `<span class="mu-q" aria-hidden="true">?</span>`}</div>
        <h2 id="mu-card-h">${esc(k.name)}</h2>${k.found ? `<span class="from">${esc(k.from)}</span>` : ""}<span class="flo">${A.ICON.flourish}</span><p class="fact">${esc(k.fact)}</p>${nav(card.i + 1, PAT.N, "treat")}${close}`;
    }
    const R = ROOMS[route.room], it = list[card.i], bg = it.deep ? ({ reef: "#cdebf1", kelp: "#d5eadb", open: "#4a7fb2", twilight: "#3a6390", midnight: "#2c4b75", trench: "#3d5478" }[it.zone] || "#3a6390") : { fish: "#cfeaf7", cupcake: "#fff1dc", beetle: "#e7f1cf", fossil: "#f3e3c4", plant: "#e4ecd6" }[R.kind];
    return `<div class="art${it.found ? "" : " locked"}" style="background:${bg}">${it.deep && DP ? DP.draw(it.id) : artOf(R.kind, R.kind === "plant" ? Object.assign({}, it, { big: true }) : it)}${it.found ? "" : `<span class="mu-q" aria-hidden="true">?</span>`}</div>
      ${R.kind === "plant" && CV && CV.zoneName ? `<p class="eyebrow">${esc(CV.zoneName(it.zone))}</p>` : ""}<h2 id="mu-card-h">${it.found ? esc(it.name) : it.plant ? "A seed" : "Not found yet"}</h2>${it.found ? `<span class="from">${esc(it.from)}</span>` : ""}<span class="flo">${A.ICON.flourish}</span>
      <p class="fact">${esc(it.found ? it.fact : it.how)}</p>${list.length > 1 ? nav(card.i + 1, list.length, "plaque") : ""}${close}`;
  }
  function openCard(c) {
    if (!card) lastFocus = document.activeElement;
    card = c;
    $("mu-card").innerHTML = ["tl", "tr", "bl", "br"].map((c) => `<i class="rz ${c}">${A.ICON.rosette}</i>`).join("") + cardHtml();
    $("mu-modal").hidden = false; document.body.classList.add("mu-open");
    $("mu-card").scrollTop = 0; $("mu-card").focus({ preventScroll: true });
  }
  function closeCard(quiet) {
    if (!card) return;
    card = null; $("mu-modal").hidden = true; $("mu-card").innerHTML = ""; document.body.classList.remove("mu-open");
    if (!quiet && lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    lastFocus = null;
  }
  function step(d) {
    if (!card) return;
    if (card.type === "person") { const n = NAMES.length; openCard({ type: "person", name: NAMES[(NAMES.indexOf(card.name) + d + n) % n] }); }
    else if (card.type === "dino") { const sets = D.dinos(), n = sets.length, i = sets.findIndex((q) => q.id === card.set); openCard({ type: "dino", set: sets[(i + d + n) % n].id }); }
    else if (card.type === "strata") { const sets = D.strata(), n = sets.length, i = sets.findIndex((q) => q.id === card.set); openCard({ type: "strata", set: sets[(i + d + n) % n].id }); }
    else if (card.type === "cake") { const n = PAT.N; openCard({ type: "cake", i: (card.i + d + n) % n }); }
    else { const n = list.length; openCard({ type: "item", i: (card.i + d + n) % n }); }
  }

  // ---------- taps and keys ----------
  // ---------- press and hold. In the aquarium the fish gather round the finger (museum-aqua-life.js: hold, drop); in the bug
  // zoo the near beetles scuttle away from it and walk back to their own perches when it lifts. A hold is a press of
  // HOLD_MS that has not moved (a moving finger is a scroll); once it is a hold the finger can drag and the page
  // stays put. The tap that would follow a hold is swallowed.
  const HOLD_MS = 300, zooHeld = new Map();
  function zooGrab(sc, x, y) {
    const Z = A.ZOO, K = sc.getBoundingClientRect().width / Z.w, still = calm();
    sc.querySelectorAll(".mu-it").forEach((el) => {
      const p = Z.spots[+el.dataset.i % Z.spots.length]; if (!p || (el.classList.contains("busy") && !zooHeld.has(el))) return;
      const dx = p[0] - x, dy = p[1] - y, d = Math.hypot(dx, dy), rot = el.querySelector(".rot");
      if (d < 88) {
        let ux = d > 1 ? dx / d : 0, uy = d > 1 ? dy / d : -1; const far = Math.min(42, 104 - d);
        if (p[0] > 158 && p[0] < 234 && p[1] > 372 && p[1] < 800) { ux = 0; uy = uy >= 0 ? 1 : -1; }   // on the trunk: up or down it
        else if (p[1] > 800) { uy = 0; ux = ux >= 0 ? 1 : -1; }                                            // on the ground: along it
        const a = Math.atan2(ux, -uy) * 180 / Math.PI, turn = p[2] + ((a - p[2] + 540) % 360 - 180);
        el.classList.add("scut"); zooHeld.set(el, p);
        if (rot) rot.style.transform = `rotate(${(still ? p[2] + Math.max(-22, Math.min(22, turn - p[2])) : turn).toFixed(0)}deg)`;
        if (!still) el.style.transform = `translate(calc(-50% + ${(ux * far * K).toFixed(1)}px), calc(-50% + ${(uy * far * K).toFixed(1)}px))`;
      } else if (zooHeld.has(el)) zooHome(el);
    });
  }
  function zooHome(el) { const p = zooHeld.get(el); zooHeld.delete(el); el.style.transform = ""; const rot = el.querySelector(".rot"); if (rot) rot.style.transform = p && p[2] ? `rotate(${p[2]}deg)` : ""; setTimeout(() => { if (!zooHeld.has(el)) el.classList.remove("scut"); }, 900); }
  let press = null, swallow = 0;
  const pressAt = (cx, cy) => { const sc = $("mu-scene"), b = sc.getBoundingClientRect(), W = route.room === "aquarium" ? AQD : A.ZOO, k = W.w / b.width; return [sc, (cx - b.left) * k, (cy - b.top) * k]; };
  function pressGo() {   // start, or carry on, the hold at the finger
    const [sc, x, y] = pressAt(press.x, press.y);
    if (route.room === "aquarium") return !!(tank && tank.hold(x, y));
    if (!press.on) { tried("bugzoo", "hold"); blip("scurry"); }
    zooGrab(sc, x, y); return true;
  }
  function pressEnd() {
    if (!press) return; clearTimeout(press.t);
    if (press.on) { swallow = Date.now() + 500; if (tank) tank.drop(); [...zooHeld.keys()].forEach(zooHome); }
    press = null;
  }
  document.addEventListener("pointerdown", (e) => {
    pressEnd();
    if (card || route.all || (route.room !== "aquarium" && route.room !== "bugzoo") || (route.room === "bugzoo" && BZ) || !e.target.closest || !e.target.closest("#mu-scene")) return;
    if (route.room === "bugzoo" && e.target.closest(".mu-it")) return;   // a beetle is for its plaque
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, t: setTimeout(() => { if (!press) return; if (pressGo()) press.on = true; else press = null; }, HOLD_MS) };
  });
  const pressMove = (cx, cy) => { if (!press) return; if (!press.on) { if (Math.hypot(cx - press.x, cy - press.y) > 10) pressEnd(); return; } press.x = cx; press.y = cy; pressGo(); };
  document.addEventListener("pointermove", (e) => { if (press && e.pointerId === press.id) pressMove(e.clientX, e.clientY); });
  document.addEventListener("pointerup", (e) => { if (press && e.pointerId === press.id) pressEnd(); });
  document.addEventListener("pointercancel", (e) => { if (press && e.pointerId === press.id && !press.on) pressEnd(); });
  document.addEventListener("touchmove", (e) => { if (press && press.on) { e.preventDefault(); const t = e.touches[0]; if (t) pressMove(t.clientX, t.clientY); } }, { passive: false });
  document.addEventListener("touchend", () => { if (press && press.on) pressEnd(); });
  document.addEventListener("touchcancel", () => pressEnd());
  document.addEventListener("contextmenu", (e) => { if (press) e.preventDefault(); });
  addEventListener("blur", pressEnd);
  document.addEventListener("click", (e) => {
    if (Date.now() < swallow) { swallow = 0; return; }
    const el = e.target.closest ? e.target : e.target.parentElement; if (!el) return;
    const st = el.closest("[data-step]"); if (st) { buzz("light"); step(+st.dataset.step); return; }
    if (el.closest("[data-close]") || el === $("mu-modal")) { closeCard(); return; }
    if (card) return;
    if (route.room === "aquarium" && !route.all && tank && tank.click(el, e)) return;   // the aquarium's chips, playthings and water
    if (el.closest("#mu-snd") && M) { buzz("select"); const on = !M.isOn(); M.setOn(on); soundButton(); if (on) blip("tap", true); return; }
    const person = el.closest("[data-person]"); if (person) { buzz("select"); openCard({ type: "person", name: person.dataset.person }); return; }
    const room = el.closest("[data-room]"); if (room) { buzz("select"); go(room.dataset.room); return; }
    if (route.room === "bugzoo" && !route.all && BZ && BZ.on && BZ.click(e, el)) return;   // the giant tree's beetles, chips and playthings
    if (route.room === "conservatory" && !route.all && CV && CV.on && CV.click(e, el)) return;   // the Conservatory's plants, chips and playthings   // the giant tree's beetles, chips and playthings
    const ps = route.room === "cafe" ? el.closest("[data-pat]") : null; if (ps) { buzz("select"); patJump(+ps.dataset.pat === 1); return; }
    const ck = route.room === "cafe" && !route.all ? el.closest("[data-cake]") : null; if (ck) { buzz("select"); blip("tap", true); openCard({ type: "cake", i: +ck.dataset.cake }); return; }
    const sec = el.closest("[data-sec]"); if (sec) { buzz("select"); dinoJump(+sec.dataset.sec); return; }
    if (el.closest("#mu-more")) { buzz("select"); dinoJump(1); return; }
    const dz = route.room === "dinohall" && !route.all ? el.closest("[data-dance]") : null; if (dz) { dinoDance($("mu-scene"), dz.dataset.dance); return; }
    const dn = el.closest("[data-dino]"); if (dn) { buzz("select"); openCard({ type: "dino", set: dn.dataset.dino }); return; }
    const sn = el.closest("[data-strata]"); if (sn) { buzz("select"); openCard({ type: "strata", set: sn.dataset.strata }); return; }
    if (el.closest("#mu-jzplay")) { buzz("select"); return; }   // the link opens Jazz Jam
    if (el.closest("#mu-all")) { buzz("select"); go(route.room + "/all"); return; }
    const toy = route.room === "cafe" && !route.all ? el.closest("[data-play]") : null; if (toy) { cafePlay($("mu-scene"), toy.getAttribute("data-play")); return; }
    if (el.closest("#mu-mark") && route.room) { buzz("select"); go(""); return; }
    if (route.room === "lounge") { const jz = el.closest("[data-jz]"); if (jz) { buzz("select"); pickTune(jz.dataset.jz === "prev" ? -1 : 1); return; }
      const who = el.closest("[data-who]"); if (who) { if (!requesting()) { buzz("light"); soloFor(who.dataset.who); } return; } }
    let it = el.closest("[data-i]");
    if (it && e.detail && route.room === "bugzoo" && !route.all) {   // (a pointer tap, not a key) a beetle on (or over) the log, the rock or the flower: the plaything wins
      const zs = $("mu-scene"), b = zs.getBoundingClientRect(), k = A.ZOO.w / b.width, x = (e.clientX - b.left) * k, y = (e.clientY - b.top) * k;
      if (zs.contains(it) && zooProp(x, y)) { zooPlay(zs, x, y); return; }
    }
    const sc = !it && route.room && !route.all ? el.closest("#mu-scene") : null;
    if (sc && route.room === "bugzoo") { const b = sc.getBoundingClientRect(), k = A.ZOO.w / b.width, x = (e.clientX - b.left) * k, y = (e.clientY - b.top) * k; if (zooProp(x, y)) { zooPlay(sc, x, y); return; } }   // a plaything is never a near miss
    if (sc && route.room === "bugzoo") {   // a near miss still finds its beetle: the nearest one within 26px
      let bd = 26; sc.querySelectorAll(".mu-it").forEach((b) => { const q = b.getBoundingClientRect(), d = Math.hypot(q.left + q.width / 2 - e.clientX, q.top + q.height / 2 - e.clientY); if (d < bd) { bd = d; it = b; } });
    }
    if (sc && route.room === "bugzoo" && !it) { const b = sc.getBoundingClientRect(), k = A.ZOO.w / b.width; zooPlay(sc, (e.clientX - b.left) * k, (e.clientY - b.top) * k); return; }
    if (it && route.room) {
      const i = +it.dataset.i; buzz("select");
      if (route.room === "aquarium" && !route.all && tank && tank.puff(i)) { setTimeout(() => { it.classList.remove("puff"); if (!card && route.room === "aquarium") openCard({ type: "item", i }); }, 420); return; }   // the pufferfish puffs up first
      openCard({ type: "item", i });
    }
  });
  document.addEventListener("keydown", (e) => {
    if (card) {
      if (e.key === "Escape") { closeCard(); return; }
      if (e.key === "ArrowLeft") { step(-1); return; }
      if (e.key === "ArrowRight") { step(1); return; }
      if (e.key === "Tab") {   // keep the keyboard inside the card
        const f = [...$("mu-card").querySelectorAll("button, a[href]")]; if (!f.length) return;
        const first = f[0], last = f[f.length - 1], at = document.activeElement;
        if (e.shiftKey && (at === first || at === $("mu-card"))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    const t = e.target.closest && e.target.closest(".mu-tap");   // the hall's doors and portraits (and the little museum) are drawn, not buttons
    if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); t.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
  });
  addEventListener("hashchange", show);
  document.addEventListener("visibilitychange", () => document.body.classList.toggle("mu-still", document.hidden));

  // ---------- the Jazz Lounge ----------
  // The band sways in time with the tune (two beats a sway, from the music's own beat), the spotlights shimmer and
  // the tea and the cocoa steam. A tap on a friend is their solo: their spotlight warms up, "<Name>'s solo!" pops up
  // over them with a few notes, they bounce, and the music brings their instrument forward for a few bars from the
  // next beat (js/museum-music.js). The gold bar is the song picker: back, the title, and Next all change the tune,
  // which is remembered. With the sound off a solo still shows, for a few seconds.
  // After the four house tunes, the picker steps on through the Jazz Jam songs you've played (requests, with their
  // stars and gold record from the game): the band plays the real Jazz Jam song, then goes back to its own tune.
  // During a request a tap on a friend does nothing at all (Jaime, 2026-12-28: a spotlight with no solo was confusing);
  // solos are the house tunes' own.
  let castReady = false, soloT = [];
  // the picker's list: the house tunes, then the requests
  const songs = () => (M && M.tunes ? M.tunes.map((name, i) => ({ name, i })) : [{ name: "Teacup Swing", i: 0 }]).concat(M && M.requests ? M.requests() : []);
  function songAt(list) { const r = M && M.requested ? M.requested() : null; if (r) { const k = list.findIndex((s) => s.id === r.id); if (k >= 0) return k; } return M && M.tune ? M.tune() : 0; }
  const tuneName = () => { const l = songs(); return (l[songAt(l)] || l[0]).name; };
  const STAR = (on) => `<svg class="jz-st${on ? "" : " off"}" viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0,-9.5 L2.8,-3.2 L9.6,-2.8 L4.4,1.6 L6,8.4 L0,4.8 L-6,8.4 L-4.4,1.6 L-9.6,-2.8 L-2.8,-3.2 Z" fill="${on ? "#ff9f1c" : "none"}" stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round"${on ? "" : ' opacity=".5"'}/></svg>`;
  const RECORD = `<svg class="jz-st" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="9.5" fill="#e0b04a" stroke="#7a4e32" stroke-width="2.2"/><circle r="6" fill="none" stroke="#f6d784" stroke-width="1.4"/><circle r="3.4" fill="#ffd45e" stroke="#7a4e32" stroke-width="1.6"/></svg>`;
  function jzBar() {
    const l = songs(), i = songAt(l), s = l[i] || l[0], n = l.length;
    const sub = s.id ? `<small class="jz-req">${s.genre ? `${esc(s.genre)}, ` : ""}from Jazz Jam <b>${[0, 1, 2].map((k) => STAR(k < s.stars)).join("")}${s.gold ? RECORD : ""}</b></small>` : `<small>tap to change the song</small>`;
    const said = s.id ? `, a Jazz Jam song${s.genre ? ", " + s.genre : ""}, ${s.stars} of 3 stars${s.gold ? ", a gold record" : ""}` : "";
    $("mu-jz").innerHTML = `<button type="button" class="go jz-arw" data-jz="prev" aria-label="The song before">${A.ICON.back}</button>
      <button type="button" class="t" data-jz="next" aria-label="Now playing: ${esc(s.name)}${esc(said)}, song ${i + 1} of ${n}. Tap to change the song."><span><i>Now playing: </i>${esc(s.name)}</span>${sub}</button>
      <button type="button" class="go" data-jz="next" aria-label="The next song">Next${A.ICON.next}</button>`;
  }
  // the "Now playing" board: a long name gets smaller letters, so it stays on the board
  function boardName(name) { const nm = $("muJzName"); if (!nm) return; nm.textContent = name; nm.setAttribute("font-size", name.length > 19 ? 10.5 : name.length > 16 ? 12 : 14); }
  function drawLounge(sc) {
    sc.style.setProperty("--ar", L.w / L.h);
    sc.innerHTML = L.room({ cast: castReady, tune: tuneName() });
    sc.setAttribute("aria-label", "The Jazz Lounge. The house band is on stage: Lion, Luigi, Snowball, Leelee and Pepper.");
    jzBar(); keepTime(sc); boardName(tuneName()); tried("lounge", "visit");
  }
  // the sway's length follows the tune's beat
  function keepTime(sc) { const b = M && M.beatLen ? M.beatLen() : .45; sc.style.setProperty("--beat", (b * 2).toFixed(3) + "s"); }
  function pickTune(d) {
    if (!M || !M.setTune) return;
    const l = songs(), k = ((songAt(l) + d) % l.length + l.length) % l.length, s = l[k];
    if (!s.id || !M.request || !M.request(s.id)) M.setTune(s.id ? 0 : s.i);
    stopSolo(); retune(true);
    const b = $("mu-jz").querySelector(`[data-jz="${d < 0 ? "prev" : "next"}"]`); if (b) b.focus({ preventScroll: true });
    if (M.isOn() && !M.playing()) M.setOn(true);
  }
  // the bar, the board and the sway follow the song (also when a request ends by itself)
  function retune(fl) {
    const sc = $("mu-scene"); jzBar(); boardName(tuneName());
    if (sc) { keepTime(sc); if (fl) flash(sc, "jz-new", 900); }
  }
  if (M && M.onChange) M.onChange(() => { if (route.room === "lounge" && !route.all) { stopSolo(); retune(true); } });
  function stopSolo() { soloT.forEach(clearTimeout); soloT = []; const sc = $("mu-scene"); if (sc) sc.removeAttribute("data-solo"); }
  const requesting = () => !!(M && M.requested && M.requested());
  function soloFor(who) {
    if (requesting()) return;
    const sc = $("mu-scene"); if (!sc || sc.getAttribute("data-solo") === who) return;
    stopSolo();
    const s = M && M.solo ? M.solo(who) : null, dur = s ? (s.wait + s.dur) * 1000 : 6000;
    sc.setAttribute("data-solo", who);
    // when it ends, the audience is pleased: Capy raises her teacup to the soloist
    soloT.push(setTimeout(() => { if (sc.getAttribute("data-solo") !== who) return; sc.removeAttribute("data-solo"); if (document.contains(sc)) flash(sc, "jz-cheers", 2600); }, dur));
  }

  // ---------- go ----------
  let beetlesFailed = false;
  if (/[?&]cards=big\b/.test(location.search)) document.body.classList.add("mu-cards-big");   // the hall's earlier, taller room cards (for comparing)
  show();
  loadGuest(); loadTreats(); loadGems();
  fetch("../beetle-match/img/beetles.json").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then((b) => { D.setBeetles(b); })
    .catch(() => { beetlesFailed = true; })
    .then(() => { if (!card) { const y = window.scrollY; show(); window.scrollTo(0, y); } });
})();
