# System Design: DemocraAI India

![DemocraAI India AWS Architecture](docs/architecture.svg)

## 1. Architecture Overview

DemocraAI India pairs a 13-route **React 19** single-page application with an **Express 4** server (`server/`), structured **Gemini AI** workflows (`@google/genai`), and **Firebase Auth + Cloud Firestore** persistence.

### AWS Reference to Runtime Mapping

| AWS Reference Service | Current Runtime Implementation |
| --- | --- |
| **Amazon CloudFront + Amazon S3** | Vite `dist/` bundle served via `express.static("dist")` with SPA fallback |
| **Amazon Cognito + Google OAuth** | Firebase Auth (`signInWithPopup` via `src/app/providers/AuthProvider.tsx`) |
| **Amazon API Gateway + AWS Lambda** | Express 4 REST server (`server/`, port `3000`) |
| **Amazon Bedrock** | Google Gemini API (`gemini-3-flash-preview` via `@google/genai`) |
| **Amazon DynamoDB** | Cloud Firestore (named DB configured in `firebase-applet-config.json`) |
| **Amazon EventBridge** | `POST /api/intelligence/refresh` scheduled refresh handler |
| **AWS IAM & Data Rules** | `firestore.rules` (default-deny, `isSignedIn()`, ownership & schema checks) |
| **Amazon CloudWatch** | Runtime console logging & `handleFirestoreError` telemetry |

## 2. Application Layers

### Presentation Layer (`src/`)
- **Core:** React 19, TypeScript 5.8, Vite 6, React Router v7
- **UI System:** Tailwind CSS v4, shadcn/ui (`base-nova`), `@base-ui/react`, Geist variable font
- **Visualization:** Recharts v3, Motion v12, Lucide React, `react-markdown`, Sonner

### API & Hosting Layer (`server/`)
- `server/index.ts` — Express bootstrap, middleware, and Vite dev / `dist/` static serving
- `server/config/env.ts` — Port, host, and environment configuration
- `server/routes/` — Modular route handlers mounted under `/api`:
  - `GET /api/health` — liveness status JSON
  - `POST /api/simulate` — weighted campaign simulation returning sorted votes & percentages
  - `GET /api/voter-info` — voter checklist steps and required documents
  - `GET /api/timeline` — 5-phase election schedule
  - `POST /api/intelligence/refresh` — simulated intelligence refresh trigger
- `server/services/` — Isolated business logic for simulations, voter guidance, timelines, and intelligence refreshes
- Development uses Vite `middlewareMode` (HMR); production serves `dist/` with catch-all fallback to `dist/index.html`.

### AI Services (`@google/genai` — `gemini-3-flash-preview` via `src/config/ai.ts`)
- **`src/services/aiService.ts`**
  - `civicAssistant(prompt, chatHistory)` — multilingual civic Q&A (English, Hindi, Kannada) with non-partisan ECI system instructions.
  - `detectFakeNews(newsText)` — structured JSON fact-check (`label`, `confidence`, `reasoning`, `keyPoints`) via `responseSchema`.
  - `generateCivicInsight(params)` — personalized 2-sentence civic insights from user activity.
- **`src/features/fairness/services/fairnessService.ts`**
  - `analyzeElectionFairness(newsText)` — MCC classification returning `Fair`, `Warning`, or `Violation`.

### Auth, Data & Access Control (Firebase v12)
- **Authentication:** Google OAuth popup managed via `AuthProvider` (`onAuthStateChanged`).
- **Active Firestore Collections:** `users`, `score_logs`, `simulations`, `news_verifications`, `live_news`, `fairness_reports`.
- **Blueprint Collections:** `elections`, `elections/{electionId}/candidates`, `quizzes`, `eci_guidelines`.
- **Access Rules (`firestore.rules`):** Default-deny base policy, `request.auth != null` gate, owner checks on `users/{userId}`, `score_logs`, and `simulations`, and field validators (`isValidUser`, `isValidSimulation`, `isValidScoreLog`, `isValidLiveNews`, `isValidFairnessReport`).

## 3. End-to-End Request Flow

1. Browser loads the SPA via CloudFront/S3 (or `server/index.ts` serving `dist/`).
2. Users sign in with Google OAuth via Cognito / Firebase Auth.
3. REST calls hit API Gateway / Express (`POST /api/simulate`, `GET /api/voter-info`, `GET /api/timeline`).
4. AI modules invoke Bedrock / Gemini (`civicAssistant`, `detectFakeNews`, `analyzeElectionFairness`).
5. Authenticated reads/writes and real-time `onSnapshot` subscriptions sync against DynamoDB / Cloud Firestore under IAM / `firestore.rules`.
6. Scheduled refresh triggers execute via EventBridge / `/api/intelligence/refresh` with logs emitted to CloudWatch.

## 4. Functional Modules

| Group | Routes | Summary |
| --- | --- | --- |
| **Monitoring & Intelligence** | `/`, `/live-news`, `/fairness`, `/audit` | Live Firestore news ticker, MCC fairness monitor with AI analyzer, and stability audit view. |
| **AI & Interactive Tools** | `/chat`, `/detector`, `/simulator`, `/dashboard` | Multilingual civic chat, JSON fake-news verifier, Lok Sabha simulator, and analytics dashboard. |
| **Voter Guidance & Engagement** | `/voter-assistant`, `/timeline`, `/guidelines`, `/quiz`, `/profile` | Voter checklist, election phases, MCC guidelines, Civic Score quiz, and user profile with AI insights. |
