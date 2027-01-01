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
  // ---- the music: a sunny lap-steel tune (Hawaiian feel), in C at 140 bpm with a light, bouncy swing.
  // A lap-steel lead that glides into every note (frequency ramps), with a quick swell, a shorter release, a gentle wide
  // vibrato and a soft echo; under it a ukulele strum, a relaxed bass on 1 and 3 and a light shaker. Sweet
  // major-6 / major-7 chords; A, B, A sections loop seamlessly. Notes are scheduled a little ahead by one 200 ms timer
  // into their own bus at half the effects' level.
  const music = (() => {
    const BEAT = 60 / 140, BAR = BEAT * 4, MUSIC_VOL = 0.5, SW = 0.57;   // SW: where the swung off-beat eighth lands
    const m = (n) => 440 * Math.pow(2, (n - 69) / 12);
    const CH = {   // ukulele voicing, bass root and fifth
      C6: [[60, 64, 67, 69], 36, 43], Am7: [[57, 60, 64, 67], 45, 40], Dm7: [[62, 65, 69, 72], 38, 45], G7: [[59, 62, 65, 67], 43, 38],
      Fmaj7: [[57, 60, 64, 65], 41, 48], Fm6: [[56, 60, 62, 65], 41, 48], Em7: [[59, 62, 64, 67], 40, 47], A7: [[57, 61, 64, 67], 45, 40] };
    const A = [["C6", [[76, 0, 2], [79, 2, 2]]], ["C6", [[81, 0, 3], [79, 3, 1]]], ["Am7", [[76, 0, 2], [72, 2, 2]]], ["Am7", [[74, 0, 1], [76, 1, 3]]],
      ["Dm7", [[77, 0, 2], [81, 2, 2]]], ["G7", [[79, 0, 2], [77, 2, 1], [74, 3, 1]]], ["C6", [[76, 0, 4]]], ["G7", [[74, 0, 2], [71, 2, 2]]]];
    const B = [["Fmaj7", [[81, 0, 2], [84, 2, 2]]], ["Fm6", [[80, 0, 4]]], ["Em7", [[79, 0, 2], [76, 2, 2]]], ["A7", [[73, 0, 2], [76, 2, 2]]],
      ["Dm7", [[77, 0, 3], [76, 3, 1]]], ["G7", [[74, 0, 2], [79, 2, 2]]], ["C6", [[84, 0, 4]]], ["G7", [[83, 0, 2], [79, 2, 2]]]];
    const SONG = A.concat(B, A);
    // the strum: down on 1, down-up on 2, up on the and of 3, down-up on 4 (swung); present but never busy
    const STRUM = [[0, 1, 0.075], [1, 1, 0.06], [1 + SW, -1, 0.045], [2 + SW, -1, 0.05], [3, 1, 0.06], [3 + SW, -1, 0.045]];
    let bus = null, echo = null, busCtx = null, want = true, rest = false, next = 0, bar = 0, timer = null, prev = 0;
    const out = (c) => {
      if (busCtx !== c) {
        bus = c.createGain(); bus.gain.value = MUSIC_VOL; bus.connect(master);
        const d = c.createDelay(1), fb = c.createGain(), wet = c.createGain(), lp = c.createBiquadFilter();   // the steel's soft echo
        d.delayTime.value = BEAT * 0.75; fb.gain.value = 0.28; wet.gain.value = 0.32; lp.type = "lowpass"; lp.frequency.value = 1800;
        echo = c.createGain(); echo.connect(bus); echo.connect(d); d.connect(lp).connect(fb).connect(d); lp.connect(wet).connect(bus);
        busCtx = c;
      }
      return bus;
    };
    function pluck(c, f, t, vol, len, type, lp) {
      const o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
      o.type = type; o.frequency.value = f; fl.type = "lowpass"; fl.frequency.value = lp;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(fl).connect(g).connect(out(c)); o.start(t); o.stop(t + len + 0.05);
    }
    function steel(c, f, t, len) {   // glide in from the last note, swell, wide vibrato, long release
      const from = prev && Math.abs(Math.log2(prev / f)) < 1 ? prev : f * 0.94; prev = f;
      const g = c.createGain(), fl = c.createBiquadFilter(), l = c.createOscillator(), lg = c.createGain();
      fl.type = "lowpass"; fl.frequency.value = 1500; fl.Q.value = 0.7;
      l.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.011, t + Math.min(len, 0.4));   // vibrato blooms in
      const end = t + len + 0.3;
      for (const [type, v] of [["triangle", 1], ["sawtooth", 0.35]]) {
        const o = c.createOscillator(); o.type = type;
        o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.08);
        l.connect(lg).connect(o.frequency);
        const og = c.createGain(); og.gain.value = v; o.connect(og).connect(fl); o.start(t); o.stop(end + 0.05);
      }
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.13, t + 0.045);
      g.gain.setValueAtTime(0.13, t + len * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, end);
      fl.connect(g); out(c); g.connect(echo);
      l.start(t); l.stop(end + 0.05);
    }
    function shake(c, t, vol) {
      if (!noise) { noise = c.createBuffer(1, Math.floor(c.sampleRate * 1.2), c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const src = c.createBufferSource(), hp = c.createBiquadFilter(), g = c.createGain();
      src.buffer = noise; hp.type = "highpass"; hp.frequency.value = 6500;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      src.connect(hp).connect(g).connect(out(c)); src.start(t, Math.random() * 0.8); src.stop(t + 0.08);
    }
    function pump() {
      if (!want || rest || !on || !ctx || ctx.state !== "running" || document.hidden) { next = 0; return; }
      const c = ctx, now = c.currentTime;
      if (!next || next < now - 0.5 || next > now + BAR + 2) { next = now + 0.15; prev = 0; }
      while (next < now + 0.6) {
        const [name, mel] = SONG[bar % SONG.length], [uke, root, fifth] = CH[name], t0 = next;
        pluck(c, m(root), t0, 0.34, BEAT * 1.6, "triangle", 500); pluck(c, m(fifth), t0 + 2 * BEAT, 0.28, BEAT * 1.6, "triangle", 500);
        for (const [b, dir, v] of STRUM) {
          const notes = dir > 0 ? uke : uke.slice().reverse();
          notes.forEach((n, i) => pluck(c, m(n), t0 + b * BEAT + i * 0.011, v * 1.15, 0.2, "triangle", 4400));
        }
        for (let b = 0; b < 4; b++) { shake(c, t0 + b * BEAT, 0.05); shake(c, t0 + (b + SW) * BEAT, 0.03); }
        mel.forEach(([n, b, l]) => steel(c, m(n), t0 + b * BEAT, l * BEAT * 0.92));
        bar++; next += BAR;
      }
    }
    return {
      get on() { return want; },
      set(v) { want = !!v; if (want && !timer) timer = setInterval(pump, 200); },
      rest(v) { rest = !!v; if (rest) next = 0; },
      start() { if (!timer) timer = setInterval(pump, 200); },
      restart() { bar = 0; next = 0; prev = 0; rest = false; },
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
