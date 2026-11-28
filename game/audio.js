// Procedural Web Audio API sound synthesizer — 100% offline, zero external assets.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, endFreq, dur, type = 'triangle', gainVal = 0.14) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + dur);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  jump(doubleJump = false) {
    this.tone(doubleJump ? 390 : 270, doubleJump ? 680 : 520, 0.14, 'triangle', 0.13);
  }

  slide() {
    this.tone(240, 110, 0.12, 'sawtooth', 0.08);
  }

  dash() {
    this.tone(520, 180, 0.18, 'sawtooth', 0.12);
    this.tone(760, 1020, 0.16, 'sine', 0.09);
  }

  collect(isFeather = false) {
    if (isFeather) {
      this.tone(587, 587, 0.09, 'triangle', 0.15);
      setTimeout(() => this.tone(784, 784, 0.09, 'triangle', 0.15), 70);
      setTimeout(() => this.tone(1046, 1175, 0.22, 'sine', 0.16), 140);
    } else {
      this.tone(520, 820, 0.1, 'sine', 0.11);
    }
  }

  powerup() {
    this.tone(440, 880, 0.14, 'square', 0.08);
    setTimeout(() => this.tone(660, 1320, 0.18, 'triangle', 0.12), 90);
  }

  hit() {
    this.tone(180, 55, 0.22, 'sawtooth', 0.18);
  }

  perfectDodge() {
    this.tone(680, 960, 0.09, 'sine', 0.09);
  }

  warning() {
    this.tone(620, 580, 0.08, 'square', 0.06);
  }

  win() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => setTimeout(() => this.tone(n, n * 1.02, 0.2, 'triangle', 0.15), i * 110));
  }

  lose() {
    const notes = [330, 293, 246, 175];
    notes.forEach((n, i) => setTimeout(() => this.tone(n, n * 0.92, 0.22, 'sawtooth', 0.12), i * 130));
  }
}
