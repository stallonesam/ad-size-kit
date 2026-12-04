# Ad Size Kit

One product photo in, ad-ready images out: Facebook and Instagram Feed (4:5), Stories and Reels (9:16), and WhatsApp Status. Free, no sign-up, no watermark.

Live at https://ad-size-kit.vercel.app

## Private by design

Photos are processed in the browser and never uploaded. The built page carries a Content-Security-Policy that blocks requests to any other site. The only thing the site sends is a page-view count to Vercel Web Analytics, which uses no cookies. See [privacy.html](privacy.html).

## Run it

Needs Node 22.12 or later.

```sh
npm ci
npm run dev        # local dev server
npm test           # unit tests
npm run typecheck
npm run build      # static site in dist/
```

Every size, the safe zone, the links to Meta's Ads Guide and the "last checked" date live in [src/formats.ts](src/formats.ts). The design, plan and roadmap are in [docs/](docs/).

## Credits

Sample photo by [Mich Graphics](https://www.pexels.com/@mich-graphics-420890924/) on [Pexels](https://www.pexels.com/photo/a-container-with-a-beauty-product-with-no-label-15369086/), used under the [Pexels License](https://www.pexels.com/license/). The photo is not covered by this project's MIT license.

## License

[MIT](LICENSE) © MyPlaybookClub
