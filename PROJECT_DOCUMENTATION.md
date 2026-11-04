# PlacePro AI — Official Project & Technical Documentation
**AI Resume Intelligence & Applicant Tracking System (ATS) Scanner**

---

## 1. Executive Summary

### 1.1 Problem Statement
Modern recruitment processes rely heavily on Applicant Tracking Systems (ATS) such as Workday, Greenhouse, Lever, and Taleo to filter job applicants before a human recruiter ever sees a resume. Studies show that **over 75% of qualified resumes are rejected automatically** due to:
- Missing critical keywords and industry-standard technical terms.
- Passive job descriptions lacking measurable outcomes (STAR method: Situation, Task, Action, Result).
- Formatting anomalies, unreadable tables, and missing contact metadata.
- Poor keyword alignment between candidate experience and target job specifications.

Job seekers often apply blindly without knowing how well their resume matches the automated filter requirements of their target roles.

### 1.2 The PlacePro Solution
**PlacePro** is an executive-grade, privacy-conscious AI Resume and ATS Scanner built for candidates and career professionals. It provides:
1. **Instant ATS Match Scoring (0–100%)**: Clear visual scoring with dynamic risk thresholding.
2. **4-Pillar Score Breakdown**: Granular evaluation of Keyword Alignment, STAR Impact, Formatting, and Role Relevance.
3. **Prioritized Skill Gap Analysis**: Categorized into *Critical* and *Recommended* missing keywords with interactive 1-click inclusion.
4. **STAR-Enhanced Resume Rewriter**: Converts passive bullets into quantified, high-impact achievements powered by generative AI.
5. **Historical Progression Tracking**: Full audit history and score trends over time with zero setup friction.
6. **Zero Data Harvesting**: 100% private, client-side/local processing with dual-engine fallback (offline heuristic engine + Google Gemini API).

---

## 2. System Architecture

PlacePro adopts a modern, decoupled client-server architecture designed for high responsiveness, 60fps micro-interactions, and robust fault tolerance.

```
+-----------------------------------------------------------------------------------+
|                                 USER CLIENT                                       |
|  - Desktop / Laptop Browser (http://localhost:5173)                                |
|  - Mobile / Tablet Device (http://192.168.x.x:5173)                                |
+-----------------------------------------------------------------------------------+
                                         │
                                         ▼
+-----------------------------------------------------------------------------------+
|                        FRONTEND LAYER (Vite + React 18)                           |
|  - Tailwind CSS v3 (Glassmorphism, Obsidian/Slate Dark Theme)                     |
|  - Mouse Spotlight Cursor Tracking & Interactive 3D Card Tilt                     |
|  - Dynamic SVG Radial Score Gauge with Color-Coded Risk Thresholds                 |
|  - Radar Scanner Overlay HUD & Canvas-Confetti Milestones                         |
|  - Vite Reverse Proxy (/api -> http://localhost:5000)                             |
+-----------------------------------------------------------------------------------+
                                         │  HTTP / Multipart Form Data
                                         ▼
+-----------------------------------------------------------------------------------+
|                        BACKEND REST API (Python 3.11 Flask)                       |
|  - Flask Application Server (Port 5000) with Cross-Origin Resource Sharing (CORS) |
|  - PDF Parser Module (pypdf: text extraction, stream cleaning, page detection)    |
|  - Health & Validation Middleware                                                 |
+-----------------------------------------------------------------------------------+
                    │                                         │
                    ▼                                         ▼
+---------------------------------------+   +---------------------------------------+
|          AI & ATS ENGINE LAYER        |   |           DATA STORAGE LAYER          |
|  1. Google Gemini API Pipeline        |   |  - SQLite (placepro.db)               |
|     (gemini-2.5-flash / 1.5-flash)    |   |  - Local File Storage                 |
|     Structured JSON Schema Output     |   |  - JSON Serialization for Breakdown   |
|  2. Heuristic ATS Fallback Engine     |   |  - Supabase / Cloud Sync Ready        |
|     (Regex, Token Freq, STAR Verbs)   |   |                                       |
+---------------------------------------+   +---------------------------------------+
```

---

