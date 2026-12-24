/* How to play: four little animated pages made from the real cards. */
window.HowTo = (() => {
  const $ = (id) => document.getElementById(id);
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const W = 56, Hc = W * 1.4, STEP = 21;
  let deck, step = 0, timer = null, onClose = null, frames = [], fk = 0;

  // a card on the little stage; returns a mover
  function put(stage, c, x, y, z = 1) {
    const el = document.createElement('div');
    el.className = 'card'; el.style.setProperty('--cw', W + 'px'); el.style.width = W + 'px'; el.style.height = Hc + 'px';
    el.innerHTML = c === 'back' ? Art.back(deck) : Art.card(c, deck);
    el.style.zIndex = z; el.style.transition = 'none'; el.style.transform = `translate(${x}px, ${y}px)`;
    stage.appendChild(el);
    return { el, to(nx, ny, z2) { el.style.transition = ''; if (z2) el.style.zIndex = z2; el.style.transform = `translate(${nx}px, ${ny}px)`; }, at(nx, ny) { el.style.transition = 'none'; el.style.transform = `translate(${nx}px, ${ny}px)`; } };
  }
  const C = (suit, rank) => ({ suit, rank });

  const PAGES = [
    { text: 'Move a card onto one that is <b>exactly one higher</b>, in any suit. Here the 8 goes on the 9.',
      make(st) {
        const a = put(st, C('hearts', 9), 90, 30), b0 = put(st, 'back', 240, 20), b = put(st, C('spades', 8), 240, 20 + 9);
        a; b0;
        return [() => b.at(240, 29), () => b.to(90, 30 + STEP, 5), () => {}];
      } },
    { text: 'Cards of the <b>same suit, in order</b>, move together as one run.',
      make(st) {
        put(st, C('spades', 10), 80, 22);
        put(st, 'back', 250, 14);
        const run = [9, 8, 7].map((r, k) => put(st, C('spades', r), 250, 22 + k * STEP, 3 + k));
        return [() => run.forEach((m, k) => m.at(250, 22 + k * STEP)), () => run.forEach((m, k) => m.to(80, 22 + (k + 1) * STEP, 5 + k)), () => {}];
      } },
    { text: 'Build a whole run from <b>King down to Ace</b> in one suit and it flies home. Bring all <b>8 runs</b> home to win!',
      make(st) {
        const run = Array.from({ length: 13 }, (_, k) => put(st, C('hearts', 13 - k), 150, 10 + k * 9.2, 2 + k));
        return [() => run.forEach((m, k) => { m.el.style.opacity = 1; m.at(150, 10 + k * 9.2); }),
          () => run.slice().reverse().forEach((m, k) => setTimeout(() => m.to(14, 116, 40 + k), reduced ? 0 : k * 40)),
          () => {}];
      } },
    { text: 'Out of moves? Tap the <b>stock</b> to deal a new row (each column needs a card first). Tap a card to send it to its best spot, or drag it. <b>Undo</b> and <b>Hint</b> <span class="ic">' + Art.icon('hint') + '</span> are always there.',
      make(st) {
        const xs = [20, 88, 156, 224, 292];
        xs.forEach((x, k) => put(st, C(Art.SUITS[k % 2 ? 1 : 0], 13 - k * 2), x, 14));
        const row = xs.map(() => put(st, 'back', 300, 118, 20));
        row.forEach((m) => m.el.querySelector('svg'));
        const cards = [C('hearts', 4), C('spades', 9), C('hearts', 12), C('spades', 2), C('hearts', 6)];
        return [() => row.forEach((m) => { m.el.innerHTML = Art.back(deck); m.at(300, 118); }),
          () => row.forEach((m, k) => setTimeout(() => { m.el.innerHTML = Art.card(cards[k], deck); m.to(xs[k], 14 + STEP, 30 + k); }, reduced ? 0 : k * 90)),
          () => {}];
      } },
  ];

  function show(i) {
    step = i; fk = 0;
    const st = $('howStage'); st.innerHTML = '';
    frames = PAGES[i].make(st);
    $('howText').innerHTML = PAGES[i].text;
    $('howDots').innerHTML = PAGES.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
    $('howBack').disabled = i === 0;
    $('howNext').textContent = i === PAGES.length - 1 ? 'Let’s play!' : 'Next';
    frames[0]();
    clearInterval(timer);
    if (reduced) { frames.forEach((f, k) => k && f()); return; }
    timer = setInterval(() => { fk = (fk + 1) % frames.length; frames[fk](); }, 1300);
  }
  function open(d, cb) {
    deck = d; onClose = cb; $('how').hidden = false; show(0);
    $('howNext').focus({ preventScroll: true });
    $('how').querySelector('.dialog').scrollTop = 0;   // opens at the top, title first
  }
  function close() { clearInterval(timer); timer = null; $('how').hidden = true; if (onClose) onClose(); }
  $('howNext').addEventListener('click', () => (step === PAGES.length - 1 ? close() : show(step + 1)));
  $('howBack').addEventListener('click', () => step > 0 && show(step - 1));
  // a tap anywhere closes it (Jaime, 2026-12-23): the backdrop or the sheet itself; only Back and Next do their own thing
  $('how').addEventListener('click', (e) => { if (!e.target.closest('button')) close(); });
  document.addEventListener('keydown', (e) => {
    if ($('how').hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') $('howNext').click();
    else if (e.key === 'ArrowLeft') $('howBack').click();
  });
  return { open, close };
})();
