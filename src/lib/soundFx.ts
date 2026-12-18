/**
 * Synthesized Web Audio API comic card game sound effects.
 * Zero external audio file dependencies; respects user mute toggle.
 */
class ComicSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.14,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public cardSelect() {
    this.playTone(420, 580, 0.08, 'triangle', 0.1);
  }

  public cardPlace() {
    this.playTone(220, 120, 0.09, 'square', 0.08);
    this.playTone(620, 740, 0.07, 'triangle', 0.07, 0.04);
  }

  public success() {
    this.playTone(523.25, 523.25, 0.12, 'triangle', 0.13, 0);
    this.playTone(659.25, 659.25, 0.12, 'triangle', 0.13, 0.09);
    this.playTone(783.99, 1046.5, 0.22, 'triangle', 0.15, 0.18);
  }

  public error() {
    this.playTone(260, 160, 0.16, 'sawtooth', 0.1, 0);
    this.playTone(170, 110, 0.22, 'sawtooth', 0.1, 0.14);
  }

  public deal() {
    this.playTone(300, 480, 0.06, 'sine', 0.07, 0);
    this.playTone(360, 560, 0.06, 'sine', 0.07, 0.07);
    this.playTone(440, 660, 0.08, 'sine', 0.07, 0.14);
  }

  public tiebreaker() {
    this.playTone(392, 392, 0.12, 'square', 0.1, 0);
    this.playTone(493.88, 493.88, 0.12, 'square', 0.1, 0.13);
    this.playTone(587.33, 783.99, 0.28, 'triangle', 0.14, 0.26);
  }

  public victory() {
    this.playTone(523.25, 523.25, 0.12, 'triangle', 0.15, 0);
    this.playTone(659.25, 659.25, 0.12, 'triangle', 0.15, 0.11);
    this.playTone(783.99, 783.99, 0.14, 'triangle', 0.15, 0.22);
    this.playTone(1046.5, 1046.5, 0.36, 'triangle', 0.18, 0.35);
  }
}

export const soundFx = new ComicSoundEngine();
