# Ad Size Kit: design

(The repo is called meta-ad-size-kit. In the app, the product is called **Ad Size Kit**.)

Date: 4 Dec 2026. Status: approved by the owner on 4 Dec 2026, then revised the same day for a global audience. This document is for the builder.

## Why

Small brands and marketers anywhere in the world run their own Meta ads and are not designers. Today they either guess sizes in Canva or upload one image and let Meta auto-crop it, which cuts off the product or the text.

This tool takes one product photo and returns correctly framed files for Meta Feed (4:5), Meta Stories and Reels (9:16), and WhatsApp Status. It runs entirely in the browser. Before downloading, the user can see for themselves whether anything important will sit under Meta's interface.

Success: a non-designer, on their phone, gets all three files from one photo in under a minute, and trusts that the product isn't cut off or covered.

## Goals

1. Export three files from one photo:
   - Meta Feed, 4:5
   - Meta Stories & Reels, 9:16
   - WhatsApp Status, 9:16
2. Crop automatically around the main subject. The user can drag to reposition.
3. A per-format **Fit** option: the whole photo sits on a blurred copy of itself, so a landscape photo doesn't lose most of its width.
4. Warn when the photo is too small and the result will look soft.
5. Show a clear safe-zone overlay on the 9:16 preview.
6. A phone preview that shows mock Story and Reel screens on top of the 9:16 image.
7. A short pre-launch checklist that includes "Review Advantage+ creative enhancements in Ads Manager".
8. Show the source links to Meta's guidance and a "last checked" date in the app.
9. No signup, no watermark, no usage limits. Images never leave the browser, and the app says so. Works well on mobile.
10. On desktop, a **Download all** button saves all three files as one zip, with files named by placement.
11. Automated tests for the crop and safe-zone logic, run on GitHub Actions.
12. Keep the design doc and plan in `docs/`.

## Non-goals (v1)

- AI generation
- Accounts
- An editor (text, stickers, filters, zoom)
- Automatic text detection
- Other ratios (1:1, 1.91:1)
- Several photos at once
- Video

The order for later work is in `docs/roadmap.md`.

## Anti-goals: failure even if it "works"

- **Any image data leaves the device.** The only data sent anywhere is Vercel Web Analytics page views (see Privacy enforcement). No other analytics and no third-party scripts.
- **Exports that Meta will re-crop.** The aspect ratio must be exact.
- **A soft, upscaled image with no warning.**
- **A screen that feels like a design tool.** One photo in, three files out, few controls.
- **The app looks official or affiliated with Meta, Instagram or WhatsApp.** No Meta, Instagram or WhatsApp logos or icons, including in the phone preview. *(My addition.)*

## Constraints

- **Static site, no server.** Everything happens in the browser. The production build is a folder of static files.
- **Mobile first.** Android Chrome and iOS Safari matter equally, and desktop Chrome, Edge, Firefox and Safari must also work. *(My call when the audience went global: in many countries most small-brand owners use iPhones, so iOS is no longer second.)*
  - Phones produce very large photos (50 MP and more), and mobile browsers have limited canvas memory. iOS Safari caps a canvas at about 16.7 MP.
  - Loading a large photo must not crash a mid-range Android phone.
- **iOS Safari does not support `CanvasRenderingContext2D.filter`.** The blurred background must not rely on it.
- **GitHub:** do not create a repository, push, or change anything on GitHub. Add the workflow file only; the owner will create the repo and push after the build.
- **Git:** the local branch is `master`, and there is no remote.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | Static, browser-only site: Vite + TypeScript, no UI framework, `<canvas>` for rendering, `smartcrop` for the starting crop, Vitest for tests. | Small, fast on low-end phones, can be hosted anywhere. Vite is a modest build step, but it brings npm packages, type-checking and a dev server. |
| B | React or Next.js app. | More machinery than one screen needs. Bigger bundle on slow mobile connections. |
| C | Server-side image processing. | Breaks "images never leave the browser". Ruled out. |
| D | Plain HTML/JS with no build step. | Simplest to host, but the npm libraries would have to be vendored by hand and there would be no type-checking. |

The owner approved A.

## Decided by the owner

