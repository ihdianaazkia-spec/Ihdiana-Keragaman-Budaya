// Enhanced Web Audio API engine:
// - Procedural Indonesian-inspired instrumental background music per location/region (with crossfade & ducking)
// - Rich Indonesian Text-to-Speech (Web Speech API) with distinct NPC voice roles, pause/resume/stop, and rate control
// - Complete game sound effects suite with separate volume controls
// - Persistent AudioSettings stored in localStorage

import { AudioSettings, MusicTrackId, VoiceRole } from '../types/game';

const AUDIO_STORAGE_KEY = 'ekspedisi_budaya_audio_v1';

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  musicEnabled: true,
  narrationEnabled: true,
  sfxEnabled: true,
  musicVolume: 0.45,
  narrationVolume: 1.0,
  sfxVolume: 0.72,
  narrationRate: 0.96,
};

export type SpeechStatus = 'idle' | 'speaking' | 'paused';

export interface SpeechSnapshot {
  status: SpeechStatus;
  ownerId: string | null;
  supported: boolean;
}

type TrackDef = {
  bpm: number;
  scale: number[]; // Hz
  melody: Array<number | -1>; // index in scale or rest (-1)
  bass: Array<number | -1>;
  timbre: 'gamelan' | 'plucked' | 'flute' | 'bamboo' | 'drum';
  percussionPattern: number[]; // 1 = low drum/gong, 2 = light wood/tifa, 0 = rest
  subdivision: number; // steps per beat (2 = eighth notes)
};

