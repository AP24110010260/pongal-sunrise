// Synthesised Web Audio with gentle Carnatic-inspired melodies and tactile SFX.
const Sound = (() => {
  const SCALES = {
    title: [262, 294, 330, 392, 440, 392, 330, 294],
    village: [262, 294, 330, 392, 440, 523, 440, 392],
    kolam: [294, 330, 392, 440, 523, 440, 392, 330],
    harvest: [262, 330, 392, 440, 392, 330, 294, 330],
    cook: [294, 349, 392, 440, 523, 440, 349, 294],
    finale: [392, 440, 523, 587, 659, 587, 523, 440],
  };

  let savedVol = 0.7;
  let savedMuted = false;
  try {
    const raw = JSON.parse(localStorage.getItem('pongal-audio'));
    if (raw) {
      if (typeof raw.volume === 'number') savedVol = Math.min(1, Math.max(0, raw.volume));
      if (typeof raw.muted === 'boolean') savedMuted = raw.muted;
    }
  } catch { /* storage blocked */ }

  function persist() {
    try {
      localStorage.setItem('pongal-audio', JSON.stringify({ volume: api.volume, muted: api.muted }));
    } catch { /* storage blocked */ }
  }

  const api = {
    ctx: null,
    muted: savedMuted,
    volume: savedVol,
    beat: 0,
    scene: 'title',
    paused: false,
    timer: null,

    start() {
      if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (!this.timer && this.ctx) {
        this.timer = setInterval(() => {
          if (this.paused || this.muted) return;
          const notes = SCALES[this.scene] || SCALES.village;
          const idx = this.beat++ % notes.length;
          const freq = notes[idx];
          this.tone(freq, 0.55, idx === 0 ? 0.045 : 0.028, 0, 'triangle');
          if (idx % 4 === 0) this.tone(freq / 2, 0.85, 0.02, 0, 'sine');
        }, 560);
      }
    },

    setScene(name) {
      this.scene = name;
    },

    setPaused(flag) {
      this.paused = flag;
    },

    setMuted(flag) {
      this.muted = flag;
      persist();
    },

    setVolume(val) {
      this.volume = Math.min(1, Math.max(0, val));
      persist();
    },

    tone(freq, length = 0.15, volume = 0.12, delay = 0, type = 'triangle') {
      if (!this.ctx || this.muted || this.volume <= 0) return;
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      const peak = Math.max(0.001, volume * this.volume);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + length + 0.02);
    },

    click() { this.tone(520, 0.07, 0.08, 0, 'triangle'); },
    rotate() {
      this.tone(360, 0.06, 0.09, 0, 'triangle');
      this.tone(480, 0.05, 0.05, 0.025, 'sine');
    },
    hint() {
      [587, 784].forEach((f, i) => this.tone(f, 0.22, 0.09, i * 0.09, 'sine'));
    },
    perfect() {
      [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.24, 0.1, i * 0.06, 'triangle'));
    },
    good() {
      [523, 659, 784].forEach((f, i) => this.tone(f, 0.24, 0.1, i * 0.08, 'triangle'));
    },
    shrineLit() {
      [392, 523, 659, 784, 988, 1046].forEach((f, i) =>
        this.tone(f, 0.35, 0.09, i * 0.085, 'triangle')
      );
    },
    victory() {
      [392, 494, 587, 784, 988, 1175].forEach((f, i) =>
        this.tone(f, 0.45, 0.11, i * 0.1, 'triangle')
      );
    },
    stoke() {
      this.tone(180, 0.1, 0.07, 0, 'sawtooth');
      this.tone(240, 0.09, 0.05, 0.04, 'triangle');
    },
    bad() {
      this.tone(145, 0.22, 0.11, 0, 'sawtooth');
      this.tone(120, 0.25, 0.09, 0.08, 'triangle');
    },
  };

  return api;
})();
