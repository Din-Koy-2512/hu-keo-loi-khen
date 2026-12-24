/**
 * ============================================================
 *  SOUND & MUSIC BOX ENGINE (Web Audio API — 100% Offline)
 *  Tạo hiệu ứng tiếng lắc hũ kẹo thủy tinh, tiếng mở nắp,
 *  tiếng mở giấy kẹo lấp lánh và hộp nhạc du dương.
 * ============================================================
 */

class CandyAudioEngine {
  constructor() {
    this.ctx = null;
    this.sfxEnabled = true;
    this.musicEnabled = false;
    this.musicTimer = null;
    this.noteIndex = 0;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;

    // Giai điệu hộp nhạc ngọt ngào, nhẹ nhàng (C major / F major lullaby)
    // Mỗi phần tử: [tần số Hz (null = nghỉ), thời lượng (nhịp)]
    this.melody = [
      // Câu 1
      [523.25, 1], [659.25, 1], [783.99, 1], [1046.50, 1.5], [987.77, 0.5],
      [880.00, 1], [783.99, 1], [659.25, 2],
      // Câu 2
      [587.33, 1], [659.25, 1], [783.99, 1], [880.00, 1.5], [783.99, 0.5],
      [659.25, 1], [587.33, 1], [523.25, 2],
      // Câu 3 (cao trào dịu dàng)
      [698.46, 1], [880.00, 1], [1046.50, 1], [1174.66, 1.5], [1046.50, 0.5],
      [987.77, 1], [880.00, 1], [783.99, 2],
      // Câu 4 (kết êm ái)
      [659.25, 1], [783.99, 1], [880.00, 1], [783.99, 1],
      [659.25, 1], [587.33, 1], [523.25, 2.5], [null, 0.5]
    ];

    // Nốt trầm đệm nhẹ nhàng (chord root)
    this.bass = [
      261.63, null, null, null, null, 220.00, null, null,
      174.61, null, null, null, null, 196.00, null, null,
      174.61, null, null, null, null, 196.00, null, null,
      220.00, null, 174.61, null, 196.00, null, 261.63, null
    ];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.9;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.28;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.55;
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = enabled;
  }

  toggleMusic() {
    if (this.musicEnabled) {
      this.stopMusic();
      return false;
    } else {
      this.startMusic();
      return true;
    }
  }

  startMusic() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.musicEnabled) return;
    this.musicEnabled = true;

    const beatMs = 460; // Chậm rãi, mơ mộng
    const playNext = () => {
      if (!this.musicEnabled) return;
      const idx = this.noteIndex % this.melody.length;
      const [freq, beats] = this.melody[idx];
      const bassFreq = this.bass[idx];

      if (freq) {
        this._playMusicBoxTone(freq, beats * (beatMs / 1000) * 1.6, 0.32);
      }
      if (bassFreq) {
        this._playMusicBoxTone(bassFreq, 2.2, 0.14);
      }

      this.noteIndex++;
      this.musicTimer = window.setTimeout(playNext, beats * beatMs);
    };

    playNext();
  }

  stopMusic() {
    this.musicEnabled = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  _playMusicBoxTone(freq, duration, volume) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;

    // Âm thanh celesta / hộp nhạc: sóng sine chính + họa âm 2x nhẹ
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, now);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.12, now);
    osc2Gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc1.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);
    gain.connect(this.musicGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  /**
   * Tiếng lắc hũ thủy tinh & kẹo va vào nhau lanh canh
   */
  playJarShake() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const clicks = 11;

    for (let i = 0; i < clicks; i++) {
      const offset = i * 0.052 + Math.random() * 0.025;
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      // Tiếng thủy tinh/kẹo cứng lanh canh (tần số cao, ngân cực ngắn)
      const baseFreq = 1150 + Math.random() * 1450;
      osc.type = i % 3 === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.85, t + 0.06);

      const peak = 0.08 + Math.random() * 0.1;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t);
      osc.stop(t + 0.075);
    }
  }

  /**
   * Tiếng mở nắp hũ "póc" nhẹ dễ thương
   */
  playLidPop() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.14);
  }

  /**
   * Tiếng mở giấy gói kẹo + chuông lấp lánh
   */
  playUnwrapChime() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Tiếng sột soạt mở giấy kẹo (filtered noise cực nhẹ)
    const bufferSize = Math.floor(ctx.sampleRate * 0.16);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(2800, now);
    filter.Q.setValueAtTime(1.4, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.14, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.sfxGain);
    noise.start(now);

    // 2. Hợp âm chuông lấp lánh (C5 - E5 - G5 - B5 - C6)
    const sparkleNotes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    sparkleNotes.forEach((freq, i) => {
      const t = now + 0.06 + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.65);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t);
      osc.stop(t + 0.7);
    });
  }

  /**
   * Tiếng thả tim dễ thương (2 nốt lên)
   */
  playHeartPop() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [659.25, 880].forEach((freq, idx) => {
      const t = now + idx * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t);
      osc.stop(t + 0.27);
    });
  }

  /**
   * Tiếng bấm nút nhẹ nhàng
   */
  playSoftClick() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.06);
  }
}

window.candyAudio = new CandyAudioEngine();
