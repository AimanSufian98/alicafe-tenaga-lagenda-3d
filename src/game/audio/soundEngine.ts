// Procedural Web Audio Engine — Neo-Malaysia Synth-Gamelan & Alicafé SFX
// Zero external audio assets needed; respects user Settings toggles.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = true;
  private musicInterval: number | null = null;
  private stepIdx = 0;
  private awakeningLevel = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public configure(sfx: boolean, music: boolean) {
    this.sfxEnabled = sfx;
    this.musicEnabled = music;
    if (!music) {
      this.stopMusic();
    }
  }

  public setAwakeningLevel(level: number) {
    this.awakeningLevel = Math.max(0, Math.min(1, level));
  }

  public startMusic() {
    if (!this.musicEnabled || this.musicInterval !== null) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Pentatonic Slendro-inspired Neo-Malaysia Synth-Gamelan scale (Hz)
    const gamelanNotes = [293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
    const bassNotes = [73.42, 73.42, 87.31, 98.0]; // D2, D2, F2, G2

    this.stepIdx = 0;
    this.musicInterval = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const step = this.stepIdx++;
      const awake = this.awakeningLevel;

      // Deep cyber pulse bass on quarter notes
      if (step % 4 === 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = awake > 0.5 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(bassNotes[(step / 4) % bassNotes.length], now);
        gain.gain.setValueAtTime(0.06 + awake * 0.03, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
      }

      // Bright Gamelan metallic chimes emerge dynamically as Kabut Lesu clears!
      if (awake > 0.12 && (step % 2 === 0 || (awake > 0.6 && step % 3 === 1))) {
        const note = gamelanNotes[(step * 3 + (step >> 2)) % gamelanNotes.length];
        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        overtone.type = 'triangle';
        osc.frequency.setValueAtTime(note, now);
        overtone.frequency.setValueAtTime(note * 2.01, now); // Gamelan shimmer detune
        const vol = 0.015 + awake * 0.038;
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
        osc.connect(gain);
        overtone.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        overtone.start(now);
        osc.stop(now + 0.3);
        overtone.stop(now + 0.3);
      }
    }, 185);
  }

  public stopMusic() {
    if (this.musicInterval !== null) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12
  ) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoiseBurst(duration: number, filterFreq: number, volume = 0.18, highpass = false) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = highpass ? 'highpass' : 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime);
    filter.Q.setValueAtTime(1.4, ctx.currentTime);

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration + 0.02);
  }

  public playUiClick() {
    this.playTone(620, 880, 0.07, 'triangle', 0.08);
  }

  public playLane() {
    this.playTone(260, 420, 0.08, 'sine', 0.07);
  }

  public playJump() {
    this.playTone(220, 620, 0.17, 'triangle', 0.11);
  }

  public playSlide() {
    this.playNoiseBurst(0.16, 1200, 0.09, false);
    this.playTone(240, 110, 0.14, 'sawtooth', 0.06);
  }

  public playPunch() {
    this.playNoiseBurst(0.11, 750, 0.18, false);
    this.playTone(190, 65, 0.12, 'square', 0.11);
  }

  public playSachet() {
    this.playTone(784, 1175, 0.11, 'sine', 0.1);
    setTimeout(() => this.playTone(1046, 1568, 0.1, 'triangle', 0.07), 45);
  }

  public playPack18() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, n * 1.04, 0.16, 'triangle', 0.11), idx * 55);
    });
  }

  /** Iconic "PSSSHHH!!" Alicafé 250ml Can crack + golden bass drop */
  public playCanCrack(isGiant = false) {
    if (!this.sfxEnabled) return;
    // Metallic pull-tab click
    this.playTone(1850, 2600, 0.045, 'square', isGiant ? 0.16 : 0.11);
    // Carbonated "PSSSHHH!!" fizz burst
    setTimeout(() => {
      this.playNoiseBurst(isGiant ? 0.65 : 0.38, 3400, isGiant ? 0.28 : 0.18, true);
    }, 35);
    // Bass power drop
    setTimeout(() => {
      this.playTone(isGiant ? 130 : 165, 42, isGiant ? 0.55 : 0.32, 'sawtooth', isGiant ? 0.22 : 0.14);
      this.playTone(587, 880, 0.28, 'triangle', 0.11);
    }, 75);
  }

  public playWakeNpc() {
    this.playTone(440, 659, 0.12, 'triangle', 0.1);
    setTimeout(() => this.playTone(659, 880, 0.16, 'sine', 0.1), 55);
  }

  public playHit() {
    this.playNoiseBurst(0.22, 420, 0.22, false);
    this.playTone(150, 48, 0.25, 'sawtooth', 0.18);
  }

  public playBossHit() {
    this.playNoiseBurst(0.28, 600, 0.25, false);
    this.playTone(220, 55, 0.34, 'square', 0.2);
    setTimeout(() => this.playTone(523, 784, 0.18, 'triangle', 0.12), 80);
  }

  public playBossDefeat() {
    const fanfare = [523, 659, 784, 1046, 1318];
    fanfare.forEach((f, idx) => {
      setTimeout(() => this.playTone(f, f * 1.02, 0.25, 'triangle', 0.14), idx * 85);
    });
  }

  public playUltimate(type: 'tin_gergasi' | 'tamparan_lagenda') {
    if (type === 'tin_gergasi') {
      this.playCanCrack(true);
    } else {
      // Tamparan Lagenda golden palm boom
      this.playNoiseBurst(0.35, 900, 0.28, false);
      this.playTone(320, 52, 0.45, 'sawtooth', 0.22);
      setTimeout(() => this.playTone(659, 1175, 0.25, 'triangle', 0.15), 90);
    }
  }
}

export const soundEngine = new SoundEngine();
