/* The animated how-to: four little pages that play out each rule. */
window.HowTo = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const R5 = 'aabbb' + 'abbcc' + 'addcc' + 'edddc' + 'eeeec';
  const SOL = [[0, 0], [1, 2], [2, 4], [3, 1], [4, 3]];
  const RED = '#ff7f8f';
  const band = (r, c, w, h) => `<rect x="${c + 0.05}" y="${r + 0.05}" width="${w - 0.1}" height="${h - 0.1}" rx="0.18" fill="none" stroke="${RED}" stroke-width="0.11"/>`;
  const rows5 = ['aabbb', 'abbcc', 'addcc', 'edddc', 'eeeec'];
  const crosses = (r0, c0) => {
    let s = '';
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const r = r0 + dr, c = c0 + dc;
      s += `<rect x="${c + 0.07}" y="${r + 0.07}" width="0.86" height="0.86" rx="0.14" fill="#ffffff" opacity=".6"/><path d="M${c + 0.37} ${r + 0.37}l0.26 0.26m0 -0.26l-0.26 0.26" stroke="#e8576b" stroke-width="0.075" stroke-linecap="round"/>`;
    }
    return s;
  };
  const hand = (r, c) => `<g transform="translate(${c + 0.55} ${r + 0.55})"><path d="M0 0 L0.08 0.52 L0.2 0.4 L0.32 0.62 L0.43 0.56 L0.31 0.34 L0.49 0.31 Z" fill="#fff" stroke="#7a4e32" stroke-width="0.045" stroke-linejoin="round"/></g>`;

  const STEPS = [
    { text: 'Place <b>one star</b> in every <b>row</b>, every <b>column</b> and every <b>colour patch</b> (the wooden frames show where each patch ends). The lights along the top and left light up as each column and row gets its star.',
      frames: [{ ov: band(2, 0, 5, 1) }, { s: [[2, 4]], ov: band(2, 0, 5, 1) },
        { s: [[2, 4]], ov: band(0, 1, 1, 5) }, { s: [[2, 4], [3, 1]], ov: band(0, 1, 1, 5) },
        { s: [[2, 4], [3, 1]], ov: () => Art.regionOutline(rows5, 'b', RED, 0.11) }, { s: [[2, 4], [3, 1], [1, 2]], ov: () => Art.regionOutline(rows5, 'b', RED, 0.11) }] },
    { text: 'Stars <b>never touch</b>, not even corner to corner. If two touch, they both turn pink and tilt.',
      frames: [{ s: [[2, 2]] }, { s: [[2, 2]], ov: crosses(2, 2) }, { s: [[2, 2], [3, 3]] }] },
    { text: 'Not sure yet? <b>Long-press</b> a square (or right-click) for a little dot that means “no star here”. Keep holding and <b>drag</b> to dot more: a drag goes straight along one row or column.',
      frames: [{ s: [[0, 0]] }, { s: [[0, 0]], d: [[0, 1]], ov: hand(0, 1) }, { s: [[0, 0]], d: [[0, 1], [1, 0]], ov: hand(1, 0) }, { s: [[0, 0]], d: [[0, 1], [1, 0], [1, 1]], ov: hand(1, 1) }] },
    { text: 'Fill every row, column and patch and the whole window <b>glows warm</b>! (Big 10×10 windows need <b>two</b> of each.) Stuck? Tap <b><i data-hi="hint"></i> Hint</b>.',
      frames: [{ s: SOL.slice(0, 2) }, { s: SOL.slice(0, 4) }, { s: SOL, joy: true }] },
  ];

  let step = 0, frame = 0, timer = null, board = null, ov = null, onClose = null;
  const $ = (id) => document.getElementById(id);

  function show(i) {
    step = i; frame = 0;
    const p = StarEngine.parse(R5), svg = $('howBoard');
    board = new StarBoard(svg, p, { px: 46 });
    ov = document.createElementNS(NS, 'g'); svg.insertBefore(ov, svg.querySelector('.marks'));
    $('howText').innerHTML = STEPS[i].text;
    $('howDots').innerHTML = STEPS.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
    $('howBack').disabled = i === 0;
    $('howNext').textContent = i === STEPS.length - 1 ? 'Let’s play!' : 'Next';
    paint(true);
    clearInterval(timer);
    timer = setInterval(() => {
      const fr = STEPS[step].frames;
      frame = frame + 1 >= fr.length + 1 ? 0 : frame + 1;   // one extra beat on the last frame
      if (frame < fr.length) paint(frame === 0);
    }, StarBoard.reduced ? 1800 : 1150);
  }
  function paint(instant) {
    const f = STEPS[step].frames[StarBoard.reduced ? STEPS[step].frames.length - 1 : frame], n = 5;
    board.stars.fill(0); board.dots.fill(0);
    (f.s || []).forEach(([r, c]) => (board.stars[r * n + c] = 1));
    (f.d || []).forEach(([r, c]) => (board.dots[r * n + c] = 1));
    board.joy = !!f.joy;
    board.setGlow(!!f.joy, { instant, step: 70 });
    if (instant) board.cellEl.forEach((g) => (g._st = null));
    board.update({ instant });
    ov.innerHTML = typeof f.ov === 'function' ? f.ov() : f.ov || '';
  }

  function open(cb) {
    onClose = cb;
    $('how').hidden = false;
    show(0);
    $('how').querySelector('.dialog').scrollTop = 0;
    $('howNext').focus();
  }
  function close() {
    clearInterval(timer); timer = null;
    $('how').hidden = true;
    if (onClose) onClose();
  }
  $('howNext').addEventListener('click', () => (step === STEPS.length - 1 ? close() : show(step + 1)));
  $('howBack').addEventListener('click', () => step > 0 && show(step - 1));
  // a tap anywhere closes it, the card included; only Back and Next step through it
  $('how').addEventListener('click', (e) => { if (!e.target.closest('#howBack, #howNext')) close(); });
  document.addEventListener('keydown', (e) => {
    if ($('how').hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') $('howNext').click();
    else if (e.key === 'ArrowLeft') $('howBack').click();
  });
  return { open, close };
})();
