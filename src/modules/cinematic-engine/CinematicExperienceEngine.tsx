import { usePaperLight } from './usePaperLight';
import { resolveEnvelopeDesign, openingSceneIndices, effectParticles, envelopeAppearance, envelopeDecoration, envelopeHostName, sealAppearance } from '../template-engine/envelope-design';
import './envelope-design.css';
import { EnvelopeSeal } from '../template-engine/EnvelopeSeal';
import '../template-engine/envelope-decoration.css';
import { EnvelopeArtworkImage } from '../template-engine/EnvelopeArtworkImage';
import '../template-engine/envelope-presentation.css';
import { isRoyalPaperPilot, royalSealPose } from '../template-engine/royal-paper';
import '../template-engine/royal-paper.css';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';

import {
  Play,
  RotateCcw,
  FastForward,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Sliders,
} from 'lucide-react';
import {
  type ValidatedTemplateSpec,
  type SupportedLocale,
} from '../template-engine/template-schema.ts';
import { TemplateSchemaRenderer } from '../template-engine/TemplateSchemaRenderer';
import { GuestCard } from '../template-engine/GuestCard';

import { inviteAudio } from '../audio-engine/web-audio-synth.ts';

export type CinematicSceneId =
  | 'SCENE_1_CLOSED_ENVELOPE'
  | 'SCENE_2_WAX_SEAL_BREAKING'
  | 'SCENE_3_FLAP_OPENING'
  | 'SCENE_4_CARD_EMERGING'
  | 'SCENE_5_CARD_UNFOLDING'
  | 'SCENE_6_PAPER_REVEAL'
  | 'SCENE_7_GIFT_BOX_OPENING'
  | 'SCENE_8_BOOKLET_PAGE_TURNING'
  | 'SCENE_9_FINAL_PRESENTATION';

export interface CinematicSceneDefinition {
  id: CinematicSceneId;
  stepNumber: number;
  titleFa: string;
  titleEn: string;
  descriptionFa: string;
}

export const CINEMATIC_SCENES_CATALOG: readonly CinematicSceneDefinition[] = [
  {
    id: 'SCENE_1_CLOSED_ENVELOPE',
    stepNumber: 1,
    titleFa: '۱. پاکت لوکس بسته',
    titleEn: '1. Closed Luxury Envelope',
    descriptionFa: 'نمایش پاکت کتان دست‌ساز با مُهر موم سه بعدی طلایی در حالت آماده به گشودن.',
  },
  {
    id: 'SCENE_2_WAX_SEAL_BREAKING',
    stepNumber: 2,
    titleFa: '۲. شکستن مُهر موم طلایی (3D)',
    titleEn: '2. Wax Seal Breaking',
    descriptionFa: 'باز شدن و شکافته شدن مُهر موم برجسته با افکت صوتی همگام.',
  },
  {
    id: 'SCENE_3_FLAP_OPENING',
    stepNumber: 3,
    titleFa: '۳. باز شدن درب پاکت',
    titleEn: '3. Envelope Flap Opening',
    descriptionFa: 'چرخش سه‌بعدی درب پاکت حول محور بالایی با صدای خش‌خش کاغذ کتان.',
  },
  {
    id: 'SCENE_4_CARD_EMERGING',
    stepNumber: 4,
    titleFa: '۴. بیرون آمدن کارت دعوت',
    titleEn: '4. Invitation Card Emerging',
    descriptionFa: 'خروج نرم و عمودی کارت دعوت از درون جیب پاکت.',
  },
  {
    id: 'SCENE_5_CARD_UNFOLDING',
    stepNumber: 5,
    titleFa: '۵. باز شدن تای کارت',
    titleEn: '5. Folded Card Unfolding',
    descriptionFa: 'گشوده شدن لت‌های تاشده کارت دعوت با انیمیشن GSAP.',
  },
  {
    id: 'SCENE_6_PAPER_REVEAL',
    stepNumber: 6,
    titleFa: '۶. کنار رفتن کاغذ کالک',
    titleEn: '6. Translucent Paper Reveal',
    descriptionFa: 'کنار رفتن لایه محافظ کاغذ کالک نیمه‌شفاف از روی متن زرنگار.',
  },
  {
    id: 'SCENE_7_GIFT_BOX_OPENING',
    stepNumber: 7,
    titleFa: '۷. باز شدن جعبه هدیه و روبان',
    titleEn: '7. Luxury Gift Box Opening',
    descriptionFa: 'باز شدن گره روبان ابریشمی و بلند شدن درب جعبه تشریفاتی.',
  },
  {
    id: 'SCENE_8_BOOKLET_PAGE_TURNING',
    stepNumber: 8,
    titleFa: '۸. ورق خوردن دفترچه مراسم',
    titleEn: '8. Booklet Page Turning',
    descriptionFa: 'ورق زدن صفحات دفترچه راهنمای مراسم و نقشه عمارت.',
  },
  {
    id: 'SCENE_9_FINAL_PRESENTATION',
    stepNumber: 9,
    titleFa: '۹. نمایش نهایی کارت دعوت',
    titleEn: '9. Final Invitation Presentation',
    descriptionFa: 'نمایش کامل و تعاملی کارت دعوت به همراه پخش موسیقی و آمادگی برای ثبت RSVP.',
  },
] as const;

