import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Globe,
  MessageCircle,
  Music,
  Palette,
  Printer,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { STUDIO_CONFIG } from '../data/studioConfig';
import { buildWhatsAppUrl, formatConceptMessage } from '../utils/portfolio';
import { KineticHeading } from './KineticHeading';
import { ScrollReveal } from './ScrollReveal';

/* ============================================================================
 * 1. Interactive Multi-Script Typography Samples for Bento Widget
 * ============================================================================ */
const SCRIPT_SAMPLES = [
  { id: 'en', label: 'English', greeting: 'With Love & Joy', note: 'Editorial Serif & Modern Sans' },
  { id: 'hi', label: 'हिंदी', greeting: 'सादर आमंत्रण', note: 'Devanagari Calligraphic Pairing' },
  { id: 'mr', label: 'मराठी', greeting: 'शुभ विवाह सोहळा', note: 'Authentic Marathi Letterforms' },
  { id: 'gu', label: 'ગુજરાતી', greeting: 'શુભ લગ્ન', note: 'Balanced Gujarati Display' },
  { id: 'ta', label: 'தமிழ்', greeting: 'அன்புடன் அழைக்கிறோம்', note: 'Graceful Tamil Script' },
  { id: 'bn', label: 'বাংলা', greeting: 'শুভ বিবাহ', note: 'Refined Bengali Typography' },
] as const;

/* ============================================================================
 * 2. Interactive Concept Builder Options (Matches 0:23–0:26 white playground)
 * ============================================================================ */
const CONCEPT_CEREMONIES = ['Wedding', 'Engagement', 'Haldi & Mehendi', 'Housewarming', 'Save the Date'];
const CONCEPT_SCRIPTS = ['English', 'Bilingual (English + Regional)', 'Pure Regional Script'];
const CONCEPT_MOODS = [
  {
    id: 'obsidian',
    label: 'Obsidian & Amber',
    swatches: ['#09090B', '#FF5E00', '#F5D6B2'],
    vibe: 'Dramatic nightfall glow, warm gold typography, cinematic lighting.',
    format: 'Complete Suite (Card + 9:16 Video)',
  },
  {
    id: 'ivory',
    label: 'Ivory Editorial',
    swatches: ['#FAF8F4', '#262320', '#C99B62'],
    vibe: 'Airy fine-art minimalism with restrained serif crests and tactile whitespace.',
    format: 'Authentic Ceremony Card + Print PDF',
  },
  {
    id: 'marigold',
    label: 'Festive Marigold',
    swatches: ['#FFF2DE', '#D9480F', '#F4A21D'],
    vibe: 'Warm sunlit energy, joyful motion pacing, traditional celebratory motifs.',
    format: 'Animated 9:16 Video Invite',
  },
  {
    id: 'heritage',
    label: 'Heritage Crimson',
    swatches: ['#2A0A0D', '#B81D3A', '#E8C07D'],
    vibe: 'Classic ceremonial grandeur honoring timeless family traditions.',
    format: 'Complete Suite (Multi-Page + Reel)',
  },
] as const;

/* ============================================================================
 * 3. Dotted Rotating Amber Globe Canvas (Matches 0:18–0:22 of reference video)
 * ============================================================================ */
