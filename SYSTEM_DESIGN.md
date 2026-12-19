# System Design: DemocraAI India

DemocraAI India is a civic-tech platform designed to support voter awareness, election fairness monitoring, misinformation verification, and interactive election simulation in India.

![DemocraAI India — AWS-Styled System Architecture](docs/architecture.svg)

> The diagram uses AWS-style visual grouping and icon categories; the actual runtime stack is **React 19 + Vite 6 + Node.js / Express 4 + Google Gemini API + Firebase v12**.

---

## 1. Architectural Overview

The application runs as a full-stack SPA paired with a lightweight Express server and direct client-side integrations with Google Gemini AI and Firebase.

### Presentation & Client Layer (`src/`)
- **Framework:** React 19 with TypeScript 5.8
- **Build & Dev Tooling:** Vite 6 (`@vitejs/plugin-react`, `@tailwindcss/vite`)
- **Styling & Components:** Tailwind CSS v4, shadcn v4 (`base-nova`), **`@base-ui/react`** primitives, `tw-animate-css`, Lucide React, Geist variable font
- **Routing:** React Router v7 (`src/App.tsx`, 13 routes inside `src/components/layout/Layout.tsx`)
- **Data Visualization & Motion:** Recharts v3, Motion v12, `react-markdown`, Sonner

### Application Server Layer (`server.ts`)
- **Runtime:** Node.js with Express 4 on port `3000` (run via `tsx server.ts` in development)
- **REST Endpoints:**
  - `GET /api/health` — liveness status JSON
  - `POST /api/simulate` — weighted random campaign simulation
  - `GET /api/voter-info` — static demo voting steps & document list
  - `GET /api/timeline` — static 5-phase election schedule
  - `POST /api/intelligence/refresh` — simulated news refresh stub (currently unused by UI)
- **Hosting Middleware:** Vite `middlewareMode` (HMR) in development; static `dist/` serving with SPA `index.html` fallback in production.

### AI & Intelligence Layer (`@google/genai`)
- **Model:** `gemini-3-flash-preview`
- **Client Modules:**
  - `src/lib/aiService.ts`:
    - `civicAssistant(prompt, chatHistory)` — stateless multilingual chat (English, Hindi, Kannada) with non-partisan ECI system instructions
    - `detectFakeNews(newsText)` — structured JSON classification (`label`, `confidence`, `reasoning`, `keyPoints`) via `responseSchema`
  - `src/services/fairnessService.ts`:
    - `analyzeElectionFairness(newsText)` — JSON MCC analysis returning `Fair`, `Warning`, or `Violation`
  - `src/pages/ProfilePage.tsx`:
    - Inline `GoogleGenAI` call generating a 2-sentence personalized civic insight

### Managed Backend Layer (Firebase v12)
- **Config:** Loaded directly from `firebase-applet-config.json` in `src/lib/firebase.ts` (project `gen-lang-client-0367974076`, named Firestore DB `firestoreDatabaseId`)
- **Authentication:** Firebase Auth with Google OAuth (`signInWithPopup`) managed via `src/lib/auth.tsx` (`onAuthStateChanged`)
- **Database:** Cloud Firestore with real-time `onSnapshot` listeners and one-shot `getDocs` / `addDoc` / `setDoc` operations
- **Seeding:** `src/lib/seedData.ts` (`seedFairnessData()`) seeds initial `fairness_reports` and `live_news` documents client-side when signed in

---

## 2. Core Functional Modules

| Group | Modules | Implementation Summary |
| --- | --- | --- |
| **Monitoring & Intelligence** | Home (`/`), Live Intelligence (`/live-news`), Fairness Monitor (`/fairness`), Stability Audit (`/audit`) | `live_news` and `fairness_reports` stream live from Firestore; Fairness Monitor runs Gemini MCC checks on pasted headlines. Home metrics/alerts, state grid scores, and Stability Audit (`82.84%`) use static/simulated values. |
| **AI & Interactive Tools** | Civic Assistant (`/chat`), Fake News Detector (`/detector`), Lok Sabha Simulator (`/simulator`), Analytics Dashboard (`/dashboard`) | Chat and Detector call Gemini (`aiService.ts`); Detector persists results to `news_verifications`. Simulator calls `POST /api/simulate` and optionally logs to `simulations`. Dashboard aggregates live Firestore counts alongside static sentiment/turnout charts. |
| **Voter Guidance & Engagement** | Voter Assistant (`/voter-assistant`), Election Timeline (`/timeline`), Civic Guidelines (`/guidelines`), Civic Quiz (`/quiz`), User Profile (`/profile`) | Voter Assistant and Timeline call Express demo endpoints. Guidelines renders static MCC accordions and cVIGIL / `1950` links. Quiz updates `users` and `score_logs`. Profile displays auth info, logs/sims, and an AI insight. |

---

## 3. Data Flow & Firestore Schema

### Key Flows
1. **SPA Navigation:** Browser requests routes served by Vite middleware (dev) or `dist/index.html` (prod).
2. **REST API Flow:** `src/services/api.ts` calls `/api/simulate`, `/api/voter-info`, and `/api/timeline` on `server.ts`.
3. **AI Flow:** Client services instantiate `GoogleGenAI` directly in the browser using `process.env.GEMINI_API_KEY` injected at build time by `vite.config.ts`.
4. **Auth Flow:** Users sign in with Google via Firebase Auth popup (`AuthProvider`).
5. **Database Flow:** Pages read/write Firestore and subscribe via `onSnapshot` subject to `firestore.rules`.

### Collections
- **Active in UI:** `users`, `score_logs`, `simulations`, `news_verifications`, `live_news`, `fairness_reports`
- **Defined in `firebase-blueprint.json` / `firestore.rules` only:** `elections`, `elections/{electionId}/candidates`, `quizzes`, `eci_guidelines`

*(There is no `users/{uid}/audits` subcollection in the codebase or rules.)*

---

## 4. Security Invariants & Known Gaps

### Enforced in `firestore.rules`
- **Default Deny:** Unmatched paths explicitly deny all reads and writes.
- **Auth Gate:** All permitted reads and writes require `request.auth != null` (`isSignedIn()`).
- **Ownership Checks:** `users/{userId}` `get`/`create`/`update` require `request.auth.uid == userId`, with `update` restricted to `['civicScore', 'location', 'age', 'displayName']`. `score_logs` `list` and `create` check `userId == request.auth.uid`. `simulations` `create` enforces `userId == request.auth.uid`.
- **Schema Validators:** `isValidUser`, `isValidSimulation`, `isValidScoreLog`, `isValidLiveNews`, and `isValidFairnessReport` check required keys, field types, and length limits. `live_news` and `fairness_reports` require Firestore `timestamp` values (`serverTimestamp()`).

### Known Prototype Gaps (Recommended Hardening)
- **API Key Exposure:** `GEMINI_API_KEY` is embedded in client JS via `vite.config.ts` `define`. Move Gemini calls behind Express API routes for production.
- **Users List Access:** `match /users/{userId}` allows `list` for any signed-in user to power Dashboard Avg Civic Score, which exposes user document fields (including `email`) to other authenticated clients.
- **Unused Helpers:** `isEmailVerified()` and `isValidId()` are defined in `firestore.rules` but not wired into match rules.
- **Duplicate UI Directories:** Both `components/ui/` and `src/components/ui/` exist; `src/` resolves `@/components/ui` to `src/components/ui/`.