## 3. Technology Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Frontend Framework** | React 18 + Vite | Lightning-fast development server (400ms startup), instant HMR, optimized production build. |
| **Styling & UI** | Tailwind CSS v3 | Utility-first CSS, custom glassmorphism utilities, dark obsidian color palette. |
| **Icons & Visuals** | Lucide-React + Canvas-Confetti | Modern iconography and celebratory animations on high scores. |
| **Backend Runtime** | Python 3.11 | Native data handling, rich regex libraries, clean text manipulation. |
| **Web Framework** | Flask 3.1 + Flask-CORS | Lightweight REST API, low memory footprint, simple deployment for single-operator scale. |
| **PDF Extraction** | PyPDF 6.2 | Pure-Python PDF parsing with fallback text sanitation and zero C-dependency friction. |
| **Primary AI Model** | Google Gemini API | High-speed semantic matching, structured JSON output mode, deep recruiter persona prompting. |
| **Fallback AI Engine** | Proprietary Heuristic Engine | Regex token extractor, STAR verb detector, and metric quantifier ensuring 100% offline uptime. |
| **Database** | SQLite 3 | Zero-configuration relational database with zero server overhead. |

---

## 4. Key Pages & Feature Walkthrough

### 4.1 Page 1: Scan & Match Studio (`/scan`)
- **Interactive Drag-and-Drop Uploader**: Accepts PDF resumes up to 16MB, instantly displays file metadata (file size, page count, document status).
- **Direct Text Fallback**: Allows candidates to paste raw resume text directly with a live word/character counter.
- **Job Description Smart Presets**: Pre-configured real-world templates for:
  - *Senior Full Stack Engineer (Stripe)*
  - *AI / Machine Learning Engineer (Anthropic/OpenAI Ecosystem)*
  - *Lead Technical Product Manager (Fintech Scaleup)*
- **ATS Rigor Modes**:
  - `Standard`: Corporate ATS algorithms (Greenhouse, Workday).
  - `Strict FAANG`: Higher penalty on lack of quantifiable metrics and specific system architecture keywords.
  - `Startup`: Prioritizes versatile skills and end-to-end execution.
- **Radar Scanner HUD**: Multi-step animated progress overlay simulating real-time ATS parsing phases.

### 4.2 Page 2: ATS Intelligence Hub & STAR Rewriter (`/results`)
- **Animated SVG Score Gauge**: Displays overall compatibility score (0–100%) with automated status indicators:
  - $\ge 80\%$: *Elite Match* (Triggers particle confetti celebration)
  - $60\% - 79\%$: *Competitive Match*
  - $< 60\%$: *High ATS Drop Risk*
- **4-Pillar Score Breakdown**:
  - *Keywords & Hard Skills* (technical alignment)
  - *STAR Metric & Impact* (quantifiable numbers, %, revenue metrics)
  - *ATS Formatting & Cleanliness* (parsable headers, links, contact details)
  - *Role & Seniority Relevance* (level-appropriate experience)
- **Interactive Skill Matrix**:
  - High-priority missing keywords with tags and rationale.
  - Recognized/matched skills list.
  - Interactive `+ Add to Plan` chips.
- **STAR Methodology Rewriter**:
  - Side-by-side comparison (Original passive sentence vs. AI-enhanced active achievement).
  - Power verbs and measurable metrics clearly highlighted.
  - Comprehensive Markdown Resume view with 1-click clipboard copy and `.md` file export.

### 4.3 Page 3: Historical Audits & Score Progression (`/history`)
- **KPI Metrics Dashboard**: Total Scans, Average ATS Score, Highest Benchmark Score, and Last Target Role.
- **Live Search & Filter**: Real-time filtering across target job titles, company names, and resume file names.
- **Instant Report Reload**: Click *View Report* on any past scan to re-open the complete analysis in Page 2.
- **Data Management**: 1-click export of complete scan history to JSON, plus selective or complete record deletion.

---

## 5. ATS Scoring Algorithm & Intelligence Pipeline

PlacePro employs a **Dual-Engine Architecture**:

### 5.1 Google Gemini AI Pipeline
When an API key is provided, PlacePro invokes the Gemini API (`gemini-2.5-flash` / `gemini-1.5-flash`) using a specialized system instruction:
- **Role**: Elite ATS Engine and Senior Executive Recruiter.
- **Output Mode**: Strict JSON MIME type output adhering to a formal schema.
- **Temperature**: `0.2` for deterministic, objective benchmarking.

