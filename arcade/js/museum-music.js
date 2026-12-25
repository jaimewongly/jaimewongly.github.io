/* Cozy Arcade Museum: the background music (museum.html). An original, slow gallery-jazz tune played live by the
 * browser's synthesizer, made the same way as Sunny Slice's Cozy Radio band: no audio files at all.
 *
 * The band: a warm electric piano holding long seventh and ninth chords, a gentle walking bass, a vibraphone tune
 * and brushes on the snare at a whisper. 72 beats a minute, lightly swung, in F. The tune is a 32-bar song
 * (A A B A, about 107 s); the second time round the vibraphone plays the first half of each phrase and makes up
 * the rest, and the bass walks where it first played a slow two-feel, so the whole loop is about 3.5 minutes
 * before anything repeats exactly. It loops with no seam.
 *
 * Each room colours it a little: the hall has the vibraphone; the aquarium a glassy vibraphone with a slower
 * shimmer and more echo; the café the electric piano takes the tune; the bug zoo a wooden marimba.
 *
 * One switch, the museum's sound (localStorage "cozy.museum.sound", "0" = off), turns the music and the museum's
 * little sounds off together. Buzzes have their own switch in the app and are not touched here.
 * The music starts the moment the museum opens wherever the browser lets sound play by itself (the app does), and
 * otherwise on the very first touch, click or key anywhere on the page (most browsers ask for one; no extra tap and
 * no pop-up). Its first chord sounds within a few hundredths of a second of being allowed, with a quick fade in
 * (Jaime, 2026-12-25: it used to take a couple of seconds to be heard, because it only ever started on a tap and then
 * crept in over 2.5 s from near silence). It stops while the page is hidden and comes back on return. It plays at the house music loudness, under the effects (about -30, see the handbook's style guide). */
