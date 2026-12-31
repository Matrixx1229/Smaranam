export interface InquiryFormValues {
  name: string;
  ceremonyType: string;
  eventDate: string;
  serviceNeeded: string;
  notes?: string;
}

export interface InquiryValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof InquiryFormValues, string>>;
}

/**
 * Sanitizes a WhatsApp phone number to digits only and constructs
 * a pre-filled wa.me deep link.
 */
export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const digits = phoneNumber.replace(/\D/g, '');
  const trimmed = message.trim();
  if (!trimmed) {
    return `https://wa.me/${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(trimmed)}`;
}

/**
 * Wraps a carousel index cleanly within [0, total - 1].
 * Returns 0 when total <= 0.
 */
export function getCarouselIndex(current: number, delta: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return ((current + delta) % total + total) % total;
}

/**
 * Computes the shortest circular signed offset from activeIndex to index.
 * Useful for spotlight positioning (center = 0, immediate left = -1, right = +1).
 */
export function getSlideOffset(index: number, activeIndex: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  let diff = index - activeIndex;
  if (diff > total / 2) {
    diff -= total;
  } else if (diff < -total / 2) {
    diff += total;
  }
  return diff;
}

/**
 * Validates the expandable inquiry form inputs and returns field-level errors.
 */
export function validateInquiryForm(values: InquiryFormValues): InquiryValidationResult {
  const errors: Partial<Record<keyof InquiryFormValues, string>> = {};

  if (!values.name || values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!values.ceremonyType || !values.ceremonyType.trim()) {
    errors.ceremonyType = 'Please choose a ceremony type.';
  }
  if (!values.eventDate || !values.eventDate.trim()) {
    errors.eventDate = 'Please share your celebration date.';
  }
  if (!values.serviceNeeded || !values.serviceNeeded.trim()) {
    errors.serviceNeeded = 'Please select the service you need.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Formats validated inquiry details into a clean, readable WhatsApp message.
 */
export function formatInquiryMessage(values: InquiryFormValues): string {
  const lines = [
    `Hello! My name is ${values.name.trim()}.`,
    `Ceremony: ${values.ceremonyType.trim()}`,
    `Event Date: ${values.eventDate.trim()}`,
    `Service Needed: ${values.serviceNeeded.trim()}`,
  ];
  if (values.notes && values.notes.trim()) {
    lines.push(`Notes: ${values.notes.trim()}`);
  }
  lines.push('Would love to discuss availability and design ideas!');
  return lines.join('\n');
}

/**
 * Determines which of the 3 navigation sections is active given viewport scroll offsets.
 */
export type NavSectionId = 'cards' | 'video' | 'about-us';

export function resolveActiveSection(
  scrollY: number,
  offsets: Array<{ id: NavSectionId; top: number }>,
  threshold = 220
): NavSectionId | null {
  if (!offsets.length) {
    return null;
  }
  const ordered = [...offsets].sort((a, b) => a.top - b.top);
  if (scrollY + threshold < ordered[0].top) {
    return null;
  }
  let current: NavSectionId = ordered[0].id;
  for (const section of ordered) {
    if (scrollY + threshold >= section.top) {
      current = section.id;
    }
  }
  return current;
}

export interface ConceptSelection {
  ceremony: string;
  script: string;
  mood: string;
  format: string;
}

/**
 * Formats an interactive Concept Builder selection into a clean WhatsApp message.
 */
export function formatConceptMessage(selection: ConceptSelection): string {
  return [
    'Hello! I explored the Concept Builder on your portfolio and would love to discuss this invite:',
    `Ceremony: ${selection.ceremony}`,
    `Script / Language: ${selection.script}`,
    `Visual Mood: ${selection.mood}`,
    `Recommended Format: ${selection.format}`,
  ].join('\n');
}

export const INTRO_TIMINGS = {
  /** Frame 1: Invitation wireframe held for 3 full seconds */
  invitationStartMs: 0,
  invitationEndMs: 3000,
  /** Frame 2: Video wireframe held for 3 full seconds */
  videoStartMs: 3000,
  videoEndMs: 6000,
  /** Frame 3: Logo contour draws then settles into provided logo PNG lockup */
  logoStartMs: 6000,
  logoDrawEndMs: 7500,
  lockupEndMs: 8600,
  /** Upward obsidian curtain lift duration */
  curtainDurationMs: 750,
  /** Total intro duration (9.35s) */
  totalMs: 9350,
} as const;

export type IntroStage = 'invitation' | 'video' | 'logo' | 'lockup' | 'curtain' | 'done';

/**
 * Computes the active intro frame, normalized draw progress (0..1) within the
 * active wireframe frame, and 0-based frame index for segmented indicators.
 */
export function computeIntroStage(elapsedMs: number): {
  stage: IntroStage;
  frameIndex: 0 | 1 | 2;
  /** 0..1 drawing progress inside the current wireframe frame */
  frameProgress: number;
  /** 0..1 overall timeline progress across all 3 frames */
  totalProgress: number;
} {
  const t = Math.max(0, elapsedMs);
  const totalProgress = Math.min(1, t / INTRO_TIMINGS.lockupEndMs);

  if (t >= INTRO_TIMINGS.totalMs) {
    return { stage: 'done', frameIndex: 2, frameProgress: 1, totalProgress: 1 };
  }
  if (t >= INTRO_TIMINGS.lockupEndMs) {
    return { stage: 'curtain', frameIndex: 2, frameProgress: 1, totalProgress: 1 };
  }
  if (t >= INTRO_TIMINGS.logoDrawEndMs) {
    return { stage: 'lockup', frameIndex: 2, frameProgress: 1, totalProgress };
  }
  if (t >= INTRO_TIMINGS.videoEndMs) {
    const span = INTRO_TIMINGS.logoDrawEndMs - INTRO_TIMINGS.logoStartMs;
    return {
      stage: 'logo',
      frameIndex: 2,
      frameProgress: Math.min(1, (t - INTRO_TIMINGS.logoStartMs) / span),
      totalProgress,
    };
  }
  if (t >= INTRO_TIMINGS.invitationEndMs) {
    const span = INTRO_TIMINGS.videoEndMs - INTRO_TIMINGS.videoStartMs;
    return {
      stage: 'video',
      frameIndex: 1,
      // Draw smoothly during the first 60% of the 3s frame, hold gracefully for remaining 40%
      frameProgress: Math.min(1, (t - INTRO_TIMINGS.videoStartMs) / (span * 0.6)),
      totalProgress,
    };
  }

  const span = INTRO_TIMINGS.invitationEndMs - INTRO_TIMINGS.invitationStartMs;
  return {
    stage: 'invitation',
    frameIndex: 0,
    frameProgress: Math.min(1, t / (span * 0.6)),
    totalProgress,
  };
}
