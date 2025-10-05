Quick frontend notes

- Location: `PHOENIX_CORE/web_app/frontend`
- Dev server: `npm install` then `npm run start` (Vite)
- Build: `npm run build`
- New components added by the assistant:
  - `src/components/AssistantWidget.tsx`
  - `src/pages/Settings/ConsentPage.tsx`
  - `src/api/assistant.ts`

Secrets:
- Use `.env` in the repo root (see `.env.example`). Do NOT commit `.env`.
- The frontend reads API from the same origin (`/api/*`) so configure backend to run on `http://127.0.0.1:8000`.

Preview:
- I can start the frontend dev server in a new window if you say `Start frontend now`.
