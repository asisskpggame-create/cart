/**
 * Digital invitation music and tactile audio engine
 * User-initiated playback; bundled music with synth fallback,
 * with volume control, fade-in/fade-out, and custom user audio file playback.
 */

import dawn from '../../assets/music/dawn.mp3?url';
import ivory from '../../assets/music/ivory.mp3?url';
import garden from '../../assets/music/garden.mp3?url';
import waltz from '../../assets/music/waltz.mp3?url';

export type CeremonySfxType =
  | 'WAX_SEAL_CRACK'
  | 'ENVELOPE_FLAP_RUSTLE'
  | 'CARD_EMERGE_SLIDE'
  | 'PAPER_UNFOLD'
  | 'GIFT_BOX_RIBBON'
  | 'BOOKLET_PAGE_TURN';

export interface MusicTrackPreset {
  slug: string;
  titleFa: string;
  titleEn: string;
  category: string;
  durationSeconds: number;
  notesHz: number[];
  tempoMs: number;
  waveType: OscillatorType;
}

export const BUILTIN_MUSIC_LIBRARY: readonly MusicTrackPreset[] = [
  {
    slug: 'persian-santoor-serenade',
    titleFa: 'سپیده‌دم · سازهای زهی شبیه‌سازی‌شده',
    titleEn: 'Dawn — original instrumental',
    category: 'Iranian Classical',
    durationSeconds: 104,
    notesHz: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 493.88, 440.0],
    tempoMs: 520,
    waveType: 'triangle',
  },
  {
    slug: 'ambient-champagne-piano',
    titleFa: 'عاج · ملودی آرام',
    titleEn: 'Ivory — original instrumental',
    category: 'Modern Minimal',
    durationSeconds: 123,
    notesHz: [261.63, 329.63, 392.0, 493.88, 523.25, 392.0, 329.63, 293.66],
    tempoMs: 680,
    waveType: 'sine',
  },
  {
    slug: 'classical-string-quartet',
    titleFa: 'باغ · قطعه زهی شبیه‌سازی‌شده',
    titleEn: 'Garden — original instrumental',
    category: 'Orchestral Luxury',
    durationSeconds: 110,
    notesHz: [293.66, 369.99, 440.0, 587.33, 554.37, 440.0, 369.99, 329.63],
    tempoMs: 600,
    waveType: 'sine',
  },
  {
    slug: 'romantic-evening-waltz',
    titleFa: 'والس شبانه · قطعه اختصاصی',
    titleEn: 'Evening Waltz — original instrumental',
    category: 'Romantic Waltz',
    durationSeconds: 72,
    notesHz: [220.0, 261.63, 329.63, 440.0, 392.0, 329.63, 293.66, 246.94],
    tempoMs: 460,
    waveType: 'triangle',
  },
] as const;

export const BUILTIN_SFX_LIBRARY: ReadonlyArray<{
  id: CeremonySfxType;
  slug: string;
  titleFa: string;
  titleEn: string;
  sceneTriggerFa: string;
}> = [
  {
    id: 'WAX_SEAL_CRACK',
    slug: 'sfx-wax-seal-crack',
    titleFa: 'صدای شکستن مُهر موم طلایی',
    titleEn: 'Luxury Wax Seal Crisp Fracture',
    sceneTriggerFa: 'صحنه ۲: شکستن مُهر موم',
  },
  {
    id: 'ENVELOPE_FLAP_RUSTLE',
    slug: 'sfx-envelope-flap-rustle',
    titleFa: 'خش‌خش کاغذ کتان هنگام باز شدن پاکت',
    titleEn: 'Cotton Envelope Flap Rustle',
    sceneTriggerFa: 'صحنه ۳: باز شدن درب پاکت',
  },
  {
    id: 'CARD_EMERGE_SLIDE',
    slug: 'sfx-card-emerge-slide',
    titleFa: 'لغزش مخملی بیرون آمدن کارت دعوت',
    titleEn: 'Heavy Cardstock Velvet Glide',
    sceneTriggerFa: 'صحنه ۴: خروج کارت از پاکت',
  },
  {
    id: 'PAPER_UNFOLD',
    slug: 'sfx-paper-unfold',
    titleFa: 'باز شدن تای کاغذ کالک و دعوت‌نامه',
    titleEn: 'Parchment & Vellum Unfold',
    sceneTriggerFa: 'صحنه ۵ و ۶: باز شدن تای کارت',
  },
  {
    id: 'GIFT_BOX_RIBBON',
    slug: 'sfx-gift-box-ribbon',
    titleFa: 'باز شدن گره روبان ابریشمی و جعبه هدیه',
    titleEn: 'Silk Ribbon Untie & Gift Box Lift',
    sceneTriggerFa: 'صحنه ۷: گشودن جعبه هدیه',
  },
  {
    id: 'BOOKLET_PAGE_TURN',
    slug: 'sfx-booklet-page-turn',
    titleFa: 'ورق خوردن دفترچه تشریفاتی مراسم',
    titleEn: 'Ceremonial Booklet Page Turn',
    sceneTriggerFa: 'صحنه ۸: ورق زدن دفترچه',
  },
];

