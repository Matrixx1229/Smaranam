import React, { useCallback, useEffect, useRef, useState } from 'react';
import { STUDIO_CONFIG } from '../data/studioConfig';
import { computeIntroStage, IntroStage } from '../utils/portfolio';

export const PROVIDED_LOGO_SRC =
  '/assets/aistudio/Logo_maker_project_-_December_31__2026_at_18.23.01__1__a58ec899.png';

interface PreloaderProps {
  onComplete: () => void;
}

/* Frame 1: Centered Ceremony Invitation Card Wireframe (viewBox 0 0 420 340) */
const INVITATION_PATH = [
  'M 48 170 L 122 170',
  'L 122 72 Q 122 50 144 50 L 276 50 Q 298 50 298 72 L 298 268 Q 298 290 276 290 L 144 290 Q 122 290 122 268 L 122 170',
].join(' ');

/* Frame 2: Centered 9:16 Video Invite Wireframe (viewBox 0 0 420 340) */
const VIDEO_PATH = [
  'M 48 170 L 136 170',
  'L 136 58 Q 136 36 158 36 L 262 36 Q 284 36 284 58 L 284 282 Q 284 304 262 304 L 158 304 Q 136 304 136 282 L 136 170',
].join(' ');

/* Frame 3: Centered Provided Flying-Envelope Logo Wireframe (viewBox 0 0 420 340) */
const LOGO_PATH = [
  'M 42 170 L 124 170 L 124 114',
  'L 296 114 L 222 184 Q 210 195 198 184 L 124 114',
  'L 296 114 L 296 212 Q 296 228 280 228 L 140 228 Q 124 228 124 212 L 124 198',
].join(' ');

