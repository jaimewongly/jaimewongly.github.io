/* Hive Five's background music: "Clover Waltz", an original gentle tune played live by the browser's synthesizer
 * (no audio files), made the same way as Four's Company's jazz (fours-company/music.js).
 *
 * A slow garden waltz in F, 88 beats a minute in 3/4: a kalimba plays the tune, a soft felt pad holds the chords, a
 * plucked bass marks the first beat of each bar and a very quiet shaker brushes beats two and three. The song is 16 bars
 * (F Dm Bb C | F Am Bb-C F | Bb F Gm C | F Dm Gm-C F). The first time round the kalimba keeps to a simple tune; the second
 * time a little music box answers it an octave up and the tune makes up its own turns, so the loop is about 65 s before
 * anything repeats exactly, and it loops with no seam.
 *
 * It sits well under the game's sounds, dips when a word is found, and fades right out under the win tune, coming back
 * gently afterwards. It starts on the first tap or key (browsers need one), fades in, stops while the page is hidden and
 * comes back on return.
 *
 * Hooks for game.js: HIVE_MUSIC.set(on), .duck(), .win(), .playing(), and .render(offline, secs) for the sample WAV. */
window.HIVE_MUSIC = (function () {
  "use strict";
  const BPM = 88, BEAT = 60 / BPM;
  const LEVEL = 0.068;   // into the house chain; measured with sound-lab's volume check to about -30, under the effects

  // ---------- the song ----------
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, Bb: 10 };
  const MAJ = [0, 4, 7], MIN = [0, 3, 7];
  const ch = (s) => { const [r, q] = s.split(" "); return { pc: PC[r], t: q === "m" ? MIN : MAJ }; };
  const SONG = ["F", "D m", "Bb", "C", "F", "A m", "Bb|C", "F", "Bb", "F", "G m", "C", "F", "D m", "G m|C", "F"]
    .map((b) => b.split("|").map((c) => ch(c.indexOf(" ") > 0 ? c : c + " M")));
  const NB = SONG.length, CYCLE = NB * 3 * 2;   // two times round, in beats
  const dice = (n) => { let x = Math.imul(n + 1, 0x9E3779B1) ^ 0x5bd1e995; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x ^= x >>> 12; return ((x >>> 0) % 10000) / 10000; };
  const chordAt = (bar, beat) => { const b = SONG[bar % NB]; return b[b.length > 1 && beat >= 2 ? 1 : 0]; };
  const tonesIn = (c, lo, hi) => { const out = []; for (let m = lo; m <= hi; m++) if (c.t.indexOf(((m - c.pc) % 12 + 12) % 12) >= 0) out.push(m); return out; };

  // the kalimba tune for one bar: [beat, note, beats long]; steps along the chord tones, a soft rest at phrase ends
  function tuneBar(bar, round) {
    const seed = bar * 17 + round * 101, end = bar % 4 === 3;
    const rh = end ? [[0, 2]] : (round && dice(seed) < 0.5 ? [[0, 1], [1, 1], [2, 1]] : [[0, 2], [2, 1]]);
    let j = Math.floor(dice(seed + 1) * 4) + 1, dir = dice(seed + 2) < 0.5 ? 1 : -1;
    return rh.map(([b, len], i) => {
      const p = tonesIn(chordAt(bar, b), 65, 81);
      if (i) j += dir;
      if (bar % 8 === 7) { const home = p.findIndex((m) => m % 12 === 5); if (home >= 0) j = home; }   // home to F
      return [b, p[Math.max(0, Math.min(p.length - 1, j))], len];
    });
  }

  // ---------- the house chain ----------
  function chain(c) {
    const g = c.createGain(); g.gain.value = 0;
    const duck = c.createGain(); duck.gain.value = 1;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    g.connect(duck).connect(comp).connect(lim).connect(c.destination);
    g.duck = duck;
    return g;
  }

  // ---------- the little garden band ----------
  function Band(ctx, out) {
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const gn = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
    const pan = (p) => { if (!ctx.createStereoPanner) return gn(1); const s = ctx.createStereoPanner(); s.pan.value = p; return s; };
    const filt = (type, f, q) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q !== undefined) b.Q.value = q; return b; };
    const osc = (type, f, t, end, to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(t); o.stop(end + 0.05); return o; };
    const mix = gn(1), warm = filt("lowpass", 4800, 0.5); mix.connect(warm).connect(out);
    const send = gn(0.16), dl = ctx.createDelay(1), fb = gn(0.3), dark = filt("lowpass", 1800);
    dl.delayTime.value = BEAT * 0.75; mix.connect(send).connect(dl).connect(dark).connect(fb).connect(dl); dark.connect(warm);
    const busTune = pan(0.12), busBox = pan(-0.25), busPad = pan(0), busBass = pan(0), busShk = pan(0.3);
    [busTune, busBox, busPad, busBass, busShk].forEach((b) => b.connect(mix));
    let noise = null;
    const hiss = (t, len, to) => {
      if (!noise) { const n = ctx.sampleRate; noise = ctx.createBuffer(1, n, n); const d = noise.getChannelData(0); let s = 7; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } }
      const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(to); s.start(t, (t * 0.37) % 0.9); s.stop(t + len + 0.05);
    };
    const ring = (f, t, parts, vol, bus) => parts.forEach(([r, a, d]) => {
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * a, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      osc("sine", f * r, t, t + d, g); g.connect(bus);
    });
    const KALIMBA = [[1, 1, 1.3], [5.95, 0.16, 0.08], [3.01, 0.05, 0.2]];
    const BOX = [[1, 1, 1.0], [3.98, 0.1, 0.2], [6.2, 0.04, 0.08]];
    function pad(c, t, dur) {
      const g = ctx.createGain(), lp = filt("lowpass", 900, 0.4);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.018, t + 0.5); g.gain.setValueAtTime(0.018, t + dur - 0.4); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.3);
      tonesIn(c, 53, 65).slice(0, 3).forEach((m, k) => { osc("triangle", hz(m), t, t + dur + 0.35, lp); osc("sine", hz(m) * 1.004, t, t + dur + 0.35, lp); });
      lp.connect(g).connect(busPad);
    }
    function bass(m, t) {
      const g = ctx.createGain(), lp = filt("lowpass", 700, 0.8);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.11, t + 0.01); g.gain.exponentialRampToValueAtTime(0.03, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + BEAT * 1.6);
      osc("triangle", hz(m), t, t + BEAT * 1.7, lp); osc("sine", hz(m), t, t + BEAT * 1.7, g); lp.connect(g).connect(busBass);
    }
    function shaker(t, v) { const g = ctx.createGain(), bp = filt("bandpass", 5200, 0.8); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); hiss(t, 0.14, bp); bp.connect(g).connect(busShk); }

    function beat(n, t) {
      const bar = Math.floor(n / 3) % NB, round = Math.floor(n / (NB * 3)) % 2, b = n % 3;
      const c = chordAt(bar, b);
      if (b === 0 || (SONG[bar].length > 1 && b === 2)) pad(c, t, BEAT * (SONG[bar].length > 1 ? (b === 0 ? 2 : 1) : 3));
      const root = 41 + ((c.pc - 5) % 12 + 12) % 12;   // F2 up to E3
      if (b === 0 || (b === 2 && SONG[bar].length > 1)) bass(root, t);
      tuneBar(bar, round).forEach(([q, m, len]) => { if (q === b) ring(hz(m), t, KALIMBA, 0.06, busTune); });
      // the music box answers the tune the second time round, an octave up, on the off-bars
      if (round && bar % 2 === 1 && b === 1) { const p = tonesIn(c, 77, 89); ring(hz(p[Math.floor(dice(bar * 5) * p.length)]), t + BEAT * 0.5, BOX, 0.03, busBox); }
      if (b) shaker(t, b === 1 ? 0.012 : 0.008);
    }
    function close() { try { mix.disconnect(); } catch (e) { /* gone */ } }
    return { beat, close };
  }

  // ---------- live playback ----------
  let ac = null, gain = null, band = null, timer = null, next = 0, n = 0, want = false, woken = false;
  const allowed = () => want && !document.hidden;
  function ctx() {
    if (!ac || ac.state === "closed") {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      try { ac = new AC(); } catch (e) { return null; }
      ac.__born = performance.now(); gain = null; band = null; if (timer) { clearInterval(timer); timer = null; }
      ac.onstatechange = () => { if (ac && ac.state === "running" && !timer) start(); };
    }
    return ac;
  }
  function tick() { if (!band || !ac) return; while (next < ac.currentTime + 0.4) { band.beat(n % CYCLE, next); n++; next += BEAT; } }
  function start(force) {
    if (timer || !ac || !allowed() || (ac.state !== "running" && !(force && ac.state === "suspended"))) return;
    if (!gain) { gain = chain(ac); band = Band(ac, gain); }
    const t = ac.currentTime + 0.05;
    gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(0.0001, t); gain.gain.linearRampToValueAtTime(LEVEL, t + 1.5);
    n = 0; next = t; timer = setInterval(tick, 90); tick();
  }
  function run(force) {
    if (!allowed()) return;
    const c = ctx(); if (!c) return;
    if (c.state !== "running") { try { const p = c.resume(); if (p && p.then) p.then(() => start(), () => {}); } catch (e) { /* next tap */ } }
    start(force);
  }
  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    if (ac && gain) { const t = ac.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + 0.3); }
    if (band) { const b = band; band = null; gain = null; setTimeout(() => b.close(), 600); }
  }
  // phones: a context left asleep or "running" but silent after the page was away gets swapped on the next real tap
  let stale = false;
  document.addEventListener("visibilitychange", () => { if (!document.hidden) stale = true; });
  addEventListener("pageshow", (e) => { if (e.persisted) stale = true; });
  function renew(e) {
    if (!ac || ac.state === "closed" || (e && e.type === "pointerdown")) return;
    const isStuck = stale || ac.__houseStuck || (ac.state !== "running" && ac.__tapped);
    if (e && e.isTrusted) ac.__tapped = true;
    if (!isStuck || performance.now() - (ac.__born || 0) < 1000) return;
    const old = ac; if (timer) { clearInterval(timer); timer = null; }
    ac = null; gain = null; band = null; woken = false; stale = false;
    try { old.onstatechange = null; old.close().catch(() => {}); } catch (x) { /* ignore */ }
  }
  const wake = (e) => {
    if (!allowed()) return;
    renew(e); run(true);
    if (!woken && ac) { try { const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0); woken = ac.state === "running"; } catch (x) { /* fine */ } }
  };
  ["pointerup", "touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, wake, true));
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else run(false); });

  function duck() {
    if (!ac || !gain) return;
    const d = gain.duck.gain, t = ac.currentTime;
    d.cancelScheduledValues(t); d.setValueAtTime(d.value, t); d.linearRampToValueAtTime(0.4, t + 0.08); d.setValueAtTime(0.4, t + 0.8); d.linearRampToValueAtTime(1, t + 1.8);
  }
  function win() {
    if (!ac || !gain) return;
    const d = gain.duck.gain, t = ac.currentTime;
    d.cancelScheduledValues(t); d.setValueAtTime(d.value, t); d.linearRampToValueAtTime(0.0001, t + 0.5);
    d.setValueAtTime(0.0001, t + 7); d.linearRampToValueAtTime(1, t + 10);
  }
  return {
    set(on) { want = !!on; if (want) setTimeout(() => run(true), 0); else stop(); },
    duck, win, playing: () => !!timer,
    render(offline, secs, from = 0) {
      const g = chain(offline), b = Band(offline, g);
      g.gain.setValueAtTime(0.0001, 0); g.gain.linearRampToValueAtTime(LEVEL, 1.5);
      let t = 0.05, k = from; while (t < secs) { b.beat(k % CYCLE, t); k++; t += BEAT; }
      return offline.startRendering();
    },
  };
})();