const DottedAmberGlobe: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let isVisible = true;
    let rotation = 0.4;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    // Precompute latitude/longitude sphere dots (crisp organic continent pattern)
    const dots: Array<{ lat: number; lon: number; accent: boolean }> = [];
    const rows = 32;
    for (let r = 1; r < rows; r++) {
      const lat = ((r / rows) - 0.5) * Math.PI * 0.94;
      const ringCount = Math.max(12, Math.round(Math.cos(lat) * 80));
      for (let c = 0; c < ringCount; c++) {
        const lon = (c / ringCount) * Math.PI * 2;
        const wave =
          Math.sin(lat * 2.7 + 0.5) * Math.cos(lon * 2.2 - 0.3) +
          0.45 * Math.sin(lon * 4.1 + lat * 3.1);
        if (wave > -0.22) {
          dots.push({ lat, lon, accent: wave > 0.62 });
        }
      }
    }

    const render = () => {
      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      if (w > 0 && h > 0) {
        ctx.clearRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h * 0.78;
        const radius = Math.min(w * 0.42, h * 0.7);

        // Smooth full-circle outer amber atmosphere halo (no hard cutoff edges)
        const rimGrad = ctx.createRadialGradient(
          cx,
          cy,
          radius * 0.84,
          cx,
          cy,
          radius * 1.18
        );
        rimGrad.addColorStop(0, 'rgba(255, 110, 0, 0)');
        rimGrad.addColorStop(0.38, 'rgba(255, 110, 8, 0.55)');
        rimGrad.addColorStop(0.54, 'rgba(255, 224, 175, 0.62)');
        rimGrad.addColorStop(0.76, 'rgba(255, 94, 0, 0.22)');
        rimGrad.addColorStop(1, 'rgba(255, 94, 0, 0)');
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
        ctx.fillStyle = rimGrad;
        ctx.fill();

        // Deep glowing sphere body
        const sphereGrad = ctx.createRadialGradient(
          cx,
          cy - radius * 0.32,
          radius * 0.12,
          cx,
          cy,
          radius
        );
        sphereGrad.addColorStop(0, '#1B110B');
        sphereGrad.addColorStop(0.68, '#090605');
        sphereGrad.addColorStop(1, '#050505');
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fillStyle = sphereGrad;
        ctx.fill();

        // Project dots
        const cosR = Math.cos(rotation);
        const sinR = Math.sin(rotation);
        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];
          const cosLat = Math.cos(d.lat);
          const x = cosLat * Math.sin(d.lon);
          const y = Math.sin(d.lat);
          const z = cosLat * Math.cos(d.lon);

          const rx = x * cosR - z * sinR;
          const rz = x * sinR + z * cosR;
          if (rz < 0.02) continue;

          const px = cx + rx * radius * 0.96;
          const py = cy - y * radius * 0.96;
          const depthAlpha = Math.min(1, rz * 1.15);
          const size = d.accent ? 2.2 * (0.65 + rz * 0.45) : 1.5 * (0.55 + rz * 0.45);

          ctx.beginPath();
          ctx.arc(px, py, size, 0, Math.PI * 2);
          ctx.fillStyle = d.accent
            ? `rgba(255, 152, 64, ${0.42 + depthAlpha * 0.55})`
            : `rgba(255, 240, 220, ${0.16 + depthAlpha * 0.62})`;
          ctx.fill();
        }
      }

      if (!prefersReduced && isVisible) {
        rotation += 0.0032;
      }
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="amber-globe-canvas"
      aria-label="Animated dotted globe illustrating worldwide digital delivery"
      className="h-[340px] w-full sm:h-[430px]"
    />
  );
};

/* Helper for subtle mouse-follow spotlight inside Bento Cards */
const handleBentoMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
};

