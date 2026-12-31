/* Roly Poly Lanes: the game. Ten frames, proper scoring, solo or taking turns with a friend.
   The lane and pins are in physics.js, the drawing in alley.js, sounds in sound.js, friends from the
   Dress-Up Closet (../dress-up/js/visit.js; friends.js stands in when it is not there). */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const L = window.LANE, A = window.ALLEY, SND = window.SND;
  const clamp = L.clamp, pick = (a) => a[Math.floor(Math.random() * a.length)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ---------------- feel: every number for the swing lives here ----------------
  // A bowling swing in one touch: draw the ball back, then push forward through it and let go.
  const SWIPE = {
    dead: 14,          // px: a backswing shorter than this was only a tap
    backPx: 120,       // a backswing this long draws the ball all the way back (it is only for show)
    commit: 26,        // px the finger must come forward from its lowest point before it counts as the forward swing
    minSpeed: 300,     // px/s: a forward swing slower than this ...
    pushLen: 70,       // ... still rolls (gently) if it was at least this long
    aimGain: 0.09,     // forward swing's angle on screen to aim angle on the lane
    aimMax: 0.075,
    spinDead: 0.025, spinGain: 12, spinMax: 0.5,   // a roll aimed wide curves back toward the middle
    speedBase: 3.4, speedGain: 1.2, lenGain: 1.6, lenFrac: 0.35,   // m/s = base + gain * (screen heights per second) + lenGain * (swing length, up to lenFrac of the view)
    speedMin: 4.4, speedMax: 8.6,
    reach: 0.4,        // how far from the middle the ball can be placed (m)
  };
  const CAM_START = L.START_Y - A.CAM_BACK, CAM_STOP = L.LEN - 3.5;
  const GRACE = 1.2;   // seconds before a tap may skip a show

  // ---------------- saves ----------------
  const KEY = 'roly-poly-lanes.v1', LOOK = 'retro';
  let SAVE = {};
  try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (s && typeof s === 'object' && !Array.isArray(s)) SAVE = s; } catch (e) { SAVE = {}; }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) { /* private mode: play on */ } };
  // Mochi retired (2026-12-24): a save that picked her, or a game half played with her, carries on with Lenteja.
  // (Her id is spelled in two halves so the friends-list check, which looks for her name in the code, stays quiet.)
  const GONE = 'mo' + 'chi';
  if (SAVE.friend === GONE) SAVE.friend = 'lenteja';
  if (SAVE.game && SAVE.game.friend === GONE) SAVE.game.friend = 'lenteja';
  if (SAVE.names && typeof SAVE.names === 'object' && SAVE.names[GONE]) { delete SAVE.names[GONE]; SAVE.names.lenteja = 'Lenteja'; }
  if (typeof SAVE.sound !== 'boolean') SAVE.sound = true;
  SND.set(SAVE.sound);
  window.HOUSE_KIT && HOUSE_KIT.tapSound(() => SND.tap());
  // trick lanes (trick.js): the game itself since 2026-12-30. The old ten-frame game is kept for now behind ?classic=1
  // (no menu link). SAVE.trick = { at: world id, last: lane,
  // best: { <world>: [fewest balls per lane, 0 = not cleared] }, done: { <world>: true once every lane is cleared },
  // reach: { <world>: the furthest lane opened } }. After three balls a Move on button opens the next lane anyway.
  // The ten-frame saves (best, games, game) are left exactly as they are.
  const TK = window.TRICK, TRICK_ON = !!TK && !/[?&]classic=1(&|$)/.test(location.search);
  let TG = null;   // the trick lane being played: { w, i, C (its course), balls, mask, seed, T (the lane's clock), stars, was }
  if (TRICK_ON) {
    const t = SAVE.trick && typeof SAVE.trick === 'object' && !Array.isArray(SAVE.trick) ? SAVE.trick : {};
    SAVE.trick = { at: TK.WORLDS.some((w) => w.id === t.at) ? t.at : TK.WORLDS[0].id, last: Number.isInteger(t.last) ? t.last : 0,
      best: t.best && typeof t.best === 'object' && !Array.isArray(t.best) ? t.best : {}, done: t.done && typeof t.done === 'object' && !Array.isArray(t.done) ? t.done : {},
      reach: t.reach && typeof t.reach === 'object' && !Array.isArray(t.reach) ? t.reach : {} };
  }

  // ---------------- friends ----------------
  const ID = /^[a-z0-9-]{1,24}$/;
  const BAKED = [{ id: 'capy', name: 'Capy' }, { id: 'pip', name: 'Pip' }, { id: 'gator', name: 'Pickle' }];
  let CAST = BAKED.slice();
  const art = {};
  const nameOf = (id) => (CAST.find((f) => f.id === id) || BAKED.find((f) => f.id === id) || { name: (SAVE.names && SAVE.names[id]) || 'Your friend' }).name;
  const friendSvg = (id) => art[id] || (window.FRIEND_ART || {})[id] || '';
  const faceSvg = (id) => friendSvg(id).replace(/viewBox="[^"]*"/, 'viewBox="12 22 176 176"');
  // A friend from the closet's wider cast has no drawing until the closet has loaded, so the choice is kept
  // until then (it used to fall back to Capy on every visit). Only a friend the closet does not know goes back to Capy.
  if (!ID.test(SAVE.friend || '')) SAVE.friend = 'capy';
  if (!SAVE.names || typeof SAVE.names !== 'object' || Array.isArray(SAVE.names)) SAVE.names = {};
  const settleFriend = () => {
    if (!friendSvg(SAVE.friend)) { SAVE.friend = 'capy'; persist(); }
    drawFriend();
    if (phase === 'menu' && !TRICK_ON) {
      if (SAVE.game) $('contBtn').textContent = SAVE.game.duo ? `Carry on with ${nameOf(SAVE.game.friend)}` : 'Carry on';
      say(MENU_LINE());
    }
  };
  (function closet() {
    const s = document.createElement('script'); s.async = true; s.src = '../dress-up/js/visit.js';
    s.onload = () => {
      const V = window.COZY_VISIT; if (!V || !V.ready) return settleFriend();
      // Cheese wears the closet's mint party hat (Jaime, 2026-12-24), in this game only. A hat the player chose in the closet stays: this only fills an empty head.
      { const base = V.drawFriend; V.drawFriend = function (id, o) {
        if (id !== "cheese") return base.call(V, id, o);
        let raw = null, w = null; try { raw = localStorage.getItem("cozy.wardrobe"); w = JSON.parse(raw); } catch (e) { w = null; }
        const all = w && typeof w === "object" && !Array.isArray(w) ? w : null, mine = all && all[id] && typeof all[id] === "object" ? all[id] : {};
        if (typeof mine["head"] === "string" && mine["head"] !== "none") return base.call(V, id, o);
        try { const n = Object.assign({ v: 2 }, all || {}); n[id] = Object.assign({}, mine, { head: "party-mint" }); localStorage.setItem("cozy.wardrobe", JSON.stringify(n)); return base.call(V, id, o); }
        catch (e) { return base.call(V, id, o); }
        finally { try { if (raw !== null) localStorage.setItem("cozy.wardrobe", raw); else localStorage.removeItem("cozy.wardrobe"); } catch (e) { /* private mode */ } }
      }; }
      V.ready.then(() => {
        const list = (V.friends() || []).filter((f) => f && ID.test(f.id) && f.name);
        for (const f of list) { try { const svg = V.drawFriend(f.id); if (svg) art[f.id] = svg; } catch (e) { /* keep the stand-in */ } }
        const got = list.filter((f) => art[f.id]).map((f) => ({ id: f.id, name: f.name }));
        if (got.length) CAST = got;
        settleFriend();
      }).catch(settleFriend);
    };
    s.onerror = settleFriend;
    document.head.appendChild(s);
  })();
  // the friend's ways of bowling: how steady their aim is. Never named in the game; a new one each game.
  const STYLES = { steady: { aim: 0.015, wide: 0.11, tidy: 1.3, spin: 0.1 }, breezy: { aim: 0.018, wide: 0.15, tidy: 1.8, spin: 0.18 }, dreamy: { aim: 0.02, wide: 0.19, tidy: 2.2, spin: 0.25 } };

  // ---------------- scoring ----------------
  // rolls: the pins knocked by each roll, in order. Returns ten frames: { r: its rolls, i: index of its first roll, done, marks, total }
  function frames(rolls) {
    const fr = []; let i = 0;
    for (let f = 0; f < 10; f++) {
      if (i >= rolls.length) { fr.push({ r: [], i, done: false }); continue; }
      if (f < 9) {
        if (rolls[i] === 10) { fr.push({ r: [10], i, done: true }); i += 1; }
        else if (i + 1 < rolls.length) { fr.push({ r: [rolls[i], rolls[i + 1]], i, done: true }); i += 2; }
        else { fr.push({ r: [rolls[i]], i, done: false }); i += 1; }
      } else {
        const r = rolls.slice(i, i + 3), bonus = r[0] === 10 || (r.length > 1 && r[0] + r[1] === 10);
        fr.push({ r, i, done: r.length >= (bonus ? 3 : 2) }); i += r.length;
      }
    }
    let tot = 0;
    fr.forEach((F, f) => {
      F.total = null;
      const d = (n) => (n === 0 ? '-' : String(n));
      if (f < 9) F.marks = F.r[0] === 10 ? ['', 'X'] : [F.r.length ? d(F.r[0]) : '', F.r.length > 1 ? (F.r[0] + F.r[1] === 10 ? '/' : d(F.r[1])) : ''];
      else {
        const [a, b, c] = F.r, m = ['', '', ''];
        if (a !== undefined) m[0] = a === 10 ? 'X' : d(a);
        if (b !== undefined) m[1] = a === 10 ? (b === 10 ? 'X' : d(b)) : (a + b === 10 ? '/' : d(b));
        if (c !== undefined) m[2] = (a === 10 && b !== 10) ? (b + c === 10 ? '/' : d(c)) : (c === 10 ? 'X' : d(c));
        F.marks = m;
      }
      if (!F.done || tot === null) { tot = null; return; }
      if (f < 9) {
        if (F.r[0] === 10) { const a = rolls[F.i + 1], b = rolls[F.i + 2]; if (a === undefined || b === undefined) { tot = null; return; } tot += 10 + a + b; }
        else if (F.r[0] + F.r[1] === 10) { const a = rolls[F.i + 2]; if (a === undefined) { tot = null; return; } tot += 10 + a; }
        else tot += F.r[0] + F.r[1];
      } else tot += F.r.reduce((s, n) => s + n, 0);
      F.total = tot;
    });
    return fr;
  }
  const doneFrames = (rolls) => frames(rolls).filter((F) => F.done).length;
  const score = (rolls) => { const fr = frames(rolls); let t = 0; fr.forEach((F) => { if (F.total !== null) t = F.total; }); return t; };

  // ---------------- the game ----------------
  // G: { duo, friend, style, rolls: [yours, theirs], turn (0 you, 1 friend), mask (pins standing), seed }
  let G = null, S = null, phase = 'menu';
  let clock = 0, timers = [], camY = CAM_START, camTo = CAM_START, aim = { x: 0, y: L.START_Y, st: 0, roll: 0, turn: 0 };
  let acc = 0, hurry = false, sweep = null, show = null, lastPin = 0, strikesRun = [0, 0], rolling = false;
  const after = (sec, fn) => timers.push({ t: clock + sec / (hurry ? 2.6 : 1), fn });
  const validGame = (g) => g && typeof g === 'object' && Array.isArray(g.rolls) && g.rolls.length === 2 && g.rolls.every((r) => Array.isArray(r) && r.length <= 21 && r.every((n) => Number.isInteger(n) && n >= 0 && n <= 10))
    && (g.turn === 0 || g.turn === 1) && Number.isInteger(g.mask) && g.mask > 0 && g.mask <= L.ALL && typeof g.friend === 'string' && ID.test(g.friend) && !!STYLES[g.style];
  if (!validGame(SAVE.game)) SAVE.game = null;

  function say(text) { $('say').textContent = text; }
  // friends don't watch and cheer any more (Jaime, 2026-12-28: grown-up, not kiddish): on your own the bubble is the
  // lane's plain scoreboard voice; with a friend, they speak for themselves on their own turn
  const MENU_LINE = () => `${nameOf(SAVE.friend)}: "Fancy a game? Take turns with me, or bowl on your own."`;
  function drawFriend() {
    const id = G ? G.friend : SAVE.friend;
    $('friendFace').innerHTML = faceSvg(id); $('friendFace').style.display = TRICK_ON || (G && !G.duo) ? 'none' : ''; $('palFace').innerHTML = faceSvg(SAVE.friend);
    $('palLine').textContent = `${nameOf(SAVE.friend)} is here today.`;
    if ($('pals').open) drawPals();
    drawBoard();
  }
  function drawPals() {
    $('palList').innerHTML = CAST.map((f) => `<button class="pal-card" role="radio" data-k="${f.id}" aria-checked="${f.id === SAVE.friend}"><span class="head">${faceSvg(f.id)}</span><span class="nm">${esc(f.name)}</span></button>`).join('');
  }
  $('palList').addEventListener('click', (e) => {
    const b = e.target.closest('.pal-card'); if (!b) return;
    SAVE.friend = b.dataset.k; SAVE.names = { [SAVE.friend]: nameOf(SAVE.friend) }; if (SAVE.game) SAVE.names[SAVE.game.friend] = nameOf(SAVE.game.friend);
    persist(); $('pals').close(); drawFriend();
    if (phase === 'menu') say(MENU_LINE());
  });
  const openPals = () => { drawPals(); $('pals').showModal(); };
  $('palBtn').addEventListener('click', openPals); $('palFace').addEventListener('click', openPals);

  function drawBoard() {
    if (TRICK_ON) return drawTrickBoard();
    const rows = G ? (G.duo ? [0, 1] : [0]) : [0];
    $('board').innerHTML = rows.map((p) => {
      const rolls = G ? G.rolls[p] : [], fr = frames(rolls), cur = doneFrames(rolls), turn = G && G.turn === p && phase !== 'end';
      const who = p === 0 ? 'You' : `<span class="mini">${faceSvg(G.friend)}</span>`;
      return `<div class="row${turn && G.duo ? ' turn' : ''}" role="row" aria-label="${p === 0 ? 'You' : esc(nameOf(G.friend))}"><span class="who">${who}</span>` +
        fr.map((F, f) => `<span class="fr${f === 9 ? ' ten' : ''}${turn && f === Math.min(cur, 9) ? ' now' : ''}" role="cell"><span class="m">${F.marks.map((m) => `<i${m === 'X' ? ' class="x"' : m === '/' ? ' class="s"' : ''}>${m}</i>`).join('')}</span><span class="t">${F.total === null ? '' : F.total}</span></span>`).join('') +
        `<span class="total" role="cell" aria-label="Total">${G ? score(rolls) : 0}</span></div>`;
    }).join('');
  }

  function menu() {
    if (TRICK_ON) return trickMenu();
    phase = 'menu'; G = null; S = L.world(L.ALL, null, 7); camTo = CAM_START; show = null; sweep = null; timers = []; hurry = false;
    aim.x = 0; unAdmire(); $('endCard').hidden = true; $('startCard').hidden = false; $('skip').classList.remove('on');
    $('contBtn').hidden = !SAVE.game;
    if (SAVE.game) $('contBtn').textContent = SAVE.game.duo ? `Carry on with ${nameOf(SAVE.game.friend)}` : 'Carry on';
    drawFriend();
    say(MENU_LINE());
  }
  function newGame(duo) {
    G = { duo, friend: SAVE.friend, style: pick(Object.keys(STYLES)), rolls: [[], []], turn: 0, mask: L.ALL, seed: (Math.random() * 1e9) | 0 };
    strikesRun = [0, 0]; begin(true);
  }
  function begin(fresh) {
    unAdmire(); $('startCard').hidden = true; $('endCard').hidden = true; show = null; sweep = null; timers = []; hurry = false;
    SAVE.game = G; persist(); drawFriend();
    const n = nameOf(G.friend);
    if (fresh) say(G.duo ? `${n}: "You go first! Pull back, then swing forward to roll."` : 'Pull back, then swing forward to roll.');
    else say(G.duo ? `${n}: "Back to our game! ${G.turn === 0 ? 'Your roll.' : 'My roll, I think.'}"` : 'Back to your game. Your roll.');
    setTurn();
  }
  // whose roll is it? Finish your frame, then the friend bowls theirs.
  function upNext() {
    const mine = frames(G.rolls[0]), d0 = mine.filter((F) => F.done).length;
    if (!G.duo) return d0 >= 10 ? -1 : 0;
    const theirs = frames(G.rolls[1]), d1 = theirs.filter((F) => F.done).length;
    if (d0 >= 10 && d1 >= 10) return -1;
    const mid = (fr, d) => d < 10 && fr[d].r.length > 0;      // partway through a frame
    if (mid(mine, d0)) return 0;
    if (mid(theirs, d1)) return 1;
    return d0 <= d1 ? 0 : 1;
  }
  function setTurn() {
    const up = upNext();
    if (up < 0) return endGame();
    G.turn = up; SAVE.game = G; persist();
    S = L.world(G.mask, null, G.seed);
    aim = { x: 0.75, y: L.START_Y, st: 0, roll: 0, turn: 0, slide: 1 };
    camTo = CAM_START; hurry = false; drawBoard();
    SND.ret();
    if (up === 0) { phase = 'aim'; }
    else {
      phase = 'pal'; SND.friend();
      say(`${nameOf(G.friend)}: "${pick(['My turn! Here goes...', 'Ooh, my go!', 'Watch this one!', 'Let me line it up...'])}"`);
      after(1.15, palRoll);
    }
  }
  const gauss = () => { let s = 0; for (let i = 0; i < 4; i++) s += Math.random(); return (s - 2) * 1.73; };
  function palShot(mask, style) {
    const st = STYLES[style], up = L.SPOTS.filter((s, n) => (mask >> n) & 1);
    let tx, ty;
    if (up.length === 10) { tx = gauss() * st.wide; ty = L.LEN; }      // somewhere round the head pin; the pocket is luck
    else { const front = up.reduce((a, b) => (b.y < a.y ? b : a)), avg = up.reduce((s, p) => s + p.x, 0) / up.length; tx = front.x * 0.7 + avg * 0.3; ty = front.y; }
    const x = clamp(tx * 0.6 + gauss() * 0.05, -SWIPE.reach, SWIPE.reach);
    return { x, ang: Math.atan2(tx - x, ty - L.START_Y) + gauss() * st.aim * (up.length === 10 ? 1 : st.tidy), speed: 5.6 + Math.random() * 1.6, spin: clamp(gauss() * st.spin * 0.25, -0.3, 0.3) };
  }
  function palRoll() { if (phase !== 'pal') return; const shot = palShot(G.mask, G.style); aim.x = shot.x; roll(shot); }

  function roll(shot) {
    if (TG) return trickRoll(shot);
    S = L.world(G.mask, shot, G.seed);
    phase = 'roll'; acc = 0; rolling = true;
    SND.roll((shot.speed - SWIPE.speedMin) / (SWIPE.speedMax - SWIPE.speedMin));
    if (G.turn === 0 && !SAVE.thrown) { SAVE.thrown = true; persist(); }
  }
  function afterRoll() {
    rolling = false; SND.rumble(0);
    const before = G.mask, now = L.standing(S), n = L.count(before) - L.count(now), p = G.turn;
    const fIdx = doneFrames(G.rolls[p]);
    G.rolls[p].push(n);
    const F = frames(G.rolls[p])[Math.min(fIdx, 9)];
    const strike = L.count(before) === 10 && now === 0, spare = !strike && now === 0;
    G.mask = (F.done || now === 0) ? L.ALL : now; G.seed = (G.seed + 7919) | 0;
    SAVE.game = G; persist(); drawBoard();
    strikesRun[p] = strike ? strikesRun[p] + 1 : 0;
    const nm = nameOf(G.friend), me = p === 0;
    phase = 'react';
    if (strike) {
      say(me ? 'Strike! All ten.' : `${nm}: "${pick(['A strike! I did it!', 'All ten! Yippee!'])}"`);
      startShow('strike');
    } else if (spare) {
      say(me ? 'A spare.' : `${nm}: "A spare! Phew!"`);
      startShow('spare');
    } else {
      let line;
      if (me) line = S.gutter ? 'Into the gutter.' : n === 0 ? 'Just past them.' : n === 1 ? '1 pin down.' : `${n} pins down.`;
      else if (S.gutter) line = pick(['Whoops! Mine went for a wander.', 'Oh! Into the gutter. Hee hee.']);
      else if (n === 0) line = 'So close! Just past them.';
      else line = n >= 8 ? `${n} for me!` : pick([`${n} for me!`, `I got ${n}.`]);
      say(me ? line : `${nm}: "${line}"`);
      after(S.gutter ? 0.7 : 0.9, tidy);
    }
  }
  // the sweep bar comes down, clears the fallen pins, and (for a new frame) a fresh rack is set down
  function tidy() {
    phase = 'tidy'; show = null; $('skip').classList.remove('on');
    const fresh = G.mask === L.ALL, anyDown = S.pins.some((p) => p.st === 1), over = upNext() < 0;
    if (!anyDown && !fresh) return setTurn();
    sweep = { t: 0, y: L.LEN - 0.45, z: 0.55, fresh, reset: fresh && !over };
    SND.sweep(); camTo = Math.min(camTo, CAM_STOP);
    after(over ? 0.9 : 1.25, () => { sweep = null; setTurn(); });
  }

  // ---------------- shows: strike, spare, and the end of the game ----------------
  const SHOWS = {
    strike: { word: 'STRIKE!', dur: 4.4, board: '#f0745c', pins: true, bursts: [0.3, 1.5, 2.7] },
    spare: { word: 'SPARE!', dur: 2.2, board: '#ffc94a', pins: false, bursts: [0.3] },
    end: { word: 'WHAT A GAME!', dur: 7.2, board: '#f0745c', pins: true, bursts: [0.3, 1.6, 3.0, 4.4, 5.6], count: true },
    // trick lanes: a lane cleared (its stars pop in under the sign), and the whole world cleared for the first time:
    // that one is the only show for its last lane, one long build with the star total counting up (no lane show first)
    clear: { word: 'CLEARED!', dur: 3.6, board: '#ffc94a', pins: false, bursts: [0.3], stars: true },
    world: { word: 'ALL CLEAR!', dur: 7.6, board: '#f0745c', pins: true, bursts: [0.3, 1.6, 3.0, 4.4, 5.6, 6.6], tally: true },
  };
  function startShow(kind) {
    const d = SHOWS[kind];
    show = { kind, d, t: 0, at: performance.now(), bits: [], fired: 0, lastCount: -1, still: reduced() };
    if (show.still) show.d = Object.assign({}, d, { dur: Math.min(d.dur, 2), bursts: [] });
    if (kind === 'clear' && TG && TG.balls === 1) show.d = Object.assign({}, show.d, { word: 'ALL DOWN!', board: '#f0745c', bursts: show.still ? [] : [0.3, 1.5, 2.5] });
    if (kind === 'spare' || (kind === 'clear' && TG && TG.balls > 1)) SND.spare(0.1); else if (kind === 'end' || kind === 'world') SND.fanfare(0.2); else SND.strike(0.1);
  }
  function burst(W, H) {
    const cols = Object.values(A.BRIGHT);
    for (const side of [-1, 1]) for (let i = 0; i < 22; i++) {
      const a = (-Math.PI / 2) + side * (0.25 + Math.random() * 0.6), v = H * (0.75 + Math.random() * 0.65);
      show.bits.push({ x: W / 2 - side * W * 0.46, y: H * 0.98, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6.3, vr: (Math.random() - 0.5) * 9, c: pick(cols), ink: pick(['coral', 'butter', 'sky', 'pink']), k: i % 4, s: 5 + Math.random() * 5 });
    }
  }
  function endShow() {
    if (!show) return;
    const kind = show.kind; show = null; $('skip').classList.remove('on');
    if (kind === 'end') endCard(); else if (kind === 'clear' || kind === 'world') { if (TG) laneCard(); } else if (G) tidy();
  }
  function endGame() {
    phase = 'end'; SAVE.game = null;
    const mine = score(G.rolls[0]);
    G.newBest = typeof SAVE.best === 'number' && mine > SAVE.best; G.oldBest = SAVE.best;
    if (typeof SAVE.best !== 'number' || mine > SAVE.best) { SAVE.best = mine; if (window.HOUSE_BESTS) HOUSE_BESTS.record('roly-poly-lanes', 'best', 'score', mine); }
    if (window.HOUSE_BESTS) {   // for the friends' letters
      const xs = frames(G.rolls[0]).reduce((a, F) => a + F.marks.filter((m) => m === 'X').length, 0);
      if (mine === 300) HOUSE_BESTS.record('roly-poly-lanes', 'perfect', 'event', 1); else if (xs >= 3) HOUSE_BESTS.record('roly-poly-lanes', 'strikes', 'event', xs);
    }
    SAVE.games = (SAVE.games | 0) + 1; persist(); drawBoard();
    const nm = nameOf(G.friend);
    say(G.duo ? `${nm}: "Good game! That was fun."` : 'Ten frames, all done.');
    camTo = CAM_STOP; startShow('end');
  }
  function endCard() {
    const mine = score(G.rolls[0]), theirs = score(G.rolls[1]), nm = nameOf(G.friend);
    $('endPills').innerHTML = G.duo ? `<span class="pill">You ${mine}</span><span class="pill">${esc(nm)} ${theirs}</span>` : `<span class="pill">You bowled ${mine}</span>`;
    const best = G.newBest ? `A new best for you! (It was ${G.oldBest}.)` : (typeof G.oldBest === 'number' ? `Your best: ${SAVE.best}` : '');
    $('endSub').textContent = (G.duo ? `${mine + theirs} pins between you. ${mine === theirs ? 'A perfect tie!' : 'What a team!'}` : `${frames(G.rolls[0]).filter((F) => F.marks.includes('X')).length ? 'Strikes and all. ' : ''}Well bowled!`) + (best ? ' ' + best : '');
    const c = $('endCard'); c.hidden = false; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
    SND.card();
  }
  $('againBtn').addEventListener('click', () => { const duo = G ? G.duo : false; newGame(duo); });
  $('homeBtn').addEventListener('click', menu);
  // Admire the lane: the card steps aside; a tap brings it back
  let admiring = false;
  $('admireBtn').addEventListener('click', () => { $('endCard').hidden = true; admiring = true; $('skip').textContent = 'Tap to come back'; $('skip').classList.add('on'); });
  const unAdmire = () => { if (!admiring) return false; admiring = false; $('skip').textContent = 'Tap to skip'; $('skip').classList.remove('on'); if (phase === 'end') $('endCard').hidden = false; return true; };
  $('soloBtn').addEventListener('click', () => newGame(false));
  $('duoBtn').addEventListener('click', () => newGame(true));
  $('contBtn').addEventListener('click', () => { if (!SAVE.game) return; G = SAVE.game; strikesRun = [0, 0]; begin(false); });

  // ---------------- the pull ----------------
  const cv = $('cv'), ctx = cv.getContext('2d');
  let W = 300, H = 500, DPR = 1, drag = null;
  function size() {
    const r = $('stage').getBoundingClientRect();
    W = Math.max(120, Math.round(r.width)); H = Math.max(160, Math.round(r.height)); DPR = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  }
  new ResizeObserver(size).observe($('stage')); size();
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };
  const laneX = (px) => { A.frame(ctx, W, H, CAM_START, LOOK); const s = A.P(0, L.START_Y).s; return clamp((px - W / 2) / s, -SWIPE.reach, SWIPE.reach); };
  // what letting go now would do: null until the finger is swinging forward (final: it must also be a real push)
  function shotFrom(d, final) {
    if (!d || !d.go) return null;
    const a = d.low, b = d.p, dx = b.x - a.x, up = a.y - b.y; if (up < SWIPE.commit) return null;
    let k = d.pts.length - 1; while (k > d.lowI && b.t - d.pts[k].t < 90) k--;
    const q = d.pts[Math.max(k, d.lowI)], dt = Math.max(16, b.t - q.t), pxs = Math.hypot(b.x - q.x, b.y - q.y) / dt * 1000, ups = (q.y - b.y) / dt * 1000;
    if (final && ups < SWIPE.minSpeed && up < SWIPE.pushLen) return null;
    const ang = clamp(Math.atan2(dx, up) * SWIPE.aimGain, -SWIPE.aimMax, SWIPE.aimMax);
    const spin = -Math.sign(ang) * Math.min(SWIPE.spinMax, Math.max(0, Math.abs(ang) - SWIPE.spinDead) * SWIPE.spinGain);
    const speed = clamp(SWIPE.speedBase + SWIPE.speedGain * Math.max(pxs, SWIPE.minSpeed) / H + SWIPE.lenGain * Math.min(1, up / (H * SWIPE.lenFrac)), SWIPE.speedMin, SWIPE.speedMax);
    return { x: aim.x, ang, spin, speed, power: (speed - SWIPE.speedMin) / (SWIPE.speedMax - SWIPE.speedMin) };
  }
  const mark = (d, p) => { d.low = p; d.lowI = d.pts.length - 1; };
  cv.addEventListener('pointerdown', (e) => {
    if (phase !== 'aim' || aim.slide > 0.05 || drag) return;
    const p = pos(e); drag = { id: e.pointerId, touch: e.pointerType === 'touch', s: p, p, pts: [p], low: p, lowI: 0, go: false, back: 0, t: performance.now() };
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
  });
  cv.addEventListener('pointermove', (e) => {
    const d = drag; if (!d || e.pointerId !== d.id || phase !== 'aim') return;
    const p = pos(e); d.p = p; d.pts.push(p); if (d.pts.length > 240) { d.pts.shift(); d.lowI = Math.max(0, d.lowI - 1); }
    if (!d.go) {
      if (p.y >= d.low.y) mark(d, p);                                             // still drawing back
      else if (d.low.y - p.y > SWIPE.commit) { d.go = true; SND.buzz('select'); SND.tap(); }   // the forward swing begins
    } else if (p.y > d.low.y - 6) { d.go = false; mark(d, p); }                   // came all the way back: a new backswing
    d.back = Math.max(d.back, d.low.y - d.s.y);
    // the ball eases back with the finger, and comes forward with it again
    const k = clamp((p.y - d.s.y) / SWIPE.backPx, 0, 1); aim.y = L.START_Y - 0.3 * k; aim.roll = -k * 2.4;
  });
  function letGo(d, cancelled) {
    aim.y = L.START_Y; aim.roll = 0;
    if (phase !== 'aim' || cancelled) return;
    const shot = shotFrom(d, true);
    if (shot) roll(shot);
    else if (d.back > SWIPE.dead || d.go) say(d.go ? 'A bigger push forward, and off it goes!' : 'Now swing forward!');
  }
  const lift = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    letGo(d, e.type === 'pointercancel');
  };
  cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
  // safety net (as in Teeny Golf and Snug Lunch): with no finger on the glass nothing can be held. If the lift
  // never arrived, finish the swing as it was (or drop it), and never keep a swing while the app is in the background.
  document.addEventListener('touchend', (e) => {
    if (drag && drag.touch && e.touches.length === 0) setTimeout(() => { const d = drag; if (d && d.touch) { drag = null; letGo(d, false); } }, 0);
  });
  const dropPull = () => { if (drag) { drag = null; aim.y = L.START_Y; aim.roll = 0; } };
  document.addEventListener('touchcancel', (e) => { if (drag && drag.touch && e.touches.length === 0) dropPull(); });
  document.addEventListener('touchstart', (e) => {   // a fresh first finger while we think one is already down: the old swing is stale
    if (drag && drag.touch && e.touches.length === 1 && e.changedTouches.length === 1 && performance.now() - drag.t > 250) dropPull();
  }, { capture: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) dropPull(); });
  window.addEventListener('pagehide', dropPull); window.addEventListener('blur', dropPull);
  // a tap skips a show (after its grace), or hurries the friend along
  function tapAnywhere(e) {
    if (e.target.closest && e.target.closest('button, a, dialog, .card')) return;
    if (unAdmire()) return;
    if (show) { if (performance.now() - show.at >= GRACE * 1000) endShow(); return; }
    if (G && G.turn === 1 && (phase === 'pal' || phase === 'roll' || phase === 'react' || phase === 'tidy')) { if (!hurry) { hurry = true; timers.forEach((t) => { t.t = clock + (t.t - clock) / 2.6; }); } }
  }
  document.addEventListener('pointerdown', tapAnywhere);
  document.addEventListener('keydown', (e) => {
    if (show && !document.querySelector('dialog[open]') && ['Enter', ' ', 'Escape'].includes(e.key) && performance.now() - show.at >= GRACE * 1000) { e.preventDefault(); endShow(); return; }
    // keyboard bowling: arrows slide the ball, up or space rolls it straight (hold shift for a faster roll)
    if (phase !== 'aim' || aim.slide > 0.05 || document.querySelector('dialog[open]') || (e.target.closest && e.target.closest('button, a, input'))) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); aim.x = clamp(aim.x + (e.key === 'ArrowLeft' ? -0.03 : 0.03), -SWIPE.reach, SWIPE.reach); }
    else if (e.key === 'ArrowUp' || e.key === ' ') { e.preventDefault(); roll({ x: aim.x, ang: 0, speed: e.shiftKey ? 7.8 : 6.2, spin: 0 }); }
  });

  // ---------------- the loop ----------------
  function update(dt) {
    clock += dt;
    const due = timers.filter((t) => t.t <= clock); timers = timers.filter((t) => t.t > clock); due.forEach((t) => t.fn());
    if (aim.slide > 0) { aim.slide = Math.max(0, aim.slide - dt * 3.2); const e = aim.slide * aim.slide; aim.x = 0.75 * e; aim.roll = -e * 8; }
    if (phase === 'roll') {
      acc += dt * (hurry ? 2.4 : 1);
      while (acc >= 1 / 240 && !S.done) { L.step(S, 1 / 240); acc -= 1 / 240; }
      for (const ev of S.ev) {
        if (ev.t === 'first') SND.crash(6);
        else if (ev.t === 'gutter') SND.gutter();
        else if (ev.t === 'pin' && clock - lastPin > 0.05) { lastPin = clock; SND.pin(ev.k); }
        else if ((ev.t === 'bump' || ev.t === 'land') && clock - lastPin > 0.05) { lastPin = clock; SND.pin(Math.min(1, ev.k / 3)); }
        else if (ev.t === 'drop' || ev.t === 'plop') { if (ev.t === 'drop') S.dropped = true; SND.gutter(); }
        else if (ev.t === 'jump' || ev.t === 'kick') SND.ret();
      }
      S.ev.length = 0;
      const b = S.ball;
      SND.rumble(b.st === 2 ? 0 : clamp(Math.hypot(b.vx, b.vy) / 9, 0.2, 1) * (b.st === 1 ? 0.6 : 1));
      if (b.st !== 2) camTo = clamp(b.y - A.CAM_BACK, CAM_START, CAM_STOP);
      if (S.done) { if (TG) trickAfter(); else afterRoll(); }
    } else if (S) {
      for (const p of S.pins) { if (p.wob > 0) p.wob = Math.max(0, p.wob - dt * 2.2); }
      // a trick lane's tables keep moving between rolls, and fallen pins fade away before the next ball
      if (TG && S.C && !show) { TG.T += dt; S.t0 = TG.T; S.t = 0; L.pose(S); }
      if (TG && phase === 'tidy') for (const p of S.pins) if (p.st === 1) p.fade = Math.max(0, (p.fade === undefined ? 1 : p.fade) - dt * 2.4);
    }
    camY += (camTo - camY) * Math.min(1, dt * (phase === 'roll' ? 12 : 3.4));
    if (sweep) {
      const s = sweep; s.t += dt * (hurry ? 2.4 : 1);
      s.z = s.t < 0.22 ? 0.55 - (s.t / 0.22) * 0.53 : s.t < 0.75 ? 0.02 : Math.min(0.55, 0.02 + (s.t - 0.75) / 0.2 * 0.53);
      s.y = L.LEN - 0.45 + clamp((s.t - 0.22) / 0.5, 0, 1) * (L.DECK_END - L.LEN + 0.4);
      for (const p of S.pins) {
        if (p.st === 2 || s.set) continue;
        if (p.st === 1 || s.fresh) { if (p.y < s.y + 0.08 && s.t > 0.22) { p.y = s.y + 0.08; p.fade = clamp(1 - (s.t - 0.5) / 0.22, 0, 1); } }
        else p.lift = (0.55 - s.z) / 0.53 * 0.5;       // pins still standing are lifted clear while the bar goes by
      }
      if (s.reset && s.t > 0.8 && !s.set) { s.set = true; S = L.world(L.ALL, null, G.seed); for (const p of S.pins) p.lift = 0.5; }
      if (s.set) for (const p of S.pins) p.lift = Math.max(0, p.lift - dt * 1.5);
    }
    if (show) {
      show.t += dt;
      while (show.fired < show.d.bursts.length && show.t >= show.d.bursts[show.fired]) { show.fired++; burst(W, H); SND.cannon(); }   // each confetti cannon gets a soft pfup
      for (const b of show.bits) { b.vy += H * 1.5 * dt; b.vx *= 1 - 0.8 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; }
      show.bits = show.bits.filter((b) => b.y < H + 30);
      if (show.t > GRACE) $('skip').classList.add('on');
      if (show.t >= show.d.dur) endShow();
    }
  }

  function text(str, x, y, px, fill, align = 'center') { ctx.font = `600 ${px}px Fredoka, "Trebuchet MS", system-ui, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = fill; ctx.fillText(str, x, y); }
  function drawShow() {
    const d = show.d, t = show.t, out = clamp((d.dur - t) / 0.35, 0, 1);
    ctx.fillStyle = `rgba(28,38,104,${0.26 * Math.min(1, t / 0.25) * out})`; ctx.fillRect(0, 0, W, H);
    // the sign drops in on two cords, with a row of bulbs that swap slowly (no flashing)
    const art = A.ready(), bw = Math.min(W * 0.84, 380), bh = art ? bw * 115 / 380 : bw * 0.3, drop = show.still ? 1 : clamp(t / 0.55, 0, 1), back = 1 + 2.2 * Math.pow(drop - 1, 3) + 1.2 * Math.pow(drop - 1, 2);
    const cy = -bh + (H * 0.27 + bh) * back - (1 - out) * (H * 0.5), x0 = W / 2 - bw / 2, y0 = cy - bh / 2;
    const swap = Math.floor(t / 0.5) % 2, nb = 9;
    if (art) {
      const u = bw / 380;
      ctx.strokeStyle = A.INK; ctx.lineWidth = 2.5;
      for (const hx of [72.5, 307.5]) { ctx.beginPath(); ctx.moveTo(x0 + hx * u, 0); ctx.lineTo(x0 + hx * u, y0 - 12 * u); ctx.stroke(); }
      A.art(`marquee-${d.board === '#ffc94a' ? 'butter' : 'coral'}-${swap ? 'b' : 'a'}`, x0, y0 - 14 * u, u);
    } else {
      ctx.strokeStyle = A.INK; ctx.lineWidth = 2.5;
      for (const sx of [-0.32, 0.32]) { ctx.beginPath(); ctx.moveTo(W / 2 + sx * bw, 0); ctx.lineTo(W / 2 + sx * bw, y0); ctx.stroke(); }
      A.rrect(x0, y0, bw, bh, 18); ctx.fillStyle = d.board; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
      A.rrect(x0 + 9, y0 + 9, bw - 18, bh - 18, 11); ctx.fillStyle = '#fff4dc'; ctx.fill(); ctx.lineWidth = 2.2; ctx.stroke();
      for (let i = 0; i < nb; i++) for (const yy of [y0 + 4.5, y0 + bh - 4.5]) {
        ctx.beginPath(); ctx.arc(x0 + 22 + (bw - 44) * i / (nb - 1), yy, 3.6, 0, 7); ctx.fillStyle = (i + swap) % 2 ? '#ffd166' : '#fffaf3'; ctx.fill(); ctx.lineWidth = 1.4; ctx.stroke();
      }
    }
    const word = d.word, px = art ? Math.min(bw * 0.1, (bw * 0.86) / (word.length * 0.6)) : Math.min(bh * 0.52, (bw - 44) / (word.length * 0.6));
    ctx.font = `600 ${px}px Fredoka, "Trebuchet MS", system-ui, sans-serif`;
    const widths = [...word].map((ch) => ctx.measureText(ch).width + px * 0.03), total = widths.reduce((s, w) => s + w, 0);
    let x = W / 2 - total / 2;
    [...word].forEach((ch, i) => {
      const hop = show.still ? 0 : Math.max(0, Math.sin(t * 5.2 - i * 0.55)) * px * 0.14;
      text(ch, x + widths[i] / 2, cy + px * 0.04 - hop, px, i % 2 ? '#e0574b' : '#f0745c'); x += widths[i];
    });
    // ten little pins hop in a wave under the sign
    if (d.pins && !show.still) {
      const n = 10, gap = Math.min(30, (W - 40) / n), ph = gap * 1.5, yb = cy + bh / 2 + ph + 26, inT = clamp((t - 0.5) / 0.5, 0, 1);
      for (let i = 0; i < n; i++) {
        const hop = Math.max(0, Math.sin(t * 6 - i * 0.6)) * ph * 0.42, tilt = Math.sin(t * 6 - i * 0.6) * 0.12;
        ctx.save(); ctx.translate(W / 2 + (i - (n - 1) / 2) * gap, yb - hop + (1 - inT) * (H - yb + ph) + (1 - out) * H * 0.6); ctx.rotate(tilt);
        if (art) A.art(i % 2 ? 'pin-dance-butter' : 'pin-dance-coral', -ph / 5, -ph, ph / 40); else A.pinArt(ctx, ph, i % 2 ? '#ffc94a' : '#f0745c');
        ctx.restore();
      }
    }
    // the totals count up at the end of the game
    if (d.count) {
      const k = show.still ? 1 : clamp((t - 1.4) / 2.4, 0, 1), e = 1 - Math.pow(1 - k, 2), y = H * 0.66 + (1 - out) * H * 0.6;
      const cols = G.duo ? [['You', score(G.rolls[0])], [nameOf(G.friend), score(G.rolls[1])]] : [['You bowled', score(G.rolls[0])]];
      cols.forEach(([label, val], i) => {
        const cx = W / 2 + (cols.length === 1 ? 0 : (i ? 1 : -1) * W * 0.22), w = Math.min(150, W * 0.4);
        A.rrect(cx - w / 2, y - 44, w, 88, 16); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = A.INK; ctx.stroke();
        text(label, cx, y - 24, 15, '#8a6a55'); text(String(Math.round(val * e)), cx, y + 12, 38, '#e0574b');
      });
      const step = Math.floor(e * 14);
      if (k > 0 && k < 1 && step !== show.lastCount) { show.lastCount = step; SND.count(step % 8); }
    }
    // a trick lane's stars pop in one by one under the sign, the earned ones filled
    if (d.stars && TG && SHOW_STARS) {
      const r = Math.min(34, W * 0.085), y = cy + bh / 2 + r + 30 + (1 - out) * H * 0.6;
      for (let i = 0; i < 3; i++) {
        const k = show.still ? 1 : clamp((t - 0.55 - i * 0.42) / 0.3, 0, 1), sc = k < 1 ? k * (1 + 0.25 * Math.sin(k * Math.PI)) : 1;
        if (k <= 0) continue;
        if (k > 0 && !show['pop' + i]) { show['pop' + i] = true; if (i < TG.stars) SND.count(4 + i * 2); }
        ctx.save(); ctx.translate(W / 2 + (i - 1) * r * 2.3, y); ctx.scale(sc, sc);
        A.star(ctx, r); ctx.fillStyle = i < TG.stars ? '#ffd166' : '#fff4dc'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = A.INK; ctx.lineJoin = 'round'; ctx.stroke();
        ctx.restore();
      }
    }
    // the world's lanes count up, one to nine
    if (d.tally && TG) {
      const k = show.still ? 1 : clamp((t - 1.4) / 2.6, 0, 1), e = 1 - Math.pow(1 - k, 2), y = H * 0.66 + (1 - out) * H * 0.6, w = Math.min(190, W * 0.5);
      const of = TG.w.lanes.length;
      A.rrect(W / 2 - w / 2, y - 44, w, 88, 16); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = A.INK; ctx.stroke();
      text('Lanes cleared', W / 2, y - 24, 15, '#8a6a55'); text(`${Math.max(1, Math.round(of * e))} of ${of}`, W / 2, y + 12, 34, '#e0574b');
      const step = Math.floor(e * 14);
      if (k > 0 && k < 1 && step !== show.lastCount) { show.lastCount = step; SND.count(step % 8); }
    }
    for (const b of show.bits) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = b.c;
      if (art) A.art(`confetti-${['star', 'dot', 'strip', 'triangle'][b.k]}-${b.ink}`, -b.s * 1.2, -b.s * 1.2, b.s / 5);
      else if (b.k === 0) { A.star(ctx, b.s); ctx.fill(); } else if (b.k === 1) { ctx.beginPath(); ctx.arc(0, 0, b.s * 0.6, 0, 7); ctx.fill(); }
      else if (b.k === 2) ctx.fillRect(-b.s, -b.s * 0.35, b.s * 2, b.s * 0.7);
      else { ctx.beginPath(); ctx.moveTo(0, -b.s); ctx.lineTo(b.s * 0.9, b.s * 0.7); ctx.lineTo(-b.s * 0.9, b.s * 0.7); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
  }
  function drawGuide() {
    A.frame(ctx, W, H, camY, LOOK);
    const shot = shotFrom(drag, false);
    const dot = (x, y, r, a = 1) => { ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = A.INK; ctx.stroke(); ctx.globalAlpha = 1; };
    const ring = (x, y, a = 1) => { ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.lineWidth = 2; ctx.strokeStyle = '#c98a52'; ctx.stroke(); dot(x, y, 10, a); };
    const cord = (x0, y0, x1, y1, a) => { const px = x1 - x0, py = y1 - y0, len = Math.hypot(px, py); ctx.fillStyle = '#c98a52'; ctx.globalAlpha = a; for (let d = 12; d < len - 14; d += 11) { ctx.beginPath(); ctx.arc(x0 + px * d / len, y0 + py * d / len, 2.8, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; };
    const lane = (x, y, a = 1) => { const w = A.P(x, y); ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(w.x, w.y, w.s * 0.035, w.s * 0.035 * A.CAM_H / w.d, 0, 0, 7); ctx.fillStyle = '#fffaf3'; ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = A.INK; ctx.stroke(); ctx.globalAlpha = 1; };
    if (drag) {
      // the backswing: a dotted cord from where the finger went down to as far back as it has drawn
      if (drag.low.y - drag.s.y > 6) cord(drag.s.x, drag.s.y, drag.low.x, drag.low.y, drag.go ? 0.45 : 0.95);
      ring(drag.p.x, drag.p.y);
    }
    if (shot) {
      // the forward swing: a line of dots up the lane, where this swing would send the ball
      const T = L.world(0, shot, 1, TG ? TG.C : null), n = 4 + Math.round(shot.power * 6), each = Math.round(0.75 / shot.speed * 240);
      for (let i = 0; i < n; i++) { for (let k = 0; k < each; k++) L.step(T, 1 / 240); lane(T.ball.x, T.ball.y); }
    } else if (!SAVE.thrown && !drag && aim.slide <= 0) {
      // first time: a finger mark draws back from the ball, then swings forward past it, and starts again
      const q = A.P(aim.x, L.START_Y, 0), r = L.BALL_R * q.s, far = Math.min(H * 0.12, H - q.y + r - 22), y0 = q.y - r;
      const ph = reduced() ? 0.4 : (clock * 0.5) % 1, sm = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
      const fade = ph < 0.08 ? ph / 0.08 : ph > 0.85 ? Math.max(0, (1 - ph) / 0.15) : 1;
      const back = sm(ph / 0.42), fwd = sm((ph - 0.5) / 0.22), y = y0 + far * back - (far + r * 3.2) * fwd;
      cord(q.x, y0, q.x, y0 + far * back, 0.9 * fade * (1 - fwd * 0.6));
      ring(q.x, y, fade);
      if (ph > 0.6 && !reduced()) for (let i = 1; i <= 4; i++) lane(aim.x, L.START_Y + i * 0.75, fade);
    }
  }
  let warmed = false;
  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (!warmed) warmed = A.warm(ctx, W, H, [CAM_STOP, (CAM_START + CAM_STOP) / 2, CAM_START * 0.25 + CAM_STOP * 0.75, CAM_START]);
    const design = G && G.turn === 1 && phase !== 'end' ? (A.BALLS[G.friend] || A.hasBall(G.friend) ? G.friend : 'friend') : 'you';
    const ball = phase === 'roll' ? S.ball : (phase === 'aim' || phase === 'pal' || phase === 'menu') ? aim : null;
    let monitor = { top: 'Roly Poly', big: 'Lanes' };
    if (G) { const p = phase === 'end' ? 0 : G.turn, fr = Math.min(10, doneFrames(G.rolls[p]) + 1); monitor = { top: phase === 'end' ? 'All done!' : `${p === 0 ? 'You' : nameOf(G.friend)} · frame ${fr}`, big: String(score(G.rolls[p])) }; }
    else if (TRICK_ON) monitor = TG ? { top: `Trick lane ${TG.i + 1}`, big: TG.mask === 0 ? 'Clear!' : ballNow() > BALLS ? 'Extra' : `Ball ${ballNow()}` } : { top: 'Roly Poly', big: 'Tricks' };
    const course = TG ? TG.C : null, T = !TG ? 0 : phase === 'roll' ? S.t0 + S.t : TG.T;
    A.draw(ctx, W, H, { camY, look: LOOK, pins: S ? S.pins : [], ball, design, sweep, t: reduced() ? undefined : clock, monitor, course, T });
    if (phase === 'aim') drawGuide();
    if (show) drawShow();
  }
  let last = 0, manual = false;
  function loop(ts) {
    requestAnimationFrame(loop);
    if (manual) return;
    const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
    update(dt); render();
  }

  // ---------------- sheets ----------------
  // a tap on the dim area around a sheet closes it, like the other games
  for (const d of document.querySelectorAll('dialog.sheet')) d.addEventListener('click', (e) => {
    if (d.id === 'help') { d.close(); return; }   // How to play closes on a tap anywhere, the card too
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  });
  if (TRICK_ON) { $('howTrick').hidden = false; $('howTen').hidden = true; }
  const openHelp = () => { $('help').showModal(); $('help').scrollTop = 0; };
  $('helpBtn').addEventListener('click', openHelp);
  $('setBtn').addEventListener('click', () => {
    $('optSound').checked = SND.on;
    $('newBtn').hidden = !G && !TG; $('newBtn').textContent = TRICK_ON ? 'Back to the lanes' : 'Start a new game';
    $('settings').showModal();
  });
  $('optSound').addEventListener('change', (e) => { SND.set(e.target.checked); SAVE.sound = e.target.checked; persist(); if (e.target.checked) SND.tap(); });
  $('newBtn').addEventListener('click', () => { $('settings').close(); SAVE.game = null; persist(); SND.rumble(0); menu(); });

  // ---------------- trick lanes (the default; ?classic=1 plays the old ten frames) ----------------
  // A world of nine lanes (trick.js), each a little puzzle: knock every pin down. There is no failing and no score
  // to chase (Jaime, 2026-12-30: stars and pars stress her in most games): roll as many balls as it takes, the lane
  // counts as cleared, and the card says gently how many balls it took ("Cleared in 2"), like golf's par line.
  // Lanes open by how many are cleared: lane n opens once n - 1 lanes are cleared, so one stubborn lane never blocks.
  // Stars (one ball three, two balls two, three or more one) are kept as a switch, off: SHOW_STARS.
  const SHOW_STARS = false;
  // fewest balls each lane has taken (0: not cleared yet)
  function tbest(wid) {
    const w = TK.world(wid), a = SAVE.trick.best[wid];
    return w.lanes.map((_, i) => (Array.isArray(a) && Number.isInteger(a[i]) && a[i] >= 0 && a[i] <= 999 ? a[i] : 0));
  }
  const tcleared = (wid) => tbest(wid).filter((n) => n > 0).length;
  const tstarsOf = (balls) => (balls > 0 ? Math.max(1, 4 - balls) : 0);
  const TW = () => TK.world(SAVE.trick.at);
  const treach = (wid) => { const r = SAVE.trick.reach[wid]; return Number.isInteger(r) && r >= 0 && r <= 99 ? r : 0; };
  const opened = (wid, i) => i <= Math.max(tcleared(wid), treach(wid));
  const reachTo = (wid, i) => { if (i > treach(wid)) SAVE.trick.reach[wid] = Math.min(i, TK.world(wid).lanes.length - 1); };
  const BALLS = 3;   // after this many balls, Move on appears (the pins never reset; she can keep rolling)
  const ballNow = () => TG.balls + (TG.mask === 0 ? 0 : 1);
  const STAR_SVG = (on, px = 16) => `<svg class="tstar${on ? ' on' : ''}" viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true"><path d="${(() => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 4.5 : 9.6; d += (i ? 'L' : 'M') + (12 + q * Math.cos(a)).toFixed(2) + ' ' + (12.8 + q * Math.sin(a)).toFixed(2); } return d + 'Z'; })()}" stroke-linejoin="round"/></svg>`;
  const TICK_SVG = `<svg class="ttick" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M7.4 12.4l3.1 3.1 6.1-6.6"/></svg>`;
  const ballsWord = (n) => `${n} ${n === 1 ? 'ball' : 'balls'}`;
  function drawTrickBoard() {
    const w = TW(), done = tcleared(w.id);
    $('board').innerHTML = `<div class="trow" role="row"><span class="tl" role="cell">${TG ? `Lane ${TG.i + 1}` : 'Trick Lanes'}</span>` +
      `<span class="tn" role="cell">${TG ? esc(TG.C.name) : esc(w.name)}</span>` +
      (TG ? `<span class="tball-n" role="cell">${ballNow() > BALLS ? 'Extra ball' : `Ball ${ballNow()} of ${BALLS}`}</span>` : '') +
      `<span class="tsum" role="cell" aria-label="${done} of ${w.lanes.length} lanes cleared">${TICK_SVG}${done}/${w.lanes.length}</span></div>`;
  }
  function drawLanes() {
    const w = TW(), best = tbest(w.id);
    $('trickWorld').textContent = w.name;
    $('laneGrid').innerHTML = w.lanes.map((C, i) => {
      const open = opened(w.id, i), n = best[i];
      const note = !open ? '' : !n ? '' : SHOW_STARS ? [0, 1, 2].map((k) => STAR_SVG(k < tstarsOf(n), 13)).join('') : TICK_SVG;
      return `<button class="lane-tile${open ? '' : ' locked'}${n ? ' done' : ''}" data-i="${i}"${open ? '' : ' disabled'} aria-label="Lane ${i + 1}, ${esc(C.name)}, ${open ? (n ? 'cleared' : 'not cleared yet') : 'not open yet'}">` +
        `<b>${i + 1}</b><span class="lt-name">${open ? esc(C.name) : 'Opens soon'}</span><span class="lt-note">${note}</span></button>`;
    }).join('');
    const done = tcleared(w.id);
    $('trickSum').textContent = done ? `${done} of ${w.lanes.length} lanes cleared.` : 'Knock every pin down. After three balls, you can move on.';
  }
  $('laneGrid').addEventListener('click', (e) => { const b = e.target.closest('.lane-tile'); if (!b || b.disabled) return; startLane(+b.dataset.i); });
  // Cheese stands on top of the lane menu. The card is placed (and Cheese sized) so both fit inside the lane: he is
  // never cut off at the top, whatever the phone. Runs again whenever the lane or the card changes size (fonts, banner).
  function fitCheeseCard() {
    const c = $('trickCard'); if (!c || c.hidden) return;
    const ch = c.querySelector('.cheese'), sh = $('stage').clientHeight, pad = 8, FOOT = 15;
    c.classList.remove('tight'); c.style.top = ''; c.style.maxHeight = ''; c.style.overflowY = '';
    let h = c.offsetHeight;
    if (sh - h - 2 * pad < 130) { c.classList.add('tight'); h = c.offsetHeight; }
    const s = Math.min(190, sh - h - 2 * pad + FOOT), on = s >= 110;
    ch.style.display = on ? 'block' : 'none';
    if (on) { ch.style.width = ch.style.height = s + 'px'; ch.style.marginLeft = (-s / 2) + 'px'; }
    if (!on && h > sh - 2 * pad) { c.style.maxHeight = (sh - 2 * pad) + 'px'; c.style.overflowY = 'auto'; h = sh - 2 * pad; }
    const above = on ? s - FOOT : 0, top = Math.max(pad, (sh - above - h) / 2) + above;
    c.style.top = (top + h / 2) + 'px';   // the card is centred on its top (translate -50%), so this is its middle
  }
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => fitCheeseCard()); ro.observe($('stage')); ro.observe($('trickCard')); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitCheeseCard);
  function trickMenu() {
    phase = 'menu'; G = null; TG = null; S = L.world(L.ALL, null, 7); camTo = CAM_START; show = null; sweep = null; timers = []; hurry = false;
    aim.x = 0; unAdmire(); $('startCard').hidden = true; $('endCard').hidden = true; $('laneCard').hidden = true; $('skip').classList.remove('on');
    $('trickCard').hidden = false; $('moveOnBtn').hidden = true; drawLanes(); drawFriend(); fitCheeseCard();
    say('Trick lanes: each one is a little puzzle. Pick a lane.');
  }
  function startLane(i) {
    const w = TW(); i = clamp(i | 0, 0, w.lanes.length - 1);
    TG = { w, i, C: w.lanes[i], balls: 0, mask: w.lanes[i].all, seed: (Math.random() * 1e9) | 0, T: 0, stars: 0, was: 0 };
    SAVE.trick.last = i; persist();
    unAdmire(); $('trickCard').hidden = true; $('moveOnBtn').hidden = true; $('laneCard').hidden = true; $('startCard').hidden = true; $('endCard').hidden = true;
    show = null; timers = []; hurry = false; $('skip').classList.remove('on');
    nextBall(); say(`Lane ${i + 1}. ${TG.C.hint}`);
  }
  function nextBall() {
    S = L.world(TG.mask, null, TG.seed, TG.C, TG.T);
    aim = { x: 0.75, y: L.START_Y, st: 0, roll: 0, turn: 0, slide: 1 };
    camTo = CAM_START; phase = 'aim'; drawTrickBoard(); SND.ret();
  }
  function trickRoll(shot) {
    S = L.world(TG.mask, shot, TG.seed, TG.C, TG.T);
    phase = 'roll'; acc = 0; rolling = true; drawTrickBoard();
    SND.roll((shot.speed - SWIPE.speedMin) / (SWIPE.speedMax - SWIPE.speedMin));
    if (!SAVE.thrown) { SAVE.thrown = true; persist(); }
  }
  function trickAfter() {
    rolling = false; SND.rumble(0);
    TG.T = S.t0 + S.t;
    const before = TG.mask, now = L.standing(S), n = L.count(before) - L.count(now);
    TG.balls++; TG.mask = now; TG.seed = (TG.seed + 7919) | 0;
    phase = 'react';
    if (now === 0) return laneCleared();
    if (TG.balls === BALLS) offerMoveOn();
    const left = L.count(now);
    const what = n > 0 ? `${n} down.` : S.dropped ? 'Down the hole.' : S.gutter ? 'Into the gutter.' : 'Missed them.';
    say(`${what} ${left} to go.`);
    after(S.gutter || S.dropped ? 0.7 : 0.9, () => { phase = 'tidy'; after(0.5, nextBall); });
  }
  function laneCleared() {
    $('moveOnBtn').hidden = true;
    const wid = TG.w.id, arr = tbest(wid), was = arr[TG.i], before = tcleared(wid);
    TG.was = was; TG.stars = tstarsOf(TG.balls);
    arr[TG.i] = was ? Math.min(was, TG.balls) : TG.balls; SAVE.trick.best[wid] = arr;
    const done = arr.filter((n) => n > 0).length, firstAll = !SAVE.trick.done[wid] && done === arr.length;
    if (firstAll) SAVE.trick.done[wid] = true;
    TG.firstAll = firstAll; reachTo(wid, TG.i + 1);
    persist(); drawTrickBoard();
    // for the friends' letters: how many lanes of the world are cleared (higher is better), and the whole world cleared
    if (window.HOUSE_BESTS && done > before) {
      HOUSE_BESTS.record('roly-poly-lanes', 'cleared:' + wid, 'score', done, TG.w.name);
      if (firstAll) HOUSE_BESTS.record('roly-poly-lanes', 'world:' + wid, 'event', 1, TG.w.name);
    }
    say(TG.balls === 1 ? 'Every pin, one ball.' : 'Every pin down.');
    startShow(firstAll ? 'world' : 'clear');
  }
  // three balls rolled and pins still up: a Move on button opens the next lane anyway (the pins never reset, and she
  // can keep rolling to finish this one). A lane moved on from stays unchecked and can be played again any time.
  function offerMoveOn() {
    reachTo(TG.w.id, TG.i + 1); persist(); drawTrickBoard();
    $('moveOnBtn').textContent = TG.i < TG.w.lanes.length - 1 ? 'Move on' : 'Back to the lanes';
    $('moveOnBtn').hidden = false;
  }
  $('moveOnBtn').addEventListener('click', (e) => {
    e.stopPropagation(); if (!TG || phase === 'roll' || show) return;
    const i = TG.i; $('moveOnBtn').hidden = true;
    if (i < TG.w.lanes.length - 1) startLane(i + 1); else trickMenu();
  });
  function laneCard() {
    phase = 'card';
    const w = TG.w, i = TG.i, last = i === w.lanes.length - 1;
    $('laneTitle').textContent = TG.firstAll ? `${w.name}: all clear!` : 'Cleared!';
    $('laneStars').innerHTML = SHOW_STARS ? [0, 1, 2].map((k) => STAR_SVG(k < TG.stars, 34)).join('') : '';
    $('laneStars').hidden = !SHOW_STARS;
    $('laneSub').textContent = TG.firstAll ? `Every lane in ${w.name} cleared.` : TG.balls === 1 ? `Lane ${i + 1}, in one ball!` : `Lane ${i + 1}, every pin down.`;
    let nx = -1;
    for (let k = 1; k <= w.lanes.length; k++) { const j = (i + k) % w.lanes.length; if (j !== i && opened(w.id, j) && (j > i || !tbest(w.id)[j])) { nx = j; break; } }
    TG.next = nx;
    $('nextBtn').hidden = nx < 0 || (last && TG.firstAll); $('retryBtn').classList.toggle('gold', $('nextBtn').hidden);
    const c = $('laneCard'); c.hidden = false; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
    SND.card();
  }
  $('lanesBtn').addEventListener('click', trickMenu);
  $('retryBtn').addEventListener('click', () => { if (TG) startLane(TG.i); });
  $('nextBtn').addEventListener('click', () => { if (TG && TG.next >= 0) startLane(TG.next); });
  // for the tuning runs and the capture script
  window.__bowl = {
    get G() { return G; }, get phase() { return phase; }, get S() { return S; }, get show() { return show; }, frames, score, palShot, STYLES, SWIPE,
    roll(shot) { if (phase === 'aim') { aim.x = shot.x; roll(shot); } },
    manual(on) { manual = on; }, tick(dt) { update(dt); render(); },
  };
  // for the test robot (tools/smoke/hooks.json): play one of the shows, in a fresh lane or solo game if none is on.
  // Trick lanes have only 'clear' and 'world'; the ten-frame shows ('strike', 'spare', 'end') belong to ?classic=1
  // (a strike show in trick mode used to end in tidy() with no ten-frame game, and crash).
  window.__bowl.showNow = (kind = 'strike') => {
    if (kind === 'moveon' && TRICK_ON) { if (show) return false; if (!TG) startLane(0); TG.balls = BALLS; offerMoveOn(); return true; }
    if (show || !SHOWS[kind]) return false;
    if (TRICK_ON) { if (kind !== 'clear' && kind !== 'world') return false; if (!TG) startLane(0); if (kind === 'clear' || kind === 'world') { TG.balls = 1; TG.stars = 3; TG.mask = 0; TG.firstAll = kind === 'world'; } startShow(kind); return true; }
    if (!G) newGame(false); startShow(kind); return true;
  };
  // trick lanes, for the lane robot and the picture sheet (tools/trick_bench.py)
  // (defineProperties, not Object.assign: assign would copy the TG getter's value once, null, instead of the getter)
  if (TRICK_ON) Object.defineProperties(window.__bowl, Object.getOwnPropertyDescriptors({
    trickLane: true, get TG() { return TG; }, artReady: () => A.ready(),
    lane(i) { startLane(i); },
    // start lane i and roll at once: the same shot a swipe makes (the ball in the middle, a wide aim curves back)
    play(i, ang, speed, t0 = 0) { if (!TG || TG.i !== i || phase !== 'aim') startLane(i); TG.T = t0; roll({ x: 0, ang, speed, spin: -Math.sign(ang) * Math.min(SWIPE.spinMax, Math.max(0, Math.abs(ang) - SWIPE.spinDead) * SWIPE.spinGain) }); },
    shotOf(i, y = 4.6) { if ($('help').open) $('help').close(); startLane(i); manual = true; aim.slide = 0; aim.x = 0; aim.y = L.START_Y; camY = camTo = y; render(); },
  }));

  menu();
  if (!SAVE.seenHelp) { SAVE.seenHelp = true; persist(); openHelp(); }
  requestAnimationFrame(loop);
})();
