/* Chess Pals: the game. Rules are in chess.js, the bots' brain in bot.js (run in worker.js),
   every picture in art.js and every sound in sound.js. */
(() => {
  'use strict';
  const C = window.Chess, $ = (id) => document.getElementById(id);
  const TYPE = { [C.PAWN]: 'p', [C.KNIGHT]: 'n', [C.BISHOP]: 'b', [C.ROOK]: 'r', [C.QUEEN]: 'q', [C.KING]: 'k' };
  const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const VER = '20261224bear';

  // ---------------- the pals: names and what they say. Strength is in bot.js (Bot.BOTS), one Elo each;
  // how they play is their style there too (style: the line on the menu that says so in their own voice). ----------------
  const PALS = {
    bunny: {
      name: 'Daisy', full: 'Daisy the Bunny', level: 'Easy',
      style: "Hop hop! I love my knights, and I can't resist a capture.",
      hello: ["Hi, I'm Daisy! I'm still learning, so go easy on me.", "Ooh, a game! Knights hop like me.", "Hello! Let's have a gentle game."],
      think: ['Hmm, hmm…', 'Which way do knights go again?', 'Let me see…', 'Ooh, so many squares…', 'Can a knight hop there?', 'Is anything up for grabs?'],
      takes: ['Ooh, I got one!', 'Is it okay that I took that?', 'Yum, a piece!'],
      lost: ['Oh no, my piece!', 'Hey, I liked that one!', 'Eep!'],
      check: ['Check! Did I do that right?', 'Check! Hee hee.'],
      checked: ['Eek, my king!', 'Oh no, oh no!'],
      win: ['I won?! Really? Yay!', 'Wheee! Good game!'],
      lose: ["You're really good! Good game!", 'You got me! That was fun.'],
      draw: ['A draw! We both win a little.'],
      undo: ['Take your time!', 'No rush!'],
    },
    alligator: {
      name: 'Pickle', full: 'Pickle the Alligator', level: 'Medium', retired: true,   // left the line-up 2026-12-24; here only so a saved game against him can finish
      style: 'Snap! I lurk, then strike with sneaky checks and forks.',
      hello: ["Pickle here. I'm sneakier than I look.", 'Ready to get snapped?', "Let's play. I'll try not to bite."],
      think: ['Snap, snap… let me see.', 'Hmm. Sneaky options.', 'Lurking…', 'Patience, patience…', 'Is there a sneaky check?', 'Ooh, a little trap…'],
      takes: ['Chomp!', "Snap! That one's mine.", 'Mmm, crunchy.'],
      lost: ['Hmph. Lucky snap.', 'Hey! I was using that.', 'Okay, okay.'],
      check: ['Check! Watch your tail.', 'Check! Snap snap.'],
      checked: ['Whoa, easy there!', 'Yikes, my king!'],
      win: ['Chomp! Good game, though.', 'Snap! Got you this time.'],
      lose: ['You out-snapped me. Nice!', "Well, I didn't see that coming."],
      draw: ['A draw. Fair and square.'],
      undo: ['Changed your mind? Sure.', 'Go on, try again.'],
    },
    lion: {
      name: 'Lion', full: 'Lion', level: 'Medium',
      style: 'I hunt kings. Guard yours.',
      hello: ["I'm Lion. A king plays like a king.", 'Welcome to my court. Shall we?', 'Let us have a royal game.'],
      think: ['A king thinks before he roars…', 'Mm. Interesting.', 'Let me consider…', 'Patience is royal.', 'Where is your king hiding?', 'The hunt is on…'],
      takes: ['Mine now.', 'A royal snack.', 'Thank you kindly.'],
      lost: ['Hm. Well played.', 'A fine move.', 'Clever.'],
      check: ['Check. Mind your crown.', 'Check.'],
      checked: ['Bold! Very bold.', 'Oh ho! A challenger.'],
      win: ['Roar! The crown stays with me. Good game.', 'Well fought. The crown is mine today.'],
      lose: ['You beat a king! I bow to you.', 'Magnificent. You earned that.'],
      draw: ['A draw. A royal truce.'],
      undo: ['Even kings take a breath.', 'Very well.'],
    },
    baba: {
      name: 'Baba', full: 'Baba the Bear', level: 'Hard',
      style: 'Slow and steady. I line up my rooks and keep my pawns marching.',
      hello: ["Hello, friend! I'm Baba. Let's have a good one.", 'Pull up a chair. I do love a good game.', "Ready when you are. I'll try my very best."],
      think: ['Hmm, let me have a good think…', 'Now, what are you up to?', 'Slow and steady…', 'One moment, friend…', 'So many nice moves…', 'Let me look at the whole board…'],
      takes: ["I'll look after that one.", 'Got it! Sorry, friend.', 'That one comes with me.'],
      lost: ['Oh! Nicely done.', 'Well spotted, friend.', 'I should have seen that.'],
      check: ['Check! Careful now.', 'Check, friend.'],
      checked: ['Oh my, well played!', 'Goodness, my king!'],
      win: ['Good game, friend! That was a lovely one.', 'I got there in the end. Thank you for playing!'],
      lose: ['You played that beautifully. Well done!', 'You got me, friend. What a game!'],
      draw: ['A draw. A fair game between friends.'],
      undo: ['Take your time, friend.', 'No hurry. Have another look.'],
    },
  };
  const ORDER = ['bunny', 'lion', 'baba'];
  const elo = (k) => (window.Bot && Bot.BOTS[k] ? Bot.BOTS[k].elo : 1000);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  const BOARDS = {
    // Warm wood is the house board (Jaime, 2026-12-20: no pink). Each board has its own last-move tint,
    // because one shared yellow goes muddy on green or blue.
    wood: { label: 'Warm wood', light: '#f6e3c3', dark: '#d9aa79', last: 'rgba(255, 214, 102, 0.5)' },
    sage: { label: 'Sage', light: '#fbf6e9', dark: '#b9d3a8', last: 'rgba(255, 246, 190, 0.85)' },
    sky: { label: 'Sky', light: '#fbf3e6', dark: '#b3d0ea', last: 'rgba(255, 238, 180, 0.85)' },
    lavender: { label: 'Lavender', light: '#f8f1fb', dark: '#c6b4e4', last: 'rgba(255, 238, 180, 0.8)' },
  };

  // ---------------- saved things ----------------
  const KEY = 'chesspals.v1';
  const S = Object.assign({
    settings: { sound: true, hints: true, coords: true, faces: true, board: 'wood', set: 'cocoa' },
    pal: 'bunny', side: 'w', stats: {}, game: null, seenHow: false,
  }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
  S.settings = Object.assign({ sound: true, hints: true, coords: true, faces: true, board: 'wood', set: 'cocoa' }, S.settings);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } };
  if (!BOARDS[S.settings.board]) S.settings.board = 'wood';   // older saves had the pink boards
  // Daisy was a horse until 2026-12-20: carry her record, the picked pal and a game in progress over to the bunny
  if (S.stats && S.stats.horse) { S.stats.bunny = S.stats.horse; delete S.stats.horse; }
  if (S.pal === 'horse') S.pal = 'bunny';
  if (S.game && S.game.pal === 'horse') S.game.pal = 'bunny';
  // a damaged save, or a pal that isn't here any more: the bunny, a fresh record, and no game to carry on
  const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o);
  if (!isObj(S.stats)) S.stats = {};
  // Pickle left the line-up on 2026-12-24 (Lion is Medium now, Baba is Hard): if he was the picked pal, Lion is. A game
  // in progress against him can still be carried on to its end; his old record is kept in the save but not shown.
  if (PALS[S.pal] && PALS[S.pal].retired) S.pal = 'lion';
  if (!PALS[S.pal]) S.pal = 'bunny';
  if (S.side !== 'w' && S.side !== 'b' && S.side !== 'r') S.side = 'w';
  if (S.game && (!isObj(S.game) || !PALS[S.game.pal] || !Array.isArray(S.game.moves))) S.game = null;
  const rec = (k) => (S.stats[k] = isObj(S.stats[k]) ? S.stats[k] : { w: 0, d: 0, l: 0 });

  // ---------------- the bots' worker (or the page itself if workers can't run) ----------------
  let worker = null, reqSeq = 0;
  const pending = new Map();
  try {
    worker = new Worker('js/worker.js?v=' + VER);
    worker.onmessage = (e) => { const cb = pending.get(e.data.id); pending.delete(e.data.id); if (cb) cb(e.data); };
    worker.onerror = () => { worker = null; };
  } catch (e) { worker = null; }
  // style: the pal's key, so it plays its own way (none for hints)
  function think(moves, strengthElo, cb, style = null) {
    const id = ++reqSeq;
    if (worker) { pending.set(id, cb); worker.postMessage({ id, fen: C.START, moves, elo: strengthElo, style }); return id; }
    setTimeout(() => {
      const pos = new C.Position(C.START);
      for (const [f, t, pr] of moves) pos.make(pos.find(f, t, pr || C.QUEEN));
      const r = Bot.choose(pos, strengthElo, Math.random, style);
      cb({ id, move: r ? [r.m.from, r.m.to, r.m.promo] : null });
    }, 30);
    return id;
  }

  // ---------------- the game state ----------------
  let G = null;   // { pal, you (0 white, 1 black), pos, hist: [move], sans: [string], over, req, hint }
  let sel = -1, targets = [], anim = null, promoWait = null, drag = null;
  const yourTurn = () => G && !G.over && G.pos.turn === G.you && !G.req;
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wonBy = (st) => (st.result === '1-0' && G.you === 0) || (st.result === '0-1' && G.you === 1);
  // when you checkmate a pal, their king lies tipped over on its square
  const toppled = () => (G && G.over && G.over.reason === 'checkmate' && wonBy(G.over) ? G.pos.kings[G.pos.turn] : -1);

  /* Tips: first 3 games only (house rule, handbook style-guide.md "Tips: first 3 games only").
     Copied, not shared. KEY must start with one of this game's saves: prefixes in arcade/js/games.js so
     Move my progress carries it. SEL picks the static tip element(s). Call firstTips.done(id) once per game
     that ends: won, or left unfinished for a new one (the id stops one game counting twice).
     After the 3rd, the tip fades out once; on later loads it's hidden from the start. visibility, not
     display, so nothing around it moves. */
  const firstTips = (function (KEY, SEL) {
    const LIMIT = 3;
    let last = null;
    const count = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
    function hide(fade) {
      if (!SEL) return;   // no element to hide: callers gate the text with firstTips.on
      document.querySelectorAll(SEL).forEach((el) => {
        if (!fade) { el.style.visibility = "hidden"; return; }
        el.style.transition = "opacity .9s ease";
        el.style.opacity = "0";
        setTimeout(() => { if (el.matches(SEL)) el.style.visibility = "hidden"; else el.style.opacity = ""; }, 950);   // a feedback line came in meanwhile: keep it
      });
    }
    if (count() >= LIMIT) hide(false);
    return {
      get on() { return count() < LIMIT; },
      done(id) {
        if (id !== undefined && id === last) return;
        last = id;
        const n = count();
        if (n >= LIMIT) return;
        try { localStorage.setItem(KEY, String(n + 1)); } catch (e) {}
        if (n + 1 >= LIMIT) hide(true);
      },
    };
  })("chesspals.tips", null);
  let tipGame = 0;   // a number per game, for firstTips.done

  function startGame(pal, side, moves = []) {
    // a fresh game while one is still going (on the board, or saved from last time) leaves it unfinished
    if (!moves.length && ((G && !G.over && G.hist.length) || (S.game && S.game.moves && S.game.moves.length))) firstTips.done('left' + tipGame);
    tipGame++;
    const you = side === 'r' ? (Math.random() < 0.5 ? 0 : 1) : side === 'b' ? 1 : 0;
    disarm(); SND.hush();
    G = { pal, you, pos: new C.Position(C.START), hist: [], sans: [], over: null, req: 0, hint: null, recorded: false };
    for (const [f, t, pr] of moves) {
      const m = G.pos.find(f, t, pr || C.QUEEN); if (!m) break;
      G.sans.push(G.pos.san(m)); G.pos.make(m); G.hist.push(m);
    }
    sel = -1; targets = []; anim = null;
    show('game');
    $('board').classList.remove('flip-in'); void $('board').offsetWidth; $('board').classList.add('flip-in');
    drawPal(); say(pick(PALS[pal].hello)); render();
    persist();
    if (!moves.length) SND.start();
    const st = G.pos.status();
    if (st.over) return finish(st);
    tipNow();
    if (G.pos.turn !== G.you) botMove();
  }
  function persist() {
    S.game = G && !G.over ? { pal: G.pal, you: G.you, moves: G.hist.map((m) => [m.from, m.to, m.promo || 0]) } : null;
    save();
  }

  // ---------------- drawing the board ----------------
  const look = () => ({});   // one piece set now (Classic); kept so the call sites stay simple
  const pieceSvg = (p) => Art.piece(TYPE[C.typeOf(p)], C.colourOf(p) ? 'b' : 'w', look());
  const sqAt = (r, f) => (G.you ? ((r) << 4) | (7 - f) : ((7 - r) << 4) | f);   // screen row/col -> square
  function render() {
    const B = $('board'), pos = G.pos, last = G.hist[G.hist.length - 1];
    const chk = pos.inCheck() ? pos.kings[pos.turn] : -1, down = toppled();
    let h = '';
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
      const s = sqAt(r, f), p = pos.board[s], dark = ((s >> 4) + (s & 7)) % 2 === 0;
      const cls = ['sq', dark ? 'd' : ''];
      if (last && (s === last.from || s === last.to)) cls.push('last');
      if (s === sel) cls.push('sel');
      if (G.hint && (s === G.hint[0] || s === G.hint[1])) cls.push('hint');
      if (s === chk) cls.push('chk');
      let inner = p ? (s === down ? `<div class="pc toppled${f === 7 ? ' left' : ''}" data-s="${s}">` : `<div class="pc" data-s="${s}">`) + `${pieceSvg(p)}</div>` : '';
      if (S.settings.hints && targets.includes(s)) inner += p || (G.pos.ep === s && C.typeOf(pos.board[sel]) === C.PAWN) ? '<span class="ring"></span>' : '<span class="dot"></span>';
      if (S.settings.coords) {
        if (r === 7) inner += `<span class="co f">${C.FILES[s & 7]}</span>`;
        if (f === 0) inner += `<span class="co r">${(s >> 4) + 1}</span>`;
      }
      const name = C.sqName(s) + (p ? ' ' + (C.colourOf(p) ? 'black ' : 'white ') + ({ p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' })[TYPE[C.typeOf(p)]] : '');
      h += `<div class="${cls.join(' ')}" data-s="${s}" role="gridcell" aria-label="${name}"></div>`.replace('></div>', `>${inner}</div>`);
    }
    B.innerHTML = h;
    // slide the piece that just moved from where it was
    if (anim) {
      const el = B.querySelector(`.pc[data-s="${anim.to}"]`), a = B.querySelector(`.sq[data-s="${anim.from}"]`), b = B.querySelector(`.sq[data-s="${anim.to}"]`);
      if (el && a && b) {
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        el.classList.add('moving');
        el.animate([{ transform: `translate(${ra.left - rb.left}px, ${ra.top - rb.top}px)` }, { transform: 'none' }], { duration: anim.ms || 180, easing: 'cubic-bezier(.3,.7,.4,1)' });
      }
      anim = null;
    }
    drawBars();
  }
  function drawBars() {
    const pos = G.pos, have = { 0: {}, 1: {} };
    for (let s = 0; s < 128; s++) { if (s & 0x88) { s += 7; continue; } const p = pos.board[s]; if (p) { const c = C.colourOf(p) ? 1 : 0, t = TYPE[C.typeOf(p)]; have[c][t] = (have[c][t] || 0) + 1; } }
    const START = { p: 8, n: 2, b: 2, r: 2, q: 1 };
    // what each side has taken (counted from the other side's missing pieces; promotions can push a count below zero)
    const taken = (c) => { const o = c ^ 1; let list = [], v = 0; for (const t of ['q', 'r', 'b', 'n', 'p']) { const n = Math.max(0, START[t] - (have[o][t] || 0)); for (let i = 0; i < n; i++) list.push(t); } for (const t in have[o]) v -= VALUE[t] * have[o][t]; for (const t in have[c]) v += VALUE[t] * have[c][t]; return { list, v }; };
    const cap = (c) => { const { list, v } = taken(c); return list.map((t) => '<i>' + Art.piece(t, c ? 'w' : 'b', look()) + '</i>').join('') + (v > 0 ? `<span class="plus">+${v}</span>` : ''); };
    $('youCaps').innerHTML = cap(G.you);
    $('themCaps').innerHTML = cap(G.you ^ 1);
    $('turnDot').textContent = G.over ? '' : yourTurn() ? 'Your move' : '';
    // the move list
    let m = '';
    G.sans.forEach((s, i) => { if (i % 2 === 0) m += `<span class="mn">${i / 2 + 1}.</span>`; m += `<span class="mv${i === G.sans.length - 1 ? ' now' : ''}">${s}</span>`; });
    const box = $('moves'); box.innerHTML = m; box.scrollLeft = box.scrollWidth; box.scrollTop = box.scrollHeight;
    $('undoBtn').disabled = !G.hist.length || !!(G.over && G.over.reason === 'resign');
    $('hintBtn').disabled = !yourTurn();
    $('resignBtn').disabled = !!G.over;
    $('resultBtn').hidden = !G.over || !$('endCard').hidden;
  }
  function drawPal(pose = 'idle') {
    $('themFace').innerHTML = Art.palHead(G.pal, pose);
    $('themName').textContent = PALS[G.pal].name;
    $('sidePal').innerHTML = Art.pal(G.pal, pose);
    $('sideName').innerHTML = `${PALS[G.pal].full} <span>${PALS[G.pal].level} · ${elo(G.pal)}</span>`;
  }
  let sayT = 0;
  function say(text) { $('say').textContent = text || ''; $('say2').textContent = text || ''; clearTimeout(sayT); }

  // ---------------- the hint line under the board ----------------
  function tip(html) { $('tip').innerHTML = html; }
  function tipNow() {
    if (!G) return;
    const P = PALS[G.pal];
    if (G.over) return;
    if (G.req) return tip(`<b>${P.name}</b> is thinking…`);
    if (G.pos.inCheck()) return tip('<b>Check!</b> Your king is under attack. Move it, block, or take the attacker.');
    // the how-to lines show for your first 3 games only (firstTips); after that just who you are / Your move
    const how = firstTips.on;
    if (sel >= 0 && (how || !targets.length)) return tip(targets.length ? 'Tap a dot to move there, or tap another piece.' : "That piece can't move right now. Try another one.");
    if (!G.hist.length || (G.hist.length === 1 && G.you === 1)) return tip(G.you ? `You're <b>black</b>.${how ? ' Tap a piece to see where it can go.' : ''}` : `You're <b>white</b>, so you go first.${how ? ' Tap a piece to see where it can go.' : ''}`);
    tip('Your move.');
  }

  // ---------------- your moves: tap, tap (or drag) ----------------
  function select(s) {
    sel = s; targets = s >= 0 ? G.pos.legal().filter((m) => m.from === s).map((m) => m.to) : [];
    G.hint = null; render(); tipNow();
  }
  function tryMove(from, to, viaDrag) {
    const opts = G.pos.legal().filter((m) => m.from === from && m.to === to);
    if (!opts.length) return false;
    if (opts.length > 1) return askPromo(from, to);
    play(opts[0], false, viaDrag);
    return true;
  }
  function askPromo(from, to) {
    const box = $('promo'), side = G.you ? 'b' : 'w';
    box.innerHTML = ['q', 'r', 'b', 'n'].map((t) => `<button data-t="${t}" aria-label="${({ q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight' })[t]}">${Art.piece(t, side, look())}</button>`).join('');
    box.hidden = false; promoWait = { from, to };
    tip('Your pawn made it! Pick what it becomes.');
    box.querySelector('button').focus();
    return true;
  }
  $('promo').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || !promoWait) return;
    const typ = { q: C.QUEEN, r: C.ROOK, b: C.BISHOP, n: C.KNIGHT }[b.dataset.t];
    const m = G.pos.find(promoWait.from, promoWait.to, typ);
    $('promo').hidden = true; promoWait = null;
    if (m) play(m, false, true);
  });

  const sqFromPoint = (x, y) => { const el = document.elementFromPoint(x, y); const sq = el && el.closest && el.closest('.sq'); return sq ? +sq.dataset.s : -1; };
  const mine = (s) => { const p = G.pos.board[s]; return p && (C.colourOf(p) ? 1 : 0) === G.you; };
  $('board').addEventListener('pointerdown', (e) => {
    // something we think is still held, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never told us the last finger lifted, so let it go first
    if (drag && (e.pointerId === drag.id || (e.pointerType !== 'mouse' && e.isPrimary))) dropStale();
    if (!G || promoWait) return;
    const sq = e.target.closest('.sq'); if (!sq) return;
    const s = +sq.dataset.s;
    if (!yourTurn()) { if (!G.over && mine(s)) { SND.nope(); tip(`Wait for <b>${PALS[G.pal].name}</b> to move first.`); } return; }
    if (sel >= 0 && targets.includes(s)) { tryMove(sel, s, false); return; }
    if (mine(s)) {
      if (s !== sel) { SND.pick(); SND.buzz('select'); select(s); }
      drag = { s, x: e.clientX, y: e.clientY, on: false, id: e.pointerId };
      $('board').setPointerCapture(e.pointerId);
      return;
    }
    if (sel >= 0) { if (G.pos.board[s] || S.settings.hints) SND.nope(); select(-1); }
  });
  $('board').addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (!drag.on) {
      drag.on = true;
      const g = document.createElement('div'); g.className = 'drag'; g.innerHTML = pieceSvg(G.pos.board[drag.s]); document.body.appendChild(g); drag.ghost = g;
      const pc = $('board').querySelector(`.pc[data-s="${drag.s}"]`); if (pc) pc.style.opacity = '0.25';
    }
    drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
  });
  const endDrag = (e) => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const d = drag; drag = null;
    if (!d.on) return;
    d.ghost.remove();
    const to = e ? sqFromPoint(e.clientX, e.clientY) : -1;
    if (to >= 0 && to !== d.s && targets.includes(to)) { tryMove(d.s, to, true); return; }
    if (to >= 0 && to !== d.s) SND.nope();
    render();
  };
  $('board').addEventListener('pointerup', endDrag);
  $('board').addEventListener('pointercancel', () => { if (drag && drag.ghost) drag.ghost.remove(); drag = null; render(); });
  function dropStale() { if (!drag) return; if (drag.ghost) drag.ghost.remove(); drag = null; render(); }   // the piece goes back to its square
  // safety net: some phones (in the app) now and then never say the finger lifted, and the piece stayed floating in the air.
  // With no finger on the glass nothing is held, and nothing stays held in the background.
  window.addEventListener('touchend', (e) => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener('touchcancel', (e) => { if (e.touches.length === 0) dropStale(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) dropStale(); });
  window.addEventListener('pagehide', () => dropStale());
  window.addEventListener('blur', () => dropStale());

  // ---------------- making a move (yours or the bot's) ----------------
  let hintedSound = false;
  function play(m, byBot, viaDrag) {
    const pos = G.pos, san = pos.san(m);
    pos.make(m); G.hist.push(m); G.sans.push(san);
    sel = -1; targets = []; G.hint = null;
    anim = viaDrag ? null : { from: m.from, to: m.to, ms: byBot ? 260 : 170 };
    const check = pos.inCheck();
    if (m.flag === 'k' || m.flag === 'q') SND.castle(); else if (m.cap) SND.capture(byBot); else SND.move(byBot);
    if (!byBot) SND.buzz(m.cap || check ? 'medium' : 'light');   // your moves only: the pal's moves stay still
    if (m.promo) setTimeout(() => SND.promote(), 120);
    if (check) setTimeout(() => SND.check(), 150);
    const P = PALS[G.pal];
    if (check) say(pick(byBot ? P.check : P.checked));
    else if (m.cap && Math.random() < 0.7) say(pick(byBot ? P.takes : P.lost));
    else if (byBot && P.think.includes($('say').textContent)) say('');   // the "thinking" line is done
    render(); persist();
    if (!byBot && !hintedSound && SND.asleep()) { hintedSound = true; toast('<svg class="ic-toast" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9.4 H7.6 L12.4 5.4 V18.6 L7.6 14.6 H4 Z" fill="#fffaf3" stroke="#7a4e32" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/><path d="M15.4 9 C16.6 10.4 16.6 13.6 15.4 15 M17.8 6.8 C20.4 9.6 20.4 14.4 17.8 17.2" fill="none" stroke="#7a4e32" stroke-width="1.9" stroke-linecap="round"/></svg>Tap anywhere for sound', true); }
    const st = pos.status();
    if (st.over) return finish(st);
    if (pos.turn !== G.you) botMove(); else tipNow();
  }

  function botMove() {
    const P = PALS[G.pal], t0 = performance.now(), moves = G.hist.map((m) => [m.from, m.to, m.promo || 0]);
    const myGame = G;
    $('themBar').classList.add('thinking');
    if (Math.random() < 0.35 && !G.pos.inCheck()) say(pick(P.think));
    G.req = think(moves, elo(G.pal), (r) => {
      if (G !== myGame || r.id !== G.req) return;   // undone or left meanwhile
      // a short pause, so every pal looks like it's thinking (the bunny never "snaps" back instantly)
      const wait = Math.max(0, 550 + Math.random() * 500 - (performance.now() - t0));
      setTimeout(() => {
        if (G !== myGame || r.id !== G.req) return;
        G.req = 0; $('themBar').classList.remove('thinking');
        const m = r.move && G.pos.find(r.move[0], r.move[1], r.move[2] || C.QUEEN);
        if (!m) { const st = G.pos.status(); if (st.over) finish(st); return; }
        play(m, true);
      }, wait);
    }, G.pal);
    render(); tipNow();
  }

  // ---------------- undo, hint, resign ----------------
  $('undoBtn').addEventListener('click', () => {
    if (!G || !G.hist.length) return;
    $('promo').hidden = true; promoWait = null;
    if (G.req) { G.req = 0; $('themBar').classList.remove('thinking'); }
    const wasOver = G.over;
    // take back to your last turn: one ply if it's the bot's move now, otherwise two
    let n = G.pos.turn === G.you ? 2 : 1;
    if (wasOver && wasOver.reason === 'resign') return;
    if (wasOver) { G.over = null; closeEnd(); drawPal(); n = G.pos.turn === G.you ? 2 : 1; }
    n = Math.min(n, G.hist.length);
    for (let i = 0; i < n; i++) { G.pos.unmake(); G.hist.pop(); G.sans.pop(); }
    // if you're black and everything was undone, the bot plays its first move again
    sel = -1; targets = []; G.hint = null;
    SND.undo(); SND.buzz('light'); say(pick(PALS[G.pal].undo));
    render(); persist();
    if (G.pos.turn !== G.you) botMove(); else tipNow();
  });
  $('hintBtn').addEventListener('click', () => {
    const bulb = document.querySelector('#hintBtn .ic-hint'); bulb.classList.remove('lit'); void bulb.getBoundingClientRect(); bulb.classList.add('lit');
    if (!yourTurn()) return;
    const myGame = G, moves = G.hist.map((m) => [m.from, m.to, m.promo || 0]);
    tip('Looking for a good move…'); $('hintBtn').disabled = true;
    const id = think(moves, 2000, (r) => {
      if (G !== myGame || !r.move || G.pos.turn !== G.you || G.hintReq !== id) return;
      G.hintReq = 0; G.hint = [r.move[0], r.move[1]];
      sel = -1; targets = [];
      SND.hint(); render();
      const p = G.pos.board[r.move[0]];
      const nm = ({ p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' })[TYPE[C.typeOf(p)]];
      tip(`Hint: try your <b>${nm}</b> from ${C.sqName(r.move[0])} to <b>${C.sqName(r.move[1])}</b>.`);
    });
    G.hintReq = id;
  });
  $('resignBtn').addEventListener('click', () => { if (G && !G.over) $('resignAsk').hidden = false; });
  $('resignNo').addEventListener('click', () => { $('resignAsk').hidden = true; });
  $('resignYes').addEventListener('click', () => {
    $('resignAsk').hidden = true;
    if (!G || G.over) return;
    if (G.req) { G.req = 0; $('themBar').classList.remove('thinking'); }
    finish({ over: true, result: G.you ? '1-0' : '0-1', reason: 'resign' });
  });

  // ---------------- the end of a game ----------------
  const WHY = {
    checkmate: (won) => won ? 'Checkmate! Their king had nowhere to go.' : 'Checkmate. Your king had nowhere to go.',
    resign: () => 'You resigned this one.',
    stalemate: () => "Stalemate: no legal moves, but the king isn't in check.",
    fifty: () => 'Fifty moves in a row with no capture or pawn move.',
    repetition: () => 'The same position came up three times.',
    material: () => 'Neither side has enough pieces left to checkmate.',
  };
  // the win card sits over the board, kept on screen. On phones it sits half its own height lower (its top
  // edge at the board's middle), so the falling pieces have further to drop before they land on it.
  function cardOverBoard(card, board) {
    if (!card || !board) return;
    card.style.translate = "";
    if (!card.offsetWidth) return;
    const p = card.offsetParent, o = p ? p.getBoundingClientRect() : { left: 0, top: 0 };
    const b = board.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    if (!b.height || h > innerHeight - 16) return;
    const drop = innerWidth <= 600 ? h / 2 : 0;
    const x = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2));
    const y = Math.max(8, Math.min(innerHeight - h - 12, b.top + b.height / 2 - h / 2 + drop));
    card.style.translate = `${Math.round(x - o.left - card.offsetLeft)}px ${Math.round(y - o.top - card.offsetTop)}px`;
  }
  const winOverBoard = () => cardOverBoard($('endCard').querySelector('.card'), $('board'));
  addEventListener("resize", winOverBoard);

  // tap-to-skip while the mated king topples: the card at once, and the click after the tap is swallowed
  let cardT = 0, skipOn = null, skipChip = null;
  function disarm() {
    clearTimeout(cardT);
    if (skipChip) { skipChip.remove(); skipChip = null; }
    if (skipOn) { window.removeEventListener('pointerdown', skipOn, true); window.removeEventListener('keydown', skipOn, true); skipOn = null; }
  }
  function finish(st) {
    disarm();
    G.over = st; G.req = 0; sel = -1; targets = []; G.hint = null;
    $('themBar').classList.remove('thinking');
    const P = PALS[G.pal], youWon = wonBy(st), draw = st.result === '1/2-1/2';
    const r = rec(G.pal);
    if (!G.recorded) { G.recorded = true; if (draw) r.d++; else if (youWon) r.w++; else r.l++; firstTips.done('end' + tipGame); }
    persist();
    const pose = draw ? 'idle' : youWon ? 'sad' : 'tada';
    drawPal(pose); render();
    // on the card, a pal who lost still smiles (good sport); the little portrait by the board shows the pout
    $('endPal').innerHTML = Art.pal(G.pal, youWon ? 'idle' : pose);
    $('endTitle').textContent = draw ? "It's a draw!" : youWon ? 'You won!' : `${P.name} wins!`;
    $('endWhy').textContent = WHY[st.reason](youWon);
    $('endSay').textContent = pick(draw ? P.draw : youWon ? P.lose : P.win);
    say($('endSay').textContent);
    $('endRec').textContent = `You vs ${P.name}: ${r.w} won · ${r.d} drawn · ${r.l} lost`;
    tip(draw ? 'A draw. Undo to try that ending again, or start a new game.' : youWon ? `You beat <b>${P.name}</b>!` : 'Undo to take moves back and try a different idea.');
    const showCard = () => {
      disarm();
      if (G.over !== st) return;
      $('endCard').hidden = false; winOverBoard(); $('againBtn').focus(); drawBars();
      if (youWon) { SND.win(); party(); } else if (draw) SND.draw(); else SND.lose();
    };
    // checkmate topple: the mated king tips over on its square with a wooden thunk; the card waits to let you see it
    const king = $('board').querySelector('.pc.toppled');
    if (king && !reduced()) {
      const tip = king.classList.contains('left') ? -86 : 86, D = 760, DELAY = 220;
      const fall = king.animate([
        { transform: 'rotate(0deg)' },
        { transform: `rotate(${-tip * 0.07}deg)`, offset: 0.2, easing: 'cubic-bezier(.5,0,.9,.6)' },
        { transform: `rotate(${tip}deg)`, offset: 0.72, easing: 'ease-out' },
        { transform: `rotate(${tip * 0.9}deg)`, offset: 0.84, easing: 'ease-in' },
        { transform: `rotate(${tip}deg)` },
      ], { duration: D, delay: DELAY, fill: 'backwards' });
      const thunk = setTimeout(() => { SND.thunk(); SND.buzz('heavy'); }, DELAY + D * 0.72);   // the mated king hits the board
      cardT = setTimeout(showCard, 1500);
      // taps and keys wait out a 1.2 s grace (the tap that played the mate mustn't skip it); then a "Tap to skip" chip
      const GRACE = 1200, t0 = performance.now();
      const chip = document.createElement('div'); chip.className = 'skip-chip'; chip.textContent = 'Tap to skip'; chip.hidden = true; document.body.appendChild(chip);
      skipChip = chip; const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
      setTimeout(() => {
        if (G.over !== st || $('endCard').hidden === false) { clearTimeout(chipT); chip.remove(); return; }
        skipOn = (e) => {
          if (e.type === 'keydown' && !['Enter', ' ', 'Escape'].includes(e.key)) return;
          if (performance.now() - t0 < GRACE) return;
          if (e.type === 'keydown') e.preventDefault();
          try { fall.finish(); } catch (err) { /* already done */ }
          clearTimeout(thunk);
          if (e.type === 'pointerdown') {
            const eat = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
            window.addEventListener('click', eat, { capture: true, once: true });
            setTimeout(() => window.removeEventListener('click', eat, true), 600);
          }
          showCard();
        };
        window.addEventListener('pointerdown', skipOn, true);
        window.addEventListener('keydown', skipOn, true);
      }, 0);
      return;
    }
    cardT = setTimeout(showCard, st.reason === 'resign' || reduced() ? 100 : 700);
  }
  function closeEnd() { disarm(); $('endCard').hidden = true; stopRain(); if (G) drawBars(); }
  // the themed win: chess pieces from the game's own set rain from the top. One that lands on the card bounces
  // off its top edge with a little squash, tumbles off the nearer side and falls on down the screen; one that misses the card
  // just falls past. They are drawn behind the card, so its words and buttons stay clear. The beaten side's
  // pieces spin as they fall.
  let rain = [], rainT = [], rainRaf = 0, rainLast = 0, rainT0 = 0, tapLast = 0, tokLast = 0, toks = 0;
  // a piece lands on the card: a light tap, on the frame it bounces. Not every piece: at most one tap every
  // 350 ms, and none right on one of the fanfare's own beats (two buzzes inside 40 ms and the second is lost)
  function landTap() {
    const now = performance.now(), t = (now - rainT0) / 1000 - 0.005;   // the beats fire 5 ms after their "at"
    if (now - tokLast >= 70) { tokLast = now; SND.land(toks++); }   // and a soft wooden tok for every landing (never two within 70 ms)
    if (now - tapLast < 350 || SND.WIN_BEATS.some(([, at]) => Math.abs(t - at) < 0.07)) return;
    tapLast = now; window.cozyHaptic && window.cozyHaptic('light');
  }
  function stopRain() {
    rainT.forEach(clearTimeout); rainT = []; rain = [];
    cancelAnimationFrame(rainRaf); rainRaf = 0; $('party').innerHTML = '';
  }
  function rainTick(now) {
    rainRaf = 0;
    const f = Math.max(0, Math.min(3, (now - rainLast) / (1000 / 60))); rainLast = now;
    const cardEl = $('endCard').hidden ? null : $('endCard').querySelector('.card'), c = cardEl ? cardEl.getBoundingClientRect() : null;
    rain = rain.filter((b) => {
      const was = b.y;
      b.vy = Math.min(13, b.vy + 0.4 * f); b.x += b.vx * f; b.y += b.vy * f; b.a += b.va * f;
      b.sq = Math.max(0, b.sq - 0.085 * f);
      const R = b.sz * 0.44;
      // the card's top edge is a shelf: land, squash, hop towards the nearer side
      if (c && !b.off && b.vy > 0 && b.x > c.left + R * 0.2 && b.x < c.right - R * 0.2 && b.y + R >= c.top && was + R <= c.top + 3) {
        const mid = (c.left + c.right) / 2, out = b.x === mid ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(b.x - mid);
        b.y = c.top - R;
        b.vy = -(b.vy * 0.42 + 2.4);
        b.vx = out * Math.min(4.4, Math.abs(b.vx) * 0.5 + 1.7 + Math.random() * 1.2);
        b.va = b.vx * 0.045 * (b.spinny ? 1.8 : 1);
        b.sq = 1; b.hit = true; landTap();
      }
      // the screen's sides hold a piece in, so one that tumbled off the card drops down beside it; once it is
      // past the top edge it drifts back in a little, and comes out from behind the card lower down the screen
      if (b.x < R * 0.5 && b.vx < 0) { b.x = R * 0.5; b.vx = 0; }
      if (b.x > innerWidth - R * 0.5 && b.vx > 0) { b.x = innerWidth - R * 0.5; b.vx = 0; }
      if (c && b.hit && !b.off && b.y - R > c.top) { b.off = true; b.vx = (b.x < (c.left + c.right) / 2 ? 1 : -1) * (0.5 + Math.random() * 1.3); }
      const sx = 1 + 0.26 * b.sq, sy = 1 - 0.3 * b.sq;
      b.el.style.transform = `translate(${(b.x - b.sz / 2).toFixed(1)}px, ${(b.y - b.sz * 0.55 + b.sz * 0.16 * b.sq).toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) rotate(${(b.a * 57.3).toFixed(1)}deg)`;
      if (b.y - b.sz > innerHeight + 10) { b.el.remove(); return false; }
      return true;
    });
    if (rain.length) rainRaf = requestAnimationFrame(rainTick);
  }
  function party() {
    stopRain();
    if (reduced()) return;
    rainT0 = performance.now(); tapLast = 0; tokLast = 0; toks = 0;
    const box = $('party'), s = $('board').getBoundingClientRect().width / 8, rnd = (a, b) => a + Math.random() * (b - a);
    const TYPES = ['p', 'p', 'p', 'n', 'b', 'r', 'q', 'k'], lost = G.you === 0 ? 'b' : 'w', kit = look();
    for (let i = 0; i < 30; i++) rainT.push(setTimeout(() => {
      const side = i % 2 ? 'b' : 'w', spinny = side === lost, sz = s * rnd(0.8, 1.05);
      const el = document.createElement('i');
      el.style.width = sz + 'px'; el.style.height = sz * 1.1 + 'px';
      el.innerHTML = Art.piece(TYPES[i % TYPES.length], side, kit);
      box.appendChild(el);
      rain.push({ el, sz, spinny, x: rnd(18, innerWidth - 18), y: -s - rnd(0, 40), vx: rnd(-0.6, 0.6), vy: rnd(1, 3), a: rnd(-0.4, 0.4),
        va: spinny ? rnd(0.1, 0.19) * (Math.random() < 0.5 ? -1 : 1) : rnd(-0.03, 0.03), sq: 0 });
      if (!rainRaf) { rainLast = performance.now(); rainRaf = requestAnimationFrame(rainTick); }
    }, rnd(0, 2200)));
  }
  $('againBtn').addEventListener('click', () => { closeEnd(); startGame(ORDER.includes(G.pal) ? G.pal : S.pal, S.side); });
  $('admireBtn').addEventListener('click', () => { closeEnd(); tip('Admiring the board. <b>Show the result</b> brings the card back.'); });
  $('resultBtn').addEventListener('click', () => { $('endCard').hidden = false; winOverBoard(); drawBars(); });
  $('pickBtn').addEventListener('click', () => { closeEnd(); toMenu(); });
  $('menuBtn').addEventListener('click', () => toMenu());

  // ---------------- the menu: pick a pal (house picker pattern) ----------------
  function show(id) { $('menu').hidden = id !== 'menu'; $('game').hidden = id !== 'game'; window.scrollTo(0, 0); }
  function toMenu() {
    if (G && G.req) { G.req = 0; }
    show('menu'); drawMenu();
  }
  function drawMenu() {
    $('pals').innerHTML = ORDER.map((k) => {
      const P = PALS[k], r = rec(k);
      return `<button class="pal-card" role="radio" aria-label="${P.full}, ${P.level}" aria-checked="${S.pal === k}" data-k="${k}">
        <span class="head">${Art.palHead(k)}</span><span class="body">${Art.pal(k)}</span><span class="nm">${P.name}</span>
        <span class="lv"><b>${P.level}</b> · ${elo(k)}</span><span class="rec">${r.w + r.d + r.l ? `${r.w} won · ${r.d ? `${r.d} drawn · ` : ''}${r.l} lost` : 'new pal'}</span></button>`;
    }).join('');
    document.querySelectorAll('#sides button').forEach((b) => b.setAttribute('aria-checked', b.dataset.side === S.side));
    const P = PALS[S.pal], r = rec(S.pal);
    $('panelHead').textContent = `${P.full} · ${P.level}`;
    $('panelPal').innerHTML = Art.pal(S.pal, 'idle');
    $('panelSay').textContent = pick(P.hello);
    $('panelStyle').textContent = P.style;
    const games = r.w + r.d + r.l;
    $('panelStats').textContent = games ? `Your record: ${r.w} won · ${r.d} drawn · ${r.l} lost` : `Rating about ${elo(S.pal)}. You haven't played ${P.name} yet.`;
    const g = S.game;
    $('contBtn').hidden = !(g && g.moves && g.moves.length);
    if (g) $('contBtn').textContent = `Carry on your game vs ${PALS[g.pal].name}`;
    if (window.Room) Room.fit();   // the games room under the panel (phones) takes the height that's left
  }
  $('pals').addEventListener('click', (e) => {
    const b = e.target.closest('.pal-card'); if (!b) return;
    S.pal = b.dataset.k; save(); SND.pick(); drawMenu();
    $('pals').querySelector(`[data-k="${S.pal}"]`).focus();
  });
  $('pals').addEventListener('keydown', (e) => {
    const i = ORDER.indexOf(S.pal), d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return; e.preventDefault();
    S.pal = ORDER[(i + d + ORDER.length) % ORDER.length]; save(); drawMenu(); $('pals').querySelector(`[data-k="${S.pal}"]`).focus();
  });
  $('sides').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.side = b.dataset.side; save(); SND.pick(); drawMenu(); });
  $('playBtn').addEventListener('click', () => startGame(S.pal, S.side));
  $('contBtn').addEventListener('click', () => { const g = S.game; if (g) startGame(g.pal, g.you ? 'b' : 'w', g.moves); });

  // ---------------- how to play, settings ----------------
  $('helpBtn').addEventListener('click', () => { $('how').hidden = false; $('how').scrollTop = 0; $('howOk').focus(); });
  $('howOk').addEventListener('click', () => { $('how').hidden = true; S.seenHow = true; save(); });
  $('howPal').innerHTML = Art.palHead('bunny');
  $('howPiece').innerHTML = Art.piece('n', 'w', look());
  $('howKing').innerHTML = Art.piece('k', 'w', look());
  $('setBtn').addEventListener('click', () => { drawSettings(); $('settings').hidden = false; $('setOk').focus(); });
  $('setOk').addEventListener('click', () => { $('settings').hidden = true; });
  document.querySelectorAll('.overlay').forEach((o) => o.addEventListener('click', (e) => {
    if (e.target !== o && o.id !== 'how') return;   // How to play closes on a tap anywhere, on the card too (house rule)
    if (o.id === 'endCard') return;   // the result card only closes with its buttons
    o.hidden = true; if (o.id === 'how') { S.seenHow = true; save(); }
  }));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    for (const id of ['settings', 'how', 'resignAsk']) if (!$(id).hidden) { $(id).hidden = true; return; }
    if (!$('promo').hidden) { $('promo').hidden = true; promoWait = null; if (G) { render(); tipNow(); } return; }
    if (G && sel >= 0) select(-1);
  });
  function bindSwitch(id, key, after) {
    $(id).addEventListener('change', () => { S.settings[key] = $(id).checked; save(); if (after) after(); if (G && !$('game').hidden) render(); });
  }
  bindSwitch('optSound', 'sound', () => SND.set(S.settings.sound));
  bindSwitch('optHints', 'hints'); bindSwitch('optCoords', 'coords');
  function applyBoard() { const b = BOARDS[S.settings.board] || BOARDS.wood, R = document.documentElement.style; R.setProperty('--light', b.light); R.setProperty('--dark', b.dark); R.setProperty('--last', b.last); }
  function drawSettings() {
    $('optSound').checked = S.settings.sound; $('optHints').checked = S.settings.hints; $('optCoords').checked = S.settings.coords;
    $('optBoard').innerHTML = Object.entries(BOARDS).map(([k, b]) => `<button role="radio" aria-checked="${S.settings.board === k}" data-k="${k}"><span class="mini"><i style="background:${b.light}"></i><i style="background:${b.dark}"></i><i style="background:${b.dark}"></i><i style="background:${b.light}"></i></span>${b.label}</button>`).join('');
  }
  $('optBoard').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.settings.board = b.dataset.k; save(); applyBoard(); drawSettings(); });

  // ---------------- toasts, sizing, start ----------------
  let toastT = 0;
  function toast(text, html) { const t = $('toast'); if (html) t.innerHTML = text; else t.textContent = text; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2600); }
  function fit() {
    // the board as big as fits: the screen width on phones, the height on wide screens
    const w = window.innerWidth, h = window.innerHeight;
    let side;
    const tablet = w >= 700 && h >= 700;   // iPad: the board grows to fill the screen
    if (w >= 860 && w > h) {   // on its side: board beside the side panel
      // what sits above and below the board is measured, not guessed: the header (taller under a notch), the two name
      // bars and the room kept clear of the home bar. A fixed 210 let the "You" bar slide off the bottom of a tablet.
      const probe = document.createElement('div');
      probe.style.cssText = 'position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;height:max(24px, calc(env(safe-area-inset-bottom) + 12px))';
      document.body.appendChild(probe);
      const foot = probe.offsetHeight || 24; probe.remove();
      const head = document.querySelector('.hf').offsetHeight || 96;
      side = Math.min(h - Math.max(210, head + foot + 106), w - 380, tablet ? 760 : 640);
    }
    else if (tablet) side = Math.min(w - 48, h - 500, 820);
    else side = Math.min(w - 28, h - 330, 520);
    side = Math.max(256, side);
    document.documentElement.style.setProperty('--sq', Math.floor(side / 8) + 'px');
  }
  window.addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);   // the header's height settles once its font is in
  fit(); applyBoard(); SND.set(S.settings.sound);
  $('orn').innerHTML = Art.ornament();
  // the tab icon: the little knight
  $('favicon').href = 'data:image/svg+xml,' + encodeURIComponent(Art.piece('n', 'w'));
  drawMenu();
  if (!S.seenHow) $('how').hidden = false;
  window.__cp = { get G() { return G; }, S, startGame, play, PALS,   // for testing
    // for the smoke robot: you play black against Daisy, two quick pawn moves from White, and your queen mates (the topple and the rain)
    demoWin() { const q = (a, b) => [C.sqOf(a), C.sqOf(b)]; startGame('bunny', 'b', [q('f2', 'f3'), q('e7', 'e5'), q('g2', 'g4')]); const m = G.pos.find(C.sqOf('d8'), C.sqOf('h4')); if (!m) return 0; play(m); return 1; } };
})();
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.pick());   // the soft tap on any button that made no sound of its own
