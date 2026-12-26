// Toot Toot Rally card pictures (racer/tools/card_shots.py drives this): puts the camera at one spot of one track with
// nobody else on the road and the player's own kart hidden, ready for a screenshot. CARD_SHOT(id, frac, x, opts)
// frac: how far round the lap (0..1 of the track's pieces), x: across the road (-1..1), o.raise: the camera this many times higher than the driver's.
window.CARD_SHOT = (id, frac, x, o) => {
  o = o || {};
  const R = window.__racer;
  R.manual = true; R.auto = true;
  R.track(id); R.start();
  let n = 0; while (R.state === "count" && n++ < 400) R.steps(1);
  const T = R.T, p = R.player(), SEG = R.SEG;
  const ks = R.karts(); ks.splice(0, ks.length, p);   // an empty road
  const blank = document.createElement("canvas"); blank.width = blank.height = 1;
  p.views = [[blank], [blank], [blank]];   // and no kart of your own in the way
  R.shots().length = 0;
  T.parcels.forEach((q) => { q.gone = 999; q.pop = 0; }); T.sweets.forEach((w) => { w.taken = true; w.back = 0; w.popT = 0; });   // a clear road: no item boxes or treasures
  const z = ((frac % 1) * T.N + 0.5) * SEG;
  const d = (((z - T.START * SEG) % T.LEN) + T.LEN) % T.LEN;
  for (let i = 0; i < (o.settle || 90); i++) {
    p.z = z; p.d = d; p.x = x; p.speed = Math.max(p.speed, 0.4 * R.K.max); p.drift.on = false; p.boostT = 0; p.hit = null; p.word = null; p.lean = 0; p.bumpT = 0;
    p.air = null; if (p.jump) p.jump = null;
    R.steps(1);
  }
  p.z = z; p.d = d; p.x = x; p.boostT = 0; p.drift.on = false; p.hit = null; p.word = null;
  const camH = R.K.camH; if (o.raise) R.K.camH = camH * o.raise;   // a higher camera for this one picture (the road a little below)
  try { R.steps(0); } finally { R.K.camH = camH; }
  return { id, N: T.N, seg: Math.floor(z / SEG), state: R.state };
};