### 5.2 Heuristic Fallback Engine
When running offline or without an API key, PlacePro executes a high-fidelity algorithmic evaluation:
$$\text{ATS Score} = w_k \cdot S_{\text{keywords}} + w_e \cdot S_{\text{experience}} + w_f \cdot S_{\text{formatting}} + w_r \cdot S_{\text{relevance}}$$

Where default weights are $w_k = 0.30$, $w_e = 0.30$, $w_f = 0.20$, $w_r = 0.20$ (dynamically adjusted based on the selected Rigor Mode).

- **$S_{\text{keywords}}$**: Token frequency and cross-match ratio against technical dictionary and JD corpus.
- **$S_{\text{experience}}$**: Frequency of quantifiable metrics ($\%$, $\$$, $X\times$, $+$) and power verbs (*Architected, Spearheaded, Optimized*).
- **$S_{\text{formatting}}$**: Penalties applied for missing contact credentials (email, phone, LinkedIn/GitHub URL) or extreme length anomalies.
- **$S_{\text{relevance}}$**: Title congruence and seniority alignment.

---

## 6. Database Schema (SQLite)

The backend stores all historical records in a relational SQLite table:

```sql
CREATE TABLE IF NOT EXISTS scans (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    job_title TEXT,
    company TEXT,
    resume_name TEXT,
    ats_score INTEGER NOT NULL,
    breakdown TEXT NOT NULL,       -- JSON serialized sub-scores
    missing_skills TEXT NOT NULL,  -- JSON serialized array
    matched_skills TEXT NOT NULL,  -- JSON serialized array
    improvements TEXT NOT NULL,    -- JSON serialized array
    original_summary TEXT,
    rewritten_resume TEXT NOT NULL,-- JSON serialized enhanced resume
    ats_mode TEXT DEFAULT 'standard'
);
```

---

## 7. API Reference

### `GET /api/health`
Checks server readiness and configuration status.
- **Response**: `{"status": "online", "app": "PlacePro AI Engine", "version": "1.0.0", "has_env_key": false}`

### `POST /api/scan`
Executes full ATS scan and persistence.
- **Content-Type**: `multipart/form-data`
- **Form Fields**:
  - `file`: PDF binary (optional if `resume_text` is passed)
  - `resume_text`: Plain text string
  - `job_description`: Target JD string (required)
  - `job_title`: Target title string (optional)
  - `company`: Company name string (optional)
  - `ats_mode`: `standard` | `faang` | `startup`
  - `api_key`: Optional Gemini API key override
- **Response**: Complete analysis object including `id`, `ats_score`, `breakdown`, `missing_skills`, `matched_skills`, `improvements`, and `rewritten_resume`.

### `GET /api/history`
Retrieves chronological scan records ordered by `created_at DESC`.

### `GET /api/history/<scan_id>`
Retrieves full details for an individual scan.

### `DELETE /api/history/<scan_id>`
Deletes a specific scan record.

### `DELETE /api/history`
Clears all historical records.

### `POST /api/test-key`
Validates a candidate Gemini API key.

---

## 8. Setup & Execution Guide

### 8.1 Prerequisites
- Python 3.10+
- Node.js 18+

### 8.2 Launching PlacePro
Double-click [`start_placepro.bat`](file:///c:/Users/bhema/OneDrive/ドキュメント/shi/start_placepro.bat) or execute:

```cmd
start_placepro.bat
```

This concurrently boots:
1. Python Flask API on `http://localhost:5000`
2. React Vite Web Application on `http://localhost:5173`
3. Network broadcast for mobile access on `http://<YOUR_LOCAL_IP>:5173`

---

## 9. Future Roadmap (v2.0)
- **Direct DOCX / PDF Export**: Generate styled Word and PDF files with pre-formatted ATS-friendly typography.
- **Job Board Integration**: 1-click import of job listings from LinkedIn, Indeed, and Wellfound via URL.
- **AI Interview Simulator**: Interactive mock interview questions generated specifically from the candidate's detected skill gaps.
