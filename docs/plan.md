# Ad Size Kit Implementation Plan

Original build plan. For current decisions, see [docs/design.md](design.md).

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a page that runs only in the browser. It turns one product photo into three JPEGs, each framed around the product:
- Meta Feed (4:5)
- Meta Stories & Reels (9:16)
- WhatsApp Status (9:16)

It also has a safe-zone overlay, phone previews, warnings for photos that will look soft, and a pre-launch checklist.

**Architecture:** A static Vite + TypeScript site with no UI framework.
- **Pure modules, tested with Vitest, hold all the maths:** crop, drag, fit, safe zone, soft check, decode size and file names.
- **A thin canvas and DOM layer** draws the previews and the exports from those results.
- **smartcrop** suggests the starting crop, and **fflate** builds the zip.
- **A Content-Security-Policy meta tag, added only at build time,** blocks every request to another site. Vercel Web Analytics works because it is served from the same site.

**Tech Stack:** Node ≥ 22.12 (CI uses the current LTS), TypeScript ^7.0.2, Vite ^8.4.1, Vitest ^5.1.2, smartcrop ^2.0.5, fflate ^0.8.3, @vercel/analytics ^2.0.1. This combination was checked in a scratch project on 4 Dec 2026: type-check, tests and build all pass, and smartcrop ships its own types.

**Spec:** `docs/design.md`

## Global Constraints

- **Name and wording:**
  - Product name: "Ad Size Kit".
  - Tagline: "Free image sizes for Meta ads and WhatsApp Status".
  - Tab title: "Ad Size Kit: free Meta ad image resizer".
  - Privacy line: "Your photos never leave this device."
  - Copy is plain, short English for non-designers.
- **No logos.** No Meta, Instagram or WhatsApp logos or trademarked icons anywhere, including the phone mock-ups.
- **Outputs:**
  - `feed`: 1440×1800
  - `story-reel`: 1440×2560
  - `whatsapp`: 1080×1920, with exactly the same framing as `story-reel`
  - JPEG quality 0.92
- **Safe zone:** top 0.14, bottom 0.35, left 0.06 and right 0.06 of the canvas.
- **Soft warning:**
  - Shown when the factor is greater than 1.34.
  - Needed width = `Math.round(drawn width × 0.75)`.
  - Uses the original photo's dimensions.
  - Never blocks a download.
- **Memory:**
  - No canvas over 16,000,000 px.
  - Preview copy at most 2048 px on its long side.
  - Never more than one full-size decoded copy of the photo at a time.
  - Never use `ctx.filter`, because iOS Safari doesn't support it.
- **Privacy:**
  - No requests to other sites at runtime.
  - No inline `<script>`, `<style>` or `style=""` in `index.html` (the CSP forbids them). Set styles from `src/styles.css`, or from JS via `el.style` or `style.setProperty`.
  - Never call analytics `track()`.
- **Dependencies:** only the six packages above.
- **Modules that tests import** must not touch the DOM at import time. Vitest runs in its default Node environment.
- **Git:**
  - Commit locally on `master`.
  - Never create a GitHub repo, push, or change anything on GitHub or Vercel.
  - End commit messages with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

These are the input classes most likely to bite a real user. Each has a pinned check in the task named.

1. **Swiping on a preview to scroll the page on a phone.** The page scrolls along the axis the crop can't move, and only swipes along the free axis move the crop. (Task 5)
2. **Choosing another photo while one is still loading, or after making adjustments.** The newest photo wins, the framings reset, file names use the new photo's name, and the old canvases are released. (Task 4 and Task 7)
3. **Share is cancelled, or the iPhone refuses to share because the tap "expired" while the JPEG was being made.** A cancel shows no error. A refused share turns the button into "Tap again to share", with the file ready. (Task 7)
4. **A file the browser can't decode.** Examples: HEIC on Android or desktop, a dropped PDF, a corrupt JPEG. A friendly message appears and any previous photo stays on screen. (Task 4)
5. **Photos of 50 MP or more, and panoramas.** The decoded copy is never over 16 MP, never larger than the outputs need, and small photos are never enlarged when decoded. (Task 2 tests and Task 4 manual check)

## File Structure

```
index.html                page markup: header, picker, results, checklist, footer
vite.config.ts            Vite + Vitest config; registers cspPlugin
src/formats.ts            Size/Rect types, format specs and every number from the spec
src/naming.ts             file and zip names
src/geometry.ts           pure maths: crop, drag, free axis, safe rect, fit/cover, layout, soft info, decode scale
src/csp.ts                CSP policy string + build-only Vite plugin
src/load.ts               File → LoadedPhoto (flattened on white, capped source + preview copy)
src/smart.ts              smartcrop adapter → suggested crop in original px
src/render.ts             draws a Layout onto any canvas (preview or export), blurred background
src/export.ts             JPEG render, download, share, zip
src/ui/card.ts            one format card: preview, Crop/Fit, warning, buttons
src/ui/drag.ts            pointer drag + touchActionFor
src/ui/phone-views.ts     9:16 view switch + safe-zone / Story / Reel overlays
src/main.ts               state, wiring, analytics
src/styles.css            all styles, mobile first, system fonts only
tests/*.test.ts           Vitest
.github/workflows/ci.yml  CI
```

---

### Task 1: Scaffold, formats, file names, CI

