import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  computeIntroStage,
  formatConceptMessage,
  formatInquiryMessage,
  getCarouselIndex,
  getSlideOffset,
  INTRO_TIMINGS,
  resolveActiveSection,
  validateInquiryForm,
} from './portfolio';

test('buildWhatsAppUrl strips formatting and encodes message', () => {
  const url = buildWhatsAppUrl('+91 (98765) 43210', 'Hi! Wedding invite?');
  assert.equal(
    url,
    'https://wa.me/919876543210?text=Hi!%20Wedding%20invite%3F'
  );
});

test('getCarouselIndex wraps cleanly in both directions and handles empty', () => {
  assert.equal(getCarouselIndex(0, -1, 4), 3);
  assert.equal(getCarouselIndex(3, 1, 4), 0);
  assert.equal(getCarouselIndex(1, 1, 1), 0);
  assert.equal(getCarouselIndex(2, 1, 0), 0);
});

test('getSlideOffset calculates circular shortest offset for spotlight carousel', () => {
  assert.equal(getSlideOffset(0, 0, 5), 0);
  assert.equal(getSlideOffset(1, 0, 5), 1);
  assert.equal(getSlideOffset(4, 0, 5), -1);
  assert.equal(getSlideOffset(0, 4, 5), 1);
});

test('validateInquiryForm catches missing required fields and passes valid submission', () => {
  const invalid = validateInquiryForm({
    name: 'A',
    ceremonyType: '',
    eventDate: '',
    serviceNeeded: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.ceremonyType);
  assert.ok(invalid.errors.eventDate);
  assert.ok(invalid.errors.serviceNeeded);

  const valid = validateInquiryForm({
    name: 'Ananya & Rohan',
    ceremonyType: 'Wedding Invitation',
    eventDate: '2027-02-14',
    serviceNeeded: 'Complete Suite (Card + Video Invite)',
    notes: 'Bilingual Hindi and English',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});

  const msg = formatInquiryMessage({
    name: 'Ananya & Rohan',
    ceremonyType: 'Wedding Invitation',
    eventDate: '2027-02-14',
    serviceNeeded: 'Complete Suite (Card + Video Invite)',
    notes: 'Bilingual Hindi and English',
  });
  assert.match(msg, /Ananya & Rohan/);
  assert.match(msg, /Bilingual Hindi and English/);
});

test('resolveActiveSection picks active section based on scroll position', () => {
  const offsets = [
    { id: 'cards' as const, top: 800 },
    { id: 'video' as const, top: 1800 },
    { id: 'about-us' as const, top: 2800 },
  ];
  assert.equal(resolveActiveSection(100, offsets, 220), null);
  assert.equal(resolveActiveSection(700, offsets, 220), 'cards');
  assert.equal(resolveActiveSection(1700, offsets, 220), 'video');
  assert.equal(resolveActiveSection(2900, offsets, 220), 'about-us');
});

test('formatConceptMessage includes all concept builder selections', () => {
  const message = formatConceptMessage({
    ceremony: 'Wedding',
    script: 'Bilingual (English + Regional)',
    mood: 'Obsidian & Amber',
    format: 'Complete Suite (Card + 9:16 Video)',
  });
  assert.match(message, /Wedding/);
  assert.match(message, /Obsidian & Amber/);
  assert.match(message, /Complete Suite/);
});

test('computeIntroStage shows 3 separate frames (3s invitation, 3s video, logo frame, lockup, curtain, done)', () => {
  assert.equal(INTRO_TIMINGS.invitationEndMs, 3000);
  assert.equal(INTRO_TIMINGS.videoEndMs - INTRO_TIMINGS.videoStartMs, 3000);
  assert.ok(INTRO_TIMINGS.totalMs >= 9000);

  const f1 = computeIntroStage(1200);
  assert.equal(f1.stage, 'invitation');
  assert.equal(f1.frameIndex, 0);

  const f2 = computeIntroStage(4200);
  assert.equal(f2.stage, 'video');
  assert.equal(f2.frameIndex, 1);

  const f3 = computeIntroStage(6600);
  assert.equal(f3.stage, 'logo');
  assert.equal(f3.frameIndex, 2);

  assert.equal(computeIntroStage(7800).stage, 'lockup');
  assert.equal(computeIntroStage(8900).stage, 'curtain');
  assert.equal(computeIntroStage(9400).stage, 'done');
});
