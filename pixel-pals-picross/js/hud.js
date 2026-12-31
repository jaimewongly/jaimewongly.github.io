// The page parts around the canvas (house frame, play bars, sheets and the win card).
// The canvas scenes call HUD to show the right parts and to learn how much room is left for the board.
const HUD = (() => {
  const $ = (id) => document.getElementById(id);
  const ICON = (n) => (window.HOUSE_ICONS ? HOUSE_ICONS.svg(n) : '');
  const MUTED = '<svg class="hi" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.2h3.4L12 5.4v13.2l-4.6-3.8H4Z" fill="#fffaf3" stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M15.4 9.4l5 5M20.4 9.4l-5 5" fill="none" stroke="#7a4e32" stroke-width="1.6" stroke-linecap="round"/></svg>';
  let scene = null;   // the Play scene while a puzzle is open

  // ---------- sizes the scenes lay out around ----------
  const rect = (el) => el.getBoundingClientRect();
  function topBottom() {
    const bar = $('bar');
    return Math.ceil(rect(bar.hidden ? document.querySelector('#top .hf') : bar).bottom);
  }
  function footTop() { return $('foot').hidden ? window.innerHeight : Math.floor(rect($('foot')).top); }

  // ---------- header buttons ----------
  function soundIcon() {
    $('sound-btn').innerHTML = Sfx.muted ? MUTED : ICON('sound');
    $('sound-btn').setAttribute('aria-label', Sfx.muted ? 'Sound is off' : 'Sound is on');
    $('opt-sound').checked = !Sfx.muted;
  }
  function setMuted(m) { Sfx.setMuted(m); soundIcon(); if (!m) Sfx.click(); }

  function restartActive() {
    if (!window.game) return;
    window.game.scene.getScenes(true).forEach((s) => s.scene.restart(s.restartData ? s.restartData() : undefined));
  }

  function buildBackgrounds() {
    const box = $('bgs');
    box.innerHTML = '';
    BACKGROUNDS.forEach((b) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = b.name;
      btn.setAttribute('aria-pressed', String(b === currentBackground()));
      btn.addEventListener('click', () => {
        localStorage.setItem(BG_KEY, b.id);
        buildBackgrounds();
        restartActive();
      });
      box.appendChild(btn);
    });
  }

  // ---------- How to play: a tiny heart puzzle fills its middle row ----------
  const DEMO = { timer: 0 };
  function demoSVG() {
    const p = PUZZLES.find((q) => q.id === 'heart') || PUZZLES[0];
    const R = p.rows.length, C = p.rows[0].length, cell = 20, lw = 34, th = 26;
    const sol = p.rows.map((row) => [...row].map((ch) => ch !== '.'));
    const rows = sol.map(clueOf), cols = [...Array(C)].map((_, c) => clueOf(sol.map((r) => r[c])));
    const W = lw + C * cell, H = th + R * cell;
    let s = `<svg viewBox="-4 -4 ${W + 8} ${H + 8}">`;
    s += `<rect x="0" y="${th + 2 * cell}" width="${W}" height="${cell}" fill="#fff1c9"/>`;
    rows.forEach((cl, r) => cl.slice().reverse().forEach((v, i) => s += `<text class="clue${r === 2 ? ' mid' : ''}" x="${lw - 7 - i * 11}" y="${th + r * cell + 14.5}" text-anchor="end" font-size="13" font-weight="600" fill="#5a4636">${v}</text>`));
    cols.forEach((cl, c) => s += `<text class="clue" x="${lw + c * cell + cell / 2}" y="${th - 8}" text-anchor="middle" font-size="13" font-weight="600" fill="#5a4636">${cl.join(' ')}</text>`);
    s += `<rect x="${lw}" y="${th}" width="${C * cell}" height="${R * cell}" fill="#fffaf0"/>`;
    // art: the same chunky cocoa tile as the board (outline, flat face, darker ledge), one group per square
    for (let c = 0; c < C; c++) { const x = lw + c * cell + 1.5, y = th + 2 * cell + 1.5, w = cell - 3;
      s += `<g class="dc" data-c="${c}" x="${x}"><rect x="${x}" y="${y}" width="${w}" height="${w}" rx="4" fill="#5a3823"/><rect x="${x + 1.6}" y="${y + 1.6}" width="${w - 3.2}" height="${w - 5.4}" rx="2.6" fill="#9a6a48"/></g>`; }
    for (let i = 1; i < C; i++) s += `<line x1="${lw + i * cell}" y1="${th}" x2="${lw + i * cell}" y2="${H}" stroke="#eadccb"/>`;
    for (let i = 1; i < R; i++) s += `<line x1="${lw}" y1="${th + i * cell}" x2="${W}" y2="${th + i * cell}" stroke="#eadccb"/>`;
    s += `<rect x="${lw}" y="${th}" width="${C * cell}" height="${R * cell}" fill="none" stroke="#7a4e32" stroke-width="2" rx="2"/>`;
    s += `<rect class="dring" x="${lw + 2}" y="${th + 2 * cell + 2}" width="${cell - 4}" height="${cell - 4}" rx="3"/>`;
    return s + '</svg>';
  }
  function startDemo() {
    stopDemo();
    const box = $('demo');
    box.innerHTML = demoSVG();
    const cells = [...box.querySelectorAll('.dc')], ring = box.querySelector('.dring'), mid = box.querySelector('.clue.mid');
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { cells.forEach((c) => c.classList.add('on')); mid.classList.add('done'); return; }
    let t = 0;
    const tick = () => {
      // 0-1: pause, 2-6: fill one square a beat, 7: the 5 goes pale, 10: start over
      const k = t % 11;
      if (k === 0) { cells.forEach((c) => c.classList.remove('on')); mid.classList.remove('done'); }
      if (k >= 1 && k <= 5) {
        const c = cells[k - 1];
        c.classList.add('on');
        ring.setAttribute('x', +c.getAttribute('x') + 0.5);
        ring.classList.remove('go'); void ring.getBBox(); ring.classList.add('go');
      }
      if (k === 6) mid.classList.add('done');
      t++;
    };
    tick();
    DEMO.timer = setInterval(tick, 480);
  }
  function stopDemo() { clearInterval(DEMO.timer); DEMO.timer = 0; }
  function openHelp() {
    const d = $('help');
    if (d.open) return;
    startDemo();
    d.showModal(); d.scrollTop = 0;
  }

  // ---------- play bars ----------
  let clearArmed = 0;
  function showPlay(s, { title, size, solvedView }) {
    scene = s;
    $('bar').hidden = false;
    $('which-name').textContent = title;
    $('which-size').textContent = size;
    $('foot').hidden = !!solvedView;
    $('oops').hidden = !!solvedView;
    setOops(s.mistakes, false);
    setTool(s.tool);
    setTip('');
    disarmClear();
  }
  function showSelect() {
    scene = null;
    $('bar').hidden = true;
    $('foot').hidden = true;
    hideWin();
  }
  function setTitle(t) { $('which-name').textContent = t; }
  function setOops(n, bump) {
    const o = $('oops');
    $('oops-text').textContent = n ? `${n} oops` : 'no oops';
    o.classList.remove('bad');   // just information now: no red once there's an oops (2026-12-30)
    if (bump) { o.classList.remove('bump'); void o.offsetWidth; o.classList.add('bump'); }
  }
  function setTool(tool) {
    $('fill-btn').setAttribute('aria-pressed', String(tool === 'fill'));
    $('mark-btn').setAttribute('aria-pressed', String(tool === 'mark'));
  }
  function setTip(text) {
    const t = $('tip');
    t.innerHTML = '';
    if (text) { const s = document.createElement('span'); s.textContent = text; t.appendChild(s); }
  }
  function hideFoot() { $('foot').hidden = true; $('oops').hidden = true; }
  function nudge(id) { const b = $(id); b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); }
  function disarmClear() { clearTimeout(clearArmed); clearArmed = 0; const b = $('clear-btn'); b.innerHTML = '<i data-hi="restart"></i> Restart'; b.classList.remove('warn'); }   // the house Restart (it was Clear: consistency pass 2026-12-30)

  // ---------- the win card ----------
  function palSVG(p) {
    const C = p.rows[0].length, R = p.rows.length;
    let s = `<svg viewBox="0 0 ${C} ${R}" shape-rendering="crispEdges">`;
    p.rows.forEach((row, r) => [...row].forEach((ch, c) => {
      if (ch !== '.') s += `<rect x="${c}" y="${r}" width="1.02" height="1.02" fill="${p.palette[ch]}"/>`;
    }));
    return s + '</svg>';
  }
  function showWin(p, mistakes, next, { onNext, onAdmire }) {
    $('win-pal').innerHTML = palSVG(p);
    $('win-t').textContent = p.name + '!';
    $('win-s').textContent = p.caption;
    const pr = $('win-p');
    pr.innerHTML = `${ICON('heart')} Solved it!`;   // the same happy line for every solve (Jaime, 2026-12-30)
    pr.classList.remove('meh');
    $('next-btn').textContent = next === null ? 'All done!' : 'Next puzzle';
    $('win-all-done').hidden = !PUZZLES.every((q) => Store.isSolved(q.id));
    $('next-btn').onclick = () => { hideWin(); onNext(); };
    $('admire-btn').onclick = () => { hideWin(); onAdmire(); };
    // restart the animations each time
    const card = document.querySelector('.win-card');
    card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
    $('win').hidden = false;
    $('next-btn').focus({ preventScroll: true });
  }
  function hideWin() { $('win').hidden = true; }

  // ---------- wiring ----------
  function init() {
    soundIcon();
    buildBackgrounds();
    $('help-btn').addEventListener('click', openHelp);
    $('help').addEventListener('close', () => { stopDemo(); localStorage.setItem('pixelpals.helpSeen', '1'); });
    $('settings-btn').addEventListener('click', () => { buildBackgrounds(); soundIcon(); $('settings').showModal(); });
    $('sound-btn').addEventListener('click', () => setMuted(!Sfx.muted));
    $('opt-sound').addEventListener('change', (e) => setMuted(!e.target.checked));
    let resetArmed = 0;
    $('reset-btn').addEventListener('click', () => {
      const b = $('reset-btn');
      if (!resetArmed) {
        b.textContent = 'Tap again to reset'; b.classList.add('warn');
        resetArmed = setTimeout(() => { resetArmed = 0; b.textContent = 'Reset progress'; b.classList.remove('warn'); }, 2600);
        return;
      }
      clearTimeout(resetArmed); resetArmed = 0;
      b.textContent = 'Reset progress'; b.classList.remove('warn');
      Store.resetAll();
      $('settings').close();
      if (window.game) { window.game.scene.getScenes(true).forEach((s) => s.scene.stop()); window.game.scene.start('Select'); }
    });
    // a tap on the dimmed backdrop closes a sheet
    // How to play closes on a tap anywhere (the sheet itself too); Settings only from outside it
    $('help').addEventListener('click', () => { if ($('help').open) $('help').close(); });
    $('settings').addEventListener('click', (e) => { if (e.target === $('settings')) $('settings').close(); });

    $('back-btn').addEventListener('click', () => scene && scene.goBack());
    $('fill-btn').addEventListener('click', () => scene && scene.setTool('fill'));
    $('mark-btn').addEventListener('click', () => scene && scene.setTool('mark'));
    $('undo-btn').addEventListener('click', () => scene && scene.doUndo());
    $('hint-btn').addEventListener('click', () => scene && scene.hint());
    $('clear-btn').addEventListener('click', () => {
      if (!scene) return;
      if (!clearArmed) {
        const b = $('clear-btn');
        b.textContent = 'Sure?'; b.classList.add('warn');
        clearArmed = setTimeout(disarmClear, 2400);
        return;
      }
      disarmClear();
      scene.restartPuzzle();
    });

    // page buttons make the same soft tap as the canvas ones
    if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => Sfx.click());
    if (!localStorage.getItem('pixelpals.helpSeen')) setTimeout(openHelp, 400);
  }

  // the page parts work from the start, before the canvas game has loaded
  init();

  return { init, topBottom, footTop, showPlay, showSelect, setTitle, setOops, setTool, setTip, hideFoot, nudge, showWin, hideWin, restartActive };
})();
