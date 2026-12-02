# Maeve ABC: Little Explorers

A mobile-first, offline-first alphabet and world-discovery PWA for young children.

## Run locally
Because service workers require localhost or HTTPS, do not open `index.html` directly for offline/PWA testing.

### Option A: Python
```bash
cd maeve-abc-little-explorers
python -m http.server 8080
```
Open http://localhost:8080

### Option B: Node
```bash
npx serve .
```

## Install
- Android Chrome: open the HTTPS deployment, choose **Install app** / **Add to Home screen**.
- Desktop Chrome or Edge: use the install icon in the address bar or browser menu.
- Deploy the folder contents to any static HTTPS host (for example GitHub Pages, Netlify, or Vercel).

## Features
- A–Z letter picker and uppercase/lowercase tracing canvas.
- Pointer Events support for finger, mouse click-and-drag, and stylus.
- Friendly, forgiving tracing feedback; no red failure states.
- 26 country/world discovery entries, including an X treasure-hunt activity.
- Letter Detective and uppercase/lowercase matching mini-games.
- Local progress, stars, badges and settings using localStorage.
- Service worker app-shell caching for repeat/offline visits.
- Browser speech synthesis for narration where a local voice is available; Web Audio sound effects.

## Notes / production hardening
- The tracing recognition is intentionally introductory and forgiving. It detects strokes that overlap the letter's rendered area; it is not a full handwriting pedagogy engine and does not yet validate stroke order or complete letter coverage.
- Speech synthesis uses the device/browser's installed voices. Some browsers/operating systems may require an internet voice; sound effects are generated locally.
- The first visit must load while online to cache the application shell. For reliable fully-offline first launch on a new device, package assets with a native wrapper or preinstall the PWA.
- The Google Fonts import is progressive enhancement only; the app uses system fallbacks if offline.
- Country information is a child-friendly starter set and should receive editorial/fact-check review before public release.
- Add professionally recorded narration, custom illustrations, accessibility review and device testing before publishing to app stores.