const tracks: Record<string, string> = {
  'persian-santoor-serenade': dawn,
  'ambient-champagne-piano': ivory,
  'classical-string-quartet': garden,
  'romantic-evening-waltz': waltz,
};
export class InviteAudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicNodes = new Set<OscillatorNode>();
  private mediaSource: MediaElementAudioSourceNode | null = null;
  private mediaGain: GainNode | null = null;
  private intervalId: number | null = null;
  private customAudioElement: HTMLAudioElement | null = null;
  private isPlayingMusic = false;
  private finishFade: (() => void) | null = null;
  private paused = false;
  public unlock() {
    try {
      return Boolean(this.ensureContext());
    } catch {
      return false;
    }
  }
  public setPaused(value: boolean, onError: () => void) {
    if (value === this.paused) return;
    this.paused = value;
    const audio = this.customAudioElement;
    if (value) {
      this.finishFade?.();
      audio?.pause();
      if (this.ctx) void this.ctx.suspend().catch(() => {});
    } else {
      if (this.ctx) void this.ctx.resume().catch(onError);
      if (audio)
        void audio.play().catch(() => {
          if (this.customAudioElement === audio && !this.paused) onError();
        });
    }
  }
  public silenceEffects() {
    this.sfxGain?.disconnect();
    if (this.ctx) {
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.65;
      this.sfxGain.connect(this.ctx.destination);
    }
  }
  private currentVolume = 0.75;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.currentVolume;
      this.masterGain.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.65;
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setVolume(vol: number) {
    this.currentVolume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.currentVolume, this.ctx.currentTime, 0.05);
    }
    if (this.mediaGain && this.ctx) {
      this.mediaGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.mediaGain.gain.setTargetAtTime(this.currentVolume, this.ctx.currentTime, 0.05);
    }
  }

  public startMusic(
    trackSlug: string,
    options?: {
      volume?: number;
      fadeInSeconds?: number;
      startOffsetSeconds?: number;
      customDataUrl?: string | null;
      onError?: () => void;
      fallbackSynth?: boolean;
    }
  ) {
    this.stopMusic(0);
    this.paused = false;
    const targetVol = Math.max(0, Math.min(1, options?.volume ?? this.currentVolume));
    this.currentVolume = targetVol;
    const fadeIn = Math.max(0, options?.fadeInSeconds ?? 1.8);

    const url = options?.customDataUrl || (!options?.fallbackSynth ? tracks[trackSlug] : undefined);
    if (url) {
      const ctx = this.ensureContext();
      if (!ctx) {
        queueMicrotask(() => options?.onError?.());
        return;
      }
      const audio = new Audio(url);
      audio.loop = true;
      audio.preload = 'auto';
      // iOS ignores HTMLMediaElement.volume; control the audio signal instead.
      let source: MediaElementAudioSourceNode;
      try {
        source = ctx.createMediaElementSource(audio);
      } catch {
        queueMicrotask(() => options?.onError?.());
        return;
      }
      const gain = ctx.createGain();
      gain.gain.value = 0;
      source.connect(gain);
      gain.connect(ctx.destination);
      this.mediaSource = source;
      this.mediaGain = gain;
      audio.addEventListener(
        'loadedmetadata',
        () => {
          if (this.customAudioElement !== audio) return;
          if (Number.isFinite(audio.duration) && audio.duration > 0)
            audio.currentTime = Math.min(
              Math.max(0, options?.startOffsetSeconds ?? 0),
              Math.max(0, audio.duration - 0.1)
            );
        },
        { once: true }
      );
      const fail = () => {
        if (this.customAudioElement !== audio || this.paused) return;
        this.stopMusic(0);
        if (!options?.customDataUrl && !options?.fallbackSynth) {
          this.startMusic(trackSlug, { ...options, fallbackSynth: true });
        } else options?.onError?.();
      };
      audio.addEventListener('error', fail, { once: true });
      this.customAudioElement = audio;
      this.isPlayingMusic = true;
      void audio
        .play()
        .then(() => {
          if (this.customAudioElement !== audio) return;
          gain.gain.cancelScheduledValues(ctx.currentTime);
          gain.gain.setValueAtTime(0, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(this.currentVolume, ctx.currentTime + fadeIn);
        })
        .catch(fail);
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) {
      queueMicrotask(() => options?.onError?.());
      return;
    }

    const preset =
      BUILTIN_MUSIC_LIBRARY.find((t) => t.slug === trackSlug) ?? BUILTIN_MUSIC_LIBRARY[0];

    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.setValueAtTime(0, ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(targetVol, ctx.currentTime + fadeIn);

    this.isPlayingMusic = true;
    let noteIndex = Math.floor(
      (Math.max(0, options?.startOffsetSeconds ?? 0) * 1000) / preset.tempoMs
    );

    let nextAt = ctx.currentTime;
    const playNextNote = () => {
      if (this.paused || !this.isPlayingMusic || !this.ctx || !this.masterGain) return;
      const now = nextAt;
      nextAt += preset.tempoMs / 1000;
      const freq = preset.notesHz[noteIndex % preset.notesHz.length] ?? 440;
      noteIndex += 1;

      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();

      osc.type = preset.waveType;
      osc.frequency.setValueAtTime(freq, now);

      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.linearRampToValueAtTime(0.18, now + 0.08);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + (preset.tempoMs / 1000) * 1.4);

      osc.connect(noteGain);
      noteGain.connect(this.masterGain);

      this.musicNodes.add(osc);
      osc.onended = () => {
        this.musicNodes.delete(osc);
        osc.disconnect();
        noteGain.disconnect();
      };
      osc.start(now);
      osc.stop(now + (preset.tempoMs / 1000) * 1.45);
    };

    const schedule = () => {
      if (this.paused || !this.isPlayingMusic) return;
      if (nextAt < ctx.currentTime) nextAt = ctx.currentTime;
      while (nextAt < ctx.currentTime + 0.18) playNextNote();
    };
    schedule();
    this.intervalId = window.setInterval(schedule, 35);
  }

  public stopMusic(fadeOutSeconds = 0.8) {
    this.finishFade?.();
    this.isPlayingMusic = false;
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    const audio = this.customAudioElement,
      source = this.mediaSource,
      gain = this.mediaGain,
      ctx = this.ctx;
    this.customAudioElement = null;
    this.mediaSource = null;
    this.mediaGain = null;
    if (audio) {
      const finish = () => {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        source?.disconnect();
        gain?.disconnect();
        this.finishFade = null;
      };
      if (fadeOutSeconds <= 0 || this.paused || !gain || !ctx || ctx.state !== 'running') finish();
      else {
        const now = ctx.currentTime;
        const level = gain.gain.value;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(level, now);
        gain.gain.linearRampToValueAtTime(0, now + fadeOutSeconds);
        const timer = window.setTimeout(() => this.finishFade?.(), fadeOutSeconds * 1000 + 60);
        this.finishFade = () => {
          clearTimeout(timer);
          finish();
        };
      }
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      const level = this.masterGain.gain.value;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(level, now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + Math.max(0, fadeOutSeconds));
      for (const node of this.musicNodes) {
        try {
          node.stop(now + Math.max(0, fadeOutSeconds));
        } catch {}
      }
    }
  }

  /**
   * Synthesizes realistic tactile stationery & wax seal sound effects.
   */
  public playSfx(type: CeremonySfxType) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    // Filtered noise buffer for tactile paper/cardstock rustle & page turn
    const duration =
      type === 'WAX_SEAL_CRACK'
        ? 0.09
        : type === 'GIFT_BOX_RIBBON'
          ? 0.45
          : type === 'BOOKLET_PAGE_TURN'
            ? 0.38
            : 0.25;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      const envelope =
        type === 'WAX_SEAL_CRACK'
          ? Math.min(1, t * 80) * Math.exp(-7 * t)
          : Math.sin(t * Math.PI) * (0.72 + 0.28 * Math.sin(t * Math.PI * 9) ** 2);
      output[i] = (Math.random() * 2 - 1) * envelope;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value =
      type === 'WAX_SEAL_CRACK'
        ? 2400
        : type === 'GIFT_BOX_RIBBON'
          ? 650
          : type === 'ENVELOPE_FLAP_RUSTLE'
            ? 1100
            : type === 'CARD_EMERGE_SLIDE'
              ? 850
              : type === 'BOOKLET_PAGE_TURN'
                ? 1450
                : 980;
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    whiteNoise.onended = () => {
      whiteNoise.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
    whiteNoise.start(now);
  }
}

export const inviteAudio = new InviteAudioController();
