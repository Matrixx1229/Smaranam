import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Layers,
  Maximize2,
  MessageCircle,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  CeremonyCardItem,
  MARQUEE_TAGS,
  STUDIO_CARDS,
  STUDIO_CONFIG,
  STUDIO_MAGAZINES,
} from '../data/studioConfig';
import {
  buildWhatsAppUrl,
  getCarouselIndex,
  getSlideOffset,
} from '../utils/portfolio';
import { KineticHeading } from './KineticHeading';

export type CardsPageTab = 'cards' | 'magazine';

interface CardsSectionProps {
  activeTab?: CardsPageTab;
  onTabChange?: (tab: CardsPageTab) => void;
  specialsHighlighted?: boolean;
}

export const CardsSection: React.FC<CardsSectionProps> = ({
  activeTab: controlledTab,
  onTabChange,
  specialsHighlighted = false,
}) => {
  const [uncontrolledTab, setUncontrolledTab] = useState<CardsPageTab>('cards');
  const activeTab = controlledTab ?? uncontrolledTab;
  const setActiveTab = (tab: CardsPageTab) => {
    if (onTabChange) {
      onTabChange(tab);
    } else {
      setUncontrolledTab(tab);
    }
  };
  const [localCards, setLocalCards] = useState<CeremonyCardItem[]>([]);
  const [localMagazines, setLocalMagazines] = useState<CeremonyCardItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const createdUrlsRef = useRef<string[]>([]);
  const sectionRef = useRef<HTMLElement>(null);

  const isMagazineTab = activeTab === 'magazine';
  const configuredItems = isMagazineTab ? STUDIO_MAGAZINES : STUDIO_CARDS;
  const localItems = isMagazineTab ? localMagazines : localCards;
  const items = configuredItems.length > 0 ? configuredItems : localItems;
  const hasItems = items.length > 0;
  const safeActive = hasItems ? getCarouselIndex(activeIndex, 0, items.length) : 0;

  // Cleanup any created object URLs on unmount
  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const switchTab = (tab: CardsPageTab) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
    setActiveIndex(0);
    setLightboxOpen(false);
    setIsDraggingOver(false);
  };

  const goPrev = useCallback(() => {
    setActiveIndex((curr) => getCarouselIndex(curr, -1, items.length));
  }, [items.length]);

  const goNext = useCallback(() => {
    setActiveIndex((curr) => getCarouselIndex(curr, 1, items.length));
  }, [items.length]);

  // Smooth auto-advance that pauses on hover, touch, focus, or open lightbox
  useEffect(() => {
    if (!hasItems || items.length < 2 || isPaused || lightboxOpen) {
      return;
    }
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((curr) => getCarouselIndex(curr, 1, items.length));
    }, 4500);
    return () => window.clearInterval(timer);
  }, [hasItems, items.length, isPaused, lightboxOpen]);

  // Keyboard navigation for Lightbox (Esc, Left, Right)
  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        goPrev();
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        goNext();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [lightboxOpen, items.length, goPrev, goNext]);

  const ingestImageFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const currentLocal = isMagazineTab ? localMagazines : localCards;
    const additions: CeremonyCardItem[] = [];

    Array.from(files).forEach((file, idx) => {
      if (!file.type.startsWith('image/')) return;
      const url = URL.createObjectURL(file);
      createdUrlsRef.current.push(url);
      const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
      additions.push({
        id: `local-${activeTab}-${Date.now()}-${idx}`,
        title:
          baseName ||
          (isMagazineTab
            ? `Collage Magazine Page ${currentLocal.length + additions.length + 1}`
            : `Ceremony Card ${currentLocal.length + additions.length + 1}`),
        ceremonyType: isMagazineTab ? 'Collage Magazine · Our Specials' : 'Uploaded Design',
        src: url,
        alt:
          baseName ||
          (isMagazineTab
            ? 'Uploaded collage magazine spread preview'
            : 'Uploaded ceremony invitation card preview'),
        note: 'Local Preview',
      });
    });

    if (additions.length > 0) {
      if (isMagazineTab) {
        setLocalMagazines((prev) => [...prev, ...additions]);
      } else {
        setLocalCards((prev) => [...prev, ...additions]);
      }
      setActiveIndex(currentLocal.length === 0 ? 0 : currentLocal.length);
    }
  };

  const clearLocalItems = () => {
    const target = isMagazineTab ? localMagazines : localCards;
    target.forEach((item) => {
      URL.revokeObjectURL(item.src);
    });
    if (isMagazineTab) {
      setLocalMagazines([]);
    } else {
      setLocalCards([]);
    }
    setActiveIndex(0);
    setLightboxOpen(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartXRef.current;
    touchStartXRef.current = null;
    if (startX !== null && items.length > 1) {
      const diff = e.changedTouches[0].clientX - startX;
      if (diff > 45) {
        goPrev();
      } else if (diff < -45) {
        goNext();
      }
    }
    window.setTimeout(() => setIsPaused(false), 1200);
  };

  const handleCarouselKeyDown = (e: React.KeyboardEvent) => {
    if (!hasItems || items.length < 2) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    ingestImageFiles(e.dataTransfer.files);
  };

  const activeItem = hasItems ? items[safeActive] : null;
  const marqueeLoop = [...MARQUEE_TAGS, ...MARQUEE_TAGS];
  const magazineWhatsAppHref = buildWhatsAppUrl(
    STUDIO_CONFIG.whatsappNumber,
    'Hi! I would love to inquire about a custom Collage Magazine (Our Specials) from Smaraṇam.'
  );

  return (
    <section
      id="cards"
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-white text-[#0A0A0C] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Editorial Section Heading */}
        <div className="mx-auto max-w-[740px] text-center">
          <p className="text-[12.5px] font-semibold tracking-[0.08em] uppercase text-[#D94E00]">
            {isMagazineTab ? 'Our Specials · Keepsake Editions' : 'Selected Stationery & Digital Cards'}
          </p>
          <KineticHeading
            key={activeTab}
            text={isMagazineTab ? 'Collage Magazine.' : 'Ceremony Cards Crafted to Keep.'}
            immediate
            className="mt-3 font-display text-[clamp(2rem,4.4vw,3.45rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0A0A0C]"
          />
          <p className="mx-auto mt-3 max-w-[540px] text-[14.5px] sm:text-[15.5px] leading-[1.6] text-zinc-500">
            {isMagazineTab
              ? 'Our signature keepsake edition—curated photo collage magazines crafted for birthdays, anniversaries, weddings, and heartfelt gifting.'
              : 'Explore bespoke invitation cards alongside our signature Collage Magazine specials.'}
          </p>

          {/* Clean 2-Page Switcher inside Cards Section */}
          <div
            role="tablist"
            aria-label="Cards section pages"
            className="mx-auto mt-7 inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-100/90 p-1.5 shadow-[0_6px_22px_-12px_rgba(0,0,0,0.12)]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isMagazineTab}
              onClick={() => switchTab('cards')}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 sm:px-5 text-[13.5px] font-medium whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E00] ${
                !isMagazineTab
                  ? 'bg-[#0A0A0C] text-white shadow-sm'
                  : 'text-zinc-600 hover:text-[#0A0A0C]'
              }`}
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              Ceremony Cards
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isMagazineTab}
              onClick={() => switchTab('magazine')}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 sm:px-5 text-[13.5px] font-medium whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E00] ${
                isMagazineTab
                  ? 'border-[#FF7A1A] bg-gradient-to-r from-[#FF5E00] to-[#FF8C00] font-semibold text-white shadow-[0_10px_24px_-8px_rgba(255,94,0,0.75)]'
                  : specialsHighlighted
                    ? 'border-[#FF8C00]/55 bg-[#FFF4EB] font-semibold text-[#B83D00] shadow-[0_6px_18px_-10px_rgba(255,94,0,0.45)] hover:border-[#FF5E00] hover:bg-[#FFEAD9]'
                    : 'border-transparent text-zinc-600 hover:text-[#0A0A0C]'
              }`}
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Collage Magazine
              <span
                className={`hidden sm:inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] ${
                  isMagazineTab
                    ? 'bg-white/25 text-white'
                    : specialsHighlighted
                      ? 'bg-[#FF5E00] text-white'
                      : 'bg-zinc-200/80 text-zinc-600'
                }`}
              >
                Our Specials
              </span>
            </button>
          </div>
        </div>

        {/* Feature Split Panel (rearranged per active page) */}
        {!isMagazineTab ? (
          <div className="mt-10 grid grid-cols-1 gap-8 rounded-[32px] border border-zinc-200/80 bg-[#FAFAFA] p-5 sm:p-7 lg:grid-cols-12 lg:items-center">
            {/* Left Cosmic Amber Glow Card */}
            <div className="relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-[24px] bg-[#070504] p-6 text-white lg:col-span-4 lg:min-h-[290px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -left-10 h-[280px] w-[300px] rotate-[28deg]"
                style={{
                  background:
                    'radial-gradient(ellipse, rgba(255, 198, 120, 0.55) 0%, rgba(255, 94, 0, 0.42) 38%, rgba(255, 94, 0, 0.08) 70%, transparent 86%)',
                  filter: 'blur(24px)',
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-60"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(255,240,210,0.85) 1px, transparent 1px)',
                  backgroundSize: '34px 34px',
                  backgroundPosition: '8px 12px',
                  maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.9), transparent)',
                  WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.9), transparent)',
                }}
              />
              <div className="relative z-10">
                <p className="text-[11.5px] font-medium tracking-[0.06em] uppercase text-[#FFB36B]">
                  Bespoke Craftsmanship
                </p>
                <p className="mt-2 font-display text-[22px] font-semibold leading-[1.2] tracking-tight text-white">
                  Authentic Ceremony Suites, Ready to Share.
                </p>
              </div>
            </div>

            {/* Right Editorial Copy + Dual-Row Scrolling Floating Ceremony Tags */}
            <div className="flex flex-col justify-center overflow-hidden lg:col-span-8">
              <p className="max-w-[560px] text-[15.5px] sm:text-[17px] leading-[1.65] text-zinc-700">
                Every suite is designed from scratch with culturally authentic motifs, balanced
                typography, and full-frame clarity for both WhatsApp sharing and fine printing.
              </p>
              <p className="mt-2.5 max-w-[520px] text-[14px] leading-[1.6] text-zinc-500">
                We tailor colors, regional scripts, and ceremonial timelines so guests experience
                the warmth of your celebration the moment they open your invite.
              </p>

              <div
                className="marquee-wrapper mt-7 space-y-2.5 overflow-hidden"
                style={{
                  maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
                  WebkitMaskImage:
                    'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
                }}
              >
                <div className="marquee-track items-center gap-2.5" aria-hidden="true">
                  {marqueeLoop.map((tag, idx) => (
                    <span
                      key={`top-${tag}-${idx}`}
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-zinc-200 bg-white px-4 py-2 text-[13px] font-medium text-zinc-800 shadow-[0_4px_14px_-8px_rgba(0,0,0,0.12)]"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#FF6A13]" />
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="marquee-track-reverse items-center gap-2.5" aria-hidden="true">
                  {[...marqueeLoop].reverse().map((tag, idx) => (
                    <span
                      key={`bot-${tag}-${idx}`}
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-zinc-200 bg-white px-4 py-2 text-[13px] font-medium text-zinc-700 shadow-[0_4px_14px_-8px_rgba(0,0,0,0.1)]"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Collage Magazine — Our Specials Feature Split */
          <div className="mt-10 grid grid-cols-1 gap-8 rounded-[32px] border border-[#FF8C00]/25 bg-[#FFF9F4] p-5 sm:p-7 lg:grid-cols-12 lg:items-center">
            {/* Left Signature Specials Card */}
            <div className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[24px] bg-[#080604] p-6 text-white lg:col-span-5 lg:min-h-[300px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-14 -right-12 h-[300px] w-[320px]"
                style={{
                  background:
                    'radial-gradient(ellipse, rgba(255, 198, 120, 0.52) 0%, rgba(255, 94, 0, 0.36) 40%, rgba(255, 94, 0, 0.06) 72%, transparent 86%)',
                  filter: 'blur(26px)',
                }}
              />
              <div className="relative z-10 inline-flex w-fit items-center gap-1.5 rounded-full border border-[#FF9D4D]/40 bg-[#FF5E00]/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FFD09B]">
                <Sparkles className="h-3.5 w-3.5 text-[#FF9D4D]" aria-hidden="true" />
                Our Specials
              </div>
              <div className="relative z-10 mt-8">
                <p className="font-display text-[26px] sm:text-[30px] font-semibold leading-[1.15] tracking-[-0.02em] text-white">
                  Collage Magazine
                </p>
                <p className="mt-2 max-w-[340px] text-[13.5px] leading-[1.6] text-zinc-300">
                  Your memories arranged like a luxury editorial publication—cover to back page.
                </p>
              </div>
            </div>

            {/* Right Editorial Details & Specials Highlights */}
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="max-w-[560px] text-[15.5px] sm:text-[17px] leading-[1.65] text-zinc-800">
                Turn favorite photographs, notes, dates, and inside stories into a custom-designed
                gift magazine made for birthdays, anniversaries, farewells, and weddings.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#FF8C00]/15 bg-white p-4">
                  <p className="font-display text-[14.5px] font-semibold text-[#0A0A0C]">
                    Custom Editorial Layout
                  </p>
                  <p className="mt-1 text-[12.5px] leading-[1.5] text-zinc-500">
                    Hand-composed spreads, cover mastheads, and heartfelt captions.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#FF8C00]/15 bg-white p-4">
                  <p className="font-display text-[14.5px] font-semibold text-[#0A0A0C]">
                    Print &amp; Digital PDF
                  </p>
                  <p className="mt-1 text-[12.5px] leading-[1.5] text-zinc-500">
                    High-resolution pages ready to print or flip through on any phone.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#FF8C00]/15 bg-white p-4">
                  <p className="font-display text-[14.5px] font-semibold text-[#0A0A0C]">
                    Made for Gifting
                  </p>
                  <p className="mt-1 text-[12.5px] leading-[1.5] text-zinc-500">
                    Personalized palettes and storytelling tailored to the recipient.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={magazineWhatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-amber inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[13.5px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E00]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Order a Collage Magazine
                </a>
                <button
                  type="button"
                  onClick={() => switchTab('cards')}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-zinc-200 bg-white px-5 text-[13.5px] font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-[#0A0A0C]"
                >
                  Back to Ceremony Cards
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Hidden local image input (strictly client-side preview for user's own artwork) */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => {
            ingestImageFiles(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
          aria-label={
            isMagazineTab
              ? 'Upload collage magazine page images to preview'
              : 'Upload ceremony card images to preview'
          }
        />

        {/* Spotlight Carousel Stage */}
        {hasItems ? (
          <div
            className="relative mt-14 outline-none"
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label={
              isMagazineTab
                ? 'Collage Magazine spreads carousel'
                : 'Ceremony cards spotlight carousel'
            }
            onKeyDown={handleCarouselKeyDown}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
          >
            <div
              className="relative mx-auto flex h-[430px] sm:h-[520px] md:h-[560px] max-w-[1060px] items-center justify-center touch-pan-y"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {items.map((item, index) => {
                const offset = getSlideOffset(index, safeActive, items.length);
                const isCenter = offset === 0;
                const isPrev = offset === -1;
                const isNext = offset === 1;
                if (!isCenter && !isPrev && !isNext) {
                  return null;
                }

                const translateX = isCenter ? '0%' : isPrev ? '-62%' : '62%';
                const scale = isCenter ? 1 : 0.78;
                const opacity = isCenter ? 1 : 0.42;
                const zIndex = isCenter ? 30 : 10;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (isCenter) {
                        setLightboxOpen(true);
                      } else {
                        setActiveIndex(index);
                      }
                    }}
                    aria-label={isCenter ? `Zoom ${item.title}` : `Show ${item.title}`}
                    className="group absolute flex h-full w-[78%] sm:w-[46%] md:w-[40%] max-w-[410px] items-center justify-center rounded-[28px] bg-[#F7F7F8] p-4 sm:p-5 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E00]"
                    style={{
                      transform: `translate3d(${translateX}, 0, 0) scale(${scale})`,
                      opacity,
                      zIndex,
                      boxShadow: isCenter
                        ? '0 32px 70px -20px rgba(255, 94, 0, 0.28), 0 18px 40px -24px rgba(0, 0, 0, 0.22)'
                        : '0 14px 36px -22px rgba(0, 0, 0, 0.14)',
                      border: isCenter
                        ? '1px solid rgba(255, 94, 0, 0.24)'
                        : '1px solid rgba(10, 10, 12, 0.08)',
                    }}
                  >
                    <img
                      src={item.src}
                      alt={item.alt}
                      referrerPolicy="no-referrer"
                      className="h-full w-full rounded-[18px] object-contain"
                    />
                    {isCenter && (
                      <span className="pointer-events-none absolute right-5 bottom-5 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-[11.5px] font-medium text-white opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100">
                        <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Tap to zoom
                      </span>
                    )}
                  </button>
                );
              })}

              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label={isMagazineTab ? 'Previous magazine page' : 'Previous ceremony card'}
                    className="absolute left-0 sm:left-2 z-40 inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-zinc-200 bg-white/90 text-zinc-900 shadow-lg backdrop-blur-md transition-all hover:border-[#FF5E00]/40 hover:text-[#FF5E00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E00]"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label={isMagazineTab ? 'Next magazine page' : 'Next ceremony card'}
                    className="absolute right-0 sm:right-2 z-40 inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-zinc-200 bg-white/90 text-zinc-900 shadow-lg backdrop-blur-md transition-all hover:border-[#FF5E00]/40 hover:text-[#FF5E00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E00]"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {activeItem && (
              <div className="mt-8 flex flex-col items-center gap-4 text-center">
                <div>
                  <h3 className="font-display text-[19px] font-semibold tracking-tight text-[#0A0A0C]">
                    {activeItem.title}
                  </h3>
                  <p className="mt-1 text-[13px] text-zinc-500">
                    <span>{activeItem.ceremonyType}</span>
                    {activeItem.note && (
                      <>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span>{activeItem.note}</span>
                      </>
                    )}
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {safeActive + 1} / {items.length}
                    </span>
                  </p>
                </div>

                {items.length > 1 && (
                  <div className="flex items-center gap-2" role="tablist" aria-label="Slides">
                    {items.map((item, i) => {
                      const active = i === safeActive;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          aria-label={`View slide ${i + 1}: ${item.title}`}
                          onClick={() => setActiveIndex(i)}
                          className={`h-2.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E00] ${
                            active
                              ? 'w-7 bg-gradient-to-r from-[#FF5E00] to-[#FF8C00]'
                              : 'w-2.5 bg-zinc-300 hover:bg-zinc-400'
                          }`}
                        />
                      );
                    })}
                  </div>
                )}

                {configuredItems.length === 0 && (
                  <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4 text-[13px] font-medium text-zinc-800 transition-colors hover:border-[#FF5E00]/40 hover:bg-white"
                    >
                      <ImagePlus className="h-4 w-4 text-[#FF5E00]" aria-hidden="true" />
                      {isMagazineTab ? 'Add More Pages' : 'Add More Cards'}
                    </button>
                    <button
                      type="button"
                      onClick={clearLocalItems}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-[13px] font-medium text-zinc-500 transition-colors hover:text-zinc-900"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Clear Preview
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* Intentional empty spotlight state — zero fake or stock artwork */
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingOver(true);
            }}
            onDragLeave={() => setIsDraggingOver(false)}
            onDrop={handleDrop}
            className="relative mx-auto mt-14 flex max-w-[980px] items-center justify-center"
          >
            <div
              aria-hidden="true"
              className="hidden md:block absolute left-8 h-[340px] w-[250px] -rotate-3 rounded-[28px] border border-zinc-200/80 bg-zinc-50/70"
            />
            <div
              aria-hidden="true"
              className="hidden md:block absolute right-8 h-[340px] w-[250px] rotate-3 rounded-[28px] border border-zinc-200/80 bg-zinc-50/70"
            />

            <div
              className={`relative z-10 flex w-full max-w-[520px] flex-col items-center rounded-[32px] border px-7 py-14 text-center transition-all duration-300 sm:px-10 sm:py-16 ${
                isDraggingOver
                  ? 'border-[#FF5E00] bg-[#FFF7F2] shadow-[0_28px_70px_-20px_rgba(255,94,0,0.3)]'
                  : 'border-zinc-200 bg-white shadow-[0_28px_70px_-26px_rgba(255,94,0,0.2),0_18px_40px_-26px_rgba(0,0,0,0.12)]'
              }`}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF3EB] text-[#E65500]">
                {isMagazineTab ? (
                  <BookOpen className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <ImagePlus className="h-6 w-6" aria-hidden="true" />
                )}
              </div>
              <h3 className="mt-5 font-display text-[22px] font-semibold tracking-tight text-[#0A0A0C]">
                {isMagazineTab
                  ? 'Your Collage Magazine Pages Belong Here'
                  : 'Your Ceremony Cards Belong Here'}
              </h3>
              <p className="mt-2.5 max-w-[380px] text-[14.5px] leading-[1.6] text-zinc-600">
                {isMagazineTab ? (
                  <>
                    No placeholder spreads are shown. Drop your real Collage Magazine covers and
                    pages here to preview the carousel and zoom lightbox—or plug paths into{' '}
                    <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-[12.5px] text-zinc-800">
                      STUDIO_MAGAZINES
                    </code>
                    .
                  </>
                ) : (
                  <>
                    No placeholder or stock artwork is shown. Drop your real invitation designs
                    here to preview the animated spotlight carousel, swipe gestures, and zoom
                    lightbox live—or plug file paths into{' '}
                    <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-[12.5px] text-zinc-800">
                      src/data/studioConfig.ts
                    </code>
                    .
                  </>
                )}
              </p>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-amber mt-7 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[14px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E00]"
              >
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                {isMagazineTab ? 'Preview Magazine Pages' : 'Preview Your Card Images'}
              </button>
              <p className="mt-3 text-[12.5px] text-zinc-500">
                PNG, JPG, or WebP · Stays privately in your browser
              </p>
            </div>
          </div>
        )}
        {/* Signature Obsidian Spotlight Banner for Our Specials (visible on Ceremony Cards tab) */}
        {!isMagazineTab && (
          <div
            className={`relative mt-20 overflow-hidden rounded-[32px] border bg-[#070504] px-6 py-10 text-white transition-all duration-300 sm:px-10 sm:py-12 ${
              specialsHighlighted
                ? 'border-[#FF8C00]/45 shadow-[0_32px_80px_-28px_rgba(255,94,0,0.4)]'
                : 'border-zinc-200/20 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.35)]'
            }`}
          >
            {specialsHighlighted && (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-16 h-[380px] w-[420px] rounded-full opacity-90"
                  style={{
                    background:
                      'radial-gradient(ellipse, rgba(255, 198, 120, 0.42) 0%, rgba(255, 94, 0, 0.34) 38%, rgba(255, 94, 0, 0.08) 68%, transparent 82%)',
                    filter: 'blur(34px)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-24 -left-16 h-[280px] w-[320px] rounded-full opacity-70"
                  style={{
                    background:
                      'radial-gradient(ellipse, rgba(255, 110, 0, 0.28) 0%, transparent 72%)',
                    filter: 'blur(30px)',
                  }}
                />
              </>
            )}

            <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-[600px]">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${
                    specialsHighlighted
                      ? 'border-[#FF9D4D]/45 bg-[#FF5E00]/20 text-[#FFD4A3]'
                      : 'border-white/15 bg-white/[0.06] text-zinc-300'
                  }`}
                >
                  <Sparkles
                    className={`h-3.5 w-3.5 ${specialsHighlighted ? 'text-[#FF9D4D]' : 'text-zinc-400'}`}
                    aria-hidden="true"
                  />
                  Our Specials · Signature Keepsake
                </span>
                <h3 className="mt-4 font-display text-[clamp(1.85rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-white">
                  Gift Collage{' '}
                  <span
                    className={
                      specialsHighlighted
                        ? 'bg-gradient-to-r from-[#FFF2DA] via-[#FFB36B] to-[#FF6A13] bg-clip-text text-transparent'
                        : 'text-white'
                    }
                  >
                    Magazines
                  </span>
                </h3>
                <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.6] text-zinc-300">
                  Our most-loved keepsake creation—turn treasured photos, heartfelt notes, and
                  milestones into a luxury editorial magazine designed for gifting, birthdays,
                  anniversaries, and weddings.
                </p>
                <p
                  className={`mt-4 text-[12.5px] font-medium tracking-[0.04em] ${
                    specialsHighlighted ? 'text-[#FFB36B]/90' : 'text-zinc-400'
                  }`}
                >
                  Hand-Composed Spreads · Print &amp; Digital PDF · Made for Gifting
                </p>
              </div>

              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    switchTab('magazine');
                    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className={`inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full px-7 py-3 text-[14.5px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    specialsHighlighted
                      ? 'btn-amber'
                      : 'bg-white text-[#0A0A0C] hover:bg-zinc-100'
                  }`}
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Explore Collage Magazine
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a
                  href={magazineWhatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-glass-dark inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[13.5px] font-medium whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00]"
                >
                  <MessageCircle className="h-4 w-4 text-[#FF8C00]" aria-hidden="true" />
                  Order via WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Smooth horizontally scrolling Marquee Strip */}
      <div className="marquee-wrapper mt-20 border-y border-zinc-200/80 bg-[#FAFAFA] py-5 overflow-hidden">
        <div className="marquee-track items-center gap-8" aria-hidden="true">
          {marqueeLoop.map((tag, idx) => (
            <span
              key={`${tag}-${idx}`}
              className="inline-flex items-center gap-8 whitespace-nowrap font-display text-[15px] sm:text-[16px] font-medium tracking-[-0.01em] text-zinc-700"
            >
              <span>{tag}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF6A13]" />
            </span>
          ))}
        </div>
      </div>

      {/* Full-Screen Dark Frosted Lightbox */}
      {lightboxOpen && activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Zoomed view of ${activeItem.title}`}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4 sm:p-8 backdrop-blur-xl"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close preview"
            className="absolute top-5 right-5 z-20 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous slide in lightbox"
                className="absolute left-3 sm:left-6 z-20 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next slide in lightbox"
                className="absolute right-3 sm:right-6 z-20 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          )}

          <div
            className="relative flex max-h-[86vh] max-w-[92vw] flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeItem.src}
              alt={activeItem.alt}
              referrerPolicy="no-referrer"
              className="max-h-[76vh] max-w-[88vw] rounded-2xl object-contain shadow-2xl"
            />
            <div className="text-center">
              <p className="font-display text-[17px] font-semibold text-white">
                {activeItem.title}
              </p>
              <p className="mt-0.5 text-[13px] text-zinc-400">
                {activeItem.ceremonyType} · {safeActive + 1} of {items.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