const FRAME_LABELS = ['Invitation', 'Video Invite', STUDIO_CONFIG.studioName];

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const [stage, setStage] = useState<IntroStage>('invitation');
  const [frameIndex, setFrameIndex] = useState<0 | 1 | 2>(0);
  const [hasCompleted, setHasCompleted] = useState(false);

  const invitePathRef = useRef<SVGPathElement>(null);
  const videoPathRef = useRef<SVGPathElement>(null);
  const logoPathRef = useRef<SVGPathElement>(null);

  const inviteSparkRef = useRef<SVGGElement>(null);
  const videoSparkRef = useRef<SVGGElement>(null);
  const logoSparkRef = useRef<SVGGElement>(null);

  const inviteDetailsRef = useRef<SVGGElement>(null);
  const videoDetailsRef = useRef<SVGGElement>(null);
  const logoDetailsRef = useRef<SVGGElement>(null);

  const seg0Ref = useRef<HTMLDivElement>(null);
  const seg1Ref = useRef<HTMLDivElement>(null);
  const seg2Ref = useRef<HTMLDivElement>(null);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finishImmediately = useCallback(() => {
    setStage('done');
    setHasCompleted(true);
    onCompleteRef.current();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const skipIntro = params.get('autostart') === '1';
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (skipIntro || prefersReduced) {
      finishImmediately();
      return;
    }

    const startTs = performance.now();
    let rafId = 0;
    let signaledHero = false;
    let lastStage: IntroStage = 'invitation';
    let lastFrame: 0 | 1 | 2 = 0;

    const updateFrameStroke = (
      pathEl: SVGPathElement | null,
      sparkEl: SVGGElement | null,
      progress: number
    ) => {
      if (!pathEl) return;
      const clamped = Math.max(0, Math.min(1, progress));
      pathEl.style.strokeDashoffset = `${1000 * (1 - clamped)}`;
      if (sparkEl) {
        if (clamped > 0.01 && clamped < 0.995) {
          const totalLen = pathEl.getTotalLength();
          const pt = pathEl.getPointAtLength(totalLen * clamped);
          sparkEl.setAttribute('transform', `translate(${pt.x}, ${pt.y})`);
          sparkEl.style.opacity = '1';
        } else {
          sparkEl.style.opacity = '0';
        }
      }
    };

    const tick = (now: number) => {
      const elapsed = now - startTs;
      const { stage: nextStage, frameIndex: nextFrame, frameProgress } =
        computeIntroStage(elapsed);

      if (nextStage !== lastStage) {
        lastStage = nextStage;
        setStage(nextStage);
      }
      if (nextFrame !== lastFrame) {
        lastFrame = nextFrame;
        setFrameIndex(nextFrame);
      }

      // Update active frame SVG stroke & spark head directly via DOM refs (zero 60Hz React re-renders)
      if (nextFrame === 0) {
        updateFrameStroke(invitePathRef.current, inviteSparkRef.current, frameProgress);
        if (inviteDetailsRef.current) {
          inviteDetailsRef.current.style.opacity = frameProgress > 0.3 ? '1' : '0';
        }
      } else if (nextFrame === 1) {
        updateFrameStroke(videoPathRef.current, videoSparkRef.current, frameProgress);
        if (videoDetailsRef.current) {
          videoDetailsRef.current.style.opacity = frameProgress > 0.3 ? '1' : '0';
        }
      } else {
        updateFrameStroke(logoPathRef.current, logoSparkRef.current, frameProgress);
        if (logoDetailsRef.current) {
          logoDetailsRef.current.style.opacity = frameProgress > 0.55 ? '1' : '0';
        }
      }

      // Update 3-segment progress bars directly
      if (seg0Ref.current) {
        const s0 = nextFrame > 0 ? 1 : frameProgress;
        seg0Ref.current.style.transform = `scaleX(${s0})`;
      }
      if (seg1Ref.current) {
        const s1 = nextFrame > 1 ? 1 : nextFrame === 1 ? frameProgress : 0;
        seg1Ref.current.style.transform = `scaleX(${s1})`;
      }
      if (seg2Ref.current) {
        const s2 = nextStage === 'lockup' || nextStage === 'curtain' ? 1 : nextFrame === 2 ? frameProgress : 0;
        seg2Ref.current.style.transform = `scaleX(${s2})`;
      }

      if (nextStage === 'curtain' && !signaledHero) {
        signaledHero = true;
        onCompleteRef.current();
      }

      if (nextStage === 'done') {
        setHasCompleted(true);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [finishImmediately]);

  if (hasCompleted || stage === 'done') {
    return null;
  }

  const isCurtain = stage === 'curtain';
  const isLockup = stage === 'lockup' || isCurtain;
  const showInvite = stage === 'invitation';
  const showVideo = stage === 'video';
  const showLogoDraw = stage === 'logo';

  return (
    <div
      role="presentation"
      aria-hidden={isCurtain}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#060608] transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform ${
        isCurtain ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
    >
      {/* Centered soft warm amber glow aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[460px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(ellipse, rgba(255, 118, 24, 0.24) 0%, rgba(255, 94, 0, 0.08) 46%, transparent 74%)',
        }}
      />

      {/* Main 3-Frame Stage */}
      <div className="relative z-10 flex h-[380px] w-full max-w-[460px] flex-col items-center justify-center px-6">
        {/* Shared SVG defs */}
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <defs>
            <linearGradient id="frame-flow-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255, 94, 0, 0.16)" />
              <stop offset="28%" stopColor="#FF7A1A" />
              <stop offset="68%" stopColor="#FFB873" />
              <stop offset="100%" stopColor="#FFF7E8" />
            </linearGradient>
            <radialGradient id="frame-spark" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="32%" stopColor="#FFD8A8" />
              <stop offset="68%" stopColor="rgba(255, 110, 0, 0.55)" />
              <stop offset="100%" stopColor="rgba(255, 94, 0, 0)" />
            </radialGradient>
          </defs>
        </svg>

        {/* FRAME 1 (0–3s): Invitation Card Wireframe */}
        {showInvite && (
          <div key="frame-invite" className="intro-frame-enter absolute inset-0 flex flex-col items-center justify-center">
            <svg viewBox="0 0 420 340" className="w-full max-w-[390px] overflow-visible" fill="none" aria-hidden="true">
              <path d={INVITATION_PATH} stroke="rgba(255,255,255,0.08)" strokeWidth="1.2" strokeLinecap="round" />
              <g ref={inviteDetailsRef} className="transition-opacity duration-300" style={{ opacity: 0 }}>
                <path
                  d="M 146 266 L 146 132 C 146 92, 174 74, 210 74 C 246 74, 274 92, 274 132 L 274 266"
                  stroke="rgba(255, 198, 134, 0.34)"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <circle cx="210" cy="112" r="3.4" fill="#FFB873" />
                <line x1="176" y1="142" x2="244" y2="142" stroke="rgba(255,214,170,0.82)" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="162" y1="170" x2="258" y2="170" stroke="rgba(255,255,255,0.58)" strokeWidth="1.8" strokeLinecap="round" />
                <line x1="172" y1="208" x2="248" y2="208" stroke="rgba(255,255,255,0.42)" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="186" y1="234" x2="234" y2="234" stroke="rgba(255,157,77,0.82)" strokeWidth="1.8" strokeLinecap="round" />
              </g>
              <path
                ref={invitePathRef}
                d={INVITATION_PATH}
                pathLength="1000"
                stroke="url(#frame-flow-grad)"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1000"
                strokeDashoffset="1000"
              />
              <g ref={inviteSparkRef} style={{ opacity: 0 }}>
                <circle r="22" fill="url(#frame-spark)" />
                <circle r="3.6" fill="#FFFFFF" />
              </g>
            </svg>
          </div>
        )}

        {/* FRAME 2 (3–6s): 9:16 Video Invite Wireframe */}
        {showVideo && (
          <div key="frame-video" className="intro-frame-enter absolute inset-0 flex flex-col items-center justify-center">
            <svg viewBox="0 0 420 340" className="w-full max-w-[390px] overflow-visible" fill="none" aria-hidden="true">
              <path d={VIDEO_PATH} stroke="rgba(255,255,255,0.08)" strokeWidth="1.2" strokeLinecap="round" />
              <g ref={videoDetailsRef} className="transition-opacity duration-300" style={{ opacity: 0 }}>
                <rect x="190" y="54" width="40" height="5" rx="2.5" fill="rgba(255,255,255,0.46)" />
                <path
                  d="M 196 142 L 196 198 L 242 170 Z"
                  stroke="rgba(255, 224, 182, 0.94)"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                  fill="rgba(255, 94, 0, 0.22)"
                />
                <line x1="162" y1="266" x2="258" y2="266" stroke="rgba(255,255,255,0.26)" strokeWidth="3" strokeLinecap="round" />
                <line x1="162" y1="266" x2="216" y2="266" stroke="#FF8C00" strokeWidth="3" strokeLinecap="round" />
                <circle cx="216" cy="266" r="4.5" fill="#FFF2DE" />
              </g>
              <path
                ref={videoPathRef}
                d={VIDEO_PATH}
                pathLength="1000"
                stroke="url(#frame-flow-grad)"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1000"
                strokeDashoffset="1000"
              />
              <g ref={videoSparkRef} style={{ opacity: 0 }}>
                <circle r="22" fill="url(#frame-spark)" />
                <circle r="3.6" fill="#FFFFFF" />
              </g>
            </svg>
          </div>
        )}

        {/* FRAME 3a (6–7.5s): Flying-Envelope Logo Wireframe Draw */}
        {showLogoDraw && (
          <div key="frame-logo-draw" className="intro-frame-enter absolute inset-0 flex flex-col items-center justify-center">
            <svg viewBox="0 0 420 340" className="w-full max-w-[390px] overflow-visible" fill="none" aria-hidden="true">
              <path d={LOGO_PATH} stroke="rgba(255,255,255,0.08)" strokeWidth="1.2" strokeLinecap="round" />
              <g ref={logoDetailsRef} className="transition-opacity duration-300" style={{ opacity: 0 }}>
                <line x1="94" y1="158" x2="146" y2="158" stroke="#FFF4E0" strokeWidth="4.4" strokeLinecap="round" />
                <line x1="114" y1="178" x2="154" y2="178" stroke="#FFD6A0" strokeWidth="4.4" strokeLinecap="round" />
                <line x1="90" y1="198" x2="140" y2="198" stroke="#FFF4E0" strokeWidth="4.4" strokeLinecap="round" />
                <line x1="184" y1="130" x2="236" y2="130" stroke="#FFF4E0" strokeWidth="4" strokeLinecap="round" />
                <line x1="184" y1="144" x2="236" y2="144" stroke="#FFD6A0" strokeWidth="4" strokeLinecap="round" />
                <line x1="258" y1="198" x2="282" y2="198" stroke="#FFF4E0" strokeWidth="3.8" strokeLinecap="round" />
                <line x1="258" y1="210" x2="282" y2="210" stroke="#FFD6A0" strokeWidth="3.8" strokeLinecap="round" />
              </g>
              <path
                ref={logoPathRef}
                d={LOGO_PATH}
                pathLength="1000"
                stroke="url(#frame-flow-grad)"
                strokeWidth="3.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1000"
                strokeDashoffset="1000"
              />
              <g ref={logoSparkRef} style={{ opacity: 0 }}>
                <circle r="22" fill="url(#frame-spark)" />
                <circle r="3.6" fill="#FFFFFF" />
              </g>
            </svg>
          </div>
        )}

        {/* FRAME 3b (7.5–8.6s): Final Actual Provided Logo PNG + Smaraṇam Lockup */}
        {isLockup && (
          <div key="frame-lockup" className="intro-frame-enter pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <div className="relative flex h-[126px] w-[178px] sm:h-[146px] sm:w-[208px] items-center justify-center overflow-hidden">
              <img
                src={PROVIDED_LOGO_SRC}
                alt={`${STUDIO_CONFIG.studioName} logo`}
                className="h-full w-full object-contain brightness-0 invert drop-shadow-[0_0_26px_rgba(255,140,0,0.48)]"
                style={{ transform: 'scale(1.65)', transformOrigin: '45% 50%' }}
              />
            </div>
            <p className="mt-3 font-display text-[clamp(1.65rem,3.6vw,2.45rem)] font-semibold tracking-[0.06em] text-white">
              {STUDIO_CONFIG.studioName}
            </p>
          </div>
        )}
      </div>

      {/* 3-Frame Segmented Indicator */}
      <div className="relative z-10 mt-1 flex flex-col items-center gap-3">
        <p className="text-[12.5px] font-medium tracking-[0.14em] uppercase text-zinc-300">
          {`0${frameIndex + 1}`} · {FRAME_LABELS[frameIndex]}
        </p>
        <div className="flex w-56 items-center gap-2">
          <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/12">
            <div ref={seg0Ref} className="h-full origin-left bg-gradient-to-r from-[#FF5E00] to-[#FFB873]" style={{ transform: 'scaleX(0)' }} />
          </div>
          <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/12">
            <div ref={seg1Ref} className="h-full origin-left bg-gradient-to-r from-[#FF5E00] to-[#FFB873]" style={{ transform: 'scaleX(0)' }} />
          </div>
          <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/12">
            <div ref={seg2Ref} className="h-full origin-left bg-gradient-to-r from-[#FF5E00] to-[#FFF2DA]" style={{ transform: 'scaleX(0)' }} />
          </div>
        </div>
      </div>

      {/* Respectful Skip button for repeat visitors */}
      <button
        type="button"
        onClick={finishImmediately}
        className="pointer-events-auto absolute right-5 bottom-5 z-20 inline-flex min-h-[40px] items-center rounded-full border border-white/12 bg-white/[0.04] px-4 text-[12px] font-medium text-zinc-300 backdrop-blur-md transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00]"
      >
        Skip intro
      </button>
    </div>
  );
};
