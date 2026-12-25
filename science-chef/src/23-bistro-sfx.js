/* ==========================================================================
   Science Chef Academy — Secret Bistro Web Audio SFX (Muted by Default!)
   Zero external audio files — lightweight procedural synth sounds:
     chop, sizzle, boil, fizz, oven, tick, unlock, reveal, dubious, stamp
   ========================================================================== */
(function (global) {
  'use strict';
  const SC = global.SC = global.SC || {};
  let ctx = null;
  let muted = true;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, type, gainVal, delay) {
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gainVal || 0.12, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noiseBurst(dur, filterFreq, gainVal, delay, qVal) {
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq || 2200, t0);
    filter.Q.setValueAtTime(qVal || 1.2, t0);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gainVal || 0.08, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start(t0);
  }

  function play(name) {
    if (muted) return;
    switch (name) {
      case 'chop':
        noiseBurst(0.05, 900, 0.18, 0, 1.5);
        noiseBurst(0.05, 950, 0.18, 0.14, 1.5);
        noiseBurst(0.06, 850, 0.2, 0.28, 1.5);
        break;
      case 'sizzle':
        noiseBurst(0.55, 3600, 0.09, 0, 0.7);
        break;
      case 'boil':
        [0, 0.14, 0.29, 0.43].forEach((d, i) => tone(260 + i * 45, 0.09, 'sine', 0.08, d));
        break;
      case 'fizz':
        noiseBurst(0.65, 5200, 0.08, 0, 0.6);
        break;
      case 'oven':
        tone(1046, 0.35, 'sine', 0.12, 0);
        tone(1568, 0.45, 'sine', 0.07, 0.02);
        break;
      case 'tick':
        tone(680, 0.04, 'triangle', 0.06, 0);
        break;
      case 'unlock':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.24, 'triangle', 0.11, i * 0.07));
        break;
      case 'reveal':
        /* Joyful ascending Breath-of-the-Wild-style kitchen fanfare! */
        [392.0, 493.88, 587.33, 783.99].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, i * 0.075));
        tone(783.99, 0.55, 'sine', 0.12, 0.32);
        tone(987.77, 0.55, 'sine', 0.09, 0.32);
        tone(1174.66, 0.62, 'triangle', 0.09, 0.32);
        break;
      case 'dubious':
        /* Playful cartoon "uh-oh" descending clunk */
        tone(311.13, 0.2, 'sawtooth', 0.07, 0);
        tone(277.18, 0.2, 'sawtooth', 0.07, 0.19);
        tone(233.08, 0.38, 'sawtooth', 0.08, 0.38);
        break;
      case 'stamp':
        noiseBurst(0.08, 420, 0.22, 0, 1.0);
        tone(180, 0.12, 'triangle', 0.14, 0);
        break;
      default:
        break;
    }
  }

  SC.bistroSfx = {
    isMuted: () => muted,
    setMuted: (val) => { muted = !!val; if (!muted) ensureCtx(); return muted; },
    toggle: () => { muted = !muted; if (!muted) { ensureCtx(); play('tick'); } return muted; },
    play
  };
})(typeof window !== 'undefined' ? window : globalThis);
