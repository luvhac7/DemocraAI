# DemocraAI India

**Intelligent Election Navigator for Indian Democracy**

DemocraAI India is a full-stack civic intelligence platform combining multilingual AI guidance, election fairness monitoring, misinformation verification, and interactive voter tools.

## AWS Architecture

![DemocraAI India AWS Architecture](docs/architecture.svg)

See [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md) for component specifications, API details, and data schemas.

### Architecture Flow

| Step | Flow | Description |
| --- | --- | --- |
| **1** | DemocraAI Web UI → Amazon CloudFront | Delivers the React 19 / TypeScript SPA bundle from global edge locations. |
| **2** | Amazon CloudFront → Amazon S3 | Fetches the built static frontend assets (`dist/`). |
| **3** | DemocraAI Web UI → Authentication | Authenticates users via Amazon Cognito and Google OAuth federation. |
| **4** | DemocraAI Web UI → Amazon API Gateway | Sends REST API calls (`/api/simulate`, `/api/voter-info`, `/api/timeline`, `/api/health`). |
| **5** | Authentication → Amazon API Gateway | Validates user identity tokens before authorizing protected requests. |
| **6** | Amazon API Gateway → AWS Lambda | Executes API handlers and AI proxy requests. |
| **7** | AWS Lambda → Amazon Bedrock | Powers multilingual civic Q&A, structured JSON fake-news detection, and MCC fairness analysis. |
| **8** | AWS Lambda → Amazon DynamoDB | Persists and queries user profiles, Civic Score logs, simulations, fact-checks, live news, and fairness reports. |
| **9** | Amazon EventBridge → AI & Civic Pipeline | Schedules periodic news and fairness intelligence refreshes. |
| **10** | AI & Civic Pipeline → Amazon CloudWatch | Emits operational logs, latency metrics, and error alarms. |

### AWS Reference to Runtime Mapping

| AWS Reference Service | Current Repository Runtime |
| --- | --- |
| Amazon CloudFront + Amazon S3 | Vite `dist/` bundle served by `server/index.ts` |
| Amazon Cognito + Google OAuth | Firebase Auth (`signInWithPopup` in `src/app/providers/AuthProvider.tsx`) |
| Amazon API Gateway + AWS Lambda | Node.js / Express 4 server (`server/`, port `3000`) |
| Amazon Bedrock | Google Gemini API (`gemini-3-flash-preview` via `@google/genai`) |
| Amazon DynamoDB | Cloud Firestore (`firebase-applet-config.json` & `firebase-blueprint.json`) |
| Amazon EventBridge | `POST /api/intelligence/refresh` endpoint (`server/routes/intelligence.routes.ts`) |
| AWS IAM & Data Rules | `firestore.rules` (default-deny, auth gate, field validators) |
| Amazon CloudWatch | Console & `handleFirestoreError` structured logging |

## Features & Routes

All 13 routes are configured in [`src/app/routes.tsx`](src/app/routes.tsx) inside [`src/components/layout/Layout.tsx`](src/components/layout/Layout.tsx):

| Route | Module | Component | Backing Layer |
| --- | --- | --- | --- |
| `/` | Home & National Fidelity | [`HomePage.tsx`](src/features/home/pages/HomePage.tsx) | Firestore `live_news` + metrics |
| `/live-news` | Live Intelligence Feed | [`LiveNewsPage.tsx`](src/features/intelligence/pages/LiveNewsPage.tsx) | Firestore `live_news` |
| `/fairness` | Election Fairness Monitor | [`FairnessDashboardPage.tsx`](src/features/fairness/pages/FairnessDashboardPage.tsx) | Firestore `fairness_reports` + Gemini AI |
| `/audit` | AI Stability Audit | [`EvaluationPage.tsx`](src/features/audit/pages/EvaluationPage.tsx) | Static evaluation view (`82.84%`) |
| `/chat` | AI Civic Assistant | [`ChatPage.tsx`](src/features/assistant/pages/ChatPage.tsx) | Gemini AI (`aiService.ts`, EN / HI / KN) |
| `/detector` | Fake News Detector | [`NewsDetectorPage.tsx`](src/features/fact-check/pages/NewsDetectorPage.tsx) | Gemini AI + Firestore `news_verifications` |
| `/simulator` | Lok Sabha Simulator | [`SimulatorPage.tsx`](src/features/simulator/pages/SimulatorPage.tsx) | `POST /api/simulate` + Firestore `simulations` |
| `/dashboard` | Analytics Dashboard | [`DashboardPage.tsx`](src/features/dashboard/pages/DashboardPage.tsx) | Firestore aggregates + Recharts |
| `/voter-assistant` | Voter Assistant | [`VoterPage.tsx`](src/features/voter-guide/pages/VoterPage.tsx) | `GET /api/voter-info` |
| `/timeline` | Election Timeline | [`TimelinePage.tsx`](src/features/timeline/pages/TimelinePage.tsx) | `GET /api/timeline` |
| `/guidelines` | Civic Guidelines | [`GuidelinesPage.tsx`](src/features/guidelines/pages/GuidelinesPage.tsx) | MCC rules, cVIGIL & Helpline 1950 |
| `/quiz` | Civic Quiz | [`QuizPage.tsx`](src/features/quiz/pages/QuizPage.tsx) | Firestore `users` & `score_logs` |
| `/profile` | User Profile | [`ProfilePage.tsx`](src/features/profile/pages/ProfilePage.tsx) | Firebase Auth + Firestore + Gemini AI |

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript 5.8, Vite 6, React Router v7 |
| Styling & UI | Tailwind CSS v4, shadcn/ui (`base-nova`), `@base-ui/react`, Geist Font |
| Visualization | Recharts v3, Motion v12, Lucide React, `react-markdown`, Sonner |
| Server | Node.js, Express 4 (`server/`), `tsx`, `dotenv` |
| AI Engine | Google Gemini API (`gemini-3-flash-preview`) via `@google/genai` v1.51 |
| Auth & Database | Firebase JS SDK v12 (Google OAuth + Cloud Firestore) |

