import { expect, test } from 'vitest';
import readme from '../README.md?raw';
import page from '../index.html?raw';
import { LAST_CHECKED, SOURCES } from '../src/formats';

test('the README lists the same Meta sources, date and WhatsApp note as the footer', () => {
  for (const s of SOURCES) expect(readme).toContain(`[${s.label}](${s.url})`);
  expect(readme).toContain(`Sizes last checked: ${LAST_CHECKED}`);
  const note = "WhatsApp Status (1080×1920) is a standard phone size we chose. Meta's pages don't list it.";
  expect(page).toContain(note);
  expect(readme).toContain(note);
});

test('the README uses the site\'s privacy wording and makes no promise the site dropped', () => {
  expect(readme).toContain('Private by design: your photo is processed on your device and never uploaded. No sign-up. No cookies.');
  for (const claim of ['never leave your device', 'never sent anywhere', 'straight to WhatsApp', 'Every size']) expect(readme).not.toContain(claim);
  expect(readme).not.toMatch(/signup/i);
});

test('the README links the demo, the live site and the docs', () => {
  for (const link of ['docs/demo.gif', 'docs/demo-phone.gif', 'https://ad-size-kit.vercel.app/', 'docs/design.md', 'docs/plan.md', 'docs/roadmap.md', 'https://myplaybookclub.com']) {
    expect(readme).toContain(link);
  }
});
