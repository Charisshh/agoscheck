# AgosCheck — AI Prompt Log

1. **Planning & Architecture:** Designed a 3-table relational database schema (`zones`, `advisories`, `reports`) in Supabase PostgreSQL with REST API endpoints (`GET /api/zones`, `PATCH /api/zones/:zoneId/advisory`, `GET /api/reports`, `POST /api/reports`) and server-side Gemini triage aligned with UN SDG 6 and RA 10173.
2. **Backend API & Validation:** Built Express routes, controllers, parameterized SQL models, input validation (returning `400 Bad Request` on invalid input), and Gemini API triage service with precautionary fallback.
3. **API Testing (`api.http`):** Created `api.http` and verified `200 OK` on `GET /api/zones` and `GET /api/reports`, `201 Created` on valid `POST /api/reports`, and `400 Bad Request` on missing/invalid input.
4. **Frontend UI & Live Data Integration:** Built React + Tailwind CSS dashboard (`Water Status`, `Mag-report ng Problema`, `Community Reports & Search`, and `Staff Access` passcode unlock) connected to live Supabase data.
5. **Debugging & Deployment Readiness:** Fixed `500` table reference mismatch in `reportsModel.js`, aligned `x-staff-passcode` authorization on `PATCH /api/zones/:zoneId/advisory`, verified 9/9 unit tests and Vite production build, and configured Vercel deployment.
