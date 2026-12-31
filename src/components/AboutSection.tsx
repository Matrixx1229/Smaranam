import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  Home,
  Instagram,
  Mail,
  MessageCircle,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  CEREMONY_TYPES,
  FAQ_ITEMS,
  OCCASIONS,
  PACKAGES,
  SERVICE_OPTIONS,
  STUDIO_CONFIG,
} from '../data/studioConfig';
import {
  buildWhatsAppUrl,
  formatInquiryMessage,
  InquiryFormValues,
  validateInquiryForm,
} from '../utils/portfolio';
import { KineticHeading } from './KineticHeading';

const OccasionIcon: React.FC<{ id: string }> = ({ id }) => {
  if (id === 'weddings') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <circle cx="9.5" cy="13.5" r="5.5" />
        <circle cx="14.5" cy="10.5" r="5.5" />
      </svg>
    );
  }
  if (id === 'engagements') {
    return <Sparkles className="h-5 w-5" aria-hidden="true" />;
  }
  return <Home className="h-5 w-5" aria-hidden="true" />;
};

const INITIAL_FORM: InquiryFormValues = {
  name: '',
  ceremonyType: '',
  eventDate: '',
  serviceNeeded: 'Complete Suite (Card + Video Invite)',
  notes: '',
};

export const AboutSection: React.FC = () => {
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);
  const [formOpen, setFormOpen] = useState(false);
  const [formValues, setFormValues] = useState<InquiryFormValues>(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof InquiryFormValues, string>>
  >({});
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  const directWhatsAppUrl = buildWhatsAppUrl(
    STUDIO_CONFIG.whatsappNumber,
    STUDIO_CONFIG.defaultWhatsAppMessage
  );

  const instagramUrl = `https://instagram.com/${STUDIO_CONFIG.instagramHandle.replace(/^@/, '')}`;
  const mailUrl = `mailto:${STUDIO_CONFIG.email}`;

  const handleFieldChange = (field: keyof InquiryFormValues, value: string) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submittedUrl) {
      setSubmittedUrl(null);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateInquiryForm(formValues);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      setSubmittedUrl(null);
      return;
    }

    const message = formatInquiryMessage(formValues);
    const url = buildWhatsAppUrl(STUDIO_CONFIG.whatsappNumber, message);
    setFormErrors({});
    setSubmittedUrl(url);
  };

  return (
    <div id="about-us" className="w-full">
      {/* PART A — About & Occasions (Crisp White Editorial Section) */}
      <section className="w-full bg-white py-20 sm:py-28 text-[#0A0A0C]">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-[12.5px] font-semibold tracking-[0.08em] uppercase text-[#D94E00]">
                About the Studio
              </p>
              <KineticHeading
                text="Crafted with Soul, Not Generic Templates."
                className="mt-3 font-display text-[clamp(2rem,4.2vw,3.3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#0A0A0C]"
              />
            </div>
            <div className="lg:col-span-5">
              <p className="text-[15.5px] sm:text-[16.5px] leading-[1.7] text-zinc-600">
                {STUDIO_CONFIG.studioName} is an independent creative studio dedicated to
                meaningful celebrations. Every invitation begins with your family’s rituals,
                palette, and preferred scripts—composed patiently from scratch so guests feel
                the warmth of the occasion the moment they open it.
              </p>
            </div>
          </div>

          {/* 3-Column Minimal Occasions Grid */}
          <div className="mt-16 grid grid-cols-1 gap-10 border-t border-zinc-200 pt-12 md:grid-cols-3 md:gap-8">
            {OCCASIONS.map((occasion) => (
              <article key={occasion.id} className="flex flex-col items-start">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF3EB] text-[#D94E00]">
                  <OccasionIcon id={occasion.id} />
                </span>
                <h3 className="mt-5 font-display text-[20px] font-semibold tracking-tight text-[#0A0A0C]">
                  {occasion.title}
                </h3>
                <p className="mt-2.5 text-[14.5px] leading-[1.68] text-zinc-600">
                  {occasion.description}
                </p>
                <p className="mt-4 text-[12.5px] font-medium text-zinc-500">
                  {occasion.detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PART B — Packages Bento Grid & FAQ (Obsidian Dark Mode) */}
      <section className="relative w-full overflow-hidden bg-[#050505] py-24 sm:py-32 text-white">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="mx-auto max-w-[660px] text-center">
            <p className="text-[12.5px] font-semibold tracking-[0.08em] uppercase text-[#FF9D4D]">
              How It Works &amp; Packages
            </p>
            <KineticHeading
              text="Three Thoughtful Ways to Invite."
              className="mt-3 font-display text-[clamp(2rem,4.2vw,3.3rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-white"
            />
            <p className="mt-4 text-[15.5px] leading-[1.65] text-zinc-400">
              Share your event details, review a tailored concept, refine together across
              complimentary revision rounds, and receive ready-to-share exports.
            </p>
          </div>

          {/* 3 Dark Glassmorphic Package Cards with glowing spotlight behind center */}
          <div className="relative mt-16 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
            {/* Ambient spotlight behind center featured card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 hidden h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full lg:block"
              style={{
                background:
                  'radial-gradient(circle, rgba(255, 94, 0, 0.28) 0%, rgba(255, 140, 0, 0.1) 44%, transparent 72%)',
                filter: 'blur(34px)',
              }}
            />

            {PACKAGES.map((pkg) => {
              const pkgWhatsApp = buildWhatsAppUrl(
                STUDIO_CONFIG.whatsappNumber,
                pkg.whatsappText
              );

              return (
                <article
                  key={pkg.id}
                  className={`relative z-10 flex flex-col justify-between rounded-[28px] p-7 sm:p-8 backdrop-blur-xl transition-transform duration-300 hover:-translate-y-1 ${
                    pkg.featured
                      ? 'border border-[#FF8C00]/55 bg-[#100C09]/92 shadow-[0_26px_70px_-24px_rgba(255,94,0,0.4)]'
                      : 'border border-white/10 bg-white/[0.03]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[12px] font-medium">
                      <span className={pkg.featured ? 'text-[#FF9D4D]' : 'text-zinc-400'}>
                        {pkg.featured ? 'Most Chosen Suite' : 'Bespoke Commission'}
                      </span>
                      <span className="text-zinc-400 tabular-nums">{pkg.turnaround}</span>
                    </div>

                    <h3 className="mt-4 font-display text-[22px] font-semibold tracking-tight text-white">
                      {pkg.name}
                    </h3>
                    <p className="mt-2.5 text-[14.5px] leading-[1.6] text-zinc-400">
                      {pkg.subtitle}
                    </p>

                    <ul className="mt-7 space-y-3 border-t border-white/10 pt-6">
                      {pkg.deliverables.map((line) => (
                        <li
                          key={line}
                          className="flex items-start gap-2.5 text-[14px] leading-[1.5] text-zinc-200"
                        >
                          <Check
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              pkg.featured ? 'text-[#FF8C00]' : 'text-zinc-400'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href={pkgWhatsApp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-8 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-5 text-[13.5px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00] ${
                      pkg.featured ? 'btn-amber' : 'btn-glass-dark'
                    }`}
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Inquire on WhatsApp
                  </a>
                </article>
              );
            })}
          </div>

          {/* Dark-Mode Expandable FAQ Accordion */}
          <div className="mx-auto mt-24 max-w-[780px]">
            <div className="text-center">
              <p className="text-[12.5px] font-semibold tracking-[0.08em] uppercase text-[#FF9D4D]">
                Frequently Asked
              </p>
              <h3 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.4rem)] font-semibold tracking-[-0.02em] text-white">
                Good Things to Know Before We Begin
              </h3>
            </div>

            <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaqId === item.id;
                const panelId = `faq-panel-${item.id}`;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="flex min-h-[60px] w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-[#FFB36B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00] rounded-sm"
                    >
                      <span className="font-display text-[17px] font-medium text-white">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-zinc-400 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-[#FF8C00]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    <div
                      id={panelId}
                      role="region"
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="pb-6 pr-8 text-[14.5px] leading-[1.7] text-zinc-400">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* PART C — Show-Stopping Glowing Horizon Contact CTA */}
      <section className="w-full bg-[#050505] px-4 pb-14 sm:px-6 sm:pb-20">
        <div className="relative mx-auto max-w-[1260px] overflow-hidden rounded-[36px] border border-white/10 bg-[#050505] px-6 pt-20 pb-28 sm:px-12 sm:pt-28 sm:pb-36 text-center">
          {/* Luminous orange-to-white sunrise glow along the bottom edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[-10%] -bottom-6 h-[340px] sm:h-[420px] horizon-arc-glow"
          />
          {/* Deep dark planetary curve creating crisp glowing sunrise rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 -bottom-[565px] sm:-bottom-[560px] h-[640px] w-[140vw] max-w-[1780px] -translate-x-1/2 horizon-arc-rim"
          />

          <div className="relative z-10 mx-auto max-w-[700px]">
            <KineticHeading
              text="Let's Craft Your Celebration Invite."
              className="font-display text-[clamp(2.15rem,4.9vw,3.85rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-white"
            />
            <p className="mt-5 text-[15.5px] sm:text-[17px] leading-[1.65] text-zinc-300">
              Tell us about your ceremony date, traditions, and vision. We respond directly on
              WhatsApp with tailored timelines and concepts.
            </p>

            {/* Primary white pill + toggle for expandable inquiry form */}
            <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-[14.5px] font-semibold text-[#0A0A0C] shadow-[0_12px_34px_-8px_rgba(255,255,255,0.4)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00]"
              >
                <MessageCircle className="h-4 w-4 text-[#E65500]" aria-hidden="true" />
                Chat on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setFormOpen((prev) => !prev)}
                aria-expanded={formOpen}
                aria-controls="quick-inquiry-form"
                className="btn-glass-dark inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-full px-6 py-3 text-[14px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00]"
              >
                <span>{formOpen ? 'Hide Inquiry Form' : 'Quick Inquiry Form'}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    formOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* Expandable Quick Inquiry Form */}
            {formOpen && (
              <form
                id="quick-inquiry-form"
                onSubmit={handleFormSubmit}
                noValidate
                className="mx-auto mt-9 max-w-[580px] rounded-[28px] border border-white/14 bg-[#0B0B0E]/88 p-6 text-left backdrop-blur-xl sm:p-7"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="inquiry-name"
                      className="block text-[12.5px] font-medium text-zinc-300"
                    >
                      Your Name
                    </label>
                    <input
                      id="inquiry-name"
                      type="text"
                      value={formValues.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      placeholder="e.g. Ananya & Rohan"
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 text-[14px] text-white placeholder:text-zinc-500 focus:border-[#FF8C00] focus:outline-none"
                    />
                    {formErrors.name && (
                      <p className="mt-1 text-[12px] text-[#FF9D4D]" role="alert">
                        {formErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-date"
                      className="block text-[12.5px] font-medium text-zinc-300"
                    >
                      Event Date
                    </label>
                    <input
                      id="inquiry-date"
                      type="date"
                      value={formValues.eventDate}
                      onChange={(e) => handleFieldChange('eventDate', e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 text-[14px] text-white [color-scheme:dark] focus:border-[#FF8C00] focus:outline-none"
                    />
                    {formErrors.eventDate && (
                      <p className="mt-1 text-[12px] text-[#FF9D4D]" role="alert">
                        {formErrors.eventDate}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-ceremony"
                      className="block text-[12.5px] font-medium text-zinc-300"
                    >
                      Ceremony Type
                    </label>
                    <select
                      id="inquiry-ceremony"
                      value={formValues.ceremonyType}
                      onChange={(e) => handleFieldChange('ceremonyType', e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/12 bg-[#141418] px-3.5 text-[14px] text-white focus:border-[#FF8C00] focus:outline-none"
                    >
                      <option value="">Select ceremony…</option>
                      {CEREMONY_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    {formErrors.ceremonyType && (
                      <p className="mt-1 text-[12px] text-[#FF9D4D]" role="alert">
                        {formErrors.ceremonyType}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-service"
                      className="block text-[12.5px] font-medium text-zinc-300"
                    >
                      Service Needed
                    </label>
                    <select
                      id="inquiry-service"
                      value={formValues.serviceNeeded}
                      onChange={(e) => handleFieldChange('serviceNeeded', e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/12 bg-[#141418] px-3.5 text-[14px] text-white focus:border-[#FF8C00] focus:outline-none"
                    >
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    {formErrors.serviceNeeded && (
                      <p className="mt-1 text-[12px] text-[#FF9D4D]" role="alert">
                        {formErrors.serviceNeeded}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="inquiry-notes"
                    className="block text-[12.5px] font-medium text-zinc-300"
                  >
                    Languages or Style Notes <span className="text-zinc-500">(optional)</span>
                  </label>
                  <textarea
                    id="inquiry-notes"
                    rows={2}
                    value={formValues.notes ?? ''}
                    onChange={(e) => handleFieldChange('notes', e.target.value)}
                    placeholder="Preferred language, colors, or number of events…"
                    className="mt-1.5 w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-[14px] text-white placeholder:text-zinc-500 focus:border-[#FF8C00] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="btn-amber mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-6 text-[14px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Prepare WhatsApp Inquiry
                </button>

                {submittedUrl && (
                  <div
                    role="status"
                    className="mt-4 rounded-2xl border border-[#FF8C00]/35 bg-[#FF5E00]/10 p-4 text-center"
                  >
                    <p className="text-[13.5px] text-zinc-100">
                      Your inquiry summary is ready for{' '}
                      <strong>{formValues.name.trim()}</strong>.
                    </p>
                    <a
                      href={submittedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-white px-5 text-[13px] font-semibold text-[#0A0A0C] hover:bg-zinc-100"
                    >
                      <MessageCircle className="h-4 w-4 text-[#E65500]" aria-hidden="true" />
                      Send via WhatsApp
                    </a>
                  </div>
                )}
              </form>
            )}

            {/* Direct Instagram & Email Links */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-[13.5px] text-zinc-300">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00] rounded-sm"
              >
                <Instagram className="h-4 w-4 text-[#FF9D4D]" aria-hidden="true" />
                <span>@{STUDIO_CONFIG.instagramHandle}</span>
              </a>
              <span aria-hidden="true" className="text-zinc-600">·</span>
              <a
                href={mailUrl}
                className="inline-flex items-center gap-2 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8C00] rounded-sm"
              >
                <Mail className="h-4 w-4 text-[#FF9D4D]" aria-hidden="true" />
                <span>{STUDIO_CONFIG.email}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
