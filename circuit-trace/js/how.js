/* Circuit Trace: the animated how-to (first visit, and the ? button). A little 5x5 board plays
   itself with a pretend finger, one idea per page. */
window.HowTo = (() => {
  const $ = (id) => document.getElementById(id);
  // a real puzzle, made by the generator (one answer, no shortcuts)
  const N = 5, PUZ = 'b..a..c.b.......ad.....cd', SOL = 'bbbaaccbbacaaaacadddccccd';
  const STEPS = [
    'Drag a copper <b>trace</b> from a pad to the pad with the <b>same little letter</b> beside it.',
    'Traces <b>can\'t cross</b>, and <b>every square</b> needs a trace. Fill the board and the power comes on!',
    'Went the wrong way? <b>Drag back</b> to rewind, or <b>tap</b> a trace to clear it.',
    'Stuck? Tap <b>Hint</b> and Chip lays one trace in the right place. Have fun!',
  ];
  let step = 0, run = 0, board = null, p = null, onClose = null;

  function puzzle() {
    const E = YarnEngine, ends = [], NB = E.neighbours(N);
    for (let i = 0; i < N * N; i++) { const c = E.LETTERS.indexOf(PUZ[i]); if (c >= 0) (ends[c] = ends[c] || []).push(i); }
    const sol = ends.map(([a, b], c) => {
      const L = E.LETTERS[c], P = [b], seen = new Set(P);
      while (P[P.length - 1] !== a) { const nx = NB[P[P.length - 1]].find((y) => SOL[y] === L && !seen.has(y)); if (nx === undefined) break; P.push(nx); seen.add(nx); }
      return P;   // from the kitten (second end) to the ball (first end)
    });
    const endAt = new Int8Array(N * N).fill(-1);
    ends.forEach(([a, b], c) => { endAt[a] = c; endAt[b] = c; });
    return { n: N, ends, ball: ends.map((e) => e[1]), kit: ends.map((e) => e[0]), sol, endAt, K: ends.length };
  }

  const wait = (ms, id) => new Promise((res, rej) => setTimeout(() => (id === run ? res() : rej(0)), ms));
  function finger(i, on = true, tap = false) {
    const f = $('finger'), cv = $('howBoard'), st = cv.parentElement.getBoundingClientRect(), r = cv.getBoundingClientRect();
    if (i >= 0) {
      const s = r.width / N;
      f.style.transform = `translate(${r.left - st.left + ((i % N) + 0.5) * s}px, ${r.top - st.top + (((i / N) | 0) + 0.5) * s}px)`;
    }
    f.classList.toggle('on', on);
    if (tap) { f.classList.remove('tap'); void f.offsetWidth; f.classList.add('tap'); }
  }
  async function drawYarn(c, id, speed = 230, upto = 1e9) {
    const Q = p.sol[c];
    finger(Q[0], true); await wait(350, id);
    for (let k = 2; k <= Math.min(Q.length, upto); k++) {
      board.paths[c] = Q.slice(0, k); board.held = c; finger(Q[k - 1]); board.draw();
      await wait(speed, id);
    }
    board.held = -1;
    if (upto >= Q.length) { board.pop(c); board.sparks(Q[Q.length - 1], 3); }
    board.draw();
  }

  async function play(id) {
    for (;;) {
      board.paths = p.ends.map(() => []); board.marks = null; board.power = null; board.powered = false; board.draw(); finger(-1, false);
      await wait(500, id);
      if (step === 0) {
        await drawYarn(0, id);
        finger(-1, false); await wait(1400, id);
      } else if (step === 1) {
        for (const c of [0, 1, 2, 3]) { await drawYarn(c, id, 120); }
        finger(-1, false);
        board.power = { t0: performance.now(), order: [0, 1, 2, 3] }; board.animate();
        for (const c of [0, 1, 2, 3]) board.sparks(p.kit[c], 2);
        await wait(2200, id);
      } else if (step === 2) {
        await drawYarn(2, id, 170, 6);              // too far one way...
        const Q = p.sol[2];
        for (let k = 5; k >= 3; k--) { board.paths[2] = Q.slice(0, k); board.held = 2; finger(Q[k - 1]); board.draw(); await wait(260, id); }
        board.held = -1; finger(Q[2], false); board.draw(); await wait(700, id);
        // ...and a tap rolls it all up
        finger(Q[1], true, true); await wait(260, id);
        board.paths[2] = []; board.draw(); await wait(300, id);
        finger(-1, false); await wait(1100, id);
      } else {
        await drawYarn(0, id, 140);
        finger(-1, false); await wait(500, id);
        const Q = p.sol[3];
        for (let k = 2; k <= Q.length; k++) { board.paths[3] = Q.slice(0, k); board.draw(); await wait(70, id); }
        board.pop(3); board.sparks(Q[Q.length - 1], 4, true);
        await wait(2000, id);
      }
    }
  }

  function show() {
    $('howText').innerHTML = STEPS[step];
    $('howDots').innerHTML = STEPS.map((_, i) => `<i class="${i === step ? 'on' : ''}"></i>`).join('');
    $('howBack').disabled = step === 0;
    $('howNext').textContent = step === STEPS.length - 1 ? 'Let\'s play!' : 'Next';
    const id = ++run;
    play(id).catch(() => {});
  }
  function open(cb) {
    onClose = cb;
    $('how').hidden = false; $('how').scrollTop = 0;   // opens at the top
    if (!board) {
      p = puzzle();
      board = new TraceBoard($('howBoard'));
      board.setPuzzle(p);
    }
    const css = Math.round($('howBoard').getBoundingClientRect().width) || 250;
    board.setPx(css);
    step = 0; show();
    $('howNext').focus();
  }
  function close() { run++; $('how').hidden = true; finger(-1, false); if (onClose) onClose(); }
  document.addEventListener('DOMContentLoaded', () => {});
  $('howNext').addEventListener('click', () => { if (step < STEPS.length - 1) { step++; show(); } else close(); });
  $('howBack').addEventListener('click', () => { if (step > 0) { step--; show(); } });
  // a tap anywhere closes it, on the card or around it; only Back and Next step through (house rule, 2026-12-23)
  $('how').addEventListener('click', (e) => { if (!e.target.closest('button')) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('how').hidden) close(); });
  return { open };
})();
