import { expect, test } from 'vitest';
import index from '../index.html?raw';
import privacy from '../privacy.html?raw';
import terms from '../terms.html?raw';
import touchIcon from '../public/apple-touch-icon.png?inline';
import ogImage from '../public/og-image.png?inline';

/** Width and height from a PNG data URL's header. */
function pngSize(dataUrl: string): [number, number] {
  const bytes = Uint8Array.from(atob(dataUrl.split(',')[1]), (c) => c.charCodeAt(0));
  const view = new DataView(bytes.buffer);
  return [view.getUint32(16), view.getUint32(20)];
}

test('every page links the tab icons and the home-screen icon', () => {
  for (const page of [index, privacy, terms]) {
    expect(page).toContain('<link rel="icon" href="/favicon.ico" sizes="32x32" />');
    expect(page).toContain('<link rel="icon" href="/favicon.svg" type="image/svg+xml" />');
    expect(page).toContain('<link rel="apple-touch-icon" href="/apple-touch-icon.png" />');
  }
});

test('the home page has link preview tags with an absolute image address', () => {
  for (const tag of ['property="og:title"', 'property="og:description"', 'name="twitter:card" content="summary_large_image"']) expect(index).toContain(tag);
  expect(index).toContain('property="og:image" content="https://ad-size-kit.vercel.app/og-image.png"');
});

test('the link preview uses the headline', () => {
  const headline = "Don't let auto-crop cut off your product.";
  expect(index.replace(/<[^>]+>/g, '')).toContain(headline);
  for (const name of ['property="og:title"', 'name="twitter:title"']) expect(index).toContain(`${name} content="${headline}"`);
  for (const name of ['property="og:image:alt"', 'name="twitter:image:alt"']) expect(index).toContain(`${name} content="Ad Size Kit. ${headline}"`);
  for (const page of [index, privacy, terms]) expect(page).not.toMatch(/every size you need/i);
});

test('image sizes', () => {
  expect(pngSize(touchIcon)).toEqual([180, 180]);
  expect(pngSize(ogImage)).toEqual([1200, 630]);
});
