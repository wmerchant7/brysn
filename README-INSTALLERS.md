Installers & Packaging

This folder includes helpers and templates to produce installers for Windows and an iOS web/native wrapper scaffold.

Windows (automated script)
- `scripts/package-windows.js` — Runs `npx electron-packager` and zips the produced folder as `JarvisAscend-windows.zip`.
- `installer/jarvis_installer.nsi` — NSIS script template. Use NSIS (`makensis`) to compile into an installer after you have the packaged folder.

Usage (Windows, on your machine):
```powershell
cd C:\Users\thaluana\Documents\jarvis-ascend
npm install
node ./scripts/package-windows.js
# after this you will have JarvisAscend-windows.zip in project root (if packaging succeeded)
# to create an installer using NSIS:
makensis installer\jarvis_installer.nsi
```

iOS (PWA or Capacitor native wrapper)
- `capacitor.config.json` — Capacitor config pointing `webDir` at the `renderer/` folder.

To create a native iOS app (requires macOS + Xcode + Apple Developer account):
```bash
# on macOS
cd /path/to/jarvis-ascend
npm install @capacitor/cli @capacitor/core
npx cap init JarvisAscend com.example.jarvis --web-dir=renderer
npx cap add ios
npx cap copy
npx cap open ios
# then build/sign in Xcode
```

PWA option (install on iOS without native build):
- Use the delivered `JarvisAscend-web.zip` archive. It contains the full `renderer/` PWA app.
- Extract the zip, upload the extracted files to HTTPS hosting, or deploy with Netlify/Vercel.
- Open the hosted URL in Safari on iOS and tap Share → Add to Home Screen.

iOS deliverable:
- `JarvisAscend-web.zip` is the packaged iOS/Android PWA bundle. Use it to host the app and install via Safari.
- `JarvisAscend-ios.zip` can be generated with `package-ios.ps1` if you need a separate iOS-named bundle.
- `README-IOS.md` contains exact iOS install and native scaffold instructions.
- `IOS-INSTALLATION-FILES.txt` lists the files you need for iOS installation.

Windows helper scripts:
- `install-all.ps1` installs dependencies, builds the app, and launches the Windows desktop app.
- `package-ios.ps1` creates `JarvisAscend-ios.zip` from the delivered PWA zip.

Netlify / Vercel
- Netlify: the repository includes `netlify.toml` configured to run `npm run build:web` and publish the `renderer/` folder. In Netlify, connect your repo and set the build command to `npm run build:web` and the publish directory to `renderer`.
- Vercel: a minimal `vercel.json` is included to serve `renderer/` as static files. Connect your repo to Vercel and deploy the `main` branch; adjust settings in the Vercel dashboard if needed.

GitHub Releases
- Tag a commit (for example `git tag v0.1.0 && git push origin --tags`) to trigger `.github/workflows/release.yml`. The action will build the project and create a GitHub Release attaching the built `release/` folder.

CI build (push to GitHub)
- Push this repository to GitHub (branch `main`). The repo contains GitHub Actions workflows that will build artifacts automatically:
	- Windows installer: `.github/workflows/build-windows.yml` — builds with `electron-builder` on `windows-latest` and uploads the `release/` folder as an artifact. Download from Actions → run → Artifacts.
	- iOS scaffold: `.github/workflows/ios-scaffold.yml` — runs on `macos-latest`, creates an iOS Xcode project via Capacitor and uploads `ios-scaffold.zip` as an artifact you can open in Xcode and sign locally.

Notes:
- The GitHub Actions runners will produce unsigned installers/artifacts. For production Windows signing or iOS code signing you must provide appropriate certificates and configure signing in the CI or sign locally in Xcode/SignTool.
- If you prefer me to set up Netlify or Vercel deployment for the PWA, say which provider and I'll add config.