**Files:**
- Create:
  - `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`
  - `index.html` (placeholder)
  - `src/main.ts` (placeholder)
  - `src/formats.ts`, `src/naming.ts`
  - `.github/workflows/ci.yml`
- Modify: `.gitignore`
- Test: `tests/formats.test.ts`, `tests/naming.test.ts`

**Interfaces:**
- Produces:
```ts
// src/formats.ts
export interface Size { width: number; height: number }
export interface Rect extends Size { x: number; y: number }
export type FormatId = 'feed' | 'story-reel' | 'whatsapp';
export type OwnFramingId = 'feed' | 'story-reel';
export interface FormatSpec {
  id: FormatId;
  label: string;                    // 'Meta Feed (4:5)' | 'Meta Stories & Reels (9:16)' | 'WhatsApp Status (9:16)'
  ratio: readonly [number, number]; // [4, 5] | [9, 16] | [9, 16]
  output: Size;
  safeZone: boolean;                // Fit is contained in the safe area
  phoneViews: boolean;              // card shows Safe zone / Story / Reel / Clean
  framingFrom: OwnFramingId;        // whatsapp → 'story-reel'
  fileSuffix: string;               // 'meta-feed_4x5' | 'meta-stories-reels_9x16' | 'whatsapp-status_9x16'
}
export const FORMATS: readonly FormatSpec[];          // order: feed, story-reel, whatsapp
export function getFormat(id: FormatId): FormatSpec;
export function aspect(format: FormatSpec): number;  // ratio[0] / ratio[1]
export const SAFE_ZONE: { readonly top: 0.14; readonly bottom: 0.35; readonly left: 0.06; readonly right: 0.06 };
export const SOFT_THRESHOLD = 1.34;
export const SOFT_NEEDED_FRACTION = 0.75;
export const JPEG_QUALITY = 0.92;
export const MAX_CANVAS_PIXELS = 16_000_000;
export const PREVIEW_MAX_SIDE = 2048;
export const LAST_CHECKED = '4 Dec 2026';
export const SOURCES: readonly { label: string; url: string }[]; // labels: 'Facebook Feed image specs', 'Instagram Stories image specs', 'Instagram Reels image specs'
// src/naming.ts
export function baseName(fileName: string): string;
export function fileNameFor(base: string, format: FormatSpec): string; // `${base}_${format.fileSuffix}.jpg`
export function zipName(base: string): string;                         // `${base}_ad-sizes.zip`
```

- [ ] **Step 1: Scaffold the project**

```bash
npm init -y
npm i -D vite@^8.4.1 typescript@^7.0.2 vitest@^5.1.2
```

Edit `package.json`:
- `"name": "ad-size-kit"`, `"private": true`, `"type": "module"`
- `"engines": { "node": ">=22.12.0" }`
- scripts:
  - `"dev": "vite"`
  - `"build": "vite build"`
  - `"preview": "vite preview"`
  - `"typecheck": "tsc -p ."`
  - `"test": "vitest run"`

Remove the `main` field and the default `test` script that `npm init` adds.

`tsconfig.json`, verified working with TypeScript 7:
```json
{
  "compilerOptions": {
    "target": "ES2022", "module": "ESNext", "moduleResolution": "bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"], "types": ["vite/client"],
    "strict": true, "noEmit": true, "skipLibCheck": true
  },
  "include": ["src", "tests", "vite.config.ts"]
}
```

`vite.config.ts`: `defineConfig` from `vitest/config`, with `test: { include: ['tests/**/*.test.ts'] }`.

`.gitignore`: add the lines `node_modules/` and `dist/`.

Placeholders:
- `index.html`: `<!doctype html>`, `lang="en"`, the viewport meta, `<title>Ad Size Kit: free Meta ad image resizer</title>`, and `<script type="module" src="/src/main.ts"></script>`.
- `src/main.ts`: `export {};`.

- [ ] **Step 2: Write the failing tests**

`tests/formats.test.ts`:
```ts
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
    'https://www.facebook.com/business/ads-guide/update/image/instagram-story',
    'https://www.facebook.com/business/ads-guide/update/image/instagram-reels',
  ]);
  expect(LAST_CHECKED).toBe('4 Dec 2026');
});
```

`tests/naming.test.ts`:
```ts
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
```

- [ ] **Step 3: Run the tests and confirm they fail**

Run: `npm test`
Expected: FAIL, with the modules not found.

- [ ] **Step 4: Implement `src/formats.ts` and `src/naming.ts`**

`baseName` rule, in this order:
1. Remove the final extension (`/\.[^.]*$/`).
2. Replace each run of `[\\/:*?"<>|\u0000-\u001f\s]` with `-`.
3. Trim `-` and `.` from both ends.
4. Cut to 80 characters, then trim trailing `-` and `.` again.
5. If nothing is left, return `'photo'`.

Unicode letters are kept.

- [ ] **Step 5: Run the tests and type-check, and confirm they pass**

Run: `npm test && npm run typecheck`
Expected: all tests PASS, and `tsc` exits 0 with no output.

