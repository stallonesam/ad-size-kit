import { describe, expect, test } from 'vitest';
import { aspect as aspectOf, getFormat, type Rect, type Size } from '../src/formats';
import {
  largestCrop, cropFromSuggestion, dragCrop, freeAxis, safeRect, frameLayout,
  framingFor, softInfo, exportScale, halvingSteps, type Framings, type Layout,
} from '../src/geometry';

const close = (a: Rect, e: Rect) => {
  for (const k of ['x', 'y', 'width', 'height'] as const) expect(a[k]).toBeCloseTo(e[k], 6);
};
const fitPhoto = (l: Layout) => {
  if (l.mode !== 'fit') throw new Error('expected fit');
  return l;
};
const L: Size = { width: 4000, height: 3000 };
const P: Size = { width: 3000, height: 4000 };
const feed = getFormat('feed'), story = getFormat('story-reel'), wa = getFormat('whatsapp');
const crop = (s: Size, a: number) => ({ mode: 'crop' as const, crop: largestCrop(s, a) });
const fit = (s: Size, a: number) => ({ mode: 'fit' as const, crop: largestCrop(s, a) });

describe('largestCrop', () => {
  test('landscape → 4:5 uses full height', () => close(largestCrop(L, 0.8), { x: 800, y: 0, width: 2400, height: 3000 }));
  test('portrait → 4:5 uses full width', () => close(largestCrop(P, 0.8), { x: 0, y: 125, width: 3000, height: 3750 }));
  test('landscape → 9:16', () => close(largestCrop(L, 9 / 16), { x: 1156.25, y: 0, width: 1687.5, height: 3000 }));
  test('already 4:5 → whole photo', () => close(largestCrop({ width: 1080, height: 1350 }, 0.8), { x: 0, y: 0, width: 1080, height: 1350 }));
  test('very wide → 9:16', () => close(largestCrop({ width: 16000, height: 1000 }, 9 / 16), { x: 7718.75, y: 0, width: 562.5, height: 1000 }));
  test('very tall → 4:5', () => close(largestCrop({ width: 1000, height: 10000 }, 0.8), { x: 0, y: 4375, width: 1000, height: 1250 }));
});

describe('cropFromSuggestion', () => {
  test('centres the largest crop on the suggestion, clamped', () =>
    close(cropFromSuggestion(L, 0.8, { x: 1000, y: 500, width: 1000, height: 1000 }), { x: 300, y: 0, width: 2400, height: 3000 }));
  test('clamps at the right edge', () =>
    close(cropFromSuggestion(L, 0.8, { x: 3400, y: 0, width: 400, height: 400 }), { x: 1600, y: 0, width: 2400, height: 3000 }));
  test('no suggestion → centred', () => close(cropFromSuggestion(L, 0.8, null), { x: 800, y: 0, width: 2400, height: 3000 }));
});

describe('drag and free axis', () => {
  const c = largestCrop(L, 0.8);
  const exact = { width: 1080, height: 1350 };
  test('moves along the free axis only', () => close(dragCrop(L, c, 500, 200), { x: 1300, y: 0, width: 2400, height: 3000 }));
  test('clamps at both edges', () => {
    expect(dragCrop(L, c, 5000, 0).x).toBe(1600);
    expect(dragCrop(L, c, -5000, 0).x).toBe(0);
  });
  test('portrait 4:5 moves vertically', () => close(dragCrop(P, largestCrop(P, 0.8), 300, -100), { x: 0, y: 25, width: 3000, height: 3750 }));
  test('free axis', () => {
    expect(freeAxis(L, c)).toBe('x');
    expect(freeAxis(P, largestCrop(P, 0.8))).toBe('y');
    expect(freeAxis(exact, largestCrop(exact, 0.8))).toBeNull();
  });
  test('exact-ratio photo never moves', () =>
    expect(dragCrop(exact, largestCrop(exact, 0.8), 50, 50)).toEqual({ x: 0, y: 0, width: 1080, height: 1350 }));
});

describe('safe area and fit', () => {
  test('safe area 1440×2560', () => close(safeRect({ width: 1440, height: 2560 }), { x: 86.4, y: 358.4, width: 1267.2, height: 1305.6 }));
  test('safe area 1080×1920', () => close(safeRect({ width: 1080, height: 1920 }), { x: 64.8, y: 268.8, width: 950.4, height: 979.2 }));
  test('crop mode passes the crop through', () => {
    const f = crop(L, 0.8);
    expect(frameLayout(L, feed, f)).toEqual({ mode: 'crop', crop: f.crop });
  });
  test('feed fit: contained in full canvas, background covers it', () => {
    const l = fitPhoto(frameLayout(L, feed, fit(L, 0.8)));
    close(l.photo, { x: 0, y: 360, width: 1440, height: 1080 });
    close(l.background, { x: -480, y: 0, width: 2400, height: 1800 });
  });
  test.each([
    ['landscape', L, { x: 86.4, y: 536, width: 1267.2, height: 950.4 }],
    ['portrait', P, { x: 230.4, y: 358.4, width: 979.2, height: 1305.6 }],
    ['square', { width: 2000, height: 2000 }, { x: 86.4, y: 377.6, width: 1267.2, height: 1267.2 }],
  ])('story-reel fit keeps a %s photo inside the safe area', (_n, src, expected) =>
    close(fitPhoto(frameLayout(src, story, fit(src, 9 / 16))).photo, expected));
  test('whatsapp fit is story-reel scaled by 0.75', () =>
    close(fitPhoto(frameLayout(P, wa, fit(P, 9 / 16))).photo, { x: 172.8, y: 268.8, width: 734.4, height: 979.2 }));
  test('whatsapp takes the story-reel framing', () => {
    const fr: Framings = { feed: crop(L, 0.8), 'story-reel': fit(L, 9 / 16) };
    expect(framingFor(fr, wa)).toBe(fr['story-reel']);
    expect(framingFor(fr, feed)).toBe(fr.feed);
  });
});

