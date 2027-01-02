// Little Pinball: the game loop, touch controls, the three goals, the big show and the gentle three-ball game.
(() => {
  'use strict';
  const P = window.PB_PHYS, PH = P.PH, SND = window.SND, D = window.PB_DRAW;
  const $ = (id) => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d'), stage = $('stage'), table = $('table');

  // ---- rules (all in one place) ----
  const GRACE = 1200;   // the house win grace (ms): taps are ignored this long, then a tap skips
  const RULES = {
    BALLS: 3,              // balls per game
    BUMPER: 50, SLING: 10, LANE: 100, TARGET: 100, ORBIT: 100, SPIN: 10, DISH: 250, STAR: 50, BOTH_STARS: 250,
    GOAL: 500, SHOW: 2500,
    NEXT_BALL: 1.0,        // seconds between a drain and the next ball
    END_BEAT: 1.1,         // seconds between the last drain and the end card
    PULL_PX: 90,           // drag length for a full plunger pull (grows a little on iPad)
    DISH_HOLD: 0.9, SHOW_LEN: 8.6, BEST_LEN: 9.8,
    // the ball frenzy in each show: how many balls the plunger fires, how fast, and the most on the table at once
    FRENZY_BEST: 44, FRENZY_SHOW: 10, FRENZY_CALM: 5, FRENZY_MAX: 28, SKIP_AFTER: GRACE / 1000, HINT_FLIPS: 4,
  };
  const SAVE_KEY = 'little-pinball.v1';
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GOALS = ['lanes', 'targets', 'arrows'];
  const GOAL_TEXT = { lanes: 'Top lanes all lit!', targets: 'All three targets!', arrows: 'Four trips up the side!' };

  let save = { best: 0, flips: 0, help: false, sound: true, music: true };
  try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) { /* private mode */ }
  // Hidden switches for testers (no buttons anywhere; any ?test= run saves nothing at all, so it can never record a best):
  //   ?test=goals  every game starts with two of the three goals done, so one more reaches the big show
  //   ?test=show   the first bumper hit of each game starts the big show
  //   ?test=sound  the house "Tap anywhere to bring the sound back" reminder stays up, to check where it sits
  const TEST = (/[?&]test=([\w-]*)/.exec(location.search) || [])[1];
  const keep = () => { if (TEST != null) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* fine */ } };
  SND.set(save.sound); SND.music.set(save.music);

  const T = P.makeTable();
  let ball = null, score = 0, shown = 0, ballsLeft = RULES.BALLS;
  let phase = 'ready';              // ready (ball on the plunger) | play | wait (between balls) | show | over
  let tNow = 0, wait = 0, pull = 0, pullTick = 0, plungerPtr = null, keyPull = false;
  let popups = [], confetti = [], party = 0, still = null, banner = null, bannerEnd = 0;
  let goals = {}, arrows = [0, 0], starsReset = 0, spins = 0, spinT = 0, dishT = 0, show = null;
  const lastSnd = {};
  let testShow = false;
  let frenzy = [];                  // the extra balls of a show: they score nothing and are never the player's ball
  let touched = false;

  // ---- layout: the table and its backglass fill the stage, drawn at the device's pixel ratio ----
  let scale = 1, dpr = 1, ready = false;
  function fit() {
    const r = stage.getBoundingClientRect();
    scale = Math.max(0.3, Math.min(r.width / D.VIEW.w, r.height / D.VIEW.h));
    dpr = Math.min(3, window.devicePixelRatio || 1);
    const w = Math.round(D.VIEW.w * scale), h = Math.round(D.VIEW.h * scale);
    table.style.width = w + 'px'; table.style.height = h + 'px';
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    cv.width = Math.round(D.VIEW.w * scale * dpr); cv.height = Math.round(D.VIEW.h * scale * dpr);
    // iPad: room at the sides for the carousel poles (style.css .fair); phones never have room, so never show them
    const side = (r.width - w) / 2;
    stage.style.setProperty('--pb-w', w + 'px'); stage.style.setProperty('--pb-h', h + 'px'); stage.style.setProperty('--pb-side', side.toFixed(1) + 'px');
    stage.classList.toggle('roomy', side >= 110);
    $('say').style.fontSize = Math.max(9.5, 13 * scale).toFixed(1) + 'px';   // the helper line grows and shrinks with the table
    if (ready) D.buildStill(T, scale * dpr);
  }
  window.addEventListener('resize', fit); window.addEventListener('orientationchange', fit);
  // The space for the table can change with no resize event (an iPhone reports its home-bar inset a moment after
  // the page loads, fonts arrive, the header wraps), so watch the stage itself and fit again whenever it changes.
  let fitW = 0, fitH = 0;
  function refit() { const r = stage.getBoundingClientRect(); if (Math.abs(r.width - fitW) > 0.5 || Math.abs(r.height - fitH) > 0.5) { fitW = r.width; fitH = r.height; fit(); } }
  if (window.ResizeObserver) new ResizeObserver(refit).observe(stage);
  window.addEventListener('pageshow', refit); setTimeout(refit, 300); setTimeout(refit, 1200);

  // ---- little helpers ----
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  function say(t) { const el = $('say'); el.textContent = t; el.hidden = !t; }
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
  })('little-pinball.tips', '#say.first-tip');
  // (the selector matches nothing on purpose: the pill is shared with game news; only the launch prompt stops
  // after 3 games, so a ball just waits on the plunger)
  const LAUNCH = () => (firstTips.on ? 'Pull down and let go to launch' : '');
  function sound(name, gap, ...a) {   // never the same sound twice inside `gap` seconds (a ball can rattle)
    if (!touched || tNow - (lastSnd[name] || -9) < gap) return;   // (and nothing before the first tap: sound may only start from one)
    lastSnd[name] = tNow; SND[name](...a);
  }
  let chipKey = '';
  function chips() {
    const k = [ballsLeft, save.best, GOALS.map((g) => (goals[g] ? 1 : 0)).join('')].join('|');
    if (k === chipKey) return;
    chipKey = k;
    $('ballChip').querySelectorAll('img').forEach((d, i) => { d.src = 'img/lights/ball-dot-' + (i < ballsLeft ? 'on' : 'off') + '.svg'; });
    $('ballChip').setAttribute('aria-label', 'Balls left: ' + ballsLeft);
    $('goalChip').querySelectorAll('img').forEach((d, i) => { d.src = 'img/lights/goal-' + GOALS[i] + (goals[GOALS[i]] ? '-on' : '-off') + '.svg'; });
    $('goalChip').setAttribute('aria-label', 'Goals done: ' + GOALS.filter((g) => goals[g]).length + ' of 3');
    $('bestChip').textContent = 'Best ' + fmt(save.best);
  }
  function add(points, x, y, col = 'butter', big = false) {
    score += points;
    popups.push({ x, y, t: 0, text: '+' + points, col, big });
    if (popups.length > 14) popups.shift();
  }
  function flag(text, sub, secs = 1.8) { banner = { text, sub }; bannerEnd = tNow + secs; }

  // ---- lights ----
  function resetLights() {
    goals = {}; arrows = [0, 0]; starsReset = 0;
    T.lanes.forEach((s) => { s.lit = false; }); T.targets.forEach((s) => { s.lit = false; }); T.stars.forEach((s) => { s.lit = false; });
  }
  // In the big show the lights switch on one after another, from the flippers up to the top, and stay on.
  const showOn = (y) => show && show.t > (reduced ? 0.3 : 0.5 + ((T.H - y) / T.H) * 2.6);
  function lit(kind, id) {
    if (kind === 'lane') return T.lanes[id].lit || showOn(94);
    if (kind === 'arrow') return arrows[id >> 2] > (id & 3) || showOn(T.arrowY[id & 3]);
    if (kind === 'big') return GOALS.filter((g) => goals[g]).length > id || showOn(T.bigArrows[id][1]);
    if (kind === 'star') return T.stars[id].lit || showOn(392);
    if (kind === 'target') return T.targets[id].lit || (show && tNow - (T.targets[id].flashT || -9) < 0.35);
    return false;
  }
  const nextArrow = (side) => (goals.arrows || show || arrows[side] >= 4 ? -1 : arrows[side]);

  // ---- the game ----
  function newGame() {
    score = 0; shown = 0; ballsLeft = RULES.BALLS; party = 0; confetti = []; popups = []; banner = null; show = null; spins = 0;
    resetLights();
    testShow = TEST === 'show';
    if (TEST === 'goals') { goals.lanes = goals.targets = true; T.lanes.forEach((q) => { q.lit = true; }); T.targets.forEach((q) => { q.lit = true; }); }
    $('endCard').hidden = true;
    serve(LAUNCH());
  }
  function serve(text) {
    ball = P.newBall(T); ball.y -= 46;          // it drops onto the plunger
    phase = 'ready'; still = null; pull = 0; plungerPtr = null;
    say(text); chips();
    if (touched) SND.ready();   // not before the first touch: sound may only start from a tap
  }
  function launch() {
    if (!ball || !P.atRest(T, ball)) return;
    ball.vy = -P.launchSpeed(pull);
    SND.launch(pull);
    say('');
  }
  function onDrain() {
    ball = null; phase = 'wait';
    SND.drain();
    ballsLeft = Math.max(0, ballsLeft - 1); chips();
    if (ballsLeft > 0) { wait = RULES.NEXT_BALL; say(ballsLeft === 1 ? 'Last ball! You can do it.' : 'Next ball coming up.'); }
    else { wait = RULES.END_BEAT; say('Oh no! That was the last ball.'); }
  }
  function afterWait() {
    if (ballsLeft > 0) { serve(ballsLeft === 1 ? (firstTips.on ? 'Last ball! Pull down and let go.' : 'Last ball!') : LAUNCH()); return; }
    endGame();
  }
  function endGame() {
    phase = 'over'; shown = score; firstTips.done();
    T.flippers.forEach((f) => { f.held = false; }); ptrs.clear();
    const isBest = score > save.best, old = save.best;
    if (isBest) { save.best = score; keep(); if (window.HOUSE_BESTS) HOUSE_BESTS.record('little-pinball', 'best', 'score', score); }
    chips(); say('');
    if (isBest) startBestShow(old); else { endCard(false, old); SND.close(); }
  }
  function endCard(isBest, old) {
    phase = 'over'; shown = score;
    $('endArt').className = 'card ' + (isBest ? 'high' : 'close');
    $('endTitle').textContent = isBest ? 'New high score!' : 'So close!';
    $('endScore').textContent = 'Score ' + fmt(score);
    $('endBest').textContent = 'Best ' + fmt(save.best);
    if (window.HOUSE_BOARD) HOUSE_BOARD.button($('endSub'), 'best');   // the app's Leaderboard button (house/js/leaderboard.js)
    $('endSub').textContent = isBest ? (old > 0 ? 'You beat your old best of ' + fmt(old) + '. Hooray!' : 'Your very first best. Hooray!')
      : 'Just ' + fmt(save.best - score + 1) + ' more for a new best. Nice playing!';
    $('endCard').hidden = false;
  }
  // A new best gets a party as showy as the big show: every light comes on up the table, the reels spin up from
  // zero to the new best, the title lights letter by letter, confetti falls and the tune plays. Then the card.
  // Taps are ignored for 1.2 s, then a tap skips to the card.
  function startBestShow(old) {
    show = { t: 0, from: null, final: true, old, text: 'New high score!', sub: fmt(score) + ' points' };
    startFrenzy(reduced ? RULES.FRENZY_CALM : RULES.FRENZY_BEST, 0.12, RULES.BEST_LEN);
    phase = 'show'; shown = 0;
    SND.music.rest(true); SND.show();
    banner = { text: show.text, sub: show.sub }; bannerEnd = 1e9;
    confetti = []; party = 0;
  }
  // a party: the artist's flat stars and dots drifting down for a good long while (no flashing, no glow)
  function startParty(secs) {
    party = secs;
    if (reduced) return;
    const cols = ['coral', 'butter', 'mint', 'sky'];
    for (let i = 0; i < 70; i++) confetti.push({ id: 'confetti-' + (i % 3 === 0 ? 'star-' : 'dot-') + cols[i % 4], x: Math.random() * T.W, y: -140 - Math.random() * 560,
      vy: 70 + Math.random() * 70, sway: Math.random() * 6.28, s: 0.9 + Math.random() * 0.7, rot: Math.random() * 6.28 });
  }

  // one of the three goals is done; the third starts the big show
  function goal(name) {
    if (goals[name]) return;
    goals[name] = true; add(RULES.GOAL, 166, 330, 'coral', true); chips();
    const n = GOALS.filter((g) => goals[g]).length;
    if (n === 3) { startShow(); return; }
    SND.goal(); flag(GOAL_TEXT[name], n === 2 ? 'One more goal for the big show' : 'Two more goals for the big show', 2.2);
  }
  // The big show: a celebration only (no extra ball). The ball waits in the dish, every light comes on in turn,
  // the title lights letter by letter and the reels count up. Taps are ignored for 1.2 s, then a tap skips.
  function startShow() {
    show = { t: 0, from: ball ? { x: ball.x, y: ball.y } : null, text: 'The big show!', sub: '+' + fmt(RULES.SHOW) + ' points' };
    startFrenzy(reduced ? 3 : RULES.FRENZY_SHOW, 0.3, RULES.SHOW_LEN);
    phase = 'show'; if (ball) { ball.held = true; ball.vx = ball.vy = 0; }
    score += RULES.SHOW; say('');
    SND.music.rest(true); SND.show();
    banner = { text: show.text, sub: show.sub }; bannerEnd = 1e9;
    confetti = []; startParty(RULES.SHOW_LEN - 0.4);
  }
  function endShow() {
    frenzy = []; T.flippers.forEach((f) => { f.held = false; }); T.lanes.forEach((q) => { q.on = false; }); T.stars.forEach((q) => { q.on = false; });
    if (show.final) {            // the high-score party hands over to the card, and the confetti carries on around it
      const old = show.old; show = null; banner = null; SND.music.rest(false);
      if (party < 5) { confetti = []; startParty(7); }
      endCard(true, old); SND.card();
      return;
    }
    show = null; banner = null; phase = 'play'; confetti = []; party = 0;
    resetLights(); chips(); SND.music.rest(false);
    if (ball) { ball.x = T.dish.x; ball.y = T.dish.y; dishT = tNow + 0.35; }
    say('All the lights are ready again');
    sayEnd = tNow + 2.5;
  }
  let sayEnd = 0;

  // ---- the ball frenzy: in a show the plunger fires ball after ball, and the flippers flap by themselves ----
  // The balls use the real table physics (they pass through each other). They score nothing, the dish ignores
  // them, and whatever is left at the end pops into confetti.
  const CHEERS = ['Yay!', 'Wow!', 'Pop!', 'Wee!', 'Boing!', 'Hooray!'];
  function startFrenzy(n, every, len) {
    frenzy = [];
    show.fr = { n, every, fired: 0, next: 0.7, flapEnd: len - 2.3, burstAt: len - 0.7, cheer: 0, beat: 0.65, beats: 0 };
  }
  const evF = [];
  function frenzyTick(dt) {
    const F = show.fr; if (!F) return;
    // Buzzes: one on each beat (every 0.65 s) and nothing else, or a phone would rattle the whole way through.
    if (show.t >= F.beat && show.t < F.burstAt + 0.1) { F.beat += 0.65; SND.buzz(F.beats++ % 2 ? 'light' : 'medium'); }
    SND.hush(true);
    if (F.fired < F.n && show.t >= F.next && frenzy.length < RULES.FRENZY_MAX) {
      const b = P.newBall(T); b.vy = -P.launchSpeed(Math.random()); b.cool = 99; b.col = F.fired % 5;
      frenzy.push(b); F.fired++; F.next = show.t + F.every; sound('launch', 0.4, 0.5);
    }
    // both flippers flap in a happy rhythm, one after the other, then rest so the last balls can roll away
    const flap = show.t > 1 && show.t < F.flapEnd;
    T.flippers.forEach((f, i) => { const h = flap && (show.t + i * 0.21) % 0.42 < 0.13; if (h && !f.held) sound('flip', 0.12, f.side); f.held = h; });
    for (let i = frenzy.length - 1; i >= 0; i--) {
      const b = frenzy[i];
      evF.length = 0;
      if (P.step(T, b, dt, evF, true) === 'drain') { frenzy.splice(i, 1); continue; }
      for (const e of evF) {
        if (e[0] === 'bumper') {
          const c = T.bumpers[e[2]]; c.hitT = tNow; sound('bumper', 0.22, e[2]);
          if (tNow - F.cheer > 0.3) { F.cheer = tNow; popups.push({ x: c.x, y: c.y - 30, t: 0, text: CHEERS[(F.fired + e[2]) % CHEERS.length], col: ['coral', 'mint', 'butter'][e[2]], wide: true }); if (popups.length > 14) popups.shift(); }
        } else if (e[0] === 'sling') { T.tri[e[2]].hitT = tNow; sound('sling', 0.25); }
        else if (e[0] === 'target') { T.targets[e[2]].flashT = tNow; sound('target', 0.25, e[2]); }   // its woody knock (buzzes are hushed here)
      }
    }
    if (show.t > F.burstAt && frenzy.length) {      // the leftovers pop into confetti
      sound('pops', 0, frenzy.length);
      if (!reduced) {
        const cols = ['coral', 'butter', 'mint', 'sky'];
        frenzy.forEach((b, i) => { for (let k = 0; k < 3; k++) confetti.push({ id: 'confetti-' + (k ? 'dot-' : 'star-') + cols[(i + k) % 4], x: b.x + (k - 1) * 9, y: b.y - k * 6, vy: 60 + k * 30, sway: i + k, s: 1.1, rot: i }); });
        party = Math.max(party, 4);
      }
      frenzy = [];
    }
    SND.hush(false);
  }

  const ev = [];
  function tick(dt) {
    tNow += dt;
    ev.length = 0;
    const res = P.step(T, phase === 'over' ? null : ball, dt, ev);
    for (const e of ev) {
      const k = e[0];
      if (k === 'bumper') {
        const b = T.bumpers[e[2]]; b.hitT = tNow; add(RULES.BUMPER, b.x, b.y - 30, ['coral', 'mint', 'butter'][e[2]]); sound('bumper', 0.06, e[2]);
        if (testShow && !show) { testShow = false; GOALS.forEach((g) => { goals[g] = true; }); chips(); startShow(); }
      }
      else if (k === 'sling') { T.tri[e[2]].hitT = tNow; add(RULES.SLING, e[2] ? 262 : 70, 452, 'coral'); sound('sling', 0.09); }
      else if (k === 'wall') { if (e[1] > 150) sound('wall', 0.07, e[1]); if (e[1] > 520 && tNow - (lastSnd.wallBuzz || -9) > 0.12) { lastSnd.wallBuzz = tNow; SND.buzz('light'); } }
      else if (k === 'lane') {
        const s = T.lanes[e[2]];
        if (!s.lit) { s.lit = true; add(RULES.LANE, s.x, s.y + 30, 'mint'); SND.star(e[2]); if (T.lanes.every((q) => q.lit)) goal('lanes'); }
      } else if (k === 'target') {
        const s = T.targets[e[2]];
        if (!s.lit) { s.lit = true; add(RULES.TARGET, s.x - 26, s.y, 'coral'); SND.target(e[2]); if (T.targets.every((q) => q.lit)) goal('targets'); }
        else if (e[1] > 150) sound('wall', 0.07, e[1]);
      } else if (k === 'orbit') {
        const o = T.orbits[e[2]];
        add(RULES.ORBIT, o.x, o.y - 24, 'butter');
        if (!goals.arrows && arrows[o.id] < 4) { arrows[o.id]++; SND.orbit(arrows[o.id]); if (arrows[o.id] === 4) goal('arrows'); } else sound('orbit', 0.2, 2);
      } else if (k === 'spin') { spins = Math.min(14, spins + Math.max(1, Math.round(e[1] / 110))); }
      else if (k === 'dish') {
        ball.held = true; ball.x = T.dish.x; ball.y = T.dish.y; ball.vx = ball.vy = 0; dishT = tNow + RULES.DISH_HOLD;
        add(RULES.DISH, T.dish.x - 4, T.dish.y - 34, 'mint', true); SND.dish();
      } else if (k === 'star') {
        const s = T.stars[e[2]];
        if (!s.lit && !starsReset) {
          s.lit = true; add(RULES.STAR, s.x, s.y - 26, 'butter');
          if (T.stars.every((q) => q.lit)) { add(RULES.BOTH_STARS, 166, 392, 'butter', true); SND.stars(); starsReset = tNow + 1.4; }
          else SND.star(e[2]);
        }
      } else if (k === 'out') { phase = 'play'; }
    }
    if (starsReset && tNow > starsReset) { starsReset = 0; T.stars.forEach((s) => { s.lit = false; }); }
    // the spinner pays a little for every turn
    if (spins > 0 && tNow > spinT) { spins--; spinT = tNow + 0.085; score += RULES.SPIN; SND.spin(); }
    // the dish holds the ball for a moment, then pops it back up the lane and over the top
    if (ball && ball.held && !show && tNow > dishT) { ball.held = false; ball.cool = 0.9; ball.vx = -40; ball.vy = -840; ball.inLane = false; SND.eject(); }
    if (show) {
      show.t += dt;
      if (ball && show.from) { const k = reduced ? 1 : Math.min(1, show.t / 0.5); ball.x = show.from.x + (T.dish.x - show.from.x) * k; ball.y = show.from.y + (T.dish.y - show.from.y) * k; }
      if (show.t > RULES.SKIP_AFTER && banner && !banner.skip) { banner = { text: show.text, sub: show.sub + '  ·  tap to skip', skip: true }; }
      if (show.final) {
        const k = Math.min(1, show.t / 6); shown = score * (1 - Math.pow(1 - k, 3));       // the reels spin up, slowing as they arrive
        if (!show.conf && show.t > 3.2) { show.conf = true; startParty(RULES.BEST_LEN - 3.2 + 7); }   // confetti after the letters
      }
      frenzyTick(dt);
      if (show && show.t > (show.final ? RULES.BEST_LEN : RULES.SHOW_LEN)) endShow();
    }
    if (banner && tNow > bannerEnd) banner = null;
    if (sayEnd && tNow > sayEnd) { sayEnd = 0; if (phase === 'play') say(''); }
    if (res === 'drain') onDrain();
    if (phase === 'wait') { wait -= dt; if (wait <= 0) afterWait(); }
    // the keyboard plunger fills while the key is held
    if (keyPull && ball && P.atRest(T, ball)) setPull(Math.min(1, pull + dt / 0.9));
    // Backstop: a ball that has barely moved for 3 s out on the table gets a small bump (a held flipper may cradle it).
    if (ball && !ball.inLane && !ball.held && !T.flippers.some((f) => f.held)) {
      if (!still || Math.hypot(ball.x - still.x, ball.y - still.y) > 10) still = { x: ball.x, y: ball.y, t: tNow };
      else if (tNow - still.t > 3) { ball.vx += (ball.x < 166 ? 1 : -1) * 150; ball.vy -= 260; still = null; SND.buzz('light'); }
    } else still = null;
    for (const p of popups) p.t += dt;
    if (popups.length && popups[0].t > 0.9) popups.shift();
    if (party > 0) {
      party -= dt;
      for (const c of confetti) { c.y += c.vy * dt; c.sway += dt * 2; c.rot += dt * 1.2; if (c.y > T.H + 20 && party > 2) c.y = -140; }
      if (party <= 0) confetti = [];
    }
    if (shown < score && !(show && show.final)) shown = Math.min(score, shown + Math.max(10, (score - shown) * (show ? 1.2 : 6)) * dt);
  }

  // ---- controls: tap the left or right half for a flipper; drag down to pull the plunger ----
  const ptrs = new Map();
  const keys = [false, false];
  function setFlippers() {
    T.flippers.forEach((f, i) => {
      let held = !!keys[i];
      for (const p of ptrs.values()) if (p.side === i) held = true;
      if (held && !f.held) {
        SND.flip(f.side); SND.buzz('select');
        // a flip also moves the lit top-lane stars along, so you can steer them under the ball
        if (!goals.lanes && !show) { const l = T.lanes.map((s) => s.lit); T.lanes.forEach((s, j) => { s.lit = l[(j + (i ? 2 : 1)) % 3]; }); }
        if (phase === 'play' && save.flips < RULES.HINT_FLIPS) { save.flips++; keep(); }
      }
      f.held = held;
    });
  }
  function setPull(v) {
    const q = Math.floor(v * 4);
    if (q > pullTick && v > pull) SND.tick(q);
    pullTick = q; pull = v;
  }
  const anyDialog = () => $('help').open || $('settings').open;
  const blocked = (e) => phase === 'over' || (e.target.closest && e.target.closest('button, a, dialog, .card, header, label'));
  window.addEventListener('pointerdown', (e) => {
    if (blocked(e) || anyDialog()) return;
    touched = true; SND.unlock(); SND.music.start();
    if (show) { if (show.t > RULES.SKIP_AFTER) endShow(); return; }
    if (e.isPrimary && ptrs.size) dropPtrs();     // a first finger while others are still listed: those lifts were lost
    ptrs.set(e.pointerId, { side: e.clientX < window.innerWidth / 2 ? 0 : 1, y0: e.clientY });
    setFlippers();
    if (plungerPtr === null && ball && P.atRest(T, ball)) { plungerPtr = e.pointerId; pull = 0; pullTick = 0; }
  });
  window.addEventListener('pointermove', (e) => {
    if (e.pointerId !== plungerPtr) return;
    const p = ptrs.get(e.pointerId); if (!p) return;
    setPull(P.clamp((e.clientY - p.y0) / (RULES.PULL_PX * Math.min(1.5, Math.max(1, scale))), 0, 1));
  });
  function up(e) {
    if (e.pointerId === plungerPtr) {
      if (pull > 0.06 && e.type !== 'pointercancel') launch();
      pull = 0; pullTick = 0; plungerPtr = null;
    }
    ptrs.delete(e.pointerId); setFlippers();
  }
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  // The house net for a lost finger lift (a system gesture or a pop-up can swallow it), which would leave a flipper
  // stuck up: forget every finger when the last touch ends, and when the page is hidden, left or loses focus.
  function dropPtrs() { ptrs.clear(); plungerPtr = null; pull = 0; pullTick = 0; setFlippers(); }
  const noTouches = (e) => { if (e.touches.length === 0) setTimeout(() => { if (ptrs.size) dropPtrs(); }, 0); };
  window.addEventListener('touchend', noTouches, { passive: true }); window.addEventListener('touchcancel', noTouches, { passive: true });
  const leave = () => { keys[0] = keys[1] = false; keyPull = false; dropPtrs(); };
  window.addEventListener('blur', leave); window.addEventListener('pagehide', leave);
  document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
  // iPhone: stop the long-press menu, text selection and double-tap zoom on the table
  stage.addEventListener('touchstart', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  const keySide = (e) => (e.code === 'ArrowLeft' || e.code === 'KeyZ' ? 0 : e.code === 'ArrowRight' || e.code === 'KeyM' || e.code === 'Slash' ? 1 : -1);
  const isPullKey = (e) => e.code === 'Space' || e.code === 'ArrowDown';
  window.addEventListener('keydown', (e) => {
    if (phase === 'over' || anyDialog() || e.repeat) return;
    touched = true; SND.music.start();
    if (show) { if (show.t > RULES.SKIP_AFTER && (keySide(e) >= 0 || isPullKey(e) || e.code === 'Enter')) endShow(); return; }
    const s = keySide(e);
    if (s >= 0) { keys[s] = true; setFlippers(); e.preventDefault(); }
    else if (isPullKey(e)) { if (!keyPull) { keyPull = true; pull = 0; pullTick = 0; } e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    const s = keySide(e);
    if (s >= 0) { keys[s] = false; setFlippers(); }
    else if (isPullKey(e) && keyPull) { keyPull = false; if (pull > 0.06) launch(); pull = 0; pullTick = 0; }
  });

  // ---- buttons, How to play, settings ----
  $('againBtn').addEventListener('click', () => { SND.unlock(); SND.tap(); newGame(); });
  // How to play closes on a tap anywhere (the house rule); Settings on a tap on the dim area around it
  $('help').addEventListener('click', () => $('help').close());
  for (const d of [$('settings')]) d.addEventListener('click', (e) => {
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  });
  $('helpBtn').addEventListener('click', () => { SND.tap(); $('help').showModal(); $('help').scrollTop = 0; });
  $('help').addEventListener('close', () => { if (!save.help) { save.help = true; keep(); } });
  $('setBtn').addEventListener('click', () => {
    SND.tap();
    $('optSound').checked = SND.on; $('optMusic').checked = SND.music.on;
    $('settings').showModal();
  });
  $('optSound').addEventListener('change', (e) => { save.sound = e.target.checked; SND.set(save.sound); keep(); if (save.sound) { SND.unlock(); SND.tap(); } });
  $('optMusic').addEventListener('change', (e) => { save.music = e.target.checked; SND.music.set(save.music); keep(); });

  // ---- drawing ----
  const view = {
    T, lit, next: nextArrow, reduced,
    get ball() { return ball; }, get extra() { return frenzy; },
    get pull() { const F = show && show.fr; return F && F.fired < F.n && show.t > F.next - F.every ? Math.min(0.99, (show.t - (F.next - F.every)) / F.every) : pull; }, get t() { return tNow; }, get popups() { return popups; }, get confetti() { return confetti; },
    get banner() { return banner; }, get shown() { return shown; },
    get letters() { return show ? Math.max(0, Math.floor((show.t - 0.6) / (show.final ? 0.2 : 0.3))) : null; },
    get gateOpen() { return !!(ball && ball.inLane && ball.y < 250) || frenzy.some((b) => b.inLane && b.y < 250); },
    get dishOn() { return !!(ball && ball.held && (!show || show.t > 0.5)); },
    get meter() { return !!(ball && phase === 'ready' && P.atRest(T, ball)); },
    get hint() { return phase === 'play' && !show && save.flips < RULES.HINT_FLIPS ? 1 - (save.flips / RULES.HINT_FLIPS) * 0.7 : 0; },
  };
  const draw = () => { if (ready) D.draw(ctx, scale * dpr, view); };

  // ---- the loop: real time, in small fixed steps ----
  let last = 0, acc = 0, manual = false;
  function advance(dt) {
    acc += dt;
    let n = 0;
    while (acc >= PH.DT && n++ < 240) { acc -= PH.DT; tick(PH.DT); }
    if (n >= 240) acc = 0;
  }
  function frame(ts) {
    // the table waits while How to play or Settings is open, so a ball in play is never lost behind a sheet
    if (!manual && ready && !anyDialog()) { const dt = Math.min(0.05, (ts - last) / 1000 || 0); advance(dt); }
    last = ts;
    draw();
    requestAnimationFrame(frame);
  }

  fit(); chips(); newGame();
  D.load().then(() => { ready = true; fit(); });
  requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  // first visit: show How to play once
  if (!save.help && TEST == null && !/[?&]nohelp/.test(location.search)) { try { $('help').showModal(); } catch (e) { /* older browsers: the ? button still works */ } }
  if (TEST === 'sound') setInterval(() => { const el = document.querySelector('.house-wake'); if (el) el.classList.add('on'); else if (window.HOUSE_KIT) window.HOUSE_KIT.showHint(); }, 500);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

  // the house soft tap for buttons that made no sound of their own
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => SND.tap());

  // test hooks (used by the headless checks and the GIF capture)
  window.__pb = {
    T, PH, RULES,
    get state() { return { ready, phase, test: TEST, score, shown, ballsLeft, best: save.best, pull, t: tNow, goals: { ...goals }, arrows: [...arrows], show: show && show.t, flips: T.flippers.map((f) => f.a), save: { ...save },
      frenzy: frenzy.length, fired: show && show.fr ? show.fr.fired : 0,
      ball: ball && { x: ball.x, y: ball.y, vx: ball.vx, vy: ball.vy, inLane: ball.inLane, held: ball.held } }; },
    set manual(v) { manual = !!v; }, advance, draw, fit, goal,
    place(x, y, vx = 0, vy = 0) { if (!ball) ball = P.newBall(T); Object.assign(ball, { x, y, vx, vy, inLane: false, held: false, cool: 0 }); phase = 'play'; },
    launch(v) { pull = v; launch(); pull = 0; }, setScore(n) { score = n; },
    get ptrs() { return ptrs.size; }, stale(side) { ptrs.set(9999, { side, y0: 0 }); setFlippers(); },
  };
})();
