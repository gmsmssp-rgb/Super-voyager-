import { DOCUMENTARY_SCENES } from '../data/documentaryData';

export interface DocumentaryAudioState {
  voiceEnabled: boolean;
  musicEnabled: boolean;
  volume: number; // 0..1
  voiceStatus: 'idle' | 'loading' | 'gemini-tts' | 'browser-fallback' | 'error';
  voiceNote: string | null;
}

const SCENE_CHORD_FREQ_MAP: Record<number, number[]> = {
  1: [73.42, 146.83, 220.0, 261.63], // D minor mysterious opening
  2: [65.41, 130.81, 196.0, 246.94], // C powerful launch fifths
  3: [82.41, 164.81, 246.94, 329.63], // E crisp telemetry pad
  4: [73.42, 110.0, 164.81, 293.66], // Expansive open solar system
  5: [87.31, 174.61, 261.63, 329.63, 440.0], // Inspiring Fmaj9 one-light-day swell
  6: [69.3, 138.59, 207.65, 277.18], // Steady long-duration operations
  7: [73.42, 146.83, 220.0, 329.63, 392.0], // Dramatic deployment cadence
  8: [98.0, 196.0, 246.94, 329.63, 440.0], // Luminous calm scientific exploration
  9: [73.42, 146.83, 220.0, 277.18, 329.63], // Uplifting resolved Dmaj9 finale
};