- **Formats.** Only 4:5 and 9:16, following Meta's guidance, plus a WhatsApp Status file.
- **No text detection.** Users judge text placement themselves using the safe-zone overlay on the 9:16 preview.
- **Crop.** Automatic, keeping the main subject (smartcrop.js or similar), plus drag to reposition.
- **Fit.** Available, with a blurred background.
- **Warnings.** Warn on photos that are too small.
- **Phone preview.** Story and Reel screens on top of the 9:16 preview.
- **Checklist.** Required, and must include the Advantage+ item.
- **Sources.** Source links and a "last checked" date in the app.
- **Free and private.** No signup, watermark or limits. Images stay in the browser, and the app says so. Mobile-friendly.
- **Download all.** A desktop "Download all" zip, with files named by placement.
- **Tests and docs.** Tests for crop and safe-zone logic on GitHub Actions. Docs in `docs/`.
- **GitHub.** No GitHub actions by the builder beyond adding the workflow file.
- **Name.** The app is called **Ad Size Kit**, with the line "Free image sizes for Meta ads and WhatsApp Status" under it. The browser tab title is "Ad Size Kit: free Meta ad image resizer". "Meta" appears only where it describes what the tool is for, never as part of the name.
- **Analytics.** Vercel Web Analytics for page views only: cookieless, served from the same site, and it never touches photos. The browser block stays on for everything else. The promise stays "Your photos never leave this device".
- **Credit.** The footer says "Made by MyPlaybookClub", linking to https://myplaybookclub.com.
- **Audience: global** (changed on 4 Dec 2026). The tool is for small brands and marketers anywhere who run their own Meta ads. All copy is plain English, with no mention of India or any one country. The WhatsApp Status export stays, because WhatsApp is used worldwide.

Agreed in conversation, from my proposal:

- **Export sizes** follow Meta's current Ads Guide: 1440×1800 and 1440×2560.
- **One safe zone** covers both Stories and Reels, because Meta's pages now give identical figures.
- **WhatsApp Status** uses the same framing as the 9:16 ad and is exported as its own 1080×1920 file.
- **One image at a time.**
- **Plain English text**, with no regional references.

## Reference figures

Meta's Ads Guide, checked 4 Dec 2026:

| Placement | Ratio | Recommended | Minimum | Safe zone | Source |
|---|---|---|---|---|---|
| Facebook Feed (image) | 4:5 | 1440×1800 | 600 wide, 750 tall | none given | https://www.facebook.com/business/ads-guide/update/image/facebook-feed |
| Instagram Stories (image) | 9:16 | 1440×2560 | 500 wide | 14% top, 35% bottom, 6% each side | https://www.facebook.com/business/ads-guide/update/image/instagram-story |
| Instagram Reels (image) | 9:16 | 1440×2560 | 500 wide | 14% top, 35% bottom, 6% each side | https://www.facebook.com/business/ads-guide/update/image/instagram-reels |

All three placements accept JPG or PNG up to 30 MB.

## The design

### Formats

These are defined once, in one module, together with the source links and the last-checked date. Updating the guidance later means editing only that module.

| id | Label in app | Output | Framing | Overlay | File name |
|---|---|---|---|---|---|
| `feed` | Meta Feed (4:5) | 1440×1800 | own crop/fit and position | none | `<name>_meta-feed_4x5.jpg` |
| `story-reel` | Meta Stories & Reels (9:16) | 1440×2560 | own crop/fit and position | safe zone, Story, Reel | `<name>_meta-stories-reels_9x16.jpg` |
| `whatsapp` | WhatsApp Status (9:16) | 1080×1920 | mirrors `story-reel` exactly | none | `<name>_whatsapp-status_9x16.jpg` |

- `<name>` is the original file name without its extension, made safe for file systems. If nothing usable is left, it becomes `photo`.
- The zip is `<name>_ad-sizes.zip` and holds the three files.

### Crop mode (default)

- The crop is always the **largest rectangle of the target ratio** that fits inside the photo. Only its position changes; there is no zoom. This keeps the most pixels and makes drag behaviour predictable.
- Because the size is fixed, the crop can move along one axis at most:
  - For almost every photo, the 9:16 crop uses the full height and slides only sideways.
  - The 4:5 crop slides sideways for landscape photos and up and down for tall ones.
  - If the photo already has the target ratio, nothing moves.
- The **starting position** comes from smartcrop, called with the target ratio and `minScale: 1`, so it only picks a position. Run it on a downscaled copy for speed. If it fails, start centred.
- **Drag** moves the crop along its free axis and is clamped to the photo's edges. The drag is in preview pixels, converted to photo pixels. It works with mouse and touch (pointer events).
  - On a touch screen, a crop that slides up and down moves only after press-and-hold (about a third of a second), and its hint says so. Otherwise a vertical swipe over a portrait photo's Feed preview could never scroll the page. Sideways crops still move at once. *(Builder's call after the final review.)*
- **Each format keeps its own position.** `whatsapp` has no separate position.

### Fit mode

