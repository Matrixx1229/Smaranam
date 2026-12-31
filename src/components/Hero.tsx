import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  CalendarHeart,
  Film,
  Gem,
  Home,
  MessageCircle,
  Printer,
  Sparkles,
} from 'lucide-react';
import { STUDIO_CONFIG } from '../data/studioConfig';
import { buildWhatsAppUrl } from '../utils/portfolio';
import { KineticHeading } from './KineticHeading';

interface HeroProps {
  ready: boolean;
  onOpenSpecials?: () => void;
}

interface OfferingItem {
  id: string;
  label: string;
  note: string;
  Icon: React.FC<{ className?: string }>;
}

const OFFERINGS: OfferingItem[] = [
  {
    id: 'weddings',
    label: 'Weddings',
    note: 'Multi-event pheras, sangeet & reception suites crafted from scratch.',
    Icon: Gem,
  },
  {
    id: 'engagements',
    label: 'Engagements',
    note: 'Bespoke Roka, ring ceremony & couple monogram invitations.',
    Icon: CalendarHeart,
  },
  {
    id: 'housewarmings',
    label: 'Housewarmings',
    note: 'Griha Pravesh & festive greetings in regional Indian scripts.',
    Icon: Home,
  },
  {
    id: 'save-the-date',
    label: 'Save the Date',
    note: 'Refined editorial teasers designed for instant mobile forwarding.',
    Icon: Sparkles,
  },
  {
    id: 'reels',
    label: 'Motion Reels',
    note: 'Vertical 9:16 animated invites synced to your chosen soundtrack.',
    Icon: Film,
  },
  {
    id: 'print',
    label: 'Print Suites',
    note: '300 DPI print-ready PDF exports with bleed & trim precision.',
    Icon: Printer,
  },
  {
    id: 'gift-collage-magazines',
    label: 'Gift Collage Magazines',
    note: 'Bespoke memory & keepsake photo collage magazines crafted as heartfelt gifts.',
    Icon: BookOpen,
  },
];

