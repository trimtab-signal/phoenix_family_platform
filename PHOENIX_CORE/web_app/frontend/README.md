Family Emotional Intelligence — Frontend

Quick start (Windows)

1) Build production assets with sourcemaps (for debugging):

```powershell
cd PHOENIX_CORE\web_app\frontend
npm install
npm run build:ci
```

2) Serve production build (no test injection):

```cmd
c:\the_tits\scripts\start_static_no_inject.bat 5001 http://127.0.0.1:18000
```

3) Run smoke E2E locally:

```cmd
c:\the_tits\scripts\run_playwright_smoke.bat http://127.0.0.1:5001 http://127.0.0.1:18000
```

Developer tips

- To show the Assistant toggle in production builds for local testing, open the app with `?showAssistant=1` or set localStorage `SHOW_ASSISTANT=1` (the Playwright tests set this automatically).
- Production builds do not include test-only DOM injection. Test helpers are opt-in at runtime only.

Contributing

- Run `npm run format` before committing.
- Use `npm run build:ci` for builds used in CI to ensure sourcemaps are available for debugging.

Notes and gotchas

- TypeScript/MUI Grid: The project currently uses a temporary shim to avoid MUI Grid typing errors (`src/types/mui-grid-compat.d.ts`). If you hit type errors, either use that shim or migrate Grid usages to `@mui/material/Unstable_Grid2` (Grid2) and update imports.
- Audio recording: The Diary component uses MediaRecorder and POSTs FormData to `/api/messages/audio` or `/api/ai/analyze-audio` depending on mode. See `src/components/Diary.tsx` for upload logic.

Feature toggles & flags
-----------------------
The app supports feature toggles. Wrap your application with `FeatureToggleProvider` and place `SettingsPanel` somewhere accessible (e.g., in a settings route) to view toggles.