export interface CinematicExperienceEngineProps {
  template: ValidatedTemplateSpec;
  locale?: SupportedLocale;
  guestHonorificName?: string;
  onCompleteToRsvp?: () => void;
}

export const CinematicExperienceEngine: React.FC<CinematicExperienceEngineProps> = ({
  template,
  locale = 'fa',
  guestHonorificName = 'جناب آقای دکتر سهراب سپهری و خانواده محترم',
  onCompleteToRsvp,
}) => {
  const style = template.openingSequence.envelopeStyle;
  const design = React.useMemo(() => resolveEnvelopeDesign(template.openingSequence.design), [template.openingSequence.design]);
  const royalPilot = isRoyalPaperPilot(template.slug, style, design.gate);
  const appearance = envelopeAppearance(style, template.openingSequence.design);
  const decoration = envelopeDecoration(style, template.openingSequence.design);
  const sequence = React.useMemo(
    () => openingSceneIndices(template.openingSequence.enabledSceneIds, design),
    [template.openingSequence.enabledSceneIds, design]
  );
  const [step, setStep] = useState(0);
  const last = sequence.length - 1;
  const activeSceneIndex = sequence[step] ?? 8;
  const [audioError, setAudioError] = useState(false);
  const [paused, setPaused] = useState(false);
  const musicStarted = useRef(false);
  const failSound = useCallback(() => {
    inviteAudio.stopMusic(0);
    musicStarted.current = false;
    setAudioSynced(false);
    setAudioError(true);
  }, []);
  const startSound = useCallback(() => {
    if (musicStarted.current) return;
    const config = template.audioConfig;
    musicStarted.current = true;
    inviteAudio.startMusic(config.musicTrackSlug, {
      customDataUrl: config.customMusicUrl,
      volume: config.volume,
      fadeInSeconds: config.fadeInSeconds,
      startOffsetSeconds: config.startOffsetSeconds,
      onError: failSound,
    });
  }, [template.audioConfig, failSound]);
  const [isAutoPlayingSequence, setIsAutoPlayingSequence] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(
    () =>
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [durationMultiplier, setDurationMultiplier] = useState<number>(
    template.openingSequence.durationMultiplier || 1.0
  );
  const [easingPreset, setEasingPreset] = useState<'power3.inOut' | 'expo.out' | 'back.out'>(
    template.openingSequence.easingPreset || 'power3.inOut'
  );
  const [audioSynced, setAudioSynced] = useState<boolean>(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  useEffect(() => {
    const update = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(true);

  const lastSoundScene = useRef<number | null>(null);
  // DOM refs for GSAP choreography
  const stageCardRef = useRef<HTMLDivElement | null>(null);
  usePaperLight(stageCardRef, activeSceneIndex, reducedMotion);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const gateLeft = useRef<HTMLDivElement>(null);
  const gateRight = useRef<HTMLDivElement>(null);
  const foldCover = useRef<HTMLDivElement>(null);
  const emergingCardRef = useRef<HTMLDivElement | null>(null);
  const vellumOverlayRef = useRef<HTMLDivElement | null>(null);
  const ribbonOverlayRef = useRef<HTMLDivElement | null>(null);

  const extraction = useRef<gsap.core.Timeline | null>(null);
  const origin = useRef<DOMRect | undefined>(undefined);
  const measureFrame = useRef(0);
  const packet = useRef<HTMLDivElement>(null);
  const seal = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sceneIdx = activeSceneIndex;
    const sceneDef = CINEMATIC_SCENES_CATALOG[sceneIdx];
    // Trigger synchronized physical sound effects
    if (audioSynced && lastSoundScene.current !== sceneIdx) {
      if (sceneDef.id === 'SCENE_2_WAX_SEAL_BREAKING') {
        inviteAudio.playSfx('WAX_SEAL_CRACK');
      } else if (sceneDef.id === 'SCENE_3_FLAP_OPENING') {
        inviteAudio.playSfx('ENVELOPE_FLAP_RUSTLE');
      } else if (sceneDef.id === 'SCENE_4_CARD_EMERGING') {
        inviteAudio.playSfx('CARD_EMERGE_SLIDE');
      } else if (
        sceneDef.id === 'SCENE_5_CARD_UNFOLDING' ||
        sceneDef.id === 'SCENE_6_PAPER_REVEAL'
      ) {
        inviteAudio.playSfx('PAPER_UNFOLD');
      } else if (sceneDef.id === 'SCENE_7_GIFT_BOX_OPENING') {
        inviteAudio.playSfx('GIFT_BOX_RIBBON');
      } else if (sceneDef.id === 'SCENE_8_BOOKLET_PAGE_TURNING') {
        inviteAudio.playSfx('BOOKLET_PAGE_TURN');
      }
      if (sceneIdx !== 0 && template.audioConfig.autoplayOnSealBreak) startSound();
    }

    lastSoundScene.current = sceneIdx;
  }, [activeSceneIndex, audioSynced, startSound, template.audioConfig.autoplayOnSealBreak]);

  // Execute GSAP scene choreography & synchronized WebAudio SFX whenever activeSceneIndex changes
  const runSceneChoreography = useCallback(
    (sceneIdx: number) => {
      const dur = reducedMotion ? 0 : 0.85 * durationMultiplier;

      if (stageCardRef.current) {
        gsap.set(stageCardRef.current, { opacity: 1, y: 0, scale: 1 });
      }

      if (sceneIdx === 8 && !reducedMotion && origin.current) {
        const start = origin.current;
        origin.current = undefined;
        // The card renderer fits itself to the stage in its own layout effect, so
        // measure one frame later, before that frame is painted.
        measureFrame.current = requestAnimationFrame(() => {
          const card = stageCardRef.current?.querySelector<HTMLElement>(
            '.iv-guest-card .iv-stationery'
          );
          if (!card) return;
          const end = card.getBoundingClientRect();
          if (!end.width) return;
          gsap.fromTo(
            card,
            {
              x: start.left - end.left + (start.width - end.width) / 2,
              y: start.top - end.top + (start.height - end.height) / 2,
              scale: start.width / end.width,
            },
            { x: 0, y: 0, scale: 1, duration: 0.72, ease: 'power3.out', clearProps: 'transform' }
          );
        });
      }
      const released = sceneIdx !== 0;
      const opened = released && sceneIdx !== 1 && sceneIdx !== 6;
      const lifted = opened && sceneIdx !== 2;
      if (seal.current) {
        gsap.to(seal.current, {
          ...(royalPilot ? royalSealPose(released, reducedMotion) : { rotation: released ? -12 : 0,
          y: released ? -17 : 0,
          scale: released ? 1.14 : 1, x: 0, rotationX: 0 }),
          duration: dur * 0.52,
          ease: 'power2.inOut',
        });
        // Wax stays solid while it lifts off the flap, then fades.
        gsap.to(seal.current, {
          opacity: released ? 0 : 1,
          delay: released ? dur * 0.3 : 0,
          duration: dur * (released ? 0.22 : 0.52),
          ease: 'power1.in',
        });
      }
      const envelope = packet.current;
      const paper = emergingCardRef.current;
      if (envelope && paper) {
        const height = envelope.offsetHeight;
        const exit =
          (envelope.closest('.iv-viewer')?.clientHeight ?? window.innerHeight) / 2 + height * 1.2;
        if (sceneIdx === 3 && !reducedMotion) {
          // Keep the paper and the pocket on a common timebase during extraction.
          const move = gsap.timeline({ defaults: { ease: easingPreset === 'back.out' ? 'back.out(0.35)' : easingPreset } });
          move
            .to(envelope, { y: height * 0.78, duration: dur * 0.82 }, 0)
            .to(paper, { y: -height * 1.08, duration: dur * 0.82 }, 0)
            .to(envelope, { y: exit, duration: dur * 0.55 }, dur * 0.82)
            .to(paper, { y: -exit - height * 0.06, scale: design.zoom, duration: dur * 0.55 }, dur * 0.82);
          extraction.current = move;
        } else if (lifted) {
          gsap.set(envelope, { y: exit });
          gsap.set(paper, { y: -exit - height * 0.06, scale: design.zoom });
          if (!reducedMotion && ((!design.fold && sceneIdx === 4) || sceneIdx === 7))
            // Sway from rest and back; starting at the angle made the settled card snap.
            gsap.to(paper, {
              keyframes: { rotationY: [0, sceneIdx === 4 ? -9 : 9, 0] },
              transformPerspective: 1200,
              duration: dur,
              ease: 'none',
            });
        } else {
          gsap.to(envelope, { y: opened ? height * 0.15 : 0, duration: dur, ease: 'power2.inOut' });
          // Return with the envelope; snapping made the card vanish on a step back.
          gsap.to(paper, { y: 0, scale: 1, rotationY: 0, duration: dur, ease: 'power2.inOut' });
        }
      }
      const side = style === 'BOTANICAL_VELLUM_GATE';
      if (gateLeft.current && gateRight.current) {
        gsap.to(gateLeft.current, { rotationY: opened ? -165 : 0, duration: dur, ease: easingPreset });
        gsap.to(gateRight.current, { rotationY: opened ? 165 : 0, duration: dur, ease: easingPreset });
      }
      const printed = paper?.querySelector<HTMLElement>('.iv-stationery');
      if (design.fold && foldCover.current && printed) {
        // Match the actual responsive printed sheet, not the envelope bounds.
        gsap.set(foldCover.current, { width: printed.offsetWidth, height: printed.offsetHeight / 2,
          left: printed.offsetLeft, top: printed.offsetTop + printed.offsetHeight / 2, right: 'auto', bottom: 'auto' });
        const folded = sceneIdx < 4;
        if (folded) {
          gsap.set(printed, { clipPath: 'inset(0 0 50% 0)' });
          gsap.set(foldCover.current, { rotationX: -175, opacity: 1 });
        } else if (sceneIdx === 4 && !reducedMotion) {
          gsap.fromTo(foldCover.current, { rotationX: -175, opacity: 1 }, { rotationX: 0, opacity: 0, duration: dur, ease: 'power2.inOut' });
          gsap.fromTo(printed, { clipPath: 'inset(0 0 50% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: dur, ease: 'power2.inOut' });
        } else {
          gsap.set(printed, { clipPath: 'none' });
          gsap.set(foldCover.current, { opacity: 0, rotationX: 0 });
        }
      }
      if (flapRef.current)
        gsap.to(flapRef.current, {
          rotateX: opened && !side ? 174 : 0,
          rotateY: opened && side ? -174 : 0,
          duration: dur,
          ease: easingPreset === 'back.out' ? 'back.out(0.35)' : easingPreset,
          onUpdate: () => {
            const f = flapRef.current;
            if (f)
              f.style.zIndex =
                Math.abs(Number(gsap.getProperty(f, side ? 'rotateY' : 'rotateX'))) > 90
                  ? '3'
                  : '20';
          },
        });
      if (vellumOverlayRef.current) {
        const vellumOpacity = sceneIdx >= 5 ? 0 : 0.78;
        gsap.to(vellumOverlayRef.current, {
          opacity: vellumOpacity,
          x: sceneIdx >= 5 && !reducedMotion ? 110 : 0,
          duration: dur,
          ease: easingPreset === 'back.out' ? 'back.out(0.65)' : easingPreset,
        });
      }

      if (ribbonOverlayRef.current) {
        gsap.to(ribbonOverlayRef.current, {
          x: sceneIdx >= 6 && !reducedMotion ? 100 : 0,
          opacity: sceneIdx >= 6 ? 0 : 1,
          duration: dur,
          ease: easingPreset === 'back.out' ? 'back.out(0.65)' : easingPreset,
        });
      }
    },
    [durationMultiplier, easingPreset, reducedMotion, style, design, royalPilot]
  );

  React.useLayoutEffect(() => {
    runSceneChoreography(activeSceneIndex);
    const targets = [
      stageCardRef.current,
      stageCardRef.current?.querySelector('.iv-guest-card .iv-stationery'),
      packet.current,
      seal.current,
      flapRef.current,
      gateLeft.current, gateRight.current, foldCover.current,
      emergingCardRef.current?.querySelector('.iv-stationery'),
      emergingCardRef.current,
      vellumOverlayRef.current,
      ribbonOverlayRef.current,
    ].filter(Boolean);
    return () => {
      cancelAnimationFrame(measureFrame.current);
      extraction.current?.kill();
      extraction.current = null;
      gsap.killTweensOf(targets);
    };
  }, [activeSceneIndex, runSceneChoreography]);

  const timer = useRef<gsap.core.Tween | null>(null);
  useEffect(() => {
    if (!isAutoPlayingSequence) return;
    if (step >= last) {
      setIsAutoPlayingSequence(false);
      return;
    }
    const seconds =
      activeSceneIndex === 1
        ? 0.52
        : activeSceneIndex === 2
          ? 0.95
          : activeSceneIndex === 3
            ? 1.24
            : 0.89;
    const next = gsap.delayedCall(seconds * durationMultiplier, () => {
      if (step === last - 1)
        origin.current = emergingCardRef.current
          ?.querySelector('.iv-stationery')
          ?.getBoundingClientRect();
      setStep((v) => Math.min(v + 1, last));
    });
    timer.current = next;
    return () => {
      next.kill();
      timer.current = null;
    };
  }, [step, last, activeSceneIndex, isAutoPlayingSequence, durationMultiplier]);

  useEffect(() => {
    const freeze = paused || !pageVisible;
    timer.current?.paused(freeze);
    extraction.current?.paused(freeze);
    const targets = [
      stageCardRef.current,
      stageCardRef.current?.querySelector('.iv-guest-card .iv-stationery'),
      packet.current,
      seal.current,
      flapRef.current,
      gateLeft.current, gateRight.current, foldCover.current,
      emergingCardRef.current?.querySelector('.iv-stationery'),
      emergingCardRef.current,
      vellumOverlayRef.current,
      ribbonOverlayRef.current,
    ].filter(Boolean);
    gsap.getTweensOf(targets).forEach((t) => {
      if (t.parent !== extraction.current) t.paused(freeze);
    });
  }, [paused, pageVisible, step, isAutoPlayingSequence, runSceneChoreography]);
  useEffect(() => {
    if (audioSynced) inviteAudio.setPaused(paused || !pageVisible, failSound);
  }, [pageVisible, paused, audioSynced, failSound]);
  useEffect(
    () => () => {
      inviteAudio.stopMusic(0);
      inviteAudio.silenceEffects();
    },
    []
  );
  function resetMusic() {
    inviteAudio.stopMusic(paused ? 0 : template.audioConfig.fadeOutSeconds);
    inviteAudio.silenceEffects();
    musicStarted.current = false;
    setAudioError(false);
  }
  function goTo(next: number) {
    setPaused(false);
    setIsAutoPlayingSequence(false);
    origin.current = undefined;
    if (next === 0) resetMusic();
    if (next > 0 && audioSynced && template.audioConfig.autoplayOnSealBreak) startSound();
    setStep(next);
  }
  function openSeal() {
    if (step === 0) {
      if (audioSynced && template.audioConfig.autoplayOnSealBreak) startSound();
      setPaused(false);
      setStep(reducedMotion ? last : 1);
      setIsAutoPlayingSequence(!reducedMotion);
    } else goTo(last);
  }
  function toggleSound() {
    setAudioError(false);
    if (audioSynced) {
      setAudioSynced(false);
      inviteAudio.silenceEffects();
      inviteAudio.stopMusic(0.08);
      musicStarted.current = false;
      return;
    }
    if (!inviteAudio.unlock() && !template.audioConfig.customMusicUrl) {
      failSound();
      return;
    }
    setAudioSynced(true);
    if (step > 0 || !template.audioConfig.autoplayOnSealBreak) startSound();
  }
  const handlePlayFullSequence = () => {
    if (isAutoPlayingSequence) {
      setPaused((v) => !v);
      return;
    }
    if (step >= last) goTo(0);
    if (audioSynced && template.audioConfig.autoplayOnSealBreak) startSound();
    setPaused(false);
    setIsAutoPlayingSequence(true);
  };
  const handleReplay = () => goTo(0);
  const handleSkipToFinal = () => goTo(last);

  const names = envelopeHostName(template.elements,locale);

  return (
    <div
      data-paper-pilot={royalPilot ? 'royal' : undefined}
      data-style={style}
      data-material={design.paperMaterial}
      data-lining-pattern={design.liningPattern}
      data-envelope-trim={design.trim}
      data-ribbon-mode={design.ribbonMode}
      data-ribbon-visible={decoration.ribbonVisible}
      data-ribbon-custom={decoration.ribbonCustom}
      data-gate={design.gate ? 'true' : undefined}
      data-paused={paused || !pageVisible ? 'true' : undefined}
      data-step={activeSceneIndex}
      className="iv-viewer paper-scene relative min-h-[560px] rounded-xl bg-[#181615] text-paper overflow-hidden border border-gold/30 flex flex-col justify-between p-4 sm:p-8"
    >
      {/* Top Minimal Spec & Guest Honorific Header */}
      <div className="inv-top flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-gold font-semibold">
            <span>دعوت‌نامه</span>
          </div>
          <p className="text-xs sm:text-sm text-parchment">
            <strong className="text-white">{guestHonorificName}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={audioSynced}
            onClick={toggleSound}
            className={`min-h-11 px-2 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border cursor-pointer ${
              audioSynced
                ? 'bg-gold/20 text-gold border-gold/50'
                : 'bg-white/5 text-slate-300 border-white/15'
            }`}
          >
            {audioSynced ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span>{audioSynced ? 'صدا روشن' : 'صدا خاموش'}</span>
          </button>

          {step < last && (
            <button
              type="button"
              onClick={handleSkipToFinal}
              className="min-h-11 px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>نمایش کارت</span>
            </button>
          )}

          {step === last && (
            <button
              type="button"
              onClick={handleReplay}
              className="min-h-11 px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>از ابتدا</span>
            </button>
          )}
        </div>
      </div>

      {audioError && (
        <p role="status" className="text-center text-sm text-parchment">
          صدا پخش نشد. برای تلاش دوباره، صدا را روشن کنید.
        </p>
      )}
      {step < last && (
        <div className="iv-playback" style={{ visibility: step === 0 ? 'hidden' : 'visible' }}>
          <button type="button" onClick={handlePlayFullSequence}>
            {isAutoPlayingSequence && !paused ? 'مکث' : 'ادامه پخش'}
          </button>
          <progress aria-label="پیشرفت باز شدن کارت" value={step} max={last} />
        </div>
      )}
      {/* Central Unobstructed Cinematic Stage */}
      <div className="my-6 flex-1 flex flex-col items-center justify-center">
        <div
          ref={stageCardRef}
          className="w-full min-w-0 max-w-2xl rounded-lg p-2 sm:p-8 flex flex-col items-center text-center space-y-6"
        >
          {/* Interactive Visual Stage for Scenes 1 to 8 vs Scene 9 Final Presentation */}
          {activeSceneIndex < 8 ? (
            <div data-float={design.float && step === 0 && !reducedMotion ? 'true' : undefined} className="eyvan-packet-stage w-full max-w-md relative pt-4 pb-2 flex flex-col items-center">
              {/* Envelope & Emerging Card Architecture */}
              <div
                ref={packet}
                data-scene={activeSceneIndex}
                data-phase={
                  activeSceneIndex === 6 ? 1 : activeSceneIndex < 2 ? activeSceneIndex : 'open'
                }
                style={
                  {
                    '--wax': template.openingSequence.waxSealColorHex,
                    '--stock': appearance.stock,
                    '--eyvan-envelope-ink': sealAppearance(appearance.stock,'').ink,
                    '--shade': appearance.shade,
                    '--eyvan-lining': appearance.lining,
                    '--eyvan-ribbon-color': decoration.ribbonColor,
                    '--eyvan-ribbon-height': decoration.ribbonHeight,
                    '--eyvan-trim-color': decoration.trimColor,
                    '--close': `${0.85 * durationMultiplier}s`,
                  } as React.CSSProperties
                }
                className="iv-envelope relative w-full rounded-sm text-ink p-4 sm:p-6 pt-14 overflow-hidden min-h-[340px] flex flex-col items-center justify-between"
              >
                <div aria-hidden="true" className="iv-pocket">
                  <EnvelopeArtworkImage artwork={design.bodyArtwork} motif={design.bodyMotif} motifOpacity={design.bodyMotifOpacity}/>
                  {royalPilot ? <i aria-hidden="true" className="royal-paper-edge" data-face="pocket"/> : <i className="fold-lip" />}
                  <i className="eyvan-pocket-trim" />
                </div>
                <div aria-hidden="true" className="iv-mouth-shadow">
                  <i />
                </div>
                <div ref={flapRef} className="iv-hinge">
                  <div className="iv-flap">
                    <EnvelopeArtworkImage artwork={design.bodyArtwork} motif={design.bodyMotif} motifOpacity={design.bodyMotifOpacity}/>
                    {royalPilot && <i aria-hidden="true" className="royal-paper-edge" data-face="flap"/>}<span dir="auto">{names}</span>
                  </div>
                  <div className="iv-flap lining" aria-hidden="true"><EnvelopeArtworkImage artwork={design.liningArtwork} motif={design.liningMotif} motifOpacity={design.liningMotifOpacity}/>{royalPilot && <i aria-hidden="true" className="royal-paper-edge" data-face="lining"/>}</div>
                </div>
                {design.gate && <div className="eyvan-double-gate" aria-hidden="true"><div ref={gateLeft} className="eyvan-gate-left"><span className="eyvan-gate-front"><EnvelopeArtworkImage artwork={design.bodyArtwork} motif={design.bodyMotif} motifOpacity={design.bodyMotifOpacity}/></span><span className="eyvan-gate-lining"><EnvelopeArtworkImage artwork={design.liningArtwork} motif={design.liningMotif} motifOpacity={design.liningMotifOpacity}/></span></div><div ref={gateRight} className="eyvan-gate-right"><span className="eyvan-gate-front"><EnvelopeArtworkImage artwork={design.bodyArtwork} motif={design.bodyMotif} motifOpacity={design.bodyMotifOpacity}/></span><span className="eyvan-gate-lining"><EnvelopeArtworkImage artwork={design.liningArtwork} motif={design.liningMotif} motifOpacity={design.liningMotifOpacity}/></span></div></div>}
                {/* Scene 7 Silk Ribbon Overlay */}
                {activeSceneIndex === 6 && (
                  <div
                    ref={ribbonOverlayRef}
                    className="iv-ribbon absolute inset-x-0 top-1/2 -translate-y-1/2 h-10 z-25 pointer-events-none"
                  ></div>
                )}

                {/* Emerging Invitation Card Preview inside Envelope (spaced cleanly below top flap) */}
                <div
                  ref={emergingCardRef}
                  style={{
                    visibility:
                      activeSceneIndex < 2 || activeSceneIndex === 6 ? 'hidden' : 'visible',
                  }}
                  aria-hidden="true"
                  className="iv-paper relative z-10 w-full rounded-sm p-5 space-y-2 mt-16"
                >
                  <TemplateSchemaRenderer template={template} locale={locale} scale={0.58} />
                  {design.fold && <div ref={foldCover} aria-hidden="true" className="eyvan-fold-cover" />}
                  {/* Scene 6 Translucent Vellum Overlay */}
                  {activeSceneIndex === 5 && (
                    <div
                      ref={vellumOverlayRef}
                      className="iv-vellum absolute inset-4 z-25 pointer-events-none"
                    ></div>
                  )}
                </div>

                {step === 0 && (
                  <span className="open-note">
                    {locale === 'en'
                      ? 'Touch the seal to open'
                      : locale === 'ar'
                        ? 'المس الختم للفتح'
                        : 'برای گشودن، مهر را لمس کنید'}
                  </span>
                )}
                {/* Wax seal */}
                <div className="iv-fastener" aria-hidden={step !== 0}>
                  <div
                    data-stamp={template.openingSequence.waxSealMonogram}
                    ref={seal}
                    onClick={openSeal}
                    role="button"
                    tabIndex={step === 0 ? 0 : -1}
                    aria-label={step === 0 ? 'باز کردن دعوت‌نامه' : 'نمایش کارت'}
                    onKeyDown={(e) => {
                      if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        // Focus stays here after opening; a second press must not skip the scene.
                        if (step === 0) openSeal();
                      }
                    }}
                    className="iv-seal"
                  >
                    <EnvelopeSeal color={template.openingSequence.waxSealColorHex} monogram={template.openingSequence.waxSealMonogram} shape={design.sealShape} mode={design.sealMode} envelopeStyle={style} photoEngraving={design.photoEngraving}/>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Scene 9: Final Invitation Presentation using Reusable Schema-Driven Renderer */
            <div className="w-full min-w-0 flex flex-col items-center space-y-4">
              <GuestCard template={template} locale={locale} />
              {onCompleteToRsvp && (
                <button
                  type="button"
                  onClick={onCompleteToRsvp}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-gold hover:bg-[#b58e47] text-ink text-xs sm:text-sm font-extrabold cursor-pointer"
                >
                  مشاهده فرم ثبت حضور مهمان (RSVP) و نقشه مراسم
                </button>
              )}
            </div>
          )}
        </div>
        {activeSceneIndex === 3 && !reducedMotion && design.effect !== 'none' && <div className="eyvan-effects" aria-hidden="true" data-effect={design.effect}>{effectParticles(design.effect).map((particle, i) => <i key={i} style={{ '--x': `${particle.x}%`, '--delay': `${particle.delay}s`, '--drift': `${particle.drift}px`, '--rotation': `${particle.rotation}deg`, '--flight': `${particle.duration}s` } as React.CSSProperties}>{design.effect === 'hearts' ? '♥' : ''}</i>)}</div>}
      </div>

      {/* Unified Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div className="w-full max-w-4xl mx-auto">
        <div className="flex justify-center mb-1.5">
          <button
            type="button"
            aria-expanded={!dockCollapsed}
            onClick={() => setDockCollapsed((prev) => !prev)}
            className="px-3 py-1 rounded-t-lg bg-[#262320] border border-b-0 border-gold/30 text-[11px] text-parchment cursor-pointer"
          >
            {dockCollapsed ? 'تنظیمات نمایش' : 'بستن تنظیمات'}
          </button>
        </div>

        {!dockCollapsed && (
          <div className="rounded-2xl bg-[#262320] border border-gold/35 p-4 space-y-3">
            <div
              className="flex items-center justify-between text-xs text-parchment"
              aria-live="polite"
            >
              <span>{CINEMATIC_SCENES_CATALOG[activeSceneIndex].titleFa}</span>
              <span>
                {step + 1} / {sequence.length}
              </span>
            </div>
            <progress
              aria-label="پیشرفت نمایش"
              className="w-full h-1.5 accent-gold"
              value={step + 1}
              max={sequence.length}
            />
            {/* 9-Scene Step Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {sequence
                .map((i) => CINEMATIC_SCENES_CATALOG[i])
                .map((sc, idx) => (
                  <button
                    key={sc.id}
                    type="button"
                    aria-current={step === idx ? 'step' : undefined}
                    onClick={() => {
                      setIsAutoPlayingSequence(false);
                      goTo(idx);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      step === idx
                        ? 'bg-gold text-ink font-extrabold'
                        : 'bg-white/5 text-parchment hover:bg-white/10'
                    }`}
                  >
                    {sc.titleFa}
                  </button>
                ))}
            </div>

            {/* Playback, Duration, Easing & Reduced Motion Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAutoPlayingSequence(false);
                    goTo(Math.max(0, step - 1));
                  }}
                  disabled={activeSceneIndex === 0}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 disabled:opacity-40 text-white flex items-center gap-1 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                  <span>صحنه قبل</span>
                </button>

                <button
                  type="button"
                  onClick={handlePlayFullSequence}
                  className="px-4 py-1.5 rounded-lg bg-gold hover:bg-[#b38f4a] text-ink font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{isAutoPlayingSequence && !paused ? 'توقف پخش خودکار' : 'پخش پیوسته'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsAutoPlayingSequence(false);
                    goTo(Math.min(last, step + 1));
                  }}
                  disabled={activeSceneIndex === CINEMATIC_SCENES_CATALOG.length - 1}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 disabled:opacity-40 text-white flex items-center gap-1 cursor-pointer"
                >
                  <span>صحنه بعد</span>
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-1.5 text-[11px] text-parchment">
                  <Sliders className="w-3.5 h-3.5 text-gold" />
                  <span>سرعت:</span>
                  <select
                    value={durationMultiplier}
                    onChange={(e) => setDurationMultiplier(Number(e.target.value))}
                    className="bg-[#181615] border border-white/20 rounded px-2 py-1 text-white"
                  >
                    <option value={0.6}>سریع (0.6x)</option>
                    <option value={1.0}>استاندارد (1.0x)</option>
                    <option value={1.5}>سینمایی آرام (1.5x)</option>
                  </select>
                </label>

                <label className="flex items-center gap-1.5 text-[11px] text-parchment">
                  <span>نوع حرکت:</span>
                  <select
                    value={easingPreset}
                    onChange={(e) =>
                      setEasingPreset(e.target.value as 'power3.inOut' | 'expo.out' | 'back.out')
                    }
                    className="bg-[#181615] border border-white/20 rounded px-2 py-1 text-white font-mono"
                  >
                    <option value="power3.inOut">طبیعی</option>
                    <option value="expo.out">نرم</option>
                    <option value="back.out">فنری</option>
                  </select>
                </label>

                <label className="flex items-center gap-1.5 text-[11px] text-parchment cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reducedMotion}
                    onChange={(e) => setReducedMotion(e.target.checked)}
                    className="rounded"
                  />
                  <span>کاهش حرکت</span>
                </label>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
