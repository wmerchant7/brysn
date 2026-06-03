# JarvisAscend iOS Installation

This project includes an iOS-ready PWA package and a Capacitor scaffold for native iOS builds.

## Files delivered for iOS

- `JarvisAscend-web.zip` — the ready-to-use iOS/Android PWA bundle
- `renderer/` — the full web app source for hosting or native wrapper building
- `capacitor.config.json` — Capacitor config for native iOS builds
- `README-IOS.md` — this install guide

## PWA install (recommended)

The file `JarvisAscend-web.zip` contains the full `renderer/` PWA app.

1. Unzip `JarvisAscend-web.zip`.
2. Host the extracted `renderer/` folder on HTTPS (static site hosting, Netlify, Vercel, GitHub Pages).
3. Open the hosted site in Safari on iOS.
4. Tap Share → Add to Home Screen.

This makes the app installable on iOS like a native app.

## Native iOS wrapper scaffold (requires macOS + Xcode)

The repo contains `capacitor.config.json` configured for the `renderer/` web directory.

On macOS:
```bash
cd /path/to/jarvis-ascend
npm install @capacitor/cli @capacitor/core
npx cap init JarvisAscend com.example.jarvis --web-dir=renderer
npx cap add ios
npx cap copy
npx cap open ios
```

Then build and sign the app in Xcode.

## What is delivered here

- `JarvisAscend-web.zip` — the iOS/Android PWA bundle.
- `capacitor.config.json` — native wrapper scaffold.
- `scripts/build-ios.js` — script to regenerate the PWA ZIP from source.

## Notes

Native `.ipa` packaging cannot be completed in this Windows environment because Xcode and Apple code signing require macOS.
