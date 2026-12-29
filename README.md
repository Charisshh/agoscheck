# AgosCheck — Barangay Water & Drainage Monitoring System

## UN Sustainable Development Goal & Problem Statement
- **Target SDG:** UN SDG 6 — Clean Water and Sanitation
- **Community Problem:** Barangay residents often lack timely updates on water interruptions, low water pressure schedules, and unresolved pipe leaks or clogged drainage. AgosCheck provides a real-time zone status board, an anonymous community issue reporting form (compliant with RA 10173 — no personal data collected), searchable reports, and AI-powered urgency triage with Tagalog safety tips.

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS (`client/`)
- **Backend:** Node.js, Express (`server/`)
- **Database:** Supabase PostgreSQL (`supabase/schema.sql`)
- **AI Integration:** Google Gemini API (server-side triage and safety tips)

## How to Run Locally
1. Copy `.env.example` to `.env` (and `server/.env`) and fill in `DATABASE_URL`, `GEMINI_API_KEY`, and `STAFF_PASSCODE`.
2. Run `supabase/schema.sql` in your Supabase SQL Editor.
3. Install dependencies: `npm install && npm --prefix client install`
4. Start the backend server: `npm start` (runs on `http://localhost:3000`)
5. Start the frontend client: `npm --prefix client run dev` (runs on `http://localhost:5173`)

## How to Deploy to Vercel
1. Push the repository to GitHub (never commit `.env`).
2. Import the GitHub repository into [Vercel](https://vercel.com).
3. Add `DATABASE_URL`, `GEMINI_API_KEY`, `STAFF_PASSCODE`, and `NODE_ENV=production` in Vercel Project Settings → Environment Variables.
4. Deploy; Vercel builds `client/dist` and routes `/api/*` to `api/index.js`.

## Staff Access (For Evaluation)
- Set `STAFF_PASSCODE` in the server environment (including Vercel). Staff enter the passcode in the **Staff Access** tab to unlock zone status updates.
