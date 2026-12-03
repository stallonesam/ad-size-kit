import { expect, test } from 'vitest';
import { baseName, fileNameFor, zipName } from '../src/naming';
import { getFormat } from '../src/formats';

test.each([
  ['Diwali Sale.JPG', 'Diwali-Sale'],
  ['a/b:c*d?.png', 'a-b-c-d'],
  ['IMG_1234.HEIC.jpg', 'IMG_1234.HEIC'],
  ['दिवाली ऑफर.jpeg', 'दिवाली-ऑफर'],
  ['.jpg', 'photo'],
  ['  ***  .png', 'photo'],
  ['', 'photo'],
])('baseName(%j) → %j', (input, expected) => expect(baseName(input)).toBe(expected));

test('baseName is at most 80 characters', () => {
  expect(baseName('x'.repeat(200) + '.jpg')).toBe('x'.repeat(80));
});

test('names by placement', () => {
  expect(fileNameFor('Diwali-Sale', getFormat('feed'))).toBe('Diwali-Sale_meta-feed_4x5.jpg');
  expect(fileNameFor('Diwali-Sale', getFormat('story-reel'))).toBe('Diwali-Sale_meta-stories-reels_9x16.jpg');
  expect(fileNameFor('Diwali-Sale', getFormat('whatsapp'))).toBe('Diwali-Sale_whatsapp-status_9x16.jpg');
  expect(zipName('Diwali-Sale')).toBe('Diwali-Sale_ad-sizes.zip');
});
