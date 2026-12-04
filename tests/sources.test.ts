import { expect, test } from 'vitest';
import page from '../index.html?raw';
import { LAST_CHECKED, SOURCES } from '../src/formats';
import { SOURCES_MARKER, sourcesHtml, sourcesPlugin } from '../src/sources';

test('lists every source link, then the date', () => {
  const html = sourcesHtml();
  for (const s of SOURCES) expect(html).toContain(`<a href="${s.url}" target="_blank" rel="noopener">${s.label}</a>`);
  expect(html.endsWith(`<p class="last-checked">Sizes last checked: ${LAST_CHECKED}</p>`)).toBe(true);
});

test('index.html has the marker once, and the plugin writes the links in its place in dev and build', () => {
  expect(page.split(SOURCES_MARKER)).toHaveLength(2);
  expect(page).toMatch(new RegExp(`Sizes from Meta's Ads Guide:</p>\\s*${SOURCES_MARKER}`));
  const plugin = sourcesPlugin();
  expect(plugin.apply).toBeUndefined();
  const out = (plugin.transformIndexHtml as (html: string) => string)(page);
  expect(out).not.toContain(SOURCES_MARKER);
  expect(out).toContain(sourcesHtml());
});
