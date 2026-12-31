/**
 * ============================================================================
 * STUDIO CONFIGURATION — EDIT YOUR REAL DETAILS & MEDIA PATHS HERE
 * ============================================================================
 * Plug in your studio name, monogram, WhatsApp number, Instagram handle, email,
 * ceremony card image paths, and animated video invitation URLs below.
 *
 * IMPORTANT: No dummy, stock, or invented cards/videos are included here.
 * Leave arrays empty to use the built-in drag-and-drop local preview uploader,
 * or populate them with your own image/video file paths.
 */

export interface CeremonyCardItem {
  id: string;
  title: string;
  ceremonyType: string;
  src: string;
  alt: string;
  note?: string;
}

export interface VideoInviteItem {
  id: string;
  title: string;
  ceremonyType: string;
  durationLabel?: string;
  /** Direct MP4 / WebM URL or relative path inside /public */
  src: string;
  /** Optional vertical 9:16 poster thumbnail URL */
  poster?: string;
  /** Optional explicit slot position (1, 2, or 3) */
  slot?: 1 | 2 | 3;
}

export const STUDIO_CONFIG = {
  /** <-- EDIT: Your freelance studio name */
  studioName: 'Smaraṇam',
  /** <-- EDIT: 1–2 letter monogram */
  monogram: 'S',
  /** <-- EDIT: City or tagline shown only in About / Footer */
  locationLine: 'Bespoke Invitation Studio · Crafted Worldwide',
  /**
   * <-- EDIT: Your WhatsApp number with country code, digits only (e.g. "919876543210").
   */
  whatsappNumber: '910000000000',
  /** <-- EDIT: Your Instagram handle without '@' */
  instagramHandle: 'smaranamstudio',
  /** <-- EDIT: Your direct studio email */
  email: 'hello@smaranamstudio.com',
  /** <-- EDIT: Default greeting pre-filled in WhatsApp CTA buttons */
  defaultWhatsAppMessage:
    'Hello! I would love to inquire about a bespoke ceremony invitation card or animated video invite.',
};

/**
 * <-- PLUG IN YOUR EXACT CEREMONY CARD IMAGES HERE
 * Example:
 * {
 *   id: 'card-1',
 *   title: 'Royal Marigold Wedding Suite',
 *   ceremonyType: 'Wedding Invite',
 *   src: '/cards/royal-marigold.png',
 *   alt: 'Custom illustrated wedding invitation card with marigold motifs',
 *   note: 'Print & WhatsApp PDF'
 * }
 */
export const STUDIO_CARDS: CeremonyCardItem[] = [
  {
    id: 'card-satyanarayan-mahapuja',
    title: 'Satyanarayan Mahapuja Nimantran',
    ceremonyType: 'Marathi Pooja & Housewarming Invite',
    src: '/assets/aistudio/signal-2026-12-31-19-32-54-825_554f8b47.png',
    alt: 'Traditional Marathi Satyanarayan Mahapuja and housewarming invitation card with marigold garlands and kalash motifs',
    note: 'Regional Script Suite',
  },
  {
    id: 'card-felicitation-ceremony',
    title: 'DBATU NCC Felicitation Ceremony',
    ceremonyType: 'Formal Event Invitation',
    src: '/assets/aistudio/Beige_Cream_and_Pink_Wedding_Invitation_d5bc6a8a.png',
    alt: 'Cream and blush floral felicitation ceremony invitation card with hanging lantern accents',
    note: 'Print & Digital PDF',
  },
  {
    id: 'card-dream-life-cafe',
    title: 'Dream Life Café Menu',
    ceremonyType: 'Editorial Menu Design',
    src: '/assets/aistudio/_paper2_patels1_5364d3f4.png',
    alt: 'Warm kraft-paper styled menu card for Dream Life Café featuring burgers, pizzas, momos, coffee, and pasta',
    note: 'Custom Print Layout',
  },
  {
    id: 'card-the-brothers-cafe',
    title: "The Brother's Café Poster",
    ceremonyType: 'Café Menu & Promo Flyer',
    src: '/assets/aistudio/_paper2_patels_424476ba.png',
    alt: "Powder-blue promotional café poster for The Brother's Café with hand-drawn sketches and meal highlights",
    note: 'Social & Print Export',
  },
  {
    id: 'card-delight-cake-shop',
    title: 'Delight Cake Shop Card',
    ceremonyType: 'Brand & Contact Card',
    src: '/assets/aistudio/Your_paragraph_text_dc902555.png',
    alt: 'Pastel pink landscape business and QR contact card for Delight Cake Shop',
    note: 'Digital & Print Ready',
  },
];

