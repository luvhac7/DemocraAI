# DemocraAI India

**Intelligent Election Navigator for Indian Democracy**

DemocraAI India is a full-stack web application combining AI-powered civic guidance, election fairness monitoring, misinformation verification, and interactive voter tools. It is built with a React 19 SPA frontend, an Express 4 server (`server.ts`), Google Gemini AI (`@google/genai`), and Firebase (Google Auth + Cloud Firestore).

---

## System Architecture

An AWS-styled reference diagram illustrating the user layer, all 13 frontend modules and shared libraries, the Express API server, Google Gemini AI integration, Firebase Auth/Firestore, and developer tooling:

![DemocraAI India — AWS-Styled System Architecture](docs/architecture.svg)

> **Note:** The diagram uses AWS-style visual grouping and icon categories for readability. The project's actual runtime and cloud stack uses **Node.js / Express**, **Google Gemini API**, and **Firebase**. See [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md) for the detailed architecture breakdown.

---

## Features & User-Facing Tools

All routes are defined in [`src/App.tsx`](src/App.tsx) and wrapped in [`src/components/layout/Layout.tsx`](src/components/layout/Layout.tsx).

| Route | Tool / Module | Page Component | Data / Backing Layer | Notes |
| --- | --- | --- | --- | --- |
| `/` | Home & National Fidelity | [`Home.tsx`](src/pages/Home.tsx) | Firestore `live_news` + mock metrics | Live news ticker; gauge, charts & resolved alerts use simulated UI data |
| `/live-news` | Live Intelligence Feed | [`LiveNewsPage.tsx`](src/pages/LiveNewsPage.tsx) | Firestore `live_news` | Searchable feed; seeds initial data via `seedFairnessData()` when signed in |
| `/fairness` | Election Fairness Monitor | [`FairnessDashboard.tsx`](src/pages/FairnessDashboard.tsx) | Firestore `fairness_reports` + Gemini AI | Live MCC report feed & manual AI analyzer (`analyzeElectionFairness`); state index grid is static |
| `/audit` | AI Stability Audit | [`EvaluationPage.tsx`](src/pages/EvaluationPage.tsx) | Static UI | Displays hardcoded sample evaluation metrics (`82.84%`) |
| `/chat` | AI Civic Assistant | [`ChatPage.tsx`](src/pages/ChatPage.tsx) | Gemini AI (`aiService.ts`) | Stateless multilingual Q&A (English, Hindi, Kannada); history kept in component state |
| `/detector` | Fake News Detector | [`NewsPage.tsx`](src/pages/NewsPage.tsx) | Gemini AI + Firestore `news_verifications` | Structured JSON fact-check (`Real` / `Fake` / `Misleading`); requires Google sign-in |
| `/simulator` | Lok Sabha Simulator | [`SimulatorPage.tsx`](src/pages/SimulatorPage.tsx) | `POST /api/simulate` + Firestore `simulations` | Weighted random demo simulation; saves history when signed in |
| `/dashboard` | Analytics Dashboard | [`Dashboard.tsx`](src/pages/Dashboard.tsx) | Firestore (`news_verifications`, `simulations`, `users`, `score_logs`) | Live counts & Avg Civic Score; sentiment & turnout charts use static sample data |
| `/voter-assistant` | Voter Assistant | [`VoterPage.tsx`](src/pages/VoterPage.tsx) | `GET /api/voter-info` | Returns static demo checklist & documents plus a simulated polling booth card |
| `/timeline` | Election Timeline | [`TimelinePage.tsx`](src/pages/TimelinePage.tsx) | `GET /api/timeline` | Displays a static 5-phase election schedule |
| `/guidelines` | Civic Guidelines | [`GuidelinesPage.tsx`](src/pages/GuidelinesPage.tsx) | Static UI | Simplified MCC rules accordion, cVIGIL App & Helpline 1950 info |
| `/quiz` | Civic Quiz | [`QuizPage.tsx`](src/pages/QuizPage.tsx) | Firestore `users` & `score_logs` | Awards Civic Score when signed in (currently uses 3 hardcoded demo questions) |
| `/profile` | User Profile | [`ProfilePage.tsx`](src/pages/ProfilePage.tsx) | Firebase Auth + Firestore + Gemini AI | Requires sign-in; shows Civic Score, recent logs/sims & AI-generated insight |

