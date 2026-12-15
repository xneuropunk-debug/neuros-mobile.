# NEUROS MOBILE 0.2

Neon-violet PWA launcher prototype for iPhone.

## Included
- Home dashboard with clock/date and quick-launch tiles
- Local prototype chat (no real AI connection yet)
- Camera/file input using browser-supported iOS picker behavior
- Photo/video file selection (selected files only)
- Phone and SMS system links
- Settings placeholder for a future private PC Core endpoint
- Updated service worker cache for version 0.2

## iOS limitations
This PWA cannot replace the iOS Home Screen, access the full installed-app list, read the full Contacts database, control calls, or run an always-on wake-word listener. Native SwiftUI + Apple's approved frameworks and permissions are required for deeper integration. The current chat is a local demo and sends no prompts to an AI provider.

## Deploy
Upload the contents of this folder to the repository root, replacing the existing `index.html`, `app.js`, `manifest.webmanifest`, `sw.js`, `icon.svg`, and `README.md`. Keep `apple-touch-icon.png` if already present. GitHub Pages should deploy from `main` / root.
