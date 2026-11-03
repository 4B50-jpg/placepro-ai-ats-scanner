# PlacePro AI — Enterprise ATS Resume Scanner & Career Intelligence Suite

[![React](https://img.shields.io/badge/Frontend-React_18_%2B_Vite-61dafb.svg)](https://reactjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind_CSS_v3-38bdf8.svg)](https://tailwindcss.com/)
[![Python](https://img.shields.io/badge/Backend-Python_3.11_%2B_Flask-yellow.svg)](https://flask.palletsprojects.com/)
[![AI Engine](https://img.shields.io/badge/AI-Google_Gemini_%2B_ATS_Heuristic-indigo.svg)](https://ai.google.dev/)
[![Database](https://img.shields.io/badge/Database-SQLite_%2B_Supabase_Ready-blue.svg)](https://sqlite.org/)

**PlacePro** is an official, executive-grade AI-powered Applicant Tracking System (ATS) Scanner and Resume Optimization Suite. Designed for high accuracy, fluid 60fps micro-interactions, dynamic mouse tracking, and zero setup friction.

---

## 🌟 Key Highlights & Architecture

### 1. Page 1: Scan & Match Studio (`/scan`)
- **Drag-and-Drop PDF Uploader**: Fast text and metadata extraction from PDF resumes using `pypdf`.
- **Target Job Description Studio**: Auto-detects keywords with quick-fill presets for **Senior Full Stack Engineer**, **AI/ML Engineer**, and **Lead Technical Product Manager**.
- **1-Click Sample Resume Loader**: Instant preview and benchmarking without hunting for files.
- **Rigor Modes**: Standard Corporate ATS (Workday, Greenhouse), Strict FAANG (Google, Meta), or Startup Agility.
- **Interactive Scanning Radar**: Multi-step animated scanning HUD while processing.

### 2. Page 2: ATS Intelligence Hub & STAR Rewriter (`/results`)
- **Radial Score Gauge**: Dynamic animated circular SVG gauge (0% - 100%) with color thresholding (Green $\ge 80\%$, Amber $60-79\%$, Red $<60\%$).
- **4-Pillar Score Breakdown**:
  - Keyword & Hard Skills Alignment
  - STAR Method & Quantifiable Impact Score
  - ATS Parsability & Clean Formatting
  - Role & Seniority Relevance
- **Prioritized Missing Skills**: Tagged as *Critical* vs. *Recommended* with interactive `+ Add to Plan` chips.
- **STAR Methodology Rewritten Bullets**: Side-by-side comparison showing weak passive bullets transformed into active, metric-driven achievements.
- **Full Optimized Resume**: Formatted markdown resume with 1-click clipboard copy and `.md` file download.

### 3. Page 3: Historical Audits & Score Progression (`/history`)
- **KPI Metrics**: Total Scans, Average ATS Score, Highest Benchmark, and Recent Target Role.
- **Search & Filter**: Real-time filtering by role, company, or file name.
- **Report Reload**: Re-open any past scan into Page 2 with a single click.
- **Export**: 1-click JSON export and history clearing.

### 4. Interactive UX & Micro-Interactions
- **Cursor Spotlight**: Ambient dynamic radial glow tracking mouse coordinates.
- **3D Card Perspective Tilt**: Interactive card rotation and glare reacting to cursor proximity.
- **Confetti Milestones**: Automatic celebration particles when ATS score reaches 80%+.

---

## 🚀 Quick Start (1-Click Run)

### Option A: Windows 1-Click Launcher
Double-click `start_placepro.bat` in the project root or run:
```cmd
start_placepro.bat
```
This automatically launches the Flask backend on `http://localhost:5000` and the React Vite frontend on `http://localhost:5173`.

### Option B: Manual Launch

#### 1. Backend (Flask)
```bash
cd placepro/backend
python app.py
```
Backend runs on `http://localhost:5000`.

#### 2. Frontend (React + Vite)
```bash
cd placepro/frontend
npm run dev
```
Frontend runs on `http://localhost:5173`.

---

## 🔑 AI Engine & API Keys

PlacePro features a **Dual-Engine Architecture**:
1. **Google Gemini API**: Deep semantic matching and natural language resume rewriting (`gemini-2.5-flash` / `gemini-1.5-flash`). You can configure your key via the in-app **Settings** modal or via `.env`.
2. **Heuristic ATS Engine (Built-in Fallback)**: If no key is entered, PlacePro seamlessly operates using its built-in offline TF-IDF and regex heuristic algorithm, guaranteeing 100% uptime with zero dependencies.