/**
 * <-- PLUG IN YOUR ANIMATED VIDEO INVITATION URLS HERE (9:16 vertical MP4/WebM)
 * Example:
 * {
 *   id: 'video-1',
 *   title: 'Golden Dusk Save-the-Date',
 *   ceremonyType: 'Save the Date Reel',
 *   durationLabel: '0:28',
 *   src: '/videos/golden-dusk-reel.mp4',
 *   poster: '/videos/golden-dusk-poster.jpg'
 * }
 */
export const STUDIO_VIDEOS: VideoInviteItem[] = [
  {
    id: 'video-save-the-date-wax-seal',
    title: 'Save-the-Date Wax Seal Reel',
    ceremonyType: 'Save the Date · Vertical Reel',
    src: '/assets/aistudio/gemini_generated_video_724705e7_c55a0047.mp4',
    slot: 1,
  },
  {
    id: 'video-wedding-alexander-eleanor',
    title: 'Floral Wedding Invitation',
    ceremonyType: 'Wedding Animated Invite · Botanical Gold',
    src: '/assets/aistudio/gemini_generated_video_71c4f8ed_9f0338ec.mp4',
    slot: 2,
  },
  {
    id: 'video-ganpati-bappa',
    title: 'Ganpati Bappa Invitation',
    ceremonyType: 'Festive Animated Invite · Marathi',
    src: '/assets/aistudio/ganpati_bappa_pamplet_b4bbbf0b.mp4',
    slot: 3,
  },
];

/**
 * <-- PLUG IN YOUR COLLAGE MAGAZINE COVERS & SPREAD IMAGES HERE (Our Specials)
 * Example:
 * {
 *   id: 'mag-1',
 *   title: 'Anniversary Keepsake Issue',
 *   ceremonyType: 'Collage Magazine · Our Specials',
 *   src: '/magazines/anniversary-cover.png',
 *   alt: 'Custom gift collage magazine cover',
 *   note: 'Print & Digital PDF'
 * }
 */
export const STUDIO_MAGAZINES: CeremonyCardItem[] = [
  {
    id: 'mag-full-of-memories',
    title: 'A Magazine Full of Memories',
    ceremonyType: 'Collage Magazine · Our Specials',
    src: '/assets/aistudio/PAPER2_PETALS_PRESENTS_562059d5.png',
    alt: 'Custom Smaraṇam Gift Collage Magazine showcase featuring birthday, best friend, couple, farewell, and anniversary magazine spreads',
    note: 'Print & Digital PDF',
  },
];

export const MARQUEE_TAGS = [
  'Wedding Invites',
  'Collage Magazine',
  'Engagement',
  'Haldi & Mehendi',
  'Housewarming',
  'Save The Date',
  'Festive Greetings',
] as const;

export const OCCASIONS = [
  {
    id: 'weddings',
    title: 'Weddings',
    description:
      'Multi-event digital suites, monogram crests, pheras, sangeet timelines, and print-ready wedding cards honoring family tradition.',
    detail: 'Single & Multi-Page Suites',
  },
  {
    id: 'engagements',
    title: 'Engagements & Receptions',
    description:
      'Refined typography, bespoke florals, and celebratory Save-the-Date announcements built to feel elevated on every phone screen.',
    detail: 'Cards · Reels · RSVP Pages',
  },
  {
    id: 'ceremonies',
    title: 'Housewarmings & Traditional Ceremonies',
    description:
      'Griha Pravesh, naming ceremonies, milestone birthdays, and festive greetings infused with authentic motifs and regional languages.',
    detail: 'Custom Artwork & Languages',
  },
] as const;

