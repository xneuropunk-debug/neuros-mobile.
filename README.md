# NEUROS MOBILE 0.3

Voice-first Neon Violet PWA launcher prototype for iPhone.

## Included
- Voice-first NEUROS assistant screen with explicit microphone button
- Progressive browser SpeechRecognition support (`SpeechRecognition` / `webkitSpeechRecognition`)
- Fallback to iPhone keyboard dictation when browser speech recognition is unavailable
- Stop/listening status and recognized transcript display
- Local demo responses only; no real AI service is connected
- Existing launcher, camera/photo picker, phone/SMS links, and PC endpoint placeholder retained
- Service worker cache bumped to 0.3

## Voice and privacy limitations
- No always-on wake-word listener. Voice capture starts only after the user taps the microphone.
- Browser speech recognition availability varies by browser/iOS version. Some implementations may process audio through the browser/platform provider. The app does not claim that recognition is fully on-device.
- If unsupported, use the microphone/dictation button on the iOS keyboard in the text field.
- Recognized text is handled locally by the demo reply logic. No AI API or backend is connected in this version.

## Deploy
Upload the contents of this folder to the repository root, replacing the existing `index.html`, `app.js`, `manifest.webmanifest`, `sw.js`, and `README.md`. Keep `icon.svg` and `apple-touch-icon.png` as they are if you prefer; this release retains them. GitHub Pages should deploy from `main` / root.