export const CraftWidgets: React.FC = () => {
  const [selectedScriptId, setSelectedScriptId] = useState<string>('hi');
  const [conceptCeremony, setConceptCeremony] = useState<string>('Wedding');
  const [conceptScript, setConceptScript] = useState<string>('Bilingual (English + Regional)');
  const [conceptMoodId, setConceptMoodId] = useState<string>('obsidian');

  const activeScript =
    SCRIPT_SAMPLES.find((s) => s.id === selectedScriptId) ?? SCRIPT_SAMPLES[0];
  const activeMood =
    CONCEPT_MOODS.find((m) => m.id === conceptMoodId) ?? CONCEPT_MOODS[0];

  const conceptWhatsAppUrl = buildWhatsAppUrl(
    STUDIO_CONFIG.whatsappNumber,
    formatConceptMessage({
      ceremony: conceptCeremony,
      script: conceptScript,
      mood: activeMood.label,
      format: activeMood.format,
    })
  );

  return (
    <>
      {/* 1. OBSIDIAN BENTO CRAFT & SPECS GRID (Matches 0:11–0:17 of reference video) */}
      <section className="relative w-full overflow-hidden bg-[#050505] py-24 sm:py-32 text-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="mx-auto max-w-[680px] text-center">
            <p className="text-[12.5px] font-semibold tracking-[0.08em] uppercase text-[#FF9D4D]">
              Crafted for Every Screen &amp; Press
            </p>
            <KineticHeading
              text="Elevate Every Celebration Detail."
              className="mt-3 font-display text-[clamp(2rem,4.4vw,3.45rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-white"
            />
            <p className="mt-4 text-[15.5px] leading-[1.65] text-zinc-400">
              Thoughtful tooling behind every bespoke suite—from razor-sharp WhatsApp
              compression and print bleeds to native regional script typography.
            </p>
          </div>

          {/* Row 1: Two Wide Asymmetric Bento Cards (Matches 0:13) */}
          <div className="mt-14 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <ScrollReveal className="lg:col-span-7">
              <div
                onMouseMove={handleBentoMouseMove}
                className="bento-card flex h-full min-h-[270px] flex-col justify-between rounded-[28px] p-7 sm:p-8"
              >
                <div className="relative z-10">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5E00]/15 text-[#FFB36B]">
                    <Palette className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-[22px] font-semibold tracking-tight text-white">
                    Native Multi-Script Typography
                  </h3>
                  <p className="mt-2 max-w-[460px] text-[14.5px] leading-[1.6] text-zinc-400">
                    Tap any script below to preview how regional languages sit with refined,
                    authentic hierarchy inside your invitation.
                  </p>
                </div>

                {/* Interactive Live Script Switcher Widget */}
                <div className="relative z-10 mt-6 rounded-2xl border border-white/10 bg-black/45 p-4">
                  <div className="flex flex-wrap gap-2">
                    {SCRIPT_SAMPLES.map((sample) => {
                      const active = sample.id === selectedScriptId;
                      return (
                        <button
                          key={sample.id}
                          type="button"
                          onClick={() => setSelectedScriptId(sample.id)}
                          aria-pressed={active}
                          className={`min-h-[36px] rounded-full px-3.5 text-[12.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00] ${
                            active
                              ? 'bg-gradient-to-r from-[#FF5E00] to-[#FF8C00] text-white'
                              : 'bg-white/[0.06] text-zinc-300 hover:bg-white/[0.12]'
                          }`}
                        >
                          {sample.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-4 flex flex-col justify-between gap-1 border-t border-white/10 pt-4 sm:flex-row sm:items-end">
                    <p className="font-serif-accent text-[28px] sm:text-[32px] font-semibold leading-none text-[#FFF2DE]">
                      {activeScript.greeting}
                    </p>
                    <p className="text-[12px] text-zinc-400">{activeScript.note}</p>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={100} className="lg:col-span-5">
              <div
                onMouseMove={handleBentoMouseMove}
                className="bento-card flex h-full min-h-[270px] flex-col justify-between rounded-[28px] p-7 sm:p-8"
              >
                <div className="relative z-10">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-[#FFB36B]">
                    <Music className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-[22px] font-semibold tracking-tight text-white">
                    Sound &amp; Motion Pacing
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-[1.6] text-zinc-400">
                    Every transition in your 9:16 video invite is timed gently to your chosen
                    song, shehnai, or acoustic instrumental beat.
                  </p>
                </div>

                {/* Live Animated Equalizer Widget */}
                <div
                  aria-hidden="true"
                  className="relative z-10 mt-6 flex h-20 items-end justify-between gap-1.5 rounded-2xl border border-white/10 bg-black/45 px-5 py-4"
                >
                  {[0.45, 0.85, 0.62, 1, 0.55, 0.9, 0.7, 0.4, 0.92, 0.6, 0.8, 0.5, 0.75, 0.45].map(
                    (h, idx) => (
                      <span
                        key={idx}
                        className="eq-bar w-full rounded-full bg-gradient-to-t from-[#FF5E00] via-[#FF9D4D] to-[#FFF0D4]"
                        style={{
                          height: `${Math.round(h * 100)}%`,
                          animationDelay: `${idx * -0.14}s`,
                          animationDuration: `${1.15 + (idx % 4) * 0.22}s`,
                        }}
                      />
                    )
                  )}
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Row 2: Three Compact Bento Cards (Matches 0:16) */}
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            <ScrollReveal delay={60}>
              <div
                onMouseMove={handleBentoMouseMove}
                className="bento-card flex h-full flex-col justify-between rounded-[26px] p-6"
              >
                <div className="relative z-10">
                  <Smartphone className="h-5 w-5 text-[#FF9D4D]" aria-hidden="true" />
                  <h3 className="mt-3.5 font-display text-[18px] font-semibold text-white">
                    Zero-Blur WhatsApp Exports
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-zinc-400">
                    Optimized bitrate and crisp dimensions so forwarded invites stay sharp on
                    every phone screen.
                  </p>
                </div>
                <p className="relative z-10 mt-5 text-[12px] font-medium text-zinc-300 tabular-nums">
                  1080 × 1920 · 60fps MP4 · PNG
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={120}>
              <div
                onMouseMove={handleBentoMouseMove}
                className="bento-card flex h-full flex-col justify-between rounded-[26px] p-6"
              >
                <div className="relative z-10">
                  <Printer className="h-5 w-5 text-[#FF9D4D]" aria-hidden="true" />
                  <h3 className="mt-3.5 font-display text-[18px] font-semibold text-white">
                    Print-Press Precision
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-zinc-400">
                    Card commissions include press-ready CMYK PDF masters with bleed and trim
                    marks for local printers.
                  </p>
                </div>
                <p className="relative z-10 mt-5 text-[12px] font-medium text-zinc-300 tabular-nums">
                  300 DPI · CMYK · Bleed Ready
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={180}>
              <div
                onMouseMove={handleBentoMouseMove}
                className="bento-card flex h-full flex-col justify-between rounded-[26px] p-6"
              >
                <div className="relative z-10">
                  <ShieldCheck className="h-5 w-5 text-[#FF9D4D]" aria-hidden="true" />
                  <h3 className="mt-3.5 font-display text-[18px] font-semibold text-white">
                    3 Guided Revision Rounds
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-zinc-400">
                    Review drafts calmly with family and refine dates, names, colors, or
                    timing before final export.
                  </p>
                </div>
                <div className="relative z-10 mt-5 flex items-center gap-2 text-[12px] font-medium text-zinc-300">
                  <span className="inline-flex items-center gap-1">
                    <Check className="h-3.5 w-3.5 text-[#FF8C00]" aria-hidden="true" /> Draft
                  </span>
                  <span className="text-zinc-600">→</span>
                  <span>Refine</span>
                  <span className="text-zinc-600">→</span>
                  <span>Deliver</span>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 2. WORLDWIDE DOTTED AMBER GLOBE SECTION (Matches 0:18–0:22 of reference video) */}
      <section className="relative w-full overflow-hidden border-t border-white/[0.06] bg-[#050505] pt-24 pb-6 text-white">
        <div className="mx-auto max-w-[1000px] px-5 text-center sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1 text-[12px] font-medium text-zinc-300">
            <Globe className="h-3.5 w-3.5 text-[#FF9D4D]" aria-hidden="true" />
            Worldwide Digital Delivery
          </div>
          <KineticHeading
            text="Inviting Loved Ones Across Every Time Zone."
            className="mt-4 font-display text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-white"
          />
          <p className="mx-auto mt-4 max-w-[580px] text-[15.5px] leading-[1.65] text-zinc-400">
            Whether family gathers across cities or continents, our bespoke digital cards and
            video reels arrive instantly on WhatsApp, ready to cherish and forward.
          </p>
        </div>

        <div className="relative mx-auto mt-4 max-w-[1100px] px-2">
          <DottedAmberGlobe />
          {/* Soft floor fade blending bottom of globe cleanly into white transition */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#050505] to-transparent"
          />
        </div>
      </section>

      {/* 3. INTERACTIVE INVITATION CONCEPT BUILDER WIDGET (Matches 0:23–0:26 crisp white playground) */}
      <section className="w-full bg-white py-20 sm:py-28 text-[#0A0A0C]">
        <div className="mx-auto max-w-[1100px] px-5 sm:px-8">
          <div className="mx-auto max-w-[660px] text-center">
            <p className="text-[12.5px] font-semibold tracking-[0.08em] uppercase text-[#D94E00]">
              Interactive Preview
            </p>
            <KineticHeading
              text="Shape Your Invitation Direction."
              className="mt-3 font-display text-[clamp(2rem,4.2vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0A0A0C]"
            />
            <p className="mt-4 text-[15.5px] leading-[1.65] text-zinc-600">
              Select your celebration, preferred script, and visual mood to preview a tailored
              starting brief—then send it straight to WhatsApp.
            </p>
          </div>

          <ScrollReveal className="mt-12">
            <div className="overflow-hidden rounded-[32px] border border-zinc-200 bg-[#FAFAFA] p-6 shadow-[0_28px_70px_-34px_rgba(0,0,0,0.16)] sm:p-9">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
                {/* Left Controls */}
                <div className="space-y-6 lg:col-span-7">
                  <div>
                    <p className="text-[12.5px] font-semibold text-zinc-500">
                      01. Celebration Type
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {CONCEPT_CEREMONIES.map((item) => {
                        const active = item === conceptCeremony;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setConceptCeremony(item)}
                            aria-pressed={active}
                            className={`min-h-[40px] rounded-full px-4 text-[13.5px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E00] ${
                              active
                                ? 'bg-[#0A0A0C] text-white shadow-sm'
                                : 'border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-[12.5px] font-semibold text-zinc-500">
                      02. Script Preference
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {CONCEPT_SCRIPTS.map((item) => {
                        const active = item === conceptScript;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setConceptScript(item)}
                            aria-pressed={active}
                            className={`min-h-[40px] rounded-full px-4 text-[13.5px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E00] ${
                              active
                                ? 'bg-[#0A0A0C] text-white shadow-sm'
                                : 'border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-[12.5px] font-semibold text-zinc-500">
                      03. Visual Mood &amp; Palette
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {CONCEPT_MOODS.map((mood) => {
                        const active = mood.id === conceptMoodId;
                        return (
                          <button
                            key={mood.id}
                            type="button"
                            onClick={() => setConceptMoodId(mood.id)}
                            aria-pressed={active}
                            className={`flex min-h-[52px] items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E00] ${
                              active
                                ? 'border-[#FF5E00] bg-white shadow-[0_8px_22px_-12px_rgba(255,94,0,0.4)]'
                                : 'border-zinc-200 bg-white/70 hover:border-zinc-300 hover:bg-white'
                            }`}
                          >
                            <span className="font-display text-[14px] font-semibold text-[#0A0A0C]">
                              {mood.label}
                            </span>
                            <span className="flex shrink-0 -space-x-1.5" aria-hidden="true">
                              {mood.swatches.map((hex) => (
                                <span
                                  key={hex}
                                  className="h-5 w-5 rounded-full ring-2 ring-white"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right Live Brief Output Card */}
                <div className="flex flex-col justify-between rounded-[24px] border border-zinc-200 bg-white p-6 shadow-sm lg:col-span-5 sm:p-7">
                  <div>
                    <div className="flex items-center gap-2 text-[12px] font-semibold text-[#D94E00]">
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>Tailored Studio Brief</span>
                    </div>

                    <h3 className="mt-3 font-display text-[22px] font-semibold tracking-tight text-[#0A0A0C]">
                      {conceptCeremony} · {activeMood.label}
                    </h3>

                    <p className="mt-2.5 text-[14px] leading-[1.6] text-zinc-600">
                      {activeMood.vibe}
                    </p>

                    <div className="mt-5 flex items-center gap-2">
                      {activeMood.swatches.map((hex) => (
                        <div key={hex} className="flex flex-col items-start gap-1">
                          <span
                            className="h-9 w-12 rounded-xl border border-black/10"
                            style={{ backgroundColor: hex }}
                          />
                          <span className="text-[10.5px] font-medium text-zinc-500 tabular-nums">
                            {hex}
                          </span>
                        </div>
                      ))}
                    </div>

                    <dl className="mt-5 space-y-2 border-t border-zinc-100 pt-4 text-[13.5px]">
                      <div className="flex justify-between gap-3">
                        <dt className="text-zinc-500">Script</dt>
                        <dd className="font-medium text-zinc-900 text-right">{conceptScript}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-zinc-500">Suggested</dt>
                        <dd className="font-medium text-zinc-900 text-right">{activeMood.format}</dd>
                      </div>
                    </dl>
                  </div>

                  <a
                    href={conceptWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-amber mt-6 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-5 text-[13.5px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5E00]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Send Concept on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
};