---

## Tech Stack

- **Frontend:** React 19, TypeScript 5.8, Vite 6, React Router v7
- **Styling & UI:** Tailwind CSS v4 (`@tailwindcss/vite`), `tw-animate-css`, shadcn v4 (`base-nova` style) built on **`@base-ui/react`**, Geist variable font (`@fontsource-variable/geist`), `class-variance-authority`, `clsx`, `tailwind-merge`
- **Charts, Motion & Utilities:** Recharts v3, Motion v12, Lucide React, `react-markdown`, Sonner, `date-fns`, `next-themes`
- **Application Server:** Node.js, Express 4 (`server.ts`, port `3000`), `tsx` (dev runner), `dotenv`
- **AI Engine:** Google Gemini API (`gemini-3-flash-preview`) via `@google/genai` v1.51
- **Backend & Data:** Firebase JS SDK v12 — Firebase Auth (Google OAuth popup) and Cloud Firestore (named database configured in `firebase-applet-config.json`)

---

## API Endpoints (`server.ts`)

| Method | Endpoint | Purpose | Implementation |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Health check returning `{ status: "ok", message }` | Live |
| `POST` | `/api/simulate` | Runs campaign simulation from `candidates` and `strategies` | Weighted random demo logic |
| `GET` | `/api/voter-info` | Returns voter checklist steps and required documents | Static demo payload |
| `GET` | `/api/timeline` | Returns 5 election phases | Static demo payload |
| `POST` | `/api/intelligence/refresh` | Simulates a news item refresh | Stub (not currently called by the UI) |

In development (`NODE_ENV !== "production"`), `server.ts` mounts Vite in middleware mode. In production, it serves static assets from `dist/` with a catch-all fallback to `dist/index.html`.

---

## Firestore Collections & Rules

Collections are defined in [`firebase-blueprint.json`](firebase-blueprint.json) and secured by [`firestore.rules`](firestore.rules) (default-deny base rule; all access requires authentication):

- **Actively used by the UI:**
  - `users/{userId}` — user profile & Civic Score (`get` owner-only; `list` allowed for any signed-in user to compute Dashboard averages)
  - `score_logs` — Civic Score history (owner-scoped `list`, authenticated `create`)
  - `simulations` — saved simulator runs (global signed-in read, owner-checked `create`)
  - `news_verifications` — fact-check results (signed-in `list`/`get`/`create`)
  - `live_news` — real-time news ticker & feed items (signed-in read + validated `create`)
  - `fairness_reports` — MCC fairness analysis records (signed-in read + validated `create`)
- **Defined in blueprint/rules only (not yet queried in UI):** `elections`, `elections/{electionId}/candidates`, `quizzes`, `eci_guidelines`

---

## Project Structure

```text
DemocraAI/
├── docs/
│   └── architecture.svg            # AWS-styled system architecture diagram
├── components/
│   └── ui/                         # Root shadcn component directory (duplicate set)
├── src/
│   ├── components/
│   │   ├── charts/
│   │   │   └── ElectionResultChart.tsx
│   │   ├── layout/
│   │   │   └── Layout.tsx          # Desktop sidebar & mobile drawer navigation
│   │   └── ui/                     # Active UI primitives (@base-ui/react + Tailwind v4)
│   ├── lib/
│   │   ├── aiService.ts            # Gemini civicAssistant & detectFakeNews wrappers
│   │   ├── auth.tsx                # Firebase Google OAuth context provider
│   │   ├── firebase.ts             # Firebase app, Auth, named Firestore DB & error helper
│   │   ├── seedData.ts             # Client-side demo seeding for fairness_reports & live_news
│   │   └── utils.ts                # cn() class-merging helper
│   ├── pages/                      # 13 routed page components (see table above)
│   ├── services/
│   │   ├── api.ts                  # REST client for /api/simulate, /api/voter-info, /api/timeline
│   │   └── fairnessService.ts      # Gemini MCC analyzer & fairness_reports fetcher
│   ├── types/index.ts              # Shared TypeScript interfaces
│   ├── App.tsx                     # Router & top-level providers
│   ├── constants_india.ts          # States, parties & ECI concept definitions
│   ├── index.css                   # Tailwind v4 theme & CSS variables
│   └── main.tsx                    # React entry point
├── .env.example                    # GEMINI_API_KEY and APP_URL template
├── components.json                 # shadcn base-nova configuration
├── firebase-applet-config.json     # Firebase client & named Firestore DB config
├── firebase-blueprint.json         # Firestore entity & collection schema
├── firestore.rules                 # Cloud Firestore security rules
├── index.html                      # SPA HTML entry
├── metadata.json                   # App metadata & geolocation permission declaration
├── package.json                    # Dependencies and npm scripts
├── server.ts                       # Express 4 server + Vite middleware / static hosting
├── SYSTEM_DESIGN.md                # Detailed architecture & security notes
├── tsconfig.json                   # TypeScript configuration
└── vite.config.ts                  # Vite config (injects GEMINI_API_KEY via define)
```

