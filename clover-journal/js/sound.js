/* Clover Journal: sounds and buzzes. A soft dry rustle for the sweep, little chimes for a find, a rising run for the
 * win. Everything goes through one master gain, a compressor and a limiter (the house volume chain). buzz() runs before
 * any "sound is off" check, so a muted game still buzzes; a wrong tap never buzzes. Sets window.CJ_SOUND. */
window.CJ_SOUND = (function () {
  "use strict";
  var AC = null, master = null, noise = null, on = true, lastRustle = 0;
  function buzz(kind, at) {
    if (!window.cozyHaptic) return;
    var ms = Math.round((at || 0) * 1000);
    try { if (ms <= 0) window.cozyHaptic(kind); else setTimeout(function () { window.cozyHaptic(kind); }, ms); } catch (e) { /* the app only */ }
  }
  function ctx() {
    if (!AC) {
      try {
        AC = new (window.AudioContext || window.webkitAudioContext)();
        var comp = AC.createDynamicsCompressor(); comp.threshold.value = -24; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .2;
        var lim = AC.createDynamicsCompressor(); lim.threshold.value = -3; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .1;
        master = AC.createGain(); master.gain.value = .9; master.connect(comp); comp.connect(lim); lim.connect(AC.destination);
        var n = AC.sampleRate * .5; noise = AC.createBuffer(1, n, AC.sampleRate); var d = noise.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) { AC = null; }
    }
    if (AC && AC.state === "suspended" && on) AC.resume().catch(function () {});
    return AC;
  }
  function rustle(amount) {
    if (!on) return; var a = ctx(); if (!a) return; var now = a.currentTime; if (now - lastRustle < .06) return; lastRustle = now;
    var src = a.createBufferSource(); src.buffer = noise; src.playbackRate.value = .8 + Math.random() * .5;
    var bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2600 + Math.random() * 2400; bp.Q.value = .8;
    var hp = a.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 900;
    var g = a.createGain(), vol = Math.min(.16, .03 + amount * .035), dur = .12 + Math.random() * .12;
    g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(vol, now + .015); g.gain.exponentialRampToValueAtTime(.001, now + dur);
    src.connect(bp); bp.connect(hp); hp.connect(g); g.connect(master); src.start(now, Math.random() * .3, dur + .05);
  }
  function chime(notes, gap, vol) {
    if (!on) return; var a = ctx(); if (!a) return; var now = a.currentTime;
    notes.forEach(function (f, i) { var o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(); o.type = "triangle"; o.frequency.value = f; o2.type = "sine"; o2.frequency.value = f * 2; var t0 = now + i * (gap || .09);
      var g2 = a.createGain(); g2.gain.value = .25;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol || .07, t0 + .01); g.gain.exponentialRampToValueAtTime(.001, t0 + .8);
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(master); o.start(t0); o.stop(t0 + .85); o2.start(t0); o2.stop(t0 + .85); });
  }
  function pip() {   // a soft wooden tick for a three-leaf tapped (no buzz)
    if (!on) return; var a = ctx(); if (!a) return; var now = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(520, now); o.frequency.exponentialRampToValueAtTime(380, now + .08);
    g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(.05, now + .008); g.gain.exponentialRampToValueAtTime(.001, now + .14);
    o.connect(g); g.connect(master); o.start(now); o.stop(now + .16);
  }
  function breeze() {   // the win's breeze: filtered noise swelling and falling
    if (!on) return; var a = ctx(); if (!a) return; var now = a.currentTime;
    var src = a.createBufferSource(); src.buffer = noise; src.loop = true;
    var lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(500, now); lp.frequency.linearRampToValueAtTime(1500, now + 1); lp.frequency.linearRampToValueAtTime(400, now + 2.4);
    var g = a.createGain(); g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(.09, now + .8); g.gain.linearRampToValueAtTime(0, now + 2.4);
    src.connect(lp); lp.connect(g); g.connect(master); src.start(now); src.stop(now + 2.5);
  }
  function set(v) { on = !!v; if (AC) { if (on) AC.resume().catch(function () {}); else AC.suspend().catch(function () {}); } }
  return { buzz: buzz, ctx: ctx, rustle: rustle, chime: chime, pip: pip, breeze: breeze, set: set, get on() { return on; } };
})();
