/* Cozy Arcade: the soft rain sound, shared by the rooms (room-music.js: a rainy window pick) and the town (town-sound.js:
 * spring rain on the map). Made live by the browser's synthesizer, no files: a dark, gently swelling bed of filtered
 * noise, little drops pattering about, and now and then a fatter drip.
 *
 * COZY_RAIN.voice(c, out, offline) starts the rain on audio context c into the gain node `out` (the caller sets the
 * level and the fades); it returns { plan(until), stop(t) }: call plan(c.currentTime + 0.6) every 200 ms or so to keep
 * the drops coming. offline: seconds, for an OfflineAudioContext (plans all the drops at once).
 * COZY_RAIN.LEVEL: the house rain level into the destination (about 7-10 dB under the room tunes). */
window.COZY_RAIN = (function () {
  "use strict";
  function rainVoice(c, out, offline) {
    // a few seconds of stereo pink-ish noise (the same every time), its ends blended so the loop has no seam
    const n = Math.floor(c.sampleRate * 5), fade = Math.floor(c.sampleRate * 0.25), buf = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch); let s = 29 + ch * 7919, b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; const w = s / 1073741823.5 - 1; b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0526; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2; }
      for (let i = 0; i < fade; i++) { const k = i / fade; d[n - fade + i] = d[n - fade + i] * (1 - k) + d[i] * k; }
      const head = d.slice(fade); d.set(head, 0); // start where the blend ends, so the seam lands inside the blend
    }
    const F = (type, f, q) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q !== undefined) b.Q.value = q; return b; };
    const G = (v) => { const g = c.createGain(); g.gain.value = v; return g; };
    const nodes = [];
    // the bed: low and soft, like rain heard from indoors, swelling slowly
    const src = c.createBufferSource(); src.buffer = buf; src.loop = true; src.loopEnd = (n - fade) / c.sampleRate;
    const bed = G(1), hp = F("highpass", 180, 0.5), lp = F("lowpass", 1250, 0.4);
    src.connect(hp).connect(lp).connect(bed).connect(out);
    // a lighter patter on top: the same noise, higher up, much quieter
    const top = G(0.22), bp = F("bandpass", 2900, 0.6); src.connect(bp).connect(top).connect(out);
    const lfo = c.createOscillator(), dep = G(0.18); lfo.frequency.value = 0.06; lfo.connect(dep).connect(bed.gain);
    const lfo2 = c.createOscillator(), dep2 = G(260); lfo2.frequency.value = 0.037; lfo2.connect(dep2).connect(lp.frequency);
    src.start(); lfo.start(); lfo2.start(); nodes.push(src, lfo, lfo2);
    // the drops: a tiny falling ping each, panned about; a steady dice so it never sounds like a pattern
    let seed = 4242;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const pan = (v) => { if (!c.createStereoPanner) return out; const p = c.createStereoPanner(); p.pan.value = v; p.connect(out); return p; };
    function drop(t, big) {
      const f = big ? 620 + rnd() * 380 : 1500 + rnd() * 1400, peak = big ? 0.05 + rnd() * 0.03 : 0.012 + rnd() * 0.022, len = big ? 0.16 : 0.05 + rnd() * 0.03;
      const o = c.createOscillator(), g = c.createGain(), bq = F("bandpass", f, 2.5);
      o.type = "sine"; o.frequency.setValueAtTime(f * (big ? 1.5 : 1.25), t); o.frequency.exponentialRampToValueAtTime(f * (big ? 0.7 : 0.6), t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(bq).connect(g).connect(pan((rnd() * 2 - 1) * 0.7)); o.start(t); o.stop(t + len + 0.05);
    }
    let next = c.currentTime + 0.3, nextBig = c.currentTime + 1.5 + rnd() * 2;
    function plan(until) {
      while (next < until) { drop(next, false); next += 0.06 + -Math.log(1 - rnd() * 0.98) * 0.2; }   // about four a second
      while (nextBig < until) { drop(nextBig, true); nextBig += 1.6 + rnd() * 3.2; }
    }
    if (offline) plan(offline);
    return { plan, stop(t) { nodes.forEach((x) => { try { x.stop(t); } catch (e) { /* already */ } }); } };
  }
  return { voice: rainVoice, LEVEL: 0.014 };
})();