// Pentatonic / regional-inspired original instrumental loops (not authentic field recordings)
const MUSIC_TRACKS: Record<Exclude<MusicTrackId, 'none'>, TrackDef> = {
  gate: {
    // Majestic & inviting: Slendro-inspired shimmering gamelan + suling feel
    bpm: 84,
    subdivision: 2,
    timbre: 'gamelan',
    scale: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25],
    melody: [0, -1, 2, 3, 4, -1, 5, 4, 3, -1, 2, 1, 0, -1, 2, -1],
    bass: [0, -1, -1, -1, 3, -1, -1, -1, 4, -1, -1, -1, 0, -1, -1, -1],
    percussionPattern: [1, 0, 0, 2, 0, 0, 2, 0, 1, 0, 0, 2, 0, 2, 0, 0],
  },
  home: {
    // Warm, cozy, relaxed plucked strings
    bpm: 78,
    subdivision: 2,
    timbre: 'plucked',
    scale: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 659.25],
    melody: [0, 2, 3, 4, 2, -1, 4, 5, 4, 3, 2, 0, 1, -1, 0, -1],
    bass: [0, -1, -1, -1, 2, -1, -1, -1, 3, -1, -1, -1, 0, -1, -1, -1],
    percussionPattern: [1, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0],
  },
  map: {
    // Cheerful adventurous ethnic percussion & bright melody
    bpm: 104,
    subdivision: 2,
    timbre: 'gamelan',
    scale: [293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99],
    melody: [0, 2, 3, 2, 4, 5, 4, -1, 3, 2, 3, 5, 6, 5, 3, -1],
    bass: [0, -1, 2, -1, 0, -1, 3, -1, 2, -1, 0, -1, 3, -1, 0, -1],
    percussionPattern: [1, 0, 2, 0, 1, 2, 2, 0, 1, 0, 2, 0, 1, 2, 0, 2],
  },
  festival: {
    // Lively energetic festival blend: gamelan + kendang + angklung feel
    bpm: 120,
    subdivision: 2,
    timbre: 'bamboo',
    scale: [293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99],
    melody: [0, 2, 3, 5, 3, 2, 4, 5, 6, 5, 3, 2, 3, 5, 7, -1],
    bass: [0, -1, 3, -1, 2, -1, 4, -1, 0, -1, 3, -1, 5, -1, 0, -1],
    percussionPattern: [1, 2, 2, 1, 0, 2, 1, 2, 1, 2, 2, 1, 2, 1, 2, 0],
  },
  region_sumbar: {
    // Talempong-like rhythmic chimes + saluang flute vibe (Minang pentatonic)
    bpm: 96,
    subdivision: 2,
    timbre: 'flute',
    scale: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25],
    melody: [0, 2, 3, 4, 5, -1, 4, 3, 2, 3, 4, 2, 0, -1, 2, -1],
    bass: [0, -1, 3, -1, 0, -1, 2, -1, 4, -1, 2, -1, 0, -1, -1, -1],
    percussionPattern: [1, 2, 0, 2, 1, 0, 2, 2, 1, 2, 0, 2, 1, 0, 2, 0],
  },
  region_jateng: {
    // Calm serene Javanese gamelan-inspired slow loop (Pelog-tinged)
    bpm: 72,
    subdivision: 2,
    timbre: 'gamelan',
    scale: [246.94, 261.63, 311.13, 369.99, 392.0, 493.88, 523.25],
    melody: [0, -1, 1, -1, 3, -1, 2, -1, 4, -1, 3, -1, 1, 2, 0, -1],
    bass: [0, -1, -1, -1, -1, -1, 3, -1, 0, -1, -1, -1, -1, -1, 2, -1],
    percussionPattern: [1, 0, 0, 0, 0, 0, 2, 0, 1, 0, 0, 0, 2, 0, 0, 0],
  },
  region_bali: {
    // Shimmering bamboo rindik & interlocking bright notes
    bpm: 108,
    subdivision: 2,
    timbre: 'bamboo',
    scale: [311.13, 349.23, 392.0, 466.16, 523.25, 622.25, 698.46],
    melody: [0, 3, 1, 4, 2, 4, 5, 3, 2, 5, 3, 1, 0, 2, 4, -1],
    bass: [0, -1, -1, 2, 0, -1, -1, 3, 2, -1, -1, 0, 0, -1, 3, -1],
    percussionPattern: [1, 0, 2, 2, 1, 0, 2, 0, 1, 2, 0, 2, 1, 2, 2, 0],
  },
  region_papua: {
    // Warm earthy tifa drum pulse + uplifting Eastern melody
    bpm: 102,
    subdivision: 2,
    timbre: 'drum',
    scale: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33],
    melody: [0, -1, 3, 3, 4, 3, 2, -1, 5, -1, 4, 3, 2, 1, 0, -1],
    bass: [0, 0, -1, 0, 3, 0, -1, 0, 0, 0, -1, 2, 3, -1, 0, -1],
    percussionPattern: [1, 2, 1, 0, 2, 2, 1, 0, 1, 2, 1, 2, 2, 1, 2, 0],
  },
  region_sulsel: {
    // Plucked kecapi boat-lute arpeggio + gentle drum pulse
    bpm: 90,
    subdivision: 2,
    timbre: 'plucked',
    scale: [277.18, 311.13, 369.99, 415.3, 493.88, 554.37, 622.25],
    melody: [0, 2, 4, 3, 2, 1, 0, -1, 2, 4, 5, 4, 3, 2, 1, -1],
    bass: [0, -1, -1, 2, 0, -1, 3, -1, 2, -1, -1, 4, 3, -1, 0, -1],
    percussionPattern: [1, 0, 2, 0, 0, 2, 1, 0, 1, 0, 2, 0, 2, 0, 0, 2],
  },
  region_kaltim: {
    // Serene Dayak sampe-inspired plucked ostinato
    bpm: 86,
    subdivision: 2,
    timbre: 'plucked',
    scale: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
    melody: [0, 3, 4, 3, 2, 3, 0, -1, 0, 4, 5, 4, 3, 2, 0, -1],
    bass: [0, -1, -1, -1, 0, -1, -1, -1, 2, -1, -1, -1, 0, -1, -1, -1],
    percussionPattern: [1, 0, 0, 2, 0, 0, 2, 0, 1, 0, 0, 2, 0, 2, 0, 0],
  },
};

function loadAudioSettings(): AudioSettings {
  try {
    const raw = window.localStorage.getItem(AUDIO_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AUDIO_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      ...DEFAULT_AUDIO_SETTINGS,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_AUDIO_SETTINGS };
  }
}

