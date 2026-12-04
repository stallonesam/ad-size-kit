# Ad Size Kit: roadmap

Not part of v1, and not to be built yet. When work resumes, build these in this order. Each item still needs its own design before anyone builds it.

The notes are things a later builder would otherwise find out the hard way. They are not decisions.

1. **Process many photos at once, and download them all in one zip.**
   - Note: v1's memory limits assume one photo. Process photos one after another, never all at once, and keep a per-photo way to adjust the crop.

2. **Brand-colour background option for Fit,** as an alternative to the blurred background.

3. **TikTok and YouTube Shorts safe zones for the 9:16 image.**
   - Note: take the figures from each platform's own guidance, and show source links and a "last checked" date, as v1 does for Meta.

4. **Install as a phone app that works offline.**
   - Note: this needs a service worker. The v1 Content-Security-Policy will need `worker-src 'self'`.

5. **Headline and offer badge placed inside the safe zone.**
   - Note: v1 deliberately avoids feeling like a design tool. Keep this to a few fixed placements, not a free editor.

6. **In-browser background remover. Check the license first.**
   - Note: it must run in the browser to keep the promise "Private by design: your photo is processed on your device and never uploaded. No sign-up. No cookies." Check the model's file size on mobile, as well as the license.

7. **More screen languages, only if analytics show demand from a country.**
   - Note: Vercel Web Analytics already reports visits by country, so no extra tracking is needed to decide this.
