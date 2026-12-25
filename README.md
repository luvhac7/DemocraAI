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
| Amazon CloudFront + Amazon S3 | Vite `dist/` bundle served by `server.ts` |
| Amazon Cognito + Google OAuth | Firebase Auth (`signInWithPopup` in `src/lib/auth.tsx`) |
| Amazon API Gateway + AWS Lambda | Node.js / Express 4 server (`server.ts`, port `3000`) |
| Amazon Bedrock | Google Gemini API (`gemini-3-flash-preview` via `@google/genai`) |
| Amazon DynamoDB | Cloud Firestore (`firebase-applet-config.json` & `firebase-blueprint.json`) |
| Amazon EventBridge | `POST /api/intelligence/refresh` endpoint |
| AWS IAM & Data Rules | `firestore.rules` (default-deny, auth gate, field validators) |
| Amazon CloudWatch | Console & `handleFirestoreError` structured logging |

## Features & Routes

All 13 routes are configured in [`src/App.tsx`](src/App.tsx) inside [`src/components/layout/Layout.tsx`](src/components/layout/Layout.tsx):

| Route | Module | Component | Backing Layer |
| --- | --- | --- | --- |
| `/` | Home & National Fidelity | [`Home.tsx`](src/pages/Home.tsx) | Firestore `live_news` + metrics |
| `/live-news` | Live Intelligence Feed | [`LiveNewsPage.tsx`](src/pages/LiveNewsPage.tsx) | Firestore `live_news` |
| `/fairness` | Election Fairness Monitor | [`FairnessDashboard.tsx`](src/pages/FairnessDashboard.tsx) | Firestore `fairness_reports` + Gemini AI |
| `/audit` | AI Stability Audit | [`EvaluationPage.tsx`](src/pages/EvaluationPage.tsx) | Static evaluation view (`82.84%`) |
| `/chat` | AI Civic Assistant | [`ChatPage.tsx`](src/pages/ChatPage.tsx) | Gemini AI (`aiService.ts`, EN / HI / KN) |
| `/detector` | Fake News Detector | [`NewsPage.tsx`](src/pages/NewsPage.tsx) | Gemini AI + Firestore `news_verifications` |
| `/simulator` | Lok Sabha Simulator | [`SimulatorPage.tsx`](src/pages/SimulatorPage.tsx) | `POST /api/simulate` + Firestore `simulations` |
| `/dashboard` | Analytics Dashboard | [`Dashboard.tsx`](src/pages/Dashboard.tsx) | Firestore aggregates + Recharts |
| `/voter-assistant` | Voter Assistant | [`VoterPage.tsx`](src/pages/VoterPage.tsx) | `GET /api/voter-info` |
| `/timeline` | Election Timeline | [`TimelinePage.tsx`](src/pages/TimelinePage.tsx) | `GET /api/timeline` |
| `/guidelines` | Civic Guidelines | [`GuidelinesPage.tsx`](src/pages/GuidelinesPage.tsx) | MCC rules, cVIGIL & Helpline 1950 |
| `/quiz` | Civic Quiz | [`QuizPage.tsx`](src/pages/QuizPage.tsx) | Firestore `users` & `score_logs` |
| `/profile` | User Profile | [`ProfilePage.tsx`](src/pages/ProfilePage.tsx) | Firebase Auth + Firestore + Gemini AI |

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript 5.8, Vite 6, React Router v7 |
| Styling & UI | Tailwind CSS v4, shadcn/ui (`base-nova`), `@base-ui/react`, Geist Font |
| Visualization | Recharts v3, Motion v12, Lucide React, `react-markdown`, Sonner |
| Server | Node.js, Express 4 (`server.ts`), `tsx`, `dotenv` |
| AI Engine | Google Gemini API (`gemini-3-flash-preview`) via `@google/genai` v1.51 |
| Auth & Database | Firebase JS SDK v12 (Google OAuth + Cloud Firestore) |

## API Endpoints (`server.ts`)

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
├── docs/
│   ├── architecture.svg            # Vector AWS reference architecture diagram
│   └── architecture.png            # High-resolution 2× PNG diagram
├── src/
│   ├── components/
│   │   ├── charts/ElectionResultChart.tsx
│   │   ├── layout/Layout.tsx       # Sidebar & mobile drawer navigation
│   │   └── ui/                     # UI primitives (@base-ui/react + Tailwind v4)
│   ├── lib/
│   │   ├── aiService.ts            # civicAssistant & detectFakeNews
│   │   ├── auth.tsx                # Firebase Google OAuth context
│   │   ├── firebase.ts             # Firebase app, Auth & Firestore init
│   │   ├── seedData.ts             # Demo data seeding helper
│   │   └── utils.ts
│   ├── pages/                      # 13 routed page components
│   ├── services/
│   │   ├── api.ts                  # REST client for Express endpoints
│   │   └── fairnessService.ts      # MCC fairness analyzer & report queries
│   ├── types/index.ts
│   ├── App.tsx
│   ├── constants_india.ts
│   ├── index.css
│   └── main.tsx
├── .env.example
├── firebase-applet-config.json
├── firebase-blueprint.json
├── firestore.rules
├── package.json
├── server.ts
├── SYSTEM_DESIGN.md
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
| `npm run dev` | `tsx server.ts` | Starts Express + Vite middleware on port `3000` |
| `npm run build` | `vite build` | Builds the production SPA bundle into `dist/` |
| `npm run preview` | `vite preview` | Previews the built `dist/` bundle |
| `npm run lint` | `tsc --noEmit` | Runs TypeScript type checking |
| `npm run clean` | `rm -rf dist` | Removes build output |
| `npm start` | `node server.ts` | Production server entry point |
