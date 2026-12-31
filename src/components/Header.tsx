import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { STUDIO_CONFIG } from '../data/studioConfig';
import { buildWhatsAppUrl, NavSectionId, resolveActiveSection } from '../utils/portfolio';
import { StudioLogo } from './StudioLogo';

const NAV_LINKS: Array<{ id: NavSectionId; label: string; href: string }> = [
  { id: 'cards', label: 'Cards', href: '#cards' },
  { id: 'video', label: 'Video', href: '#video' },
  { id: 'about-us', label: 'About Us', href: '#about-us' },
];

export const Header: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<NavSectionId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const bookUrl = buildWhatsAppUrl(
    STUDIO_CONFIG.whatsappNumber,
    STUDIO_CONFIG.defaultWhatsAppMessage
  );

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 90);

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollProgress(Math.min(1, Math.max(0, y / maxScroll)));

      const offsets = NAV_LINKS.map((link) => {
        const el = document.getElementById(link.id);
        return {
          id: link.id,
          top: el ? el.getBoundingClientRect().top + window.scrollY : Number.MAX_SAFE_INTEGER,
        };
      });

      setActiveSection(resolveActiveSection(y, offsets, 240));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 flex justify-center transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        scrolled ? 'px-4 pt-3 sm:pt-4' : 'px-5 pt-4 sm:px-8 sm:pt-5'
      }`}
    >
      {/* Ultra-thin amber scroll progress hairline across very top edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[2px] z-[60] bg-transparent"
      >
        <div
          className="h-full origin-left bg-gradient-to-r from-[#FF5E00] via-[#FF9D4D] to-[#FFF0D4] transition-transform duration-100 ease-out"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <div
        className={`relative flex w-full items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] gap-4 sm:gap-8 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          scrolled
            ? 'max-w-[760px] rounded-full px-3.5 py-2 sm:px-4 pill-nav-glass'
            : 'max-w-[1200px] rounded-full px-2 py-2 bg-transparent border border-transparent'
        }`}
      >
        {/* Zone 1: Brand mark */}
        <a
          href="#hero"
          onClick={(e) => handleNavClick(e, '#hero')}
          className="justify-self-start rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00] whitespace-nowrap shrink-0"
          aria-label={`${STUDIO_CONFIG.studioName} home`}
        >
          <StudioLogo size="sm" />
        </a>

        {/* Zone 2: Strictly 3 centered nav links (Desktop) */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className={`relative py-1 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00] rounded-sm ${
                  isActive ? 'text-white' : 'text-zinc-300 hover:text-white'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full bg-gradient-to-r from-[#FF5E00] to-[#FF8C00] transition-transform duration-200 origin-center ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary CTA + Mobile toggle */}
        <div className="flex items-center gap-2 shrink-0 md:justify-self-end">
          <a
            href={bookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-amber hidden md:inline-flex items-center justify-center rounded-full px-5 py-2 text-[13px] font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            Book Now
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/8 text-white backdrop-blur-md transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Dropdown Panel inside floating bar */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-panel"
            className="absolute inset-x-0 top-[calc(100%+10px)] md:hidden rounded-3xl p-4 pill-nav-glass"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className={`flex min-h-[44px] items-center justify-between rounded-2xl px-4 text-[15px] font-medium transition-colors ${
                      isActive
                        ? 'bg-white/10 text-white'
                        : 'text-zinc-200 hover:bg-white/6 hover:text-white'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#FF8C00]"
                      />
                    )}
                  </a>
                );
              })}
              <div className="mt-2 pt-2 border-t border-white/10">
                <a
                  href={bookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-amber flex min-h-[46px] w-full items-center justify-center rounded-full px-5 text-[14px] font-semibold"
                >
                  Book Now
                </a>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};
