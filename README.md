# Ad Size Kit

**Don't let auto-crop cut off your product.** One photo. See each size before you spend.

Ad-ready images for Facebook and Instagram Feed, Stories, Reels and WhatsApp Status in seconds. Free, no sign-up, no watermark.

![Demo: try the sample photo, see the three sizes, drag the Feed picture, tap Fit on Stories & Reels, then Download all](docs/demo.gif)

**[Try it live: ad-size-kit.vercel.app](https://ad-size-kit.vercel.app/)** · [Phone-size demo](docs/demo-phone.gif)

## What it does

- **Three sizes from one photo:** Meta Feed (4:5), Meta Stories & Reels (9:16) and WhatsApp Status (9:16).
- **Safe zones:** shaded bands on the 9:16 preview show what buttons and captions may cover.
- **Drag:** move the picture to choose what the crop keeps.
- **Fit:** keep the whole photo, inside the safe zone on 9:16, on a blurred background.
- **Download:** each size as a JPEG, or on wide screens all three in one zip.
- **Share:** where your browser offers it, Share opens the share sheet, where you can pick an app such as WhatsApp.
- **Also:** a warning when a photo may look soft, a pre-launch checklist, and a sample photo to try.

## Private by design

> Private by design: your photo is processed on your device and never uploaded. No sign-up. No cookies.

If you tap Share, your phone sends the image to the app you choose. The built page carries a Content-Security-Policy that blocks requests to any other site. We count visits with Vercel Web Analytics, which uses no cookies and cannot follow you across websites or from day to day. See [privacy.html](privacy.html).

## Sizes and sources

| File | Ratio | Size |
|---|---|---|
| Meta Feed | 4:5 | 1440×1800 |
| Meta Stories & Reels | 9:16 | 1440×2560 |
| WhatsApp Status | 9:16 | 1080×1920 |

On 9:16, Meta says to consider leaving roughly 14% of the top, 35% of the bottom and 6% of each side free, so that is what the safe zone shades. The Meta figures come from Meta's Ads Guide:

- [Facebook Feed image specs](https://www.facebook.com/business/ads-guide/update/image/facebook-feed)
- [Instagram Feed image specs](https://www.facebook.com/business/ads-guide/update/image/instagram-feed)
- [Facebook Stories image specs](https://www.facebook.com/business/ads-guide/update/image/facebook-story)
- [Instagram Stories image specs](https://www.facebook.com/business/ads-guide/update/image/instagram-story)
- [Instagram Reels image specs](https://www.facebook.com/business/ads-guide/update/image/instagram-reels)

Sizes last checked: 5 Dec 2026

WhatsApp Status (1080×1920) is a standard phone size we chose. Meta's pages don't list it.

The sizes, the safe zone, the source links and the last-checked date live in [src/formats.ts](src/formats.ts). What the sources do and don't cover is in [docs/design.md](docs/design.md#reference-figures).

## How it was built

Built with Claude Code, using the Superpowers workflow: [a design doc](docs/design.md) first, then [a plan](docs/plan.md), then test-first code. There are 87 automated tests, and CI runs the type check, the tests and the build on every push.

**The claims rule:** before any claim goes on the site, or in this README, it is checked against the code (or, for Meta's figures, against Meta's own pages). If a claim isn't true, it is flagged to the owner instead of being written.

## Run it locally

Needs Node 22.12 or later.

```sh
npm ci
npm run dev        # local dev server
npm test           # unit tests
npm run typecheck
npm run build      # static site in dist/
```

## Roadmap

Not built yet: many photos at once, brand-colour backgrounds for Fit, TikTok and YouTube Shorts safe zones, an offline app, and more. See [docs/roadmap.md](docs/roadmap.md).

## License and credits

[MIT](LICENSE) © MyPlaybookClub.

Sample photo by [Mich Graphics](https://www.pexels.com/@mich-graphics-420890924/) on [Pexels](https://www.pexels.com/photo/a-container-with-a-beauty-product-with-no-label-15369086/), used under the [Pexels License](https://www.pexels.com/license/). The photo is not covered by this project's MIT license.

Not affiliated with, endorsed by or sponsored by Meta. Meta, Facebook, Instagram and WhatsApp are trademarks of Meta Platforms, Inc.

Made by [MyPlaybookClub](https://myplaybookclub.com).
