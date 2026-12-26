// Toot Toot Rally: AIRBORNE JUMPS, a game feature any track can use (Jaime: "fly off a ledge, you're airborne for some
// time, you come back down"). A track lists its launch spots in T.jumps = [{ seg, power, big, when }]: drive over that road
// piece and the kart flies up (power: world units a second, upwards; when: an optional test, e.g. only while a drawbridge is up,
// and power may be a function too). Gravity pulls it back down until it meets the road
// again, wherever the road is by then (a ledge, a ramp, a gap or a big drop), so nobody ever falls off the world: the
// road is always under you. A track can also mark road pieces s.gap = true (a gap between two branches): a kart that
// somehow rolls onto a gap on the ground is popped straight back up, so it always sails over.
// In the air: almost no steering grip (a little air control), no off-road slow-down, jellies and critters pass under you.
// The shadow stays on the road and shrinks as you go up. The camera swoops up and back a little so you see the flight,
// then settles after a happy landing bounce, a dust puff and a soft thump. The friends jump too (the same code).
// game.js calls: JUMPS.setTrack(T), JUMPS.step(k, T, dt) after each kart moves, JUMPS.grip(k), JUMPS.h(k), JUMPS.view(k).
// A track may set T.gravity (world units/s/s) for floatier hops: Starry Moon Run uses low moon gravity.
window.JUMPS = (() => {
  "use strict";
  const K = {
    g: 4200,          // gravity (world units a second, a second)
    air: 0.3,         // steering grip in the air (a little air control)
    minV: 0.35,       // a launch at any speed: at least this much of the power
    land: 0.38,       // the landing bounce (s)
    camBack: 600,     // how far the camera may pull back for a flight (world units, over camDepth)
    camLag: 0.25, lagMax: 260,   // the camera rises a little less than the kart (so you see it go up)
    camT: 0.18, camOut: 0.45,   // camera easing in and out (s)
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  let T = null, bySeg = new Map();
  const view = { lift: 0, back: 0, h: 0, hs: 0, dip: 0 };
  function setTrack(tr) {
    T = tr; bySeg = new Map();
    for (const j of (tr && tr.jumps) || []) bySeg.set(((j.seg % tr.N) + tr.N) % tr.N, j);
    view.lift = view.back = view.h = view.hs = view.dip = 0;
  }
  const has = () => !!(T && (bySeg.size || T.gaps));   // T.gaps: the track has s.gap road pieces
  function roadY(tr, z) {
    const s = tr.at(z), p = (((z % tr.SEG) + tr.SEG) % tr.SEG) / tr.SEG;
    return s.p1.world.y + (s.p2.world.y - s.p1.world.y) * p;
  }
  const h = (k) => (k && k.air ? Math.max(0, k.air.wy - roadY(T, k.z)) : 0);
  const grip = (k) => (k && k.air ? K.air : 1);
  function launch(k, j, max, tr) {
    const f = clamp(Math.abs(k.speed) / max, K.minV, 1.15);
    k.air = { wy: roadY(tr, k.z), vy: (typeof j.power === "function" ? j.power() : j.power) * (0.55 + 0.45 * f), t: 0, big: !!j.big };
    k.landT = null;
    if (k.isPlayer && window.SND && SND.whee) SND.whee(!!j.big);
  }
  // one step for one kart (after it moved this step)
  function step(k, tr, dt, max) {
    if (tr !== T) setTrack(tr);
    if (!has()) { k.air = null; return; }
    const cur = Math.floor((((k.z % tr.LEN) + tr.LEN) % tr.LEN) / tr.SEG);
    if (k.landT != null) { k.landT += dt; if (k.landT > 1) k.landT = null; }
    if (!k.air) {
      if (k.jSeg != null && k.speed > 0) {   // every road piece crossed since the last step
        let i = k.jSeg, n = 0;
        while (i !== cur && n++ < 10) { i = (i + 1) % tr.N; const j = bySeg.get(i); if (j && (!j.when || j.when())) { launch(k, j, max, tr); break; } }
      }
      if (!k.air && tr.segs[cur].gap) launch(k, { power: 900 }, max, tr);   // rolled onto a gap: hop on over
    } else {
      const a = k.air;
      a.t += dt; a.vy -= ((T && T.gravity) || K.g) * dt; a.wy += a.vy * dt;
      const ry = roadY(tr, k.z);
      if (tr.segs[cur].gap && a.wy < ry) { a.wy = ry; a.vy = Math.max(a.vy, 900); }   // a slowpoke over a gap: bounce on across
      if ((a.wy <= ry && a.vy <= 0 && !tr.segs[cur].gap) || a.t > 6) {   // touch down
        const hard = clamp(-a.vy / 3200, 0.25, 1);
        k.air = null; k.landT = 0; k.landHard = hard;
        if (k.isPlayer) { view.dip = hard; if (window.SND && SND.land) SND.land(hard); if (step.onLand) step.onLand(k, hard); }
      }
    }
    k.jSeg = cur;
    if (k.isPlayer) {   // the camera: eased, so a flight swoops and a landing settles
      const hh = h(k);
      view.h = hh;
      view.hs += (hh - view.hs) * (1 - Math.exp(-dt / (hh > view.hs ? K.camT : K.camOut)));
      view.back = Math.min(K.camBack, view.hs * 1.5);
      view.lift = hh - Math.min(K.lagMax, Math.min(hh, view.hs) * K.camLag) - view.dip * 70;
      view.dip = Math.max(0, view.dip - dt * 3.5);
    }
  }
  // the landing bounce and a little stretch in the air: [scaleX, scaleY, lift as a share of the kart's height]
  function pose(k) {
    if (k.air) return [0.97, 1.05, 0];
    if (k.landT == null || k.landT > K.land) return null;
    const q = k.landT / K.land, hard = k.landHard || 0.5;
    if (q < 0.3) { const s = Math.sin(q / 0.3 * Math.PI) * hard; return [1 + 0.22 * s, 1 - 0.2 * s, 0]; }
    const r = (q - 0.3) / 0.7; return [1, 1, Math.sin(r * Math.PI) * 0.12 * hard];
  }
  // should two karts nudge each other? not if one is flying over the other
  const apart = (p, q) => Math.abs(h(p) - h(q)) > 260;
  return { K, setTrack, step, grip, h, pose, apart, view: (k) => (k && k.isPlayer ? view : null), roadY: (z) => (T ? roadY(T, z) : 0), has };
})();
