import { expect, test } from 'vitest';
import page from '../index.html?raw';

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
