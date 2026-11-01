# PlacementPrep - Corporate Aptitude Training Platform

A comprehensive, distraction-free campus placement aptitude preparation web application built with **React**, **Tailwind CSS**, **Node.js/Express**, and **PostgreSQL (Supabase) / SQLite**.

## 🌟 Key Features

1. **Structured Question Bank & Metadata**
   - Core Sections: Quantitative Aptitude, Logical Reasoning, Verbal Ability.
   - Sub-topic tagging (Time & Work, Blood Relations, Syllogisms, Speed & Distance, etc.).
   - Difficulty calibration (★ Easy, ★★ Medium, ★★★ Hard).
   - Recruiter tags (TCS NQT, Wipro Elite NLTH, Infosys, Accenture, Amazon).
   - Detailed step-by-step mathematical explanations for every question.

2. **Distraction-Free Exam Engine**
   - Single-question focus with LaTeX-ready formatting.
   - Interactive 5-State Question Palette:
     - 🟩 **Green:** Answered
     - 🟥 **Red:** Visited & Unanswered
     - 🟪 **Purple:** Marked for Review
     - 🟪/🟩 **Purple with Accent:** Answered & Marked for Review
     - ⬜ **Gray:** Not Visited
   - **Tamper-Proof Persistent Timer:** Backed by server-calculated deadlines with auto-submit on `00:00`.
   - **Crash & Reload Resilience:** Auto-saves test session locally so accidental page refreshes never wipe student progress.

3. **Secure Evaluation Logic**
   - Correct answers and explanations are stripped from client payloads during live tests.
   - Campus marking scheme (+1.0 for Correct, -0.25 for Incorrect, 0 for Skipped).
   - Comprehensive post-submission scorecards with confetti celebration and question-by-question review.

4. **Executive Dashboard & Gamification**
   - 16-Week (112-Day) GitHub-style practice activity heatmap.
   - Daily practice streak counter (🔥).
   - Accuracy progress bars and sub-topic mastery metrics.

5. **Corporate Styling & Theme Switcher**
   - Default Corporate White & Blue aesthetic.
   - One-click Light / Dark theme toggle with persistent user preference.

6. **Admin Question Repository**
   - Full question CRUD.
   - Filter by company, sub-topic, and difficulty.
   - Bulk CSV & JSON batch upload with downloadable template.

---

## 🚀 Local Development (100% Free / $0 Cost)

### 1. Backend (Runs on http://localhost:5000)
```bash
cd backend
npm install
npm start
```

### 2. Frontend (Runs on http://localhost:3000)
```bash
cd frontend
npm install
npm run dev -- --port 3000
```

---

## ☁️ Cloud Deployment (Vercel + Supabase)

### Database: Supabase (Free Cloud PostgreSQL)
1. Create a free project at [supabase.com](https://supabase.com).
2. Go to the **SQL Editor** in your Supabase dashboard and run the schema script in `supabase_schema.sql`.
3. Copy your project URL and API keys from **Project Settings > API**.

### Deployment: Vercel
1. Push this repository to GitHub.
2. In [Vercel](https://vercel.com), click **Add New Project** and select this GitHub repository.
3. Set your environment variables (`SUPABASE_URL`, `SUPABASE_KEY`).
4. Click **Deploy**!

