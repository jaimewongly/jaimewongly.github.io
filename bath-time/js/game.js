/* Ducks Ahoy!: the game. Rules in rules.js, the friends' brains in bots.js, every picture in art.js, the friends'
   drawings in friends.js (from the Dress-Up Closet), the win shows in wins.js and every sound in sound.js. */
(() => {
  "use strict";
  const R = window.RULES, N = R.N, $ = (id) => document.getElementById(id);
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

  // ---------------- the friends ----------------
  // Any friend from the Dress-Up Closet can be invited (Jaime): the list is the closet's own cast (COZY_VISIT.friends(),
  // from ../dress-up/js/visit.js), so nobody goes missing. Until it's here, or offline without it, the three friends
  // baked into friends.js stand in.
  const BAKED = [{ id: "capy", name: "Capy" }, { id: "pip", name: "Pip" }, { id: "gator", name: "Pickle" }];
  let CAST = BAKED.slice();
  const ID = /^[a-z][a-z0-9-]{0,23}$/;
  const nameOf = (id) => (CAST.find((f) => f.id === id) || BAKED.find((f) => f.id === id) || { name: "Your friend" }).name;

  // ---------------- play styles: each game, the friend quietly plays one of these (never a difficulty, Jaime) ----------------
  // What they say hints at how they're looking. How each style looks for toys is in bots.js. Nobody ever looks in the
  // same square twice (bots.js only picks squares not yet looked at).
  const STYLES = {
    dreamy: {
      bot: "easy",
      hello: ["Shall we float a while and play?", "A game in the sun? Lovely.", "Let's take it nice and slow."],
      hide: ["I'm hiding mine somewhere comfy. No peeking!", "Mmm, my ducks like the warm corner...", "Take your time. I'll wait."],
      think: ["Hmm...", "Let me float on it...", "Wherever the breeze takes me...", "Dreamy thinking...", "Mmm, somewhere over here..."],
      youMiss: ["Just water. Lovely water.", "Nothing there. Try another square?", "Splish!"],
      youHit: ["Oh! You found something.", "Mmm, you're good at this.", "Ooh, a find!"],
      meMiss: ["Splash! Only water.", "Hm, just bubbles.", "Oh, nothing there. That's fine."],
      meHit: ["Oh! I found something!", "Ooh, a find! Was that a duck?", "Something's there? How nice."],
      win: ["I found them all? Oh my. Good game!", "Wheee... I did it! Thank you for playing."],
      lose: ["You found them all! Well done, friend.", "All of them! You're a natural."],
      hint: ["Ooh, maybe there?", "I'd look there, if I were you..."],
    },
    splashy: {
      bot: "medium",
      hello: ["Ready to splash about?", "I love a good game! Let's play!", "Into the harbour we go!"],
      hide: ["Hiding my toys... no peeking!", "I know just the spot for my boats!", "Ready when you are!"],
      think: ["Splash here? Or there?", "Hop, skip, every other square!", "Ooh, let me see!", "Splishy splashy...", "Hmm, hmm!"],
      youMiss: ["Splash! Just water!", "Nothing there! Keep going!", "Only bubbles!"],
      youHit: ["You found something!", "Whoa, nice find!", "Ooh, good one!"],
      meMiss: ["Splash! Just water.", "Nothing there. Next square!", "Only bubbles. Hop on!"],
      meHit: ["Found something!", "Ooh! Now I'll splash all around it!", "A find! Hee hee!"],
      win: ["I found them all! Good game!", "Splash! That was so much fun!"],
      lose: ["You found every one! Amazing!", "You got them all! Again, again?"],
      hint: ["I'd try there!", "Ooh, that one looks splashy!"],
    },
    sneaky: {
      bot: "hard",
      hello: ["I'm sneakier than I look.", "Ready? I watch the ripples, then I find.", "Let's play. I'll be very quiet."],
      hide: ["Hiding mine where you'd never look...", "Done hiding. Take your time.", "No peeking, now."],
      think: ["Let me read the water...", "Quiet, quiet...", "The ripples say...", "Patience, patience...", "Hmm. Sneaky options."],
      youMiss: ["Just water. Keep looking.", "Splash. Not there.", "Hmph, nothing."],
      youHit: ["Hmph. Lucky look.", "Okay, okay, you found something.", "Hey! Good eye."],
      meMiss: ["Splash. Hm.", "Not there. Noted.", "Water. Interesting."],
      meHit: ["Aha! Found one.", "Something's here. Just as the ripples said.", "Got something. Now, around it..."],
      win: ["Found them all. Good game, though.", "Got you this time. Rematch?"],
      lose: ["You out-sneaked me. Nice!", "Well, I didn't see that coming. Well played!"],
      hint: ["Psst... there, maybe.", "I'd look there, if I were you."],
    },
  };
  const STYLE_IDS = Object.keys(STYLES);
  // games saved before play styles: each of the first three friends kept the way they used to play
  const OLD_STYLE = { capy: "dreamy", pip: "splashy", gator: "sneaky" };
  const L = (k) => STYLES[(G && STYLES[G.style]) ? G.style : "splashy"][k];

  // ---------------- saved things (a damaged save never stops the game) ----------------
  const KEY = "ducksahoy.v1";
  const isObj = (o) => o && typeof o === "object" && !Array.isArray(o);
  function load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!isObj(s)) s = {};
    const out = { pal: typeof s.pal === "string" && ID.test(s.pal) ? s.pal : "capy", lastStyle: STYLES[s.lastStyle] ? s.lastStyle : null, opts: { sound: true }, rec: {}, winIdx: 0, seenHelp: !!s.seenHelp, game: null };
    if (isObj(s.opts)) { if (typeof s.opts.sound === "boolean") out.opts.sound = s.opts.sound; }
    if (isObj(s.rec)) for (const k of Object.keys(s.rec)) if (ID.test(k) && isObj(s.rec[k])) out.rec[k] = { w: +s.rec[k].w || 0, l: +s.rec[k].l || 0 };
    out.winIdx = Number.isInteger(s.winIdx) ? s.winIdx : 0;
    if (goodGame(s.game)) { out.game = s.game; if (!STYLES[out.game.style]) out.game.style = OLD_STYLE[out.game.pal] || "splashy"; }
    return out;
  }
  function goodFleet(f) {
    if (!Array.isArray(f) || f.length !== R.FLEET.length) return false;
    return R.FLEET.every((t) => { const m = f.find((x) => isObj(x) && x.id === t.id); return m && m.len === t.len && Number.isInteger(m.r) && Number.isInteger(m.c) && R.fits(m, f); });
  }
  const goodShots = (s) => isObj(s) && Object.keys(s).every((k) => /^\d+$/.test(k) && +k < N * N && typeof s[k] === "boolean");
  function goodGame(g) {
    return isObj(g) && typeof g.pal === "string" && ID.test(g.pal) && goodFleet(g.mine) && goodFleet(g.theirs) && goodShots(g.my) && goodShots(g.their) &&
      ["hide", "play", "over"].includes(g.phase) && ["me", "them"].includes(g.turn);
  }
  let S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: play on without saving */ } };
  const rec = (k) => S.rec[k] || { w: 0, l: 0 };
  SND.set(S.opts.sound);

  // ---------------- friend drawings: the closet's, in the player's saved closet outfit when there is one ----------------
  const art = {};   // id -> full-body svg string
  const headArt = {};   // id -> the same outfit with nothing held in a paw (a held blimp or kite floats far above the head: no circle could hold it)
  function friendSvg(id) { return art[id] || window.FRIEND_ART[id] || ""; }
  if (window.FRIEND_ART && window.FRIEND_ART.pip) window.FRIEND_ART.pip = window.FRIEND_ART.pip.replace(/<\/svg>\s*$/, `<g transform="translate(100 37)"><path d="M-21,2 L-27,-6 L-16,-3 Z" fill="#ffd23f" stroke="#7a4e32" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="9" cy="-9" r="11.5" fill="#ffd23f" stroke="#7a4e32" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="-1" cy="7" rx="21" ry="12.5" fill="#ffd23f" stroke="#7a4e32" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="6" cy="0" rx="9" ry="7" fill="#ffd23f"/><path d="M19,-11 L29,-8 L19,-4 Z" fill="#ff9a3c" stroke="#7a4e32" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="12" cy="-12" r="2" fill="#7a4e32"/><path d="M-10,6 q7,7 14,0" fill="none" stroke="#f0b21e" stroke-width="3" stroke-linecap="round"/></g>` + "</svg>");   // the stand-in Pip wears her ducky too
  // the face, framed exactly the way the closet frames its picker circles: the closet's own per-friend face spots
  // (dress-up js/closet.js, FACE: [centre x, centre y, size]; everyone else is at 100, 104, 176), so a friend whose
  // face sits lower or wider (Rosie, Lion, Hazel, Skunky, Cheese) is never cut off in a circle
  const FACE = { hazel: [100, 101, 180], skunky: [100, 101, 180], lion: [100, 106, 198], rosie: [100, 146, 196], cheese: [100, 110, 184] };
  const headBox = (id) => { const [cx, cy, n] = FACE[id] || [100, 104, 176]; return `${cx - n / 2} ${cy - n / 2} ${n} ${n}`; };
  // ...and widened, about the same centre, whenever a hat, fruit, bird, ear or tail would touch the top half of the
  // circle, or a tail would poke out of its side (Jaime: characters must never be clipped). Each drawing is measured once by painting it, much larger than
  // its frame, onto a hidden canvas and reading which pixels it actually covers (the closet builds friends from shared
  // pieces, so the pixels are the only honest answer). The full-body frame widens the same way. Until a drawing is
  // measured the closet's own framing is used, then the friends are drawn again.
  const FRAME = [-20, -40, 240, 290], fits = new Map(), measuring = new Set();
  function measure(svg, id) {
    if (!svg || fits.has(svg) || measuring.has(svg)) return;
    measuring.add(svg);
    const K = 2, X0 = -100, Y0 = -120, VW = 400, VH = 450;
    const big = svg.replace(/<svg\b([^>]*?)\sviewBox="[^"]*"/, `<svg$1 viewBox="${X0} ${Y0} ${VW} ${VH}" width="${VW * K}" height="${VH * K}"`);
    const img = new Image();
    img.onload = () => {
      measuring.delete(svg);
      try {
        const c = document.createElement("canvas"); c.width = VW * K; c.height = VH * K;
        const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data, [cx, cy, n] = FACE[id] || [100, 104, 176];
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; const pts = [];
        for (let py = 0; py < c.height; py += 1) for (let px = 0; px < c.width; px += 1) {
          if (d[(py * c.width + px) * 4 + 3] < 24) continue;
          const x = X0 + px / K, y = Y0 + py / K;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          // the head and what's on it (hats, ears, fruit), never a tail: a tail may be cut off, so every friend's face
          // is framed the same size (Jaime, 2026-12-23: Skunky and Hazel were shown whole-body)
          if (y < cy + 84 && Math.abs(x - cx) <= n * 0.32 && px % 2 === 0 && py % 2 === 0) pts.push(x, y);
        }
        // the circle: as small as it can be while holding the top half and a band below the middle (where tails and
        // paws reach out); it may slide up a little for tall ears or hats rather than shrink the face a lot
        let best = null;
        for (let up = 0; up <= 60; up += 4) {
          const ccy = cy - up; let need = n / 2;
          for (let k = 0; k < pts.length; k += 2) if (pts[k + 1] < ccy + 84) need = Math.max(need, Math.hypot(pts[k] - cx, pts[k + 1] - ccy));
          if (!best || need < best.need - 3) best = { need, ccy };   // only slide up when it really helps
        }
        const m = Math.min((best.need + 14) * 2, 300), pad = 4;   // room for the outline and a little air
        x0 = Math.min(FRAME[0], x0 - pad); x1 = Math.max(FRAME[0] + FRAME[2], x1 + pad); y0 = Math.min(FRAME[1], y0 - pad); y1 = Math.max(FRAME[1] + FRAME[3], y1 + pad);
        const half = Math.max(100 - x0, x1 - 100), w = Math.max(half * 2, (y1 - y0) * FRAME[2] / FRAME[3]), h = w * FRAME[3] / FRAME[2], mx = 100;   // the closet's frame shape, symmetric about the body line (x = 100), feet on the same line
        fits.set(svg, { head: `${cx - m / 2} ${best.ccy - m / 2} ${m} ${m}`, full: `${mx - w / 2} ${y1 - h} ${w} ${h}` });
      } catch (e) { fits.set(svg, null); }
      redrawFriends();
    };
    img.onerror = () => { measuring.delete(svg); fits.set(svg, null); };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(big);
  }
  const framed = (svg, box) => box ? svg.replace(/(<svg\b[^>]*?\sviewBox=")[^"]*"/, `$1${box}"`) : svg;
  // the face circle: the closet's own portrait frame (COZY_VISIT.portrait, the same for every friend picker) once it's
  // here; until then, or without it, this game's own measure
  const portraits = new Map();
  const headSvg = (id) => { const svg = headArt[id] || friendSvg(id), pb = portraits.get(svg); if (pb) return framed(svg, pb);
    const f = fits.get(svg); if (f === undefined) measure(svg, id);
    return framed(svg, f ? f.head : headBox(id)); };
  const fullSvg = (id) => { const svg = friendSvg(id), f = fits.get(svg); if (f === undefined) measure(svg, id);
    return framed(svg, f ? f.full : null); };
  // the closet's whole cast, in their closet outfits (the house rule: closet outfit when visiting). What a paw holds
  // comes from the player's own closet choice only: a friend's usual look can still carry their home game's prop
  // (Pickle's chess piece, from Chess Pals), and that doesn't belong in the harbour (Jaime).
  (function closet() {
    const s = document.createElement("script"); s.async = true; s.src = "../dress-up/js/visit.js";
    s.onload = () => {
      const V = window.COZY_VISIT; if (!V || !V.ready) return;
      // Pip wears a rubber ducky on her head (Jaime, 2026-12-24), in this game only. A hat the player chose in the closet stays: this only fills an empty head.
      { const base = V.drawFriend; V.drawFriend = function (id, o) {
        if (id !== "pip") return base.call(V, id, o);
        let raw = null, w = null; try { raw = localStorage.getItem("cozy.wardrobe"); w = JSON.parse(raw); } catch (e) { w = null; }
        const all = w && typeof w === "object" && !Array.isArray(w) ? w : null, mine = all && all[id] && typeof all[id] === "object" ? all[id] : {};
        if (typeof mine["head"] === "string" && mine["head"] !== "none") return base.call(V, id, o);
        const s = base.call(V, id, o); return s ? s.replace(/<\/svg>\s*$/, `<g transform="translate(100 37)"><path d="M-21,2 L-27,-6 L-16,-3 Z" fill="#ffd23f" stroke="#7a4e32" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="9" cy="-9" r="11.5" fill="#ffd23f" stroke="#7a4e32" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="-1" cy="7" rx="21" ry="12.5" fill="#ffd23f" stroke="#7a4e32" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="6" cy="0" rx="9" ry="7" fill="#ffd23f"/><path d="M19,-11 L29,-8 L19,-4 Z" fill="#ff9a3c" stroke="#7a4e32" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="12" cy="-12" r="2" fill="#7a4e32"/><path d="M-10,6 q7,7 14,0" fill="none" stroke="#f0b21e" stroke-width="3" stroke-linecap="round"/></g>` + "</svg>") : s;
      }; }
      V.ready.then(() => {
        const list = (V.friends() || []).filter((f) => f && ID.test(f.id) && f.name);
        if (!list.length) return;
        for (const f of list) {
          const chose = savedHand(f.id), svg = chose ? V.drawFriend(f.id) : drawWith(V, f.id, { hand: "none" }) || V.drawFriend(f.id);
          if (!svg) continue;
          art[f.id] = svg; headArt[f.id] = (chose && drawWith(V, f.id, { hand: "none" })) || svg;
        }
        CAST = list.filter((f) => art[f.id]);
        if (V.portrait) Promise.all(CAST.map((f) => { const hs = headArt[f.id];
          return V.portrait(f.id, hs).then((box) => { if (box) portraits.set(hs, box); }).catch(() => {}); })).then(() => redrawFriends());
        if (!CAST.some((f) => f.id === S.pal)) S.pal = CAST[0].id;
        window.WINS_ART = art;
        if (!$("menu").hidden) drawMenu(); else redrawFriends();
      }).catch(() => {});
    };
    document.head.appendChild(s);
  })();
  function savedHand(k) {
    try { const w = JSON.parse(localStorage.getItem("cozy.wardrobe") || "null"); return !!(isObj(w) && isObj(w[k]) && w[k].hand && w[k].hand !== "none"); } catch (e) { return false; }
  }
  // the closet always reads the saved outfit, so draw once with a few pieces changed, then put the save back
  function drawWith(V, k, patch) {
    let raw = null; try { raw = localStorage.getItem("cozy.wardrobe"); let w = null; try { w = JSON.parse(raw); } catch (e) { w = null; }
      if (!isObj(w)) w = { v: 2 };
      w[k] = Object.assign({}, isObj(w[k]) ? w[k] : {}, patch); localStorage.setItem("cozy.wardrobe", JSON.stringify(w)); return V.drawFriend(k);
    } catch (e) { return null; } finally { try { if (raw !== null) localStorage.setItem("cozy.wardrobe", raw); else localStorage.removeItem("cozy.wardrobe"); } catch (e) { /* private mode */ } }
  }
  const withoutHeld = (V, k) => drawWith(V, k, { hand: "none" });
  // just the pictures, wherever a friend is showing (their words stay as they are)
  function redrawFriends() {
    document.querySelectorAll(".pal-card").forEach((b) => { b.querySelector(".head").innerHTML = cardFig(b.dataset.k); });
    if (!$("menu").hidden) $("panelPal").innerHTML = palFig(S.pal);
    if (G) { $("who").innerHTML = headSvg(G.pal); if (!$("endCard").hidden && G.winner !== "me") $("endArt").innerHTML = headSvg(G.pal); }
  }

  // G2 glow-up (2026-12-31): the picker's friends stand whole on the harbour dock (the panel) and on a little dock in each card
  const palFig = (id) => ART.palScene() + `<span class="fig">${fullSvg(id)}</span>`;
  const cardFig = (id) => ART.cardStage() + `<span class="fig">${fullSvg(id)}</span>`;

  // ---------------- the page furniture ----------------
  $("backdrop").innerHTML = ART.backdrop();
  // the board's colours come from the art, so the water and the dock match every other picture of them
  for (const [k, v] of [["water", "--water"], ["water2", "--water2"], ["dock", "--dock"], ["dockLedge", "--dock-ledge"], ["waveMark", "--wave"]])
    if (ART.PAL[k]) document.documentElement.style.setProperty(v, ART.PAL[k]);
  $("orn").innerHTML = ART.ornament();
  $("favicon").href = ART.favicon();
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => SND.tap());

  // ---------------- the menu (the Chess Pals picker pattern) ----------------
  function show(id) { $("menu").hidden = id !== "menu"; $("game").hidden = id !== "game"; fit(); window.scrollTo(0, 0); }
  function drawMenu() {
    $("pals").innerHTML = CAST.map((f) => {
      const k = f.id, r = rec(k);
      return `<button class="pal-card" role="radio" aria-label="${f.name}${r.w + r.l ? `, ${r.w} won, ${r.l} lost` : ""}" aria-checked="${S.pal === k}" tabindex="${S.pal === k ? 0 : -1}" data-k="${k}">
        <span class="head stage">${cardFig(k)}</span><span class="nm">${f.name}</span>
        ${r.w + r.l ? `<span class="rec">${r.w} won · ${r.l} lost</span>` : ""}</button>`;
    }).join("");
    const name = nameOf(S.pal), r = rec(S.pal);
    $("panelHead").textContent = name;
    $("panelPal").innerHTML = palFig(S.pal);
    $("panelSay").textContent = pick(["Shall we play in the harbour?", "Hello! Ready to hide some toys?", "Ducks ahoy! Let's play!", "Oh, hi! Want to play?"]);
    $("panelStyle").textContent = `${name} plays a little differently every game. Listen to what they say: it's a clue.`;
    $("panelStats").textContent = r.w + r.l ? `Your games with ${name}: ${r.w} won · ${r.l} lost` : `You haven't played ${name} yet.`;
    $("playBtn").textContent = `Play with ${name}`;
    const g = S.game;
    $("contBtn").hidden = !(g && g.phase !== "over");
    if (g && g.phase !== "over") $("contBtn").textContent = `Carry on your game with ${nameOf(g.pal)}`;
  }
  function choose(k, focus) {
    S.pal = k; save(); drawMenu();
    if (focus) $("pals").querySelector(`[data-k="${k}"]`).focus({ preventScroll: true });
  }
  $("pals").addEventListener("click", (e) => {
    const b = e.target.closest(".pal-card"); if (!b) return;
    SND.pick(); choose(b.dataset.k, true);
    // on a phone the friend's card is above the list: bring it into view so the change shows
    const top = $("palPanel").getBoundingClientRect().top;
    if (top < 0) $("palPanel").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
  });
  $("pals").addEventListener("keydown", (e) => {
    const n = CAST.length, i = Math.max(0, CAST.findIndex((f) => f.id === S.pal));
    const cols = Math.max(1, Math.round($("pals").clientWidth / ($("pals").firstElementChild || { offsetWidth: 1 }).offsetWidth));
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key] || 0;
    if (!d) return; e.preventDefault();
    choose(CAST[(i + d + n * 4) % n].id, true);
  });
  // a game already under way isn't thrown away without asking (one still at "hide your toys" has nothing to lose)
  $("playBtn").addEventListener("click", () => {
    const g = S.game;
    if (g && g.phase === "play") {
      $("replaceText").textContent = `Your game with ${nameOf(g.pal)} is still going. A new game takes its place.`;
      $("replace").returnValue = ""; $("replace").showModal(); return;
    }
    newGame(S.pal);
  });
  $("replace").addEventListener("close", () => { if ($("replace").returnValue === "new") newGame(S.pal); });
  $("contBtn").addEventListener("click", () => { if (S.game) resume(S.game); });

  // ---------------- a game ----------------
  // G: { pal, mine, theirs, my (my looks in their water), their (their looks in mine), phase, turn, n (turns) }
  let G = null, busy = false, ending = null, aim = -1, turnN = 0;
  function newGame(pal) {
    const mine = R.randomFleet(), theirs = R.randomFleet();
    // a play style for this game: chosen quietly, never the same as the last game's
    const style = pick(STYLE_IDS.filter((k) => k !== S.lastStyle));
    G = { pal, style, mine, theirs, my: {}, their: {}, phase: "hide", turn: "me", n: 0 };
    S.lastStyle = style;
    S.game = G; save();
    enter();
    say(pick(L("hide")));
    hintLine("Drag a toy to move it, or tap it to turn it. Shuffle mixes them all up. Toys can sit side by side, just not on top of each other.");
  }
  function resume(g) {
    G = g; enter();
    if (G.phase === "hide") { say(pick(L("hide"))); hintLine("Drag a toy to move it, or tap it to turn it."); }
    else if (G.phase === "play") { say(pick(L("hello"))); if (G.turn === "them") theirTurn(); else yourTurnLine(); }
    else { finishNow(); }
  }
  function enter() {
    busy = false; ending = null; aim = -1; closeEnd(); $("cardBtn").hidden = true;
    // nothing left over from the game before: a hint's target, a lit-up harbour or a thinking friend (left mid-turn), a toy in the air
    clearAim(); turnN++; drag = null; turnMemo = null; $("mine").classList.remove("their-go"); $("who").classList.remove("thinking");
    show("game"); $("who").innerHTML = headSvg(G.pal);
    render();
    fit();
  }
  function say(t) { const b = $("say"); b.textContent = t; if (!reduced()) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); } }
  function hintLine(t) { $("hint").textContent = t; }
  function yourTurnLine() { $("turn").textContent = G.phase === "play" ? `Your turn: tap a square of ${nameOf(G.pal)}'s water` : ""; }

  // ---------------- drawing the boards ----------------
  // a board element holds: .cells (64 squares), .toys (the pieces, laid over the squares), .marks (ripples, floats)
  function boardSkeleton(el, label) {
    if (el.dataset.built) return;
    let cells = "";
    for (let i = 0; i < N * N; i++) {
      const r = Math.floor(i / N), c = i % N;
      cells += `<button class="cell${(r + c) % 2 ? " alt" : ""}" data-i="${i}" role="gridcell" tabindex="-1" aria-label="${label} row ${r + 1}, column ${c + 1}">` +
        ((r * 3 + c * 5) % 9 === 0 ? `<i class="wave">${ART.wave ? ART.wave() : ""}</i>` : "") + `</button>`;
    }
    el.innerHTML = `<div class="water">${cells}</div><div class="toys"></div><div class="marks"></div>`;
    el.dataset.built = "1";
  }
  const toyHtml = (t, cls = "") => `<div class="toy${R.isDuck(t) ? " is-duck" : ""}${t.v ? " vert" : ""}${cls}" data-id="${t.id}" style="--r:${t.r};--c:${t.c};--len:${t.len}">${R.isDuck(t) ? ART.duck() : ART.boat(t.len, t.look)}</div>`;
  function marksHtml(shots, own, toys) {
    let h = "";
    for (const k of Object.keys(shots)) {
      const i = +k, r = Math.floor(i / N), c = i % N, kind = shots[i] ? (own ? "bonk" : "hit") : "miss";
      h += `<div class="mk mk-${kind}" data-i="${i}" style="--r:${r};--c:${c}">${ART[kind]()}</div>`;
    }
    return h;
  }
  // a square with a ripple, float or dot on it shows no wave mark underneath (they'd muddle together)
  function calm(h) { setTimeout(() => document.querySelectorAll(".board").forEach((b) => {
    const on = new Set([...b.querySelectorAll(".marks .mk[data-i]")].map((m) => m.dataset.i));
    b.querySelectorAll(".cell").forEach((c) => c.classList.toggle("calm", on.has(c.dataset.i)));
  }), 0); return h; }
  function render() {
    const big = $("big"), mine = $("mine"), hiding = G.phase === "hide", over = G.phase === "over";
    big.classList.toggle("hiding", hiding); big.classList.toggle("theirs", !hiding); big.classList.toggle("over", over);
    $("game").classList.toggle("is-hiding", hiding);
    boardSkeleton(big, hiding ? "Your harbour" : "Their water"); boardSkeleton(mine, "Your harbour");
    big.setAttribute("aria-label", hiding ? "Your harbour: hide your toys" : `${nameOf(G.pal)}'s water`);
    $("bigLbl").textContent = hiding ? "Hide your toys" : `${nameOf(G.pal)}'s water`;
    if (hiding) {
      big.querySelector(".toys").innerHTML = G.mine.map((t) => toyHtml(t, " movable")).join("");
      big.querySelector(".marks").innerHTML = "";
    } else {
      big.querySelector(".toys").innerHTML = over ? G.theirs.map((t) => toyHtml(t)).join("") : "";
      big.querySelector(".marks").innerHTML = calm(marksHtml(G.my, false, G.theirs));
    }
    mine.querySelector(".toys").innerHTML = G.mine.map((t) => toyHtml(t)).join("");
    mine.querySelector(".marks").innerHTML = calm(marksHtml(G.their, true, G.mine));
    if (!over) lastLook(); else mine.querySelectorAll(".mk-last").forEach((x) => x.remove());
    $("miniWrap").hidden = hiding;
    $("mineWrap").hidden = !document.body.classList.contains("wide") || hiding;
    $("shuffleBtn").hidden = $("readyBtn").hidden = !hiding;
    $("hintBtn").hidden = hiding || over;
    $("hintBtn").disabled = busy || G.turn !== "me";
    tally(); yourTurnLine();
    if (over) $("turn").textContent = G.winner === "me" ? "You found them all!" : `${nameOf(G.pal)} found them all!`;
    if (hiding) $("turn").textContent = "Hide your toys in your harbour";
    big.querySelectorAll(".cell").forEach((b) => { b.disabled = over; });
  }
  function tally() {
    if (G.phase === "hide") { $("tally").innerHTML = ""; return; }
    const a = R.foundCount(G.my), b = R.foundCount(G.their);
    $("tally").innerHTML = `<span class="tl"><span class="dot dot-me"></span>You found <b>${a}</b> of ${R.TOTAL}</span>` +
      `<span class="tl"><span class="dot dot-them"></span>${nameOf(G.pal)} found <b>${b}</b> of ${R.TOTAL}</span>`;
  }
  // board sizes: the big board fills the width (up to 8 x 52px squares); the mini sits in the strip
  function fit() {
    const W = Math.min(document.documentElement.clientWidth, 1280), H = window.innerHeight;
    // an iPad (or any big screen, 700 by 700 or more): the boards grow, and never run past the bottom of the screen.
    // Upright, one big board with your little harbour in the strip; sideways, both harbours side by side.
    const tablet = W >= 700 && H >= 700, short = !tablet && W > H && H <= 500, wide = W >= 900 && !(tablet && H > W) && !short;
    document.body.classList.toggle("wide", wide); document.body.classList.toggle("tablet", tablet);
    // a phone held sideways (short and wide): the harbour takes the whole height on the left and everything else
    // stacks beside it, so the board is never taller than the screen
    const flat = short && !$("game").hidden;
    document.body.classList.toggle("flat", flat);
    const pad = flat ? getComputedStyle(document.body) : null, px = (v) => parseFloat(v) || 0;
    const avail = flat ? Math.min(H - px(pad.paddingTop) - px(pad.paddingBottom) - 5, W - px(pad.paddingLeft) - px(pad.paddingRight) - 14 - 270, 420)
      : tablet ? (wide ? Math.min(620, (W - 120) / 2, H - 456) : Math.min(760, W - 64, H - 566))
      : wide ? Math.min(460, (W - 120) / 2) : Math.min(W - 24, 420);
    const frame = 22;   // the dock frame round the water, both sides together
    const cell = Math.max(flat ? 24 : 30, Math.floor((avail - frame) / N));
    document.documentElement.style.setProperty("--cell", cell + "px");
    const mini = wide ? cell : flat ? 11 : Math.max(11, Math.floor(Math.min(W * 0.32, tablet ? 190 : 132) / N));
    document.documentElement.style.setProperty("--mini", mini + "px");
    // on a wide screen your harbour sits beside theirs at the same size; on a phone it's the little one in the strip
    const mine = $("mine"), home = wide ? $("mineWrap") : $("miniWrap");
    if (mine.parentNode !== home) home.appendChild(mine);
    mine.classList.toggle("mini", !wide); mine.classList.toggle("side", wide);
    $("mineWrap").hidden = !wide || !G || G.phase === "hide";
    placeEnd();
  }
  window.addEventListener("resize", fit);

  // ---------------- hiding your toys: drag to move, tap to turn ----------------
  let drag = null;
  let turnMemo = null;   // where the toy being turned sat each way round, so turning it again puts it back exactly
  const cellSize = (el) => el.querySelector(".cell").getBoundingClientRect().width;
  function squareAt(board, x, y, offR, offC) {
    const rc = board.querySelector(".water").getBoundingClientRect(), s = rc.width / N;
    return { r: Math.round((y - rc.top) / s - 0.5) - offR, c: Math.round((x - rc.left) / s - 0.5) - offC };
  }
  $("big").addEventListener("pointerdown", (e) => {
    if (!G || G.phase !== "hide" || e.button > 0) return;
    const el = e.target.closest(".toy"); if (!el) return;
    const t = G.mine.find((x) => x.id === el.dataset.id); if (!t) return;
    // a toy still in the air (a second finger, or a lift the phone never reported) goes back home first, so none is left hanging
    if (drag) { const d = drag; drag = null; showDrop(null); d.el.classList.remove("lifted"); d.el.style.transform = ""; }
    const rc = $("big").querySelector(".water").getBoundingClientRect(), s = rc.width / N;
    const gr = Math.floor((e.clientY - rc.top) / s), gc = Math.floor((e.clientX - rc.left) / s);
    drag = { t, el, id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, offR: Math.max(0, Math.min(t.v ? t.len - 1 : 0, gr - t.r)), offC: Math.max(0, Math.min(t.v ? 0 : t.len - 1, gc - t.c)), to: null };
    el.setPointerCapture && el.setPointerCapture(e.pointerId);
  });
  $("big").addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id || !G || G.phase !== "hide") return;
    if (!drag.moved) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return; drag.moved = true; drag.el.classList.add("lifted"); SND.pick(); SND.buzz("select"); }
    const s = cellSize($("big"));
    drag.el.style.transform = `translate(${e.clientX - drag.x}px, ${e.clientY - drag.y}px)${drag.t.v ? " rotate(90deg)" : ""}`;
    const sq = squareAt($("big"), e.clientX, e.clientY, drag.offR, drag.offC);
    const cand = { ...drag.t, r: sq.r, c: sq.c };
    const ok = R.fits(cand, G.mine);
    drag.to = ok ? cand : null; drag.out = !R.inside(cand);
    showDrop(ok ? cand : null);
    void s;
  });
  function showDrop(t) {
    const m = $("big").querySelector(".marks");
    m.innerHTML = t ? R.cellsOf(t).map((i) => `<div class="mk mk-drop" style="--r:${Math.floor(i / N)};--c:${i % N}"></div>`).join("") : "";
  }
  function endDrag(e, cancel) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const d = drag; drag = null;
    if (!G || G.phase !== "hide") return;   // Ready! was pressed with a toy still in the air: it stays where it was
    showDrop(null);
    if (!d.moved) { if (!cancel) turnToy(d.t); return; }
    d.el.classList.remove("lifted"); d.el.style.transform = "";
    if (cancel) { render(); return; }   // the phone took the touch away (a system gesture): the toy goes home, nothing was "taken"
    if (!d.to) { nudge(d.el); SND.boop(); hintLine(d.out ? "Toys stay inside the harbour. Try another spot." : "That spot is taken by another toy. Try another one."); render(); return; }
    turnMemo = null; Object.assign(d.t, { r: d.to.r, c: d.to.c }); SND.place(); SND.buzz("select"); save(); render();
    hintLine("Lovely. Drag or tap more, or press Ready! when your harbour looks good.");
  }
  $("big").addEventListener("pointerup", (e) => endDrag(e, false));
  $("big").addEventListener("pointercancel", (e) => endDrag(e, true));
  // the toy goes home, the same as a touch the phone took away
  function dropStale() { if (drag) endDrag(null, true); }
  // safety net: some phones (in the app) now and then never say the finger lifted, and the toy stayed lifted until the
  // tub was touched again. With no finger on the glass nothing is held, and nothing stays held in the background.
  window.addEventListener("touchend", (e) => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener("touchcancel", (e) => { if (e.touches.length === 0) dropStale(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) dropStale(); });
  window.addEventListener("pagehide", () => dropStale());
  window.addEventListener("blur", () => dropStale());
  function turnToy(t) {
    if (R.isDuck(t)) { SND.squeak(); wiggle(t.id); hintLine("Rubber duckies look the same any way round. Drag one to move it."); return; }
    // turned before with nothing moved since: back to exactly where it sat that way round (four turns end where they began)
    if (!turnMemo || turnMemo.id !== t.id) turnMemo = { id: t.id };
    turnMemo[t.v ? "v" : "h"] = { r: t.r, c: t.c };
    const back = turnMemo[t.v ? "h" : "v"];
    if (back && R.fits({ ...t, v: !t.v, r: back.r, c: back.c }, G.mine)) { Object.assign(t, { v: !t.v, r: back.r, c: back.c }); SND.turn(); SND.buzz("select"); save(); render(); return; }
    // turn about the square that was tapped first, then slide it back inside or round its neighbours if it must
    const tries = [];
    for (let k = 0; k < t.len; k++) tries.push(t.v ? { r: t.r + k, c: t.c - k } : { r: t.r - k, c: t.c + k });
    for (let k = 0; k < t.len; k++) tries.push(t.v ? { r: t.r + k, c: t.c } : { r: t.r, c: t.c + k });
    for (const p of tries) {
      const cand = { ...t, v: !t.v, r: p.r, c: p.c };
      for (const [dr, dc] of [[0, 0], [-1, 0], [0, -1], [1, 0], [0, 1], [-2, 0], [0, -2], [-3, 0], [0, -3]]) {
        const c2 = { ...cand, r: cand.r + dr, c: cand.c + dc };
        if (R.fits(c2, G.mine)) { Object.assign(t, { v: c2.v, r: c2.r, c: c2.c }); SND.turn(); SND.buzz("select"); save(); render(); return; }
      }
    }
    // no room right there: turn it in the nearest free spot instead (only a harbour with no room anywhere says no)
    let best = null;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const cand = { ...t, v: !t.v, r, c }; if (!R.fits(cand, G.mine)) continue;
      const d = Math.hypot(r - t.r, c - t.c); if (!best || d < best.d) best = { d, r, c };
    }
    if (best) { Object.assign(t, { v: !t.v, r: best.r, c: best.c }); SND.turn(); SND.buzz("select"); save(); render(); hintLine("No room to turn it right there, so it turned in the nearest free spot."); return; }
    const el = $("big").querySelector(`.toy[data-id="${t.id}"]`); nudge(el); SND.boop();
    hintLine("No room to turn it anywhere: it would land on another toy. Drag a toy to make some room first.");
  }
  function wiggle(id) { const el = $("big").querySelector(`.toy[data-id="${id}"]`); if (!el || reduced()) return; el.classList.remove("wig"); void el.offsetWidth; el.classList.add("wig"); }
  function nudge(el) { if (!el || reduced()) return; el.classList.remove("nudge"); void el.offsetWidth; el.classList.add("nudge"); }
  $("shuffleBtn").addEventListener("click", () => { if (G.phase !== "hide") return; turnMemo = null; G.mine = R.randomFleet(); SND.shuffle(); SND.buzz("light"); save(); render(); });
  $("readyBtn").addEventListener("click", () => {
    if (G.phase !== "hide") return;
    G.phase = "play"; G.turn = "me"; save(); SND.chime(); SND.buzz("light", 0.05);
    render(); fit();
    say(pick(L("hello")));
    hintLine("Tap a square of their water. A ripple means nothing's there; a float means you found something, but never what!");
  });

  // ---------------- taking turns ----------------
  $("big").addEventListener("click", (e) => {
    if (!G || G.phase !== "play") return;
    const b = e.target.closest(".cell"); if (!b) return;
    yourLook(+b.dataset.i);
  });
  $("big").addEventListener("keydown", (e) => {
    if (!G || G.phase !== "play") return;
    const b = e.target.closest(".cell"); if (!b) return;
    const i = +b.dataset.i, r = Math.floor(i / N), c = i % N;
    const mv = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
    if (mv) { e.preventDefault(); const j = Math.min(N - 1, Math.max(0, r + mv[0])) * N + Math.min(N - 1, Math.max(0, c + mv[1])); focusCell(j); }
  });
  function focusCell(i) { const cells = $("big").querySelectorAll(".cell"); cells.forEach((x, j) => { x.tabIndex = j === i ? 0 : -1; }); cells[i].focus({ preventScroll: true }); }

  // Jaime taps quickly: your tap counts the moment it lands; the friend's turn is short (about a second) and clear
  // on your harbour; a tap during their turn hurries it to its result (never lost silently, never a second look),
  // with a little "Capy's turn..." cue
  let hurry = null, rush = false, stage = "", queued = -1;   // hurry: ends the friend's current pause early; rush: the rest go fast
  const pause = (ms) => new Promise((ok) => { const t = setTimeout(done, rush ? 80 : reduced() ? Math.min(ms, 220) : ms); function done() { clearTimeout(t); hurry = null; ok(); } hurry = done; });
  function theirTurnCue(i) {
    const t = $("turn"); t.textContent = `${nameOf(G.pal)}'s turn...`;
    if (!reduced()) { t.classList.remove("nudge"); void t.offsetWidth; t.classList.add("nudge"); }
    // once their result is showing, your tap is kept and taken the moment it's your turn; before that it only hurries them
    if (stage === "back" && i >= 0 && !(i in G.my)) queued = i;
    rush = true; if (hurry) hurry();
  }
  function yourLook(i) {
    if (!G || G.phase !== "play") return;
    if (G.turn !== "me") { theirTurnCue(i); return; }
    if (busy) return;
    if (i in G.my) { SND.boop(); hintLine("You've looked there already. Try a square with no ripple or float."); return; }
    busy = true; aim = -1; clearAim();
    const found = !!R.toyAt(G.theirs, i);
    G.my[i] = found; G.n++;
    ripple($("big"), i, found);
    if (found) { SND.plink(); SND.buzz("medium"); say(pick(L("youHit"))); } else { SND.splash(); SND.buzz("light"); say(pick(L("youMiss"))); }
    $("big").querySelector(".marks").innerHTML = calm(marksHtml(G.my, false, G.theirs));
    pop($("big"), i);
    tally();
    if (R.allFound(G.my)) { G.phase = "over"; G.winner = "me"; save(); end(); return; }
    G.turn = "them"; save();
    hintLine(found ? "You found something! Toys are straight lines, so try right beside it." : "Just water.");
    theirTurn();
  }
  async function theirTurn() {
    busy = true; rush = false; stage = "aim"; queued = -1; render();
    const game = G, name = nameOf(G.pal), mine = $("mine"), myN = ++turnN;
    $("turn").textContent = `${name}'s turn`;
    // 1. a visible hand-over: your harbour lights up, and the friend thinks
    mine.classList.add("their-go"); $("who").classList.add("thinking");
    say(pick(L("think"))); SND.think();
    const i = BOTS.pick(L("bot"), G.their);
    await pause(300);
    if (G !== game || G.phase !== "play" || myN !== turnN) return;
    // 2. their aim: a little target on the square they chose
    const aimEl = document.createElement("div");
    aimEl.className = "mk mk-their-aim"; aimEl.style.setProperty("--r", Math.floor(i / N)); aimEl.style.setProperty("--c", i % N);
    mine.appendChild(aimEl);
    await pause(350);
    aimEl.remove();
    if (G !== game || G.phase !== "play" || myN !== turnN) return;
    $("who").classList.remove("thinking");
    // 3. the splash (or the plop on a toy), and a short line
    const found = !!R.toyAt(G.mine, i);
    G.their[i] = found; G.last = i;
    mine.querySelector(".marks").innerHTML = calm(marksHtml(G.their, true, G.mine));
    lastLook();
    ripple(mine, i, found, true); pop(mine, i);
    if (found) { SND.plink(true); SND.buzz("light"); say(pick(L("meHit"))); hop(); } else { SND.splash(true); SND.buzz("select"); say(pick(L("meMiss"))); }
    tally();
    if (R.allFound(G.their)) { mine.classList.remove("their-go"); G.phase = "over"; G.winner = "them"; save(); end(); return; }
    save(); stage = "back";
    await pause(350);
    if (myN !== turnN) return;
    stage = "";
    if (G !== game) return;
    // 4. back to you: the result stays marked on your harbour
    mine.classList.remove("their-go");
    G.turn = "me"; busy = false; save(); render();
    hintLine(found ? `${name} found something in your harbour. Your turn!` : `${name} found only water. Your turn!`);
    if (queued >= 0) { const q = queued; queued = -1; yourLook(q); }
  }
  // the friend's latest look stays ringed on your harbour until their next one
  function lastLook() {
    const mine = $("mine"); mine.querySelectorAll(".mk-last").forEach((x) => x.remove());
    if (!G || G.last === undefined || !(G.last in G.their)) return;
    const el = document.createElement("div"); el.className = "mk mk-last"; el.style.setProperty("--r", Math.floor(G.last / N)); el.style.setProperty("--c", G.last % N);
    mine.querySelector(".marks").appendChild(el);
  }
  function ripple(board, i, found, big) {
    if (reduced() || !ART.splashRing) return;
    const m = document.createElement("div");
    m.className = "mk mk-ring" + (found ? " found" : "") + (big ? " big" : "");
    m.style.setProperty("--r", Math.floor(i / N)); m.style.setProperty("--c", i % N);
    m.innerHTML = ART.splashRing();
    board.appendChild(m); setTimeout(() => m.remove(), 900);
  }
  function pop(board, i) { if (reduced()) return; const el = board.querySelector(`.marks .mk[data-i="${i}"]`); if (el) el.classList.add("just"); }
  function hop() { const w = $("who"); if (reduced()) return; w.classList.remove("hop"); void w.offsetWidth; w.classList.add("hop"); }

  // ---------------- hint: a good square, the way Pickle would choose ----------------
  $("hintBtn").addEventListener("click", () => {
    if (!G || G.phase !== "play" || busy || G.turn !== "me") return;
    aim = BOTS.best(G.my); if (aim < 0) return;
    clearAim();
    const el = document.createElement("div");
    el.className = "mk mk-aim"; el.style.setProperty("--r", Math.floor(aim / N)); el.style.setProperty("--c", aim % N);
    $("big").appendChild(el);
    const open = Object.keys(G.my).some((k) => G.my[k] === true && [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([dr, dc]) => { const r = Math.floor(+k / N) + dr, c = +k % N + dc; return r >= 0 && c >= 0 && r < N && c < N && !((r * N + c) in G.my); }));
    hintLine(open ? "Toys are straight lines, so look right beside a find: this square is a good bet." : "This square could hold the most toys, counting every way they could still be hiding.");
    say(pick(L("hint")));
    focusCell(aim);
  });
  const clearAim = () => $("big").querySelectorAll(".mk-aim").forEach((x) => x.remove());

  // ---------------- the end: everything rises out of the water ----------------
  async function end() {
    busy = true; render();
    const won = G.winner === "me", P = { name: nameOf(G.pal), win: L("win"), lose: L("lose") };
    const r = rec(G.pal); if (won) r.w++; else r.l++; S.rec[G.pal] = r; save();
    say(pick(won ? P.lose : P.win));
    const token = ending = {};
    const host = $("winHost");
    let skipped = false, show = null;
    const skip = () => { skipped = true; if (show) show.skip(); finishReveal(); };
    host.hidden = false; host.className = "win-host catch";
    // the quick taps that found the last toy mustn't skip the win (Jaime): taps and keys count only after a short grace,
    // and then a little "Tap to skip" shows
    const GRACE = 1200, t0 = performance.now();
    hintLine();   // the reveal and the show speak for themselves; the end card brings its own line
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true; document.body.appendChild(chip);
    const chipT = setTimeout(() => { if (ending === token) chip.hidden = false; }, GRACE);
    const onTap = (e) => { if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return; e.preventDefault && e.type === "keydown" && e.preventDefault();
      if (performance.now() - t0 < GRACE) return; skip(); };
    host.addEventListener("pointerdown", onTap); document.addEventListener("keydown", onTap);
    const cleanup = () => { clearTimeout(chipT); chip.remove(); host.removeEventListener("pointerdown", onTap); document.removeEventListener("keydown", onTap); host.hidden = true; host.className = "win-host"; host.innerHTML = ""; };
    await reveal(() => skipped || ending !== token);
    if (ending !== token) { cleanup(); return; }
    if (won && !skipped && window.WINS && WINS.list && WINS.list.length) {
      const pickShow = WINS.list[S.winIdx % WINS.list.length]; S.winIdx = (S.winIdx + 1) % WINS.list.length; save();
      host.className = "win-host catch show";
      try {
        show = WINS.play(pickShow.id, host, { friend: G.pal, name: P.name, reduced: reduced(), fleet: R.FLEET.filter((t) => t.len > 1).map((t) => ({ len: t.len, look: t.look })), ducks: R.FLEET.filter((t) => t.len === 1).length });
        await show.done;
      } catch (e) { /* a show that can't play is skipped */ }
    } else if (!won && !skipped) {
      SND.lose(); hop(); await wait(reduced() ? 300 : 1400);
    }
    cleanup();
    if (ending !== token) return;
    openEnd(true);   // fresh from the win: the success buzz
  }
  // their toys rise up out of the water (boats float up, duckies plop down); yours do a little bob
  let revealDone = null;
  function finishReveal() { if (revealDone) revealDone(); }
  function reveal(stop) {
    return new Promise((ok) => {
      revealDone = () => { revealDone = null; $("big").querySelectorAll(".toy").forEach((t) => { t.classList.remove("hidden-under"); t.classList.add("up"); }); ok(); };   // skipped or done: every toy is up
      const big = $("big"), toys = big.querySelector(".toys");
      toys.innerHTML = G.theirs.map((t) => toyHtml(t, " hidden-under")).join("");
      big.querySelector(".marks").innerHTML = calm(marksHtml(G.my, false, G.theirs));
      if (reduced()) { setTimeout(() => revealDone && revealDone(), 300); return; }
      const els = [...toys.querySelectorAll(".toy")];
      els.forEach((el, k) => setTimeout(() => {
        if (stop() || !revealDone) return;
        const duck = el.classList.contains("is-duck");
        el.classList.remove("hidden-under"); el.classList.add(duck ? "plop" : "rise");
        if (duck) { SND.plop(); SND.squeak(0.35); } else SND.rise();
        if (k === 0 || k === els.length - 1) SND.buzz("light");
      }, 500 + k * 520));
      $("mine").querySelectorAll(".toy.is-duck").forEach((el, k) => setTimeout(() => { if (!stop()) el.classList.add("bob"); }, 600 + k * 300));
      setTimeout(() => revealDone && revealDone(), 500 + els.length * 520 + 900);
    });
  }
  function finishNow() { render(); $("big").querySelectorAll(".toy").forEach((t) => t.classList.add("up")); openEnd(); }
  function openEnd(fresh) {
    const won = G.winner === "me", P = { name: nameOf(G.pal) }, r = rec(G.pal);
    $("endArt").innerHTML = won ? ART.duck() : headSvg(G.pal);
    $("endTitle").textContent = won ? "You found them all!" : `${P.name} found them all!`;
    const looks = Object.keys(G.my).length;
    $("endSub").textContent = (won ? `All ${R.TOTAL} toy squares in ${looks} looks. ` : `You found ${R.foundCount(G.my)} of ${R.TOTAL}. ${R.foundCount(G.my) >= R.TOTAL - 4 ? "So close! " : ""}`) + `You and ${P.name}: ${r.w} won · ${r.l} lost.`;
    $("endCard").hidden = false; cardAt = performance.now(); $("cardBtn").hidden = true; busy = false;
    if (won && fresh) SND.buzz("success");
    hintLine(won ? "Every one of their toys is up out of the water." : `Here's where ${P.name}'s toys were hiding.`);
    $("againBtn").focus({ preventScroll: true });
    placeEnd();
  }
  function placeEnd() {
    const card = $("endCard"); if (card.hidden) return;
    const b = $("big").getBoundingClientRect();
    // sideways on a phone the card sits over the column beside the harbour, so the toys that came up stay in view
    const col = document.body.classList.contains("flat") ? $("controls").getBoundingClientRect() : null;
    card.style.left = col ? (col.left + col.width / 2) + "px" : ""; card.style.width = col ? Math.min(400, col.width) + "px" : "";
    card.style.top = Math.max(8, b.top + b.height / 2 - card.offsetHeight / 2 + window.scrollY) + "px";
  }
  window.addEventListener("resize", placeEnd);
  function closeEnd() { $("endCard").hidden = true; }
  $("admireBtn").addEventListener("click", () => { closeEnd(); $("cardBtn").hidden = false; hintLine("Every toy is up out of the water. Tap The result to see the card again."); });
  // a tap around the win card closes it, the same as Admire it (wins.md); a tap on the card or a button does what it did.
  // A tap in the card's first moment is ignored, so the tap that skipped the show never closes the card it brought.
  let cardAt = 0;
  document.addEventListener("click", (e) => {
    if ($("endCard").hidden || performance.now() - cardAt < 400) return;
    if (e.target.closest("#endCard, button, a, input, select, label, dialog")) return;
    $("admireBtn").click();
  });
  $("cardBtn").addEventListener("click", () => { openEnd(); });
  $("againBtn").addEventListener("click", () => { ending = null; newGame(G.pal); });
  $("pickBtn").addEventListener("click", () => { ending = null; closeEnd(); S.pal = G.pal; G = null; show("menu"); drawMenu(); });
  $("menuBtn").addEventListener("click", () => {
    if (G && G.phase === "play") { $("leave").returnValue = ""; $("leave").showModal(); return; }
    ending = null; closeEnd(); G = null; show("menu"); drawMenu();
  });
  $("leave").addEventListener("close", () => { if ($("leave").returnValue === "go") { G = null; show("menu"); drawMenu(); } });

  // ---------------- help, settings ----------------
  function drawHow() {
    // a tiny animated board: a look that finds nothing, then one that finds something (the last step stays put)
    $("how").innerHTML = `<div class="how-board">${Array.from({ length: 16 }, (_, k) => `<i class="hc${(Math.floor(k / 4) + k) % 2 ? " alt" : ""}"></i>`).join("")}
      <div class="how-mk m1">${ART.miss()}</div><div class="how-mk m2">${ART.hit()}</div>
      <div class="how-tap"></div></div>`;
  }
  $("helpBtn").addEventListener("click", () => { drawHow(); $("help").showModal(); $("help").scrollTop = 0; });
  $("help").addEventListener("click", () => $("help").close());   // a tap anywhere, on the sheet or around it, closes it
  $("help").addEventListener("close", () => { if (!S.seenHelp) { S.seenHelp = true; save(); } });
  $("setBtn").addEventListener("click", () => { $("optSound").checked = S.opts.sound; $("settings").showModal(); });
  $("optSound").addEventListener("change", (e) => { S.opts.sound = e.target.checked; SND.set(S.opts.sound); save(); if (S.opts.sound) SND.chime(); });

  // ---------------- start ----------------
  show("menu"); drawMenu(); fit();
  if (!S.seenHelp) { drawHow(); $("help").showModal(); $("help").scrollTop = 0; }
  window.__da = { get G() { return G; }, S, newGame, STYLES, get CAST() { return CAST; }, yourLook, get busy() { return busy; }, headSvg, friendSvg, fullSvg, fits, art, headArt, portraits, withoutHeld, drawWith, drawMenu,
    // for the smoke robot: a fresh game with every one of their toys found, then the win as it really plays
    demoWin() { newGame(S.pal); for (const t of G.theirs) for (const i of R.cellsOf(t)) G.my[i] = true; G.phase = "over"; G.winner = "me"; save(); end(); return 1; } };   // for testing
})();
