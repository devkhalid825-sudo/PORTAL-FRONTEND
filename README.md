# Pakistan Citizen Portal — Frontend (React + Vite + TypeScript)

Frontend web application for the **Pakistan Citizen Portal — Complaint Analysis & Resolution Prediction System** (Data Mining Project).

## Pages & Features
- **Landing Page (`/`)**: Civic overview, live Data Mining KPIs, quick Tracking ID lookup, 4-phase pipeline, provincial SLA breakdown, and recent submissions.
- **Lodge Complaint (`/submit`)**: English & Roman Urdu complaint submission with Live Data Mining Co-Pilot (real-time Naive Bayes classification & resolution ETA) and official Tracking ID receipt.
- **Track Complaint (`/track`)**: 5-stage resolution stepper, officer remarks, AI feature attribution, K-NN similar historical cases, and citizen feedback rating.
- **Data Mining Analytics Lab (`/analytics`)**: Executive trends, Live What-If Predictor Sandbox, K-Means regional hotspot clustering, Apriori association rule mining, and live 80/20 Confusion Matrix evaluation.
- **Admin Portal (`/admin`)**: Authenticated Officer & Admin Dashboard (`admin` / `admin`) with KPI quick filters, Supabase sync, complaint management modal, and CSV/JSON dataset exports.

## Local Development
```bash
npm install
npm run dev
```

## Vercel Deployment
1. Import this repository in [Vercel](https://vercel.com/new) (Framework: **Vite**).
2. Add Environment Variable:
   - `VITE_API_URL` = your deployed backend URL (e.g., `https://portal-backend.vercel.app`, without trailing slash)
3. Click **Deploy**.
