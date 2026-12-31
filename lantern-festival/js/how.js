/* The animated how-to: six little boards that play out each rule. */
window.HowTo = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const G1 = '.....' + '...#.' + '.....' + '.#...' + '.....';
  const G4 = '.....' + '.....' + '..2..' + '.....' + '.....';
  const G5 = '.....' + '.#...' + '.....' + '...#.' + '.....';
  const G6 = '.....' + '.....' + '..0..' + '.....' + '.....';
  const ring = (r, c) => ({ ring: [r, c] });
  const tag = (r, c, t, col) => ({ tag: [r, c, t, col] });

  // each frame: lamps, dots, joy, and overlays shown from that frame on
  const STEPS = [
    { g: G1, text: '<b>Tap a square</b> to hang a lantern. It shines along its whole row and column, until a wall blocks the light.',
      frames: [{ l: [] }, { l: [[1, 2]] }] },
    { g: G1, text: 'Your goal: <b>light up every square</b>. Walls never need lighting.',
      frames: [{ l: [[1, 2]] }, { l: [[1, 2], [2, 3]] }, { l: [[1, 2], [2, 3], [4, 0]] }, { l: [[1, 2], [2, 3], [4, 0], [3, 4]] }, { l: [[1, 2], [2, 3], [4, 0], [3, 4], [0, 3]], joy: true }] },
    { g: G1, text: 'Two lanterns may <b>not shine on each other</b>. If they do, both turn pink.',
      frames: [{ l: [[2, 1]] }, { l: [[2, 1], [2, 4]] }] },
    { g: G4, text: 'A number only counts the lanterns <b>right next to</b> that wall: up, down, left and right (the dashed squares). This one needs 2.',
      frames: [{ l: [], ov: [ring(1, 2), ring(2, 1), ring(3, 2), ring(2, 3)] }, { l: [[1, 2]] }, { l: [[1, 2], [2, 3]] }, { l: [[1, 2], [2, 3], [4, 4]], ov: [tag(2.95, 3.6, 'not counted', '#fff4dc')] }] },
    { g: G5, text: 'Lanterns anywhere else are <b>free</b>: they just need to light the rest of the board. Walls with no number have no rule at all.',
      frames: [{ l: [[0, 0]] }, { l: [[0, 0], [1, 2]] }, { l: [[0, 0], [1, 2], [2, 3]], ov: [tag(2, 3, 'free!', '#c4ecaa')] }, { l: [[0, 0], [1, 2], [2, 3], [4, 4]], ov: [tag(4, 4, 'free!', '#c4ecaa')] }] },
    { g: G6, text: 'A 0 means no lanterns touching it. <b>Long-press or right-click</b> a square to mark it with a “no lantern” dot. Keep holding and <b>drag</b> to dot more: a drag goes straight along one row or column.',
      frames: [{ l: [] }, { l: [], d: [[1, 2]] }, { l: [], d: [[1, 2], [2, 1], [2, 3], [3, 2]] }, { l: [[0, 2], [2, 0]], d: [[1, 2], [2, 1], [2, 3], [3, 2]] }] },
  ];

  let step = 0, frame = 0, timer = null, board = null, ov = null, onClose = null;
  const $ = (id) => document.getElementById(id);

  function overlayEl(o, n) {
    const g = document.createElementNS(NS, 'g');
    if (o.ring) {
      const [r, c] = o.ring;
      g.innerHTML = `<rect class="ring" x="${c + 0.05}" y="${r + 0.05}" width="0.9" height="0.9" rx="0.22"/>`;
    } else {
      const [r, c, t, col] = o.tag, w = t.length * 0.16 + 0.3, x = c + 0.5, y = r + 0.92;
      g.setAttribute('class', 'tag');
      g.innerHTML = `<rect x="${Math.min(n - w + 0.15, Math.max(-0.15, x - w / 2))}" y="${y}" width="${w}" height="0.4" rx="0.2" fill="${col}"/>` +
        `<text x="${Math.min(n - w / 2 + 0.15, Math.max(w / 2 - 0.15, x))}" y="${y + 0.29}" text-anchor="middle">${t}</text>`;
    }
    return g;
  }

  function show(i) {
    step = i; frame = 0;
    const s = STEPS[i], p = Akari.parse(s.g), svg = $('howBoard');
    board = new LanternBoard(svg, p, { px: 46 });
    ov = document.createElementNS(NS, 'g'); svg.appendChild(ov);
    // in Lantern Manor the lanterns are candles ("hang a lantern" becomes "light a candle")
    $('howText').innerHTML = Art.theme === 'manor' ? s.text.replace(/hang a lantern/g, 'light a candle').replace(/lantern/g, 'candle') : s.text;
    $('howDots').innerHTML = STEPS.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
    $('howBack').disabled = i === 0;
    $('howNext').textContent = i === STEPS.length - 1 ? 'Let’s play!' : 'Next';
    clearTimeout(timer);
    if (LanternBoard.reduced) { frame = s.frames.length - 1; apply(true); return; }
    apply(true);
    loop();
  }

  function apply(instant) {
    const s = STEPS[step], f = s.frames[frame], n = board.p.n;
    const prev = Array.from(board.lamps);
    board.lamps.fill(0); board.dots.fill(0);
    for (const [r, c] of f.l) board.lamps[r * n + c] = 1;
    for (const [r, c] of f.d || []) board.dots[r * n + c] = 1;
    let origin = null;
    for (const [r, c] of f.l) if (!prev[r * n + c]) origin = r * n + c;
    board.joy = !!f.joy;
    board.update(origin, { instant });
    ov.innerHTML = '';
    for (let k = 0; k <= frame; k++) for (const o of s.frames[k].ov || []) ov.appendChild(overlayEl(o, n));
  }

  function loop() {
    const s = STEPS[step];
    timer = setTimeout(() => {
      frame = (frame + 1) % s.frames.length;
      apply(frame === 0);
      loop();
    }, frame === s.frames.length - 1 ? 2200 : 1100);
  }

  function open(cb) {
    onClose = cb;
    $('how').hidden = false;
    show(0);
    $('how').querySelector('.dialog').scrollTop = 0;
    $('howNext').focus();
  }
  function close() {
    clearTimeout(timer);
    $('how').hidden = true;
    if (onClose) onClose();
  }

  document.addEventListener('DOMContentLoaded', () => {
    $('howNext').addEventListener('click', () => (step === STEPS.length - 1 ? close() : show(step + 1)));
    $('howBack').addEventListener('click', () => step > 0 && show(step - 1));
    // a tap anywhere closes it, on the card or around it; only Back and Next step through (house rule, 2026-12-23)
    $('how').addEventListener('click', (e) => { if (!e.target.closest('button')) close(); });
    document.addEventListener('keydown', (e) => {
      if ($('how').hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') $('howNext').click();
      else if (e.key === 'ArrowLeft') $('howBack').click();
    });
  });
  return { open, close, get isOpen() { return !$('how').hidden; } };
})();
