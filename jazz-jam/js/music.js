/* Jazz Jam: the band's sound, made with the Web Audio API (no sound files).
 *
 * The voices: Lion's upright bass and Leelee's piano are drawn once into little sound buffers (additive tones, the
 * same recipe as the idea-stage samples), Luigi's sax and Snowball's muted trumpet are live oscillators with their
 * own tone shapes and a slow vibrato, and Pepper's brushes, ride and rim are filtered noise and metal partials.
 * Everything goes through the house chain: one master gain, a gentle compressor, a safety limiter.
 *
 * The clock is the audio clock. A lookahead scheduler (every 25 ms, 0.2 s ahead) books each note at its exact
 * audioContext time; the game reads JJ_MUSIC.heard() (the song time the ear is hearing now, output latency taken off)
 * to draw the notes and judge the taps. Each chart note (Lion's bass) is booked soft; a hit turns it up to full, and
 * letting go of a hold early lets it fall back. A missed note still plays, just softer: the song never stops.
 *
 * Every sound calls its haptic (cozyHaptic, iPhone app only) before the sound check, so a muted game still buzzes.
 *
 * A guest page (the museum's Jazz Lounge, which plays the songs on request) calls host(ctx, out) once as it loads:
 * from then on this file makes no audio of its own and never wakes on a tap; it plays on the page's own context, into
 * the page's own node `out` (instead of the house chain), and the page owns the sound switch, the level and pausing.
 * host(null) at load just marks the page a guest until it has a context to lend. */
