// pasted into a real game page before the first tap: records every AudioContext, the loudest
// sample that reaches the speakers, and console errors
(() => {
  const O = window.AudioContext || window.webkitAudioContext;
  window.__ctxs = []; window.__errs = [];
  class W extends O { constructor(...a) { super(...a); window.__ctxs.push(this); } }
  window.AudioContext = window.webkitAudioContext = W;
  const oc = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (d, ...r) {
    if (this.context && !window.__ctxs.includes(this.context)) window.__ctxs.push(this.context);
    if (d instanceof AudioDestinationNode) {
      const c = d.context;
      if (!c.__tap) {
        c.__peak = 0;
        c.__tap = c.createScriptProcessor(1024, 2, 2);
        c.__tap.onaudioprocess = (e) => { for (let ch = 0; ch < 2; ch++) { const x = e.inputBuffer.getChannelData(ch); for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > c.__peak) c.__peak = a; } } };
        const mute = c.createGain(); mute.gain.value = 0; oc.call(c.__tap, mute); oc.call(mute, d);
      }
      oc.call(this, c.__tap);
    }
    return oc.call(this, d, ...r);
  };
  window.addEventListener('error', (e) => window.__errs.push(e.message));
  window.addEventListener('unhandledrejection', (e) => window.__errs.push('rejection: ' + (e.reason && e.reason.message)));
  window.__report = () => JSON.stringify({ ctxs: window.__ctxs.map((c) => ({ state: c.state, peakDb: c.__peak ? +(20 * Math.log10(c.__peak)).toFixed(1) : null })), errs: window.__errs });
  return 'probe on';
})()