- [ ] **Step 6: Add the CI workflow `.github/workflows/ci.yml`**

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: lts/*
          cache: npm
      - run: npm ci
      - run: npm run typecheck
      - run: npm test
      - run: npm run build
```

Run: `npm ci && npm run typecheck && npm test && npm run build`
Expected: every command exits 0, and `dist/index.html` exists. This mirrors CI locally.

- [ ] **Step 7: Commit**

```bash
git add .gitignore package.json package-lock.json tsconfig.json vite.config.ts index.html src tests .github
git commit -m "chore: scaffold Vite + TS project with formats, file names and CI"
```

---

### Task 2: Geometry

**Files:**
- Create: `src/geometry.ts`
- Test: `tests/geometry.test.ts`

**Interfaces:**
- Consumes: `Size`, `Rect`, `FormatSpec`, `OwnFramingId`, `FORMATS`, `aspect`, `SAFE_ZONE`, `SOFT_THRESHOLD`, `SOFT_NEEDED_FRACTION` and `MAX_CANVAS_PIXELS`, all from Task 1.
- Produces:
```ts
export type Mode = 'crop' | 'fit';
export interface Framing { mode: Mode; crop: Rect }            // crop in original-photo px
export type Framings = Record<OwnFramingId, Framing>;
export type Axis = 'x' | 'y' | null;
export type Layout =
  | { mode: 'crop'; crop: Rect }                               // original px, drawn over the whole output
  | { mode: 'fit'; photo: Rect; background: Rect };            // both in output px
export interface SoftInfo { factor: number; sourceWidth: number; neededWidth: number; soft: boolean }

export function largestCrop(source: Size, aspect: number): Rect;                       // centred
export function cropFromSuggestion(source: Size, aspect: number, suggestion: Rect | null): Rect;
export function dragCrop(source: Size, crop: Rect, dx: number, dy: number): Rect;    // moves the crop, clamped
export function freeAxis(source: Size, crop: Rect): Axis;                            // slack > 0.5 px
export function safeRect(canvas: Size): Rect;
export function containIn(source: Size, box: Rect): Rect;                            // centred in box
export function coverIn(source: Size, canvas: Size): Rect;                           // centred, may overflow
export function framingFor(framings: Framings, format: FormatSpec): Framing;         // framings[format.framingFrom]
export function frameLayout(original: Size, format: FormatSpec, framing: Framing): Layout;
export function softInfo(original: Size, format: FormatSpec, framing: Framing): SoftInfo;
export function exportScale(original: Size): number;
```

- [ ] **Step 1: Write the failing tests in `tests/geometry.test.ts`**

```ts
import { describe, expect, test } from 'vitest';
import { getFormat, type Rect, type Size } from '../src/formats';
import {
  largestCrop, cropFromSuggestion, dragCrop, freeAxis, safeRect, frameLayout,
  framingFor, softInfo, exportScale, type Framings, type Layout,
} from '../src/geometry';

const close = (a: Rect, e: Rect) => {
  for (const k of ['x', 'y', 'width', 'height'] as const) expect(a[k]).toBeCloseTo(e[k], 6);
};
const fitPhoto = (l: Layout) => { if (l.mode !== 'fit') throw new Error('expected fit'); return l; };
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
    expect(softInfo(s, feed, crop(s, 0.8))).toEqual({ factor: 1.5, sourceWidth: 960, neededWidth: 1080, soft: true });
  });
  test('crop: 1080 px wide is fine', () => {
    const s = { width: 1080, height: 1350 };
    const info = softInfo(s, feed, crop(s, 0.8));
    expect(info.factor).toBeCloseTo(4 / 3, 6);
    expect(info.soft).toBe(false);
  });
  test('fit: 600×600 on story-reel is soft', () => {
    const s = { width: 600, height: 600 };
    const info = softInfo(s, story, fit(s, 9 / 16));
    expect(info.factor).toBeCloseTo(2.112, 6);
    expect(info).toMatchObject({ sourceWidth: 600, neededWidth: 950, soft: true });
  });
  test('fit: 1000×1000 on story-reel is fine', () => {
    const s = { width: 1000, height: 1000 };
    expect(softInfo(s, story, fit(s, 9 / 16)).soft).toBe(false);
  });
  test('whatsapp is judged against its own 1080 output', () => {
    const s = { width: 1000, height: 1500 };
    expect(softInfo(s, story, crop(s, 9 / 16)).soft).toBe(true);  // 1440 / 843.75
    expect(softInfo(s, wa, crop(s, 9 / 16)).soft).toBe(false);    // 1080 / 843.75
    expect(softInfo(s, wa, crop(s, 9 / 16)).sourceWidth).toBe(844);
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
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npm test -- tests/geometry.test.ts`
Expected: FAIL, with the module not found.

- [ ] **Step 3: Implement `src/geometry.ts`**

The rules below are not fixed by the signatures, so follow them exactly:

- **`dragCrop`** adds `dx` and `dy` to the crop's position. It then clamps x to `[0, source.width − crop.width]` and y to `[0, source.height − crop.height]`, and the size never changes. The UI passes negated finger deltas, so the picture follows the finger.
- **`frameLayout`:**
  - In crop mode it returns `{ mode: 'crop', crop: framing.crop }`.
  - In fit mode, `photo = containIn(original, format.safeZone ? safeRect(format.output) : { x: 0, y: 0, ...format.output })` and `background = coverIn(original, format.output)`.
- **`softInfo`:**
  - Crop mode: `sourceWidth = crop.width` and `drawn = output.width`.
  - Fit mode: `sourceWidth = original.width` and `drawn = photo.width`.
  - Then `factor = drawn / sourceWidth`, `soft = factor > SOFT_THRESHOLD`, `neededWidth = Math.round(drawn × SOFT_NEEDED_FRACTION)`, and the returned `sourceWidth` is rounded.
- **`exportScale`** is `min(1, max over FORMATS of f.output.width / largestCrop(original, aspect(f)).width, sqrt(MAX_CANVAS_PIXELS / (w·h)))`.

- [ ] **Step 4: Run the tests and type-check, and confirm they pass**

Run: `npm test && npm run typecheck`
Expected: all PASS, and `tsc` exits 0.

- [ ] **Step 5: Commit**

```bash
git add src/geometry.ts tests/geometry.test.ts
git commit -m "feat: add crop, fit, safe-zone, soft-image and decode-size maths"
```

---

### Task 3: Privacy: CSP and analytics

**Files:**
- Create: `src/csp.ts`
- Modify: `vite.config.ts` (add `plugins: [cspPlugin()]`), `src/main.ts`, `package.json`
- Test: `tests/csp.test.ts`

**Interfaces:**
- Produces:
```ts
export const CSP_POLICY: string;
export function cspPlugin(): Plugin; // `import type { Plugin } from 'vite'`; apply: 'build'; transformIndexHtml is a plain function
```

- [ ] **Step 1: Write the failing test in `tests/csp.test.ts`**

```ts
import { expect, test } from 'vitest';
import type { HtmlTagDescriptor } from 'vite';
import { CSP_POLICY, cspPlugin } from '../src/csp';

test('policy allows only this site, plus blob/data images', () => {
  expect(CSP_POLICY).toBe(
    "default-src 'self'; script-src 'self'; connect-src 'self'; img-src 'self' blob: data:; object-src 'none'; base-uri 'self'; form-action 'none'",
  );
});
test('plugin runs only on build and prepends the meta tag', () => {
  const plugin = cspPlugin();
  expect(plugin.apply).toBe('build');
  const transform = plugin.transformIndexHtml as () => HtmlTagDescriptor[];
  expect(transform()).toEqual([
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP_POLICY }, injectTo: 'head-prepend' },
  ]);
});
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `npm test -- tests/csp.test.ts`
Expected: FAIL, with the module not found.

- [ ] **Step 3: Implement `src/csp.ts`, register the plugin in `vite.config.ts`, and add analytics**

```bash
npm i @vercel/analytics@^2.0.1
```

In `src/main.ts`, these exact lines (the spec requires production-only, page views only):
```ts
import { inject } from '@vercel/analytics';
if (import.meta.env.PROD) inject({ mode: 'production' });
```

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `npm test && npm run typecheck`
Expected: all PASS.

- [ ] **Step 5: Check the built page**

Run: `npm run build && grep -c 'http-equiv="Content-Security-Policy"' dist/index.html && grep -c '<script>' dist/index.html; grep -l '_vercel/insights/script.js' dist/assets/*.js`
Expected:
- the first count is `1`
- the second count is `0` (no inline scripts)
- one JS file is listed

Then run `npm run preview`, open the page, and check the console. The only expected error is a 404 for `/_vercel/insights/script.js`, which is normal outside Vercel. There must be no CSP violations.

- [ ] **Step 6: Commit**

```bash
git add src/csp.ts src/main.ts vite.config.ts tests/csp.test.ts package.json package-lock.json
git commit -m "feat: block outside requests with a build-time CSP; add page-view analytics"
```

---

### Task 4: Load a photo and show three previews

**Files:**
- Create:
  - `src/load.ts`, `src/smart.ts`, `src/render.ts`
  - `src/ui/card.ts`
  - `src/styles.css`
- Modify: `index.html`, `src/main.ts`, `package.json`

**Interfaces:**
- Consumes: Task 1 (`FORMATS`, `getFormat`, `aspect`, `PREVIEW_MAX_SIDE`, `baseName`) and Task 2 (`exportScale`, `cropFromSuggestion`, `frameLayout`, `framingFor`, `softInfo`, `Framing`, `Framings`, `Layout`, `Mode`).
- Produces:
```ts
// src/load.ts
export interface LoadedPhoto {
  baseName: string;            // from baseName(file.name)
  original: Size;              // as displayed (EXIF orientation applied)
  source: HTMLCanvasElement;   // flattened on white, scaled by exportScale(original)
  sourceScale: number;         // source px per original px
  preview: HTMLCanvasElement;  // long side ≤ PREVIEW_MAX_SIDE, drawn from source
  previewScale: number;        // preview px per original px
}
export class UnsupportedImageError extends Error {}
export function loadPhoto(file: File): Promise<LoadedPhoto>;
export function releasePhoto(photo: LoadedPhoto): void;      // zero both canvases' sizes
// src/smart.ts
export function suggestCrop(photo: LoadedPhoto, format: FormatSpec): Promise<Rect | null>; // original px; null on any failure
// src/render.ts
export function drawFrame(ctx: CanvasRenderingContext2D, image: CanvasImageSource, imageScale: number,
  layout: Layout, format: FormatSpec, out: Size): void;     // imageScale = image px per original px
// src/ui/card.ts
export interface CardCallbacks { onModeChange(mode: Mode): void }     // Tasks 5 and 7 add members
export interface CardHandle {
  element: HTMLElement; previewWrap: HTMLElement; canvas: HTMLCanvasElement;
  update(photo: LoadedPhoto, framing: Framing): void;
}
export function createCard(format: FormatSpec, callbacks: CardCallbacks): CardHandle;
```

- [ ] **Step 1: Make test photos in the scratchpad (not the repo)**

Use PowerShell with `System.Drawing` to save these files:
- `landscape.jpg`: 4000×3000, grey, with a red disc 600 px across, centred at (3300, 1500)
- `portrait.jpg`: 3000×4000, with a disc low in the frame at (1500, 3300)
- `small.jpg`: 600×600
- `exact.jpg`: 1080×1350
- `big.jpg`: 8000×6000
- `pano.jpg`: 16000×3000
- `cutout.png`: 1200×1200, transparent, with a centred blue square
- `fake.jpg`: any PDF, renamed

- [ ] **Step 2: Install smartcrop and write `index.html`**

```bash
npm i smartcrop@^2.0.5
```

`index.html` structure:
- `<link rel="stylesheet" href="/src/styles.css">` in the head
- `<header>`:
  - `<h1>Ad Size Kit</h1>`
  - the tagline
  - the privacy line
- `#picker`:
  - a large label button "Choose a photo" wrapping a hidden `<input type="file" id="file" accept="image/jpeg,image/png,image/webp">`
  - the text "or drop it here", with class `desktop-only`
  - `<p id="status" role="status">`, used for "Preparing your photo…"
  - `<p id="error" role="alert" hidden>`
- `#results`, hidden until a photo is loaded:
  - a toolbar with `<button id="another">Choose another photo</button>`
  - `<div id="cards">`
- `<section id="checklist">` and `<footer>` as placeholders, filled in Task 8

Remember: no inline styles or scripts.

- [ ] **Step 3: Implement `src/load.ts`**

1. Create an object URL for the file and a `new Image()`, then `await img.decode()`.
2. If decoding fails, or the decoded size is 0, throw `UnsupportedImageError`.
3. `original` is `naturalWidth` by `naturalHeight`. Browsers apply EXIF orientation to these.
4. Create the source canvas at `max(1, round(original × exportScale(original)))`. Fill it `#fff`, then `drawImage(img)` onto it.
5. Revoke the URL and set `img.src = ''`.
6. Create the preview canvas from the source, with its long side capped at `PREVIEW_MAX_SIDE`.

- [ ] **Step 4: Implement `src/smart.ts` and `src/render.ts`**

`smart.ts`:
- Call `smartcrop.crop(photo.preview, { width: format.ratio[0], height: format.ratio[1], minScale: 1 })`.
- Divide `topCrop` by `previewScale` to get original pixels.
- Catch everything and return `null`.

`render.ts`:
- **Crop layout:** `drawImage` from `crop × imageScale` onto the whole of `out`.
- **Fit layout:**
  1. Let `k = out.width / format.output.width`.
  2. Background: draw the image at `background × k ÷ 24` onto a small canvas of `ceil(out ÷ 24)`. Draw that small canvas back up over the whole of `out` with `imageSmoothingQuality = 'high'`.
  3. Fill `rgba(0,0,0,0.25)` over it.
  4. Draw the image at `photo × k`.
- No `ctx.filter`.

- [ ] **Step 5: Implement `src/ui/card.ts`**

The card contains, in order:
- `<h2>{label}</h2>`
- `<p>` showing the output size, for example "1440 × 1800 px"
- a Crop / Fit switch: two buttons with `aria-pressed`. It is left out when `format.framingFrom !== format.id`, and the WhatsApp card shows the note "Same framing as Stories & Reels" instead.
- the preview wrapper, with `style.aspectRatio = '${ratio[0]} / ${ratio[1]}'` set from JS, holding a `<canvas>`
- the warning `<p>`, hidden unless soft:
  - first line: "This photo is small for this size and may look soft on phones. Use a larger original if you have one."
  - second line: "Photo area: {sourceWidth} px wide · needs about {neededWidth}"
- an actions row, filled in Task 7

`update()` does the following:
- sizes the canvas to the wrapper's CSS width × `min(devicePixelRatio, 2)`
- calls `drawFrame(ctx, photo.preview, photo.previewScale, frameLayout(...), format, canvasSize)`
- refreshes the warning from `softInfo`

A `ResizeObserver` on the wrapper re-runs the last `update`.

- [ ] **Step 6: Implement `src/main.ts` state and loading**

State: `photo: LoadedPhoto | null`, `framings: Framings`, and `loadToken: number`.

`choose(file)`:
1. Increments the token and shows "Preparing your photo…".
2. Loads the photo and gets both suggestions with `Promise.all`.
3. If the token has changed by then, releases the new photo and returns.
4. Otherwise releases the old photo and sets `framings` to `{ mode: 'crop', crop: cropFromSuggestion(...) }` for `feed` and `story-reel`.
5. Updates all three cards with `framingFor` and shows `#results`.

On error, if the token still matches:
- Show "This photo type isn't supported here. Save it as JPG and try again."
- Keep the current photo.
- Clear the error when the next choice succeeds.

`onModeChange` sets the mode and updates the affected cards. A change on `story-reel` also updates `whatsapp`.

"Choose another photo" clicks `#file`. Reset `input.value` after each pick so the same file can be chosen again.

Desktop drag and drop:
- `dragover`: `preventDefault`.
- `drop`: `preventDefault`, then `choose` the first file.

- [ ] **Step 7: Write `src/styles.css`, mobile first**

- System font stack only.
- Cards stacked; at `min-width: 768px` they form three columns.
- `.desktop-only { display: none }` below 768 px.
- The preview canvas fills its wrapper (`width: 100%; height: 100%; display: block`).

- [ ] **Step 8: Verify**

Run: `npm run typecheck && npm test && npm run build`
Expected: all exit 0.

Run `npm run dev` and check in a browser at the dev URL:
- **`landscape.jpg`:** the red disc is fully inside the Feed and 9:16 previews when they first appear (smartcrop).
- **Fit on Feed:** the whole photo is visible, with blurred bands. **Fit on 9:16:** the photo sits between the top 14% and the bottom 35%.
- **The WhatsApp preview** matches the 9:16 preview, including after switching to Fit.
- **`small.jpg`:** soft warnings appear on Feed and Stories & Reels, with numbers.
- **`cutout.png`:** white behind the square, no black.
- **`fake.jpg`** (Review Focus 4): loaded after `landscape.jpg`, it shows the error message and the landscape previews stay.
- **`big.jpg` then immediately `small.jpg`** (Review Focus 2): only `small.jpg` ends up showing.
- **`pano.jpg` and `big.jpg`** (Review Focus 5): they load in a few seconds without the tab crashing. The decoded canvas isn't attached to the page, so its size limit is proven by the `exportScale` tests, not checked here.

- [ ] **Step 9: Commit**

```bash
git add index.html src package.json package-lock.json
git commit -m "feat: load a photo and preview Feed, Stories & Reels and WhatsApp framings"
```

---

### Task 5: Drag to reposition

**Files:**
- Create: `src/ui/drag.ts`
- Modify: `src/ui/card.ts`, `src/main.ts`, `src/styles.css`
- Test: `tests/drag.test.ts`

**Interfaces:**
- Consumes: `Axis`, `Mode`, `freeAxis` and `dragCrop` from Task 2; `CardCallbacks` and `CardHandle` from Task 4.
- Produces:
```ts
export function touchActionFor(axis: Axis, mode: Mode): 'pan-x' | 'pan-y' | 'auto';
export function attachDrag(el: HTMLElement, onMove: (dxCss: number, dyCss: number) => void): () => void; // returns detach
// CardCallbacks gains: onDrag(dxCss: number, dyCss: number): void
```

- [ ] **Step 1: Write the failing test in `tests/drag.test.ts`** (Review Focus 1)

```ts
import { expect, test } from 'vitest';
import { touchActionFor } from '../src/ui/drag';

test.each([
  ['x', 'crop', 'pan-y'],   // crop slides sideways → vertical swipes scroll the page
  ['y', 'crop', 'pan-x'],
  [null, 'crop', 'auto'],   // nothing to move → normal scrolling
  ['x', 'fit', 'auto'],
] as const)('axis %s in %s mode → %s', (axis, mode, expected) => expect(touchActionFor(axis, mode)).toBe(expected));
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `npm test -- tests/drag.test.ts`
Expected: FAIL, with the module not found.

- [ ] **Step 3: Implement `src/ui/drag.ts`**

- `pointerdown` (primary button only) → `setPointerCapture`.
- `pointermove` → report the deltas since the last event.
- `pointerup` or `pointercancel` → end the drag.

- [ ] **Step 4: Wire the drag into the card and `main.ts`**

Card:
- In crop mode with a non-null axis, the card enables drag, sets `cursor: grab` and `canvas.style.touchAction = touchActionFor(...)`, and shows "Drag the picture to adjust" under the preview.
- Otherwise drag is off.

`main.ts` `onDrag`:
1. Let `k = crop.width / canvas.clientWidth`.
2. Set `crop = dragCrop(original, crop, −dx·k, −dy·k)`.
3. Redraw in `requestAnimationFrame`. A `story-reel` drag also redraws `whatsapp`.

- [ ] **Step 5: Verify**

Run: `npm test && npm run typecheck`
Expected: PASS.

In the browser:
- **Desktop:** dragging the 9:16 preview of `landscape.jpg` slides it sideways only, and the WhatsApp preview follows.
- **`portrait.jpg`:** the Feed preview drags up and down only.
- **`exact.jpg`:** the Feed preview doesn't move.
- **Chrome device emulation (touch):**
  - On the 9:16 preview of `landscape.jpg`, a vertical swipe scrolls the page and a horizontal swipe moves the crop.
  - On `exact.jpg`, both swipe directions scroll the page.

- [ ] **Step 6: Commit**

```bash
git add src tests/drag.test.ts
git commit -m "feat: drag previews along the free axis without trapping page scroll"
```

---

### Task 6: 9:16 views: safe zone, Story, Reel, Clean

**Files:**
- Create: `src/ui/phone-views.ts`
- Modify: `src/ui/card.ts`, `src/styles.css`
- Test: `tests/phone-views.test.ts`

**Interfaces:**
- Consumes: `SAFE_ZONE` from Task 1; `CardHandle.previewWrap` from Task 4.
- Produces:
```ts
export type PhoneView = 'safe' | 'story' | 'reel' | 'clean';
export function safeZoneCssVars(): { '--safe-top': string; '--safe-bottom': string; '--safe-side': string };
export function createPhoneViews(): { switcher: HTMLElement; overlay: HTMLElement; setView(view: PhoneView): void };
```

- [ ] **Step 1: Write the failing test in `tests/phone-views.test.ts`**

```ts
import { expect, test } from 'vitest';
import { safeZoneCssVars } from '../src/ui/phone-views';

test('overlay bands come from SAFE_ZONE, without float noise', () => {
  expect(safeZoneCssVars()).toEqual({ '--safe-top': '14%', '--safe-bottom': '35%', '--safe-side': '6%' });
});
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `npm test -- tests/phone-views.test.ts`
Expected: FAIL, with the module not found.

- [ ] **Step 3: Implement `src/ui/phone-views.ts` and use it in cards where `format.phoneViews` is true**

- **Switcher:** four buttons, "Safe zone", "Story", "Reel" and "Clean", with `aria-pressed`. Default: Safe zone.
- **Overlay:**
  - Sits absolutely over the canvas inside `previewWrap`.
  - Uses `pointer-events: none` so drag still works.
  - Gets its CSS variables via `style.setProperty`.
- **Safe zone view:** shaded top, bottom and side bands, a dashed outline of the safe area, and the labels "Covered by name and progress bar" (top) and "Covered by caption and button" (bottom).
- **Story view:**
  - top band: progress bar, a round avatar, "Your brand · Sponsored"
  - bottom band: a "Shop now" button
- **Reel view:**
  - right side band, lower half: a column of three simple, original icons
  - bottom band: brand name, two caption lines, "Shop now"
- **Clean view:** no overlay.
- **Hint:** below this card's preview in crop mode, show "Product in the shaded area? Try Fit."
- **Icons:** generic inline SVG or CSS shapes only.

- [ ] **Step 4: Verify**

Run: `npm test && npm run typecheck`
Expected: PASS.

In the browser, at 360 px wide and on desktop:
- every view lines up with the 14%, 35% and 6% bands
- the labels are readable
- drag still works with the overlay showing
- the hint shows in Crop mode and hides in Fit mode

- [ ] **Step 5: Commit**

```bash
git add src tests/phone-views.test.ts
git commit -m "feat: add safe-zone, Story and Reel views on the 9:16 preview"
```

---

### Task 7: Download, Share, Download all

**Files:**
- Create: `src/export.ts`
- Modify: `src/ui/card.ts`, `src/main.ts`, `index.html` (toolbar button), `package.json`
- Test: `tests/export.test.ts`

**Interfaces:**
- Consumes: `drawFrame` and `LoadedPhoto` from Task 4; `frameLayout` and `framingFor` from Task 2; `fileNameFor`, `zipName` and `JPEG_QUALITY` from Task 1.
- Produces:
```ts
export function renderBlob(photo: LoadedPhoto, format: FormatSpec, framing: Framing): Promise<Blob>;
export function downloadBlob(blob: Blob, fileName: string): void;
export function canShareFiles(): boolean;
export function shareBlob(blob: Blob, fileName: string): Promise<'shared' | 'cancelled' | 'blocked'>;
export function zipFiles(files: { name: string; data: Uint8Array }[]): Uint8Array; // fflate zipSync, level 0
// CardCallbacks gains: onDownload(): void; onShare(): void
```

- [ ] **Step 1: Write the failing test in `tests/export.test.ts`**

```ts
import { expect, test } from 'vitest';
import { unzipSync } from 'fflate';
import { zipFiles } from '../src/export';

test('zips files under their placement names, bytes unchanged', () => {
  const a = new Uint8Array([1, 2, 3]), b = new Uint8Array([4, 5]);
  const out = unzipSync(zipFiles([
    { name: 'x_meta-feed_4x5.jpg', data: a },
    { name: 'x_whatsapp-status_9x16.jpg', data: b },
  ]));
  expect(Object.keys(out)).toEqual(['x_meta-feed_4x5.jpg', 'x_whatsapp-status_9x16.jpg']);
  expect(out['x_meta-feed_4x5.jpg']).toEqual(a);
  expect(out['x_whatsapp-status_9x16.jpg']).toEqual(b);
});
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `npm i fflate@^0.8.3 && npm test -- tests/export.test.ts`
Expected: FAIL, with the module not found.

- [ ] **Step 3: Implement `src/export.ts`**

- **`renderBlob`:**
  1. Create a canvas at `format.output`.
  2. Call `drawFrame(ctx, photo.source, photo.sourceScale, frameLayout(photo.original, format, framing), format, format.output)`.
  3. Call `toBlob('image/jpeg', JPEG_QUALITY)`.
  4. Set the canvas to 0×0.
  5. Reject if the blob is `null`.
- **`canShareFiles`:** `navigator.canShare?.({ files: [new File([new Uint8Array(1)], 'x.jpg', { type: 'image/jpeg' })] }) === true`.
- **`shareBlob`:** calls `navigator.share({ files: [new File([blob], fileName, { type: 'image/jpeg' })] })` and returns:
  - `'cancelled'` on `AbortError`
  - `'blocked'` on `NotAllowedError`
  - and rethrows any other error.

- [ ] **Step 4: Wire the buttons**

Each card:
- **Download** is always shown. It runs `renderBlob`, then `downloadBlob(fileNameFor(photo.baseName, format))`.
- **Share** is shown only when `canShareFiles()` is true. It runs `renderBlob`, then `shareBlob`.
  - `'blocked'` (Review Focus 3): keep the blob and relabel the button "Tap again to share". The next tap calls `shareBlob` on the kept blob straight away. Any framing change or new photo drops the kept blob and restores the label.
  - `'cancelled'`: no message.
- Show "Couldn't make this file. Try again." on that card for any other failure.

Toolbar:
- Add `<button id="download-all" class="desktop-only">Download all (.zip)</button>`.
- It renders the three formats **one at a time**, never holding three canvases at once.
- Then it builds `zipFiles(...)` with `fileNameFor` names, wraps the result in a `Blob` of type `application/zip`, and calls `downloadBlob(zipName(base))`.
- While it runs, the button is disabled and reads "Preparing…".

- [ ] **Step 5: Verify**

Run: `npm test && npm run typecheck && npm run build`
Expected: all PASS.

In the browser with `landscape.jpg`:
- **Download each card.** The files are named `landscape_meta-feed_4x5.jpg`, `landscape_meta-stories-reels_9x16.jpg` and `landscape_whatsapp-status_9x16.jpg`.
- **Check the sizes.** PowerShell `[System.Drawing.Image]::FromFile(path).Size` gives exactly 1440×1800, 1440×2560 and 1080×1920.
- **Check the content:**
  - each file matches its preview
  - the WhatsApp file matches the 9:16 framing
  - no overlay or mock interface appears in any file
- **Fit with `cutout.png`:** the exported files have white behind the square.
- **Download all at ≥ 768 px:** one `landscape_ad-sizes.zip` with the three names. Below 768 px the button is hidden.
- **Load `small.jpg` after `landscape.jpg`** (Review Focus 2): the names start with `small_`.
- **Share,** if the browser supports it: cancelling the share sheet shows no message.

- [ ] **Step 6: Commit**

```bash
git add index.html src tests/export.test.ts package.json package-lock.json
git commit -m "feat: download, share and zip the three files by placement"
```

---

### Task 8: Checklist, footer, final check

**Files:**
- Modify: `index.html`, `src/main.ts`, `src/styles.css`

**Interfaces:**
- Consumes: `SOURCES` and `LAST_CHECKED` from Task 1.

- [ ] **Step 1: Add the checklist to `#checklist`**

Use the heading "Before you launch" and six checkboxes, which are not saved between visits:
1. The product and offer are fully visible in both Meta sizes.
2. On 9:16, nothing important is in the shaded areas.
3. No "may look soft" warnings, or you've accepted them.
4. In Ads Manager, the 4:5 file is on Feed placements and the 9:16 file on Stories and Reels.
5. Review Advantage+ creative enhancements in Ads Manager. They can crop, expand or add to your image; turn off any you don't want.
6. Preview the ad on your own phone before publishing.

- [ ] **Step 2: Fill the footer**

- **Sources:** a list rendered by `main.ts` from `SOURCES`. Each link uses `target="_blank" rel="noopener"`. Below it: "Last checked: " + `LAST_CHECKED`.
- **Static lines:**
  - "Not affiliated with Meta."
  - "Free, no sign-up, no watermark."
  - "Made by `<a href="https://myplaybookclub.com" target="_blank" rel="noopener">MyPlaybookClub</a>`"
  - "We count page visits with Vercel Web Analytics (no cookies). Your photos are never sent anywhere."

- [ ] **Step 3: Final verification**

Run: `npm ci && npm run typecheck && npm test && npm run build && grep -c 'http-equiv="Content-Security-Policy"' dist/index.html`
Expected: all exit 0, and the count is `1`.

Then run `npm run preview` and do a full pass on desktop and in Chrome device emulation (an Android preset and an iPhone preset):
- every Task 4–7 check again, quickly
- the checklist and footer read correctly at 360 px
- the Network panel during a full session (load, drag, Fit, views, Download all) shows only same-origin requests

- [ ] **Step 4: Commit**

```bash
git add index.html src
git commit -m "feat: add pre-launch checklist, sources and footer"
```

---

## Done means

All eight tasks are committed on `master`. `npm ci`, the type-check, `npm test` and `npm run build` all pass locally, and the desktop and emulation checks above pass.

The owner then pushes, so CI runs on GitHub. The owner also creates the Vercel project, turns on Web Analytics, and runs the device checklist below.

## Owner's device checklist (final sign-off, after deploying)

Run these on a mid-range Android phone in Chrome and on an iPhone in Safari:

- [ ] Load a 50 MP-plus photo straight from the camera. The page doesn't crash or reload.
- [ ] iPhone: pick a HEIC photo from the photo library. It loads, because Safari converts it.
- [ ] iPhone: Fit mode shows a blurred background, not a sharp or black one.
- [ ] Download each file, and Share each file to WhatsApp. On iPhone, Share → Save Image puts it in Photos.
- [ ] Drag the 9:16 crop sideways with a finger. A vertical swipe on the same preview still scrolls the page.
- [ ] Upload the 4:5 and 9:16 files in Ads Manager. Its preview shows nothing cut off.
