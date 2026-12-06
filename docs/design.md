# Ad Size Kit: design

(The repo is called meta-ad-size-kit. In the app, the product is called **Ad Size Kit**.)

Date: 4 Dec 2026. Status: approved by the owner on 4 Dec 2026, then revised the same day for a global audience. Revised again on 5 Dec 2026 with the owner's pre-launch fixes: launch copy, a sample photo, Privacy and Terms pages, an MIT license and a premium look. This document is for the builder.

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
9. No sign-up, no watermark, no usage limits. Images never leave the browser, and the app says so. Works well on mobile.
10. On desktop, a **Download all** button saves all three files as one zip, with files named by placement.
11. Automated tests for the crop and safe-zone logic, run on GitHub Actions.
12. Keep the design doc and plan in `docs/`.
13. A "Try a sample photo" button, so a visitor can see the tool work without a photo of their own. *(Added 5 Dec 2026.)*
14. Short Privacy and Terms pages, and an MIT license. *(Added 5 Dec 2026.)*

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
- **The app looks official or affiliated with Meta, Facebook, Instagram or WhatsApp.** No Meta, Facebook, Instagram or WhatsApp logos or icons anywhere, including in the phone preview. Never use "WhatsApp" as a verb (no "WhatsApp it"). *(My addition; the owner confirmed it on 5 Dec 2026 and added Facebook and the verb rule.)*
- **A claim on the page that the code doesn't back up.** Before any claim goes on the site, check in the code that it is true. If it isn't, tell the owner instead of writing it. *(Owner's rule, 5 Dec 2026.)*

## Constraints

- **Static site, no server.** Everything happens in the browser. The production build is a folder of static files.
- **Mobile first.** Android Chrome and iOS Safari matter equally, and desktop Chrome, Edge, Firefox and Safari must also work. *(My call when the audience went global: in many countries most small-brand owners use iPhones, so iOS is no longer second.)*
  - Phones produce very large photos (50 MP and more), and mobile browsers have limited canvas memory. iOS Safari caps a canvas at about 16.7 MP.
  - Loading a large photo must not crash a mid-range Android phone.
- **iOS Safari does not support `CanvasRenderingContext2D.filter`.** The blurred background must not rely on it.
- **GitHub:** do not create a repository, push, or change anything on GitHub. Add the workflow file only; the owner will create the repo and push after the build.
- **Git:** the branch is `main`, linked to the GitHub repo https://github.com/stallonesam/ad-size-kit (remote `origin`).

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
- **Free and private.** No sign-up, watermark or limits. Images stay in the browser, and the app says so. Mobile-friendly.
- **Download all.** A desktop "Download all" zip, with files named by placement.
- **Tests and docs.** Tests for crop and safe-zone logic on GitHub Actions. Docs in `docs/`, and a short README at the repo root.
- **GitHub.** No GitHub actions by the builder beyond adding the workflow file.
- **Name.** The app is called **Ad Size Kit**. The browser tab title is "Ad Size Kit: free Meta ad image resizer". "Meta" appears only where it describes what the tool is for, never as part of the name. (On 5 Dec 2026 the hero headline replaced the line "Free image sizes for Meta ads and WhatsApp Status" that used to sit under the name.)
- **Analytics.** Vercel Web Analytics for page views only: cookieless, served from the same site, and it never touches photos. The browser block stays on for everything else. The privacy promise on the page is now the line under the photo buttons (see Page layout).
- **Credit.** The footer says "Made by MyPlaybookClub", linking to https://myplaybookclub.com.
- **Audience: global** (changed on 4 Dec 2026). The tool is for small brands and marketers anywhere who run their own Meta ads. All copy is plain English, with no mention of India or any one country. The WhatsApp Status export stays, because WhatsApp is used worldwide.

Decided by the owner on 5 Dec 2026, before launch:

- **Launch copy.** The hero headline and subline, the privacy line, "How it works" and "Sound familiar?" are the owner's words, changed only where the claims rule required it. The exact text is in Page layout.
- **Sample photo.** A "Try a sample photo" button next to "Choose a photo", using a free photo the site may use (Unsplash or Pexels), credited in the footer and README.
- **Tool first.** The tool stays first on screen, so it is quick to use on a phone. The new text sections go below it.
- **Checklist placement.** Below the previews, and only after a photo is chosen.
- **Legal.** Privacy and Terms pages in plain English, each showing "Last updated", linked in the footer next to "Source code on GitHub". An MIT `LICENSE` in the name of MyPlaybookClub.
- **Look.** Premium and rich: the product is simple, but the packaging must be excellent. The specifics are in Look.

Agreed in conversation, from my proposal:

- **Export sizes** follow Meta's current Ads Guide: 1440×1800 and 1440×2560.
- **One safe zone** covers both Stories and Reels, because Meta's pages now give identical figures.
- **WhatsApp Status** uses the same framing as the 9:16 ad and is exported as its own 1080×1920 file.
- **One image at a time.**
- **Plain English text**, with no regional references.

## Reference figures

Meta's Ads Guide, checked 4 Dec 2026. Ratio, recommended size and safe zone rechecked on 5 Dec 2026, when Instagram Feed was added. Facebook Stories was added on 6 Dec 2026, when its page was first read; "Sizes last checked" stays 5 Dec 2026, because the other pages were not read again:

| Placement | Ratio | Recommended | Minimum | Safe zone | Source |
|---|---|---|---|---|---|
| Facebook Feed (image) | 4:5 | 1440×1800 | 600 wide, 750 tall | none given | https://www.facebook.com/business/ads-guide/update/image/facebook-feed |
| Instagram Feed (image) | 4:5 | 1440×1800 | 500 wide | none given | https://www.facebook.com/business/ads-guide/update/image/instagram-feed |
| Facebook Stories (image) | 9:16 | 1440×2560 | 500 wide | 14% top, 35% bottom, 6% each side | https://www.facebook.com/business/ads-guide/update/image/facebook-story |
| Instagram Stories (image) | 9:16 | 1440×2560 | 500 wide | 14% top, 35% bottom, 6% each side | https://www.facebook.com/business/ads-guide/update/image/instagram-story |
| Instagram Reels (image) | 9:16 | 1440×2560 | 500 wide | 14% top, 35% bottom, 6% each side | https://www.facebook.com/business/ads-guide/update/image/instagram-reels |

Facebook Feed, Instagram Stories and Instagram Reels accept JPG or PNG up to 30 MB (checked 4 Dec 2026; not checked for Instagram Feed). Facebook Stories gives the same (JPG or PNG, up to 30 MB, 500 wide minimum; checked 6 Dec 2026). Meta's Stories and Reels pages say to "consider leaving roughly" the safe-zone margins free: they are guidance, not exact interface sizes.

**Facebook Reels has no page in Meta's Ads Guide that I could find** (the two likely addresses, `.../image/facebook-reels` and `.../video/facebook-reels`, returned "not found" on 6 Dec 2026). Other sites quote 1440×2560 for Reels ads but disagree on the bottom margin (20–35%), so the app uses the more cautious 35% bottom margin from Meta's Instagram Reels page. **WhatsApp Status** has no Meta page either: 1080×1920 is a standard phone size we chose, and the footer says so.

## The design

### Formats

These are defined once, in one module, together with the source links and the last-checked date. Updating the guidance later means editing only that module. The build writes the source links and date from it into the page's HTML (a small Vite plugin), so they show even before the script runs.

The `feed` file serves both Facebook and Instagram Feed: Meta gives both 4:5 at 1440×1800.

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
- **The overlay** is drawn in HTML/CSS over the preview, never into the exported file. It shades the unsafe bands, outlines the safe area, and labels the bands in plain words, for example "May be covered by name and progress bar" at the top and "May be covered by caption and button" at the bottom. *(They say "may" because Meta calls the margins "roughly".)*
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
  - In Crop mode: output width ÷ crop width, counted in the pixels the export keeps.
  - In Fit mode: drawn image width ÷ the photo's width in those pixels.
- If the factor is **above 1.34**, show the warning on that card: "This photo may look soft at this size." *(Changed 6 Dec 2026. The old wording, "This photo is small for this size ... Use a larger original if you have one", was wrong for a huge wide photo, which is shrunk when it loads, where a larger original does not help.)* Also show the numbers, for example "Photo area: 960 px wide · needs about 1080". The 1.34 threshold means the source has fewer than about 75% of the output pixels, which is the point where softness shows on a phone; a 1080-wide source for a 1440 output is fine.
- "Pixels the export keeps" means the original size times the load-time scale (`exportScale`). That scale is 1 or just enough for the largest output, so it rarely matters, but a photo over 16 megapixels is shrunk when it loads, and a very wide one can then be enlarged more than its original size suggests. *(Fixed 6 Dec 2026: a 20000×3000 photo was enlarged about 1.65× on 9:16 with no warning. The numbers shown are the kept pixels, and a test covers it.)* Never use the browser's smaller preview copy for this.
- The warning never blocks the download.

### Loading the photo

- **Input:**
  - File picker (`accept="image/jpeg,image/png,image/webp"`).
  - On desktop, also drag and drop onto the page.
  - **Try a sample photo** fetches a bundled photo (`src/assets/sample-product.jpg`) from the site itself and handles it exactly like a chosen file, so its files are named `sample-product_…`. If the user picks a photo while the sample is still loading, their photo wins.
    - The photo: a white bottle with flowers, 1400×2103, by Mich Graphics on Pexels, under the Pexels License. It is credited in the footer and README, and it is not covered by the MIT license.
    - *(Builder's call: no logos, text or people in it, and wide enough that no card shows the soft warning. Its 9:16 crop is about 1183 px wide against about 1075 needed. Unsplash refuses automated downloads, so it came from Pexels.)*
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
  - **Share** button, shown only when `navigator.canShare({ files })` is true. This opens the phone's share sheet, where the user picks WhatsApp, Photos or another app.
- **Download all (.zip)** is shown on wide screens only (CSS breakpoint around 768 px) and is hidden on phones. Zip the three JPEGs without recompressing them. Use a small zip library; fflate is the suggestion.

### Page layout

Single page, mobile first. The tool comes first: on a phone, both photo buttons and the privacy line are on the first screen (checked at 390×844). The text sections sit below the tool.

1. **Header:** the name "Ad Size Kit" with a small original mark (two overlapping frames, no platform logos), and a "How it works" link to that section.
2. **Hero:**
   - Headline: "Don't let auto-crop cut off your product." with, on its own line in gold, "One photo. See each size before you spend." *(Replaced the owner's first headline on 5 Dec 2026: the owner asked for a headline with a stronger hook and a benefit; the wording is the builder's. Not tested for conversion.)*
   - Subline: "Ad-ready images for Facebook and Instagram Feed, Stories, Reels and WhatsApp Status in seconds. Free, no sign-up, no watermark."
   - The headline is advice, not a guarantee. Behind it: each preview shows what its file contains, the files have the exact ratios, and Fit keeps the whole photo. Advantage+ enhancements can still crop, which the checklist covers.
3. **Before a photo is chosen:**
   - A large "Choose a photo" button, with "Try a sample photo" next to it.
   - Right under them, with a small lock icon: "Private by design: your photo is processed on your device and never uploaded. No sign-up. No cookies." This replaces the old header line "Your photos never leave this device." "Never uploaded" is about the photo; page views are still counted, and the footer and Privacy page say so.
   - "or drop it here" directly under the buttons, above the privacy line, shown only with a mouse or trackpad (not on touch screens). On wider screens, three small outlines of the output shapes sit above the buttons.
4. **After a photo is chosen:**
   - **Cards:** stacked on phones, side by side on desktop, in the order Feed 4:5, Stories & Reels 9:16, WhatsApp Status.
   - **Feed and Stories & Reels cards:** Crop / Fit switch, preview, soft warning when needed, Download and Share. The 9:16 card also has the view switch.
   - **WhatsApp card:** preview, the note "Same framing as Stories & Reels", Download and Share.
   - **Above the cards:** a "Choose another photo" button, and on desktop, Download all.
   - **Below the cards, the pre-launch checklist.** It appears only once a photo is chosen. Tick boxes, not saved between visits. The builder can tighten the wording, but the Advantage+ item must stay.
     - The product and offer are fully visible in both Meta sizes.
     - On 9:16, nothing important is in the shaded areas.
     - No "may look soft" warnings, or you've accepted them.
     - In Ads Manager, the 4:5 file is on Feed placements and the 9:16 file on Stories and Reels.
     - Review Advantage+ creative enhancements in Ads Manager. They can crop, expand or add to your image; turn off any you don't want.
     - Preview the ad on your own phone before publishing.
5. **How it works**, four short steps:
   1. Choose a photo, or try the sample.
   2. Check each size. Keep your product out of the shaded areas, where buttons and captions sit. Drag the picture, or tap Fit.
   3. Download, or tap Share where your browser offers it and pick WhatsApp.
   4. Upload to Meta Ads Manager: 4:5 for Feed, 9:16 for Stories and Reels.

   *(Step 2 changed under the claims rule. The owner's draft said "Drag your product away from the shaded areas", but the 9:16 crop usually only slides sideways, so Fit is the fix for a product low in the photo, as the card's own hint says. "Shaded" matches the red-tinted bands in the Safe zone view on the Stories & Reels card.)*
6. **Sound familiar?**, the problem, then the fix:
   - Auto-crop cuts off your product or your price.
   - Buttons and captions cover your text in Stories and Reels.
   - You resize the same photo in three different apps.
   - "Free" tools add a watermark or make you sign up.

   **Ad Size Kit fixes that:**
   - Feed, Stories, Reels and Status sizes from one photo, in seconds.
   - Safe zones show what buttons and captions may cover.
   - Free. No sign-up. No watermark.
   - Private: your photo is processed on your device and never uploaded.
   - Open source: anyone can check the code on GitHub (linked).

   *(6 Dec 2026, claims rule: "never leaves your device" became "never uploaded", and "never sent anywhere" in the footer became "never uploaded", because Share sends the image to the app the user picks. The search-result description says the same. Step 3 no longer says "straight to WhatsApp": Share only appears where the browser supports it, and it opens the share sheet.)*

   *(Changed under the claims rule: the first line now names the sizes, because the tool makes no square or landscape files (owner's wording, 6 Dec 2026). And the owner's "Safe zones show exactly what will be hidden" became "may cover". Meta's own pages say "roughly", and the mock screens are generic.)*
7. **Footer:**
   - "Sizes from Meta's Ads Guide:", then links to the five Meta Ads Guide pages, then "Sizes last checked: 5 Dec 2026", then the note "WhatsApp Status (1080×1920) is a standard phone size we chose. Meta's pages don't list it." The links and date are in the HTML itself (see Formats).
   - "Not affiliated with Meta."
   - "Free, no sign-up, no watermark."
   - One line of disclosure: "We count page visits with Vercel Web Analytics (no cookies). Your photos are never uploaded." *(My call: be open about the one thing that is sent.)*
   - "Sample photo by Mich Graphics on Pexels", linking to the photographer and the photo.
   - "Made by MyPlaybookClub", linking to https://myplaybookclub.com.
   - "Privacy", "Terms" and "Source code on GitHub" (https://github.com/stallonesam/ad-size-kit).
   - Every footer link opens in a new tab, so the user doesn't lose their work. *(New-tab behaviour is my call.)*

### Privacy and Terms pages

`privacy.html` and `terms.html` are short, plain-English, static pages. They run no script, so no analytics either. They are built as extra pages and get the same Content-Security-Policy. Each shows "Last updated: <date>". The wording is the owner's, and the pages are its source of truth.

- **Privacy:**
  - Photos are processed in the browser and never uploaded.
  - Share sends the image only to the app the user picks.
  - Vercel Web Analytics counts visits without cookies and can't follow anyone across websites or from day to day.
  - Vercel handles IP addresses to deliver the site.
  - No account, no email collection, no ad pixels, no ads.
  - Questions go to hello@myplaybookclub.com.
- **Terms:**
  - Free and "as is", with no warranty (MIT license).
  - The user must have the rights to their photos.
  - No guarantee that Meta approves an ad or how it performs; Meta can change sizes.
  - Independent of Meta, with the trademark notice for Meta, Facebook, Instagram and WhatsApp.
- **License:** MIT, in the name of MyPlaybookClub (`LICENSE`). The sample photo is under the Pexels License, not MIT.

### Icons and link preview

- **Tab icon:** the header's gold two-frames mark on a dark rounded square (`public/favicon.svg`, with `favicon.ico` as a fallback).
- **Home screen:** `public/apple-touch-icon.png`, 180×180, opaque and square (iOS rounds it), labelled "Ad Size Kit".
- **Link preview:** `public/og-image.png`, 1200×630, dark and gold, reading "Ad Size Kit" and "Don't let auto-crop cut off your product.", the first sentence of the hero headline (owner's decision, 6 Dec 2026). `og:title` and `twitter:title` use the same sentence. Open Graph and Twitter card tags are on the home page, with absolute addresses on `ad-size-kit.vercel.app`: change them if the domain changes.
- The PNG and ICO files are rendered once and committed; the build doesn't generate them.

### Demo GIFs and README

- **Demo GIFs:** `docs/demo.gif` (1280×900, 11.8 s, 3.6 MB) and `docs/demo-phone.gif` (390×844, 9.8 s, 3.6 MB), both under the 5 MB limit. Recorded on 6 Dec 2026 from the production build with Playwright, using only the bundled sample photo (no other photos or brands).
  - Desktop: click "Try a sample photo", show the three previews, drag the Feed picture once, tap Fit on Stories & Reels, click Download all.
  - Phone: the same, but with a press-and-hold drag and a tap on Download, because Download all is hidden on phones.
  - A cursor (desktop) or touch dot (phone) is drawn on the page, because a recording doesn't show one. The GIFs use one shared 256-colour palette with a light fixed dither.
  - The recording script is a throwaway: it is not in the repo, and Playwright is not a dependency. Re-record if the layout changes.
- **README:** title and hero line, the demo, a "Try it live" link, what it does, the site's privacy wording, sizes and sources (the same links, date and WhatsApp note as the footer), how it was built, how to run it, the roadmap, and the license and credits. `tests/readme.test.ts` checks the sources, date, WhatsApp note, privacy wording and links, so the README can't drift from the site. The test count in the README is written by hand: update it when the number of tests changes.

### Look

The owner asked for a premium, rich look. The specifics are the builder's call (5 Dec 2026):

- **Colours:** near-black background, a champagne-gold accent, and a faint grid and glow at the top. Gold avoids every platform's brand colours: Facebook and Meta blue, Instagram's purple, pink and orange, and WhatsApp green.
- **Fonts:** the device's own fonts only. Web fonts would mean a request to another site, which the Content-Security-Policy blocks and the privacy promise rules out. The second line of the headline is set in the device's italic serif, in gold.
- **Icons:** original, simple SVG icons. No emoji, and no platform logos or trademarked icons.
- **Accessibility:** touch targets at least 44 px, visible gold focus rings, and text contrast of at least 4.5:1.
- **Motion:** short (a rise on load and when the results appear), and off when the device asks for reduced motion.
- **Safe-zone bands:** the 9:16 overlay's red-tinted bands are unchanged, so "shaded" in the copy still matches what the user sees.

### Privacy enforcement

- **Vercel Web Analytics, page views only** (owner's decision). It is cookieless and served from the same site, and it never touches photos.
  - Use the `@vercel/analytics` package (v2) and call `inject()` in production builds only (`import.meta.env.PROD`).
    - In production it loads `/_vercel/insights/script.js` from the site itself and sends page views to `/_vercel/insights/*` on the same site.
    - In development the package would load a debug script from `va.vercel-scripts.com`. Not calling it in dev means no outside request ever happens, in any mode.
  - Never call `track()`, so there are no custom events and nothing about the photo, the choices made or the downloads is sent.
  - The page URL carries no user data: no query strings and no hash state.
- **No cookies** (checked 5 Dec 2026). Neither the site nor Vercel's analytics script sets one. The script writes to `localStorage` only when a user ID is set, which the app never does.
- **No other network requests at runtime** beyond loading the site's own files:
  - no other analytics
  - no external fonts or CDNs
  - all libraries bundled
  - the sample photo is one of the site's own files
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
  - The five Meta source links and the "Sizes last checked" date are written into `index.html` at build time, in the place the page marks for them.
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
  - the sample photo, and the Privacy and Terms pages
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

- Visual styling, spacing and colours, within the brief in Look.
- Copy the owner hasn't given. Keep it plain and short, for non-designers.
- File and module layout.
- The working-copy and export-decode size caps, within the constraints above.
- The zip library, the blur strength, and the darkening amount.
- The CSP implementation, for example a small Vite plugin that injects the meta tag only on build.

## Outside this build

- **Hosting** is implied to be Vercel, because Vercel Web Analytics only reports on Vercel deployments; elsewhere the script simply fails to load, harmlessly. The owner creates the Vercel project and turns on Web Analytics in its settings. The builder does neither.
- More screen languages, and everything else that comes later: see `docs/roadmap.md`.
