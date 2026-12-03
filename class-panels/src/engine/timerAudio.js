/* Web Audio synthesizer for the three timer styles + soft tactile wooden pop for Room Designer */

export const audio = {
  ctx: null,
  style: 'liquid',
  uiSfx: true,
  getCtx() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    return this.ctx;
  },
  note(f, at, { dur = 0.35, gain = 0.2, type = 'sine', attack = 0.005, lp = null, glideTo = null } = {}) {
    const c = this.getCtx(), t = c.currentTime + at;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur * 0.6);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    let out = o.connect(g);
    if (lp) {
      const fl = c.createBiquadFilter();
      fl.type = 'lowpass';
      fl.frequency.value = lp;
      out = out.connect(fl);
    }
    out.connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  },
  bell(f, at, dur, gain) {
    this.note(f, at, { dur, gain, attack: 0.03 });
    this.note(f * 2, at, { dur: dur * 0.55, gain: gain * 0.22, attack: 0.03 });
  },
  blip(f, at, dur, gain = 0.07) {
    this.note(f, at, { dur, gain, type: 'square', attack: 0.004, lp: 2600 });
  },
  /* Soft wooden pop when placing/snapping furniture in Classroom Designer */
  pop(pitch = 420) {
    if (!this.uiSfx) return;
    try {
      this.note(pitch, 0, { dur: 0.08, gain: 0.09, type: 'triangle', attack: 0.003, glideTo: pitch * 1.35 });
    } catch { /* ignore */ }
  },
  snap() {
    if (!this.uiSfx) return;
    try {
      this.note(520, 0, { dur: 0.07, gain: 0.1, type: 'triangle', attack: 0.002 });
      this.note(780, 0.04, { dur: 0.11, gain: 0.1, type: 'sine', attack: 0.004 });
    } catch { /* ignore */ }
  },
  ding() {
    try {
      if (this.style === 'hourglass') {
        [392.0, 493.88, 587.33].forEach((f, i) => this.bell(f, i * 0.16, 1.9, 0.1));
        return;
      }
      if (this.style === 'blocks') {
        this.blip(523.25, 0, 0.09);
        this.blip(783.99, 0.08, 0.15);
        return;
      }
      const c = this.getCtx();
      [523.25, 659.25, 783.99].forEach((f, i) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(f, c.currentTime + i * 0.12);
        g.gain.setValueAtTime(0.2, c.currentTime + i * 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + i * 0.12 + 0.35);
        o.connect(g).connect(c.destination);
        o.start(c.currentTime + i * 0.12);
        o.stop(c.currentTime + i * 0.12 + 0.4);
      });
    } catch { /* ignore */ }
  },
  alarm: { id: null, ts: new Set() },
  alarmGap() { return this.style === 'hourglass' ? 3500 : this.style === 'blocks' ? 1800 : 1400; },
  startAlarm(id) {
    this.alarm.ts.add(id);
    if (this.alarm.id) return;
    this.beep();
    this.alarm.id = setInterval(() => this.beep(), this.alarmGap());
  },
  stopAlarm(id) {
    this.alarm.ts.delete(id);
    if (this.alarm.ts.size === 0 && this.alarm.id) {
      clearInterval(this.alarm.id);
      this.alarm.id = null;
    }
  },
  beep() {
    try {
      if (this.style === 'hourglass') {
        this.note(293.66, 0, { dur: 3.4, gain: 0.2, attack: 0.02 });
        this.note(293.66 * 2.71, 0, { dur: 1.8, gain: 0.04, attack: 0.02 });
        this.note(440, 0.55, { dur: 2.8, gain: 0.11, attack: 0.03 });
        return;
      }
      if (this.style === 'blocks') {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.blip(f, i * 0.09, i === 3 ? 0.26 : 0.09, 0.07));
        return;
      }
      const c = this.getCtx();
      [784, 988, 784].forEach((f, i) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, c.currentTime + i * 0.15);
        g.gain.setValueAtTime(0.25, c.currentTime + i * 0.15);
        g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + i * 0.15 + 0.25);
        o.connect(g).connect(c.destination);
        o.start(c.currentTime + i * 0.15);
        o.stop(c.currentTime + i * 0.15 + 0.3);
      });
    } catch { /* ignore */ }
  },
  oneShot() { this.beep(); },
  tick() {
    try {
      if (this.style === 'hourglass') { this.note(740, 0, { dur: 0.22, gain: 0.07, attack: 0.01, glideTo: 520 }); return; }
      if (this.style === 'blocks') { this.blip(880, 0, 0.05, 0.045); return; }
      const c = this.getCtx();
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(1000, c.currentTime);
      g.gain.setValueAtTime(0.15, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.1);
      o.connect(g).connect(c.destination);
      o.start(c.currentTime);
      o.stop(c.currentTime + 0.12);
    } catch { /* ignore */ }
  },
  finalTick() {
    try {
      if (this.style === 'hourglass') { this.bell(587.33, 0, 1.0, 0.1); return; }
      if (this.style === 'blocks') { this.blip(1318.5, 0, 0.09, 0.055); return; }
      const c = this.getCtx();
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(1400, c.currentTime);
      g.gain.setValueAtTime(0.2, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.15);
      o.connect(g).connect(c.destination);
      o.start(c.currentTime);
      o.stop(c.currentTime + 0.18);
    } catch { /* ignore */ }
  },
};
