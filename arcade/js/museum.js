/* Cozy Arcade Museum: the page (museum.html). App only: js/museum-gate.js has already sent everyone else to the town.
 *
 * Views, by the address's #: "" the entrance hall; #aquarium, #cafe, #bugzoo a room; #aquarium/all (and so on) that
 * room's collection menu, a scrolling grid. Tapping anything on show opens its plaque card; tapping a portrait
 * opens that person's credits card. Arrows on a card step through the set; swiping is never needed.
 *
 * Reads (never writes) fins-frosting-v1 and beetlematch.v1 through museum-data.js, which also holds the
 * secret-tier rule. Stores nothing of its own. The café's guest, the friend serving, the drink and the treat are a
 * new draw on every visit. In the aquarium one small loop swims the sea friends; tapping the water feeds them. */
(function () {
  "use strict";
  const G = window.COZY_MUSEUM || { on: false, q: "" };
  if (!G.on) return;   // the gate is already sending this visitor to the town
  const D = window.MUSEUM_DATA, A = window.MUSEUM_ART, F = window.MUSEUM_FISH;
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const buzz = (k) => { try { if (window.cozyHaptic) window.cozyHaptic(k); } catch (x) { /* fine */ } };

  // ---------- the three rooms ----------
  const ROOMS = {
    aquarium: { kind: "fish", name: "Aquarium", things: "sea friends", plaque: "Sea friends", game: "Two by Two", hint: "Tap a sea friend to read its plaque. Tap the water to feed them." },
    cafe: { kind: "cupcake", name: "Café", things: "cupcakes", plaque: "The cupcake menu", game: "Two by Two", hint: "Tap a cupcake to read its plaque." },
    bugzoo: { kind: "beetle", name: "Bug Zoo", things: "beetles", plaque: "The beetle book", game: "Beetle Match", hint: "Tap a beetle to read its plaque." },
  };
  const ORDER = ["aquarium", "cafe", "bugzoo"];

  // Two by Two's own cupcake drawings (its stickers.js). If that file is missing, the cupcakes simply have no picture.
  const CAKE_URL = [];
  const cakeUrl = (i) => {
    if (CAKE_URL[i] === undefined) { try { CAKE_URL[i] = window.FF_STICKERS.cupcake[i]() || ""; } catch (e) { CAKE_URL[i] = ""; } }
    return CAKE_URL[i];
  };
  const artOf = (kind, it) => kind === "fish" ? F.draw(it.id)
    : kind === "cupcake" ? (cakeUrl(it.tier - 1) ? `<img src="${cakeUrl(it.tier - 1)}" alt="">` : "<svg viewBox=\"0 0 10 10\"></svg>")
    : `<img src="${esc(it.img)}" alt="" loading="lazy" decoding="async">`;
  const countLine = (room) => { const c = D.count(ROOMS[room].kind); return `${c.got} of ${c.of} ${ROOMS[room].things}`; };

  // a thing not found yet, in a scene: its shape in one flat colour (no "?" here; the book and the card keep theirs)
  const urlOf = (kind, it) => kind === "fish" ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(F.draw(it.id).replace(/^<svg(?![^>]*xmlns)/, '<svg xmlns="http://www.w3.org/2000/svg"'))
    : kind === "cupcake" ? cakeUrl(it.tier - 1) : it.img;
  const shape = (kind, it, colour) => { const u = String(urlOf(kind, it) || "").replace(/'/g, "%27").replace(/\(/g, "%28").replace(/\)/g, "%29");
    return `<span class="mu-sil" style="background-color:${colour};-webkit-mask-image:url('${esc(u)}');mask-image:url('${esc(u)}')"><img src="${esc(u)}" alt=""></span>`; };
  const SHADE = { fish: "#7fb4cf", cupcake: "#e2c9a4", leaf: "#3f8558", bark: "#7a5038" };

  // ---------- the café's people (a new draw every visit): a guest at the table and a second friend serving, both
  // dressed in their closet outfits by the closet's own code ----------
  const drink = pick(A.DRINKS), treat = pick(A.TREATS);
  let guest = null, server = null;   // { id, name } once the closet's drawings have loaded
  function friendSvg(who, box) {
    const V = window.COZY_VISIT; if (!who || !V) return "";
    let s = null; try { s = V.drawFriend(who.id, { viewBox: "-50 -40 300 290" }); } catch (e) { s = null; }
    if (typeof s !== "string" || !/^\s*<svg[\s>]/.test(s)) return "";
    return s.replace(/^\s*<svg/, `<svg x="${box.x.toFixed(1)}" y="${box.y.toFixed(1)}" width="${box.w.toFixed(1)}" height="${box.h.toFixed(1)}"`);
  }
  function seatGuest() {
    const c = $("muCafeGuest"); if (c) c.innerHTML = friendSvg(guest, A.stand(...A.CAFE.guest));
    const b = $("muCafeServer"); if (b) b.innerHTML = friendSvg(server, A.stand(...A.CAFE.server));
    const d = $("muCafeDrink"); if (d) d.classList.toggle("mu-sip", !!guest);
    const sc = $("mu-scene"); if (sc && route.room === "cafe" && guest) sc.setAttribute("aria-label", `The café. ${guest.name} is in today, with ${drink.name} and ${treat.name}.${server ? ` ${server.name} is behind the counter.` : ""}`);
  }
  const addScript = (src, then) => { const s = document.createElement("script"); s.src = src; s.async = true; s.onload = then; document.head.appendChild(s); };
  function loadGuest() {
    addScript("../dress-up/js/visit.js", () => {
      const V = window.COZY_VISIT; if (!V || typeof V.drawFriend !== "function") return;
      Promise.resolve(V.ready).then(() => {
        const cast = (V.friends() || []).filter((f) => f && typeof f.id === "string");
        if (!cast.length) return;
        guest = pick(cast); server = cast.length > 1 ? pick(cast.filter((f) => f.id !== guest.id)) : null; seatGuest();
      }).catch(() => { /* the table stays set, with nobody at it */ });
    });
  }
  // real cookies from Cookie Box for the jar and a Cake Stacks cake for under the dome: those games' own drawings,
  // shrunk (outlines kept bold enough to read). If either file is missing, the plain drawn ones stay.
  const JAR = [["chocoBiscuit", -11, -9], ["sweetheart", 9, -10], ["mintFlower", -1, -20], ["honeyTeddy", -12, -31], ["twinkleStar", 10, -32], ["pinkScallop", -1, -38]];
  let treats = { jar: "", cake: "" };
  function fillTreats() {
    const j = $("muJar"); if (j && treats.jar) j.innerHTML = treats.jar;
    const c = $("muDomeCake"); if (c && treats.cake) c.innerHTML = treats.cake;
  }
  function loadTreats() {
    addScript("../cookie-box/js/cookies.js", () => { try {
      /* global Art */ const CB = typeof Art !== "undefined" ? Art : null; if (!CB || typeof CB.design !== "function") return;
      treats.jar = JAR.map(([key, x, y]) => { const s = CB.design(key, 17); if (typeof s !== "string" || !/^<svg/.test(s)) throw new Error("no cookie");
        return s.replace(/ width="[^"]*" height="[^"]*"/, "").replace(/^<svg/, `<svg x="${x - 8.5}" y="${y - 8.5}" width="17" height="17"`).replace('stroke-width="3.4"', 'stroke-width="10"'); }).join("");
      fillTreats(); } catch (e) { treats.jar = ""; } });
    addScript("../cake-stacks/js/art.js", () => { try {
      const s = window.ART && typeof window.ART.cake === "function" ? window.ART.cake(3, 4) : ""; if (typeof s !== "string" || !/^<svg/.test(s)) return;
      treats.cake = s.replace(/^<svg/, `<svg x="-28" y="-60.4" width="56" height="56"`); fillTreats(); } catch (e) { treats.cake = ""; } });
  }

  // every cupcake stands by its paper cup: all the cups one width, every cup's foot on the shelf, toppings free to
  // rise. Each drawing is measured once (the lowest painted row is the cup's foot; the cup's width is read just above it).
  const CUP = [], CUP_W = .57, CUP0 = { w: 1.36, drop: .13 };
  const cupStyle = (i) => { const c = CUP[i] || CUP0; return `width:${(100 * c.w).toFixed(1)}%;transform:translate(-50%,${(100 * c.drop).toFixed(1)}%)`; };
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
        CUP[t] = { w: CUP_W / (((b - a + 1) / N) * 25 / 18), drop: (N - 1 - foot) / N };
        document.querySelectorAll(`.mu-case .mv[data-tier="${t}"]`).forEach((m) => { m.style.cssText = cupStyle(t); });
      } catch (e) { /* the usual size stays */ } };
      im.src = url; }
  }

  // ---------- soft sounds (the aquarium's feeding), each with its light buzz ----------
  let ac = null;
  function blip(kind) {
    buzz("light");
    try {
      if (navigator.userActivation && !navigator.userActivation.isActive) return;   // sound only ever follows a real tap
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = "sine";
      if (kind === "drop") { o.frequency.setValueAtTime(640, t); o.frequency.exponentialRampToValueAtTime(300, t + .16); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .24); }
      else { o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(1350, t + .06); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.04, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .11); }
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .3);
    } catch (e) { /* no sound, no matter */ }
  }

  // ---------- routing ----------
  let route = { room: null, all: false };
  function parse() {
    const [r, sub] = location.hash.replace(/^#/, "").split("/");
    return ROOMS[r] ? { room: r, all: sub === "all" } : { room: null, all: false };
  }
  const go = (hash) => { if (location.hash.replace(/^#/, "") === hash) show(); else location.hash = hash; };

  function header() {
    const r = route.room ? ROOMS[route.room] : null, back = $("mu-back");
    $("mu-back-ic").innerHTML = A.ICON.back + (r ? "" : A.ICON.town);
    $("mu-back-t").textContent = !r ? "Town" : route.all ? r.name : "Museum";
    back.setAttribute("href", !r ? "town.html" + G.q : "#" + (route.all ? route.room : ""));
    back.setAttribute("aria-label", !r ? "Back to the town" : route.all ? `Back to the ${r.name}` : "Back to the museum's hall");
    $("mu-h").textContent = !r ? "Museum" : route.all ? r.plaque : r.name;
    $("mu-sub").textContent = !r ? "your collections, on show" : countLine(route.room);
    const mk = $("mu-mark"); mk.innerHTML = A.ICON.museum;   // inside a room, the little museum is a way back to the hall
    if (r) { mk.removeAttribute("aria-hidden"); mk.setAttribute("role", "link"); mk.setAttribute("tabindex", "0"); mk.setAttribute("aria-label", "Back to the museum's hall"); mk.classList.add("mu-tap"); }
    else { mk.setAttribute("aria-hidden", "true"); mk.removeAttribute("role"); mk.removeAttribute("tabindex"); mk.removeAttribute("aria-label"); mk.classList.remove("mu-tap"); }
    document.title = r ? `${r.name}: Cozy Arcade Museum` : "Cozy Arcade Museum";
  }

  // ---------- the entrance hall ----------
  function drawHall() {
    const done = {}; ORDER.forEach((id) => { const c = D.count(ROOMS[id].kind); done[id] = c.of > 0 && c.got >= c.of; });
    $("mu-hall-art").innerHTML = A.hall({ fish: (id) => F.inner(id), cake: cakeUrl, drink, treat, done });
    const thumb = { aquarium: F.draw("clownfish"), cafe: cakeUrl(1) ? `<img src="${cakeUrl(1)}" alt="">` : "", bugzoo: `<img src="../beetle-match/img/beetles/golden.svg" alt="">` };
    const fill = { aquarium: "#cfeaf7", cafe: "#ffe9c4", bugzoo: "#dcefc4" };
    $("mu-cards").innerHTML = ORDER.map((id) => `<button type="button" class="mu-door-card" data-room="${id}">
      <span class="pic" style="background:${fill[id]}">${thumb[id]}</span><b>${ROOMS[id].name}</b><small>${countLine(id).replace(/ of (\d+) .*/, " of $1")}<i> ${ROOMS[id].things}</i></small><span class="go">Go in${A.ICON.next}</span></button>`).join("");
    seatGuest();
  }

  // ---------- the rooms ----------
  // one thing on show, as a button over the scene: x, y, w in scene units (W wide, H tall)
  function item(it, i, x, y, w, W, H, o = {}) {
    return `<button type="button" class="mu-it${it.found ? "" : " locked"}${o.cls ? " " + o.cls : ""}" data-i="${i}" aria-label="${esc(it.found ? it.name : "Not found yet")}" style="left:${(100 * x / W).toFixed(2)}%;top:${(100 * y / H).toFixed(2)}%;width:${(100 * w / W).toFixed(2)}%">
      <span class="rot"${o.rot ? ` style="transform:rotate(${o.rot}deg)"` : ""}><span class="mv"${o.mv ? ` style="${o.mv}"` : ""}>${o.art}</span></span></button>`;
  }
  let list = [];   // what the open room shows, in the order the cards step through
  function drawRoom() {
    const id = route.room, R = ROOMS[id], sc = $("mu-scene");
    list = D.shown(R.kind);
    const c = D.count(R.kind), full = c.of > 0 && c.got >= c.of;
    $("mu-room").className = "mu-view mu-room-" + id;
    $("mu-all").innerHTML = `${A.ICON.plaque}<span class="t">${esc(R.plaque)}<small>${c.got} of ${c.of} found<i> in ${esc(R.game)}</i></small></span><span class="go">See all${A.ICON.next}</span>`;
    $("mu-hint").textContent = id === "aquarium" && calm() ? R.hint.replace(/ Tap the water.*/, "") : R.hint;
    sc.setAttribute("role", "group"); sc.setAttribute("aria-label", "The " + R.name);
    if (id === "aquarium") {
      const T = A.TANK; sc.style.setProperty("--ar", T.w / T.h);
      sc.innerHTML = A.tankRoom({ raft: list.some((it) => it.id === "betta" && it.found) }) + list.map((it, i) => { const d = T.fish[it.id]; if (!d) return "";
        return item(it, i, 0, 0, d[0] * [.8, 1, 1.1][d[2]], T.w, T.h, { art: it.found ? F.draw(it.id) : shape("fish", it, SHADE.fish), cls: "sim " + d[1] }); }).join("") + `<div class="mu-fx" aria-hidden="true"></div>` + A.tankFront({ done: full });
      startTank(sc);
    } else if (id === "cafe") {
      const C = A.CAFE, box = C.caseFor(list.length), [x, y, w, h, cols, rows] = box; sc.style.setProperty("--ar", C.w / C.h);
      const cells = list.map((it, i) => `<button type="button" class="mu-it${it.found ? "" : " locked"}" data-i="${i}" aria-label="${esc(it.found ? it.name : "Not found yet")}"><span class="mv" data-tier="${it.tier - 1}" style="${cupStyle(it.tier - 1)}">${it.found ? artOf("cupcake", it) : shape("cupcake", it, SHADE.cupcake)}</span></button>`).join("");
      sc.innerHTML = A.cafeRoom({ box, drink, treat, got: c.got, of: c.of }) + `<div class="mu-case" style="left:${100 * x / C.w}%;top:${100 * y / C.h}%;width:${100 * w / C.w}%;height:${100 * h / C.h}%;grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr)">${cells}</div>`;
      measureCups(15); seatGuest(); fillTreats();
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
  }

  // ---------- the aquarium's life: one small loop swims every friend (found or still a silhouette) ----------
  // Lane swimmers cross the tank and back: a pause at the glass, a quick turn, big fish slow and small fish quicker,
  // rising and falling a little. The koi circle each other once a minute; the whale blows bubbles; the clownfish
  // pops out of its anemone; the jellyfish drifts up and down. Tapping the water drops flakes and the nearest swim up.
  const calm = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  let tank = null;
  function stopTank() { if (tank) { cancelAnimationFrame(tank.raf); removeEventListener("resize", tank.draw); tank = null; } }
  function startTank(sc) {
    stopTank();
    const T = A.TANK, fx = sc.querySelector(".mu-fx"), still = calm();
    const lanes = T.lanes.filter((id) => list.some((it) => it.id === id));
    const fish = [], by = {}, bits = [];
    list.forEach((it, i) => {
      const d = T.fish[it.id], el = sc.querySelector(`.mu-it[data-i="${i}"]`); if (!d || !el) return;
      const w = d[0] * [.8, 1, 1.1][d[2]], f = { id: it.id, el, mv: el.querySelector(".mv"), w, kind: d[1], found: it.found, dir: i % 2 ? 1 : -1, face: 0, t: i * 3.7, wait: 0, turned: true, mode: "swim" };
      if (f.kind === "lane" || f.kind === "low") {
        const k = lanes.indexOf(it.id), n = Math.max(1, lanes.length);
        f.hy = f.kind === "low" ? T.home[it.id][1] : T.top + (k + .5) * (T.bottom - T.top) / n;
        f.x0 = T.left + w * .42; f.x1 = T.right - w * .42; f.speed = (f.x1 - f.x0) / (w >= 120 ? 85 : w < 80 ? 34 : 52);
        f.x = f.x0 + (f.x1 - f.x0) * ((i * .37 + .21) % 1); f.y = f.hy;
      } else { f.x = f.hx = T.home[it.id][0]; f.y = f.hy = T.home[it.id][1]; if (f.kind === "surface") f.dir = 1; }
      el.style.zIndex = d[1] === "glass" ? 4 : d[2] + 1; fish.push(f); by[it.id] = f;
    });
    const sign = (v) => v < 0 ? -1 : 1, lim = (v, m) => Math.max(-m, Math.min(m, v));
    // swim towards a point at speed v; turns to face the way it is going. Returns how far is left.
    const seek = (f, tx, ty, v, dt) => { const dx = tx - f.x, dy = ty - f.y, far = Math.hypot(dx, dy); if (far > .01) { const s = Math.min(1, v * dt / far); f.x += dx * s; f.y += dy * s; } if (Math.abs(dx) > 5) f.dir = sign(dx); return far; };
    const bit = (cls, x, y, vx, vy, life, wait = 0) => { const el = document.createElement("i"); el.className = cls; el.style.opacity = "0"; fx.appendChild(el); bits.push({ el, x, y, vx, vy, life, age: -wait, food: cls.indexOf("mu-flake") === 0, ph: Math.random() * 6 }); };
    const food = () => bits.filter((b) => b.food && !b.gone);
    let clock = 0, nextDance = 18, nextSpout = 7;
    function step(dt) {
      clock += dt;
      const flakes = food();
      // the koi's circling dance, once a minute
      const k1 = by.koi, k2 = by.goldenkoi;
      if (k1 && k2 && clock > nextDance) { nextDance = clock + 60; if (k1.mode === "swim" && k2.mode === "swim") { k1.mode = k2.mode = "dance"; k1.dt = k2.dt = 0; k1.ph = 0; k2.ph = Math.PI; } }
      // the whale's bubble spout
      const wh = by.whale;
      if (wh && wh.found && clock > nextSpout) { nextSpout = clock + 20; for (let j = 0; j < 5; j++) bit("mu-pbub", wh.x + wh.dir * wh.w * .13 + (j % 2 ? 3 : -3), wh.y - wh.w * .2, (j - 2) * 1.6, -20 - j * 2, 2.6, j * .22); }
      fish.forEach((f) => {
        f.t += dt;
        if (f.mode === "feed") {
          let best = null, bd = 1e9; flakes.forEach((b) => { if (b.gone) return; const d = Math.hypot(b.x - f.x, b.y - f.y); if (d < bd) { bd = d; best = b; } });
          if (!best) { f.mode = "swim"; return; }
          const side = Math.abs(best.x - f.x) > 5 ? sign(best.x - f.x) : f.dir, far = seek(f, best.x - side * f.w * .36, best.y, f.w >= 120 ? 26 : 40, dt);
          if (far < 4) { best.gone = true; best.life = Math.min(best.life, best.age + .15); const a = f.mv.firstElementChild; if (a) { a.classList.remove("nib"); void a.offsetWidth; a.classList.add("nib"); } blip("nib"); }
        } else if (f.mode === "dance") {
          f.dt += dt; const a = f.dt * 2 * Math.PI / 6.5 + f.ph, r = Math.min(1, f.dt / 2), cy = (k1.hy + k2.hy) / 2;
          seek(f, 195 + 52 * r * Math.cos(a), cy + 26 * r * Math.sin(a), 44, dt);
          if (f.dt > 13) f.mode = "swim";
        } else if (f.kind === "lane" || f.kind === "low") {
          if (f.x < f.x0 - 1) f.dir = 1; else if (f.x > f.x1 + 1) f.dir = -1;
          if (f.wait > 0) { f.wait -= dt; if (f.wait <= .2 && !f.turned) { f.dir = -f.dir; f.turned = true; } }
          else { f.x += f.dir * f.speed * dt; if ((f.dir < 0 && f.x <= f.x0) || (f.dir > 0 && f.x >= f.x1)) { f.wait = .7; f.turned = false; } }   // at the glass: a half-second pause, then the turn
          f.y += lim(f.hy + 8 * Math.sin(f.t * .42) - f.y, 14 * dt);
        } else if (f.kind === "surface") { seek(f, f.hx + 9 * Math.sin(f.t * .21), f.hy + 4 * Math.sin(f.t * .7), 16, dt); if (Math.abs(f.x - f.hx) < 12) f.dir = 1; }
        else if (f.kind === "drift") { f.x = f.hx + 6 * Math.sin(f.t * .2); f.y = f.hy + 60 * Math.sin(f.t * .11); }
        else if (f.kind === "nest") { const out = f.t % 11 > 6.5 && f.t % 11 < 9.6; const far = seek(f, f.hx + (out ? 30 : 0), f.hy - (out ? 44 : 0), 24, dt); if (!out && far < 1) f.dir = 1; }
      });
      for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.age += dt; if (b.age < 0) continue;
        b.x += (b.vx + (b.food ? 5 * Math.sin(b.age * 2.2 + b.ph) : 0)) * dt; b.y += b.vy * dt;
        if (b.food && b.y > T.sand && !b.gone) { b.gone = true; b.life = Math.min(b.life, b.age + .6); b.vy = 0; }
        if (b.age >= b.life) { b.el.remove(); bits.splice(i, 1); } }
    }
    function draw() {
      const K = sc.clientWidth / T.w; if (!K) return;
      fish.forEach((f) => { f.el.style.transform = `translate(${(f.x * K).toFixed(1)}px,${(f.y * K).toFixed(1)}px) translate(-50%,-50%)`; if (f.face !== f.dir) { f.face = f.dir; f.mv.style.transform = f.dir > 0 ? "scaleX(-1)" : ""; } });
      bits.forEach((b) => { if (b.age < 0) return; b.el.style.transform = `translate(${(b.x * K).toFixed(1)}px,${(b.y * K).toFixed(1)}px)`; b.el.style.opacity = Math.max(0, Math.min(1, (b.life - b.age) / .5, b.age / .2 + .2)).toFixed(2); });
    }
    // flakes at the tap; the nearest few swimmers come up for them
    function feed(x, y) {
      if (still || x < T.left + 6 || x > T.right - 6 || y < T.surface - 14 || y > T.sand || food().length > 14) return false;
      for (let j = 0; j < 6; j++) bit("mu-flake f" + (j % 3), Math.max(T.left + 8, Math.min(T.right - 8, x + (j - 2.5) * 7 + (Math.random() - .5) * 6)), T.surface + 4 + Math.random() * 6, 0, 11 + Math.random() * 5, 60, j * .06);
      fish.filter((f) => (f.kind === "lane" || f.kind === "surface") && f.mode === "swim").map((f) => [Math.hypot(f.x - x, (f.y - T.surface) * .6), f]).sort((a, b) => a[0] - b[0]).slice(0, 4).forEach(([, f]) => { f.mode = "feed"; f.wait = 0; f.turned = true; });
      blip("drop"); return true;
    }
    let last = 0;
    const frame = (now) => { if (!tank) return; tank.raf = requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; if (card || document.hidden) return; step(dt); draw(); };
    tank = { raf: 0, draw, feed, puff: (i) => { const f = fish.find((q) => q.el.dataset.i === String(i)); return !!(f && f.id === "pufferfish" && f.found && !still && f.el.classList.add("puff") === undefined); } };
    if (still) { fish.forEach((f) => { if (f.kind === "lane" || f.kind === "low") f.x = f.dir > 0 ? f.x0 + (f.x1 - f.x0) * .3 : f.x0 + (f.x1 - f.x0) * .7; }); addEventListener("resize", draw); draw(); }
    else { draw(); tank.raf = requestAnimationFrame(frame); }
  }
  function drawList() {
    const R = ROOMS[route.room], c = D.count(R.kind);
    list = D.shown(R.kind);
    let order = list.map((it, i) => i), head = () => "";
    if (R.kind === "beetle") {   // found first, then the ones still to find, each under its heading
      const got = order.filter((i) => list[i].found), not = order.filter((i) => !list[i].found);
      order = got.concat(not);
      head = (k) => k === 0 && got.length ? `<h2 class="mu-section">Found</h2>` : k === got.length && not.length ? `<h2 class="mu-section">Not found yet</h2>` : "";
      list = order.map((i) => list[i]); order = list.map((it, i) => i);
    }
    $("mu-intro").textContent = c.of ? `${c.got} of ${c.of} ${R.things} found in ${R.game}. Tap one to read its plaque.` : "Nothing here just yet.";
    $("mu-grid").innerHTML = order.map((i, k) => { const it = list[i];
      return `${head(k)}<button type="button" class="mu-cell${it.found ? "" : " locked"}" data-i="${i}"><span class="art">${artOf(R.kind, it)}${it.found ? "" : `<span class="mu-q" aria-hidden="true">?</span>`}</span><b>${it.found ? esc(it.name) : "Not found yet"}</b></button>`; }).join("");
  }

  function show() {
    closeCard(true); stopTank();
    route = parse();
    header();
    $("mu-hall").hidden = !!route.room; $("mu-room").hidden = !route.room || route.all; $("mu-list").hidden = !route.room || !route.all;
    if (!route.room) drawHall(); else if (route.all) drawList(); else drawRoom();
    window.scrollTo(0, 0);
  }

  // ---------- the plaque card and the credits card ----------
  let card = null, lastFocus = null;   // card: { type: "item", i } or { type: "person", name }
  const NAMES = Object.keys(A.PEOPLE);
  function cardHtml() {
    const nav = (n, of, what) => `<div class="nav"><button type="button" data-step="-1" aria-label="Previous ${what}">${A.ICON.back}</button><span>${n} of ${of}</span><button type="button" data-step="1" aria-label="Next ${what}">${A.ICON.next}</button></div>`;
    const close = `<button type="button" class="close" data-close>Close</button>`;
    if (card.type === "person") {
      const p = A.PEOPLE[card.name];
      return `<div class="art person"><svg viewBox="-16 -26 132 164" aria-hidden="true">${A.framed(card.name)}</svg></div>
        <p class="eyebrow">Very special thanks</p><h2 id="mu-card-h">${esc(card.name)}</h2><span class="flo">${A.ICON.flourish}</span><p class="fact">${esc(p.line)}</p>${nav(NAMES.indexOf(card.name) + 1, NAMES.length, "portrait")}${close}`;
    }
    const R = ROOMS[route.room], it = list[card.i], bg = { fish: "#cfeaf7", cupcake: "#fff1dc", beetle: "#e7f1cf" }[R.kind];
    return `<div class="art${it.found ? "" : " locked"}" style="background:${bg}">${artOf(R.kind, it)}${it.found ? "" : `<span class="mu-q" aria-hidden="true">?</span>`}</div>
      <h2 id="mu-card-h">${it.found ? esc(it.name) : "Not found yet"}</h2>${it.found ? `<span class="from">${esc(it.from)}</span>` : ""}<span class="flo">${A.ICON.flourish}</span>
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
    else { const n = list.length; openCard({ type: "item", i: (card.i + d + n) % n }); }
  }

  // ---------- taps and keys ----------
  document.addEventListener("click", (e) => {
    const el = e.target.closest ? e.target : e.target.parentElement; if (!el) return;
    const st = el.closest("[data-step]"); if (st) { buzz("light"); step(+st.dataset.step); return; }
    if (el.closest("[data-close]") || el === $("mu-modal")) { closeCard(); return; }
    if (card) return;
    const person = el.closest("[data-person]"); if (person) { buzz("select"); openCard({ type: "person", name: person.dataset.person }); return; }
    const room = el.closest("[data-room]"); if (room) { buzz("select"); go(room.dataset.room); return; }
    if (el.closest("#mu-all")) { buzz("select"); go(route.room + "/all"); return; }
    if (el.closest("#mu-mark") && route.room) { buzz("select"); go(""); return; }
    let it = el.closest("[data-i]");
    const sc = !it && route.room && !route.all ? el.closest("#mu-scene") : null;
    if (sc && route.room === "aquarium" && tank) { const b = sc.getBoundingClientRect(), k = A.TANK.w / b.width; tank.feed((e.clientX - b.left) * k, (e.clientY - b.top) * k); return; }
    if (sc && route.room === "bugzoo") {   // a near miss still finds its beetle: the nearest one within 26px
      let bd = 26; sc.querySelectorAll(".mu-it").forEach((b) => { const q = b.getBoundingClientRect(), d = Math.hypot(q.left + q.width / 2 - e.clientX, q.top + q.height / 2 - e.clientY); if (d < bd) { bd = d; it = b; } });
    }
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
        const f = [...$("mu-card").querySelectorAll("button")]; if (!f.length) return;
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

  // ---------- go ----------
  let beetlesFailed = false;
  if (/[?&]cards=big\b/.test(location.search)) document.body.classList.add("mu-cards-big");   // the hall's earlier, taller room cards (for comparing)
  show();
  loadGuest(); loadTreats();
  fetch("../beetle-match/img/beetles.json").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then((b) => { D.setBeetles(b); })
    .catch(() => { beetlesFailed = true; })
    .then(() => { if (!card) { const y = window.scrollY; show(); window.scrollTo(0, y); } });
})();
