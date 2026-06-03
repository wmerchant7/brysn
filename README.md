# Jarvis — Ascend (MVP)

This is a minimal scaffold for a cross-platform, voice-enabled personal assistant focused on helping you "ascend" across mind, body, and soul.

Quick start

1. Open a terminal in this folder: `/Users/thaluana/Documents/jarvis-ascend`
2. Install dependencies:

```bash
npm install
npm install electron --save-dev
```

3. Set your OpenAI API key in the environment:

Windows (PowerShell):

```powershell
$env:OPENAI_API_KEY = "sk-..."
```

4. Run the local server and app in two terminals:

Terminal 1 (server):

```bash
npm run server
```

Terminal 2 (app):

```bash
npm start
```

Notes & next steps

- The app serves a richer UI from `renderer/`, including an RPG-style Ascension Room, goals, habits, journal history, theme choice, and voice input.
- It now supports API-backed neural speech with `/api/tts` and voice transcription with `/api/stt`.
- Jarvis stores state locally in `~/.jarvis-ascend/state.json` and uses your OpenAI API key for API-backed coaching.
- For production packaging use `electron-builder` or `electron-forge`.
- Next: implement calendar & reminder sync, task integration, advanced habit streaks, mobile/web PWA support, and neural speech.
