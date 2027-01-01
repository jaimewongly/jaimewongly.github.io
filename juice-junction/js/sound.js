// Juice Junction sounds, made with the Web Audio API (no sound files). Levels follow Hamster Tubes' taps
// (same master volume and chain; a turn there is a 0.6 note, a tick here 0.32).
// Follows the shared loudness standard (volume-standard.md): one master volume, a gentle
// compressor, then a safety limiter for the peaks.
window.SND = (() => {
  "use strict";
  let ctx = null, master = null, on = true, noise = null;
  const VOLUME = 0.0555;

  function ensure() {
    if (!on) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 4800;
      master = ctx.createGain(); master.gain.value = VOLUME;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
      const lim = ctx.createDynamicsCompressor();
      lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
      master.connect(lp); lp.connect(comp).connect(lim).connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  // Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but silent.
  // Audio may only (re)start inside a real tap or key press (touchend, click, keydown; pointerdown
  // and swipes don't count), so once the page has been hidden or reshown, the next real tap builds a
  // fresh audio context (with its master volume and the rest) and plays a silent blip to unlock it.
  // A context made in the last second is only resumed, so touchend + click don't build two.
  let audioStale = false;
  document.addEventListener("visibilitychange", () => { audioStale = true; });
  window.addEventListener("pageshow", () => { audioStale = true; });
  const stuckAudio = (c) => !!c && (audioStale || c.__houseStuck || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
  function unlockBlip(c) {
    c.__born = performance.now(); audioStale = false;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
    s.buffer = b; s.connect(c.destination); s.start(0);
  }
  function revive() {
    if (ctx && !stuckAudio(ctx)) { audioStale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null;
    const c = ensure(); if (c) unlockBlip(c);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  // one soft note: a quick rise and a gentle fall, optionally sliding to another pitch
  function note(freq, at = 0, len = 0.22, vol = 1, type = "sine", to = 0) {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len * 0.7);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(master); o.start(t); o.stop(t + len + 0.02);
  }

  // a short burst of soft noise through a band-pass filter (the wet, splashy part of pours and smacks)
  function hiss(at, len, freq, q, vol, to = 0) {
    const c = ensure(); if (!c) return;
    if (!noise) { noise = c.createBuffer(1, Math.floor(c.sampleRate * 1.2), c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = c.currentTime + at, src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    src.buffer = noise; bp.type = "bandpass"; bp.Q.value = q; bp.frequency.setValueAtTime(freq, t);
    if (to) bp.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, len / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(bp).connect(g).connect(master); src.start(t, Math.random() * 0.4); src.stop(t + len + 0.05);
  }
  // a voiced hum ("mm"): a soft buzzy tone through a low filter, gliding through a few pitches
  function hum(at, len, pitches, vol) {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
    o.type = "sawtooth"; lp.type = "lowpass"; lp.frequency.value = 520; lp.Q.value = 3;
    o.frequency.setValueAtTime(pitches[0], t);
    pitches.forEach((f, i) => { if (i) o.frequency.linearRampToValueAtTime(f, t + (len * i) / (pitches.length - 1)); });
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.05); g.gain.setValueAtTime(vol, t + len * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(lp).connect(g).connect(master); o.start(t); o.stop(t + len + 0.05);
  }
  // each juice bubbles at its own pitch; a mix sits between its two
  const PITCH = { red: 330, yellow: 440, blue: 262, orange: 392, green: 349, purple: 294, brown: 220 };
  let lastBubble = 0;
  // ---- the hoedown: a bouncy bluegrass loop (banjo rolls, oom-pah bass, washboard, a fiddle tune), in G at 128 bpm.
  // Three sections (A with the fiddle, B banjo-led, A again) loop seamlessly. Notes are scheduled a little ahead by
  // one 200 ms timer (like Bonk-a-Clown's tune), into their own quieter bus under the sound effects.
  const music = (() => {
    const BEAT = 60 / 128, BAR = BEAT * 4, MUSIC_VOL = 0.5;
    const N = { E2: 82.41, Fs2: 92.5, G2: 98, A2: 110, B2: 123.47, C3: 130.81, D3: 146.83, G3: 196, A3: 220, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63, Fs4: 369.99,
      G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880 };
    const CH = { G: [N.G2, N.D3, [N.G3, N.B3, N.D4, N.G4]], C: [N.C3, N.G2, [N.C4, N.E4, N.G4, N.C5]], D: [N.D3, N.A2, [N.D4, N.Fs4, N.A4, N.D5]] };
    const A = [["G", [[N.B4, 0, 1], [N.D5, 1, 1], [N.G5, 2, 1.5], [N.E5, 3.5, .5]]], ["C", [[N.E5, 0, 1], [N.C5, 1, 1], [N.E5, 2, 1], [N.G5, 3, 1]]],
      ["G", [[N.D5, 0, 1.5], [N.B4, 1.5, .5], [N.D5, 2, 1], [N.B4, 3, 1]]], ["D", [[N.A4, 0, 1], [N.D5, 1, 1], [N.Fs5, 2, 1], [N.E5, 3, 1]]],
      ["G", [[N.G5, 0, 1], [N.Fs5, 1, .5], [N.E5, 1.5, .5], [N.D5, 2, 1], [N.B4, 3, 1]]], ["C", [[N.C5, 0, 1], [N.E5, 1, 1], [N.G5, 2, 1], [N.E5, 3, 1]]],
      ["D", [[N.D5, 0, 1], [N.Fs5, 1, 1], [N.A4, 2, 1], [N.C5, 3, 1]]], ["G", [[N.B4, 0, 1], [N.G4, 1, 1], [N.G4, 2, 2]]]];
    const B = [["C", []], ["G", []], ["D", []], ["G", []],
      ["C", [[N.E5, 0, 2], [N.G5, 2, 2]]], ["G", [[N.D5, 0, 2], [N.B4, 2, 2]]], ["D", [[N.A4, 0, 1], [N.B4, 1, 1], [N.C5, 2, 1], [N.D5, 3, 1]]], ["D", [[N.Fs5, 0, 2], [N.A5, 2, 2]]]];
    const SONG = A.concat(B, A);
    const ROLL = [0, 1, 2, 3, 2, 1, 3, 2];   // the banjo's forward-backward roll through the chord, in eighths
    let bus = null, busCtx = null, want = true, rest = false, next = 0, bar = 0, timer = null;
    const out = (c) => { if (busCtx !== c) { bus = c.createGain(); bus.gain.value = MUSIC_VOL; bus.connect(master); busCtx = c; } return bus; };
    function voice(c, f, t, len, vol, type, lp, vib) {
      const o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
      o.type = type; o.frequency.setValueAtTime(f, t); fl.type = "lowpass"; fl.frequency.value = lp;
      if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.6; lg.gain.value = f * 0.006; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + len + 0.05); }
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (vib ? 0.05 : 0.004));
      if (vib) g.gain.setValueAtTime(vol, t + len * 0.75);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(fl).connect(g).connect(out(c)); o.start(t); o.stop(t + len + 0.05);
    }
    function brush(c, t, vol) {   // washboard / brushed snare: a short, bright scratch of noise
      if (!noise) { noise = c.createBuffer(1, Math.floor(c.sampleRate * 1.2), c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
      src.buffer = noise; bp.type = "bandpass"; bp.frequency.value = 5200; bp.Q.value = 0.9;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
      src.connect(bp).connect(g).connect(out(c)); src.start(t, Math.random() * 0.8); src.stop(t + 0.1);
    }
    function pump() {
      if (!want || rest || !on || !ctx || ctx.state !== "running" || document.hidden) { next = 0; return; }
      const c = ctx, now = c.currentTime;
      if (!next || next < now - 0.5 || next > now + BAR + 2) next = now + 0.15;
      while (next < now + 0.6) {
        const [ch, mel] = SONG[bar % SONG.length], [root, fifth, tones] = CH[ch], t0 = next;
        voice(c, root, t0, BEAT * 0.9, 0.4, "triangle", 600); voice(c, fifth, t0 + 2 * BEAT, BEAT * 0.9, 0.34, "triangle", 600);   // oom ... pah
        for (let i = 0; i < 8; i++) voice(c, tones[ROLL[i]] * 2, t0 + i * BEAT / 2 + (i % 2 ? 0.012 : 0), 0.16, i % 2 ? 0.07 : 0.1, "square", 2600);   // banjo roll
        [1, 3].forEach((b) => brush(c, t0 + b * BEAT, 0.2));
        [0.5, 1.5, 2.5, 3.5].forEach((b) => brush(c, t0 + b * BEAT, 0.06));
        mel.forEach(([f, b, l]) => voice(c, f, t0 + b * BEAT, l * BEAT * 0.95, 0.12, "sawtooth", 1700, true));   // the fiddle
        bar++; next += BAR;
      }
    }
    return {
      get on() { return want; },
      set(v) { want = !!v; if (want && !timer) timer = setInterval(pump, 200); },
      rest(v) { rest = !!v; if (rest) next = 0; },
      start() { if (!timer) timer = setInterval(pump, 200); },
      restart() { bar = 0; next = 0; rest = false; },
    };
  })();
  return {
    music,
    set(v) { on = !!v; if (!on && ctx) ctx.suspend().catch(() => {}); if (on && ctx) ctx.resume().catch(() => {}); },
    unlock() { ensure(); },
    buzz(kind, at = 0) {
      if (!window.cozyHaptic) return;
      const ms = Math.round(at * 1000);
      if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
    },
    // turning a tube: a tiny tick
    tick() { note(760, 0, 0.05, 0.32, "triangle", 880); },
    // juice creeping into the next tube: a soft "bloop", pitched by the juice, never more than ~3 a second
    bubble(colour) {
      const now = performance.now(); if (now - lastBubble < 300) return; lastBubble = now;
      const f = (PITCH[colour] || 330) * (0.96 + Math.random() * 0.08);
      note(f, 0, 0.09, 0.16, "sine", f * 1.9);
    },
    // juice arriving in a glass: a splash, then a rising glug as it fills (about a second)
    pour() {
      hiss(0, 0.28, 900, 1.4, 0.35, 1700);
      hiss(0.15, 0.9, 500, 2.5, 0.16, 1400);
      for (let i = 0; i < 5; i++) { const f = 260 + i * 70 + Math.random() * 30; note(f, 0.18 + i * 0.16, 0.08, 0.14, "sine", f * 1.7); }
    },
    // a happy friend: two quick wet lip smacks and a satisfied "mm"
    smack() {
      this.buzz("light", 0); this.buzz("light", 0.16);
      [0, 0.16].forEach((at) => { hiss(at, 0.045, 1700, 1.6, 0.5); note(210, at, 0.05, 0.3, "sine", 110); });
      hum(0.34, 0.42, [150, 178, 142], 0.5);
    },
    // a grumpy friend: a low, wobbly grumble
    grumble() {
      note(150, 0, 0.22, 0.5, "triangle", 118); note(128, 0.2, 0.3, 0.45, "triangle", 92);
      hum(0.02, 0.45, [120, 108, 116, 96], 0.25);
    },
    // the taps are about to swap: a soft two-note chime
    // two or more friends served by one pour: a small sparkle on top of their smacks
    sparkle() { [1568, 1976, 2349].forEach((f, i) => note(f, 0.5 + i * 0.07, 0.25, 0.16)); },
    chime() { note(988, 0, 0.35, 0.3); note(1319, 0.14, 0.45, 0.26); },
    swap() { note(660, 0, 0.12, 0.3, "triangle", 880); note(880, 0.1, 0.12, 0.3, "triangle", 660); },
    // closing time
    over() { [523, 440, 392, 330].forEach((f, i) => note(f, i * 0.16, 0.32, 0.5, "triangle")); }
  };
})();