function saveAudioSettings(settings: AudioSettings): void {
  try {
    window.localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export const PLAYER_REACTIONS = [
  'Wah, menarik sekali!',
  'Aku menemukan sesuatu!',
  'Ayo kita pelajari!',
  'Berhasil!',
] as const;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private settings: AudioSettings =
    typeof window !== 'undefined' ? loadAudioSettings() : { ...DEFAULT_AUDIO_SETTINGS };

  private currentTrack: MusicTrackId = 'none';
  private loopTimer: number | null = null;
  private stepIdx = 0;
  private isDucking = false;
  private lastStepTime = 0;
  private unlocked = false;

  // Speech state
  private speechStatus: SpeechStatus = 'idle';
  private speechOwnerId: string | null = null;
  private speechListeners = new Set<(snap: SpeechSnapshot) => void>();
  private settingsListeners = new Set<(s: AudioSettings) => void>();
  private speechToken = 0;
  private activeUtterance: SpeechSynthesisUtterance | null = null;

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  public isEnabled(): boolean {
    return this.settings.musicEnabled || this.settings.sfxEnabled || this.settings.narrationEnabled;
  }

  public isSpeechSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public getSpeechSnapshot(): SpeechSnapshot {
    return {
      status: this.speechStatus,
      ownerId: this.speechOwnerId,
      supported: this.isSpeechSupported(),
    };
  }

  public subscribeSpeech(cb: (snap: SpeechSnapshot) => void): () => void {
    this.speechListeners.add(cb);
    cb(this.getSpeechSnapshot());
    return () => {
      this.speechListeners.delete(cb);
    };
  }

  public subscribeSettings(cb: (s: AudioSettings) => void): () => void {
    this.settingsListeners.add(cb);
    cb(this.getSettings());
    return () => {
      this.settingsListeners.delete(cb);
    };
  }

  private emitSpeech() {
    const snap = this.getSpeechSnapshot();
    this.speechListeners.forEach((cb) => cb(snap));
    this.updateMusicGain(0.28);
  }

  private emitSettings() {
    const copy = this.getSettings();
    this.settingsListeners.forEach((cb) => cb(copy));
  }

  public updateSettings(patch: Partial<AudioSettings>) {
    this.settings = { ...this.settings, ...patch };
    saveAudioSettings(this.settings);
    this.updateMusicGain(0.18);
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(
        this.settings.sfxEnabled ? this.settings.sfxVolume : 0,
        this.ctx.currentTime,
        0.04
      );
    }
    if (!this.settings.narrationEnabled) {
      this.stopSpeech();
    }
    if (!this.settings.musicEnabled) {
      this.stopLoopTimer();
    } else if (this.currentTrack !== 'none' && this.unlocked && this.loopTimer === null) {
      this.startLoop(this.currentTrack);
    }
    this.emitSettings();
  }

  public setEnabled(enabled: boolean) {
    this.updateSettings({
      musicEnabled: enabled,
      narrationEnabled: enabled,
      sfxEnabled: enabled,
    });
  }

  public unlock() {
    this.unlocked = true;
    const ctx = this.ensureCtx();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (this.settings.musicEnabled && this.currentTrack !== 'none' && this.loopTimer === null) {
      this.startLoop(this.currentTrack);
    }
    // Pre-warm speech voices list
    if (this.isSpeechSupported()) {
      try {
        window.speechSynthesis.getVoices();
      } catch {
        // ignore
      }
    }
  }

  private ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.0001;
      this.musicGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.settings.sfxEnabled ? this.settings.sfxVolume : 0;
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended' && this.unlocked) {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private targetMusicGainValue(): number {
    if (!this.settings.musicEnabled) return 0;
    const base = this.settings.musicVolume * 0.24; // cozy non-intrusive level
    const duckFactor = this.isDucking || this.speechStatus === 'speaking' ? 0.22 : 1;
    return Math.max(0, base * duckFactor);
  }

  private updateMusicGain(fadeSeconds = 0.35) {
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const target = this.targetMusicGainValue();
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setTargetAtTime(Math.max(0.0001, target), now, fadeSeconds / 3);
  }

  // -------------------- BACKGROUND MUSIC ENGINE --------------------

  public setMusicTrack(trackId: MusicTrackId) {
    if (trackId === this.currentTrack) return;
    this.currentTrack = trackId;
    this.stepIdx = 0;

    if (trackId === 'none' || !this.settings.musicEnabled) {
      this.fadeOutAndStop();
      return;
    }

    if (!this.unlocked) {
      // Wait for user interaction to unlock autoplay
      return;
    }

    // Smooth crossfade: fade down, restart loop, fade up
    if (this.ctx && this.musicGain) {
      this.musicGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.musicGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
    }
    this.stopLoopTimer();
    window.setTimeout(() => {
      if (this.currentTrack === trackId && this.settings.musicEnabled) {
        this.startLoop(trackId);
      }
    }, 240);
  }

  private fadeOutAndStop() {
    if (this.ctx && this.musicGain) {
      this.musicGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.musicGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
    }
    this.stopLoopTimer();
  }

  private stopLoopTimer() {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  private startLoop(trackId: Exclude<MusicTrackId, 'none'>) {
    this.stopLoopTimer();
    const ctx = this.ensureCtx();
    if (!ctx || !this.musicGain) return;
    const track = MUSIC_TRACKS[trackId];
    if (!track) return;

    this.stepIdx = 0;
    this.updateMusicGain(0.55);

    const stepMs = (60 / track.bpm / track.subdivision) * 1000;
    const playStep = () => {
      if (!this.settings.musicEnabled || this.currentTrack !== trackId) {
        this.stopLoopTimer();
        return;
      }
      if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;

      const idx = this.stepIdx % track.melody.length;
      const melNote = track.melody[idx];
      const bassNote = track.bass[idx];
      const perc = track.percussionPattern[idx];
      const now = this.ctx.currentTime;

      if (melNote >= 0 && track.scale[melNote] !== undefined) {
        this.playInstrumentNote(track.timbre, track.scale[melNote], stepMs / 1000, now, 0.42);
      }
      if (bassNote >= 0 && track.scale[bassNote] !== undefined) {
        this.playInstrumentNote('gong', track.scale[bassNote] / 2, (stepMs / 1000) * 3.2, now, 0.36);
      }
      if (perc === 1) {
        this.playPercussion('low', now);
      } else if (perc === 2) {
        this.playPercussion('high', now);
      }

      this.stepIdx += 1;
    };

    playStep();
    this.loopTimer = window.setInterval(playStep, stepMs);
  }

  private playInstrumentNote(
    timbre: TrackDef['timbre'] | 'gong',
    freq: number,
    dur: number,
    startTime: number,
    vol: number
  ) {
    const ctx = this.ctx;
    const dest = this.musicGain;
    if (!ctx || !dest) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    let release = dur * 1.6;

    if (timbre === 'gamelan') {
      // Shimmering metallic harmonic pair
      osc.type = 'sine';
      const overtone = ctx.createOscillator();
      const oGain = ctx.createGain();
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2.01, startTime);
      oGain.gain.setValueAtTime(0.0001, startTime);
      oGain.gain.linearRampToValueAtTime(vol * 0.25, startTime + 0.012);
      oGain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur * 1.5);
      overtone.connect(oGain);
      oGain.connect(dest);
      overtone.start(startTime);
      overtone.stop(startTime + dur * 1.6);
      release = dur * 2.1;
    } else if (timbre === 'bamboo') {
      osc.type = 'triangle';
      release = dur * 0.9;
    } else if (timbre === 'flute') {
      osc.type = 'sine';
      release = dur * 1.9;
    } else if (timbre === 'plucked') {
      osc.type = 'triangle';
      release = dur * 1.3;
    } else if (timbre === 'drum') {
      osc.type = 'triangle';
      release = dur * 1.1;
    } else {
      // Warm gong bass
      osc.type = 'sine';
      release = dur * 2.2;
    }

    osc.frequency.setValueAtTime(freq, startTime);
    const attack = timbre === 'flute' ? 0.07 : 0.012;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + release);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + release + 0.03);
  }

  private playPercussion(kind: 'low' | 'high', startTime: number) {
    const ctx = this.ctx;
    const dest = this.musicGain;
    if (!ctx || !dest) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    if (kind === 'low') {
      // Warm kendang / tifa low hit
      osc.frequency.setValueAtTime(118, startTime);
      osc.frequency.exponentialRampToValueAtTime(52, startTime + 0.16);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.45, startTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.22);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + 0.24);
    } else {
      // Light woodblock / rim click
      osc.frequency.setValueAtTime(620, startTime);
      osc.frequency.exponentialRampToValueAtTime(340, startTime + 0.045);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.14, startTime + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.06);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(startTime);
      osc.stop(startTime + 0.08);
    }
  }

  // -------------------- SOUND EFFECTS ENGINE --------------------

  private sfxTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delay = 0,
    endFreq?: number
  ) {
    if (!this.settings.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.025);
  }

  public playClick() {
    this.unlock();
    this.sfxTone(540, 0.07, 'triangle', 0.12, 0, 700);
  }

  public playStep() {
    if (!this.settings.sfxEnabled) return;
    const now = performance.now();
    if (now - this.lastStepTime < 260) return;
    this.lastStepTime = now;
    this.sfxTone(170 + Math.random() * 28, 0.055, 'sine', 0.045, 0, 92);
  }

  public playDoor() {
    this.unlock();
    this.sfxTone(240, 0.18, 'triangle', 0.1, 0, 320);
    this.sfxTone(360, 0.22, 'sine', 0.09, 0.1, 460);
  }

  public playOpenBook() {
    this.unlock();
    this.sfxTone(440, 0.12, 'triangle', 0.1, 0);
    this.sfxTone(587.33, 0.16, 'triangle', 0.1, 0.06);
  }

  public playDiscover() {
    this.unlock();
    this.sfxTone(587.33, 0.14, 'triangle', 0.12, 0);
    this.sfxTone(783.99, 0.18, 'triangle', 0.12, 0.07);
    this.sfxTone(1046.5, 0.3, 'sine', 0.13, 0.14);
  }

  public playCoin() {
    this.unlock();
    this.sfxTone(880, 0.14, 'sine', 0.12, 0);
    this.sfxTone(1174.66, 0.24, 'triangle', 0.11, 0.065);
  }

  public playCorrect() {
    this.unlock();
    this.sfxTone(523.25, 0.14, 'triangle', 0.13, 0);
    this.sfxTone(659.25, 0.14, 'triangle', 0.13, 0.08);
    this.sfxTone(783.99, 0.28, 'sine', 0.14, 0.16);
  }

  public playWrong() {
    this.unlock();
    this.sfxTone(310, 0.16, 'sine', 0.1, 0, 250);
    this.sfxTone(235, 0.22, 'sine', 0.09, 0.12, 185);
  }

  public playUnlock() {
    this.unlock();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.sfxTone(n, 0.26, 'triangle', 0.12, i * 0.08);
    });
  }

  public playMissionSuccess() {
    this.unlock();
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((n, i) => {
      this.sfxTone(n, i === notes.length - 1 ? 0.5 : 0.2, 'triangle', 0.13, i * 0.09);
    });
  }

  public playBadge() {
    this.unlock();
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
    notes.forEach((n, i) => {
      this.sfxTone(n, i === notes.length - 1 ? 0.65 : 0.22, 'triangle', 0.14, i * 0.1);
    });
  }

  public playVictory() {
    this.unlock();
    const melody = [523.25, 587.33, 659.25, 783.99, 1046.5, 1318.5];
    melody.forEach((n, i) => {
      this.sfxTone(n, i === melody.length - 1 ? 0.6 : 0.22, 'triangle', 0.14, i * 0.09);
    });
  }

  // -------------------- TEXT-TO-SPEECH (INDONESIAN VOICE OVER) --------------------

  private pickVoice(role: VoiceRole): SpeechSynthesisVoice | null {
    if (!this.isSpeechSupported()) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    const idVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('id'));
    const pool = idVoices.length > 0 ? idVoices : voices;

    const isFemaleName = (n: string) =>
      /female|perempuan|wanita|gadis|damayanti|sari|ayu|nina|dewi|lilis|google bahasa indonesia/i.test(n);
    const isMaleName = (n: string) =>
      /male|laki|pria|ardhi|budi|andi|raka|arya|david|mark|alex/i.test(n);

    if (role === 'pemandu') {
      return pool.find((v) => isFemaleName(v.name)) || pool[0];
    }
    if (role === 'galeri' || role === 'festival') {
      return (
        pool.find((v) => isMaleName(v.name) && !/female/i.test(v.name)) ||
        (pool.length > 1 ? pool[1] : pool[0])
      );
    }
    return idVoices[0] || null;
  }

  public speak(
    text: string,
    options?: {
      role?: VoiceRole;
      ownerId?: string;
      rateMultiplier?: number;
      force?: boolean;
    }
  ) {
    if (!options?.force && !this.settings.narrationEnabled) return;
    if (!this.isSpeechSupported()) return;

    const role = options?.role || 'narrator';
    const ownerId = options?.ownerId || 'global';
    const baseRate = this.settings.narrationRate;

    let pitch = 1.0;
    let rate = baseRate;

    if (role === 'pemandu') {
      pitch = 1.12; // warm friendly female tone
      rate = baseRate * 1.01;
    } else if (role === 'galeri') {
      pitch = 0.88; // calm clear male tone
      rate = baseRate * 0.94;
    } else if (role === 'festival') {
      pitch = 0.98; // energetic cheerful male tone
      rate = baseRate * 1.08;
    } else if (role === 'player') {
      pitch = 1.18; // upbeat young explorer tone
      rate = baseRate * 1.08;
    }

    if (options?.rateMultiplier) {
      rate *= options.rateMultiplier;
    }

    // Cancel any existing utterance cleanly so voices never overlap
    this.stopSpeech();
    const myToken = ++this.speechToken;

    try {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'id-ID';
      utter.rate = Math.max(0.6, Math.min(1.5, rate));
      utter.pitch = Math.max(0.6, Math.min(1.5, pitch));
      utter.volume = Math.max(0, Math.min(1, this.settings.narrationVolume));

      const voice = this.pickVoice(role);
      if (voice) utter.voice = voice;

      utter.onstart = () => {
        if (this.speechToken !== myToken) return;
        this.isDucking = true;
        this.speechStatus = 'speaking';
        this.speechOwnerId = ownerId;
        this.emitSpeech();
      };
      utter.onpause = () => {
        if (this.speechToken !== myToken) return;
        this.isDucking = false;
        this.speechStatus = 'paused';
        this.emitSpeech();
      };
      utter.onresume = () => {
        if (this.speechToken !== myToken) return;
        this.isDucking = true;
        this.speechStatus = 'speaking';
        this.emitSpeech();
      };
      utter.onend = () => {
        if (this.speechToken !== myToken) return;
        this.activeUtterance = null;
        this.isDucking = false;
        this.speechStatus = 'idle';
        this.speechOwnerId = null;
        this.emitSpeech();
      };
      utter.onerror = () => {
        if (this.speechToken !== myToken) return;
        this.activeUtterance = null;
        this.isDucking = false;
        this.speechStatus = 'idle';
        this.speechOwnerId = null;
        this.emitSpeech();
      };

      this.activeUtterance = utter;
      this.isDucking = true;
      this.speechStatus = 'speaking';
      this.speechOwnerId = ownerId;
      this.emitSpeech();
      window.speechSynthesis.speak(utter);
    } catch {
      this.isDucking = false;
      this.speechStatus = 'idle';
      this.speechOwnerId = null;
      this.emitSpeech();
    }
  }

  public playPlayerReaction(text: string) {
    if (!this.settings.narrationEnabled) return;
    // Don't interrupt active dialogue or learning narration
    if (this.speechStatus === 'speaking') return;
    this.speak(text, { role: 'player', ownerId: 'player_reaction' });
  }

  public pauseSpeech() {
    if (!this.isSpeechSupported()) return;
    try {
      if (this.speechStatus === 'speaking') {
        window.speechSynthesis.pause();
        this.isDucking = false;
        this.speechStatus = 'paused';
        this.emitSpeech();
      }
    } catch {
      // ignore
    }
  }

  public resumeSpeech() {
    if (!this.isSpeechSupported()) return;
    try {
      if (this.speechStatus === 'paused') {
        window.speechSynthesis.resume();
        this.isDucking = true;
        this.speechStatus = 'speaking';
        this.emitSpeech();
      }
    } catch {
      // ignore
    }
  }

  public stopSpeech() {
    this.speechToken += 1;
    this.activeUtterance = null;
    this.isDucking = false;
    if (this.isSpeechSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (this.speechStatus !== 'idle' || this.speechOwnerId !== null) {
      this.speechStatus = 'idle';
      this.speechOwnerId = null;
      this.emitSpeech();
    } else {
      this.updateMusicGain(0.35);
    }
  }
}

export const sound = new SoundEngine();
