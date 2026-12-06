import { expect, test } from 'vitest';
import { FORMATS, getFormat, aspect, SAFE_ZONE, SOURCES, LAST_CHECKED } from '../src/formats';

test('three formats in card order', () => {
  expect(FORMATS.map((f) => f.id)).toEqual(['feed', 'story-reel', 'whatsapp']);
});

test('output sizes', () => {
  expect(getFormat('feed').output).toEqual({ width: 1440, height: 1800 });
  expect(getFormat('story-reel').output).toEqual({ width: 1440, height: 2560 });
  expect(getFormat('whatsapp').output).toEqual({ width: 1080, height: 1920 });
});

test('every output has exactly its ratio', () => {
  for (const f of FORMATS) expect(f.output.width * f.ratio[1]).toBe(f.output.height * f.ratio[0]);
  expect(aspect(getFormat('feed'))).toBe(0.8);
});

test('whatsapp mirrors story-reel; safe zone on 9:16 only; phone views on story-reel only', () => {
  expect(FORMATS.map((f) => f.framingFrom)).toEqual(['feed', 'story-reel', 'story-reel']);
  expect(FORMATS.map((f) => f.safeZone)).toEqual([false, true, true]);
  expect(FORMATS.map((f) => f.phoneViews)).toEqual([false, true, false]);
});

test('safe zone, sources and date match the spec', () => {
  expect(SAFE_ZONE).toEqual({ top: 0.14, bottom: 0.35, left: 0.06, right: 0.06 });
  expect(SOURCES.map((s) => s.url)).toEqual([
    'https://www.facebook.com/business/ads-guide/update/image/facebook-feed',
    'https://www.facebook.com/business/ads-guide/update/image/instagram-feed',
    'https://www.facebook.com/business/ads-guide/update/image/facebook-story',
    'https://www.facebook.com/business/ads-guide/update/image/instagram-story',
    'https://www.facebook.com/business/ads-guide/update/image/instagram-reels',
  ]);
  expect(LAST_CHECKED).toBe('5 Dec 2026');
});