## API Endpoints (`server/routes/`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check returning `{ status: "ok", message }` |
| `POST` | `/api/simulate` | Runs campaign simulation from `candidates` and `strategies` |
| `GET` | `/api/voter-info` | Returns voter checklist steps and required documents |
| `GET` | `/api/timeline` | Returns 5 election phases |
| `POST` | `/api/intelligence/refresh` | Simulated intelligence refresh endpoint |

## Data Collections (`firestore.rules` & `firebase-blueprint.json`)

- **Active:** `users`, `score_logs`, `simulations`, `news_verifications`, `live_news`, `fairness_reports`
- **Blueprint:** `elections`, `elections/{electionId}/candidates`, `quizzes`, `eci_guidelines`

## Project Structure

```text
DemocraAI/
├── api/
│   └── index.ts                    # Vercel serverless entry point for /api/*
├── docs/
│   ├── architecture.svg            # Vector AWS reference architecture diagram
│   └── architecture.png            # High-resolution 2× PNG diagram
├── server/
│   ├── config/env.ts               # Server port & environment config
│   ├── routes/                     # Express route handlers (/api/*)
│   │   ├── index.ts                # API router aggregator
│   │   ├── health.routes.ts
│   │   ├── simulation.routes.ts
│   │   ├── voter.routes.ts
│   │   ├── timeline.routes.ts
│   │   └── intelligence.routes.ts
│   ├── services/                   # Server-side domain logic
│   │   ├── simulation.service.ts
│   │   ├── voter.service.ts
│   │   ├── timeline.service.ts
│   │   └── intelligence.service.ts
│   ├── app.ts                      # Shared Express app factory (local + Vercel)
│   └── index.ts                    # Express + Vite/static entry point
├── src/
│   ├── app/
│   │   ├── providers/
│   │   │   └── AuthProvider.tsx    # Firebase Google OAuth context & useAuth
│   │   ├── App.tsx                 # Root shell (providers, router, Toaster)
│   │   └── routes.tsx              # Centralized route definitions
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Layout.tsx          # Responsive app shell
│   │   │   ├── Sidebar.tsx         # Navigation rail & user score card
│   │   │   └── navItems.ts         # Navigation metadata
│   │   └── ui/                     # UI primitives (@base-ui/react + Tailwind v4)
│   ├── config/
│   │   ├── ai.ts                   # Shared Gemini client & model constant
│   │   └── firebase.ts             # Firebase app, Auth & Firestore init
│   ├── constants/
│   │   └── india.ts                # States, parties, and election concepts
│   ├── features/                   # Feature-based vertical slices
│   │   ├── assistant/pages/ChatPage.tsx
│   │   ├── audit/pages/EvaluationPage.tsx
│   │   ├── dashboard/pages/DashboardPage.tsx
│   │   ├── fact-check/pages/NewsDetectorPage.tsx
│   │   ├── fairness/
│   │   │   ├── pages/FairnessDashboardPage.tsx
│   │   │   └── services/fairnessService.ts
│   │   ├── guidelines/pages/GuidelinesPage.tsx
│   │   ├── home/pages/HomePage.tsx
│   │   ├── intelligence/pages/LiveNewsPage.tsx
│   │   ├── profile/pages/ProfilePage.tsx
│   │   ├── quiz/pages/QuizPage.tsx
│   │   ├── simulator/
│   │   │   ├── components/ElectionResultChart.tsx
│   │   │   └── pages/SimulatorPage.tsx
│   │   ├── timeline/pages/TimelinePage.tsx
│   │   └── voter-guide/pages/VoterPage.tsx
│   ├── lib/
│   │   └── utils.ts                # Shared class-name helper (cn)
│   ├── services/
│   │   ├── aiService.ts            # civicAssistant, detectFakeNews, generateCivicInsight
│   │   ├── apiClient.ts            # REST client for Express endpoints
│   │   └── seedService.ts          # Demo data seeding helper
│   ├── styles/
│   │   └── index.css               # Tailwind v4 theme & base styles
│   ├── types/
│   │   └── index.ts                # Shared domain TypeScript interfaces
│   └── main.tsx                    # React DOM entry point
├── .env.example
├── components.json
├── firebase-applet-config.json
├── firebase-blueprint.json
├── firestore.rules
├── package.json
├── SYSTEM_DESIGN.md
├── tsconfig.json
├── vercel.json                     # Vercel Vite build + /api & SPA rewrites
└── vite.config.ts
```

## Getting Started

```bash
git clone https://github.com/luvhac7/DemocraAI.git
cd DemocraAI
npm install
cp .env.example .env
```

Set `GEMINI_API_KEY` and `APP_URL` in `.env`:

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

Start the dev server (`http://localhost:3000`):

```bash
npm run dev
```

### Scripts

| Script | Command | Description |
| --- | --- | --- |
| `npm run dev` | `tsx server/index.ts` | Starts Express + Vite middleware on port `3000` |
| `npm run build` | `vite build` | Builds the production SPA bundle into `dist/` |
| `npm run preview` | `vite preview` | Previews the built `dist/` bundle |
| `npm run lint` | `tsc --noEmit` | Runs TypeScript type checking |
| `npm run clean` | `rm -rf dist` | Removes build output |
| `npm start` | `tsx server/index.ts` | Production server entry point |