export interface PackageItem {
  id: string;
  name: string;
  subtitle: string;
  featured: boolean;
  turnaround: string;
  deliverables: string[];
  whatsappText: string;
}

export const PACKAGES: PackageItem[] = [
  {
    id: 'card',
    name: 'Authentic Ceremony Card',
    subtitle: 'Hand-crafted static invitation tailored for effortless family sharing and crisp printing.',
    featured: false,
    turnaround: '1 day',
    deliverables: [
      'Custom layout, motifs & typography',
      'High-resolution WhatsApp & Instagram JPG/PNG',
      'Print-ready PDF with bleed & crop marks',
      'Up to 3 complimentary rounds of revisions',
    ],
    whatsappText: 'Hi! I am interested in the Authentic Ceremony Card package.',
  },
  {
    id: 'suite',
    name: 'Complete Suite',
    subtitle: 'Cohesive matching ceremony card plus an animated vertical video invitation crafted together.',
    featured: true,
    turnaround: '2–3 days',
    deliverables: [
      'Matching card suite & cinematic 9:16 video invite',
      'Consistent custom motifs, palette & sound design',
      'WhatsApp, Instagram Reel & print-ready exports',
      'Priority scheduling with dedicated review rounds',
    ],
    whatsappText: 'Hi! I am interested in the Complete Suite (Card + Video Invite).',
  },
  {
    id: 'video',
    name: 'Animated Video Invitation',
    subtitle: 'Cinematic Save-the-Date reels and vertical motion invites designed to captivate on mobile.',
    featured: false,
    turnaround: '2–3 days',
    deliverables: [
      '9:16 vertical motion reel (20–45 seconds)',
      'Smooth kinetic typography & custom transitions',
      'Licensed or client-provided soundtrack sync',
      'Compressed HD WhatsApp & Instagram export',
    ],
    whatsappText: 'Hi! I am interested in the Animated Video Invitation package.',
  },
];

export const FAQ_ITEMS = [
  {
    id: 'turnaround',
    question: 'What is the typical turnaround time?',
    answer:
      'Most custom ceremony cards are delivered as a first draft within 1 day. Animated video invitations and complete suites are typically delivered within 2 to 3 days. Express priority delivery is available for upcoming celebrations upon request.',
  },
  {
    id: 'revisions',
    question: 'How many revisions are included?',
    answer:
      'Every project includes up to 3 complimentary revision rounds so we can fine-tune wording, dates, colors, pacing, or musical timing with care. Additional major layout changes after approval can be quoted transparently beforehand.',
  },
  {
    id: 'languages',
    question: 'Which languages and scripts are supported?',
    answer:
      'We design invitations in English as well as regional Indian and international scripts—including Hindi, Marathi, Gujarati, Tamil, Telugu, Kannada, Malayalam, Bengali, and Punjabi—using authentic, carefully paired typography for every script.',
  },
  {
    id: 'formats',
    question: 'Which formats do I receive for WhatsApp and printing?',
    answer:
      'For digital sharing, you receive crisp compressed files sized specifically for WhatsApp forwarding and Instagram Stories/Reels (HD MP4 for video, PNG/JPG for cards) so quality never turns blurry. Card orders also include a print-ready 300 DPI PDF with bleed lines on request.',
  },
] as const;

export const CEREMONY_TYPES = [
  'Wedding Invitation',
  'Engagement / Roka / Ring Ceremony',
  'Haldi, Mehendi & Sangeet',
  'Save the Date',
  'Housewarming / Griha Pravesh',
  'Gift Collage Magazine (Our Specials)',
  'Festive Greeting / Other Ceremony',
] as const;

export const SERVICE_OPTIONS = [
  'Authentic Ceremony Card',
  'Animated Video Invitation',
  'Complete Suite (Card + Video Invite)',
  'Collage Magazine (Our Specials)',
] as const;