---

## Getting Started

### Prerequisites

- Node.js **v18+** (recommended v20+)
- npm
- A Google Gemini API key
- A Firebase project with Google Sign-In and Cloud Firestore enabled (configured via `firebase-applet-config.json`)

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file from `.env.example` and set your Gemini API key:
   ```env
   GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
   APP_URL="http://localhost:3000"
   ```
   > **Firebase configuration:** This repository does **not** use `VITE_FIREBASE_*` environment variables. [`src/lib/firebase.ts`](src/lib/firebase.ts) imports [`firebase-applet-config.json`](firebase-applet-config.json) directly (including `firestoreDatabaseId`). Update that JSON file if pointing at a different Firebase project.
3. Start the development server (Express + Vite middleware on port `3000`):
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).

### Available Scripts

| Script | Command | Description |
| --- | --- | --- |
| `npm run dev` | `tsx server.ts` | Starts Express + Vite dev middleware on `http://localhost:3000` |
| `npm run build` | `vite build` | Builds the production SPA bundle into `dist/` |
| `npm run preview` | `vite preview` | Previews the built `dist/` bundle via Vite |
| `npm run lint` | `tsc --noEmit` | Runs TypeScript type-checking |
| `npm run clean` | `rm -rf dist` | Removes build output |
| `npm start` | `node server.ts` | Production entry point (requires Node with native TS stripping or running via `tsx server.ts` with `NODE_ENV=production`) |

---

## Security & Prototype Notes

- **Client-side Gemini API key:** [`vite.config.ts`](vite.config.ts) uses `define` to inject `process.env.GEMINI_API_KEY` into the browser bundle. For production deployments, proxy Gemini requests through `server.ts` so the API key stays server-side.
- **Firestore `users` list rule:** `firestore.rules` permits any signed-in user to `list` the `users` collection so [`Dashboard.tsx`](src/pages/Dashboard.tsx) can compute the average Civic Score; move aggregates to a dedicated stats document or server endpoint if user emails/profiles must remain strictly private.
- **Prototype / demo data:** Several views combine live Firestore/AI features with static or simulated data (`EvaluationPage.tsx`, `GuidelinesPage.tsx`, `STATE_DATA` on `FairnessDashboard.tsx`, mock charts on `Home.tsx` & `Dashboard.tsx`, `api.ts` endpoints, and 3 U.S.-centric demo questions in `QuizPage.tsx`).
- **Minor repo cleanup items:** `Home.tsx` and `FairnessDashboard.tsx` badges display `"Vertex AI"` / `"Gemini 1.5"`, whereas actual calls use `gemini-3-flash-preview` via `@google/genai`. `POST /api/intelligence/refresh` is currently unused and contains a `path.join(...)` bug when assembling its simulated city string. Both `components/ui/` and `src/components/ui/` exist; `src/` uses `@/components/ui`. `index.html` still uses the placeholder title `"My Google AI Studio App"`.

---

## Legal & Compliance

This application is an educational and transparency prototype and is **not** affiliated with the Election Commission of India (ECI). Always verify election information through official ECI channels such as `results.eci.gov.in`, the NVSP portal, the cVIGIL app, or Helpline **1950**.
