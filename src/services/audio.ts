/**
 * Authentic PC Speaker 8253 PIT sound synthesis via Web Audio API.
 * Uses pulse / square oscillator waveforms for genuine 1980s-1990s IBM PC audio.
 */

class PcSpeakerAudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Play a direct frequency tone in Hz for durationMs (pure square wave).
   */
  public beep(frequency: number = 800, durationMs: number = 70, volume: number = 0.15): void {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);

      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + durationMs / 1000);
    } catch {
      // Audio might be blocked by browser policy until interaction
    }
  }

  /**
   * Keypress click (like mechanical Model M keyboard / DOS prompt feedback)
   */
  public keyClick(): void {
    if (this.isMuted) return;
    this.beep(950 + Math.random() * 150, 15, 0.05);
  }

  /**
   * DOS Startup boot chime (Floppy seek and POST beep)
   */
  public bootChime(): void {
    if (this.isMuted) return;
    setTimeout(() => this.beep(880, 120, 0.2), 150);
  }

  /**
   * Play retro chiptune melody
   */
  public playMelody(notes: number[], durations: number[]): void {
    if (this.isMuted) return;
    let time = 0;
    notes.forEach((freq, idx) => {
      const dur = durations[idx] || 150;
      setTimeout(() => {
        if (freq > 0) {
          this.beep(freq, dur * 0.85, 0.18);
        }
      }, time);
      time += dur;
    });
  }

  /**
   * Success / Fork fanfare
   */
  public fanfare(): void {
    const notes = [523, 659, 784, 1046];
    const durs = [80, 80, 80, 240];
    this.playMelody(notes, durs);
  }

  /**
   * Error buzzer
   */
  public errorBeep(): void {
    this.beep(220, 150, 0.25);
    setTimeout(() => this.beep(160, 200, 0.25), 160);
  }
}

export const pcSpeaker = new PcSpeakerAudioEngine();
