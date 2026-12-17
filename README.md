# Career Path

AI-powered career skill gap analysis, personalized study roadmap, curated courses, and live job discovery built with React, TypeScript, Vite, Tailwind CSS, Express, Firebase Auth, and the Gemini API.

## Local Setup (VS Code)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and add your server-side Gemini API key (get one at [Google AI Studio](https://aistudio.google.com/apikey)):
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY` in `.env` (kept server-side by `server.ts`, never exposed to the browser bundle).

3. **Start the development server**
   ```bash
   npm run dev
   ```
   Opens on `http://localhost:3000`.

4. **Type-check & build for production**
   ```bash
   npm run lint
   npm run build
   ```

## Project Structure

```text
├── server.ts                       # Express API proxy (/api/*) + Vite dev middleware
├── src/
│   ├── App.tsx                     # Root router between LandingPage & OnboardingFlow
│   ├── components/
│   │   ├── landing/                # LandingPage.tsx, LoginModal.tsx
│   │   ├── onboarding/             # OnboardingFlow.tsx, ProfileSetup.tsx, TargetJobSelector.tsx
│   │   ├── dashboard/              # CareerPathDashboard.tsx, SkillGapView.tsx,
│   │   │                           # PersonalizedRoadmap.tsx, RecommendedCourses.tsx,
│   │   │                           # RelevantJobs.tsx, AnalysisProgress.tsx
│   │   ├── profile/                # MyProfileDashboard.tsx (standalone user profile)
│   │   ├── layout/                 # Navbar.tsx, WorkspaceShell.tsx
│   │   └── ui/                     # sparkles.tsx
│   ├── data/                       # jobRoles.ts, trustedPlatforms.ts, careerCatalog.ts
│   ├── services/                   # geminiService.ts, firebase.ts
│   ├── types/                      # career.ts, mammoth-browser.d.ts
│   └── utils/                      # fileParser.ts, storage.ts
└── .env.example                    # Environment variable template
```