(function () {
  "use strict";
  const KEY = "cozy.museum.sound";
  const BPM = 72, BEAT = 60 / BPM, SWING = 0.62;   // the off-beat eighth lands at 62% of the beat: a lazy swing
  const LEVEL = 0.032;   // the whole band's level into the house chain. Measured: about -34 at its loudest 100 ms and -43 on average, in every room: just under the house music level (-30), because the museum's own little sounds are soft (its tap is about -39) and they should sit on top

  // ---------- the song ----------
  const PC = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
  // the electric piano's voicings (rootless, from the root), and the notes the bass may walk on
  const VOICE = { maj9: [4, 7, 11, 14], m9: [3, 7, 10, 14], m11: [3, 7, 10, 17], 13: [10, 14, 16, 21], 9: [4, 7, 10, 14], sus: [7, 10, 14, 17] };
  const TONES = { maj9: [0, 4, 7, 9], m9: [0, 3, 7, 10], m11: [0, 3, 7, 10], 13: [0, 4, 7, 10], 9: [0, 4, 7, 10], sus: [0, 5, 7, 10] };
  // 32 bars; a bar holds one chord, or two (the second from beat 3)
  const A1 = ["F maj9", "D m9", "G m9", "C 13", "A m11", "D 9", "G m9", "C sus"];
  const A2 = ["F maj9", "D m9", "G m9", "C 13", "F maj9", "Bb maj9", "G m9|C 13", "F maj9"];
  const B = ["C m9", "F 13", "Bb maj9", "Eb 9", "A m11", "D 9", "G m9", "C 13"];
  const A3 = ["F maj9", "D m9", "G m9", "C 13", "F maj9", "Bb maj9", "G m9|C 13", "F maj9|C 13"];
  const BARS = [...A1, ...A2, ...B, ...A3].map((s) => s.split("|").map((c) => { const [r, q] = c.split(" "); return { pc: PC[r], q }; }));
  // the tune: per bar, [eighth (0-7), note, length in eighths]
  const TUNE = [
    [[1, 72, 1], [2, 74, 1], [3, 76, 5]], [[0, 74, 2], [2, 72, 2], [4, 69, 4]], [[0, 70, 3], [3, 74, 1], [4, 77, 3], [7, 76, 1]], [[0, 74, 6]],
    [[1, 72, 1], [2, 76, 1], [3, 79, 4]], [[0, 78, 2], [2, 76, 2], [4, 72, 4]], [[0, 74, 2], [2, 70, 2], [4, 69, 2], [6, 70, 2]], [[0, 72, 6]],
    [[1, 72, 1], [2, 74, 1], [3, 76, 5]], [[0, 77, 2], [2, 76, 2], [4, 74, 4]], [[0, 70, 2], [2, 74, 2], [4, 81, 3], [7, 79, 1]], [[0, 76, 3], [3, 74, 1], [4, 72, 4]],
    [[0, 69, 4], [4, 72, 4]], [[0, 74, 3], [3, 72, 1], [4, 69, 4]], [[0, 70, 2], [2, 69, 2], [4, 67, 2], [6, 64, 2]], [[0, 65, 6]],
    [[1, 70, 1], [2, 74, 1], [3, 75, 5]], [[0, 74, 2], [2, 72, 2], [4, 69, 4]], [[0, 72, 3], [3, 74, 1], [4, 77, 4]], [[0, 79, 2], [2, 77, 2], [4, 73, 4]],
    [[0, 72, 3], [3, 76, 1], [4, 79, 4]], [[0, 78, 2], [2, 76, 2], [4, 74, 2], [6, 72, 2]], [[0, 70, 4], [4, 74, 4]], [[0, 76, 2], [2, 74, 2], [4, 72, 2], [6, 70, 2]],
    [[0, 69, 3], [3, 72, 1], [4, 76, 4]], [[0, 77, 2], [2, 76, 2], [4, 74, 4]], [[0, 70, 2], [2, 74, 2], [4, 81, 3], [7, 79, 1]], [[0, 76, 3], [3, 74, 1], [4, 72, 4]],
    [[0, 77, 4], [4, 76, 4]], [[0, 74, 3], [3, 72, 1], [4, 69, 4]], [[0, 70, 2], [2, 69, 2], [4, 67, 2], [6, 64, 2]], [[0, 65, 5]],
  ];
  const NB = BARS.length, CYCLE = NB * 2 * 4;   // two choruses, in beats

  // a small steady dice, so the made-up parts are the same every time round (the loop stays seamless)
  const dice = (n) => { let x = Math.imul(n + 1, 0x9E3779B1) ^ 0x5bd1e995; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x ^= x >>> 12; return ((x >>> 0) % 10000) / 10000; };
  const chordAt = (bar, beat) => { const b = BARS[bar % NB]; return b[b.length > 1 && beat >= 2 ? 1 : 0]; };
  const bassRoot = (pc) => 36 + pc;   // C2 to B2
  const near = (pc, to) => { let m = pc + 12 * Math.round((to - pc) / 12); while (m < 33) m += 12; while (m > 52) m -= 12; return m; };
  const voicing = (c) => { const n = VOICE[c.q].map((i) => c.pc + i); let s = 0; while (n[0] + s < 52) s += 12; while (n[0] + s > 63) s -= 12; return n.map((m) => m + s); };

  // the bass for one bar of 4 beats: a slow two-feel (beats 1 and 3) or a walk
  function bassBar(bar, chorus, two) {
    const c1 = chordAt(bar, 0), c2 = chordAt(bar, 2), nx = chordAt(bar + 1, 0), seed = bar * 7 + chorus * 131;
    const r1 = bassRoot(c1.pc), T = TONES[c1.q];
    if (two) return [[0, r1, 2], [2, c2 === c1 ? r1 + 7 : near(c2.pc, r1), 2]];
    const out = [[0, r1, 1]];
    let b1 = r1 + (dice(seed) < 0.5 ? T[1] : T[2]);
    let b2 = c2 !== c1 ? near(c2.pc, b1) : (dice(seed + 1) < 0.5 ? r1 + T[2] : r1 + T[3]);
    if (c2 === c1 && b2 === b1) b2 = r1 + T[3];
    const target = near(nx.pc, b2), app = target + (dice(seed + 2) < 0.6 ? -1 : 1);
    out.push([1, b1, 1], [2, b2, 1], [3, app, 1]);
    return out;
  }
  // the electric piano's rhythm for one bar: [eighth, length in eighths, which chord]
  function compBar(bar, chorus) {
    const b = BARS[bar % NB]; if (b.length > 1) return [[0, 4, 0], [4, 4, 1]];
    const d = dice(bar * 3 + chorus * 17), bridge = bar >= 16 && bar < 24;
    if (d < (bridge ? 0.2 : 0.45)) return [[0, 7, 0]];                 // one long chord
    if (d < (bridge ? 0.6 : 0.8)) return [[0, 3, 0], [3, 5, 0]];         // the Charleston: 1, and-of-2
    return [[0, 4, 0], [4, 4, 0]];                                      // two halves
  }
  // the tune for one bar; the second chorus keeps each phrase's opening and makes up its answer
  function tuneBar(bar, chorus) {
    const t = TUNE[bar % NB];
    if (!chorus || bar % 4 < 2) return t;
    const c = chordAt(bar, 0), pool = VOICE[c.q].map((i) => c.pc + i).concat([c.pc + 12]).map((m) => { while (m < 67) m += 12; while (m > 81) m -= 12; return m; }).sort((p, q) => p - q);
    const seed = bar * 11 + 5, n = 2 + Math.floor(dice(seed) * 3), out = [];
    let e = dice(seed + 1) < 0.5 ? 0 : 1, k = Math.floor(dice(seed + 2) * pool.length);
    for (let j = 0; j < n && e < 8; j++) {
      const len = j === n - 1 ? 8 - e : 1 + Math.floor(dice(seed + 3 + j) * 2);
      out.push([e, pool[k], Math.max(1, Math.min(len, 8 - e))]);
      e += len; k = Math.max(0, Math.min(pool.length - 1, k + (dice(seed + 9 + j) < 0.5 ? -1 : 1)));
    }
    return out;
  }

  // ---------- the room colours ----------
  const ROOM = {
    hall: { lead: "vibes", echo: 0.16, cut: 5200, trem: 4.6 },
    aquarium: { lead: "glass", echo: 0.24, cut: 4200, trem: 2.8 },
    cafe: { lead: "ep", echo: 0.12, cut: 5600, trem: 4.6 },
    bugzoo: { lead: "marimba", echo: 0.13, cut: 5200, trem: 4.6 },
  };

  // ---------- the band: everything it plays goes into `out` ----------
  function Band(ctx, out, roomId) {
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const gainNode = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
    let room = ROOM[roomId] || ROOM.hall;
    // mix -> warm low-pass -> out, with an echo send for a little gallery air
    const mix = gainNode(1), warm = ctx.createBiquadFilter(); warm.type = "lowpass"; warm.frequency.value = room.cut; warm.Q.value = 0.5;
    mix.connect(warm).connect(out);
    const send = gainNode(room.echo), dl = ctx.createDelay(1), fb = gainNode(0.3), dark = ctx.createBiquadFilter();
    dl.delayTime.value = BEAT * 0.75; dark.type = "lowpass"; dark.frequency.value = 2000;
    mix.connect(send).connect(dl).connect(dark).connect(fb).connect(dl); dark.connect(warm);
    // a slow shimmer (vibraphone motor / electric piano tremolo) on its own bus
    const shimmer = (rate, depth) => { const bus = gainNode(1 - depth), lfo = ctx.createOscillator(), amt = gainNode(depth); lfo.frequency.value = rate; lfo.connect(amt).connect(bus.gain); lfo.start(); bus.connect(mix); return { bus, lfo }; };
    const ep = shimmer(4.2, 0.12), vib = shimmer(room.trem, 0.28);
    const bassF = ctx.createBiquadFilter(); bassF.type = "lowpass"; bassF.frequency.value = 900; bassF.connect(mix);
    const brush = ctx.createBiquadFilter(); brush.type = "bandpass"; brush.frequency.value = 3800; brush.Q.value = 0.6; brush.connect(mix);
    let noise = null;
    const env = (g, t, peak, a, dur) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
    const osc = (type, f, t, end, to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(t); o.stop(end + 0.05); return o; };

    // a warm electric piano note: a soft FM tine that mellows as it rings
    function epNote(m, t, dur, vol, bright, to) {
      const f = hz(m), g = ctx.createGain(), mg = ctx.createGain(), end = t + dur + 0.5;
      env(g, t, vol, 0.006, dur + 0.5); g.connect(to || ep.bus);
      const car = osc("sine", f, t, end, g), mod = osc("sine", f, t, end, mg); mg.connect(car.frequency);
      mg.gain.setValueAtTime(f * (bright || 1.6), t); mg.gain.exponentialRampToValueAtTime(f * 0.2, t + 0.7);
    }
    function bassNote(m, t, dur) {
      const f = hz(m), g = ctx.createGain(), h = ctx.createGain(), end = t + dur;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.015); g.gain.exponentialRampToValueAtTime(0.09, t + 0.22); g.gain.exponentialRampToValueAtTime(0.0001, end);
      g.connect(bassF); osc("triangle", f, t, end, g);
      env(h, t, 0.05, 0.015, dur * 0.7); h.connect(bassF); osc("sine", f * 2, t, end, h);   // a little octave so phones can hear it
    }
    function leadNote(m, t, dur) {
      const f = hz(m), kind = room.lead;
      if (kind === "ep") { epNote(m, t, dur, 0.075, 2.4, ep.bus); return; }
      if (kind === "marimba") {
        const g = ctx.createGain(), k = ctx.createGain(); env(g, t, 0.1, 0.004, 0.75); g.connect(mix); osc("sine", f, t, t + 0.8, g);
        env(k, t, 0.03, 0.002, 0.09); k.connect(mix); osc("sine", f * 3.93, t, t + 0.12, k);
        return;
      }
      const ring = Math.max(1.4, dur + 1), g = ctx.createGain(), k = ctx.createGain(); env(g, t, 0.085, 0.004, ring); g.connect(vib.bus); osc("sine", f, t, t + ring, g);
      env(k, t, 0.02, 0.003, 0.25); k.connect(vib.bus); osc("sine", f * 4, t, t + 0.3, k);
      if (kind === "glass") { const s = ctx.createGain(); env(s, t, 0.014, 0.02, ring * 0.8); s.connect(vib.bus); osc("sine", f * 2, t, t + ring, s); }
    }
    function brushHit(t, vol, len, tap) {
      if (!noise) { const n = ctx.sampleRate; noise = ctx.createBuffer(1, n, n); const d = noise.getChannelData(0); let s = 1; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } }
      const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = noise; src.loopStart = 0; src.loop = true;
      env(g, t, vol, tap ? 0.003 : 0.07, len); src.connect(g).connect(brush); src.start(t, (t * 0.37) % 0.9); src.stop(t + len + 0.05);
    }

    const at = (barT, e) => barT + Math.floor(e / 2) * BEAT + (e % 2 ? BEAT * SWING : 0);
    // play one beat (beat 0 .. CYCLE-1), starting at time t
    function beat(n, t) {
      const bar = Math.floor(n / 4) % NB, chorus = Math.floor(n / (NB * 4)) % 2, b = n % 4, barT = t - b * BEAT;
      const two = chorus === 0 && bar < 8, mine = (e) => e >= b * 2 && e < b * 2 + 2;
      bassBar(bar, chorus, two).forEach(([q, m, len]) => { if (q === b) bassNote(m, t, len * BEAT * 0.92); });
      compBar(bar, chorus).forEach(([e, len, w]) => { if (!mine(e)) return;
        const c = BARS[bar][w], st = at(barT, e), soft = e % 2 ? 0.75 : 1;
        voicing(c).forEach((m, k) => epNote(m, st + k * 0.014, len * BEAT / 2 * 0.95, 0.034 * soft));
      });
      tuneBar(bar, chorus).forEach(([e, m, len]) => { if (mine(e)) leadNote(m, at(barT, e), len * BEAT / 2); });
      // brushes: a slow swish on every beat and the lightest tap on 2 and 4, quieter still in the two-feel
      const hush = two ? 0.6 : 1;
      brushHit(t, 0.03 * hush, BEAT * 0.9, false);
      if (b % 2) brushHit(t, 0.035 * hush, 0.06, true);
      if (b === 3 && !two) brushHit(at(barT, 7), 0.02, 0.05, true);
    }
    function setRoom(id, t) {
      const r = ROOM[id] || ROOM.hall; if (r === room) return; room = r;
      send.gain.setTargetAtTime(r.echo, t, 0.5); warm.frequency.setTargetAtTime(r.cut, t, 0.5); vib.lfo.frequency.setTargetAtTime(r.trem, t, 0.5);
    }
    function close() { try { ep.lfo.stop(); vib.lfo.stop(); mix.disconnect(); } catch (e) { /* gone */ } }
    return { beat, setRoom, close };
  }

  // the house output chain: a gentle compressor, then a safety limiter (the style guide's outChain)
  function chain(ctx) {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    const g = ctx.createGain(); g.gain.value = 0;
    g.connect(comp).connect(lim).connect(ctx.destination);
    return g;
  }

  // ---------- live playback ----------
  let ac = null, band = null, gain = null, timer = null, n = 0, next = 0, roomId = "hall", wanted = false;
  const isOn = () => { try { return localStorage.getItem(KEY) !== "0"; } catch (e) { return true; } };
  function ctx() {
    if (!ac || ac.state === "closed") {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      try { ac = new AC(); } catch (e) { return null; }
      band = null; gain = null;
    }
    return ac;
  }
  function tick() {
    if (!ac || !band) return;
    const now = ac.currentTime;
    if (next < now) next = now + 0.05;   // after a stall, carry on from now rather than rush to catch up
    while (next < now + 0.35) { band.beat(n, next); next += BEAT; n = (n + 1) % CYCLE; }
  }
  // the band only starts once the audio is really running (a context still waiting for a tap has its clock stopped,
  // so a fade begun then would be used up, or stretched, by the time it could be heard)
  // inside a real tap (force) the band is set going at once even while the phone is still waking its speaker: the
  // clock is stopped until then, so the first chord and the fade wait with it and sound the moment audio runs
  function start(force) {
    if (timer || !ac || (ac.state !== "running" && !(force && ac.state === "suspended")) || !isOn() || document.hidden) return;
    if (!band) { gain = chain(ac); band = Band(ac, gain, roomId); }
    const t = ac.currentTime;
    gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(LEVEL, t + 0.25);
    next = t + 0.03; tick(); timer = setInterval(tick, 80);
  }
  function play(tap) {
    if (!isOn() || document.hidden) return;
    const c = ctx(); if (!c) return;
    if (!c.onstatechange) c.onstatechange = () => { if (c.state === "running" && wanted) start(); };
    if (c.state !== "running") {
      try { const p = c.resume(); if (p && p.then) p.then(() => { if (wanted) start(); }, () => {}); } catch (e) { /* the next tap tries again */ }
    }
    start(tap);
  }
  function hush() {
    if (!timer) return;
    clearInterval(timer); timer = null;
    if (ac && gain) { const t = ac.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + 0.3); }
    // the band rests where it is, and picks up from the start of that bar next time
    n = n - (n % 4);
  }
  // the first tap or key starts it where the browser needs one; later taps wake it after a phone has put the audio
  // to sleep. Older iPhones also want a sound begun inside the tap itself, so a silent one is.
  let unlocked = false;
  const wake = () => {
    if (!isOn()) return; wanted = true; play(true);
    if (!unlocked && ac) { try { const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0); unlocked = ac.state === "running"; } catch (e) { /* no matter */ } }
  };
  // (a touch only counts as a real tap for audio when the finger lifts, so the lift and the click wake it too)
  ["pointerdown", "pointerup", "touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, wake, true));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { hush(); return; }
    if (wanted && isOn()) play();   // if the phone wants a tap first, the next tap brings it back
  });

  // and straight away, as the museum opens: where sound may start by itself (the app) the band plays at once
  if (isOn()) { wanted = true; play(); }

  window.MUSEUM_MUSIC = {
    KEY, isOn, ctx,
    setOn(v) {
      try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) { /* private mode: just for now */ }
      if (v) { wanted = true; play(); } else hush();
    },
    room(id) { roomId = ROOM[id] ? id : "hall"; if (band && ac) band.setRoom(roomId, ac.currentTime); },
    playing: () => !!timer,
    // for the sample: renders `secs` of the band into an OfflineAudioContext, through the same house chain
    render(offline, secs, id) {
      const g = chain(offline); g.gain.value = LEVEL; const b = Band(offline, g, id || "hall");
      for (let k = 0, t = 0.05; t < secs; k++, t += BEAT) b.beat(k % CYCLE, t);
      return offline.startRendering();
    },
    BEAT, CYCLE,
  };
})();