- The whole photo is scaled to fit inside the canvas without cropping (contain).
- **Background:** the same photo scaled to cover the canvas, blurred and slightly darkened. Blur it by drawing it very small and scaling it back up with smoothing, which works on iOS Safari, rather than with `ctx.filter`.
- **Position:**
  - On 4:5, the photo is contained in the full canvas and centred.
  - On 9:16, the photo is contained in the **safe area**, not the full canvas, and centred in it. In Fit mode the whole photo is visible below the name and above the caption, whatever its shape. The blurred background still fills the whole canvas. *(Builder-check call: fitting to the full canvas left 3:4 phone photos about 300 px under each shaded band, so "Try Fit" didn't help.)*
- No drag in Fit mode.

### Safe zone (9:16)

- **Constants:** top 14%, bottom 35%, left and right 6% each, as fractions of the canvas. The safe area is what is left.
- **A pure function returns the safe rectangle for any canvas size.** At 1440×2560 that is x 86.4 to 1353.6 and y 358.4 to 1664. The overlay and the Fit positioning both use it.
- **The overlay** is drawn in HTML/CSS over the preview, never into the exported file. It shades the unsafe bands, outlines the safe area, and labels the bands in plain words, for example "Covered by name and progress bar" at the top and "Covered by caption and button" at the bottom.
- **Hint.** In Crop mode on 9:16, show a short hint below the preview: "Product in the shaded area? Try Fit." The crop can usually only slide sideways, so Fit is the fix for a product that sits low in the photo. Fit always keeps the whole photo inside the safe area, so the hint is always true.

### Phone preview (9:16 card)

The 9:16 card has one view switch with four views: **Safe zone** (default), **Story**, **Reel**, **Clean**.

- **Story:** generic mock interface on top of the image:
  - top: progress bar, round avatar, "Your brand · Sponsored"
  - bottom: a CTA button such as "Shop now"
- **Reel:** generic mock interface:
  - right: column of action icons
  - bottom-left: brand name, two caption lines, CTA button
- **Mock elements** stay inside the unsafe bands, so the mock and the overlay agree.
- **Styling.** Use original, simple shapes and icons, with no Meta, Instagram or WhatsApp logos or trademarked icons. The mock is HTML/CSS layered over the preview and never exported.

### Soft-image warning

- For each format, compute the upscale factor: output pixels divided by the source pixels that cover them.
  - In Crop mode: output width ÷ crop width in the original photo.
  - In Fit mode: drawn image width ÷ original width.
- If the factor is **above 1.34**, show the warning on that card: "This photo is small for this size and may look soft on phones. Use a larger original if you have one." Also show the numbers, for example "Photo area: 960 px wide · needs about 1080". The 1.34 threshold means the source has fewer than about 75% of the output pixels, which is the point where softness shows on a phone; a 1080-wide source for a 1440 output is fine.
- Always use the **original** photo dimensions, not any downscaled working copy.
- The warning never blocks the download.

### Loading the photo

- **Input:**
  - File picker (`accept="image/jpeg,image/png,image/webp"`).
  - On desktop, also drag and drop onto the page.
- **Unsupported files.** For HEIC or other formats the browser cannot decode, show a clear message such as "This photo type isn't supported here. Save it as JPG and try again."
- **Orientation.** Rely on the browser applying EXIF orientation when decoding.
- **Working copy.** Make a downscaled copy for previews and smartcrop.
- **Exports** render from a decoded image capped to a size that never falls below what the outputs need, and that stays under mobile canvas limits. The exact cap is the builder's call.
- **Transparency.** Transparent pixels (PNG cut-outs) are filled with white before drawing, because JPEG has no transparency.

### Export and download

- **Rendering.** Each file is rendered on demand to an offscreen canvas at full output size, then encoded as JPEG at quality 0.92 via `toBlob`.
- **Metadata.** Canvas export drops EXIF, so phone GPS data is not passed on. That is a side benefit; the app does not need to claim it.
- **Per card:**
  - **Download** button, always available.
  - **Share** button, shown only when `navigator.canShare({ files })` is true. This sends the file straight to WhatsApp or to Photos on iOS.
- **Download all (.zip)** is shown on wide screens only (CSS breakpoint around 768 px) and is hidden on phones. Zip the three JPEGs without recompressing them. Use a small zip library; fflate is the suggestion.

### Page layout

Single page, mobile first:

1. **Header:** "Ad Size Kit", the line "Free image sizes for Meta ads and WhatsApp Status", and the privacy line: "Your photos never leave this device." (The owner chose this wording. "Nothing is uploaded" was dropped because page views are counted.)
2. **Before a photo is chosen:** a large "Choose a photo" button, plus a drop zone on desktop.
3. **After a photo is chosen:**
   - **Cards:** stacked on phones, side by side on desktop, in the order Feed 4:5, Stories & Reels 9:16, WhatsApp Status.
   - **Feed and Stories & Reels cards:** Crop / Fit switch, preview, soft warning when needed, Download and Share. The 9:16 card also has the view switch.
   - **WhatsApp card:** preview, the note "Same framing as Stories & Reels", Download and Share.
   - **Above the cards:** a "Choose another photo" button, and on desktop, Download all.
4. **Pre-launch checklist:** tick boxes, not saved between visits. The builder can tighten the wording, but the Advantage+ item must stay.
   - The product and offer are fully visible in both Meta sizes.
   - On 9:16, nothing important is in the shaded areas.
   - No "may look soft" warnings, or you've accepted them.
   - In Ads Manager, the 4:5 file is on Feed placements and the 9:16 file on Stories and Reels.
   - Review Advantage+ creative enhancements in Ads Manager. They can crop, expand or add to your image; turn off any you don't want.
   - Preview the ad on your own phone before publishing.
5. **Footer:**
   - Links to the three Meta Ads Guide pages and "Last checked: 4 Dec 2026".
   - "Not affiliated with Meta."
   - "Free, no signup, no watermark."
   - "Made by MyPlaybookClub", linking to https://myplaybookclub.com. The link opens in a new tab so the user doesn't lose their work. *(New-tab behaviour is my call.)*
   - One line of disclosure: "We count page visits with Vercel Web Analytics (no cookies). Your photos are never sent anywhere." *(My call: be open about the one thing that is sent.)*

### Privacy enforcement

- **Vercel Web Analytics, page views only** (owner's decision). It is cookieless and served from the same site, and it never touches photos.
  - Use the `@vercel/analytics` package (v2) and call `inject()` in production builds only (`import.meta.env.PROD`).
    - In production it loads `/_vercel/insights/script.js` from the site itself and sends page views to `/_vercel/insights/*` on the same site.
    - In development the package would load a debug script from `va.vercel-scripts.com`. Not calling it in dev means no outside request ever happens, in any mode.
  - Never call `track()`, so there are no custom events and nothing about the photo, the choices made or the downloads is sent.
  - The page URL carries no user data: no query strings and no hash state.
- **No other network requests at runtime** beyond loading the site's own files:
  - no other analytics
  - no external fonts or CDNs
  - all libraries bundled
- **The production build adds a Content-Security-Policy** that blocks everything else:
  - `default-src 'self'`
  - `script-src 'self'`
  - `connect-src 'self'`, which the analytics beacon needs
  - `img-src 'self' blob: data:`
  - `object-src 'none'`
  - `base-uri 'self'`
  - `form-action 'none'`

  The browser therefore refuses any request to another site. On the same site, a static host has nothing that accepts data except Vercel's analytics endpoint, and the app never sends photo data there. The policy must not break the Vite dev server, so apply it only at build time.

### Testing

- **Unit tests (Vitest)** for the pure logic, which lives in modules with no DOM or canvas dependency:
  - Crop rectangle: largest rectangle at the ratio; placement from a smartcrop suggestion; clamping; drag along the free axis only; photo that already has the target ratio; very wide and very tall photos.
  - Fit layout: contained in and centred on the full canvas for 4:5; contained in and centred on the safe area for 9:16, for landscape, square and portrait photos.
  - Safe-zone rectangle for 1440×2560 and 1080×1920.
  - Soft-image factor and threshold, in both modes.
  - File and zip names, including stripping unsafe characters and the `photo` fallback.
  - The WhatsApp format follows the 9:16 framing.
- **CI:** `.github/workflows/ci.yml` runs on push and pull request, on all branches:
  1. `npm ci`
  2. type-check (`tsc --noEmit`)
  3. `npm test`
  4. `npm run build`

  Use the current Node LTS.
- **Manual check before calling it done:**
  - a desktop browser
  - mobile emulation in Chrome devtools
  - at least one very large photo, one small photo, a landscape, a portrait and a transparent PNG
- **Real phones.** The builder has no real devices, so emulation can't prove the memory, canvas-size, blur or Share-sheet behaviour. *(Builder-check call.)*
  - Set the decode and canvas size caps conservatively: no canvas over about 16 MP, and never hold more than one full-size decoded copy at a time.
  - The plan ends with a short checklist the owner runs on a mid-range Android phone (Chrome) and an iPhone (Safari):
    - load a 50 MP-plus photo
    - pick a HEIC photo from the iPhone photo library
    - check the Fit blur on iPhone
    - Download and Share each file
    - drag the crop with a finger
  - "Done" means done on desktop and in emulation. The device checklist is the owner's final sign-off.

## Left to the builder

- Visual styling, spacing, colours and exact copy. Keep the copy plain and short, for non-designers.
- File and module layout.
- The working-copy and export-decode size caps, within the constraints above.
- The zip library, the blur strength, and the darkening amount.
- The CSP implementation, for example a small Vite plugin that injects the meta tag only on build.

## Outside this build

- **Hosting** is implied to be Vercel, because Vercel Web Analytics only reports on Vercel deployments; elsewhere the script simply fails to load, harmlessly. The owner creates the Vercel project and turns on Web Analytics in its settings. The builder does neither.
- More screen languages, and everything else that comes later: see `docs/roadmap.md`.
