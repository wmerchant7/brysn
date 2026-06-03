Packaging and iOS Notes

Overview
- The project runs as an Electron desktop app and as a Progressive Web App (PWA).
- For iOS, the recommended approach is to use the PWA (Add to Home Screen) or wrap the web app with Capacitor to produce a native app (requires macOS + Xcode and Apple Developer account).

Build a portable web package (recommended for iOS PWA hosting):
```powershell
cd C:\Users\thaluana\Documents\jarvis-ascend
npm install
npm run build:web
# this produces JarvisAscend-web.zip in the project root
```

Install as PWA on iOS:
- Host the contents of `renderer/` on HTTPS (GitHub Pages, Netlify, or any static host).
- Open the hosted site in Safari on iOS, tap Share -> Add to Home Screen.
- For best experience, provide PNG icons in `renderer/` and update `manifest.json`.

Create a native iOS app with Capacitor (requires macOS/Xcode):
```bash
# on a mac
npm install -g @capacitor/cli
cd C:\path\to\jarvis-ascend
npm install
npx cap init JarvisAscend com.example.jarvis
# copy web assets (or point to the hosted URL)
npx cap copy
# open Xcode project
npx cap open ios
# then build and sign in Xcode to produce an .ipa
```

Package for Windows (on Windows):
```powershell
cd C:\Users\thaluana\Documents\jarvis-ascend
npm install
# produce a portable folder
npx electron-packager . JarvisAscend --platform=win32 --arch=x64 --out=release --overwrite
# optionally zip the release folder
Compress-Archive -Path .\release\JarvisAscend-win32-x64\* -DestinationPath .\JarvisAscend-windows.zip
```

Notes
- Building native iOS apps requires macOS and an Apple Developer account for signing.
- I created a PWA and a `build:web` script to produce a portable ZIP you can host; this is the most straightforward way to "install" on iOS.
- If you want, I can continue attempting to produce a packaged Windows ZIP here; earlier packaging attempts in this environment didn't produce final artifacts consistently. I can keep trying or produce the web ZIP now.