export const Hero: React.FC<HeroProps> = ({ ready, onOpenSpecials }) => {
  const [activeNodeId, setActiveNodeId] = useState<string>('reels');

  const sectionRef = useRef<HTMLElement>(null);
  const radianceRef = useRef<HTMLDivElement>(null);
  const radianceCoreRef = useRef<HTMLDivElement>(null);
  const gridGlowRef = useRef<HTMLDivElement>(null);

  // Smooth inertia-damped mouse-hovering radiance field (pure GPU translate3d, zero 60Hz React re-renders)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let targetX = section.clientWidth * 0.65;
    let targetY = section.clientHeight * 0.34;
    let currentX = targetX;
    let currentY = targetY;
    let hovered = false;
    let rafId = 0;

    const applyPosition = (x: number, y: number) => {
      if (radianceRef.current) {
        radianceRef.current.style.transform = `translate3d(${x - 360}px, ${y - 360}px, 0)`;
        radianceRef.current.style.opacity = hovered ? '1' : '0.52';
      }
      if (radianceCoreRef.current) {
        radianceCoreRef.current.style.transform = `translate3d(${x - 140}px, ${y - 140}px, 0)`;
        radianceCoreRef.current.style.opacity = hovered ? '0.92' : '0.3';
      }
      if (gridGlowRef.current) {
        gridGlowRef.current.style.maskImage = `radial-gradient(280px circle at ${x}px ${y}px, rgba(0,0,0,0.95) 0%, transparent 100%)`;
        gridGlowRef.current.style.webkitMaskImage = `radial-gradient(280px circle at ${x}px ${y}px, rgba(0,0,0,0.95) 0%, transparent 100%)`;
        gridGlowRef.current.style.opacity = hovered ? '0.28' : '0.08';
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      hovered = true;
    };

    const onPointerLeave = () => {
      hovered = false;
      targetX = section.clientWidth * 0.68;
      targetY = section.clientHeight * 0.32;
    };

    section.addEventListener('pointermove', onPointerMove, { passive: true });
    section.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const animate = () => {
      currentX += (targetX - currentX) * 0.085;
      currentY += (targetY - currentY) * 0.085;
      applyPosition(currentX, currentY);
      rafId = window.requestAnimationFrame(animate);
    };

    applyPosition(currentX, currentY);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      section.removeEventListener('pointermove', onPointerMove);
      section.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  const whatsappHref = buildWhatsAppUrl(
    STUDIO_CONFIG.whatsappNumber,
    STUDIO_CONFIG.defaultWhatsAppMessage
  );

  const activeOffering =
    OFFERINGS.find((item) => item.id === activeNodeId) ?? OFFERINGS[0];

  const handleExploreClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById('cards')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      data-testid="hero-section"
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-[#050505] px-4 pt-24 pb-24 sm:px-8 sm:pt-28 sm:pb-12"
    >
      {/* Interactive Mouse-Hovering Radiance Outer Halo */}
      <div
        ref={radianceRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-[720px] w-[720px] rounded-full will-change-transform transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 118, 22, 0.34) 0%, rgba(255, 94, 0, 0.16) 32%, rgba(255, 94, 0, 0.04) 58%, transparent 74%)',
        }}
      />

      {/* Interactive Mouse-Hovering Radiance Warm Ivory Core */}
      <div
        ref={radianceCoreRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-[280px] w-[280px] rounded-full will-change-transform transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 236, 198, 0.28) 0%, rgba(255, 152, 64, 0.18) 38%, transparent 72%)',
        }}
      />

      {/* Subtle architectural grid softly illuminated directly beneath mouse radiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '84px 84px',
        }}
      />
      <div
        ref={gridGlowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: 0.08,
          backgroundImage:
            'linear-gradient(to right, rgba(255,168,86,0.75) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,168,86,0.75) 1px, transparent 1px)',
          backgroundSize: '84px 84px',
        }}
      />

      {/* Subtle ambient top-right accent glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-44 -right-28 h-[560px] w-[580px] opacity-55"
        style={{
          background:
            'radial-gradient(ellipse, rgba(255, 148, 56, 0.22) 0%, rgba(255, 94, 0, 0.08) 46%, transparent 76%)',
          filter: 'blur(34px)',
        }}
      />

      {/* Deep bottom fade into smooth section edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050505] to-transparent"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1060px] flex-col items-center text-center">
        {/* Frosted status pill badge */}
        <div
          className={`mb-5 inline-flex items-center rounded-full border border-white/14 bg-white/[0.045] px-4 py-1.5 text-[12.5px] font-medium tracking-[0.02em] text-zinc-200 backdrop-blur-md transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            ready ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          }`}
        >
          <span className="mr-2 text-[#FF8C00]" aria-hidden="true">✦</span>
          Authentic Bespoke Invitations
        </div>

        {/* Bold centered display headline */}
        <KineticHeading
          as="h1"
          text="Timeless Ceremony Cards & Video Invites."
          immediate={ready}
          delayOffset={90}
          highlightWords={['&']}
          highlightClassName="bg-gradient-to-r from-[#FFF2DA] via-[#FFB36B] to-[#FF6A13] bg-clip-text text-transparent"
          className="font-display text-[clamp(2.25rem,5.2vw,4.35rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-white"
        />

        {/* Silver subheadline */}
        <p
          className={`mt-5 max-w-[600px] text-[15px] sm:text-[16.5px] leading-[1.6] text-zinc-400 transition-all duration-700 delay-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            ready ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          Custom, culturally authentic wedding cards, festive suites, and vertical motion
          invitations crafted with editorial precision for WhatsApp and Instagram.
        </p>

        {/* Two pill CTAs */}
        <div
          className={`mt-7 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row sm:gap-3.5 transition-all duration-700 delay-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            ready ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <a
            href="#cards"
            onClick={handleExploreClick}
            className="btn-amber inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center rounded-full px-7 py-2.5 text-[14px] font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            Explore Cards
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-glass-dark inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[14px] font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00]"
          >
            <MessageCircle className="h-4 w-4 text-[#FF8C00]" aria-hidden="true" />
            Book via WhatsApp
          </a>
        </div>

        {/* Clean Static Offerings Grid (replaces animated circuit hub) */}
        <div
          className={`relative mt-12 w-full max-w-[880px] transition-all duration-700 delay-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            ready ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:justify-center sm:gap-3">
            {OFFERINGS.map((item, idx) => {
              const Icon = item.Icon;
              const isSpecial = item.id === 'gift-collage-magazines';
              const active = activeNodeId === item.id;
              const showSpecialHighlight = isSpecial;
              const isLastOdd = idx === OFFERINGS.length - 1 && OFFERINGS.length % 2 === 1;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => {
                    if (!isSpecial) setActiveNodeId(item.id);
                  }}
                  onClick={() => {
                    setActiveNodeId(item.id);
                    if (isSpecial && onOpenSpecials) {
                      onOpenSpecials();
                    }
                  }}
                  aria-pressed={active}
                  className={`flex min-h-[54px] sm:min-h-[58px] items-center gap-2 sm:gap-3 rounded-2xl border px-3 py-2.5 sm:px-5 sm:py-3 text-left backdrop-blur-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00] ${
                    isLastOdd ? 'col-span-2 justify-center sm:col-span-1 sm:justify-start' : ''
                  } ${
                    showSpecialHighlight
                      ? 'border-[#FF8C00]/75 bg-gradient-to-r from-[#241208]/95 via-[#1B0F08]/95 to-[#2A1407]/95 text-white shadow-[0_0_28px_-6px_rgba(255,110,0,0.65)]'
                      : active
                        ? 'border-[#FF8C00]/55 bg-[#16100C]/90 text-white'
                        : 'border-white/10 bg-[#0D0D10]/75 text-zinc-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg sm:rounded-xl transition-colors ${
                      showSpecialHighlight
                        ? 'bg-gradient-to-br from-[#FF5E00] to-[#FF9D4D] text-white shadow-[0_4px_12px_-2px_rgba(255,94,0,0.6)]'
                        : active
                          ? 'bg-[#FF5E00]/20 text-[#FFB36B]'
                          : 'bg-white/[0.05] text-zinc-400'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  </span>
                  <span className="font-display text-[12px] sm:text-[13.5px] font-medium leading-tight whitespace-nowrap">
                    {item.label}
                  </span>
                  {showSpecialHighlight && (
                    <>
                      <span className="ml-0.5 rounded-full bg-[#FF8C00]/25 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#FFD19C]">
                        Our Special
                      </span>
                      <ArrowRight className="hidden sm:block h-3.5 w-3.5 text-[#FFB36B]" aria-hidden="true" />
                    </>
                  )}
                </button>
              );
            })}
          </div>

          <p className="mx-auto mt-5 min-h-[24px] max-w-[560px] text-[13.5px] text-zinc-400">
            <span className="font-medium text-[#FFB36B]">{activeOffering.label}:</span>{' '}
            {activeOffering.note}
          </p>
        </div>
      </div>

      <a
        href="#cards"
        onClick={handleExploreClick}
        aria-label="Scroll to Cards showcase"
        className="scroll-cue relative mt-6 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-zinc-400 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00]"
      >
        <ArrowDown className="h-4 w-4" aria-hidden="true" />
      </a>
    </section>
  );
};