window.JJ_MUSIC = (() => {
  "use strict";
  let ctx = null, master = null, room = null, tone_ = null, warm_ = null, on = true, guest = null;
  const VOLUME = 0.16;
  const SOFT = 0.3;          // a chart note nobody plucked
  const AUTO = 0.78;         // a bass note that plays by itself (Easy's in-between notes, the curtain call)

  function outChain(c, input) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    input.connect(comp).connect(lim).connect(c.destination);
  }
  function build(given) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC && !given) return null;
    let c = given; if (!c) { try { c = new AC({ latencyHint: "interactive" }); } catch (e) { c = new AC(); } }
    master = c.createGain(); master.gain.value = on ? VOLUME : 0;
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 9000;
    // a low shelf that warms the bottom end as the groove rises (0 dB at rest)
    const sh = c.createBiquadFilter(); sh.type = "lowshelf"; sh.frequency.value = 220; sh.gain.value = 0;
    master.connect(sh).connect(lp); if (guest && guest.ctx === c) lp.connect(guest.out); else outChain(c, lp); tone_ = lp; warm_ = sh;
    // a small warm room
    const len = Math.floor(c.sampleRate * 1.5), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = i < c.sampleRate * 0.012 ? 0 : (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4); }
    const verb = c.createConvolver(), soft = c.createBiquadFilter(); verb.buffer = ir; soft.type = "lowpass"; soft.frequency.value = 4200;
    room = c.createGain(); room.gain.value = 0.22; room.connect(soft).connect(verb).connect(master);
    c.__born = performance.now();
    return c;
  }
  function ensure() {
    if (guest) { if (!guest.ctx) return null; if (ctx !== guest.ctx) { ctx = build(guest.ctx); bank = null; } return ctx; }
    if (!ctx) { ctx = build(); bank = null; }
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  // Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but silent. Once the page has
  // been hidden or reshown, the next real tap builds a fresh context and plays a silent blip to unlock it. (A song is
  // always paused when the page hides, so the clock is never swapped under a playing song.)
  let stale = false;
  document.addEventListener("visibilitychange", () => { stale = true; });
  window.addEventListener("pageshow", () => { stale = true; });
  function revive() {
    if (guest) return;   // a guest page wakes its own audio
    const stuck = ctx && (stale || ctx.__houseStuck || ctx.state !== "running") && performance.now() - (ctx.__born || 0) > 1000;
    if (ctx && !stuck) { stale = false; if (ctx.state !== "running") ctx.resume().catch(() => {}); return; }
    if (song && song.running) { stale = false; ensure(); return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; bank = null;
    const c = ensure(); if (!c) return;
    stale = false;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0);
    if (onRevive) onRevive();
  }
  let onRevive = null;
  ["touchend", "pointerdown", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  let timers = [];
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round(at * 1000);
    if (ms <= 4) window.cozyHaptic(kind); else timers.push(setTimeout(() => window.cozyHaptic(kind), ms));
  }

  // ---------- the drawn voices ----------
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  let bank = null;   // { ctx, bass: {midi: AudioBuffer}, piano: {...}, noise, ride (the crashes' metal), rideV (the ride's), wave }
  function additive(c, f0, secs, parts, attack, thump) {
    const sr = c.sampleRate, n = Math.floor(secs * sr), buf = c.createBuffer(1, n, sr), d = buf.getChannelData(0);
    for (const [k, amp, tau, B] of parts) {
      const f = k * f0 * Math.sqrt(1 + (B || 0) * k * k);
      if (f > sr * 0.42 || f > 7000) continue;
      const w = 2 * Math.PI * f / sr, dec = Math.exp(-1 / (tau * sr)), cw = Math.cos(w), sw = Math.sin(w);
      let s = Math.sin(k * 0.3), co = Math.cos(k * 0.3), e = amp;
      for (let i = 0; i < n; i++) { d[i] += s * e; const ns = s * cw + co * sw; co = co * cw - s * sw; s = ns; e *= dec; }
    }
    const a = Math.floor(attack * sr);
    for (let i = 0; i < a && i < n; i++) d[i] *= i / a;
    if (thump) { let lp = 0; for (let i = 0; i < Math.min(n, sr * 0.08); i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.06; d[i] += lp * thump * Math.exp(-i / (sr * 0.018)); } }
    const f = Math.floor(0.03 * sr); for (let i = 0; i < f; i++) d[n - 1 - i] *= i / f;
    return buf;
  }
  function bassBuf(c, m) {
    const amps = [1, 0.78, 0.5, 0.32, 0.2, 0.13, 0.08, 0.05, 0.03, 0.02];
    return additive(c, mtof(m), 4.2, amps.map((a, i) => [i + 1, a, 1.6 / (1 + 0.75 * i)]), 0.004, 0.9);
  }
  // a held note: the same pluck, but it rings on (its overtones fade slowly), so a hold still sounds right up to the
  // moment its tail reaches the ring (the longest hold, a ballad's last note, is about 3.5 s)
  function heldBuf(c, m) {
    const amps = [1, 0.78, 0.5, 0.32, 0.2, 0.13, 0.08, 0.05, 0.03, 0.02];
    return additive(c, mtof(m), 3.8, amps.map((a, i) => [i + 1, a * (i ? 0.85 : 1), 7 / (1 + 0.35 * i)]), 0.004, 0.9);
  }
  function pianoBuf(c, m) {
    const parts = []; for (let k = 1; k <= 11; k++) parts.push([k, (1 / Math.pow(k, 1.6)) * (k < 4 ? 1 : 0.7), 1.8 / (1 + 0.5 * k), 0.0003]);
    const b = additive(c, mtof(m), 3.0, parts, 0.003, 0);
    const d = b.getChannelData(0), sr = c.sampleRate; for (let i = 0; i < sr * 0.2; i++) d[i] *= 1 + 0.35 * Math.exp(-i / (sr * 0.06));
    return b;
  }
  function noiseBuf(c, secs) { const n = Math.floor(c.sampleRate * secs), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
  // Pepper's ride cymbal: the steady "tss" of the swing songs, the soft ride the brushes, waltz and rock songs get at
  // groove 2, and the hits at the end. Every song plays this one voice. To hear another sound, point RIDE at it.
  //   metal: the ringing partials [Hz, level, ring (s, optional)]; ring: how long they ring; hiss: the stick's noise
  //   and hissFade (s); secs: the sound's length; lp, q: its lowpass; vol, pan, wet: its level, place and room;
  //   cut: [hold (s), fade (s)] to damp it early (optional)
  const RIDES = {
    now: { metal: [[3150, 1], [4280, 0.7], [5360, 0.55], [6900, 0.4], [2520, 0.5]], ring: 0.45, hiss: 1.1, hissFade: 0.1, secs: 1.4, lp: 6000, q: 0.4, vol: 0.085, pan: 0.38, wet: 0.3 },
    // B: a soft brushed ride: darker metal, a short brushy wash, damped early
    brushed: { metal: [[2650, 0.5], [3500, 0.35], [4300, 0.22], [2100, 0.3]], ring: 0.22, hiss: 0.9, hissFade: 0.07, secs: 0.9, lp: 3400, q: 0.3, vol: 0.19, pan: 0.38, wet: 0.3, cut: [0.08, 0.16] },
    // C: a warm, low ting: lower metal with a small bell that rings a little longer, hardly any hiss
    ting: { metal: [[1760, 0.8], [2350, 0.55], [2940, 0.5, 0.6], [3700, 0.22], [1180, 0.25]], ring: 0.3, hiss: 0.25, hissFade: 0.04, secs: 1, lp: 4200, q: 0.5, vol: 0.105, pan: 0.38, wet: 0.3, cut: [0.12, 0.22] },
    // E: halfway between now and brushed: the same metal, a little darker, shorter and softer
    blend: { metal: [[3150, 1], [4280, 0.7], [5360, 0.55], [6900, 0.4], [2520, 0.5]], ring: 0.32, hiss: 1, hissFade: 0.085, secs: 1.2, lp: 3700, q: 0.35, vol: 0.1, pan: 0.38, wet: 0.3, cut: [0.15, 0.3] },
    // F: now with its harsh top tamed: the same body and ring through a lower lowpass, a little softer
    warmA: { metal: [[3150, 1], [4280, 0.7], [5360, 0.55], [6900, 0.4], [2520, 0.5]], ring: 0.45, hiss: 1.1, hissFade: 0.1, secs: 1.4, lp: 4800, q: 0.4, vol: 0.069, pan: 0.38, wet: 0.3 },
    // D: a gentle closed hi-hat tick in place of the cymbal's wash
    tick: { metal: [[3400, 0.25, 0.03], [4700, 0.15, 0.025]], ring: 0.03, hiss: 1, hissFade: 0.02, secs: 0.25, lp: 3400, q: 0.6, vol: 0.7, pan: 0.38, wet: 0.15, cut: [0.03, 0.02] },
  };
  const RIDE = RIDES.blend;   // the ride every song plays (the crashes keep RIDES.now's metal whichever is picked)
  function rideBuf(c, r) {
    const sr = c.sampleRate, n = Math.floor(sr * r.secs), b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
    r.metal.forEach(([f, a, ring]) => { const k = sr * (ring || r.ring); for (let i = 0; i < n; i++) d[i] += a * Math.sin(2 * Math.PI * f * i / sr + f) * Math.exp(-i / k); });
    let hp = 0, prev = 0; for (let i = 0; i < n; i++) { const x = Math.random() * 2 - 1; hp = 0.85 * (hp + x - prev); prev = x; d[i] += hp * r.hiss * Math.exp(-i / (sr * r.hissFade)); }
    for (let i = 0; i < 90; i++) d[i] *= i / 90;
    return b;
  }
  function hornWave(c, kind) {
    // the tone shape at about A4: a soft hump of overtones (the mute's for the trumpet, a reedier one for the sax)
    const N = 24, re = new Float32Array(N), im = new Float32Array(N), f0 = 440;
    for (let k = 1; k < N; k++) {
      const fk = k * f0;
      if (kind === "twang") { const form = Math.exp(-Math.pow(Math.log2(fk / 2000), 2) / 1.0); im[k] = (1 / Math.pow(k, 0.85)) * (0.3 + form) * (k % 2 ? 1 : 0.65); }
      else if (kind === "fiddle") { const form = Math.exp(-Math.pow(Math.log2(fk / 1300), 2) / 0.9) + 0.5 * Math.exp(-Math.pow(Math.log2(fk / 2700), 2) / 0.5); im[k] = (1 / k) * (0.2 + form); }
      // the Country and Rockabilly crates' own voices (tw...): a pedal steel, a banjo, a surf guitar, doo-wop oohs
      else if (kind === "twSteel") { const form = Math.exp(-Math.pow(Math.log2(fk / 1500), 2) / 1.1); im[k] = (1 / Math.pow(k, 1.25)) * (0.35 + form); }
      else if (kind === "twBanjo") { const form = Math.exp(-Math.pow(Math.log2(fk / 2600), 2) / 0.8) + 0.4 * Math.exp(-Math.pow(Math.log2(fk / 900), 2) / 0.4); im[k] = (1 / Math.pow(k, 0.7)) * (0.15 + form) * (k % 3 ? 1 : 0.5); }
      else if (kind === "twSurf") { const form = Math.exp(-Math.pow(Math.log2(fk / 1700), 2) / 0.9); im[k] = (1 / Math.pow(k, 0.9)) * (0.3 + form) * (k % 2 ? 1 : 0.55); }
      else if (kind === "twOoh") { const form = Math.exp(-Math.pow(Math.log2(fk / 420), 2) / 0.35) + 0.35 * Math.exp(-Math.pow(Math.log2(fk / 850), 2) / 0.3); im[k] = (1 / Math.pow(k, 1.6)) * (0.05 + form); }
      else if (kind === "trumpet") { const form = Math.exp(-Math.pow(Math.log2(fk / 1250), 2) / 0.7); im[k] = (1 / Math.pow(k, 0.9)) * (0.25 + form); }
      else { const form = Math.exp(-Math.pow(Math.log2(fk / 800), 2) / 1.2); im[k] = (1 / Math.pow(k, 1.1)) * (0.4 + form) * (k % 2 ? 1 : 0.72); }
    }
    return c.createPeriodicWave(re, im);
  }
  const bankTodo = () => { const todo = []; for (let m = 38; m <= 60; m++) todo.push(["bass", m]); for (let m = 38; m <= 60; m++) todo.push(["held", m]); for (let m = 52; m <= 88; m++) todo.push(["piano", m]); return todo; };
  function bankBase(c) { const b = { ctx: c, bass: {}, held: {}, piano: {}, ready: false, wait: [] }; b.noise = noiseBuf(c, 2); b.ride = rideBuf(c, RIDES.now); b.rideV = RIDE === RIDES.now ? b.ride : rideBuf(c, RIDE); b.wave = { trumpet: hornWave(c, "trumpet"), sax: hornWave(c, "sax"), twang: hornWave(c, "twang"), fiddle: hornWave(c, "fiddle"), twSteel: hornWave(c, "twSteel"), twBanjo: hornWave(c, "twBanjo"), twSurf: hornWave(c, "twSurf"), twOoh: hornWave(c, "twOoh") }; return b; }
  // draw the bank a few notes at a time, so the page never stalls
  function prepare(done) {
    const c = ensure(); if (!c) { if (done) done(); return; }
    if (bank && bank.ctx === c) { if (bank.ready) { if (done) done(); } else bank.wait.push(done); return; }
    const me = bank = bankBase(c); me.wait.push(done);
    const todo = bankTodo();
    (function step() {
      if (bank !== me) return;
      const t = performance.now();
      while (todo.length && performance.now() - t < 12) { const [k, m] = todo.shift(); me[k][m] = k === "bass" ? bassBuf(c, m) : k === "held" ? heldBuf(c, m) : pianoBuf(c, m); }
      if (todo.length) setTimeout(step, 0);
      else { me.ready = true; const w = me.wait; me.wait = []; w.forEach((f) => f && f()); }
    })();
  }

  // ---------- one sound at time t on a bus ----------
  const pans = { bass: 0, piano: -0.32, drums: 0.3, sax: -0.18, trumpet: 0.2, twang: 0.2, fiddle: -0.18, twSteel: 0.24, twBanjo: 0.3, twSurf: 0.22, twOoh: 0.12 };
  function voiceOut(c, bus, pan, wet) {
    const g = c.createGain();
    let last = g;
    if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); last = p; }
    last.connect(bus);
    if (wet) { const s = c.createGain(); s.gain.value = wet; last.connect(s).connect(bus.wet); }
    return g;
  }
  function playBuf(c, bus, buf, t, dur, vol, pan, wet, rel = 0.1) {
    if (!buf) return null;
    const src = c.createBufferSource(), g = voiceOut(c, bus, pan, wet);
    src.buffer = buf; src.connect(g);
    g.gain.setValueAtTime(vol, t);
    const end = t + Math.max(0.05, Math.min(dur, buf.duration - rel - 0.02));
    g.gain.setValueAtTime(vol, end); g.gain.linearRampToValueAtTime(0.0001, end + rel);
    src.start(t); src.stop(end + rel + 0.02);
    return { g, src, end, at: t };
  }
  function noiseHit(c, bus, t, o) {
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = voiceOut(c, bus, o.pan == null ? pans.drums : o.pan, o.wet == null ? 0.25 : o.wet);
    src.buffer = bank.noise; f.type = o.type || "bandpass"; f.frequency.value = o.f; f.Q.value = o.q || 0.8;
    src.connect(f).connect(g);
    const a = o.attack || 0.002, d = o.dur || 0.1;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.vol, t + a);
    if (o.swell) g.gain.linearRampToValueAtTime(0.0001, t + Math.max(a + 0.02, d));
    else g.gain.setTargetAtTime(0.0001, t + a, d / 3);
    src.start(t, Math.random() * 0.6); src.stop(t + Math.max(a, d) + 0.3);
  }
  function tone(c, bus, t, o) {
    const osc = c.createOscillator(), g = voiceOut(c, bus, o.pan || 0, o.wet == null ? 0.2 : o.wet);
    osc.type = o.type || "sine"; osc.frequency.setValueAtTime(o.from || o.f, t);
    if (o.from) osc.frequency.exponentialRampToValueAtTime(o.f, t + (o.bend || 0.04));
    osc.connect(g);
    const a = o.attack || 0.003;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.vol, t + a); g.gain.setTargetAtTime(0.0001, t + a, (o.dur || 0.1) / 3);
    osc.start(t); osc.stop(t + (o.dur || 0.1) * 2 + 0.05);
  }
  // each voice's shape: vibrato speed and depth, tone, attack, level, breath, the scoop into the note, and pluck (a
  // plucked twang dies away instead of holding)
  const HP = {
    trumpet: { lfo: 5.4, vib: 0.006, lp: 3000, a: 0.03, v: 0.07, br: 2400, scoop: 0.985, st: 0.05 },
    sax: { lfo: 4.8, vib: 0.006, lp: 2200, a: 0.045, v: 0.085, br: 1500, scoop: 0.985, st: 0.05 },
    twang: { lfo: 6, vib: 0.003, lp: 3400, a: 0.004, v: 0.08, br: 3000, scoop: 0.99, st: 0.02, pluck: true },
    fiddle: { lfo: 5.8, vib: 0.008, lp: 2600, a: 0.08, v: 0.07, br: 1800, scoop: 0.965, st: 0.09 },
    // tw...: the Country and Rockabilly crates' voices. sus and dec: a pluck's ring (its level after the pick, and how
    // fast it falls); wet: its room; trem: a surf guitar's tremolo-picked long notes; air: the oohs have no breath
    twSteel: { lfo: 5.2, vib: 0.005, lp: 3200, a: 0.07, v: 0.075, br: 2600, scoop: 0.94, st: 0.2, wet: 0.45 },
    twBanjo: { lfo: 6, vib: 0, lp: 5200, a: 0.002, v: 0.075, br: 4200, scoop: 1, st: 0.01, pluck: true, sus: 0.08, dec: 0.07 },
    twSurf: { lfo: 6, vib: 0.004, lp: 3600, a: 0.003, v: 0.085, br: 3200, scoop: 0.99, st: 0.02, pluck: true, sus: 0.45, dec: 0.25, wet: 0.75, trem: 11 },
    twOoh: { lfo: 5, vib: 0.007, lp: 1700, a: 0.16, v: 0.11, br: 1000, scoop: 0.99, st: 0.08, wet: 0.5, air: 0 },
  };
  function horn(c, bus, t, m, dur, inst, vol) {
    const P = HP[inst] || HP.sax;
    const f = mtof(m), osc = c.createOscillator(), lp = c.createBiquadFilter(), g = voiceOut(c, bus, pans[inst] || 0, P.wet || 0.32);
    osc.setPeriodicWave(bank.wave[inst] || bank.wave.sax); osc.frequency.setValueAtTime(f * P.scoop, t); osc.frequency.exponentialRampToValueAtTime(f, t + P.st);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = P.lfo;
    lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(dur > 0.5 ? f * P.vib : 0, t + Math.min(0.45, dur * 0.6) + 0.01); lfo.connect(lg).connect(osc.frequency);
    lp.type = "lowpass"; lp.frequency.value = P.lp; lp.Q.value = 0.6;
    const a = P.a, v = vol * P.v, hold = Math.max(a + 0.2, dur);
    if (P.trem && dur > 0.3) {   // tremolo picking: the long note re-picked fast, its level dipping and rising
      const tg = c.createGain(), tl = c.createOscillator(), td = c.createGain(); tl.type = "triangle"; tl.frequency.value = P.trem;
      tg.gain.value = 0.6; td.gain.value = 0.4; tl.connect(td).connect(tg.gain); osc.connect(lp).connect(tg).connect(g); tl.start(t); tl.stop(t + hold + 0.2);
    } else osc.connect(lp).connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a);
    if (P.pluck && P.trem && dur > 0.3) g.gain.setTargetAtTime(v * 0.7, t + a, 0.4);
    else if (P.pluck) g.gain.setTargetAtTime(v * (P.sus == null ? 0.3 : P.sus), t + a, P.dec || 0.12); else g.gain.linearRampToValueAtTime(v * 0.82, t + a + 0.2);
    if (P.pluck) g.gain.setTargetAtTime(0.0001, t + hold, 0.03); else { g.gain.setValueAtTime(v * 0.82, t + hold); g.gain.linearRampToValueAtTime(0.0001, t + hold + 0.09); }
    const br = c.createBufferSource(), bf = c.createBiquadFilter(), bg = c.createGain(); br.buffer = bank.noise; bf.type = "bandpass"; bf.frequency.value = P.br; bf.Q.value = 1;
    bg.gain.setValueAtTime(0.0001, t); bg.gain.linearRampToValueAtTime(v * (P.air == null ? 0.18 : P.air || 0.0001), t + 0.02); bg.gain.setTargetAtTime(0.0001, t + 0.03, 0.05);
    br.connect(bf).connect(bg).connect(g);
    const end = t + hold + 0.15;
    osc.start(t); lfo.start(t); br.start(t, Math.random()); osc.stop(end); lfo.stop(end); br.stop(t + 0.3);
  }
  // ---------- full metal's guitars: oscillators through hard clipping and a speaker-cab filter ----------
  const clipCurves = {};
  function clipCurve(drive) {   // asymmetric tanh: a little more bite on one side, like a real amp
    if (clipCurves[drive]) return clipCurves[drive];
    const n = 2048, cv = new Float32Array(n), k = Math.tanh(drive * 0.25);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; cv[i] = (Math.tanh(drive * x + 0.25) - k) / (1 + Math.abs(k)); }
    return (clipCurves[drive] = cv);
  }
  // the amp: drive in, clip, the cab's mid bump and top roll-off, out to a voice
  function amp(c, out, drive, mid, top) {
    const pre = c.createGain(), sh = c.createWaveShaper(), hp = c.createBiquadFilter(), pk = c.createBiquadFilter(), lp = c.createBiquadFilter();
    pre.gain.value = 1; sh.curve = clipCurve(drive); sh.oversample = "2x";
    hp.type = "highpass"; hp.frequency.value = 110; pk.type = "peaking"; pk.frequency.value = mid; pk.gain.value = 6; pk.Q.value = 0.9;
    lp.type = "lowpass"; lp.frequency.value = top; lp.Q.value = 0.8;
    pre.connect(sh).connect(hp).connect(pk).connect(lp).connect(out);
    return pre;
  }
  // the lead guitar: a sawtooth and a square, bends, wide vibrato, pinch squeals and dive bombs
  function shredLead(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.08, e.d * beatLen), g = voiceOut(c, bus, e.side ? -0.35 : 0.15, 0.35), inp = amp(c, g, 9, 1800, 6200);
    const v = 0.075 * V, end = t + dur + 0.12;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.setValueAtTime(v, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.1);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 6.2;
    lg.gain.setValueAtTime(0, t); if (dur > 0.3) lg.gain.linearRampToValueAtTime(f * 0.022, t + Math.min(dur, 0.5));
    lfo.connect(lg);
    [["sawtooth", 1], ["square", 1.004]].forEach(([type, k]) => {
      const o = c.createOscillator(), og = c.createGain(); o.type = type; og.gain.value = type === "square" ? 0.5 : 0.7;
      const ff = f * k;
      if (e.bend) { o.frequency.setValueAtTime(ff * 0.891, t); o.frequency.exponentialRampToValueAtTime(ff, t + 0.12); } else o.frequency.setValueAtTime(ff, t);
      if (e.dive) { o.frequency.setValueAtTime(ff, t + dur * 0.35); o.frequency.exponentialRampToValueAtTime(ff * 0.25, t + dur); }
      lg.connect(o.frequency); o.connect(og).connect(inp); o.start(t); o.stop(end);
    });
    if (e.pinch) {   // the squeal: a high harmonic that leaps out and bends up
      const o = c.createOscillator(), og = c.createGain(); o.type = "sawtooth";
      o.frequency.setValueAtTime(f * 3, t); o.frequency.exponentialRampToValueAtTime(f * 3.2, t + 0.18);
      og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(0.6, t + 0.01); og.gain.setTargetAtTime(0.0001, t + 0.05, 0.08);
      o.connect(og).connect(inp); o.start(t); o.stop(t + 0.5);
    }
    lfo.start(t); lfo.stop(end);
  }
  // the rhythm guitars: a power chord (root, fifth, octave), palm-muted, double-tracked left and right
  function rhythmGtr(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.06, e.d * beatLen * 0.9);
    [[-0.6, 0, 1], [0.6, 0.009, 1.003]].forEach(([pan, dt, k]) => {
      const g = voiceOut(c, bus, pan, 0.12), inp = amp(c, g, 7, 1300, 4600), t1 = t + dt, v = 0.05 * V;
      g.gain.setValueAtTime(0.0001, t1); g.gain.linearRampToValueAtTime(v, t1 + 0.004);
      if (dur < 0.5) g.gain.setTargetAtTime(v * 0.45, t1 + 0.03, 0.05);
      g.gain.setValueAtTime(dur < 0.5 ? v * 0.4 : v, t1 + dur); g.gain.linearRampToValueAtTime(0.0001, t1 + dur + 0.05);
      [1, 1.5, 2].forEach((h) => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = f * h * k; o.connect(inp); o.start(t1); o.stop(t1 + dur + 0.08); });
    });
  }
  // the last chord's feedback: a high note swelling and howling
  function squeal(c, bus, t, e, V) {
    const f = mtof(e.m), dur = e.d * beatLen, g = voiceOut(c, bus, 0.2, 0.4), inp = amp(c, g, 10, 2400, 6500), o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.06, t + dur);
    lfo.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.03, t + dur); lfo.connect(lg).connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.04 * V, t + dur * 0.4); g.gain.setValueAtTime(0.04 * V, t + dur * 0.8); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(inp); o.start(t); lfo.start(t); o.stop(t + dur + 0.1); lfo.stop(t + dur + 0.1);
  }
  // the metal song's bass: warm overdrive (a soft clip, then a lowpass so it never fizzes), on its own little bus
  function heavyBus(c, bus, hard) {
    const pre = c.createGain(), sh = c.createWaveShaper(), lp = c.createBiquadFilter(), out = c.createGain(), n = 1024, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; curve[i] = Math.tanh(2.4 * x) / Math.tanh(2.4); }
    sh.curve = curve; pre.gain.value = hard ? 3.6 : 1.8; lp.type = "lowpass"; lp.frequency.value = hard ? 2600 : 1500; lp.Q.value = 0.7; out.gain.value = 0.55;
    pre.connect(sh).connect(lp).connect(out).connect(bus); pre.wet = bus.wet;
    return pre;
  }
  // ---------- pop (Glitter Paws): a bright synth lead, a plucky synth, a soft pad, a riser, a punchy bass ----------
  // Only the pop song books these kinds, so every other song sounds exactly as it did.
  // the synth lead: a square and a saw a hair apart, a quick filter blip on each note, a small scoop and a late vibrato
  function synthLead(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.1, e.d * beatLen), g = voiceOut(c, bus, e.side ? -0.3 : 0.12, 0.3), lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.Q.value = 1.1; lp.frequency.setValueAtTime(6000, t); lp.frequency.setTargetAtTime(3400, t + 0.01, 0.12); lp.connect(g);
    const v = 0.06 * V, end = t + dur + 0.4;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.setTargetAtTime(v * 0.75, t + 0.01, 0.1); g.gain.setTargetAtTime(0.0001, t + dur, 0.05);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.6;
    lg.gain.setValueAtTime(0, t); if (dur > 0.45) { lg.gain.setValueAtTime(0, t + 0.25); lg.gain.linearRampToValueAtTime(f * 0.005, t + Math.min(dur, 0.6)); }
    lfo.connect(lg);
    [["square", 0.9965, 0.55], ["sawtooth", 1.0035, 0.5]].forEach(([type, k, a]) => {
      const o = c.createOscillator(), og = c.createGain(); o.type = type; og.gain.value = a;
      o.frequency.setValueAtTime(f * k * 0.992, t); o.frequency.exponentialRampToValueAtTime(f * k, t + 0.03);
      lg.connect(o.frequency); o.connect(og).connect(lp); o.start(t); o.stop(end);
    });
    lfo.start(t); lfo.stop(end);
  }
  // the plucky synth: two saws through a lowpass that snaps shut, a short ring
  function pluck(c, bus, t, e, V) {
    const f = mtof(e.m), g = voiceOut(c, bus, e.pan == null ? -0.28 : e.pan, 0.38), lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.Q.value = 3; lp.frequency.setValueAtTime(5200, t); lp.frequency.setTargetAtTime(1100, t + 0.004, 0.09); lp.connect(g);
    const v = 0.055 * V, ring = Math.min(0.32, Math.max(0.1, (e.d || 0.5) * beatLen * 0.6));
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.setTargetAtTime(0.0001, t + 0.004, ring);
    [0.996, 1.004].forEach((k) => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = f * k; o.connect(lp); o.start(t); o.stop(t + ring * 6 + 0.05); });
  }
  // the pad: three saws spread a little, a slow swell, through a dark lowpass
  function pad(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.3, e.d * beatLen), g = voiceOut(c, bus, e.pan || 0, 0.5), lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.Q.value = 0.5; lp.frequency.value = 1500; lp.connect(g);
    const v = 0.016 * V, a = Math.min(0.3, dur * 0.4);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.35);
    [0.994, 1, 1.006].forEach((k) => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = f * k; o.connect(lp); o.start(t); o.stop(t + dur + 0.4); });
  }
  // the lift into a chorus: noise rising through a band-pass that sweeps up
  function riser(c, bus, t, e, V) {
    const dur = (e.d || 8) * beatLen, src = c.createBufferSource(), bp = c.createBiquadFilter(), g = voiceOut(c, bus, 0, 0.45);
    src.buffer = bank.noise; src.loop = true; bp.type = "bandpass"; bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(500, t); bp.frequency.exponentialRampToValueAtTime(5200, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05 * V, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.06);
    src.connect(bp).connect(g); src.start(t); src.stop(t + dur + 0.1);
  }
  // the pop bass: Lion's bass with a little more push (a light clip and a bump at the pluck's click), never fizzy
  function punchBus(c, bus) {
    const pre = c.createGain(), sh = c.createWaveShaper(), pk = c.createBiquadFilter(), lp = c.createBiquadFilter(), out = c.createGain(), n = 1024, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; curve[i] = Math.tanh(1.6 * x) / Math.tanh(1.6); }
    sh.curve = curve; pre.gain.value = 1.25; pk.type = "peaking"; pk.frequency.value = 950; pk.gain.value = 4; pk.Q.value = 1;
    lp.type = "lowpass"; lp.frequency.value = 3200; lp.Q.value = 0.7; out.gain.value = 0.52;
    pre.connect(sh).connect(pk).connect(lp).connect(out).connect(bus); pre.wet = bus.wet;
    return pre;
  }
  // ---------- pop and idol pop's own voices (songs.js ipBar; every kind starts with "ip") ----------
  // No other song plays these, so adding them changes nothing else. No dice: only the noise is read at a random
  // place, as the drums do.
  // a big, punchy kick: a sine dropping fast from a click
  function ipKick(c, bus, t, e, V) {
    tone(c, bus, t, { f: 50, from: 165, bend: 0.045, vol: 0.4 * V, dur: 0.26, pan: 0, wet: 0.04 });
    noiseHit(c, bus, t, { f: 3600, q: 0.8, vol: 0.045 * V, dur: 0.012, attack: 0.001, pan: 0, wet: 0 });
  }
  // a fat pop snare: a bright crack, a body tone and a big room
  function ipSnare(c, bus, t, e, V) {
    noiseHit(c, bus, t, { f: 2100, q: 0.6, vol: 0.15 * V, dur: 0.22, attack: 0.001, wet: 0.55, pan: 0.05 });
    noiseHit(c, bus, t, { type: "highpass", f: 5200, q: 0.5, vol: 0.05 * V, dur: 0.1, attack: 0.001, wet: 0.3, pan: 0.05 });
    tone(c, bus, t, { f: 196, from: 280, bend: 0.03, vol: 0.08 * V, dur: 0.09, pan: 0.05, wet: 0.3 });
  }
  // a gentle, even clip (no offset, so a waiting voice stays silent)
  let ipCurve = null;
  const ipSoftCurve = () => { if (!ipCurve) { ipCurve = new Float32Array(1024); for (let i = 0; i < 1024; i++) ipCurve[i] = Math.tanh(1.6 * ((i / 1023) * 2 - 1)) / Math.tanh(1.6); } return ipCurve; };
  // the trap sub under Lion: a long low sine falling into its note, lightly driven
  function ip808(c, bus, t, e, V) {
    const f = mtof(e.m || 31), dur = Math.max(0.2, (e.d || 1) * beatLen), o = c.createOscillator(), sh = c.createWaveShaper(), g = voiceOut(c, bus, 0, 0.03);
    o.frequency.setValueAtTime(f * 2.2, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
    sh.curve = ipSoftCurve(); o.connect(sh).connect(g);
    g.gain.value = 0; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2 * V, t + 0.005); g.gain.setTargetAtTime(0.0001, t + dur * 0.6, dur * 0.25);
    o.start(t); o.stop(t + dur * 1.6 + 0.1);
  }
  // the glossy chord: two saws a note through a closing lowpass; pump swells it in (the sidechained drop chord)
  function ipSaw(c, bus, t, e, V) {
    const notes = e.notes || [], dur = Math.max(0.08, (e.d || 0.5) * beatLen), g = voiceOut(c, bus, e.pan || 0, 0.35), lp = c.createBiquadFilter(), top = e.lp || 5200;
    lp.type = "lowpass"; lp.Q.value = 0.8; lp.frequency.setValueAtTime(top, t); lp.frequency.setTargetAtTime(top * 0.45, t + 0.01, 0.15); lp.connect(g);
    const v = (0.032 * V) / Math.sqrt(Math.max(1, notes.length)), a = e.pump ? Math.min(0.12, dur * 0.5) : 0.006;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.12);
    notes.forEach((m) => [0.993, 1.007].forEach((k) => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = mtof(m) * k; o.connect(lp); o.start(t); o.stop(t + dur + 0.15); }));
  }
  // the build's chord: saws through a lowpass that opens all the way, cut dead at the pause
  function ipSweep(c, bus, t, e, V) {
    const notes = e.notes || [], dur = Math.max(0.5, (e.d || 8) * beatLen), g = voiceOut(c, bus, 0, 0.4), lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.Q.value = 4; lp.frequency.setValueAtTime(250, t); lp.frequency.exponentialRampToValueAtTime(6000, t + dur); lp.connect(g);
    const v = (0.03 * V) / Math.sqrt(Math.max(1, notes.length));
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * 0.3); g.gain.linearRampToValueAtTime(v * 1.3, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.03);
    notes.forEach((m) => [0.99, 1.01].forEach((k) => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = mtof(m) * k; o.connect(lp); o.start(t); o.stop(t + dur + 0.06); }));
  }
  // the chopped synth (the rap bridge, the drops): a saw through two vowel formants, gated short
  const IP_VOWELS = [[730, 1090], [570, 840], [400, 2000], [520, 1190]];
  function ipChop(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.06, Math.min((e.d || 0.5) * beatLen, 0.9)), g = voiceOut(c, bus, e.side ? -0.28 : 0.14, 0.32), o = c.createOscillator();
    o.type = "sawtooth"; o.frequency.setValueAtTime(f * 1.03, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.025);
    IP_VOWELS[(e.vw || 0) % 4].forEach((ff, j) => { const bp = c.createBiquadFilter(), bg = c.createGain(); bp.type = "bandpass"; bp.frequency.value = ff; bp.Q.value = 5; bg.gain.value = j ? 0.6 : 1; o.connect(bp).connect(bg).connect(g); });
    const lo = c.createGain(); lo.gain.value = 0.12; o.connect(lo).connect(g);
    const v = 0.2 * V;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.setValueAtTime(v, t + dur - 0.02); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.start(t); o.stop(t + dur + 0.05);
  }
  // a little bell: one sine bending another, the brightness dying away first
  function ipBell(c, bus, t, e, V) {
    const f = mtof(e.m), g = voiceOut(c, bus, e.pan == null ? 0.25 : e.pan, 0.45), car = c.createOscillator(), mod = c.createOscillator(), mg = c.createGain();
    car.frequency.value = f; mod.frequency.value = f * 3.5; mg.gain.setValueAtTime(f * 1.8, t); mg.gain.setTargetAtTime(f * 0.15, t, 0.12);
    mod.connect(mg).connect(car.frequency); car.connect(g);
    const ring = 0.25 + Math.min(1.2, (e.d || 0.5) * beatLen);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.045 * V, t + 0.002); g.gain.setTargetAtTime(0.0001, t + 0.004, ring / 3);
    car.start(t); mod.start(t); car.stop(t + ring + 0.1); mod.stop(t + ring + 0.1);
  }
  // a marimba-ish mallet (the summer song): a sine and two quick overtones
  function ipMallet(c, bus, t, e, V) {
    const f = mtof(e.m), g = voiceOut(c, bus, e.pan == null ? -0.2 : e.pan, 0.35);
    [[1, 1, 0.12], [4, 0.3, 0.03], [9.2, 0.1, 0.012]].forEach(([k, a, dk]) => {
      const o = c.createOscillator(), og = c.createGain(); o.frequency.value = f * k;
      og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(0.05 * V * a, t + 0.002); og.gain.setTargetAtTime(0.0001, t + 0.003, dk);
      o.connect(og).connect(g); o.start(t); o.stop(t + dk * 7 + 0.05);
    });
  }
  // a whistle: a soft triangle with a scoop and a late vibrato
  function ipWhistle(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.1, (e.d || 0.5) * beatLen), g = voiceOut(c, bus, e.side ? -0.3 : 0.1, 0.4), o = c.createOscillator(), lp = c.createBiquadFilter();
    o.type = "triangle"; o.frequency.setValueAtTime(f * 0.97, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.04);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.2;
    lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(dur > 0.4 ? f * 0.007 : 0, t + Math.min(dur, 0.5) + 0.01); lfo.connect(lg).connect(o.frequency);
    lp.type = "lowpass"; lp.frequency.value = 3800; o.connect(lp).connect(g);
    const v = 0.09 * V;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.linearRampToValueAtTime(v * 0.85, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.08);
    o.start(t); lfo.start(t); o.stop(t + dur + 0.12); lfo.stop(t + dur + 0.12);
  }
  // the disco strings: two saws a note, a soft lowpass; swoop slides up into the chord
  function ipStr(c, bus, t, e, V) {
    const notes = e.notes || [], dur = Math.max(0.1, (e.d || 1) * beatLen), rel = e.rel || 0.15, g = voiceOut(c, bus, e.pan == null ? -0.15 : e.pan, 0.5), lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 2800; lp.Q.value = 0.6; lp.connect(g);
    const v = (0.03 * V) / Math.sqrt(Math.max(1, notes.length)), a = e.a ? e.a * beatLen : 0.02;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + Math.max(a, dur)); g.gain.linearRampToValueAtTime(0.0001, t + Math.max(a, dur) + rel);
    notes.forEach((m) => [0.996, 1.004].forEach((k) => {
      const o = c.createOscillator(), f = mtof(m) * k; o.type = "sawtooth";
      if (e.swoop) { o.frequency.setValueAtTime(f * 0.89, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.16); } else o.frequency.value = f;
      o.connect(lp); o.start(t); o.stop(t + Math.max(a, dur) + rel + 0.05);
    }));
  }
  // the funky guitar: a muted scratch, or a short chord chop
  function ipGtr(c, bus, t, e, V) {
    const g = voiceOut(c, bus, e.pan == null ? 0.35 : e.pan, 0.2), bp = c.createBiquadFilter(), dur = e.mute ? 0.03 : 0.12;
    bp.type = "bandpass"; bp.frequency.value = 1700; bp.Q.value = 1.2; bp.connect(g);
    const v = 0.03 * V;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.002); g.gain.setTargetAtTime(0.0001, t + dur * 0.5, dur * 0.3);
    (e.notes || []).forEach((m) => { const o = c.createOscillator(); o.type = "square"; o.frequency.value = mtof(m); o.connect(bp); o.start(t); o.stop(t + dur + 0.1); });
  }
  // the drop's impact: a deep falling boom and a dark wash
  function ipBoom(c, bus, t, e, V) {
    tone(c, bus, t, { f: 38, from: 90, bend: 0.25, vol: 0.3 * V, dur: 1.1, pan: 0, wet: 0.2 });
    noiseHit(c, bus, t, { type: "lowpass", f: 900, q: 0.5, vol: 0.1 * V, dur: 1, attack: 0.003, wet: 0.6, pan: 0 });
  }
  const IP_VOICES = { ipKick, ipSnare, ip808, ipSaw, ipSweep, ipChop, ipBell, ipMallet, ipWhistle, ipStr, ipGtr, ipBoom };
  // ---------- emo and metalcore's own voices (songs 17 and 18; every kind starts with "ec") ----------
  // No other song plays these, so adding them changes nothing else. They make their own little tone shapes on first
  // use (no dice), and only the scream's breath reads the noise at a random place, like the drums do.
  const ecWaves = new WeakMap();
  function ecWave(c) {   // a clean electric guitar: bright overtones with the pickup's notches
    if (ecWaves.has(c)) return ecWaves.get(c);
    const N = 28, re = new Float32Array(N), im = new Float32Array(N);
    for (let k = 1; k < N; k++) im[k] = Math.abs(Math.sin(Math.PI * k * 0.22)) / Math.pow(k, 1.05);
    const w = c.createPeriodicWave(re, im); ecWaves.set(c, w); return w;
  }
  // the twinkle: a clean, tapped-sounding guitar note that rings on (a bright pluck that darkens as it fades)
  function ecTwinkle(c, bus, t, e, V) {
    const f = mtof(e.m), g = voiceOut(c, bus, e.pan || 0, 0.45), lp = c.createBiquadFilter(), v = 0.05 * V, end = t + Math.max(0.3, e.d * beatLen) + 1.1;
    lp.type = "lowpass"; lp.Q.value = 0.5; lp.frequency.setValueAtTime(6500, t); lp.frequency.setTargetAtTime(1700, t + 0.005, 0.22); lp.connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.002); g.gain.setTargetAtTime(0.0001, t + 0.004, 0.38);
    [[1, 1], [1.0035, 0.35]].forEach(([k, a]) => { const o = c.createOscillator(), og = c.createGain(); o.setPeriodicWave(ecWave(c)); o.frequency.value = f * k; og.gain.value = a; o.connect(og).connect(lp); o.start(t); o.stop(end); });
  }
  // a strummed distorted chord (the emo chorus): the strings one after another (down, or up on the off-beats),
  // double-tracked left and right through the amp
  function ecStrum(c, bus, t, e, V) {
    const dur = Math.max(0.1, e.d * beatLen), notes = e.notes || [];
    [[-0.55, 0, 1], [0.55, 0.008, 1.003]].forEach(([pan, dt, k]) => {
      const g = voiceOut(c, bus, pan, 0.15), inp = amp(c, g, 5, 1200, 4300), t1 = t + dt, v = 0.13 * V, end = t1 + dur + 0.08;
      g.gain.setValueAtTime(0.0001, t1); g.gain.linearRampToValueAtTime(v, t1 + 0.006); g.gain.setTargetAtTime(v * 0.6, t1 + 0.02, 0.15);
      g.gain.setValueAtTime(v * 0.6, t1 + dur); g.gain.linearRampToValueAtTime(0.0001, end);
      notes.forEach((m, j) => { const at = t1 + (e.up ? notes.length - 1 - j : j) * 0.006, o = c.createOscillator(), og = c.createGain(); o.type = "sawtooth"; o.frequency.value = mtof(m) * k;
        og.gain.setValueAtTime(0, at); og.gain.linearRampToValueAtTime(0.45, at + 0.003); o.connect(og).connect(inp); o.start(at); o.stop(end + 0.02); });
    });
  }
  // the singing leads: clean (the emo verse, soft and round), crunch (the emo chorus, a little drive) and harm (the
  // metalcore leads, more drive, wide vibrato, sliding up into the long notes)
  const EC_LEADS = {
    clean: { drive: 0, lp: 2600, a: 0.012, v: 0.07, vib: 0.008, lfo: 5.4, scoop: 0.985, waves: [["triangle", 1], ["sine", 0.5, 2]] },
    crunch: { drive: 5, mid: 1500, top: 4800, a: 0.008, v: 0.1, vib: 0.012, lfo: 5.6, scoop: 0.97, waves: [["sawtooth", 0.7], ["triangle", 0.6, 1.003]] },
    harm: { drive: 8, mid: 1700, top: 5600, a: 0.012, v: 0.088, vib: 0.018, lfo: 6, scoop: 0.99, waves: [["sawtooth", 0.6, 0.996], ["sawtooth", 0.6, 1.004]] },
  };
  function ecSing(c, bus, t, e, V) {
    const P = EC_LEADS[e.voice] || EC_LEADS.clean, f = mtof(e.m), dur = Math.max(0.08, e.d * beatLen), end = t + dur + 0.14;
    const g = voiceOut(c, bus, e.side === 1 ? -0.34 : e.side === 2 ? 0.4 : 0.12, 0.36), v = P.v * V;
    let inp;
    if (P.drive) inp = amp(c, g, P.drive, P.mid, P.top); else { inp = c.createBiquadFilter(); inp.type = "lowpass"; inp.frequency.value = P.lp; inp.Q.value = 0.5; inp.connect(g); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + P.a); g.gain.setTargetAtTime(v * 0.8, t + P.a, 0.2);
    g.gain.setValueAtTime(v * 0.8, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.12);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = P.lfo;
    lg.gain.setValueAtTime(0, t); if (dur > 0.3) { lg.gain.setValueAtTime(0, t + 0.22); lg.gain.linearRampToValueAtTime(f * P.vib, t + Math.min(dur, 0.6)); }
    P.waves.forEach(([type, a, k = 1]) => {
      const o = c.createOscillator(), og = c.createGain(), ff = f * k; o.type = type; og.gain.value = a;
      const from = e.slide && dur > 0.4 ? ff * 0.944 : ff * P.scoop; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(ff, t + (e.slide ? 0.09 : 0.04));
      lg.connect(o.frequency); o.connect(og).connect(inp); o.start(t); o.stop(end);
    });
    lfo.connect(lg); lfo.start(t); lfo.stop(end);
  }
  // the metalcore guitars: a power chord, palm-muted (a dark thump that closes fast) or open (ringing), double-tracked
  function ecChug(c, bus, t, e, V) {
    const f = mtof(e.m), open = !!e.open, dur = Math.max(0.06, e.d * beatLen);
    [[-0.65, 0, 1], [0.65, 0.007, 1.004]].forEach(([pan, dt, k]) => {
      const g = voiceOut(c, bus, pan, open ? 0.14 : 0.06), inp = amp(c, g, 12, 900, open ? 4800 : 3600), t1 = t + dt, v = (open ? 0.13 : 0.17) * V;
      const pre = c.createBiquadFilter(); pre.type = "lowpass"; pre.Q.value = 0.7; pre.connect(inp);
      if (open) pre.frequency.setValueAtTime(3400, t1); else { pre.frequency.setValueAtTime(1900, t1); pre.frequency.setTargetAtTime(240, t1 + 0.004, 0.03); }
      g.gain.setValueAtTime(0.0001, t1); g.gain.linearRampToValueAtTime(v, t1 + 0.003);
      const end = open ? t1 + dur + 0.06 : t1 + Math.min(dur, 0.2) + 0.05;
      if (open) { g.gain.setTargetAtTime(v * 0.7, t1 + 0.02, 0.2); g.gain.setValueAtTime(v * 0.7, t1 + dur); g.gain.linearRampToValueAtTime(0.0001, end); }
      else { g.gain.setTargetAtTime(v * 0.35, t1 + 0.02, 0.04); g.gain.setValueAtTime(v * 0.35, t1 + Math.min(dur, 0.2)); g.gain.linearRampToValueAtTime(0.0001, end); }
      [1, 1.498, 2].forEach((h) => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = f * h * k; o.connect(pre); o.start(t1); o.stop(end + 0.02); });
    });
  }
  // ---------- the screams: ONE swappable voice ----------
  // Songs ask for a scream by KIND only, never by sound: add(beat, "ecScream", { scream: "yell", v: 1 }), with an
  // optional hold: 1.7 to stretch it. The kinds:
  //   yell (the main mid scream, on a hit), shout (an accent at a phrase end, into a chorus), low (a growl),
  //   high (a shriek), short (a bark), long (a held scream)
  // Every scream in every song plays the entry SCREAM points at (the pick line below), so changing that one line
  // changes them all. To try a new sound: add an entry to SCREAMS with all six kinds and point SCREAM at it
  // (tools/render.py --scream NAME renders one without touching the pick line). Each entry: play(c, bus, t, kind,
  // hold, V, pan) and kinds.

  // cute: the little animal screams (the first ones). A buzzy sawtooth (its pitch falling or rising) with a fast
  // flutter (the rasp), plus breathy noise, hard-clipped for grit, then three formant bands sweeping through the vowels
  // ("r-ah", "y-eah", "rawr"). The formants sit a size up from a grown-up's (a short little throat), so they come out
  // squeaky-gritty and cute rather than scary.
  const EC_VOWELS = { a: [730, 1090, 2440], e: [530, 1840, 2480], i: [270, 2290, 3010], o: [570, 840, 2410], u: [300, 870, 2240], r: [490, 1350, 1690] };
  const EC_CRIES = {   // vowels in turn, pitch from and to (Hz), length (s), flutter (Hz), breath, grit
    rah: { path: ["r", "a", "a"], f: [540, 420], secs: 0.4, fl: 34, breath: 0.5, drive: 14 },
    yeah: { path: ["i", "e", "a"], f: [620, 470], secs: 0.48, fl: 30, breath: 0.45, drive: 12 },
    grr: { path: ["r", "r", "o"], f: [300, 250], secs: 0.55, fl: 24, breath: 0.6, drive: 16 },
    eek: { path: ["i", "i", "e"], f: [760, 1000], secs: 0.3, fl: 40, breath: 0.3, drive: 10 },
    hah: { path: ["a", "a", "o"], f: [500, 400], secs: 0.2, fl: 30, breath: 0.9, drive: 12 },
    rawr: { path: ["a", "o", "u"], f: [580, 350], secs: 0.65, fl: 28, breath: 0.5, drive: 14 },
  };
  const EC_SMALL = 1.35;
  function cuteScream(c, bus, t, kind, hold, V, pan) {
    const S = EC_CRIES[SCREAMS.cute.kinds[kind]] || EC_CRIES.rah, secs = S.secs * (hold || 1), end = t + secs;
    const out = voiceOut(c, bus, pan == null ? 0.08 : pan, 0.4), v = 1 * V;
    const src = c.createGain(), pre = c.createGain(), sh = c.createWaveShaper(), hp = c.createBiquadFilter();
    pre.gain.value = 1.6; sh.curve = clipCurve(S.drive); sh.oversample = "2x"; hp.type = "highpass"; hp.frequency.value = 280;
    src.connect(pre).connect(sh).connect(hp);
    const o = c.createOscillator(), am = c.createGain(), fl = c.createOscillator(), fg = c.createGain(), ag = c.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(S.f[0], t); o.frequency.exponentialRampToValueAtTime(S.f[1], end);
    fl.type = "triangle"; fl.frequency.value = S.fl; fg.gain.value = S.f[0] * 0.05; ag.gain.value = 0.35; am.gain.value = 0.65;
    fl.connect(fg).connect(o.frequency); fl.connect(ag).connect(am.gain); o.connect(am).connect(src);
    const n = c.createBufferSource(), nh = c.createBiquadFilter(), ng = c.createGain(); n.buffer = bank.noise; nh.type = "highpass"; nh.frequency.value = 900; ng.gain.value = S.breath * 0.7;
    n.connect(nh).connect(ng).connect(src);
    [[5, 1], [7, 0.75], [8, 0.4]].forEach(([q, a], k) => {
      const bp = c.createBiquadFilter(), bg = c.createGain(); bp.type = "bandpass"; bp.Q.value = q; bg.gain.value = a;
      S.path.forEach((vw, j) => { const fq = EC_VOWELS[vw][k] * EC_SMALL; if (!j) bp.frequency.setValueAtTime(fq, t); else bp.frequency.linearRampToValueAtTime(fq, t + secs * 0.85 * j / (S.path.length - 1)); });
      hp.connect(bp).connect(bg).connect(out);
    });
    out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(v, t + 0.014); out.gain.setTargetAtTime(v * 0.75, t + 0.03, secs * 0.5);
    out.gain.setValueAtTime(v * 0.7, end - 0.07); out.gain.linearRampToValueAtTime(0.0001, end);
    o.start(t); fl.start(t); n.start(t, Math.random()); [o, fl, n].forEach((x) => x.stop(end + 0.05));
  }

  // the harsh voices (fry, guttural, highs, layered): a grown-up screamer's throat, no words.
  //   the source: a sawtooth "voice" whose pitch shakes at random (jitter) and whose loudness shakes at random
  //   (shimmer), beaten by a square an octave down (sub: every other cycle louder, the subharmonic of a growl), plus
  //   rasp noise GATED by the voice's own cycles (the noise bursts once per cycle: what makes a fry scream sound
  //   torn rather than hissy), plus a little ungated breath.
  //   then: driven into a clipper, four formant bands sweeping through the vowels (adult sizes, scaled by size),
  //   a chest resonance and a presence "edge", a steep top cut, a second, gentler clipper (the mic overloading),
  //   and a little room.
  //   the pitch rises into the scream (the breath pushed out) and sags at the end.
  // p: the throat (shared by its kinds); kinds: path (vowels in turn), f [from, peak, end] Hz, secs, rise (s)
  const HV = { a: [700, 1150, 2500, 3350], e: [560, 1700, 2450, 3300], o: [520, 880, 2400, 3250], u: [400, 800, 2300, 3200], i: [330, 2100, 2850, 3450], r: [480, 1300, 1650, 3200] };
  const halfCurves = {};
  function pulseCurve() {   // the gate: only the top of each sawtooth cycle lets the noise through
    if (halfCurves.p) return halfCurves.p;
    const n = 1024, cv = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; cv[i] = x > 0 ? x * x * x : 0; }
    return (halfCurves.p = cv);
  }
  function wobble(c, t, end, fc, depth) {   // slow random wobble (noise through a lowpass), about depth deep
    const n = c.createBufferSource(), lp = c.createBiquadFilter(), g = c.createGain();
    n.buffer = bank.noise; n.loop = true; lp.type = "lowpass"; lp.frequency.value = fc; lp.Q.value = 0.7;
    g.gain.value = depth / (0.577 * Math.sqrt(2 * fc / c.sampleRate));
    n.connect(lp).connect(g); n.start(t, Math.random() * 1.5); n.stop(end + 0.05);
    return g;
  }
  function harshScream(c, bus, t, p, K, hold, V, pan, lag) {
    t += lag || 0;
    const secs = K.secs * (hold || 1), end = t + secs, rise = K.rise || 0.06, v = p.vol * V;
    const out = voiceOut(c, bus, pan == null ? p.pan || 0.04 : pan, p.wet);
    // the voice and its subharmonic
    const o = c.createOscillator(), sub = c.createOscillator(), am = c.createGain(), am2 = c.createGain(), vg = c.createGain();
    o.type = "sawtooth"; sub.type = "square";
    [[o, 1], [sub, 0.5]].forEach(([x, k]) => { x.frequency.setValueAtTime(K.f[0] * k, t); x.frequency.exponentialRampToValueAtTime(K.f[1] * k, t + rise); x.frequency.exponentialRampToValueAtTime(K.f[2] * k, end); });
    const jit = wobble(c, t, end, p.jf, K.f[1] * p.jit), jh = c.createGain(); jh.gain.value = 0.5; jit.connect(o.frequency); jit.connect(jh).connect(sub.frequency);
    am.gain.value = 1 - p.shim * 0.5; wobble(c, t, end, p.sf, p.shim * 0.5).connect(am.gain);
    am2.gain.value = 1 - p.sub * 0.5; const sg = c.createGain(); sg.gain.value = p.sub * 0.5; sub.connect(sg).connect(am2.gain);
    vg.gain.value = p.voiced;
    const mix = c.createGain(), src = c.createGain(); o.connect(vg).connect(mix); mix.connect(am).connect(am2).connect(src);
    // the rasp: noise let through once per cycle, and a little breath
    const rn = c.createBufferSource(), rh = c.createBiquadFilter(), gate = c.createGain(), ps = c.createWaveShaper(), rg = c.createGain();
    rn.buffer = bank.noise; rn.loop = true; rh.type = "highpass"; rh.frequency.value = p.nhp; gate.gain.value = 0; ps.curve = pulseCurve();
    o.connect(ps).connect(gate.gain); rg.gain.value = p.noise; rn.connect(rh).connect(gate).connect(rg).connect(mix);
    const bn = c.createBufferSource(), bh = c.createBiquadFilter(), bgn = c.createGain();
    bn.buffer = bank.noise; bn.loop = true; bh.type = "bandpass"; bh.frequency.value = 2200; bh.Q.value = 0.5; bgn.gain.value = p.air; bn.connect(bh).connect(bgn).connect(src);
    // the throat
    const pre = c.createGain(), sh = c.createWaveShaper(), fs = c.createGain(), chest = c.createBiquadFilter(), edge = c.createBiquadFilter(), sh2 = c.createWaveShaper(), hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), lp2 = c.createBiquadFilter();
    pre.gain.setValueAtTime(0.5, t); pre.gain.linearRampToValueAtTime(1.4, t + rise); pre.gain.setTargetAtTime(1, t + rise, secs * 0.5);
    sh.curve = clipCurve(p.drive1); sh.oversample = "2x"; sh2.curve = clipCurve(p.drive2); sh2.oversample = "2x";
    src.connect(pre).connect(sh);
    p.fg.forEach((a, k) => {
      const bp = c.createBiquadFilter(), bg = c.createGain(); bp.type = "bandpass"; bp.Q.value = p.q[k]; bg.gain.value = a;
      K.path.forEach((vw, j) => { const fq = HV[vw][k] * p.size; if (!j) bp.frequency.setValueAtTime(fq, t); else bp.frequency.linearRampToValueAtTime(fq, t + secs * 0.85 * j / (K.path.length - 1)); });
      sh.connect(bp).connect(bg).connect(fs);
    });
    fs.gain.value = p.fgain;
    chest.type = "peaking"; chest.frequency.value = p.chest[0]; chest.gain.value = p.chest[1]; chest.Q.value = 1.1;
    edge.type = "peaking"; edge.frequency.value = p.edge[0]; edge.gain.value = p.edge[1]; edge.Q.value = 1.4;
    hp.type = "highpass"; hp.frequency.value = p.hp; hp.Q.value = 0.7; [lp, lp2].forEach((x) => { x.type = "lowpass"; x.frequency.value = p.lp; x.Q.value = 0.6; });
    fs.connect(chest).connect(edge).connect(lp).connect(sh2).connect(hp).connect(lp2).connect(out);
    // pushed out: a fast swell, a sag, a clean stop
    out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(v * 0.6, t + rise * 0.4); out.gain.linearRampToValueAtTime(v, t + rise);
    out.gain.setTargetAtTime(v * 0.72, t + rise, secs * 0.7); out.gain.setValueAtTime(v * 0.68, end - 0.08); out.gain.linearRampToValueAtTime(0.0001, end);
    [o, sub].forEach((x) => { x.start(t); x.stop(end + 0.05); });
    rn.start(t, Math.random() * 1.5); bn.start(t, Math.random() * 1.5); rn.stop(end + 0.05); bn.stop(end + 0.05);
  }
  const harsh = (p, kinds) => ({ p, kinds, play: (c, bus, t, kind, hold, V, pan) => harshScream(c, bus, t, p, kinds[kind] || kinds.yell, hold, V, pan) });

  const SCREAMS = {
    // the first ones: little animal screams (squeaky-gritty, cute); each kind plays one of EC_CRIES
    cute: { play: cuteScream, kinds: { yell: "rah", shout: "yeah", low: "grr", high: "eek", short: "hah", long: "rawr" } },
    // fry: a mid-high metalcore fry scream, torn and airy ("ehh-AHH")
    fry: harsh({ size: 1, q: [6, 7, 8, 9], fg: [1, 0.8, 0.55, 0.35], fgain: 1.6, sub: 0.35, jit: 0.06, jf: 60, shim: 0.5, sf: 70, voiced: 0.5, noise: 1.1, nhp: 500, air: 0.06,
      drive1: 7, drive2: 2, chest: [230, 3], edge: [2900, 5], hp: 300, lp: 4800, vol: 0.75, wet: 0.3, pan: 0.04 }, {
      yell: { path: ["e", "a", "a"], f: [190, 265, 215], secs: 0.5, rise: 0.06 },
      shout: { path: ["i", "e", "a"], f: [215, 300, 245], secs: 0.55, rise: 0.07 },
      low: { path: ["o", "o", "u"], f: [150, 195, 150], secs: 0.6, rise: 0.07 },
      high: { path: ["e", "i", "e"], f: [260, 360, 320], secs: 0.4, rise: 0.05 },
      short: { path: ["a", "a", "o"], f: [215, 255, 200], secs: 0.22, rise: 0.025 },
      long: { path: ["e", "a", "o", "u"], f: [200, 275, 185], secs: 0.75, rise: 0.08 } }),
    // guttural: a low growl from the chest, the subharmonic rattling under it ("ohhh-UGHH")
    guttural: harsh({ size: 0.8, q: [5, 6, 7, 8], fg: [1, 0.7, 0.4, 0.2], fgain: 1.8, sub: 0.85, jit: 0.1, jf: 35, shim: 0.75, sf: 32, voiced: 0.6, noise: 1.2, nhp: 250, air: 0.04,
      drive1: 10, drive2: 2.5, chest: [160, 7], edge: [1600, 3], hp: 60, lp: 3600, vol: 1.25, wet: 0.28, pan: 0 }, {
      yell: { path: ["o", "o", "u"], f: [80, 100, 84], secs: 0.5, rise: 0.06 },
      shout: { path: ["u", "o", "a"], f: [86, 112, 90], secs: 0.55, rise: 0.07 },
      low: { path: ["u", "u", "u"], f: [64, 80, 60], secs: 0.65, rise: 0.08 },
      high: { path: ["o", "a", "o"], f: [100, 130, 108], secs: 0.4, rise: 0.05 },
      short: { path: ["o", "u"], f: [90, 102, 84], secs: 0.22, rise: 0.025 },
      long: { path: ["u", "o", "o", "u"], f: [76, 96, 68], secs: 0.8, rise: 0.09 } }),
    // highs: a shrill emo / post-hardcore high scream, thin and piercing ("eeee-YAHH")
    highs: harsh({ size: 1.12, q: [7, 9, 11, 11], fg: [0.7, 1, 0.8, 0.5], fgain: 1.5, sub: 0.15, jit: 0.05, jf: 80, shim: 0.4, sf: 90, voiced: 0.45, noise: 1.0, nhp: 700, air: 0.08,
      drive1: 6, drive2: 1.8, chest: [300, 0], edge: [3300, 6], hp: 350, lp: 6000, vol: 0.53, wet: 0.32, pan: 0.06 }, {
      yell: { path: ["e", "i", "e"], f: [450, 600, 520], secs: 0.5, rise: 0.06 },
      shout: { path: ["i", "e", "a"], f: [480, 650, 560], secs: 0.55, rise: 0.07 },
      low: { path: ["e", "a", "a"], f: [360, 450, 380], secs: 0.55, rise: 0.06 },
      high: { path: ["i", "i", "e"], f: [560, 780, 700], secs: 0.45, rise: 0.05 },
      short: { path: ["e", "e"], f: [480, 560, 500], secs: 0.22, rise: 0.025 },
      long: { path: ["e", "i", "i", "e"], f: [460, 640, 540], secs: 0.85, rise: 0.08 } }),
  };
  // layered: the classic metalcore double, a fry and a guttural on the same scream (the guttural a hair late, the two
  // a little apart), each a little softer so the pair sits where one would
  SCREAMS.layered = { kinds: SCREAMS.fry.kinds, play: (c, bus, t, kind, hold, V) => {
    SCREAMS.fry.play(c, bus, t, kind, hold, V * 0.78, -0.1);
    const G = SCREAMS.guttural; harshScream(c, bus, t, G.p, G.kinds[kind] || G.kinds.yell, hold, V * 0.72, 0.12, 0.012);
  } };

  // THE PICK LINES: which scream each genre plays (cute, fry, guttural, highs, layered). Jaime's picks, 2026-12-29.
  const SCREAM_PICK = { emo: "fry", metal: "guttural", metalcore: "layered" };
  const SCREAM = SCREAMS.cute;   // any other genre
  let screamTry = null;          // (tools only: render.py --scream NAME; "none" for no screams)
  function ecScream(c, bus, t, e, V) {
    if (screamTry === "none") return;
    const S = (screamTry && SCREAMS[screamTry]) || SCREAMS[SCREAM_PICK[e.set]] || SCREAM;
    S.play(c, bus, t, e.scream || "yell", e.hold, V, e.pan);
  }
  // a brighter, cracking snare and a tight, clicky kick (fast double-kick stays clear)
  function ecSnare(c, bus, t, e, V) {
    noiseHit(c, bus, t, { f: 2300, q: 0.6, vol: 0.26 * V, dur: 0.15, attack: 0.001, wet: 0.3 });
    noiseHit(c, bus, t, { type: "highpass", f: 5200, q: 0.5, vol: 0.07 * V, dur: 0.09, attack: 0.001, wet: 0.2 });
    tone(c, bus, t, { f: 205, from: 300, bend: 0.015, vol: 0.09 * V, dur: 0.07, pan: pans.drums });
  }
  function ecKick(c, bus, t, e, V) {
    tone(c, bus, t, { f: 54, from: 150, bend: 0.025, vol: 0.3 * V, dur: 0.12, pan: 0, wet: 0.03 });
    noiseHit(c, bus, t, { f: 3400, q: 1, vol: 0.05 * V, dur: 0.012, attack: 0.001, pan: 0, wet: 0 });
  }
  const EC_VOICES = { ecTwinkle, ecStrum, ecSing, ecChug, ecScream, ecSnare, ecKick };
  // ---------- the heavier songs' own voices (the second emo, metalcore and metal songs; every kind starts with "hv") ----------
  // New names only, played by those songs alone, so nothing else changes. No dice: only the noise is read at a random
  // place, like the drums do.
  // the choir: a gothic "aah" (or "ooh") pad, a few voices a little apart, through three vowel bands
  const HV_VOWEL = { a: [800, 1150, 2900], o: [450, 800, 2830], u: [325, 700, 2530] };
  function hvChoir(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.3, e.d * beatLen), g = voiceOut(c, bus, e.pan || 0, 0.6), src = c.createGain(), v = 0.05 * V, a = Math.min(0.35, dur * 0.4);
    const vw = HV_VOWEL[e.vow] || HV_VOWEL.a;
    vw.forEach((fq, k) => { const bp = c.createBiquadFilter(), bg = c.createGain(); bp.type = "bandpass"; bp.frequency.value = fq; bp.Q.value = 6 + k * 2; bg.gain.value = [1, 0.6, 0.25][k]; src.connect(bp).connect(bg).connect(g); });
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.4);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 4.8; lg.gain.value = f * 0.006; lfo.connect(lg); lfo.start(t); lfo.stop(t + dur + 0.45);
    [0.992, 0.998, 1.004, 1.01].forEach((k) => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = f * k; lg.connect(o.frequency); o.connect(src); o.start(t); o.stop(t + dur + 0.45); });
  }
  // the industrial synth: a hard square pulse through a resonant lowpass that snaps shut (a stab, or an arp note)
  function hvSynth(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.05, e.d * beatLen), g = voiceOut(c, bus, e.pan || 0, 0.3), lp = c.createBiquadFilter(), v = 0.06 * V, end = t + dur + 0.08;
    lp.type = "lowpass"; lp.Q.value = 9; lp.frequency.setValueAtTime(e.open || 4200, t); lp.frequency.setTargetAtTime(500, t + 0.005, 0.07 + dur * 0.15); lp.connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.setValueAtTime(v, t + dur); g.gain.linearRampToValueAtTime(0.0001, end);
    [[1, "square"], [0.5, "sawtooth"]].forEach(([k, type]) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f * k; o.connect(lp); o.start(t); o.stop(end + 0.02); });
  }
  // the glitch: a stuttered burst of grit (noise chopped into little gated slices), an industrial texture
  function hvGlitch(c, bus, t, e, V) {
    const n = e.n || 6, step = (e.step || 0.0625) * beatLen;
    for (let j = 0; j < n; j++) noiseHit(c, bus, t + j * step, { type: "bandpass", f: (e.f || 1800) * (1 + (j % 3) * 0.45), q: 3, vol: 0.07 * V * (1 - j / (n * 1.6)), dur: step * 0.6, attack: 0.001, pan: j % 2 ? 0.5 : -0.5, wet: 0.15 });
  }
  // the clang: a struck metal keg (a percussionist's extra hits): clashing partials that ring and fade, plus a clank
  function hvClang(c, bus, t, e, V) {
    const f = e.f || 330;
    [1, 1.47, 2.09, 2.76, 3.52].forEach((k, j) => tone(c, bus, t, { f: f * k, vol: (0.06 / (1 + j * 0.5)) * V, dur: 0.5 - j * 0.06, type: j ? "sine" : "triangle", pan: e.pan == null ? -0.45 : e.pan, wet: 0.3 }));
    noiseHit(c, bus, t, { f: 3800, q: 1.4, vol: 0.09 * V, dur: 0.05, attack: 0.001, pan: e.pan == null ? -0.45 : e.pan, wet: 0.25 });
  }
  // the scratch: a turntable rub (noise through a band that swoops down and back up), the chaotic sample texture
  function hvScratch(c, bus, t, e, V) {
    const dur = (e.d || 0.5) * beatLen, src = c.createBufferSource(), bp = c.createBiquadFilter(), g = voiceOut(c, bus, e.pan || 0.35, 0.15);
    src.buffer = bank.noise; src.loop = true; bp.type = "bandpass"; bp.Q.value = 5;
    bp.frequency.setValueAtTime(2600, t); bp.frequency.exponentialRampToValueAtTime(500, t + dur * 0.45); bp.frequency.exponentialRampToValueAtTime(3200, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.13 * V, t + 0.01); g.gain.setValueAtTime(0.13 * V, t + dur * 0.42); g.gain.linearRampToValueAtTime(0.02 * V, t + dur * 0.5); g.gain.linearRampToValueAtTime(0.12 * V, t + dur * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    src.connect(bp).connect(g); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  // the gang shout: the whole band shouting one word together (a few voices on one vowel, a hard edge), for a chant
  function hvGang(c, bus, t, e, V) {
    const secs = e.secs || 0.22, g = voiceOut(c, bus, 0, 0.45), src = c.createGain(), sh = c.createWaveShaper(); sh.curve = clipCurve(6);
    src.connect(sh);
    [[700, 5, 1], [1200, 7, 0.7], [2500, 8, 0.3]].forEach(([fq, q, a]) => { const bp = c.createBiquadFilter(), bg = c.createGain(); bp.type = "bandpass"; bp.frequency.value = fq; bp.Q.value = q; bg.gain.value = a; sh.connect(bp).connect(bg).connect(g); });
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.32 * V, t + 0.012); g.gain.setTargetAtTime(0.0001, t + secs * 0.6, secs * 0.3);
    [[190, -0.4], [215, 0.1], [240, 0.45], [170, -0.1]].forEach(([fq, pan]) => { const o = c.createOscillator(), og = c.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(fq * 1.08, t); o.frequency.exponentialRampToValueAtTime(fq * 0.94, t + secs); og.gain.value = 0.3; o.connect(og).connect(src); o.start(t); o.stop(t + secs + 0.2); });
    const n = c.createBufferSource(), ng = c.createGain(); n.buffer = bank.noise; ng.gain.value = 0.25; n.connect(ng).connect(src); n.start(t, Math.random()); n.stop(t + secs + 0.2);
  }
  const HV_VOICES = { hvChoir, hvSynth, hvGlitch, hvClang, hvScratch, hvGang };
  // ---------- the electro-emo songs' own voices (the third wave of emo songs; every kind starts with "gt") ----------
  // New names only, played by those songs alone, so nothing else changes. No dice: only the noise is read at a random
  // place, like the drums do.
  // the supersaw: three saws a note, detuned and spread left to right, through a lowpass that snaps shut (a stab) or stays open
  // (hold: a held chord); pump swells it in after the kick (the sidechain)
  function gtSuper(c, bus, t, e, V) {
    const notes = e.notes || [], dur = Math.max(0.06, (e.d || 0.5) * beatLen), top = e.lp || 6000, rel = e.rel || 0.1, end = t + dur + rel;
    const v = (0.04 * V) / Math.sqrt(Math.max(1, notes.length)), a = e.pump ? Math.min(0.14, dur * 0.5) : 0.004;
    [[-0.6, [0.99]], [0, [1]], [0.6, [1.01]]].forEach(([pan, dets]) => {
      const g = voiceOut(c, bus, pan, 0.3), lp = c.createBiquadFilter();
      lp.type = "lowpass"; lp.Q.value = 1.2; lp.frequency.setValueAtTime(top, t); if (!e.hold) lp.frequency.setTargetAtTime(top * 0.3, t + 0.01, 0.1 + dur * 0.2); lp.connect(g);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + dur); g.gain.linearRampToValueAtTime(0.0001, end);
      notes.forEach((m) => dets.forEach((k) => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = mtof(m) * k; o.connect(lp); o.start(t); o.stop(end + 0.02); }));
    });
  }
  // the wobble bass: two saws and a sub through a resonant lowpass that a wobble opens and shuts (rate: wobbles a
  // beat), lightly driven (an even clip with no offset, and silent until it plays, so a waiting voice stays quiet)
  function gtWob(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.1, (e.d || 1) * beatLen), end = t + dur, g = voiceOut(c, bus, 0, 0.06), sh = c.createWaveShaper(), lp = c.createBiquadFilter(), v = 0.1 * V;
    sh.curve = ipSoftCurve(); lp.type = "lowpass"; lp.Q.value = 8; lp.frequency.value = e.base || 900; sh.connect(lp).connect(g);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.type = "triangle"; lfo.frequency.value = (e.rate || 2) / beatLen; lg.gain.value = e.depth || 750; lfo.connect(lg).connect(lp.frequency);
    g.gain.value = 0; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.setValueAtTime(v, end - 0.03); g.gain.linearRampToValueAtTime(0.0001, end + 0.04);
    [[1, "sawtooth", 0.5], [1.006, "sawtooth", 0.5], [0.5, "sine", 0.7]].forEach(([k, type, a]) => { const o = c.createOscillator(), og = c.createGain(); o.type = type; o.frequency.value = f * k; og.gain.value = a; o.connect(og).connect(sh); o.start(t); o.stop(end + 0.06); });
    lfo.start(t); lfo.stop(end + 0.06);
  }
  // the little ghost: a sine "wooo" that slides in from below (from) with a wide, slow wobble (a toy theremin)
  function gtWoo(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.2, (e.d || 2) * beatLen), end = t + dur, g = voiceOut(c, bus, e.pan == null ? -0.2 : e.pan, 0.6), v = 0.075 * V;
    const from = mtof(e.from != null ? e.from : e.m - 5), lfo = c.createOscillator(), lg = c.createGain();
    lfo.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.022, t + Math.min(0.5, dur * 0.6)); lfo.connect(lg);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.08); g.gain.setValueAtTime(v * 0.9, end); g.gain.linearRampToValueAtTime(0.0001, end + 0.25);
    [[1, "sine", 1], [2, "triangle", 0.18]].forEach(([k, type, a]) => {
      const o = c.createOscillator(), og = c.createGain(); o.type = type; og.gain.value = a;
      o.frequency.setValueAtTime(from * k, t); o.frequency.exponentialRampToValueAtTime(f * k, t + Math.min(0.3, dur * 0.4));
      lg.connect(o.frequency); o.connect(og).connect(g); o.start(t); o.stop(end + 0.3);
    });
    lfo.start(t); lfo.stop(end + 0.3);
  }
  // the zap: a little laser "pew", a square diving two octaves through a lowpass
  function gtZap(c, bus, t, e, V) {
    const f = mtof(e.m || 72), g = voiceOut(c, bus, e.pan == null ? 0.4 : e.pan, 0.35), lp = c.createBiquadFilter(), o = c.createOscillator(), d = e.secs || 0.16;
    lp.type = "lowpass"; lp.frequency.value = 3800; lp.Q.value = 2; o.type = "square";
    o.frequency.setValueAtTime(f * 4, t); o.frequency.exponentialRampToValueAtTime(f, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.035 * V, t + 0.003); g.gain.setTargetAtTime(0.0001, t + d * 0.6, d * 0.3);
    o.connect(lp).connect(g); o.start(t); o.stop(t + d * 2 + 0.05);
  }
  // the music box: a tiny high tine (a sine and its bright, fast-dying overtones), for the carousel tunes
  function gtBox(c, bus, t, e, V) {
    const f = mtof(e.m), g = voiceOut(c, bus, e.pan == null ? 0.3 : e.pan, 0.5), ring = 0.4 + Math.min(1.4, (e.d || 1) * beatLen);
    [[1, 1, ring / 3], [3.01, 0.22, 0.05], [5.42, 0.08, 0.025]].forEach(([k, a, dk]) => {
      const o = c.createOscillator(), og = c.createGain(); o.frequency.value = f * k;
      og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(0.05 * V * a, t + 0.002); og.gain.setTargetAtTime(0.0001, t + 0.003, dk);
      o.connect(og).connect(g); o.start(t); o.stop(t + ring + 0.1);
    });
  }
  const GT_VOICES = { gtSuper, gtWob, gtWoo, gtZap, gtBox };
  // ---------- the Ska crate's own voices (every kind starts with "sk") ----------
  // New names only, played by the Ska songs alone, so nothing else changes. No dice: only the noise is read at a
  // random place, like the drums do.
  // the skank: a clean guitar upstroke on the off-beat, the chord brushed from the top string down, choked at once
  function skSkank(c, bus, t, e, V) {
    const notes = e.notes || [], dur = e.long ? 0.26 : 0.1, g = voiceOut(c, bus, e.pan == null ? 0.36 : e.pan, 0.26), hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), v = 0.05 * V / Math.sqrt(Math.max(1, notes.length / 3));
    hp.type = "highpass"; hp.frequency.value = 420; hp.Q.value = 0.5; lp.type = "lowpass"; lp.Q.value = 0.6;
    lp.frequency.setValueAtTime(6000, t); lp.frequency.setTargetAtTime(2200, t + 0.004, 0.04); hp.connect(lp).connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.setTargetAtTime(v * 0.55, t + 0.008, 0.03);
    g.gain.setValueAtTime(v * 0.5, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.035);
    notes.forEach((m, j) => { const at = t + (notes.length - 1 - j) * 0.005, o = c.createOscillator(); o.setPeriodicWave(ecWave(c)); o.frequency.value = mtof(m); o.connect(hp); o.start(at); o.stop(t + dur + 0.08); });
    noiseHit(c, bus, t, { f: 3800, q: 1, vol: 0.022 * V, dur: 0.018, attack: 0.001, pan: e.pan == null ? 0.36 : e.pan, wet: 0.1 });   // the pick on the strings
  }
  // the organ: drawbar sines (the sub, the note, two octaves and the twelfth) with a small key click and a slow
  // wobble; a short chop on the off-beat, a bubble note, or a held chord
  const SK_BARS = [[0.5, 0.35], [1, 1], [2, 0.7], [3, 0.4], [4, 0.28]];
  function skOrgan(c, bus, t, e, V) {
    const notes = e.notes || [e.m], dur = Math.max(0.05, e.d * beatLen), end = t + dur, g = voiceOut(c, bus, e.pan == null ? -0.32 : e.pan, 0.3), v = 0.022 * V / Math.sqrt(notes.length);
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3600; lp.Q.value = 0.4; lp.connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.setValueAtTime(v, end); g.gain.linearRampToValueAtTime(0.0001, end + 0.045);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 6.4; lg.gain.value = 4; lfo.connect(lg); lfo.start(t); lfo.stop(end + 0.08);
    notes.forEach((m) => SK_BARS.forEach(([h, a]) => { const o = c.createOscillator(), og = c.createGain(); o.frequency.value = mtof(m) * h; og.gain.value = a; lg.connect(o.detune); o.connect(og).connect(lp); o.start(t); o.stop(end + 0.08); }));
    noiseHit(c, bus, t, { f: 2600, q: 1.5, vol: 0.012 * V, dur: 0.012, attack: 0.001, pan: e.pan == null ? -0.32 : e.pan, wet: 0.05 });
  }
  // the horn section's stab: each note two brassy saws a hair apart, scooped in, the brass opening fast and closing
  // (a short "bap", or a held fall-off with fall: 1)
  function skStab(c, bus, t, e, V) {
    const notes = e.notes || [e.m], dur = Math.max(0.07, e.d * beatLen), end = t + dur, v = 0.045 * V / Math.sqrt(notes.length);
    notes.forEach((m, j) => {
      const f = mtof(m), g = voiceOut(c, bus, notes.length > 1 ? (j / (notes.length - 1) - 0.5) * 0.5 : 0.1, 0.32), lp = c.createBiquadFilter();
      lp.type = "lowpass"; lp.Q.value = 1.1; lp.frequency.setValueAtTime(f * 1.6, t); lp.frequency.linearRampToValueAtTime(Math.min(f * 7, 5200), t + 0.025); lp.frequency.setTargetAtTime(f * 3, t + 0.04, 0.1); lp.connect(g);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.016); g.gain.setTargetAtTime(v * 0.7, t + 0.03, 0.07);
      g.gain.setValueAtTime(v * 0.7, end); g.gain.linearRampToValueAtTime(0.0001, end + 0.06);
      [0.997, 1.003].forEach((k) => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(f * k * 0.97, t); o.frequency.exponentialRampToValueAtTime(f * k, t + 0.03); if (e.fall) o.frequency.exponentialRampToValueAtTime(f * k * 0.8, end + 0.06); o.connect(lp); o.start(t); o.stop(end + 0.1); });
    });
  }
  const SK_VOICES = { skSkank, skOrgan, skStab };

  // ---------- the Funk & Disco and Lo-Fi crates' own voices (js/songs/funk-disco.js, lofi.js; kinds start "fk", "lf") ----------
  // New names only, played by those songs alone, so nothing else changes. No dice: only the noise is read at random.
  //   fkGtr     the chicken-scratch guitar: notes, d; mute (a dead scratch); wah (0 to 1: where the wah's band sits)
  //   fkHorn    the horn section's hit: notes, d; fall (the pitch drops off the end)
  //   fkSlap    the slap on Lion's note: the thumb, pop (a popped string) or dead (a muted dead note, no pitch)
  //   fkKick, fkSnare, fkHat (open)   a tight funk kit
  //   lfRhodes  an electric piano: notes (or m), d; roll (s between notes), lp, trem; a slow tape wobble
  //   lfVibe    a soft vibraphone: m, d
  //   lfKick, lfSnare (rim), lfHat    a dusty, rounded kit
  //   lfCrackle a few faint vinyl pops across d beats (no hiss)
  function fkGtr(c, bus, t, e, V) {
    const notes = e.notes || [], mute = !!e.mute, dur = mute ? 0.03 : Math.max(0.06, Math.min(0.4, (e.d || 0.25) * beatLen)), pan = e.pan == null ? 0.36 : e.pan;
    const g = voiceOut(c, bus, pan, 0.16), hp = c.createBiquadFilter(), f = c.createBiquadFilter();
    hp.type = "highpass"; hp.frequency.value = 320; hp.connect(f); f.connect(g);
    if (e.wah != null) { const lo = 420 + 1500 * e.wah; f.type = "bandpass"; f.Q.value = 3; f.frequency.setValueAtTime(lo, t); f.frequency.exponentialRampToValueAtTime(lo * 1.5, t + dur); }
    else { f.type = "lowpass"; f.Q.value = 0.9; f.frequency.value = mute ? 1800 : 3400; }
    const v = ((mute ? 0.022 : 0.032) * (e.wah != null ? 2 : 1) * V) / Math.sqrt(Math.max(1, notes.length));
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.002); g.gain.setTargetAtTime(0.0001, t + (mute ? 0.008 : dur * 0.4), mute ? 0.008 : dur * 0.35);
    notes.forEach((m, j) => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = mtof(m); o.connect(hp); o.start(t + j * 0.004); o.stop(t + dur + 0.15); });
    if (mute) noiseHit(c, bus, t, { f: 2200, q: 1.2, vol: 0.025 * V, dur: 0.02, attack: 0.001, pan, wet: 0.05 });
  }
  function fkHorn(c, bus, t, e, V) {
    const notes = e.notes || [], dur = Math.max(0.08, (e.d || 0.5) * beatLen), end = t + dur, out = e.fall ? 0.22 : 0.06;
    const g = voiceOut(c, bus, e.pan == null ? -0.12 : e.pan, 0.35), lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.Q.value = 1.1; lp.frequency.setValueAtTime(700, t); lp.frequency.exponentialRampToValueAtTime(3600, t + 0.035); lp.frequency.setTargetAtTime(2200, t + 0.06, 0.12); lp.connect(g);
    const v = (0.03 * V) / Math.sqrt(Math.max(1, notes.length));
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.setTargetAtTime(v * 0.75, t + 0.03, 0.08);
    g.gain.setValueAtTime(v * 0.75, end); g.gain.linearRampToValueAtTime(0.0001, end + out);
    notes.forEach((m) => [0.995, 1.005].forEach((k) => {
      const o = c.createOscillator(), f = mtof(m) * k; o.type = "sawtooth";
      o.frequency.setValueAtTime(f * 0.985, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.03);
      if (e.fall) { o.frequency.setValueAtTime(f, end); o.frequency.exponentialRampToValueAtTime(f * 0.8, end + out); }
      o.connect(lp); o.start(t); o.stop(end + out + 0.05);
    }));
  }
  function fkSlap(c, bus, t, e, V) {
    if (e.dead) { noiseHit(c, bus, t, { f: 900, q: 1.1, vol: 0.05 * V, dur: 0.025, attack: 0.001, pan: 0, wet: 0.04 }); tone(c, bus, t, { f: 110, vol: 0.04 * V, dur: 0.03, pan: 0, wet: 0 }); return; }
    if (e.pop) { noiseHit(c, bus, t, { type: "highpass", f: 2600, q: 0.8, vol: 0.05 * V, dur: 0.018, attack: 0.0008, pan: 0, wet: 0.06 }); tone(c, bus, t, { f: 1300, vol: 0.015 * V, dur: 0.02, type: "triangle", pan: 0, wet: 0 }); return; }
    noiseHit(c, bus, t, { f: 1500, q: 0.9, vol: 0.06 * V, dur: 0.02, attack: 0.0008, pan: 0, wet: 0.04 }); tone(c, bus, t, { f: 95, from: 140, bend: 0.02, vol: 0.06 * V, dur: 0.05, pan: 0, wet: 0 });
  }
  function fkKick(c, bus, t, e, V) {
    tone(c, bus, t, { f: 52, from: 140, bend: 0.03, vol: 0.32 * V, dur: 0.15, pan: 0, wet: 0.03 });
    noiseHit(c, bus, t, { f: 3000, q: 1, vol: 0.03 * V, dur: 0.01, attack: 0.001, pan: 0, wet: 0 });
  }
  function fkSnare(c, bus, t, e, V) {
    noiseHit(c, bus, t, { f: 2400, q: 0.7, vol: 0.16 * V, dur: 0.12, attack: 0.001, wet: 0.22 });
    noiseHit(c, bus, t, { type: "highpass", f: 6000, q: 0.5, vol: 0.045 * V, dur: 0.06, attack: 0.001, wet: 0.15 });
    tone(c, bus, t, { f: 230, from: 330, bend: 0.015, vol: 0.06 * V, dur: 0.06, pan: pans.drums });
  }
  function fkHat(c, bus, t, e, V) {
    if (e.open) noiseHit(c, bus, t, { type: "highpass", f: 7500, q: 0.6, vol: 0.032 * V, dur: 0.16, attack: 0.002, wet: 0.12, pan: 0.28 });
    else noiseHit(c, bus, t, { type: "highpass", f: 8500, q: 0.6, vol: 0.042 * V, dur: 0.022, attack: 0.001, wet: 0.05, pan: 0.28 });
  }
  function lfRhodes(c, bus, t, e, V) {
    const notes = e.notes || [e.m], dur = Math.max(0.15, (e.d || 1) * beatLen), end = t + dur, rel = 0.35;
    const g = voiceOut(c, bus, e.pan == null ? -0.22 : e.pan, 0.4), lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = e.lp || 2400; lp.Q.value = 0.5; lp.connect(g);
    let into = lp;
    if (e.trem) { const tg = c.createGain(), tl = c.createOscillator(), td = c.createGain(); tl.frequency.value = 4.2; tg.gain.value = 0.82; td.gain.value = 0.18; tl.connect(td).connect(tg.gain); tg.connect(lp); into = tg; tl.start(t); tl.stop(end + rel + 0.2); }
    const wow = c.createOscillator(), wg = c.createGain(); wow.frequency.value = 0.55; wg.gain.value = 7; wow.connect(wg); wow.start(t); wow.stop(end + rel + 0.2);   // the tape's slow wobble, in cents
    const v = (0.075 * V) / Math.sqrt(Math.max(1, notes.length));
    notes.forEach((m, j) => {
      const f = mtof(m), s0 = t + j * (e.roll || 0), car = c.createOscillator(), mod = c.createOscillator(), mg = c.createGain(), ng = c.createGain(), tine = c.createOscillator(), tg2 = c.createGain();
      car.frequency.value = f; mod.frequency.value = f; mg.gain.setValueAtTime(f * 1.4, s0); mg.gain.setTargetAtTime(f * 0.15, s0, 0.25);
      mod.connect(mg).connect(car.frequency); wg.connect(car.detune); car.connect(ng).connect(into);
      ng.gain.setValueAtTime(0.0001, s0); ng.gain.linearRampToValueAtTime(v, s0 + 0.004); ng.gain.setTargetAtTime(v * 0.45, s0 + 0.005, 0.6); ng.gain.setTargetAtTime(0.0001, Math.max(s0 + 0.01, end), rel / 3);
      tine.frequency.value = f * 4; tg2.gain.setValueAtTime(0.0001, s0); tg2.gain.linearRampToValueAtTime(v * 0.16, s0 + 0.002); tg2.gain.setTargetAtTime(0.0001, s0 + 0.003, 0.05); tine.connect(tg2).connect(into);
      [car, mod, tine].forEach((o) => { o.start(s0); o.stop(Math.max(s0, end) + rel + 0.1); });
    });
  }
  function lfVibe(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.2, (e.d || 1) * beatLen), end = t + dur, g = voiceOut(c, bus, e.pan == null ? 0.26 : e.pan, 0.45);
    const tg = c.createGain(), tl = c.createOscillator(), td = c.createGain(); tl.frequency.value = 5.5; tg.gain.value = 0.78; td.gain.value = 0.22; tl.connect(td).connect(tg.gain); tg.connect(g);
    const v = 0.055 * V;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.setTargetAtTime(v * 0.3, t + 0.004, 0.7); g.gain.setTargetAtTime(0.0001, end, 0.12);
    [[1, 1, 0], [4, 0.22, 0.06], [10, 0.05, 0.015]].forEach(([k, a, dk]) => {
      const o = c.createOscillator(), og = c.createGain(); o.frequency.value = f * k; og.gain.value = a;
      if (dk) { og.gain.setValueAtTime(a, t); og.gain.setTargetAtTime(0.0001, t + 0.002, dk); }
      o.connect(og).connect(tg); o.start(t); o.stop(end + 0.5);
    });
    tl.start(t); tl.stop(end + 0.5);
  }
  function lfKick(c, bus, t, e, V) {
    tone(c, bus, t, { f: 48, from: 100, bend: 0.05, vol: 0.3 * V, dur: 0.22, pan: 0, wet: 0.04 });
    noiseHit(c, bus, t, { type: "lowpass", f: 500, q: 0.7, vol: 0.05 * V, dur: 0.02, attack: 0.001, pan: 0, wet: 0 });
  }
  function lfSnare(c, bus, t, e, V) {
    if (e.rim) { tone(c, bus, t, { f: 1500, vol: 0.035 * V, dur: 0.03, type: "triangle", pan: pans.drums, wet: 0.2 }); noiseHit(c, bus, t, { f: 1900, q: 2, vol: 0.05 * V, dur: 0.025 }); return; }
    noiseHit(c, bus, t, { f: 1400, q: 0.55, vol: 0.11 * V, dur: 0.18, attack: 0.003, wet: 0.3 });
    tone(c, bus, t, { f: 175, from: 220, bend: 0.02, vol: 0.045 * V, dur: 0.07, pan: pans.drums });
  }
  function lfHat(c, bus, t, e, V) { noiseHit(c, bus, t, { f: 5200, q: 1.1, vol: 0.03 * V, dur: 0.035, attack: 0.002, wet: 0.08, pan: 0.24 }); }
  function lfCrackle(c, bus, t, e, V) {
    const secs = (e.d || 4) * beatLen, n = Math.max(1, Math.round(secs * 1.6));
    for (let j = 0; j < n; j++) noiseHit(c, bus, t + Math.random() * secs, { type: "highpass", f: 2500 + Math.random() * 2500, q: 0.7, vol: (0.008 + Math.random() * 0.012) * V, dur: 0.004, attack: 0.0005, pan: Math.random() * 1.2 - 0.6, wet: 0 });
  }
  const FL_VOICES = { fkGtr, fkHorn, fkSlap, fkKick, fkSnare, fkHat, lfRhodes, lfVibe, lfKick, lfSnare, lfHat, lfCrackle };
  // ---------- (end of the Funk & Disco and Lo-Fi voices) ----------

  // ---------- the Latin crate's second wave (Mango Mambo, Rose Petal Cha-Cha): every kind starts with "la" ----------
  // New names only, played by those songs alone, so nothing else changes. No dice: only the noise is read at a random
  // place, like the drums do.
  // the congas: the conga and (lo) the lower tumba. hit: open (the ringing tone), slap (the crack), mute, and the soft
  // heel and tip strokes between them
  function laConga(c, bus, t, e, V) {
    const f = e.lo ? 172 : 232, pan = e.lo ? 0.46 : 0.32, h = e.hit || "open";
    if (h === "open") {
      tone(c, bus, t, { f, from: f * 1.18, bend: 0.025, vol: 0.2 * V, dur: 0.32, pan, wet: 0.22 });
      tone(c, bus, t, { f: f * 1.52, vol: 0.05 * V, dur: 0.12, pan, wet: 0.2 });
      noiseHit(c, bus, t, { f: 1400, q: 1.1, vol: 0.05 * V, dur: 0.025, attack: 0.001, pan, wet: 0.15 });
      return;
    }
    if (h === "slap") { noiseHit(c, bus, t, { f: 2300, q: 1.3, vol: 0.2 * V, dur: 0.05, attack: 0.001, pan, wet: 0.25 }); tone(c, bus, t, { f: f * 1.7, vol: 0.06 * V, dur: 0.05, type: "triangle", pan, wet: 0.2 }); return; }
    if (h === "mute") { tone(c, bus, t, { f: f * 1.1, vol: 0.09 * V, dur: 0.05, pan, wet: 0.1 }); noiseHit(c, bus, t, { f: 1800, q: 1, vol: 0.04 * V, dur: 0.02, attack: 0.001, pan, wet: 0.1 }); return; }
    tone(c, bus, t, { f: h === "heel" ? f * 0.62 : f * 0.9, vol: (h === "heel" ? 0.1 : 0.05) * V, dur: 0.05, pan, wet: 0.08 });
    noiseHit(c, bus, t, { f: h === "heel" ? 700 : 1900, q: 0.9, vol: 0.025 * V, dur: 0.018, attack: 0.001, pan, wet: 0.08 });
  }
  // the bongos: the small high drum and (lo) the bigger one; hit: open, or tip (a light finger)
  function laBongo(c, bus, t, e, V) {
    const f = e.lo ? 300 : 415, pan = e.lo ? -0.42 : -0.3;
    if (e.hit === "tip") { tone(c, bus, t, { f: f * 1.05, vol: 0.06 * V, dur: 0.04, pan, wet: 0.1 }); return; }
    tone(c, bus, t, { f, from: f * 1.12, bend: 0.02, vol: 0.13 * V, dur: 0.14, pan, wet: 0.2 });
    noiseHit(c, bus, t, { f: 3000, q: 1.2, vol: 0.06 * V, dur: 0.02, attack: 0.001, pan, wet: 0.15 });
  }
  // the timbales: hit shell (the cascara, sticks on the drum's metal side), or a head (lo: the bigger drum), ringing
  function laTimbale(c, bus, t, e, V) {
    const pan = e.lo ? -0.05 : -0.18;
    if (e.hit === "shell") { noiseHit(c, bus, t, { f: 3300, q: 3, vol: 0.07 * V, dur: 0.025, attack: 0.001, pan, wet: 0.12 }); tone(c, bus, t, { f: 1250, vol: 0.03 * V, dur: 0.02, type: "triangle", pan, wet: 0.1 }); return; }
    const f = e.lo ? 330 : 440;
    [[1, 0.13], [1.59, 0.06], [2.31, 0.035], [3.07, 0.02]].forEach(([k, a]) => tone(c, bus, t, { f: f * k, vol: a * V, dur: 0.35, pan, wet: 0.3 }));
    noiseHit(c, bus, t, { f: 3600, q: 0.8, vol: 0.12 * V, dur: 0.08, attack: 0.001, pan, wet: 0.3 });
  }
  // the mambo bell: open (struck at the mouth) or heel (near the handle: higher and short)
  function laCowbell(c, bus, t, e, V) {
    const k = e.hit === "heel" ? 1.06 : 1, d = e.hit === "heel" ? 0.07 : 0.16;
    [[562, 1], [838, 0.7]].forEach(([f, a]) => tone(c, bus, t, { f: f * k, vol: 0.03 * a * V, dur: d, type: "square", pan: 0.12, wet: 0.2 }));
    noiseHit(c, bus, t, { f: 2600, q: 2, vol: 0.04 * V, dur: 0.02, attack: 0.001, pan: 0.12, wet: 0.15 });
  }
  // the guiro: a scrape d beats long (the noise chopped by the gourd's ridges)
  function laGuiro(c, bus, t, e, V) {
    const dur = Math.max(0.04, (e.d || 0.25) * beatLen), src = c.createBufferSource(), bp = c.createBiquadFilter(), g = voiceOut(c, bus, 0.42, 0.18);
    const am = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    src.buffer = bank.noise; bp.type = "bandpass"; bp.frequency.value = 4200; bp.Q.value = 2.5;
    lfo.type = "square"; lfo.frequency.value = e.rate || 48; lg.gain.value = 0.5; am.gain.value = 0.5; lfo.connect(lg).connect(am.gain);
    src.connect(bp).connect(am).connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09 * V, t + Math.min(0.02, dur * 0.3)); g.gain.setValueAtTime(0.09 * V, t + dur * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    src.start(t, Math.random()); src.stop(t + dur + 0.05); lfo.start(t); lfo.stop(t + dur + 0.05);
  }
  // the flute (Luigi's, for the cha-cha): a round sine with a little breath, a late vibrato and a soft chiff
  function laFlute(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.08, e.d * beatLen), hold = Math.max(dur, 0.22), end = t + hold + 0.1;
    const g = voiceOut(c, bus, e.pan == null ? -0.12 : e.pan, 0.4), lp = c.createBiquadFilter(), v = 0.085 * V * (e.side ? 0.6 : 1);
    lp.type = "lowpass"; lp.frequency.value = 3800; lp.Q.value = 0.5; lp.connect(g);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.2;
    lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(dur > 0.35 ? f * 0.005 : 0, t + Math.min(0.4, dur * 0.7) + 0.01); lfo.connect(lg);
    [[1, "sine", 1], [2, "sine", 0.2], [3, "triangle", 0.05]].forEach(([k, type, a]) => {
      const o = c.createOscillator(), og = c.createGain(), kg = c.createGain(); o.type = type; o.frequency.setValueAtTime(f * k * 0.994, t); o.frequency.exponentialRampToValueAtTime(f * k, t + 0.04);
      kg.gain.value = k; lg.connect(kg).connect(o.frequency); og.gain.value = a; o.connect(og).connect(lp); o.start(t); o.stop(end);
    });
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.035); g.gain.linearRampToValueAtTime(v * 0.86, t + 0.2); g.gain.setValueAtTime(v * 0.86, t + hold); g.gain.linearRampToValueAtTime(0.0001, end);
    const br = c.createBufferSource(), bf = c.createBiquadFilter(), bg = c.createGain(); br.buffer = bank.noise; bf.type = "bandpass"; bf.frequency.value = Math.min(9000, f * 2); bf.Q.value = 1.5;
    bg.gain.setValueAtTime(0.0001, t); bg.gain.linearRampToValueAtTime(0.35, t + 0.015); bg.gain.setTargetAtTime(0.08, t + 0.03, 0.05);
    br.connect(bf).connect(bg).connect(lp); br.start(t, Math.random()); br.stop(end);
    lfo.start(t); lfo.stop(end);
  }
  // the violins (the cha-cha's string section): three bowed saws a hair apart, a gentle swell and vibrato
  function laViolin(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.15, e.d * beatLen), a = Math.min(e.a || 0.09, dur * 0.5), end = t + dur + 0.25;
    const g = voiceOut(c, bus, e.pan == null ? 0.28 : e.pan, 0.45), lp = c.createBiquadFilter(), v = 0.03 * V;
    lp.type = "lowpass"; lp.frequency.value = e.lp || 2600; lp.Q.value = 0.7; lp.connect(g);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.6; lg.gain.value = f * 0.004; lfo.connect(lg);
    [0.996, 1, 1.004].forEach((k) => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = f * k; lg.connect(o.frequency); o.connect(lp); o.start(t); o.stop(end); });
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + Math.max(a, dur)); g.gain.linearRampToValueAtTime(0.0001, end);
    lfo.start(t); lfo.stop(end);
  }
  const LA_VOICES = { laConga, laBongo, laTimbale, laCowbell, laGuiro, laFlute, laViolin };

  // ---------- the Ballads crate's lullaby (Night-Light Lullaby): every kind starts with "bl" ----------
  // New names only, played by that song alone, so nothing else changes.
  // the celesta: little struck bars with a bell's ring (ring: seconds), like a music box
  function blCelesta(c, bus, t, e, V) {
    const f = mtof(e.m), pan = e.pan == null ? -0.2 : e.pan, ring = e.ring || 1.4;
    [[1, 0.09, ring], [2, 0.016, ring * 0.4], [4.01, 0.012, ring * 0.18], [6.9, 0.005, 0.08]].forEach(([k, a, d]) => tone(c, bus, t, { f: f * k, vol: a * V, dur: d, pan, wet: 0.45, attack: 0.002 }));
    noiseHit(c, bus, t, { type: "highpass", f: 6000, q: 0.7, vol: 0.012 * V, dur: 0.015, attack: 0.001, pan, wet: 0.3 });
  }
  // the strings: a soft, dark bowed pad that swells in slowly
  function blStrings(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.3, e.d * beatLen), a = Math.min(0.45, dur * 0.4), end = t + dur + 0.6;
    const g = voiceOut(c, bus, e.pan == null ? 0.25 : e.pan, 0.55), lp = c.createBiquadFilter(), v = 0.022 * V;
    lp.type = "lowpass"; lp.frequency.value = 1500; lp.Q.value = 0.5; lp.connect(g);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5; lg.gain.value = f * 0.0035; lfo.connect(lg);
    [0.995, 1.003].forEach((k) => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = f * k; lg.connect(o.frequency); o.connect(lp); o.start(t); o.stop(end); });
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + Math.max(a, dur)); g.gain.linearRampToValueAtTime(0.0001, end);
    lfo.start(t); lfo.stop(end);
  }
  const BL_VOICES = { blCelesta, blStrings };

  // the groove: as it rises the band plays out (the piano, the horns and the drums come up), and the groove layers join
  let level = 0;
  const LIFT = { piano: [0.4, 0.68, 0.88, 1, 1.06], lead: [0.55, 0.78, 0.92, 1, 1.06], drums: [0.5, 0.75, 0.92, 1, 1.08] };
  // and the room opens up: the whole band heard through a lowpass that lifts with each level
  // (it stops below 8 kHz even at the top: the band gets brighter and warmer, never fizzy), the low end warms and the
  // room's reverb opens
  // (Thunder Paws, the full-metal song, is allowed its bite: its band opens brighter)
  let bright = false;
  const OPEN_B = [4500, 6500, 9000, 11000, 13000];
  const OPEN = [2600, 3800, 5200, 6600, 7800], WARM = [0, 0.8, 1.6, 2.6, 3.6], ROOM = [0.17, 0.2, 0.23, 0.27, 0.31];
  function toneAt(n, t, jump) {
    [[tone_ && tone_.frequency, (bright ? OPEN_B : OPEN)[n]], [warm_ && warm_.gain, bright ? -1.5 : WARM[n]], [room && room.gain, ROOM[n]]].forEach(([p, v]) => {
      if (!p) return; p.cancelScheduledValues(t); if (jump) p.setValueAtTime(v, t); else p.setTargetAtTime(v, t, 0.25); });
  }
  function openTo(n, at) { if (!tone_ || !ctx) return; try { toneAt(n, ctx.currentTime, at === 0); } catch (e) { /* fine */ } }
  const liftOf = (k) => (k === "piano" || k === "pad" || k === "pluck" ? LIFT.piano : k === "lead" ? LIFT.lead : k === "bass" || k === "click" ? null : LIFT.drums);
  // a soft, dark cymbal swell (the level-up's only crash): the ride's metal slowed and darkened, with a brushed wash
  function crash(c, bus, t, v) {
    const s = c.createBufferSource(), lp = c.createBiquadFilter(), g = voiceOut(c, bus, 0.34, 0.4);
    s.buffer = bank.ride; s.playbackRate.value = 0.7; lp.type = "lowpass"; lp.frequency.value = 4800; lp.Q.value = 0.5; s.connect(lp).connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05 * v, t + 0.03); g.gain.setTargetAtTime(0.0001, t + 0.1, 0.7); s.start(t); s.stop(t + 2);
    noiseHit(c, bus, t, { f: 3000, q: 0.5, vol: 0.025 * v, attack: 0.04, dur: 1.1, swell: true, pan: 0.3, wet: 0.4 });
  }
  // the ride (RIDE, above): its metal through a lowpass
  function ride(c, bus, t, V) {
    const r = RIDE;
    const s = c.createBufferSource(), lp = c.createBiquadFilter(), g = voiceOut(c, bus, r.pan, r.wet); lp.type = "lowpass"; lp.frequency.value = r.lp; lp.Q.value = r.q; s.buffer = bank.rideV; s.connect(lp).connect(g);
    if (r.cut) { g.gain.setValueAtTime(r.vol * V, t); g.gain.setTargetAtTime(0.0001, t + r.cut[0], r.cut[1]); } else g.gain.value = r.vol * V;
    s.start(t); s.stop(t + r.secs);
  }
  function play(c, bus, e, t) {
    const k = e.k, lift = e.g ? null : liftOf(k), V = (e.v == null ? 1 : e.v) * (lift ? lift[level] : 1);
    if (CH_VOICES[k]) return CH_VOICES[k](c, bus, t, e, V);   // (the Chiptune crate's own voices)
    if (JZ_VOICES[k]) return JZ_VOICES[k](c, bus, t, e, V);   // (the Jazz Club's written-out songs' own voices)
    if (AV_VOICES[k]) return AV_VOICES[k](c, bus, t, e, V);   // (the Adventure crate's own voices)
    if (k === "bass") return playBuf(c, bus, bank.bass[e.m], t, e.d * beatLen * 0.92 + 0.05, 0.5 * V * AUTO, pans.bass, 0.12);
    if (k === "piano") return playBuf(c, bus, bank.piano[e.m], t, e.d * beatLen + 0.05, 0.2 * V, pans.piano, 0.35, 0.25);
    if (k === "lead") return e.inst === "shred" ? shredLead(c, bus, t, e, V) : e.inst === "synth" ? synthLead(c, bus, t, e, V) : horn(c, bus, t, e.m, e.d * beatLen, e.inst, V);
    if (k === "swish") return noiseHit(c, bus, t, { f: 5200, q: 0.5, vol: 0.05 * V, attack: (e.d || 1) * beatLen * 0.4, dur: (e.d || 1) * beatLen, swell: true });
    if (k === "tap") { noiseHit(c, bus, t, { f: 3200, q: 0.7, vol: 0.2 * V, dur: 0.12 }); tone(c, bus, t, { f: 190, vol: 0.05 * V, dur: 0.06, pan: pans.drums }); return; }
    if (k === "shaker") return noiseHit(c, bus, t, { f: 7000, q: 1.2, vol: 0.06 * V, attack: 0.012, dur: 0.07, wet: 0.1 });
    if (k === "rim") { tone(c, bus, t, { f: 1700, vol: 0.06 * V, dur: 0.035, type: "triangle", pan: pans.drums }); noiseHit(c, bus, t, { f: 2400, q: 2, vol: 0.12 * V, dur: 0.03 }); return; }
    if (k === "kick") return tone(c, bus, t, { f: 52, from: 95, bend: 0.03, vol: 0.32 * V, dur: 0.16, pan: 0, wet: 0.05 });
    if (k === "ride") return ride(c, bus, t, V);
    if (k === "click") { tone(c, bus, t, { f: V >= 1 ? 1500 : 1150, vol: 0.07 * V, dur: 0.03, type: "triangle", pan: 0.25 }); noiseHit(c, bus, t, { f: 2600, q: 2, vol: 0.08 * V, dur: 0.025 }); return; }
    // the groove layers' own sounds
    if (k === "hat") return noiseHit(c, bus, t, { f: 4800, q: 0.9, vol: 0.05 * V, dur: 0.03, attack: 0.003, wet: 0.1, pan: 0.22 });
    if (k === "clap") { [[-0.42, 0, 1150], [0.05, 0.012, 1450], [0.4, 0.021, 1250]].forEach(([pan, dt, f]) => { [0, 0.006, 0.013].forEach((d2, j) => noiseHit(c, bus, t + dt + d2, { f, q: 1.3, vol: (j === 2 ? 0.085 : 0.055) * V, dur: j === 2 ? 0.06 : 0.012, attack: 0.002, pan, wet: 0.4 })); }); return; }
    if (k === "snap") { [[-0.34, 0], [0.34, 0.009]].forEach(([pan, dt]) => { noiseHit(c, bus, t + dt, { f: 2900, q: 3.5, vol: 0.1 * V, dur: 0.025, attack: 0.001, pan, wet: 0.3 }); tone(c, bus, t + dt, { f: 2150, vol: 0.022 * V, dur: 0.02, pan }); }); return; }
    if (k === "clave") { tone(c, bus, t, { f: 2350, vol: 0.06 * V, dur: 0.05, type: "triangle", pan: -0.25, wet: 0.25 }); tone(c, bus, t, { f: 1180, vol: 0.025 * V, dur: 0.04, pan: -0.25 }); return; }
    if (k === "crash") return crash(c, bus, t, V);
    // the songs outside jazz: a dark snare, toms down the kit, Lion's slap
    if (k === "snare") { noiseHit(c, bus, t, { f: 1700, q: 0.7, vol: 0.15 * V, dur: 0.14, attack: 0.002, wet: 0.3 }); tone(c, bus, t, { f: 185, from: 240, bend: 0.02, vol: 0.06 * V, dur: 0.07, pan: pans.drums }); return; }
    if (k === "tom") { const f = [196, 175, 156, 139, 123, 110, 98, 87][e.p || 0]; tone(c, bus, t, { f, from: f * 1.45, bend: 0.06, vol: 0.2 * V, dur: 0.28, pan: 0.3 - (e.p || 0) * 0.08, wet: 0.3 }); noiseHit(c, bus, t, { f: 900, q: 1, vol: 0.04 * V, dur: 0.05 }); return; }
    if (k === "rgtr") return rhythmGtr(c, bus, t, e, V);
    if (k === "squeal") return squeal(c, bus, t, e, V);
    if (k === "chh") return noiseHit(c, bus, t, { type: "highpass", f: 7000, q: 0.7, vol: 0.05 * V, dur: 0.03, attack: 0.001, wet: 0.05, pan: 0.25 });
    if (k === "crash2") { const s = c.createBufferSource(), g = voiceOut(c, bus, -0.3, 0.35); s.buffer = bank.ride; s.playbackRate.value = 1.05; s.connect(g); g.gain.setValueAtTime(0.14 * V, t); g.gain.setTargetAtTime(0.0001, t + 0.05, 0.6); s.start(t); s.stop(t + 1.8); noiseHit(c, bus, t, { type: "highpass", f: 4500, q: 0.5, vol: 0.09 * V, dur: 1.3, pan: -0.3, wet: 0.35 }); return; }
    // pop's own voices
    if (k === "pluck") return pluck(c, bus, t, e, V);
    if (k === "pad") return pad(c, bus, t, e, V);
    if (k === "riser") return riser(c, bus, t, e, V);
    if (k === "ohat") return noiseHit(c, bus, t, { f: 6200, q: 0.8, vol: 0.04 * V, dur: 0.16, attack: 0.002, wet: 0.15, pan: 0.26 });
    if (k === "slap") { noiseHit(c, bus, t, { f: 2400, q: 1.6, vol: 0.09 * V, dur: 0.022, attack: 0.001, pan: 0, wet: 0.08 }); tone(c, bus, t, { f: 130, vol: 0.05 * V, dur: 0.035, pan: 0 }); return; }
    // emo and metalcore's own voices
    if (EC_VOICES[k]) return EC_VOICES[k](c, bus, t, e, V);
    if (HV_VOICES[k]) return HV_VOICES[k](c, bus, t, e, V);
    if (GT_VOICES[k]) return GT_VOICES[k](c, bus, t, e, V);   // (the electro-emo songs' own voices)
    // pop and idol pop's own voices
    if (IP_VOICES[k]) return IP_VOICES[k](c, bus, t, e, V);
    // the Funk & Disco and Lo-Fi crates' own voices
    if (FL_VOICES[k]) return FL_VOICES[k](c, bus, t, e, V);
    // the Ska crate's own voices
    if (SK_VOICES[k]) return SK_VOICES[k](c, bus, t, e, V);
    // the second Latin songs' and the lullaby's own voices
    if (LA_VOICES[k]) return LA_VOICES[k](c, bus, t, e, V);
    if (BL_VOICES[k]) return BL_VOICES[k](c, bus, t, e, V);
  }

  // ---------- chiptune (the Chiptune crate): a little game console's voices; every kind starts with "ch" ----------
  // New names only, played by the Chiptune songs alone, so nothing else changes (their waves and noise are made the
  // first time a Chiptune song plays, not in bankBase). The pulse waves are band-limited (a few dozen harmonics,
  // gently rolled off) and every voice goes through its own soft lowpass: bright, never shrill.
  //   chLead  a pulse lead: m, d, duty (0.125, 0.25 or 0.5), a late vibrato, and an optional glide in from `from`
  //   chArp   a chord as an arpeggio on one pulse: notes (in order), d, step (beats a note), dec (a pluck's fall)
  //   chTri   the triangle bass: m, d (an on-off tone, like the old consoles)
  //   chKick, chSnare, chHat, chOhat, chCrash   the noise drums, from stepped (sample-and-hold) noise
  const CH_LEVEL = { 0.125: 1.3, 0.25: 1.1, 0.5: 1 };   // (a thin pulse is quieter at the same peak)
  function chWave(c, duty) {
    const w = bank.chWave || (bank.chWave = {});
    if (w[duty]) return w[duty];
    const N = 48, re = new Float32Array(N), im = new Float32Array(N);
    for (let n = 1; n < N; n++) re[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty) * Math.exp(-n / 16);
    return (w[duty] = c.createPeriodicWave(re, im));
  }
  function chNoiseBuf(c) {
    if (bank.chNoise) return bank.chNoise;
    const n = Math.floor(c.sampleRate * 2.5), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    let v = 0; for (let i = 0; i < n; i++) { if (i % 3 === 0) v = Math.random() * 2 - 1; d[i] = v; }
    return (bank.chNoise = b);
  }
  function chBurst(c, bus, t, o) {
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = voiceOut(c, bus, o.pan == null ? pans.drums : o.pan, o.wet == null ? 0.2 : o.wet);
    src.buffer = chNoiseBuf(c); f.type = o.type || "bandpass"; f.frequency.value = o.f; f.Q.value = o.q || 0.7;
    src.connect(f).connect(g);
    const a = o.attack || 0.001, d = o.dur || 0.08;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.vol, t + a); g.gain.setTargetAtTime(0.0001, t + a, d / 3);
    src.start(t, (t * 7.31) % 0.8); src.stop(t + a + d + 0.3);
  }
  function chLp(c, g, f) { const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = f; lp.Q.value = 0.4; lp.connect(g); return lp; }
  function chLead(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.06, e.d * beatLen), duty = e.duty || 0.25, end = t + dur;
    const g = voiceOut(c, bus, e.pan == null ? (e.side ? -0.32 : 0.1) : e.pan, e.wet == null ? 0.3 : e.wet), lp = chLp(c, g, e.lp || 4200);
    const v = 0.065 * V * (CH_LEVEL[duty] || 1);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006);
    g.gain.setTargetAtTime(v * (e.sus == null ? 0.7 : e.sus), t + 0.012, 0.09); g.gain.setTargetAtTime(0.0001, end, 0.035);
    const o = c.createOscillator(); o.setPeriodicWave(chWave(c, duty));
    if (e.from && e.from !== e.m) { o.frequency.setValueAtTime(mtof(e.from), t); o.frequency.exponentialRampToValueAtTime(f, t + Math.min(0.07, dur * 0.4)); }
    else o.frequency.setValueAtTime(f, t);
    if (dur > 0.32 && e.vib !== 0) {
      const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.8;
      lg.gain.setValueAtTime(0, t); lg.gain.setValueAtTime(0, t + 0.16); lg.gain.linearRampToValueAtTime(f * (e.vib || 0.007), t + Math.min(dur, 0.42));
      lfo.connect(lg).connect(o.frequency); lfo.start(t); lfo.stop(end + 0.25);
    }
    o.connect(lp); o.start(t); o.stop(end + 0.25);
  }
  function chArp(c, bus, t, e, V) {
    const notes = e.notes || [], step = Math.max(0.02, (e.step || 0.0625) * beatLen), dur = Math.max(step, e.d * beatLen), duty = e.duty || 0.25, end = t + dur;
    if (!notes.length) return;
    const g = voiceOut(c, bus, e.pan == null ? -0.25 : e.pan, e.wet == null ? 0.3 : e.wet), lp = chLp(c, g, e.lp || 3600);
    const v = 0.03 * V * (CH_LEVEL[duty] || 1);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.004);
    if (e.dec) g.gain.setTargetAtTime(0.0001, t + 0.006, e.dec * beatLen); else g.gain.setTargetAtTime(v * 0.75, t + 0.006, 0.12);
    g.gain.setTargetAtTime(0.0001, end, 0.03);
    const o = c.createOscillator(); o.setPeriodicWave(chWave(c, duty));
    for (let j = 0, s = t; s < end; j++, s += step) o.frequency.setValueAtTime(mtof(notes[j % notes.length]), s);
    o.connect(lp); o.start(t); o.stop(end + 0.2);
  }
  function chTri(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.05, e.d * beatLen), end = t + dur, g = voiceOut(c, bus, 0, 0.08), lp = chLp(c, g, 2400);
    const v = 0.12 * V;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.setValueAtTime(v, end); g.gain.linearRampToValueAtTime(0.0001, end + 0.03);
    const o = c.createOscillator(); o.type = "triangle";
    if (e.from) { o.frequency.setValueAtTime(mtof(e.from), t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); } else o.frequency.setValueAtTime(f, t);
    o.connect(lp); o.start(t); o.stop(end + 0.06);
  }
  function chKick(c, bus, t, e, V) {
    tone(c, bus, t, { f: 52, from: 190, bend: 0.05, vol: 0.28 * V, dur: 0.13, type: "triangle", pan: 0, wet: 0.03 });
    chBurst(c, bus, t, { type: "lowpass", f: 1400, vol: 0.05 * V, dur: 0.02, pan: 0, wet: 0 });
  }
  function chSnare(c, bus, t, e, V) {
    chBurst(c, bus, t, { f: 2300, q: 0.6, vol: 0.2 * V, dur: 0.13, wet: 0.25 });
    tone(c, bus, t, { f: 175, from: 260, bend: 0.03, vol: 0.06 * V, dur: 0.06, type: "triangle", pan: pans.drums });
  }
  function chHat(c, bus, t, e, V) { chBurst(c, bus, t, { type: "highpass", f: 6000, vol: 0.05 * V, dur: 0.025, pan: 0.24, wet: 0.08 }); }
  function chOhat(c, bus, t, e, V) { chBurst(c, bus, t, { type: "highpass", f: 5800, vol: 0.04 * V, dur: 0.15, pan: 0.26, wet: 0.15 }); }
  function chCrash(c, bus, t, e, V) { chBurst(c, bus, t, { type: "highpass", f: 4000, q: 0.5, vol: 0.075 * V, dur: 1.1, pan: -0.3, wet: 0.35 }); }
  const CH_VOICES = { chLead, chArp, chTri, chKick, chSnare, chHat, chOhat, chCrash };
  // ---------- (end of the chiptune voices) ----------

  // ---------- the Jazz Club's written-out songs (songs/jazz-club.js, compose: "jz"; every kind starts with "jz") ----------
  // New names only, played by those songs alone, so nothing else changes (the flugelhorn's tone shape is made the
  // first time it plays, not in bankBase).
  //   jzFlug   a soft, warm open horn for the cool ballad: m, d, a slow late vibrato, a breathy start
  //   jzPiano  Leelee's piano in the middle of the stage (the trio's tune): m, d, pan (the bank's own piano notes)
  function jzWave(c) {
    if (bank.jzWave) return bank.jzWave;
    const N = 24, re = new Float32Array(N), im = new Float32Array(N);
    for (let k = 1; k < N; k++) { const fk = k * 440, form = Math.exp(-Math.pow(Math.log2(fk / 900), 2) / 0.8); im[k] = (1 / Math.pow(k, 1.25)) * (0.3 + form); }
    return (bank.jzWave = c.createPeriodicWave(re, im));
  }
  function jzFlug(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.12, e.d * beatLen), g = voiceOut(c, bus, e.pan == null ? 0.16 : e.pan, 0.42), lp = c.createBiquadFilter(), o = c.createOscillator();
    o.setPeriodicWave(jzWave(c)); o.frequency.setValueAtTime(f * 0.982, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.07);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 4.6;
    lg.gain.setValueAtTime(0, t); lg.gain.setValueAtTime(0, t + Math.min(0.35, dur * 0.5)); lg.gain.linearRampToValueAtTime(dur > 0.6 ? f * 0.0055 : 0, t + Math.min(dur, 0.9)); lfo.connect(lg).connect(o.frequency);
    lp.type = "lowpass"; lp.Q.value = 0.5; lp.frequency.setValueAtTime(1100, t); lp.frequency.linearRampToValueAtTime(e.lp || 2300, t + 0.12); o.connect(lp).connect(g);
    const v = 0.075 * V, hold = Math.max(0.2, dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.06); g.gain.linearRampToValueAtTime(v * 0.8, t + 0.3);
    g.gain.setValueAtTime(v * 0.8, t + hold); g.gain.linearRampToValueAtTime(0.0001, t + hold + 0.16);
    const br = c.createBufferSource(), bf = c.createBiquadFilter(), bg = c.createGain(); br.buffer = bank.noise; bf.type = "bandpass"; bf.frequency.value = 1600; bf.Q.value = 0.9;
    bg.gain.setValueAtTime(0.0001, t); bg.gain.linearRampToValueAtTime(v * 0.3, t + 0.03); bg.gain.setTargetAtTime(v * 0.05, t + 0.05, 0.08); bg.gain.setTargetAtTime(0.0001, t + hold, 0.05);
    br.connect(bf).connect(bg).connect(g);
    const end = t + hold + 0.25;
    o.start(t); lfo.start(t); br.start(t, (t * 3.7) % 1); o.stop(end); lfo.stop(end); br.stop(end);
  }
  function jzPiano(c, bus, t, e, V) {
    let m = e.m; while (m > 88) m -= 12; while (m < 52) m += 12;
    return playBuf(c, bus, bank.piano[m], t, e.d * beatLen + 0.05, 0.2 * V, e.pan == null ? -0.08 : e.pan, 0.4, 0.3);
  }
  const JZ_VOICES = { jzFlug, jzPiano };
  // ---------- (end of the Jazz Club's voices) ----------

  // ---------- the Adventure crate's voices (songs/adventure.js, compose: "av"; every kind starts with "av") ----------
  // A little film-and-game orchestra: new names only, played by the Adventure songs alone, so nothing else changes
  // (their tone shapes are made the first time one plays, not in bankBase). No dice: only the noise is read at a place
  // set by the time, as the chiptune drums do.
  //   avFlute  a breathy flute: m, d, from (a slide up into the note), vib
  //   avAcc    an accordion: two reeds a hair apart (the musette's shimmer): m, d
  //   avBrass  a brass section: notes (or m), d, a swell that opens up the tone ("bwah"), stab for a short hit
  //   avStr    the strings: notes (or m), d, a (attack in beats), short ones for an ostinato
  //   avPizz   plucked strings: m;  avHarp  a harp or music box pluck: m, d;  avGlock  a glockenspiel: m
  //   avEp     an electric piano (a tine and a soft bell): notes (or m), d
  //   avTimp   a timpani: m (low), roll (beats of soft strokes swelling up);  avSnare  a field snare: roll (beats)
  //   avCym    a suspended cymbal: a crash, or swell (beats) for a roll up into a hit;  avTing  an orchestra triangle
  const avWaves = {
    flute: (k, fk) => (k === 1 ? 1 : k === 2 ? 0.22 : k === 3 ? 0.08 : 0.02 / k),
    reed: (k, fk) => (1 / Math.pow(k, 0.9)) * (0.25 + Math.exp(-Math.pow(Math.log2(fk / 1500), 2) / 0.6)) * (k % 2 ? 1 : 0.55),
    brass: (k, fk) => (1 / Math.pow(k, 0.7)) * (0.2 + Math.exp(-Math.pow(Math.log2(fk / 1100), 2) / 1.1)),
  };
  function avWave(c, name) {
    const w = bank.avWave || (bank.avWave = {});
    if (w[name]) return w[name];
    const N = 28, re = new Float32Array(N), im = new Float32Array(N);
    for (let k = 1; k < N; k++) im[k] = avWaves[name](k, k * 440);
    return (w[name] = c.createPeriodicWave(re, im));
  }
  const avNotes = (e) => (e.notes && e.notes.length ? e.notes : [e.m]);
  const avVib = (c, t, f, dur, rate, depth, osc) => {
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = rate;
    lg.gain.setValueAtTime(0, t); lg.gain.setValueAtTime(0, t + Math.min(0.25, dur * 0.4)); lg.gain.linearRampToValueAtTime(dur > 0.4 ? f * depth : 0, t + Math.min(dur, 0.7));
    lfo.connect(lg); osc.forEach((o) => lg.connect(o.frequency)); lfo.start(t); lfo.stop(t + dur + 0.4);
  };
  function avBreath(c, g, t, dur, f, v) {
    const br = c.createBufferSource(), bf = c.createBiquadFilter(), bg = c.createGain(); br.buffer = bank.noise; bf.type = "bandpass"; bf.frequency.value = f; bf.Q.value = 1.2;
    bg.gain.setValueAtTime(0.0001, t); bg.gain.linearRampToValueAtTime(v, t + 0.025); bg.gain.setTargetAtTime(v * 0.25, t + 0.04, 0.08); bg.gain.setTargetAtTime(0.0001, t + dur, 0.04);
    br.connect(bf).connect(bg).connect(g); br.start(t, (t * 5.3) % 1.2); br.stop(t + dur + 0.3);
  }
  function avFlute(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.08, e.d * beatLen), g = voiceOut(c, bus, e.pan == null ? -0.12 : e.pan, e.wet == null ? 0.45 : e.wet), lp = c.createBiquadFilter(), o = c.createOscillator();
    o.setPeriodicWave(avWave(c, "flute"));
    if (e.from) { o.frequency.setValueAtTime(mtof(e.from), t); o.frequency.exponentialRampToValueAtTime(f, t + Math.min(0.09, dur * 0.4)); } else { o.frequency.setValueAtTime(f * 0.992, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.03); }
    avVib(c, t, f, dur, 5.2, e.vib == null ? 0.007 : e.vib, [o]);
    lp.type = "lowpass"; lp.frequency.value = 5200; o.connect(lp).connect(g);
    const v = 0.075 * V;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.035); g.gain.linearRampToValueAtTime(v * 0.86, t + Math.max(0.05, dur)); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.08);
    avBreath(c, g, t, dur, 2600, v * 0.22);
    o.start(t); o.stop(t + dur + 0.15);
  }
  function avAcc(c, bus, t, e, V) {
    const f = mtof(e.m), dur = Math.max(0.08, e.d * beatLen), g = voiceOut(c, bus, e.pan == null ? 0.18 : e.pan, 0.35), lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 3600; lp.Q.value = 0.5; lp.connect(g);
    const v = 0.05 * V, os = [0.9965, 1.0035].map((k) => { const o = c.createOscillator(); o.setPeriodicWave(avWave(c, "reed")); o.frequency.value = f * k; o.connect(lp); return o; });
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.025); g.gain.linearRampToValueAtTime(v * 0.85, t + 0.15);
    g.gain.setValueAtTime(v * 0.85, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.06);
    os.forEach((o) => { o.start(t); o.stop(t + dur + 0.1); });
  }
  function avBrass(c, bus, t, e, V) {
    const ns = avNotes(e), dur = Math.max(0.08, e.d * beatLen), g = voiceOut(c, bus, e.pan == null ? 0.22 : e.pan, 0.4), lp = c.createBiquadFilter();
    const top = e.lp || 2600, stab = !!e.stab;
    lp.type = "lowpass"; lp.Q.value = 1.2; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(top, t + (stab ? 0.03 : 0.09)); lp.frequency.setTargetAtTime(top * 0.6, t + 0.12, stab ? 0.06 : 0.3); lp.connect(g);
    const v = (0.07 * V) / Math.sqrt(ns.length);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (stab ? 0.012 : 0.05));
    if (stab) g.gain.setTargetAtTime(v * 0.35, t + 0.03, 0.06); else g.gain.linearRampToValueAtTime(v * 0.8, t + 0.25);
    g.gain.setValueAtTime(stab ? v * 0.35 : v * 0.8, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.09);
    const os = [];
    ns.forEach((m) => [0.997, 1.003].forEach((k) => { const o = c.createOscillator(), f = mtof(m) * k; o.setPeriodicWave(avWave(c, "brass")); o.frequency.setValueAtTime(f * 0.985, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); o.connect(lp); os.push(o); }));
    if (!stab) avVib(c, t, mtof(ns[0]), dur, 5, 0.004, os);
    os.forEach((o) => { o.start(t); o.stop(t + dur + 0.14); });
  }
  function avStr(c, bus, t, e, V) {
    const ns = avNotes(e), dur = Math.max(0.06, e.d * beatLen), g = voiceOut(c, bus, e.pan == null ? -0.2 : e.pan, e.wet == null ? 0.55 : e.wet), lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = e.lp || 2400; lp.Q.value = 0.4; lp.connect(g);
    const short = dur < 0.3, a = e.a ? e.a * beatLen : short ? 0.012 : 0.12, rel = short ? 0.07 : e.rel || 0.3;
    const v = ((short ? 0.04 : 0.03) * V) / Math.sqrt(ns.length);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a);
    if (short) g.gain.setTargetAtTime(v * 0.5, t + a, 0.05);
    g.gain.setValueAtTime(short ? v * 0.5 : v, t + Math.max(a, dur)); g.gain.linearRampToValueAtTime(0.0001, t + Math.max(a, dur) + rel);
    const os = [];
    ns.forEach((m) => [0.995, 1, 1.005].forEach((k) => { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = mtof(m) * k; o.connect(lp); os.push(o); }));
    if (!short) avVib(c, t, mtof(ns[0]), dur, 5.4, 0.003, os);
    os.forEach((o) => { o.start(t); o.stop(t + Math.max(a, dur) + rel + 0.05); });
  }
  function avPizz(c, bus, t, e, V) {
    const f = mtof(e.m), g = voiceOut(c, bus, e.pan == null ? -0.3 : e.pan, 0.4), lp = c.createBiquadFilter(), o = c.createOscillator();
    o.type = "sawtooth"; o.frequency.value = f; lp.type = "lowpass"; lp.Q.value = 1; lp.frequency.setValueAtTime(Math.min(6000, f * 6), t); lp.frequency.setTargetAtTime(f * 1.5, t + 0.005, 0.05);
    o.connect(lp).connect(g);
    const v = 0.06 * V;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.setTargetAtTime(0.0001, t + 0.005, 0.09);
    o.start(t); o.stop(t + 0.6);
  }
  function avHarp(c, bus, t, e, V) {
    const f = mtof(e.m), g = voiceOut(c, bus, e.pan == null ? -0.35 : e.pan, 0.5), ring = 0.4 + Math.min(1.4, (e.d || 1) * beatLen);
    [[1, 1, 1], [2, 0.35, 0.5], [3, 0.12, 0.3], [4, 0.05, 0.2]].forEach(([k, a, dk]) => {
      const o = c.createOscillator(), og = c.createGain(); o.frequency.value = f * k;
      og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(0.045 * V * a, t + 0.003); og.gain.setTargetAtTime(0.0001, t + 0.004, (ring * dk) / 2.5);
      o.connect(og).connect(g); o.start(t); o.stop(t + ring * dk + 0.1);
    });
  }
  function avGlock(c, bus, t, e, V) {
    const f = mtof(e.m), g = voiceOut(c, bus, e.pan == null ? 0.3 : e.pan, 0.5);
    [[1, 1, 0.5], [2.76, 0.3, 0.12], [5.4, 0.12, 0.05]].forEach(([k, a, dk]) => {
      const o = c.createOscillator(), og = c.createGain(); o.frequency.value = f * k;
      og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(0.035 * V * a, t + 0.002); og.gain.setTargetAtTime(0.0001, t + 0.003, dk);
      o.connect(og).connect(g); o.start(t); o.stop(t + dk * 6 + 0.05);
    });
  }
  function avEp(c, bus, t, e, V) {
    const ns = avNotes(e), dur = Math.max(0.1, e.d * beatLen), g = voiceOut(c, bus, e.pan == null ? -0.28 : e.pan, 0.35), v = (0.05 * V) / Math.sqrt(ns.length);
    ns.forEach((m) => {
      const f = mtof(m), car = c.createOscillator(), mod = c.createOscillator(), mg = c.createGain(), og = c.createGain();
      car.frequency.value = f; mod.frequency.value = f; mg.gain.setValueAtTime(f * 1.4, t); mg.gain.setTargetAtTime(f * 0.2, t, 0.15);
      mod.connect(mg).connect(car.frequency); car.connect(og).connect(g);
      og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(v, t + 0.004); og.gain.setTargetAtTime(v * 0.45, t + 0.01, 0.35);
      og.gain.setValueAtTime(v * 0.45, t + dur); og.gain.linearRampToValueAtTime(0.0001, t + dur + 0.12);
      const tine = c.createOscillator(), tg = c.createGain(); tine.frequency.value = f * 7; tg.gain.setValueAtTime(0.0001, t); tg.gain.linearRampToValueAtTime(v * 0.12, t + 0.002); tg.gain.setTargetAtTime(0.0001, t + 0.003, 0.03);
      tine.connect(tg).connect(g);
      [car, mod].forEach((o) => { o.start(t); o.stop(t + dur + 0.2); }); tine.start(t); tine.stop(t + 0.3);
    });
  }
  function avTimp(c, bus, t, e, V) {
    const f = mtof(e.m || 38), hits = e.roll ? Math.max(2, Math.round((e.roll * beatLen) / 0.06)) : 1;
    for (let j = 0; j < hits; j++) {
      const at = t + j * 0.06, last = j === hits - 1, vv = (hits > 1 ? 0.25 + 0.75 * (j / (hits - 1)) * (last ? 1.2 : 0.7) : 1) * V;
      tone(c, bus, at, { f, from: f * 1.06, bend: 0.12, vol: 0.22 * vv, dur: last ? 0.9 : 0.2, pan: -0.15, wet: 0.35 });
      noiseHit(c, bus, at, { type: "lowpass", f: 600, q: 0.6, vol: 0.06 * vv, dur: 0.08, attack: 0.002, pan: -0.15, wet: 0.3 });
    }
  }
  function avSnare(c, bus, t, e, V) {
    const hits = e.roll ? Math.max(2, Math.round((e.roll * beatLen) / 0.045)) : 1;
    for (let j = 0; j < hits; j++) {
      const at = t + j * 0.045, vv = (hits > 1 ? 0.3 + 0.7 * (j / (hits - 1)) : 1) * V;
      noiseHit(c, bus, at, { f: 3400, q: 0.8, vol: 0.12 * vv, dur: hits > 1 ? 0.05 : 0.11, attack: 0.001, pan: 0.2, wet: 0.35 });
      if (hits === 1 || j % 3 === 0) tone(c, bus, at, { f: 230, from: 300, bend: 0.02, vol: 0.04 * vv, dur: 0.05, pan: 0.2 });
    }
  }
  function avCym(c, bus, t, e, V) {
    const s = c.createBufferSource(), lp = c.createBiquadFilter(), g = voiceOut(c, bus, e.pan == null ? -0.3 : e.pan, 0.45), sw = e.swell ? e.swell * beatLen : 0;
    s.buffer = bank.ride; s.playbackRate.value = 0.8; lp.type = "lowpass"; lp.frequency.value = 6000; s.connect(lp).connect(g);
    if (sw) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.06 * V, t + sw); g.gain.linearRampToValueAtTime(0.0001, t + sw + 0.05); noiseHit(c, bus, t, { f: 5000, q: 0.5, vol: 0.05 * V, attack: sw, dur: sw, swell: true, pan: -0.3, wet: 0.4 }); s.start(t); s.stop(t + sw + 0.1); return; }
    g.gain.setValueAtTime(0.1 * V, t); g.gain.setTargetAtTime(0.0001, t + 0.05, 0.8); s.start(t); s.stop(t + 2.4);
    noiseHit(c, bus, t, { type: "highpass", f: 4500, q: 0.5, vol: 0.07 * V, dur: 1.4, pan: -0.3, wet: 0.4 });
  }
  function avTing(c, bus, t, e, V) {
    [[5200, 1], [7300, 0.5], [9100, 0.25]].forEach(([f, a]) => tone(c, bus, t, { f, vol: 0.012 * V * a, dur: 1.2, pan: 0.42, wet: 0.5 }));
  }
  const AV_VOICES = { avFlute, avAcc, avBrass, avStr, avPizz, avHarp, avGlock, avEp, avTimp, avSnare, avCym, avTing };
  // ---------- (end of the Adventure crate's voices) ----------

  // ---------- a song: the scheduler ----------
  let song = null, beatLen = 0.5;
  function newBus(c) { const b = c.createGain(); b.connect(master); b.wet = c.createGain(); b.wet.connect(room); return b; }
  function closeBus(b) {
    if (!b || !ctx) return;
    try {
      const t = ctx.currentTime;
      [b.gain, b.wet.gain].forEach((g) => { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.0001, t + 0.15); });
      setTimeout(() => { try { b.disconnect(); b.wet.disconnect(); } catch (e) { /* gone */ } }, 400);
    } catch (e) { /* ignore */ }
  }
  // the context time the ear is hearing at performance time perf (now by default): output latency taken off
  function heardCtx(perf) {
    const c = ctx; if (!c) return 0;
    const p = perf == null ? performance.now() : perf;
    // a stalled or interrupted context (iOS can suspend the sound): the music has stopped, so the song's clock stops
    // with it (no notes fall in silence) and picks up where it was when the sound comes back
    if (c.state !== "running") return c.currentTime - (((c.outputLatency || 0) + (c.baseLatency || 0)) || 0.025);
    if (c.getOutputTimestamp) {
      const o = c.getOutputTimestamp();
      if (o && o.contextTime > 0 && o.performanceTime > 0 && Math.abs(c.currentTime - o.contextTime) < 0.5) return o.contextTime + (p - o.performanceTime) / 1000;
    }
    const lat = ((c.outputLatency || 0) + (c.baseLatency || 0)) || 0.025;
    return c.currentTime - lat - (performance.now() - p) / 1000;
  }
  /* start(plan, opts): plan from JJ_SONGS.build; opts: { from (s), chart (the bass notes, each with .play), lead (s),
   * end (s) }. A chart note with play true is the player's (soft until hit); false plays by itself. */
  function start(plan, opts = {}) {
    stop();
    const c = ensure(); if (!c || !bank || !bank.ready || bank.ctx !== c) return false;
    beatLen = plan.beat;
    const from = opts.from || 0, lead = opts.lead == null ? 0.6 : opts.lead;
    bright = !!plan.bright;
    const evs = plan.events.map((e) => Object.assign({}, e, { s: e.t * plan.beat }));
    (opts.chart || []).forEach((n) => evs.push({ k: "note", n, s: n.t * plan.beat }));
    evs.sort((a, b) => a.s - b.s);
    song = { plan, evs, i: evs.findIndex((e) => e.s >= from - 0.001), t0: c.currentTime + lead - from, bus: newBus(c), running: true };
    if (plan.heavy) song.heavy = heavyBus(c, song.bus, plan.heavy === 2);
    else if (plan.punch) song.heavy = punchBus(c, song.bus);
    openTo(level, 0);
    // a context that can't run yet (no tap so far, or a test browser): the song keeps time on the page clock instead
    if (c.state !== "running") song.perf0 = performance.now() / 1000 + lead - from;
    if (song.i < 0) song.i = evs.length;
    tick(); song.timer = setInterval(tick, 25);
    return true;
  }
  function tick() {
    const s = song, c = ctx; if (!s || !s.running || !c) return;
    if (s.perf0 != null) { if (c.state === "running") { s.t0 = c.currentTime + (s.perf0 - performance.now() / 1000); s.perf0 = null; } else return; }
    const horizon = c.currentTime + 0.2;
    while (s.i < s.evs.length && s.t0 + s.evs[s.i].s < horizon) {
      const e = s.evs[s.i++], t = Math.max(c.currentTime + 0.005, s.t0 + e.s);
      if (e.g && level < e.g) continue;   // a groove layer the player's groove hasn't reached (yet)
      try {
        if (e.k === "note") {
          const n = e.n, vol = (n.play ? (n.hit ? 1 : SOFT) : AUTO) * (n.light ? 0.82 : 1) * (n.gain || 1);   // (gain: a quieter part, the emo verses)
          n.voice = n.hold ? playBuf(c, s.heavy || s.bus, bank.held[n.m] || bank.bass[n.m], t, (n.hd || n.d) * beatLen, 0.5 * vol, pans.bass, 0.12, 0.08) : playBuf(c, s.heavy || s.bus, bank.bass[n.m], t, n.d * beatLen * 0.92 + 0.05, 0.5 * vol, pans.bass, 0.12);
          if (n.voice) n.voice.full = 0.5 * (n.light ? 0.82 : 1) * (n.gain || 1);
          if (n.play && n.released && n.hold) fade(n);
        } else play(c, s.bus, e, t);
      } catch (err) { /* one bad note never stops the band */ }
    }
  }
  // a hit: the note's voice up to full (from its start, if it hasn't started yet)
  function hit(n) {
    n.hit = true;
    const v = n.voice, c = ctx; if (!v || !c) return;
    const now = c.currentTime;
    try {
      v.g.gain.cancelScheduledValues(now);
      if (v.at > now) { v.g.gain.setValueAtTime(v.full * SOFT, now); v.g.gain.setValueAtTime(v.full, v.at); }
      else v.g.gain.setTargetAtTime(v.full, now, 0.008);
      v.g.gain.setValueAtTime(v.full, v.end); v.g.gain.linearRampToValueAtTime(0.0001, v.end + 0.1);
    } catch (e) { /* ignore */ }
  }
  // a hold let go early: the note falls back to soft
  function fade(n) {
    n.released = true;
    const v = n.voice, c = ctx; if (!v || !c) return;
    try { const now = c.currentTime, lo = v.full * SOFT * 0.6; v.g.gain.cancelScheduledValues(now); v.g.gain.setTargetAtTime(lo, Math.max(now, v.at), 0.06); v.g.gain.setValueAtTime(lo, v.end); v.g.gain.linearRampToValueAtTime(0.0001, v.end + 0.1); } catch (e) { /* ignore */ }
  }
  function stop() {
    timers.forEach(clearTimeout); timers = [];
    if (!song) return;
    clearInterval(song.timer); song.running = false; closeBus(song.bus); song = null; bright = false;
    if (tone_ && ctx) { try { const t = ctx.currentTime; [[tone_.frequency, 9000], [warm_ && warm_.gain, 0], [room && room.gain, 0.22]].forEach(([p, v]) => { if (p) { p.cancelScheduledValues(t); p.setValueAtTime(v, t); } }); } catch (e) { /* fine */ } }
  }
  // the song time being heard now (seconds from the song's start), or null with no song
  const heard = (perf) => (!song ? null : song.perf0 != null ? (perf == null ? performance.now() : perf) / 1000 - song.perf0 : heardCtx(perf) - song.t0);
  // the curtain call plays on the same scheduler, with no chart
  function curtain(plan, lead = 0.25) { level = 4; return start(plan, { lead, chart: [] }); }

  /* groove(n): the player's groove level (0 to 4). Going up, a crash and a kick land on the next beat; returns the
   * seconds until that beat (for the level-up's flourish and its haptic), or 0. */
  function groove(n, sting) {
    n = Math.max(0, Math.min(4, n | 0));
    const up = n > level; level = n;
    const s = song, c = ctx;
    if (s && s.running) openTo(n);
    if (!up || !sting || !s || !s.running || !c || s.perf0 != null || !bank) return 0;
    const now = c.currentTime - s.t0, nb = Math.ceil((now + 0.08) / beatLen) * beatLen, t = s.t0 + nb;
    if (on) { try { crash(c, s.bus, t, 0.75 + n * 0.1); play(c, s.bus, { k: "kick", v: 0.75, g: 1 }, t); } catch (e) { /* fine */ } }
    return Math.max(0, t - c.currentTime + ((c.outputLatency || 0) + (c.baseLatency || 0)));
  }

  /* render(plan, { from (beats), beats, level }): the song at one fixed groove level, drawn offline into an AudioBuffer
   * (a Promise), with every chart note played. For listening tests only (tools/groove-check.html). */
  function render(plan, o = {}) {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, sr = 44100;
    const from = (o.from || 0) * plan.beat, to = from + (o.beats || 64) * plan.beat;
    const oc = new OAC(2, Math.ceil(sr * (to - from + 2.5)), sr);
    const keep = { ctx, master, room, tone_, warm_, bank, beatLen, level, bright };
    // o.steps: [[beats from the start of the stretch, level], ...] to climb the groove along the way
    const steps = (o.steps || [[0, o.level || 0]]).map(([b, l]) => [b * plan.beat, l]);
    const lvAt = (sec) => { let l = steps[0][1]; steps.forEach(([b, x]) => { if (sec >= b - 0.001) l = x; }); return l; };
    try {
      ctx = build(oc); bank = bankBase(oc); bankTodo().forEach(([k, m]) => { bank[k][m] = k === "bass" ? bassBuf(oc, m) : k === "held" ? heldBuf(oc, m) : pianoBuf(oc, m); });
      master.gain.value = VOLUME; beatLen = plan.beat; bright = !!plan.bright;
      steps.forEach(([b, l], i) => toneAt(l, b + 0.1, i === 0));
      const bus = newBus(oc), heavy = plan.heavy ? heavyBus(oc, bus, plan.heavy === 2) : plan.punch ? punchBus(oc, bus) : null;
      const evs = plan.events.map((e) => Object.assign({}, e, { s: e.t * plan.beat }));
      plan.bass.forEach((n) => evs.push({ k: "note", n, s: n.t * plan.beat }));
      evs.forEach((e) => {
        if (e.s < from - 0.001 || e.s >= to) return;
        level = lvAt(e.s - from); if (e.g && level < e.g) return;
        const t = e.s - from + 0.1, n = e.n;
        if (e.k === "note") { if (n.hold) playBuf(oc, heavy || bus, bank.held[n.m], t, (n.hd || n.d) * beatLen, 0.5 * (n.light ? 0.82 : 1) * (n.gain || 1), pans.bass, 0.12, 0.08); else playBuf(oc, heavy || bus, bank.bass[n.m], t, n.d * beatLen * 0.92 + 0.05, 0.5 * (n.light ? 0.82 : 1) * (n.gain || 1), pans.bass, 0.12); }
        else play(oc, bus, e, t);
      });
    } finally { ({ ctx, master, room, tone_, warm_, bank, beatLen, level, bright } = keep); }
    return oc.startRendering();
  }

  // ---------- little sounds: menus, calibration, the card ----------
  function oneShot(at, secs, draw) {
    const c = on && ensure(); if (!c || !bank || !bank.ready || bank.ctx !== c) return;
    const b = newBus(c), t = c.currentTime + 0.01 + at; draw(c, b, t);
    setTimeout(() => closeBus(b), (at + secs) * 1000);
  }
  const sfx = {
    // a plain menu button: the house soft tick
    tap() { buzz("select"); oneShot(0, 0.5, (c, b, t) => tone(c, b, t, { f: 1100, vol: 0.05, dur: 0.035, type: "triangle" })); },
    // a song card picked: one soft piano note
    pick(m = 72) { buzz("select"); oneShot(0, 1.4, (c, b, t) => playBuf(c, b, bank.piano[m], t, 0.5, 0.22, -0.2, 0.3, 0.3)); },
    // the calibration's metronome
    click(at, strong) { buzz("select", at); oneShot(at, 0.5, (c, b, t) => { tone(c, b, t, { f: strong ? 1500 : 1150, vol: 0.08, dur: 0.03, type: "triangle", wet: 0 }); playBuf(c, b, bank.bass[strong ? 41 : 48], t, 0.25, 0.4, 0, 0); }); },
    // a star lands on the card
    star(i, at = 0) { buzz(i === 2 ? "medium" : "light", at); oneShot(at, 2, (c, b, t) => playBuf(c, b, bank.piano[[76, 79, 84][i] || 84], t, 0.9, 0.22, 0, 0.45, 0.4)); },
    // a Perfect take: the gold record lands with a warm chord
    perfect(at = 0) { buzz("success", at); oneShot(at, 3, (c, b, t) => [72, 76, 79, 84].forEach((m, j) => playBuf(c, b, bank.piano[m], t + j * 0.07, 1.6, 0.18, 0, 0.5, 0.5))); },
    // a missed note: a soft, low, wooden thunk (kind, never a buzzer)
    miss() { buzz("light"); oneShot(0, 0.5, (c, b, t) => { tone(c, b, t, { f: 150, from: 210, bend: 0.05, vol: 0.06, dur: 0.12, type: "triangle", wet: 0.1 }); noiseHit(c, b, t, { f: 520, q: 1.4, vol: 0.05, dur: 0.06, attack: 0.003 }); }); },
    // the card's last word (once the show is done or skipped)
    done(at = 0) { buzz("success", at); },
  };

  return {
    get on() { return on; }, set(v) { on = !!v; if (master) master.gain.value = on ? VOLUME : 0; },
    get ctx() { return ctx; }, get running() { return !!(song && song.running); }, get ready() { return !!(bank && bank.ready && bank.ctx === ctx && ctx); },
    set onRevive(f) { onRevive = f; },
    ensure, prepare, start, stop, hit, fade, heard, heardCtx, curtain, groove, render, buzz, sfx, SOFT,
    // a guest page's audio (see the top): its context and the node to play into; a new context starts afresh
    host(c, out) { if (guest && guest.ctx === c && guest.out === out) return; stop(); guest = { ctx: c || null, out: out || null }; ctx = null; bank = null; },
    get level() { return level; },
    // (tools only) play this SCREAMS entry instead of the pick line, "none" for silence, null to go back
    screamTry(name) { screamTry = name || null; }, get screams() { return Object.keys(SCREAMS); },
    get ctx() { return ctx; },   // (for the stall test)
  };
})();