describe('softInfo', () => {
  test('crop: 960 px wide photo for the 1440 feed file is soft', () => {
    const s = { width: 960, height: 1280 };
    expect(softInfo(s, feed, crop(s, 0.8), 1)).toEqual({ factor: 1.5, sourceWidth: 960, neededWidth: 1080, soft: true });
  });
  test('crop: 1080 px wide is fine', () => {
    const s = { width: 1080, height: 1350 };
    const info = softInfo(s, feed, crop(s, 0.8), 1);
    expect(info.factor).toBeCloseTo(4 / 3, 6);
    expect(info.soft).toBe(false);
  });
  test('fit: 600×600 on story-reel is soft', () => {
    const s = { width: 600, height: 600 };
    const info = softInfo(s, story, fit(s, 9 / 16), 1);
    expect(info.factor).toBeCloseTo(2.112, 6);
    expect(info).toMatchObject({ sourceWidth: 600, neededWidth: 950, soft: true });
  });
  test('fit: 1000×1000 on story-reel is fine', () => {
    const s = { width: 1000, height: 1000 };
    expect(softInfo(s, story, fit(s, 9 / 16), 1).soft).toBe(false);
  });
  test('whatsapp is judged against its own 1080 output', () => {
    const s = { width: 1000, height: 1500 };
    expect(softInfo(s, story, crop(s, 9 / 16), 1).soft).toBe(true); // 1440 / 843.75
    expect(softInfo(s, wa, crop(s, 9 / 16), 1).soft).toBe(false); // 1080 / 843.75
    expect(softInfo(s, wa, crop(s, 9 / 16), 1).sourceWidth).toBe(844);
  });
});

describe('softInfo on photos shrunk at load', () => {
  // exportScale shrinks a huge photo to the 16 MP cap, so its exports can be soft even though the original is large.
  const wide = { width: 20000, height: 3000 };
  test('a very wide photo is soft on 9:16 once its real pixels are counted', () => {
    const scale = exportScale(wide);
    const info = softInfo(wide, story, crop(wide, 9 / 16), scale);
    expect(info.factor).toBeCloseTo(1440 / (1687.5 * scale), 6); // about 1.65
    expect(info).toMatchObject({ sourceWidth: 871, soft: true });
    expect(softInfo(wide, story, crop(wide, 9 / 16), 1).soft).toBe(false); // what the original alone suggests
  });
  test('a wide photo that is only a little enlarged gets no warning', () => {
    const w = { width: 12000, height: 3000 };
    const info = softInfo(w, story, crop(w, 9 / 16), exportScale(w));
    expect(info.factor).toBeCloseTo(1.28, 2);
    expect(info.soft).toBe(false);
  });
  test('an ordinary large photo is never soft', () => {
    for (const s of [L, P]) for (const f of [feed, story, wa]) expect(softInfo(s, f, crop(s, aspectOf(f)), exportScale(s)).soft).toBe(false);
  });
});

describe('exportScale', () => {
  test('never enlarges a small photo', () => expect(exportScale({ width: 1000, height: 800 })).toBe(1));
  test('a 1440×2560 photo is kept as is', () => expect(exportScale({ width: 1440, height: 2560 })).toBe(1));
  test('keeps just enough for the largest output', () => {
    expect(exportScale({ width: 8000, height: 6000 })).toBeCloseTo(1440 / 3375, 6);
    expect(exportScale(L)).toBeCloseTo(1440 / 1687.5, 6);
  });
  test('caps huge panoramas at 16 MP', () => {
    const s = exportScale({ width: 16000, height: 3000 });
    expect(s).toBeCloseTo(Math.sqrt(16e6 / 48e6), 6);
    expect(16000 * 3000 * s * s).toBeLessThanOrEqual(16e6 + 1);
  });
});

describe('halvingSteps', () => {
  // Canvas drawImage samples instead of averaging when shrinking more than 2×,
  // so big reductions go through halves first.
  test('halves until the last draw shrinks by less than 2×', () =>
    expect(halvingSteps({ width: 2100, height: 100 }, { width: 300, height: 14 })).toEqual([
      { width: 1050, height: 50 },
      { width: 525, height: 25 },
    ]));
  test('exactly 2× is one halving step', () =>
    expect(halvingSteps({ width: 2000, height: 1000 }, { width: 1000, height: 500 })).toEqual([{ width: 1000, height: 500 }]));
  test('no steps when shrinking by less than 2×', () =>
    expect(halvingSteps({ width: 1500, height: 1000 }, { width: 1000, height: 667 })).toEqual([]));
  test('no steps when enlarging', () =>
    expect(halvingSteps({ width: 600, height: 600 }, { width: 1267, height: 1267 })).toEqual([]));
});