export class DocumentaryAudioEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private musicOscs: Array<{ osc: OscillatorNode; gain: GainNode }> = [];
  private activeVoiceSource: AudioBufferSourceNode | null = null;

  private audioBufferCache = new Map<number, AudioBuffer>();
  private loadingSceneSet = new Set<number>();

  private voiceEnabled = true;
  private musicEnabled = true;
  private volume = 0.72;
  private playbackRate = 1.0;
  private isPlaying = false;
  private currentScene = 1;
  private lastVoicedScene: number | null = null;
  private voiceStatus: DocumentaryAudioState['voiceStatus'] = 'idle';
  private voiceNote: string | null = null;
  private disposed = false;

  private onChange?: (state: DocumentaryAudioState) => void;

  constructor(onChange?: (state: DocumentaryAudioState) => void) {
    this.onChange = onChange;
  }

  private emit() {
    this.onChange?.({
      voiceEnabled: this.voiceEnabled,
      musicEnabled: this.musicEnabled,
      volume: this.volume,
      voiceStatus: this.voiceStatus,
      voiceNote: this.voiceNote,
    });
  }

  private ensureContext(): AudioContext | null {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (!this.musicGain) {
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.0001;
        this.musicGain.connect(this.ctx.destination);
      }
      if (!this.voiceGain) {
        this.voiceGain = this.ctx.createGain();
        this.voiceGain.gain.value = this.volume;
        this.voiceGain.connect(this.ctx.destination);
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private startMusicBed() {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;
    if (this.musicOscs.length > 0) {
      this.updateMusicMood(this.currentScene);
      return;
    }

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 460;
    filter.Q.value = 0.85;
    filter.connect(this.musicGain);
    this.musicFilter = filter;

    const initialFreqs = SCENE_CHORD_FREQ_MAP[this.currentScene] || SCENE_CHORD_FREQ_MAP[1];
    for (let i = 0; i < 5; i++) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i === 0 ? 'sine' : i % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.value = initialFreqs[i % initialFreqs.length];
      osc.detune.value = (i - 2) * 3.8;
      g.gain.value = i === 0 ? 0.34 : 0.16;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      this.musicOscs.push({ osc, gain: g });
    }
    this.updateMusicGain();
  }

  private updateMusicMood(sceneNum: number) {
    if (!this.ctx || !this.musicFilter || this.musicOscs.length === 0) return;
    const freqs = SCENE_CHORD_FREQ_MAP[sceneNum] || SCENE_CHORD_FREQ_MAP[1];
    const now = this.ctx.currentTime;
    this.musicOscs.forEach((item, i) => {
      const targetF = freqs[i % freqs.length];
      item.osc.frequency.setTargetAtTime(targetF, now, 0.85);
    });
    const cutoff = sceneNum === 2 ? 680 : sceneNum === 5 || sceneNum === 7 ? 610 : 450;
    this.musicFilter.frequency.setTargetAtTime(cutoff, now, 0.9);
  }

  private updateMusicGain(ducking = false) {
    if (!this.ctx || !this.musicGain) return;
    const base = this.isPlaying && this.musicEnabled ? this.volume * (ducking ? 0.08 : 0.17) : 0.0001;
    this.musicGain.gain.setTargetAtTime(base, this.ctx.currentTime, 0.25);
  }

  private stopCurrentVoice() {
    if (this.activeVoiceSource) {
      try {
        this.activeVoiceSource.onended = null;
        this.activeVoiceSource.stop();
        this.activeVoiceSource.disconnect();
      } catch {
        // Ignore already ended source
      }
      this.activeVoiceSource = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.updateMusicGain(false);
  }

  private async fetchAndPlaySceneVoice(sceneNumber: number, offsetWithinSceneSec: number) {
    if (!this.isPlaying || !this.voiceEnabled || this.disposed) return;

    const sceneSpec = DOCUMENTARY_SCENES.find((s) => s.sceneNumber === sceneNumber);
    if (!sceneSpec) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.voiceGain) return;

    let buffer = this.audioBufferCache.get(sceneNumber);
    if (!buffer) {
      if (this.loadingSceneSet.has(sceneNumber)) return;
      this.loadingSceneSet.add(sceneNumber);
      this.voiceStatus = 'loading';
      this.voiceNote = `Preparing voice-over for Scene ${sceneNumber}...`;
      this.emit();

      try {
        const res = await fetch('/api/documentary/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sceneNumber,
            text: sceneSpec.narrationScript,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.audioBase64) {
          throw new Error(typeof data.error === 'string' ? data.error : 'Voice synthesis unavailable.');
        }

        const binary = atob(data.audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        buffer = await ctx.decodeAudioData(bytes.buffer.slice(0));
        this.audioBufferCache.set(sceneNumber, buffer);
        this.voiceStatus = 'gemini-tts';
        this.voiceNote = null;
        this.emit();
      } catch (err) {
        this.loadingSceneSet.delete(sceneNumber);
        // Optional clean browser narration fallback when offline or rate-limited
        if (typeof window !== 'undefined' && 'speechSynthesis' in window && this.isPlaying && this.voiceEnabled) {
          this.voiceStatus = 'browser-fallback';
          this.voiceNote =
            err instanceof Error
              ? `${err.message} Using local browser speech synthesis.`
              : 'Using local browser speech synthesis.';
          this.emit();
          const utter = new SpeechSynthesisUtterance(sceneSpec.narrationScript);
          utter.lang = 'en-US';
          utter.rate = Math.min(1.5, Math.max(0.75, this.playbackRate));
          utter.volume = this.volume;
          this.updateMusicGain(true);
          utter.onend = () => this.updateMusicGain(false);
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(utter);
        } else {
          this.voiceStatus = 'error';
          this.voiceNote = err instanceof Error ? err.message : 'Voice-over unavailable.';
          this.emit();
        }
        return;
      } finally {
        this.loadingSceneSet.delete(sceneNumber);
      }
    }

    // Re-check play state after async fetch/decode
    if (!this.isPlaying || !this.voiceEnabled || this.currentScene !== sceneNumber || this.disposed) {
      return;
    }

    this.stopCurrentVoice();
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = this.playbackRate;
    source.connect(this.voiceGain);

    const startOffset = Math.max(0, Math.min(buffer.duration - 0.5, offsetWithinSceneSec));
    if (offsetWithinSceneSec < buffer.duration - 0.4) {
      this.voiceStatus = 'gemini-tts';
      this.voiceNote = null;
      this.updateMusicGain(true);
      source.onended = () => {
        if (this.activeVoiceSource === source) {
          this.activeVoiceSource = null;
          this.updateMusicGain(false);
        }
      };
      source.start(0, startOffset);
      this.activeVoiceSource = source;
      this.emit();
    }
  }

  public syncPlayback(isPlaying: boolean, sceneNumber: number, timeInSceneSec: number, playbackRate: number) {
    const rateChanged = Math.abs(this.playbackRate - playbackRate) > 0.01;
    this.playbackRate = playbackRate;
    const playChanged = this.isPlaying !== isPlaying;
    this.isPlaying = isPlaying;

    if (sceneNumber !== this.currentScene) {
      this.currentScene = sceneNumber;
      this.updateMusicMood(sceneNumber);
    }

    if (!isPlaying) {
      this.stopCurrentVoice();
      this.updateMusicGain(false);
      if (playChanged) this.lastVoicedScene = null;
      return;
    }

    this.startMusicBed();
    this.updateMusicGain(Boolean(this.activeVoiceSource));

    if (rateChanged && this.activeVoiceSource) {
      this.activeVoiceSource.playbackRate.value = playbackRate;
    }

    if (this.voiceEnabled && this.lastVoicedScene !== sceneNumber) {
      this.lastVoicedScene = sceneNumber;
      void this.fetchAndPlaySceneVoice(sceneNumber, timeInSceneSec);
    }
  }

  public triggerSceneNarration(sceneNumber: number, offsetSec = 0) {
    this.lastVoicedScene = sceneNumber;
    this.stopCurrentVoice();
    if (this.isPlaying && this.voiceEnabled) {
      void this.fetchAndPlaySceneVoice(sceneNumber, offsetSec);
    }
  }

  public setVoiceEnabled(enabled: boolean, sceneNumber: number, timeInSceneSec: number) {
    this.voiceEnabled = enabled;
    if (!enabled) {
      this.stopCurrentVoice();
      this.voiceStatus = 'idle';
      this.voiceNote = null;
    } else if (this.isPlaying) {
      this.lastVoicedScene = sceneNumber;
      void this.fetchAndPlaySceneVoice(sceneNumber, timeInSceneSec);
    }
    this.emit();
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled && this.isPlaying) {
      this.startMusicBed();
    }
    this.updateMusicGain(Boolean(this.activeVoiceSource));
    this.emit();
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.voiceGain && this.ctx) {
      this.voiceGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
    this.updateMusicGain(Boolean(this.activeVoiceSource));
    this.emit();
  }

  public dispose() {
    this.disposed = true;
    this.isPlaying = false;
    this.stopCurrentVoice();
    this.musicOscs.forEach(({ osc, gain }) => {
      try {
        osc.stop();
        osc.disconnect();
        gain.disconnect();
      } catch {
        // Ignore
      }
    });
    this.musicOscs = [];
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
