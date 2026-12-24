/* WinFX: a small copy of Sound Lab's synth (sound-lab/js/synth.js), so a win sound Jaime picked in
 * the Sound Lab can be pasted into a game as it is. It draws with the same "voice" v:
 *   v.tone({ at, f, to, glide, type, dur, vol, attack, lp, hp, q, wet, vib, detune })
 *   v.noise({ at, dur, vol, attack, filter, f, to, glide, q, rate, wet })
 *   v.bell({ at, f, vol, parts, attack, wet, len, lp })
 *   v.ctx, v.t0, v.out(node, wet)   for code that builds its own nodes
 * It plays into the game's own output node (its master gain), so the game's mute and volume apply.
 *   const h = WinFX.play(ctx, dest, fn, gain)   // gain: loudness match for this game, 1 = as in the lab
 *   h.stop()                                    // a quick fade, for tap-to-skip or a new game
 * WinFX.N has note names (N.C5 ...), WinFX.INST the lab's instrument recipes.
 */
(function () {
  "use strict";
  // one soft "room" (the lab's reverb) and a noise buffer per audio context, built on first use
  const rooms = new WeakMap();
  function room(c, dest) {
    let r = rooms.get(c);
    if (!r) {
      const len = Math.floor(c.sampleRate * 1.4);
      const ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
      const verb = c.createConvolver(); verb.buffer = ir;
      const tone = c.createBiquadFilter(); tone.type = "lowpass"; tone.frequency.value = 5000;
      const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), n = nb.getChannelData(0);
      for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
      r = { tone, verb, noiseBuf: nb, dests: new WeakMap() };
      tone.connect(verb);
      rooms.set(c, r);
    }
    // the room's way out, per destination (a game may swap its master gain when it rebuilds audio)
    let vin = r.dests.get(dest);
    if (!vin) { vin = c.createGain(); r.verb.connect(dest); vin.connect(r.tone); r.dests.set(dest, vin); }
    return { vin, noiseBuf: r.noiseBuf };
  }

  function env(g, t, attack, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
  }
  function filters(ctx, node, o) {
    let last = node;
    if (o.lp) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = o.lpq || 0.5; last.connect(f); last = f; }
    if (o.hp) { const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = o.hp; f.Q.value = 0.5; last.connect(f); last = f; }
    return last;
  }

  function makeVoice(ctx, t0, dry, wet, noiseBuf) {
    const out = (g, w) => { g.connect(dry); if (w) { const s = ctx.createGain(); s.gain.value = w; g.connect(s).connect(wet); } };
    const v = {
      t0, lv: 1, k: 1, ctx, out,
      tone(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.2;
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = o.type || "sine";
        osc.frequency.setValueAtTime(o.f, t);
        if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * 0.8));
        if (o.detune) osc.detune.value = o.detune;
        if (o.vib) {
          const lfo = ctx.createOscillator(), lg = ctx.createGain();
          lfo.frequency.value = o.vib[0]; lg.gain.value = o.vib[1];
          lfo.connect(lg).connect(osc.frequency);
          lfo.start(t); lfo.stop(t + dur + 0.05);
        }
        env(g, t, o.attack || 0.006, dur, o.vol || 0.1);
        filters(ctx, osc, o).connect(g);
        out(g, o.wet);
        osc.start(t); osc.stop(t + dur + 0.05);
      },
      noise(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.1;
        const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
        src.buffer = noiseBuf;
        src.playbackRate.value = o.rate || 1;
        f.type = o.filter || "bandpass";
        f.frequency.setValueAtTime(o.f || 1000, t);
        if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
        f.Q.value = o.q || 1;
        env(g, t, o.attack || 0.004, dur, o.vol || 0.1);
        src.connect(f).connect(g);
        out(g, o.wet);
        src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
      },
      bell(o) {
        for (const [ratio, amp, decay] of (o.parts || [[1, 1, 1]])) {
          if (o.f * ratio > 16000) continue;
          v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: (o.vol || 0.1) * amp, attack: o.attack || 0.003, wet: o.wet, lp: o.lp });
        }
      },
    };
    return v;
  }

  // plays fn(v) now into dest; the lab's limiter is replaced by a gentle one per sound
  function play(ctx, dest, fn, gain) {
    if (!ctx || !dest) return { stop() {} };
    const { vin, noiseBuf } = room(ctx, dest);
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.2;
    // dry -> limiter -> bus -> the game's output; wet sends -> wetOut -> the room -> the game's output
    const g0 = (gain == null ? 1 : gain) * 0.8;   // 0.8: the lab's own master volume
    const bus = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(), wetOut = ctx.createGain();
    bus.gain.value = wetOut.gain.value = g0;
    dry.connect(comp).connect(bus).connect(dest);
    wet.connect(wetOut).connect(vin);
    const now = ctx.currentTime + 0.01;
    try { fn(makeVoice(ctx, now, dry, wet, noiseBuf)); } catch (e) { console.warn("win sound", e); }
    let stopped = false;
    return {
      stop() {
        if (stopped) return; stopped = true;
        const t = ctx.currentTime;
        for (const b of [bus, wetOut]) {
          b.gain.cancelScheduledValues(t);
          b.gain.setValueAtTime(b.gain.value, t);
          b.gain.linearRampToValueAtTime(0, t + 0.08);
        }
        setTimeout(() => { try { bus.disconnect(); wetOut.disconnect(); } catch (e) {} }, 400);
      },
    };
  }

  const N = {};
  ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"].forEach((n, i) => {
    for (let oct = 2; oct <= 8; oct++) N[n + oct] = 440 * Math.pow(2, (i - 9) / 12 + (oct - 4));
  });
  const INST = {
    glock: [[1, 1, 0.9], [2.76, 0.35, 0.25], [5.4, 0.15, 0.08]],
    kalimba: [[1, 1, 0.7], [5.95, 0.22, 0.07], [3.01, 0.06, 0.12]],
    marimba: [[1, 1, 0.45], [3.93, 0.3, 0.07], [9.2, 0.06, 0.025]],
    softBell: [[1, 1, 1.6], [2.0, 0.45, 0.9], [2.99, 0.25, 0.5], [4.16, 0.12, 0.3]],
    musicBox: [[1, 1, 1.1], [3.98, 0.12, 0.25], [6.2, 0.06, 0.09]],
    harp: [[1, 1, 0.9], [2, 0.3, 0.4], [3, 0.1, 0.2]],
    chime: [[1, 1, 1], [2.76, 0.18, 0.35], [5.4, 0.05, 0.12]],
    triangle: [[1, 1, 0.9], [2.92, 0.35, 0.5], [4.71, 0.18, 0.3], [6.8, 0.08, 0.15]],
    celesta: [[1, 1, 0.55], [2, 0.18, 0.2], [4, 0.06, 0.07]],
  };
  window.WinFX = { play, N, INST };
})();
