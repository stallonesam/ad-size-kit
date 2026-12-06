import { expect, test } from 'vitest';
import page from '../index.html?raw';
import privacy from '../privacy.html?raw';
import terms from '../terms.html?raw';
import phoneViews from '../src/ui/phone-views.ts?raw';
import card from '../src/ui/card.ts?raw';

test('the drop hint sits between the photo buttons and the privacy line', () => {
  const at = (needle: string) => page.indexOf(needle);
  expect(at('id="sample"')).toBeLessThan(at('class="drop-hint"'));
  expect(at('class="drop-hint"')).toBeLessThan(at('class="safety"'));
});

test('"WhatsApp Status" in the hero subline never splits across lines', () => {
  expect(page).toContain('<span class="nowrap">WhatsApp Status</span>');
});

test('"auto-crop" in the headline never breaks at its hyphen', () => {
  expect(page).toContain('<span class="nowrap">auto-crop</span>');
});

test('no promise the tool cannot keep: nothing says photos never leave the device, or that Share goes straight to WhatsApp', () => {
  for (const claim of ['never leave your device', 'never sent anywhere', 'straight to WhatsApp']) expect(page).not.toContain(claim);
  expect(page).toContain('Private: your photo is processed on your device and never uploaded.');
  expect(page).toContain('Download, or tap Share where your browser offers it and pick WhatsApp.');
  expect(page).toContain('Your photos are never uploaded.');
});

test('"sign-up" is always hyphenated', () => {
  for (const html of [page, privacy, terms]) expect(html).not.toMatch(/signup/i);
});

test('the footer says the WhatsApp Status size is our own choice, after the Meta sources', () => {
  const note = "WhatsApp Status (1080×1920) is a standard phone size we chose. Meta's pages don't list it.";
  expect(page).toContain(note);
  expect(page.indexOf('<!-- sources -->')).toBeLessThan(page.indexOf(note));
});

test('the safe-zone labels say "may", because Meta only says "roughly"', () => {
  expect(phoneViews).toContain('May be covered by name and progress bar');
  expect(phoneViews).toContain('May be covered by caption and button');
  expect(phoneViews).not.toContain('<span>Covered by');
});

test('the soft-photo warning is true for a small photo and for a huge wide one', () => {
  expect(card).toContain("'This photo may look soft at this size.'");
  expect(card).not.toContain('is small for this size');
  expect(card).not.toContain('larger original'); // a bigger original does not help a panorama that is shrunk at load
});
