# Maeve ABC: Little Explorers

A mobile-first, installable alphabet and world-discovery PWA. It supports touch, stylus and desktop mouse tracing, with no account, advertising, analytics or external data collection built into the app.

## Run locally

1. Extract the ZIP.
2. Open a terminal in this folder.
3. Run `python -m http.server 8080` (or use another static HTTP server).
4. Open `http://localhost:8080` in a modern browser.
5. For installation on a phone/tablet, deploy the folder to an HTTPS host and choose **Add to Home screen / Install app**.

Do not open `index.html` directly with `file://`; service workers and installability require HTTP(S).

## Included in this upgrade

- Fixed high-DPI canvas drawing: the canvas transform is reset instead of repeatedly scaled.
- Pointer Events for mouse, finger and stylus; pointer capture supports dragging without losing the active stroke.
- Forgiving tracing guide: a local raster mask accumulates coverage across multiple strokes, so children can lift and continue. It is a playful guide, not handwriting grading or a strict stroke-order test.
- Uppercase/lowercase practice, clear/retry, gentle hints and completion celebration.
- Safer progress loading and validation, with versioned local progress saved on the device. Existing `maeve-progress` data is migrated in place.
- Country discovery pages add continent labels, local greetings, landmark/animal/capital facts and passport stamps.
- Unique game answer choices, no duplicate answer options, and one reward per completed round.
- Progress backup export and merge-restore controls in the grown-up area.
- Grown-up settings entry with a simple arithmetic gate; resetting progress also requires the gate and confirmation.
- Updated service worker cache version and navigation-only offline fallback. External requests are not cached by the service worker.
- Removed the remote Google Fonts import so the interface does not need a network font request. System font fallbacks are used.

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
