# Maeve ABC: Little Explorers

A mobile-first, installable alphabet and world-discovery PWA. It supports touch, stylus and desktop mouse tracing, with no account, advertising, analytics or external data collection built into the app.

## Run locally

1. Extract the ZIP.
2. Open a terminal in this folder.
3. Run `python -m http.server 8080` (or use another static HTTP server).
4. Open `http://localhost:8080` in a modern browser.
5. For installation on a phone/tablet, deploy the folder to an HTTPS host and choose **Add to Home screen / Install app**.

Do not open `index.html` directly with `file://`; service workers and installability require HTTP(S).

## Project structure

```
index.html                 markup + inline SVG icon sprite, loads js/main.js (ES module)
css/styles.css             design tokens, components, animations, responsive, reduced-motion
assets/fonts/              self-hosted Baloo 2 + Nunito (SIL OFL, licences included)
assets/icons/              PNG install icons (192, 512, maskable, apple-touch)
js/main.js                 entry point
js/icons.js                icon() helper + animated mascot "Pip"
js/data/glyphs.js          stroke-order paths for A-Z, a-z and 0-9
js/data/countries.js       country content (named fields, icon theme per country)
js/state.js                progress store (letters, numbers, countries, stars), backup/restore
js/audio.js                sound effects, victory jingle, speech
js/features/router.js      hash router (#trace-A, #number-5, #country-K)
js/features/tracing.js     stroke-by-stroke tracing, "Show me" animation, win flow
js/features/celebrate.js   confetti / star burst engine (canvas, respects reduced motion)
js/features/games.js       Find the letter, Big and small, Count the stars
js/features/views.js       letters, numbers, world, country and progress screens
js/features/settings.js    switches, backup/restore, reset
js/features/adult-gate.js  <dialog> grown-up check
sw.js                      service worker (bump CACHE each release)
vercel.json                CSP + security headers
```

No build step: deploy the folder as plain static files.

## Kid-friendly redesign

- **No emoji in the interface.** Everything is an SVG icon from one sprite, so it looks identical on every device (flag emoji do not render on Windows). Countries use a themed icon and a letter badge instead of flags.
- **Pre-reader friendly:** big 64px+ tap targets, icon-first navigation, short labels, and a speaker button on every screen. Tapping a home tile or the Listen button reads the prompt aloud (needs the Spoken guide setting on).
- **Stroke-order tracing** for capitals, small letters and numbers 0-9: numbered start dots, the next stroke is highlighted, finished strokes turn green. "Show me" animates a yellow dot through every stroke in order. Handwriting guide lines (top, middle, baseline) are drawn behind each glyph.
- **Animation:** bobbing, blinking letter friends and mascot, tiles that pop in, a swaying letter preview, stamp-in passport stamp, hopping mascot.
- **Celebration:** sparkles when a stroke is finished; on completing a letter or number, confetti cannons, falling stars, a victory jingle, the mascot hopping, three stars popping in one by one and the letter jumping. Game wins get a smaller burst. Everything is skipped (silently) for people who prefer reduced motion.
- **Numbers strand:** trace 0-9 and a "Count the stars" game. Progress, badges and backups include numbers.
- **Gentle games:** wrong answers just fade, no buzzers, one star per round.
- **Higher contrast text and switch-style settings.**
- Self-hosted fonts and PNG/maskable install icons.

## Important limitations / production work still required

- Narration currently uses the browser/device Speech Synthesis voice. It is **not** bundled studio narration and voice quality/availability varies by device; speech may not be available offline on every device.
- Sound effects are generated locally with Web Audio; there are no recorded voice/audio files in this package.
- Tracing is deliberately forgiving and uses a raster coverage guide. It does not yet teach individual stroke order or recognise every accepted handwriting variant with specialist handwriting recognition.
- Country descriptions are short starter facts and should receive a curriculum/geography and cultural review before a public release.
- Progress is stored locally in browser storage. Clearing site data or uninstalling the browser may erase it; use the built-in JSON backup/restore before clearing data or changing devices. An IndexedDB migration is recommended before production.
- The adult gate is a child-friction measure, not strong authentication or a security boundary.
- The package has no remote accounts, sync, analytics, advertising, payments or backend.

## Offline and device QA checklist

- Visit once online, then enable airplane mode and reload.
- Confirm home, alphabet, tracing, country cards, games, settings and CSS still load.
- Trace with mouse drag, touchscreen and stylus where available; test upper/lowercase, multiple strokes, clear, resize and rotate.
- Close and reopen the installed app; verify stars, letters and discoveries remain.
- Update the app version and verify the service worker replaces the old app shell without intentionally clearing saved progress.
- Test keyboard focus, screen-reader labels, reduced-motion preference and small-screen layout.

This is an upgraded MVP source package, not a claim of completed cross-device certification. Test on the target phones, tablets and desktop browsers before distributing to children.
