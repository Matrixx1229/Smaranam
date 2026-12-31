import React from 'react';
import { Instagram, Mail, MessageCircle } from 'lucide-react';
import { STUDIO_CONFIG } from '../data/studioConfig';
import { buildWhatsAppUrl } from '../utils/portfolio';
import { StudioLogo } from './StudioLogo';

const EMBERS = [
  { left: '8%', bottom: '18%', size: 3, dur: '10s', delay: '0s', drift: '14px' },
  { left: '19%', bottom: '10%', size: 2, dur: '12s', delay: '2s', drift: '-12px' },
  { left: '34%', bottom: '22%', size: 2.5, dur: '9s', delay: '1.2s', drift: '10px' },
  { left: '49%', bottom: '12%', size: 3, dur: '11s', delay: '3.4s', drift: '-16px' },
  { left: '63%', bottom: '20%', size: 2, dur: '13s', delay: '0.8s', drift: '12px' },
  { left: '78%', bottom: '14%', size: 2.5, dur: '10.5s', delay: '2.5s', drift: '-10px' },
  { left: '91%', bottom: '24%', size: 2, dur: '11.5s', delay: '4s', drift: '15px' },
];

export const Footer: React.FC = () => {
  const whatsappUrl = buildWhatsAppUrl(
    STUDIO_CONFIG.whatsappNumber,
    STUDIO_CONFIG.defaultWhatsAppMessage
  );
  const instagramUrl = `https://instagram.com/${STUDIO_CONFIG.instagramHandle.replace(/^@/, '')}`;
  const mailUrl = `mailto:${STUDIO_CONFIG.email}`;

  const handleJump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <footer className="relative overflow-hidden border-t border-white/10 bg-[#050505] pt-14 pb-16 text-zinc-400">
        {/* Ultra-subtle floating warm ember/star particles */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {EMBERS.map((ember, idx) => (
            <span
              key={idx}
              className="ember-dot absolute rounded-full bg-[#FFB36B]/70"
              style={
                {
                  left: ember.left,
                  bottom: ember.bottom,
                  width: `${ember.size}px`,
                  height: `${ember.size}px`,
                  '--ember-dur': ember.dur,
                  '--ember-delay': ember.delay,
                  '--ember-drift': ember.drift,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        <div className="relative z-10 mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-8 px-5 sm:px-8 md:flex-row">
          <div className="flex flex-col items-center gap-2 md:items-start">
            <StudioLogo size="sm" />
            <p className="text-[12.5px] text-zinc-500">{STUDIO_CONFIG.locationLine}</p>
          </div>

          <nav aria-label="Footer" className="flex items-center gap-7 text-[13.5px]">
            <a
              href="#cards"
              onClick={(e) => handleJump(e, 'cards')}
              className="transition-colors hover:text-white"
            >
              Cards
            </a>
            <a
              href="#video"
              onClick={(e) => handleJump(e, 'video')}
              className="transition-colors hover:text-white"
            >
              Video
            </a>
            <a
              href="#about-us"
              onClick={(e) => handleJump(e, 'about-us')}
              className="transition-colors hover:text-white"
            >
              About Us
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-300 transition-colors hover:border-[#FF8C00]/50 hover:text-white"
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={mailUrl}
              aria-label="Email studio"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-300 transition-colors hover:border-[#FF8C00]/50 hover:text-white"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-300 transition-colors hover:border-[#FF8C00]/50 hover:text-white"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="relative z-10 mx-auto mt-10 max-w-[1200px] border-t border-white/[0.07] px-5 pt-6 text-center text-[12px] text-zinc-500 sm:px-8">
          © {new Date().getFullYear()} {STUDIO_CONFIG.studioName}. All rights reserved.
        </div>
      </footer>

      {/* Mobile-only Floating WhatsApp Pill Button (keeps mobile sticky total well under 15%) */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="btn-amber fixed right-4 bottom-4 z-40 inline-flex md:hidden min-h-[46px] items-center gap-2 rounded-full px-4 text-[13px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        <span>WhatsApp</span>
      </a>
    </>
  );
};
