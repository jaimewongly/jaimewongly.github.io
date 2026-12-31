/* Spider Solitaire: the table, input, saving and the little moments. Rules live in engine.js, art in art.js. */
(() => {
  const $ = (id) => document.getElementById(id);
  const KEY = 'spider-solitaire.v1';
  const DIFF = { 1: ['Easy', '1 suit'], 2: ['Medium', '2 suits'], 4: ['Hard', '4 suits'] };
  const DAILY_SUITS = 2;
  const RANK = Art.RANKS;
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- saved data ----------
     settings: mode ('classic' | 'daily'), suits (1 | 2 | 4), deck, back, four, timer, sound, seenHow
     games: 'classic-<suits>' or 'daily-<date>' -> { g, ms }    the game in progress (Continue)
     stats: '<suits>' or 'daily' -> { played, won, best, fastest }
     dailyDone: date -> { score, ms }     wins: total (read by the Arcade) */
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.settings = Object.assign({ mode: 'classic', suits: 1, deck: 'buddies', back: 'coralStar', four: false, timer: true, sound: true, seenHow: false }, S.settings);
  for (const k of ['games', 'stats', 'dailyDone']) if (!S[k] || typeof S[k] !== 'object') S[k] = {};
  S.wins = S.wins || 0;
  if (!Art.DECKS[S.settings.deck]) S.settings.deck = 'buddies';
  // Suit Buddies became the default deck (Jaime, 2026-12-20): anyone still on the old default moves over once
  if (!S.settings.buddies) { if (S.settings.deck === 'meadow') S.settings.deck = 'buddies'; S.settings.buddies = 1; }
  if (!Art.BACKS.includes(S.settings.back)) S.settings.back = 'petalGarland';
  // pastel felt became the house colours (Jaime, 2026-12-20): the lavender web back becomes the mint gingham once,
  // unless someone had already picked another back
  if (!S.settings.felt) { if (S.settings.back === 'web') S.settings.back = 'gingham'; S.settings.felt = 1; }
  // Jaime picked the lattice back (2026-12-20): the daisy gingham default becomes the lattice once; any other pick stays
  if (!S.settings.lattice) { if (S.settings.back === 'gingham') S.settings.back = 'lattice'; S.settings.lattice = 1; }
  // then the Four petals Classic back (Jaime, 2026-12-20): the lattice default becomes it once; any other pick stays
  if (!S.settings.petal) { if (S.settings.back === 'lattice') S.settings.back = 'classicPetal'; S.settings.petal = 1; }
  // Jaime's round 9 pick (2026-12-20): Garland is the new default; Four petals players move to it once
  if (!S.settings.garland) { if (S.settings.back === 'classicPetal') S.settings.back = 'petalGarland'; S.settings.garland = 1; }
  // art pass (2026-12-24): the Coral star back is the new default; Garland players move to it once, any other pick stays
  if (!S.settings.coral) { if (S.settings.back === 'petalGarland') S.settings.back = 'coralStar'; S.settings.coral = 1; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } };
  SND.set(S.settings.sound);

  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dayNum = (ds) => { const [y, m, d] = ds.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const isDaily = () => S.settings.mode === 'daily';
  const suits = () => (isDaily() ? DAILY_SUITS : S.settings.suits);
  const statKey = () => (isDaily() ? 'daily' : String(S.settings.suits));
  const stat = (k = statKey()) => (S.stats[k] = S.stats[k] || { played: 0, won: 0, best: 0, fastest: 0 });

  // mock options from the address: ?home=stack  ?pal=lavender|cream|sky  ?court=mirror|big|buddy  ?back=...
  const Q = new URLSearchParams(location.search);
  const homeRow = Q.get('home') !== 'stack';   // the classic row of eight finished-run spots, bottom-left (Jaime, 2026-12-20)
  const pal = Q.get('pal') || 'felt';   // pastel felt is the default (Jaime, 2026-12-20); ?pal=lavender|cream|sky to compare
  if (pal && pal !== 'lavender') document.documentElement.classList.add('pal-' + pal);
  if (homeRow) { document.documentElement.classList.add('home-row'); $('mat').append($('donePile'), $('stock')); }
  // Lacey napping on her cushion under the deal
  $('scene').innerHTML = Art.tableScene();
  // drawn icons on the buttons (no emoji anywhere)
  document.querySelectorAll('[data-ic]').forEach((e) => { e.innerHTML = Art.icon(e.dataset.ic); });
  // the Hint bulb gives its little wiggle each time it's used

  /* ---------- the deck's pictures, made once and reused ---------- */
  let deck, faceCache = new Map(), backSvg = '';
  function setDeck() {
    deck = Object.assign(Art.withColours(Art.DECKS[S.settings.deck], S.settings.four), { back: S.settings.back, tune: Art.BUDDY_TUNES[Q.get('buddy')] || Art.DECKS[S.settings.deck].tune });   // ?buddy=n tries the other tunes
    if (Q.get('back')) deck.back = Q.get('back');
    if (Q.get('hats')) deck.hats = Q.get('hats');   // round 9 mock: ?hats=d|e|f
    if (Q.get('court')) { deck.courtStyle = Q.get('court'); if (Q.get('court') === 'mirror') deck.court = ['puppy', 'kitty', 'bear']; }
    faceCache = new Map(); backSvg = Art.back(deck);
  }
  const faceSvg = (c) => { const k = c.suit + c.rank; let s = faceCache.get(k); if (!s) { s = Art.card(c, deck); faceCache.set(k, s); } return s; };

  // A Daily finished after midnight used to be filed under the new day, marking that day's deal done
  // before it was played. If an earlier day's deal is won but has no result, today's result is really its.
  {
    const t = today(), mine = S.games['daily-' + t], wonG = (s) => { try { return !!(s && s.g && Spider.won(s.g)); } catch (e) { return false; } };
    if (S.dailyDone[t] && !wonG(mine)) {
      const d = Object.keys(S.games).filter((k) => k.startsWith('daily-') && k.slice(6) < t && !S.dailyDone[k.slice(6)] && wonG(S.games[k])).sort().pop();
      if (d) { S.dailyDone[d.slice(6)] = S.dailyDone[t]; delete S.dailyDone[t]; save(); }
    }
  }

  /* ---------- current game ---------- */
  let gkey, g, ms = 0, hist = [], locked = false;
  const clock = HOUSE_CLOCK.make({ el: $('clock'), onTick: (s) => { if (!locked) ms = s * 1000; } });
  const els = new Map(), cardOf = new Map(), where = new Map();
  const board = $('board');
  const slots = [];
  for (let c = 0; c < 10; c++) { const s = document.createElement('div'); s.className = 'slot'; board.appendChild(s); slots.push(s); }

  function start(opt = {}) {
    closeWin(true); SND.stopWin();
    gkey = isDaily() ? 'daily-' + today() : 'classic-' + S.settings.suits;
    let saved = S.games[gkey];
    if (opt.fresh || !saved || !saved.g || saved.g.suits !== suits()) {
      const seed = isDaily() ? dayNum(today()) * 7919 + 17 : (Math.random() * 2 ** 31) >>> 0;
      saved = S.games[gkey] = { g: Spider.deal(suits(), seed), ms: 0 };
    }
    g = saved.g; ms = saved.ms || 0; clock.reset(ms / 1000); hist = []; locked = Spider.won(g); hintK = 0; tipMsg = null;
    // fresh card elements for this game
    els.forEach((el) => el.remove()); els.clear(); cardOf.clear();
    const all = [...g.cols.flat(), ...g.stock];
    for (const c of all) addCard(c);
    // finished runs only exist as suits in g.done; their cards aren't on the table any more
    $('fx').innerHTML = '';
    layout(); render(false); renderPickers(); refresh(); save();
  }
  function addCard(c) {
    const el = document.createElement('div');
    el.className = 'card'; el.dataset.id = c.id; el._key = '';
    board.appendChild(el); els.set(c.id, el); cardOf.set(c.id, c);
  }
  function persist() { if (!g) return; S.games[gkey] = { g, ms: Math.round(ms) }; save(); }

  /* ---------- layout: card size from the table's width and height ---------- */
  let cw = 60, gap = 7, x0 = 0, top0 = 0, H = 400, side = false, sideStep = 0, pk = 0.7, tall = false;   // pk: a home spot's size, as a share of a card; tall: an upright iPad table (the columns fan deeper)
  function layout() {
    // the table's inside (clientWidth/Height leave out its border), where the cards are placed,
    // so the ten columns sit centred and the last one never runs under the right-hand frame
    const mat = $('mat'), m = { width: mat.clientWidth, height: mat.clientHeight };
    // a wide, short table (a phone held sideways) has width to spare and no height:
    // there the eight spots stand in a strip left of the columns and the stock right of them
    side = homeRow && m.width / m.height > 3;
    // (iPad sweep 2026-12-31) an upright iPad: the ten columns already use the whole width, so the cards fan deeper instead (phones untouched)
    tall = m.width >= 700 && m.height >= 700 && m.height > m.width * 0.9;
    document.documentElement.classList.toggle('home-side', side);
    // narrow screens (phones, Split View) spend less on gaps so the cards themselves get the room
    // (2026-12-20: slimmer gaps and edges on tablets too, so the cards get every pixel the ten columns allow)
    // (2026-12-25, Jaime: bigger cards) slimmer gaps everywhere, so the ten columns get every pixel the width allows
    const tight = m.width < 560, gr = 0.035;
    const pad = tight ? 5 : Math.max(6, Math.min(10, m.width * 0.007));
    const CAP = 128, W2 = m.width - 2 * pad, H2 = m.height - 2 * pad, cols = 10 + 9 * gr + 0.05;
    const clamp = (lo, hi, v) => Math.max(lo, Math.min(hi, v));
    if (side) {
      // the spots and the stock stand beside the columns: the height decides the cards, so the spots take what width is left
      const cH = Math.min(CAP, H2 / 3.4);
      pk = clamp(0.7, 0.85, (W2 / cH - cols - 0.8) / 3);
      cw = Math.min(W2 / (cols + 3 * pk + 0.8), cH);
    } else if (homeRow) {
      // the classic home row: the eight finished-run spots and the stock along the bottom, at full card size (Jaime, 2026-12-25)
      // unless the table is too short for that: then the spots give way first, down to the old 0.7, before the cards shrink
      const cW = Math.min(CAP, W2 / cols);
      pk = clamp(0.7, 1, (H2 / cW - 3.58) / 1.4);
      cw = Math.min(cW, H2 / (3.4 + pk * 1.4 + 0.18));
    } else cw = Math.min(CAP, W2 / cols, H2 / 3.4);
    cw = Math.max(24, Math.floor(cw));
    gap = Math.max(2, Math.floor(cw * gr));
    x0 = Math.round((m.width - (10 * cw + 9 * gap)) / 2); top0 = pad; H = m.height;
    document.documentElement.style.setProperty('--pw-js', pw() + 'px');
    if (side) {
      const p = pw(), ph = Math.round(p * 1.4), sg = Math.round(cw * 0.2), dp = $('donePile'), st = $('stock');
      // two columns of four spots; they overlap a little only if the table is very short
      sideStep = Math.min(ph + homeGap(), (m.height - 2 * pad - ph) / 3);
      dp.style.left = (x0 - sg - 2 * p - homeGap()) + 'px'; dp.style.top = top0 + 'px';
      st.style.left = (x0 + 10 * cw + 9 * gap + sg) + 'px'; st.style.right = 'auto';
      st.style.top = Math.round(m.height - pad - ph - 3) + 'px';
    } else if (homeRow) {
      const p = pw(), ph = Math.round(p * 1.4), y = Math.round(m.height - pad - ph - 3);
      H = y - Math.round(cw * 0.12);
      const dp = $('donePile'), st = $('stock');
      dp.style.left = x0 + 'px'; dp.style.top = y + 'px';
      st.style.left = 'auto'; st.style.right = (m.width - x0 - 10 * cw - 9 * gap) + 'px'; st.style.top = y + 'px';
    }
    // glow-up 1: on a wide table the free felt between the last spot and the stock holds Lacey's nook, out of the columns' reach
    const sc = $('scene').style, free = homeRow && !side ? (10 * cw + 9 * gap - pw() - 40) - (8 * pw() + 7 * homeGap()) : 0;
    $('scene').classList.toggle('nook-wide', free >= 230);
    if (free >= 230) {
      sc.setProperty('--nx', Math.round(x0 + 8 * pw() + 7 * homeGap() + free / 2) + 'px');
      sc.setProperty('--nw', Math.round(Math.min(free - 36, 420, (pw() * 1.4 + 8) / 0.42)) + 'px');   // no taller than the spots, so the columns never reach it
      sc.setProperty('--nb', (pad + 3) + 'px');
    } else ['--nx', '--nw', '--nb'].forEach((k) => sc.removeProperty(k));
    document.documentElement.style.setProperty('--cw', cw + 'px');
    slots.forEach((s, c) => { s.style.left = colX(c) + 'px'; s.style.top = top0 + 'px'; s.style.width = cw + 'px'; s.style.height = cw * 1.4 + 'px'; });
  }
  const colX = (c) => x0 + c * (cw + gap);
  // how far apart cards sit in a column: face-down close, face-up far enough to show the corner, squeezed to fit
  function steps(col) {
    const nd = col.filter((c) => !c.up).length, nu = col.length - nd;
    // a generous peek so the backs show and a deep fan so each face shows more; both squeeze to fit long columns
    let d = cw * (tall ? 0.3 : 0.24), u = cw * (tall ? 0.62 : 0.5);
    const room = H - top0 - 8 - cw * 1.4;
    if (nd * d + Math.max(0, nu - 1) * u > room) {
      u = Math.max(cw * 0.2, (room - nd * d) / Math.max(1, nu - 1));
      if (nd * d + Math.max(0, nu - 1) * u > room) d = Math.max(cw * 0.06, (room - Math.max(0, nu - 1) * u) / Math.max(1, nd));
    }
    return { d, u };
  }
  // positions of piles under the table, in board coordinates
  function pileXY(id) {
    const b = board.getBoundingClientRect(), r = $(id).getBoundingClientRect();
    return { x: r.left - b.left, y: r.top - b.top };
  }

  /* draw every card where it belongs; anim=false snaps */
  function render(anim = true, delays) {
    where.clear();
    const stockAt = pileXY('stock'), doneAt = pileXY('donePile');
    const onTable = new Set();
    g.cols.forEach((col, c) => {
      const { d, u } = steps(col);
      let y = top0;
      col.forEach((card, i) => {
        where.set(card.id, [c, i]); onTable.add(card.id);
        const el = els.get(card.id);
        cardOf.set(card.id, card);
        setFace(el, card);
        el.style.visibility = '';
        el.style.zIndex = 10 + i;
        el.style.transitionDelay = delays && delays.has(card.id) ? delays.get(card.id) + 'ms' : '';
        if (!anim) el.style.transition = 'none';
        el.style.transform = `translate(${colX(c)}px, ${y}px)`;
        el._x = colX(c); el._y = y;
        y += card.up ? u : d;
      });
    });
    g.stock.forEach((card) => { const el = els.get(card.id); setFace(el, card); el.style.transition = 'none'; el.style.transform = `translate(${stockAt.x}px, ${stockAt.y}px) scale(${pw() / cw})`; el.style.visibility = 'hidden'; el.style.zIndex = 5; });
    els.forEach((el, id) => { if (!onTable.has(id) && !g.stock.some((c) => c.id === id)) { el.style.visibility = 'hidden'; el.style.transform = `translate(${doneAt.x}px, ${doneAt.y}px)`; } });
    if (!anim) { board.offsetWidth; els.forEach((el) => (el.style.transition = '')); }
    slots.forEach((s, c) => s.classList.remove('ok', 'hint'));
    renderPiles();
    tuckScene();
  }
  // glow-up 1 (2026-12-29): the felt crest, Lacey, her teacup and her book step away once a column reaches down over them,
  // so no scraps of them peek out under the cards (on an iPad the columns cover the middle of the table)
  function tuckScene() {
    const reach = g.cols.map((col, c) => [colX(c), colX(c) + cw, col.length ? els.get(col[col.length - 1].id)._y + cw * 1.4 : 0]);
    document.querySelectorAll('#scene .ss-it').forEach((it) => {
      const bb = board.getBoundingClientRect(), ib = it.getBoundingClientRect(), l = ib.left - bb.left, r = ib.right - bb.left, t = ib.top - bb.top + 4;
      it.classList.toggle('tucked', reach.some(([a, b, low]) => b > l && a < r && low > t));
    });
  }
  const pw = () => (homeRow ? Math.max(22, Math.round(cw * pk)) : Math.min(cw, 56));
  // along the bottom the spots line up under the columns; beside them (sideways) they keep their own small gap
  const homeGap = () => (side ? Math.max(3, Math.round(pw() * 0.12)) : pk >= 1 ? gap : Math.max(3, Math.round(pw() * 0.12)));
  // where finished run n sits inside the finished-runs pile, [x, y]
  const doneOff = (n) => (side ? [(n % 2) * (pw() + homeGap()), Math.floor(n / 2) * sideStep] : [homeRow ? n * (pw() + homeGap()) : n * Math.min(10, pw() * 0.22), 0]);
  function setFace(el, card) {
    const k = card.up ? 'f' + card.suit + card.rank : 'b';
    if (el._key === k) return;
    const flip = el._key && el._key === 'b' && card.up;
    el._key = k; el.innerHTML = card.up ? faceSvg(card) : backSvg;
    if (flip && !reduced) { el.classList.remove('flip'); el.offsetWidth; el.classList.add('flip'); }
  }
  function renderPiles() {
    const rows = Math.ceil(g.stock.length / 10), p = pw(), narrow = innerWidth < 500, so = narrow ? 4 : 7, fan = Math.min(10, p * (narrow ? 0.12 : 0.22));
    const st = $('stock');
    st.style.width = (p + Math.max(0, rows - 1) * so) + 'px';
    st.innerHTML = rows ? Array.from({ length: rows }, (_, k) => `<div class="mini" style="left:${k * so}px">${backSvg}</div>`).join('') + `<span class="count">${rows}</span>`
      : '<div class="empty"></div>';
    st.setAttribute('aria-label', rows ? `Deal a new row (${rows} left)` : 'No rows left to deal');
    st.disabled = !rows;
    const dp = $('donePile'), n = g.done.length;
    if (homeRow) {
      // eight spots in a row: an empty spot shows a faint dashed card with a web, a finished run shows its King
      const at = (k) => { const [x, y] = doneOff(k); return `left:${x}px;top:${y}px;z-index:${k}`; };
      dp.style.width = (side ? 2 * p + homeGap() : 8 * p + 7 * homeGap()) + 'px';
      dp.style.height = side ? Math.round(3 * sideStep + p * 1.4) + 'px' : '';
      dp.innerHTML = Array.from({ length: 8 }, (_, k) => g.done[k]
        ? `<div class="mini" style="${at(k)}">${faceSvg({ suit: g.done[k], rank: 13 })}</div>`
        : `<div class="empty spot" style="${at(k)}"></div>`).join('');
    } else {
    dp.style.width = (p + 7 * fan) + 'px';
    dp.innerHTML = '<div class="empty"></div>' + g.done.map((s, k) => `<div class="mini" style="left:${k * fan}px">${faceSvg({ suit: s, rank: 13 })}</div>`).join('');
    }
    dp.setAttribute('aria-label', `${n} of 8 runs finished`);
  }

  /* ---------- status, picker ---------- */
  const fmt = (t) => { const s = Math.floor(t / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function refresh() {
    HOUSE_STATUS.chip($('prog'), [['Score', g.score], ['Moves', g.moves]]);
    // the house clock runs once the first move is made, until the win (it pauses by itself under any sheet)
    if (!locked && g.moves > 0) { if (!clock.running) clock.start(ms / 1000); }
    else if (clock.running) ms = clock.stop() * 1000;
    else clock.reset(ms / 1000);
    const st = stat();
    clock.best = st.fastest ? st.fastest / 1000 : null;   // the fastest win at this level (or the fastest Daily)
    $('undoBtn').disabled = locked || !hist.length;
    $('hintBtn').disabled = locked;
    $('restartBtn').hidden = !isDaily();
    tipLine();
  }
  function renderPickers() {
    const m = S.settings.mode, doneToday = !!S.dailyDone[today()];
    $('modes').innerHTML = [['classic', IC('classic') + 'Classic', 'A new deal every time'], ['daily', IC('daily') + 'Daily', doneToday ? 'Done today' : 'Today’s deal, 2 suits']]
      .map(([v, nm, ds]) => `<button class="pm-card${m === v ? ' on' : ''}" role="radio" aria-checked="${m === v}" data-mode="${v}"><span class="nm">${nm}</span><span class="ds">${ds}</span></button>`).join('');
    $('diffRow').hidden = isDaily();
    $('diffs').innerHTML = [1, 2, 4].map((n) => `<button data-suits="${n}" aria-pressed="${n === S.settings.suits}">${DIFF[n][0]}<small>${DIFF[n][1]}</small></button>`).join('');
    $('winNext').textContent = isDaily() ? 'Play Classic' : 'New deal';
  }
  const switchTo = (f) => { persist(); f(); save(); start(); requestAnimationFrame(() => { layout(); render(false); }); };
  $('modes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.dataset.mode === S.settings.mode) return; SND.tap(); switchTo(() => (S.settings.mode = b.dataset.mode)); });
  $('diffs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || +b.dataset.suits === S.settings.suits) return; SND.tap(); switchTo(() => (S.settings.suits = +b.dataset.suits)); });

  /* ---------- the hint line ---------- */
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
      document.querySelectorAll(SEL).forEach((el) => {
        if (!fade) { el.style.visibility = "hidden"; return; }
        el.style.transition = "opacity .9s ease";
        el.style.opacity = "0";
        setTimeout(() => { if (el.style.opacity === "0") el.style.visibility = "hidden"; }, 950);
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
  })('spider-solitaire.tips', '#tip.first-tip');
  const TIPS = [
    'Tip: turning over face-down cards matters most, so free them first.',
    'Tip: an empty column is precious. Use it to untangle a mixed-up run.',
    'Tip: build in one suit whenever you can: only same-suit runs move together.',
    'Tip: before you deal, try to fill every gap and tidy your runs.',
    'Tip: stuck? Tap Hint and Lacey will point the way. Undo is always free to try.',
    'Tip: tap a card to send it to its best spot, or drag it where you like.',
  ];
  const CONTROLS = 'Tap a card to send it to its best spot, or drag it. Tap the stock (bottom right) for a new row.';
  let tipMsg = null, tipCls = '', tipT = null, tipK = 0;
  function tipLine() {
    const t = $('tip');
    let text = tipMsg, cls = tipCls;
    // the controls line and the rotating tips are static: only for the first 3 games; messages always show
    if (!text) { cls = firstTips.on ? 'first-tip' : ''; text = !firstTips.on ? '' : S.wins > 0 ? TIPS[tipK % TIPS.length] : CONTROLS; }
    else t.style.opacity = t.style.visibility = '';
    if (t.innerHTML !== text) t.innerHTML = text;   // messages are our own text, with drawn icons in them
    t.className = 'tip' + (cls ? ' ' + cls : '');
  }
  setInterval(() => { if (S.wins > 0 && !tipMsg && document.visibilityState === 'visible') { tipK++; tipLine(); } }, 10000);
  function say(msg, cls = 'help', ms2 = 6500) {
    tipMsg = msg; tipCls = cls; clearTimeout(tipT);
    if (ms2) tipT = setTimeout(() => { tipMsg = null; tipLine(); }, ms2);
    tipLine();
  }
  const IC = (n) => `<span class="ic">${Art.icon(n)}</span>`;
  const name = (c) => `${RANK[c.rank]}${Art.suitIcon(c.suit, deck.colours[c.suit])}`;

  /* ---------- actions ---------- */
  function snapshot() { hist.push(Spider.clone(g)); if (hist.length > 400) hist.shift(); }
  function counted() { if (!g.counted) { g.counted = true; stat().played++; } }
  function doMove(from, i, to) {
    snapshot(); counted();
    const res = Spider.move(g, from, i, to);
    SND.place(); SND.buzz('light');   // the card lands
    after(res);
  }
  function deal() {
    if (locked) return;
    if (!g.stock.length) return;
    if (!Spider.canDeal(g)) {
      SND.nope(); shakePile('stock');
      // one shared timer, so a second tap restarts the glow instead of an older tap's timer cutting it short
      clearTimeout(deal.glow);
      slots.forEach((sl) => sl.classList.remove('hint')); board.offsetWidth;
      g.cols.forEach((c, k) => { if (!c.length) slots[k].classList.add('hint'); });
      deal.glow = setTimeout(() => slots.forEach((sl) => sl.classList.remove('hint')), 2200);
      // classic Spider rule: no deal while a column is empty; said gently, with the empty spots glowing
      say(IC('hint') + 'A new row needs a card in every column. Move any card into the glowing empty spot, then tap the stock again.', 'help');
      return;
    }
    snapshot(); counted();
    const ids = g.stock.slice(0, 10).map((c) => c.id), st = pileXY('stock');
    const res = Spider.dealRow(g);
    // the new cards start on the stock and fly out one by one
    const delays = new Map();
    ids.forEach((id, k) => { const el = els.get(id); el.style.transition = 'none'; el.style.visibility = ''; el.style.transform = `translate(${st.x}px, ${st.y}px)`; el.style.zIndex = 60; delays.set(id, reduced ? 0 : k * 45); });
    board.offsetWidth;
    ids.forEach((id) => (els.get(id).style.transition = ''));
    ids.forEach((id, k) => setTimeout(() => SND.deal(k), reduced ? 0 : k * 45));
    SND.buzz('light');   // one tap for the new row, not one per card
    after(res, delays);
  }
  function after(res, delays) {
    tipMsg = null; clearHint();
    // finished runs: draw them on the table first, then send them home to the pile
    render(true, delays);
    if (res.flipped.length) setTimeout(() => SND.flip(), 120);
    if (res.runs.length) flyHome(res.runs, delays);
    persist(); refresh();
    if (Spider.won(g)) { win(); return; }
    checkStuck();
  }
  // a finished run lines up, then flies card by card (Ace first) into the done pile
  function flyHome(runs) {
    const done = pileXY('donePile');
    runs.forEach((r, ri) => {
      const x = colX(r.col);
      // where the run sat: under whatever is left in its column (the top card there may have just turned over)
      const tail = g.cols[r.col].map((c) => ({ up: c.up && !r.flippedHere })), sim = tail.concat(r.cards.map(() => ({ up: true })));
      const { d, u } = steps(sim);
      let y = top0 + tail.reduce((acc, c) => acc + (c.up ? u : d), 0);
      r.cards.forEach((id, k) => {
        const el = els.get(id), c = cardOf.get(id);
        setFace(el, c); el.style.visibility = ''; el.style.zIndex = 80 + k; el.style.transition = 'none';
        el.style.transform = `translate(${x}px, ${y + k * u}px)`;
      });
      board.offsetWidth;
      const base = reduced ? 0 : 420 + ri * 700;
      setTimeout(() => { SND.run(); SND.buzz('medium'); }, base);   // a finished run goes home
      [...r.cards].reverse().forEach((id, k) => {
        const el = els.get(id), n = g.done.length - runs.length + ri;
        setTimeout(() => {
          el.style.transition = '';
          el.style.transform = `translate(${done.x + doneOff(n)[0]}px, ${done.y + doneOff(n)[1]}px) scale(${pw() / cw})`;
        }, base + (reduced ? 0 : k * 45));
        setTimeout(() => { el.style.visibility = "hidden"; }, base + (reduced ? 0 : k * 45 + 300));
      });
      setTimeout(renderPiles, base + 13 * 45 + 320);
    });
  }
  function checkStuck() {
    if (Spider.moves(g).length) return;
    if (Spider.canDeal(g)) say('No more useful moves here: tap the stock to deal a new row.', 'help', 0);
    else if (g.stock.length) say('Fill the empty column, then you can deal a new row.', 'help', 0);
    else say('No more moves left. Try Undo to go back a few steps, or start a new deal. No harm done!', 'warn', 0);
  }

  $('undoBtn').addEventListener('click', () => {
    if (locked || !hist.length) return;
    const cur = g, prev = hist.pop();
    prev.score = cur.score - 1; prev.moves = cur.moves + 1; prev.counted = cur.counted;   // the classic way: Undo counts as a move
    g = prev; S.games[gkey].g = g;
    // cards that came back from the done pile or the stock need their elements back
    const ids = new Set([...g.cols.flat(), ...g.stock].map((c) => c.id));
    ids.forEach((id) => { if (!els.has(id)) addCard([...g.cols.flat(), ...g.stock].find((c) => c.id === id)); });
    [...g.cols.flat(), ...g.stock].forEach((c) => cardOf.set(c.id, c));
    tipMsg = null; clearHint(); SND.tap(); SND.buzz('light');
    render(true); persist(); refresh(); checkStuck();
  });
  // New (Classic, in the difficulty row) and Restart (a Daily, in the tool row): a game under way asks first
  const freshDeal = () => {
    if (g.moves > 0 && !Spider.won(g)) { $('cfTitle').textContent = isDaily() ? 'Start today’s deal over?' : 'Start a new deal?';
      $('cfText').textContent = isDaily() ? 'You’ll get the very same cards again, from the beginning.' : 'This game will be counted as not finished.';
      $('cfYes').textContent = isDaily() ? 'Restart' : 'New deal'; $('confirm').hidden = false; $('cfNo').focus(); return; }
    start({ fresh: true });
  };
  $('newBtn').addEventListener('click', freshDeal);
  $('restartBtn').addEventListener('click', freshDeal);
  $('cfNo').addEventListener('click', () => ($('confirm').hidden = true));
  $('cfYes').addEventListener('click', () => { $('confirm').hidden = true; if (!isDaily()) firstTips.done(g); start({ fresh: true }); });   // a new deal leaves this one unfinished (a Daily restart is the same deal)
  $('confirm').addEventListener('click', (e) => { if (e.target.id === 'confirm') $('confirm').hidden = true; });
  $('stock').addEventListener('click', () => { SND.unlock(); deal(); });
  function shakePile(id) { const el = $(id); el.querySelectorAll('.mini').forEach((m) => { m.classList.remove('shakeit'); }); el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 300 }); }

  /* ---------- hint ---------- */
  let hintK = 0, hinted = [];
  function clearHint() { hinted.forEach((el) => el.classList.remove('hint')); hinted = []; $('stock').classList.remove('hint'); }
  $('hintBtn').addEventListener('click', () => {
    if (locked) return;
    SND.unlock(); clearHint();
    const list = Spider.moves(g);
    if (!list.length) {
      SND.hint();
      if (Spider.canDeal(g)) { $('stock').classList.add('hint'); hinted.push($('stock')); say(IC('hint') + 'No good moves left on the table: deal a new row from the stock.'); }
      else checkStuck();
      return;
    }
    const m = list[hintK % list.length]; hintK++;
    const col = g.cols[m.from], card = col[m.i], dest = g.cols[m.to], onto = dest[dest.length - 1];
    col.slice(m.i).forEach((c) => { const el = els.get(c.id); el.classList.add('hint'); hinted.push(el); });
    if (onto) { const el = els.get(onto.id); el.classList.add('hint'); hinted.push(el); } else { slots[m.to].classList.add('hint'); hinted.push(slots[m.to]); }
    setTimeout(clearHint, 2300);
    SND.hint();
    const what = m.i < col.length - 1 ? `the run from ${name(card)}` : `the ${name(card)}`;
    let why = m.reveals ? ' That turns over a hidden card.' : m.sameSuit ? ' Same suit, so they’ll travel together.' : '';
    if (list.length > 1) why += ' (Tap Hint again for another idea.)';
    say(`${IC('hint')}Move ${what} ${onto ? 'onto the ' + name(onto) : 'into the empty column'}.${why}`);
  });

  /* ---------- pointer input: tap sends a card to its best spot, drag moves it by hand ---------- */
  let press = null;
  board.addEventListener('pointerdown', (e) => {
    // something we think is still held, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never told us the last finger lifted, so let it go first
    if (press && (e.pointerId === press.pid || (e.pointerType !== 'mouse' && e.isPrimary))) dropStale();
    if (!e.isPrimary || locked || (e.button && e.button !== 0)) return;
    const el = e.target.closest('.card'); if (!el) return;
    const id = +el.dataset.id, w = where.get(id); if (!w) return;
    e.preventDefault();
    const [c, i] = w;
    const ok = Spider.canLift(g.cols[c], i);
    press = { c, i, x: e.clientX, y: e.clientY, ok, drag: false, pid: e.pointerId, ids: g.cols[c].slice(i).map((k) => k.id) };
    try { board.setPointerCapture(e.pointerId); } catch (_) { /* fine */ }
  });
  board.addEventListener('pointermove', (e) => {
    if (!press || e.pointerId !== press.pid) return;
    const dx = e.clientX - press.x, dy = e.clientY - press.y;
    if (!press.drag) {
      if (Math.hypot(dx, dy) < Math.max(6, cw * 0.12) || !press.ok) return;
      press.drag = true; clearHint(); SND.buzz('select');   // picked up
      press.ids.forEach((id, k) => { const el = els.get(id); el.classList.add('drag', 'lift'); el.style.zIndex = 200 + k; });
    }
    press.ids.forEach((id) => { const el = els.get(id); el.style.transform = `translate(${el._x + dx}px, ${el._y + dy}px)`; });
    const to = dropCol(press, dx);
    slots.forEach((s, k) => s.classList.toggle('ok', k === to && !g.cols[k].length));
  });
  // the column under the dragged card's middle
  function dropCol(p, dx) {
    const mid = els.get(p.ids[0])._x + dx + cw / 2;
    const k = Math.floor((mid - x0 + gap / 2) / (cw + gap));
    return k >= 0 && k < 10 ? k : -1;
  }
  function endPress(e, cancel) {
    if (!press || (e && e.pointerId !== press.pid)) return;
    const p = press; press = null;
    p.ids.forEach((id) => els.get(id).classList.remove('drag', 'lift'));
    slots.forEach((s) => s.classList.remove('ok'));
    if (p.drag) {
      const to = dropCol(p, e.clientX - p.x);
      if (!cancel && to >= 0 && to !== p.c && Spider.canDrop(g, g.cols[p.c][p.i], to)) { doMove(p.c, p.i, to); return; }
      render(true);
      if (!cancel && to >= 0 && to !== p.c) { SND.nope(); say(`The ${name(g.cols[p.c][p.i])} can only go on a ${RANK[g.cols[p.c][p.i].rank + 1] || '…'} (any suit) or an empty column.`, 'warn'); }
      return;
    }
    if (cancel) return;
    SND.unlock();
    const col = g.cols[p.c], card = col[p.i];
    if (!card.up) return;
    if (!p.ok) { wobble(p.ids); SND.nope(); say('Only cards of the same suit, in order, can move together. Take the cards on top first.', 'warn'); return; }
    const to = Spider.bestTarget(g, p.c, p.i);
    if (to < 0) { wobble(p.ids); SND.nope(); say(`The ${name(card)} has nowhere to go yet: it needs a ${RANK[card.rank + 1] || 'free column'}${card.rank < 13 ? ' or an empty column' : ''}.`, 'warn'); return; }
    doMove(p.c, p.i, to);
  }
  function wobble(ids) { ids.forEach((id) => { const el = els.get(id); el.classList.remove('shake'); el.offsetWidth; el.classList.add('shake'); }); }
  board.addEventListener('pointerup', (e) => endPress(e, false));
  board.addEventListener('pointercancel', (e) => endPress(e, true));
  function dropStale() { if (press) endPress({ pointerId: press.pid, clientX: press.x }, true); }   // the cards go back to their column
  // safety net: some phones (in the app) now and then never say the finger lifted, and the cards stayed lifted off their column.
  // With no finger on the glass nothing is held, and nothing stays held in the background.
  window.addEventListener('touchend', (e) => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener('touchcancel', (e) => { if (e.touches.length === 0) dropStale(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) dropStale(); });
  window.addEventListener('pagehide', () => dropStale());
  window.addEventListener('blur', () => dropStale());
  board.addEventListener('contextmenu', (e) => e.preventDefault());

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && $('how').hidden) { e.preventDefault(); $('undoBtn').click(); }
    if (e.key === 'Escape') { if (!$('settings').hidden) closeSettings(); else if (!$('confirm').hidden) $('confirm').hidden = true; else if (!$('win').hidden) closeWin(); }
    if ((e.key === 'd' || e.key === 'D') && !e.ctrlKey && !e.metaKey && $('how').hidden && $('settings').hidden) deal();
    if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && $('how').hidden && $('settings').hidden) $('hintBtn').click();
  });

  /* ---------- timer ---------- */
  // the house clock (house-clock.js, consistency pass 2026-12-30) counts the time; refresh() starts and stops it
  const running = () => clock.running && !document.hidden && $('how').hidden && $('settings').hidden && $('confirm').hidden;
  setInterval(() => { if (running()) persist(); }, 5000);
  document.addEventListener('visibilitychange', () => { if (document.hidden && g) persist(); else soundHinted = false; });
  /* Double Bubble's hintTap: after coming back to the page, if a touch didn't wake the sound, say how (once per visit) */
  let soundHinted = false;
  document.addEventListener('pointerup', () => setTimeout(() => {
    if (!soundHinted && S.settings.sound && SND.asleep()) { soundHinted = true; say(IC('sound') + 'Tap anywhere to bring the sound back', 'help', 2600); }
  }, 400), { passive: true });

  /* ---------- the win: the eight kings bounce, little suits rain down and Lacey pops up ---------- */
  let winTimers = [], winSkip = null, skipT0 = 0, skipChip = null;
  const later = (t, f) => winTimers.push(setTimeout(f, t));
  // tap to skip after a 1.2 s grace (the move that finished the game never skips it), with the house chip
  const GRACE = 1200;
  const chipOff = () => { if (skipChip) { skipChip.remove(); skipChip = null; } };
  function win() {
    if (clock.running) ms = clock.stop() * 1000;
    locked = true; clearHint(); tipMsg = null;
    const st = stat(), score = g.score, t = Math.round(ms);
    const isBest = score > (st.best || 0), isFast = !st.fastest || t < st.fastest, prevFast = st.fastest || null;   // prevFast: the card's time line
    st.won++; if (isBest) st.best = score; if (isFast) st.fastest = t;
    S.wins++; firstTips.done(g);
    // a Daily is filed under the day it was dealt for (gkey), even when it's finished after midnight
    if (isDaily()) { const dk = gkey.startsWith('daily-') ? gkey.slice(6) : today(), prev = S.dailyDone[dk]; S.dailyDone[dk] = { score: Math.max(score, prev ? prev.score : 0), ms: Math.min(t, prev ? prev.ms : Infinity) }; }
    persist(); renderPickers(); refresh();
    const card = () => { winSkip = null; chipOff(); showWin(score, t, isBest, prevFast); };
    if (reduced) { later(500, card); return; }
    skipT0 = performance.now(); chipOff();
    skipChip = document.createElement('div'); skipChip.className = 'skip-chip'; skipChip.textContent = 'Tap to skip';
    skipChip.hidden = true; document.body.appendChild(skipChip);
    later(GRACE, () => { if (skipChip) skipChip.hidden = false; });
    const cardAt = danceWin(); winCardAt = cardAt / 1000;
    later(cardAt, card);
    winSkip = () => { winTimers.forEach(clearTimeout); winTimers = []; stopBounce(); card(); };
  }
  const skip = (e) => {
    if (!winSkip || !$('win').hidden) return;
    if (e.type === 'keydown' && !['Enter', ' ', 'Escape'].includes(e.key)) return;
    e.preventDefault(); e.stopPropagation();
    if (performance.now() - skipT0 >= GRACE) winSkip();
  };
  document.addEventListener('pointerdown', skip, true);
  document.addEventListener('keydown', skip, true);
  // the win card sits in the middle of the board, kept on screen
  function cardOverBoard(card, board) {
    if (!card || !board) return;
    card.style.translate = "";
    if (!card.offsetWidth) return;
    const p = card.offsetParent, o = p ? p.getBoundingClientRect() : { left: 0, top: 0 };
    const b = board.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    if (!b.height || h > innerHeight - 16) return;
    const x = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2));
    const y = Math.max(8, Math.min(innerHeight - h - 8, b.top + b.height / 2 - h / 2));
    card.style.translate = `${Math.round(x - o.left - card.offsetLeft)}px ${Math.round(y - o.top - card.offsetTop)}px`;
  }
  const winOverBoard = () => cardOverBoard($('win').querySelector('.wincard'), $('mat'));
  addEventListener("resize", winOverBoard);

  function showWin(score, t, isBest, prevFast) {   // prevFast: this level's fastest win (ms) before this one
    // the game's own piece: a little fan of cards, king to ace (friends stay off the win cards: Jaime, 2026-12-27)
    const fanCard = (c, a) => `<g transform="rotate(${a} 60 150)">${Art.card(c, deck).replace('<svg ', '<svg x="34" y="22" width="52" height="73" ')}</g>`;
    $('winArt').innerHTML = `<svg viewBox="0 12 120 92" aria-hidden="true">${fanCard({ suit: 'spades', rank: 13 }, -16)}${fanCard({ suit: 'hearts', rank: 12 }, 0)}${fanCard({ suit: 'spades', rank: 1 }, 16)}</svg>`;
    $('winTitle').textContent = isDaily() ? 'Today’s deal is done!' : 'All eight runs home!';
    $('winInfo').textContent = `${isDaily() ? 'Daily' : DIFF[S.settings.suits][0] + ' · ' + DIFF[S.settings.suits][1]} · score ${score} · ${g.moves} moves${HOUSE_CLOCK.shown() ? ' · ' + fmt(t) : ''}`;
    const st = stat();
    $('winBest').innerHTML = isDaily() ? IC('daily') + 'Come back tomorrow for a new one' : isBest ? IC('star') + (st.won > 1 ? 'New best score!' : 'Your first win at this level!') : `Best score ${st.best} · ${st.won} won`;
    // the house "New best time!" line, only on a real new best at this level (not the Daily: a new deal every day)
    HOUSE_CLOCK.bestLine($('winBestT'), t / 1000, !isDaily() && prevFast ? prevFast / 1000 : null);
    $('win').hidden = false; winOverBoard(); $('winNext').focus(); SND.buzz('success');
  }
  function closeWin(quiet) {
    winTimers.forEach(clearTimeout); winTimers = []; winSkip = null; stopBounce(); chipOff();
    $('win').hidden = true;
    if (!quiet) $('fx').querySelectorAll('.lacey-pop, .lacey-dance').forEach((p) => p.remove());
  }
  $('winAdmire').addEventListener('click', () => closeWin());
  $('winNext').addEventListener('click', () => { closeWin(true); if (isDaily()) { S.settings.mode = 'classic'; start(); } else start({ fresh: true }); });
  $('win').addEventListener('click', (e) => { if (e.target.id === 'win') closeWin(); });

  /* ---------- Jaime's round 7 pick (2026-12-20): the Dance win, Lacey swinging on her thread in suit confetti ---------- */
  const fxEl = (cls, html, css) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; Object.assign(d.style, css); $('fx').appendChild(d); return d; };
  const kingsBounce = () => later(100, () => $('donePile').querySelectorAll('.mini').forEach((m, k) => m.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-14px) rotate(-6deg)' }, { transform: 'translateY(0)' }], { duration: 420, delay: k * 70 })));
  /* Jaime's batch 2 pick (2026-12-21): the classic solitaire finale without the trail. Round by round (King first) each
     finished run throws its top card; every card is one single moving card that bounces along the bottom of the table,
     each bounce lower, and rolls off the side. The spot underneath shows the next card down while the show runs. */
  let bouncers = [];
  // a bouncing card hits the table for the first time: a light tap, on that frame. Not every card: at most one
  // tap every 350 ms, and none right on one of the win tune's own beats or the card's success buzz (two buzzes
  // inside 40 ms and the second is lost)
  let winT0 = 0, tapLast = 0, winCardAt = 0;
  function floorTap() {
    const now = performance.now(), t = (now - winT0) / 1000;
    if (now - tapLast < 350 || Math.abs(t - winCardAt) < 0.07 || SND.WIN_BEATS.some(([, at]) => Math.abs(t - at) < 0.07)) return;
    tapLast = now; SND.buzz('light');
  }
  function stopBounce() {
    if (!bouncers.length) return;
    bouncers.forEach((b) => b.remove()); bouncers = [];
    if (g) renderPiles();
  }
  // returns the time the last card leaves its spot (ms after the win)
  // and a soft pat to hear, for every landing: never two within 60 ms, the pitch walking gently as they go
  let patLast = 0, pats = 0;
  function floorPat(v) {
    const now = performance.now();
    if (now - patLast < 60) return;
    patLast = now; SND.pat(pats++, v);
  }
  function cardsBounce() {
    const dp = $('donePile'), minis = [...dp.querySelectorAll('.mini')], mat = $('mat').getBoundingClientRect();
    if (!minis.length) return 0;
    const W = innerWidth, phone = W < 500, rounds = phone ? 3 : 5, step = phone ? 85 : 60, t0 = 700;
    const cwB = Math.round(Math.max(cw, Math.min(64, W * 0.13))), chB = Math.round(cwB * 1.4);
    const floor = mat.bottom - 6, fall = Math.max(160, floor - mat.top - chB);   // how far a card may rise
    const gAcc = 2 * fall * 0.62 / (0.6 * 0.6);                                     // a first rise of about 0.6 s
    const UP = 'cubic-bezier(.33,.67,.67,1)', DOWN = 'cubic-bezier(.33,0,.67,.33)';  // exact halves of a parabola
    let n = 0;
    for (let r = 0; r < rounds; r++) minis.forEach((mm, k) => {
      const suit = g.done[k], rank = 13 - r, i = n++;
      if (!suit || rank < 1) return;
      later(t0 + i * step, () => {
        const m = dp.querySelectorAll('.mini')[k] || mm, mr = m.getBoundingClientRect();   // (a re-render may have rebuilt the spots)
        if (!mr.width) return;
        const el = document.createElement('div');
        el.className = 'bounce-card';
        el.innerHTML = `<div><div style="width:${cwB}px;height:${chB}px;transform-origin:50% 100%">${faceSvg({ suit, rank })}</div></div>`;
        $('fx').appendChild(el); bouncers.push(el);
        if (rank > 1) m.innerHTML = faceSvg({ suit, rank: rank - 1 }); else m.style.visibility = 'hidden';
        // across: a steady roll to just past one side of the screen
        const x0 = mr.left + mr.width / 2 - cwB / 2, right = (i * 7 + k * 3) % 5 < 3 ? x0 < W / 2 : x0 >= W / 2;
        const x1 = right ? W + 8 : -cwB - 8, T = 2000 + ((i * 389) % 900);
        // down: arcs of a falling card, each bounce about half as high as the last
        const y0 = mr.bottom - chB, yF = floor - chB;
        let h = fall * (0.5 + ((i * 173) % 100) / 400);
        let t = Math.sqrt(2 * h / gAcc) * 1000;
        const ky = [{ t: 0, y: y0, easing: UP }, { t, y: y0 - h, easing: DOWN }];
        t += Math.sqrt(2 * (yF - y0 + h) / gAcc) * 1000; ky.push({ t, y: yF, easing: UP });
        later(t, floorTap);   // its first landing on the table
        later(t, () => floorPat(1));
        h = yF - y0 + h;
        let hops = 0;
        while (t < T && h > 2) {
          h *= 0.5; const half = Math.sqrt(2 * h / gAcc) * 1000;
          ky.push({ t: t + half, y: yF - h, easing: DOWN }); t += 2 * half; ky.push({ t, y: yF, easing: UP });
          if (!hops++ && t < T) later(t, () => floorPat(0.5));   // its second, lower landing: a quieter pat (the tiny ones after stay silent)
        }
        const end = Math.max(T, t);
        const frames = ky.map((f) => ({ transform: `translateY(${f.y.toFixed(1)}px)`, offset: Math.min(1, f.t / end), easing: f.easing }));
        if (frames[frames.length - 1].offset < 1) frames.push({ transform: `translateY(${yF.toFixed(1)}px)`, offset: 1 });
        const face = el.firstChild;
        el.style.transform = `translateX(${x0}px)`;
        el.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${x1}px)` }], { duration: T, easing: 'linear', fill: 'forwards' });
        face.animate(frames, { duration: end, fill: 'forwards' });
        face.firstChild.animate([{ transform: `scale(${(mr.width / cwB).toFixed(3)})` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });   // it grows as it leaves its little spot
        setTimeout(() => { if (!el.isConnected) return; el.remove(); bouncers = bouncers.filter((b) => b !== el); if (!bouncers.length && g) renderPiles(); }, T + 40);
      });
    });
    return t0 + (n - 1) * step;
  }
  // Lacey drops in on her thread and dances, swinging, while suit-shaped confetti rains in the table's colours
  function danceWin() {
    SND.win(); winT0 = performance.now(); tapLast = 0; kingsBounce(); const last = cardsBounce();
    // (2026-12-21) she hangs from the table's top edge, so the pickers above it stay clear; the drop-in is clipped to the table
    const len = Math.round(Math.min(innerHeight * 0.05, 40)), size = Math.min(170, innerWidth * 0.3);
    const hang = fxEl('lacey-dance', '', { position: 'absolute', left: 0, right: 0, top: Math.round($('mat').getBoundingClientRect().top) + 'px', bottom: 0, overflow: 'hidden' });
    const d = fxEl('', `<i style="position:absolute;left:50%;top:0;width:2px;margin-left:-1px;height:${len + Math.round(size * 0.21)}px;background:#7a4e32"></i><div style="position:absolute;left:50%;top:${len}px;width:${size}px;height:${size}px;margin-left:${-size / 2}px">${Art.lacey('tada')}</div>`,
      { position: 'absolute', left: '50%', top: 0, width: 0, height: (len + size) + 'px', transformOrigin: '0 0' });
    hang.appendChild(d);
    d.animate([{ transform: 'translateY(-110%)' }, { transform: 'translateY(6%)', offset: 0.7 }, { transform: 'translateY(0)' }], { duration: 800, easing: 'ease-out', fill: 'both' });
    d.animate([{ rotate: '-10deg' }, { rotate: '10deg' }], { duration: 650, delay: 800, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
    const cols = ['#4a4370', '#8f8bbb', '#e4506a', '#7fbb92', '#fffaf3'];
    const box = $('fx'), W = innerWidth, N = W < 500 ? 30 : 54;
    for (let k = 0; k < N; k++) {
      const c = document.createElement('i'), s = 16 + (k * 7) % 18, suit = Art.SUITS[k % 4], x = (k * 97) % W;
      c.style.width = c.style.height = s + 'px'; c.style.left = x + 'px';
      c.innerHTML = `<svg viewBox="-0.6 -0.6 1.2 1.2">${Art.pip(suit, 0, 0, 1, cols[k % cols.length], 0.06)}</svg>`;
      box.appendChild(c);
      c.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${((k * 37) % 160) - 80}px, ${innerHeight + 80}px) rotate(${((k * 53) % 720) - 360}deg)` }],
        { duration: 2600 + (k * 131) % 1500, delay: 300 + (k * 61) % 900, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'both' }).onfinish = () => c.remove();
    }
    return Math.max(3400, last + 500);   // the card waits for the busiest moment of the bouncing cards
  }
  // for testing: ?winmock=1 finishes the game at once (&freeze=ms stops the scene at that moment)
  if (Q.get('winmock')) setTimeout(() => {
    // for exact frames: every animation remembers when it began, so ?freeze=ms can stop the scene at that moment
    const A0 = Element.prototype.animate; Element.prototype.animate = function (...a) { const an = A0.apply(this, a); an._born = performance.now(); return an; };
    g.cols = g.cols.map(() => []); g.stock = []; g.done = ['spades', 'hearts', 'clubs', 'diamonds', 'spades', 'hearts', 'clubs', 'diamonds'];
    render(false); win();
    const fz = +Q.get('freeze');
    if (fz) setTimeout(() => { winTimers.forEach(clearTimeout); document.getAnimations().forEach((a) => { a.pause(); a.currentTime = a._born != null ? performance.now() - a._born : 700; }); }, fz);
  }, 300);

  // round 7 mock: ?courts=1 lays King-to-8 runs in the first columns, so the court buddies show big in a real column
  if (Q.get('courts')) setTimeout(() => {
    const take = (suit, rank) => { const c = Object.assign(g.stock.pop(), { suit, rank, up: true }); els.get(c.id)._key = null; return c; };   // reuse real cards, so each has its element
    ['spades', 'hearts', 'clubs', 'diamonds'].forEach((suit, c) => { g.cols[c] = g.cols[c].filter((x) => !x.up).slice(0, 1).concat([13, 12, 11, 10, 9, 8].map((rank) => take(suit, rank))); });
    g.cols[4] = g.cols[4].filter((x) => !x.up).slice(0, 1).concat([take('spades', 1)]);
    [['spades', 13], ['spades', 12], ['spades', 11], ['hearts', 13], ['hearts', 12]].forEach(([suit, rank], k) => { const col = g.cols[5 + k]; Object.assign(col[col.length - 1], { suit, rank }); });
    render(false);
  }, 300);

  /* ---------- settings ---------- */
  function renderSettings() {
    $('deckChoices').innerHTML = Object.entries(Art.DECKS).map(([k, d]) => {
      const dk = Art.withColours(d, S.settings.four);
      return `<button role="radio" aria-checked="${k === S.settings.deck}" data-deck="${k}"><span class="prev">${Art.card({ suit: 'hearts', rank: 11 }, dk)}${Art.card({ suit: 'spades', rank: 12 }, dk)}${Art.card({ suit: 'diamonds', rank: 13 }, dk)}</span>${d.name}</button>`;
    }).join('');
    // one card design left (Suit Buddies), so there is nothing to choose: the picker and its label stay out of sight
    const oneDeck = Object.keys(Art.DECKS).length < 2; [$('deckChoices'), $('deckChoices').previousElementSibling].forEach((el) => (el.style.display = oneDeck ? 'none' : ''));
    $('backChoices').innerHTML = Art.BACKS.map((b) => `<button role="radio" aria-checked="${b === S.settings.back}" data-back="${b}" aria-label="${Art.BACK_NAMES[b] || b} back"><span class="prev">${Art.back({ back: b })}</span></button>`).join('');
    $('optFour').checked = S.settings.four;$('optSound').checked = S.settings.sound;
  }
  function restyle() { setDeck(); els.forEach((el) => (el._key = '')); render(false); renderSettings(); save(); }
  function openSettings() { renderSettings(); $('settings').hidden = false; $('setClose').focus(); }
  function closeSettings() { $('settings').hidden = true; }
  $('setBtn').addEventListener('click', () => { SND.tap(); openSettings(); });
  $('setClose').addEventListener('click', closeSettings);
  $('settings').addEventListener('click', (e) => { if (e.target.id === 'settings') closeSettings(); });
  $('deckChoices').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.settings.deck = b.dataset.deck; SND.tap(); restyle(); });
  $('backChoices').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.settings.back = b.dataset.back; SND.tap(); restyle(); });
  $('optFour').addEventListener('change', (e) => { S.settings.four = e.target.checked; restyle(); });
  $('optSound').addEventListener('change', (e) => { S.settings.sound = e.target.checked; SND.set(S.settings.sound); save(); if (S.settings.sound) { SND.unlock(); SND.tap(); } });
  const openHow = () => HowTo.open(deck, () => { S.settings.seenHow = true; save(); });
  $('helpBtn').addEventListener('click', () => { SND.tap(); openHow(); });
  $('setHow').addEventListener('click', () => { closeSettings(); openHow(); });

  /* ---------- go ---------- */
  $('orn').innerHTML = '<i class="thread"></i>' + Art.lacey('idle');
  HOUSE_CLOCK.mountSwitch($('settings').querySelector('.dialog'), $('settings').querySelector('.row'));   // "Show the clock", one switch for the whole arcade
  setDeck();
  start();
  if ('ResizeObserver' in window) new ResizeObserver(() => { if (g) { layout(); render(false); } }).observe($('mat'));
  else addEventListener('resize', () => { layout(); render(false); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { faceCache.clear(); els.forEach((el) => (el._key = '')); render(false); });
  if (!S.settings.seenHow) openHow();
})();
