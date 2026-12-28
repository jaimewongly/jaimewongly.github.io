// Toot Toot Rally: SOUND CHECK (a test tool; loaded only by sound-check.html, before the game's own sound.js/music.js).
// The house loudness standard (arcade-handbook style-guide "Sound and volume"): the sound heard most about -32, wins and
// fanfares at most ~11 dB above it, peaks under -1 dBFS. Loudness = the loudest 100 ms, K-weighted (BS.1770 filters),
// measured exactly like sound-lab/tools/volume-check: AudioContext is a stand-in OfflineAudioContext whose clock we move
// by hand, so every sound plays in its own slot of one silent render. The tunes are rendered through the game's own
// MUSIC.render(offline, plan) (the same house chain the game uses).
(function () {
  "use strict";
  const SR = 48000, SLOT = 4;
  let SECONDS = 400;
  window.__vt = 0; window.__acs = [];
  class FakeAC extends OfflineAudioContext {
    constructor() { super(2, SR * SECONDS, SR); window.__acs.push(this); }
    get currentTime() { return window.__vt; }
    get state() { return "running"; }
    resume() { return Promise.resolve(); }
    suspend() { return Promise.resolve(); }
    close() { return Promise.resolve(); }
  }
  window.AudioContext = window.webkitAudioContext = FakeAC;

  function kw(x) {   // BS.1770 K-weighting at 48 kHz
    const y = new Float32Array(x.length);
    let a1 = -1.69065929318241, a2 = 0.73248077421585, b0 = 1.53512485958697, b1 = -2.69169618940638, b2 = 1.19839281085285;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
    a1 = -1.99004745483398; a2 = 0.99007225036621; x1 = x2 = y1 = y2 = 0;
    for (let i = 0; i < y.length; i++) { const xi = y[i]; const v = xi - 2 * x1 + x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = xi; y2 = y1; y1 = v; y[i] = v; }
    return y;
  }
  // peak (dBFS), loudest 100 ms and the average (both K-weighted) of a stretch of a stereo render
  function measure(ch, s, n) {
    let peak = 0; const k = [];
    for (let c = 0; c < 2; c++) { const seg = ch[c].subarray(s, s + n); for (let i = 0; i < seg.length; i++) { const a = Math.abs(seg[i]); if (a > peak) peak = a; } k.push(kw(seg)); }
    const W = Math.floor(0.1 * SR), sq = (i) => k[0][i] * k[0][i] + k[1][i] * k[1][i];
    let acc = 0, best = 0, all = 0; const L = k[0].length;
    for (let i = 0; i < W && i < L; i++) acc += sq(i);
    for (let i = W; i < L; i++) { if (acc > best) best = acc; all += sq(i); acc += sq(i) - sq(i - W); }
    const db = (p) => (p > 0 ? -0.691 + 10 * Math.log10(p) : -120);
    return { peak: +(20 * Math.log10(peak || 1e-9)).toFixed(1), loud: +db(best / W).toFixed(1), avg: +db(all / Math.max(1, L - W)).toFixed(1) };
  }
  // [name, tag, call, slots]. main: the sound heard most (a treasure pickup); big: wins and fanfares; bed: the engine
  const EVENTS = [
    ["sweet", "main", () => SND.sweet()], ["star1", "other", () => SND.star(1)], ["star3", "big", () => SND.star(3)],
    ["count", "other", () => SND.count(1)], ["countGo", "other", () => SND.count(0)], ["boost1", "other", () => SND.boost(1)], ["boost3", "big", () => SND.boost(3)],
    ["pad", "other", () => SND.pad()], ["whistle", "other", () => SND.whistle()], ["plink3", "other", () => SND.plink(3)], ["hop", "other", () => SND.hop()],
    ["whee", "other", () => SND.whee(false)], ["wheeBig", "big", () => SND.whee(true)], ["beetle", "other", () => SND.beetle()], ["land", "other", () => SND.land(0)], ["landHard", "other", () => SND.land(1)],
    ["parcel", "other", () => SND.parcel()], ["parcelTaken", "other", () => SND.parcelTaken()], ["throwIt", "other", () => SND.throwIt()], ["splat", "other", () => SND.splat()],
    ["boing", "other", () => SND.boing()], ["fizzLaunch", "other", () => SND.fizzLaunch()], ["pop", "other", () => SND.pop()], ["squeak", "other", () => SND.squeak()],
    ["yawn", "other", () => SND.yawn()], ["wake", "other", () => SND.wake()], ["giggle", "other", () => SND.giggle()], ["bump", "other", () => SND.bump()], ["beep", "other", () => SND.beep()],
    ["ding", "other", () => SND.ding()], ["horn", "other", () => SND.horn()], ["lap", "big", () => SND.lap()], ["fanfare", "big", () => SND.fanfare(), 2], ["tick", "other", () => SND.tick()],
    ["rollTick", "other", () => SND.rollTick(3)], ["itemGet", "other", () => SND.itemGet()], ["whoosh", "other", () => SND.whoosh(0.7)], ["gotcha", "big", () => SND.gotcha()],
    ["duckBlock", "other", () => SND.duckBlock()], ["confettiHit", "other", () => SND.confettiHit()], ["seedRattle", "other", () => SND.seedRattle()],   // [hamster]
    ...["pie", "fizz", "jelly", "whistle", "tailwind", "sleepy", "popper", "duck"].map((k) => ["launch:" + k, "other", () => SND.launch(k)]),
    ...["pie", "fizz", "jelly", "weed"].map((k) => ["hit:" + k, "other", () => SND.hit(k)]),
    ["engine", "bed", () => { SND.engine(1, false); }, 1, () => SND.engineOff()],
  ];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  window.SOUND_CHECK = async function (songs) {
    const errors = [];
    window.addEventListener("error", (e) => errors.push(e.message));
    const res = [];
    SECONDS = EVENTS.reduce((n, e) => n + (e[3] || 1), 0) * SLOT + 2;   // just long enough (made before the first sound)
    try {
      let slot = 0; const evs = [];
      for (const [name, tag, fn, n, after] of EVENTS) {
        window.__vt = slot * SLOT + 0.05;
        try { await fn(); } catch (e) { errors.push(name + ": " + e.message); }
        await sleep(30);
        if (after) { window.__vt = slot * SLOT + 2.5; try { after(); } catch (e) { /* ignore */ } }
        evs.push({ name, tag, start: slot * SLOT, len: (n || 1) * SLOT }); slot += n || 1;
      }
      const bufs = await Promise.all(window.__acs.map((c) => c.startRendering()));
      const L = SR * SECONDS, ch = [new Float32Array(L), new Float32Array(L)];
      for (const b of bufs) for (let c = 0; c < 2; c++) { const d = b.getChannelData(Math.min(c, b.numberOfChannels - 1)); for (let i = 0; i < L; i++) ch[c][i] += d[i]; }
      for (const e of evs) { const m = measure(ch, Math.floor(e.start * SR), Math.floor(e.len * SR)); res.push(Object.assign({ name: e.name, tag: e.tag }, m)); }
    } catch (e) { errors.push("sounds: " + e.message); }
    // the tunes: 22 s of each, then the final-lap sting and lift for 10 s
    const music = [];
    for (const id of songs || []) {
      try {
        const off = new OfflineAudioContext(2, SR * 34, SR);
        const buf = await MUSIC.render(off, [[id, 22], ["lift", 10]]);
        const ch = [buf.getChannelData(0), buf.getChannelData(Math.min(1, buf.numberOfChannels - 1))];
        const body = measure(ch, Math.floor(1 * SR), Math.floor(21 * SR)), lift = measure(ch, Math.floor(23 * SR), Math.floor(10 * SR));
        music.push({ id, loud: body.loud, avg: body.avg, peak: Math.max(body.peak, lift.peak), liftLoud: lift.loud, liftAvg: lift.avg });
      } catch (e) { music.push({ id, error: String(e && e.message || e) }); }
    }
    window.__sound = { res, music, errors };
    document.getElementById("out").textContent = JSON.stringify(window.__sound, null, 1);
    return JSON.stringify(window.__sound);
  };
})();
