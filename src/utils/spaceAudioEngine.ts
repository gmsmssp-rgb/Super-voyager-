import type { AudioMode } from '../types/mission';

const STORAGE_MODE_KEY = 'sv_explorer_audio_mode';
const STORAGE_VOLUME_KEY = 'sv_explorer_audio_volume';

export interface SpaceAudioStatus {
  mode: AudioMode;
  volume: number;
  source: 'idle' | 'lyria' | 'synth';
  isLoading: boolean;
  errorNote: string | null;
}

export class SpaceAudioEngine {
  private mode: AudioMode = 'silent';
  private volume = 0.45;
  private source: 'idle' | 'lyria' | 'synth' = 'idle';
  private isLoading = false;
  private errorNote: string | null = null;
  private onChange?: (status: SpaceAudioStatus) => void;

  // Procedural Web Audio API deep-space synthesis nodes
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private synthNodes: AudioNode[] = [];
  private lfoIntervals: number[] = [];

  constructor(onChange?: (status: SpaceAudioStatus) => void) {
    this.onChange = onChange;
    try {
      const savedVol = window.localStorage.getItem(STORAGE_VOLUME_KEY);
      if (savedVol !== null) {
        const parsed = Number(savedVol);
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 1) {
          this.volume = parsed;
        }
      }
      // Mode always initializes as 'silent' on mount to strictly obey zero-autoplay policy,
      // while saved mode preference can still be retrieved for display/explicit resume.
    } catch {
      // Ignore storage access restrictions
    }
  }

  public getSavedPreferredMode(): AudioMode {
    try {
      const raw = window.localStorage.getItem(STORAGE_MODE_KEY);
      if (raw === 'ambient' || raw === 'immersive' || raw === 'silent') return raw;
    } catch {
      // Ignore storage errors
    }
    return 'silent';
  }

  public getStatus(): SpaceAudioStatus {
    return {
      mode: this.mode,
      volume: this.volume,
      source: this.source,
      isLoading: this.isLoading,
      errorNote: this.errorNote,
    };
  }

  private emit() {
    this.onChange?.(this.getStatus());
  }

  public setVolume(nextVol: number) {
    const clamped = Math.max(0, Math.min(1, nextVol));
    this.volume = clamped;
    try {
      window.localStorage.setItem(STORAGE_VOLUME_KEY, String(clamped));
    } catch {
      // Ignore
    }
    if (this.masterGain && this.audioCtx) {
      this.masterGain.gain.setTargetAtTime(clamped * 0.24, this.audioCtx.currentTime, 0.08);
    }
    this.emit();
  }

  public async setMode(nextMode: AudioMode) {
    this.mode = nextMode;
    this.errorNote = null;
    try {
      window.localStorage.setItem(STORAGE_MODE_KEY, nextMode);
    } catch {
      // Ignore
    }

    if (nextMode === 'silent') {
      this.stopAllPlayback();
      this.source = 'idle';
      this.isLoading = false;
      this.emit();
      return;
    }

    this.stopAllPlayback();
    this.isLoading = false;
    const synthStarted = this.startProceduralSpaceSynth(nextMode);
    if (synthStarted) {
      this.source = 'synth';
    } else {
      this.source = 'idle';
      this.errorNote = 'Browser audio playback requires direct interaction.';
    }
    this.emit();
  }

  private startProceduralSpaceSynth(mode: 'ambient' | 'immersive'): boolean {
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;

      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }

      const ctx = this.audioCtx;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(Math.max(0.001, this.volume * 0.24), ctx.currentTime + 1.4);
      master.connect(ctx.destination);
      this.masterGain = master;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = mode === 'immersive' ? 680 : 420;
      filter.Q.value = 0.9;
      filter.connect(master);

      // Deep interstellar harmonic chords (D minor 9 / cosmic fifths)
      const freqs =
        mode === 'immersive'
          ? [55.0, 110.0, 164.81, 220.0, 261.63, 329.63]
          : [55.0, 110.0, 164.81, 220.0];

      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        osc.detune.value = (idx - 1.5) * 4.5;
        oscGain.gain.value = (1 / freqs.length) * (idx === 0 ? 0.55 : 0.32);

        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
        this.synthNodes.push(osc, oscGain);
      });

      // Gentle cosmic filter sweep
      let phase = 0;
      const intervalId = window.setInterval(() => {
        if (!this.audioCtx) return;
        phase += 0.08;
        const baseCutoff = mode === 'immersive' ? 620 : 390;
        const swing = mode === 'immersive' ? 240 : 110;
        filter.frequency.setTargetAtTime(
          baseCutoff + Math.sin(phase) * swing,
          this.audioCtx.currentTime,
          0.4
        );
      }, 250);
      this.lfoIntervals.push(intervalId);

      this.synthNodes.push(filter);
      return true;
    } catch {
      return false;
    }
  }

  private stopAllPlayback() {
    this.lfoIntervals.forEach((id) => window.clearInterval(id));
    this.lfoIntervals = [];

    this.synthNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    });
    this.synthNodes = [];

    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // Ignore
      }
      this.masterGain = null;
    }
  }

  public dispose() {
    this.stopAllPlayback();
    if (this.audioCtx) {
      void this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
  }
}
