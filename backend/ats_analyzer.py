"""
PlacePro - AI ATS Analysis & Resume Optimization Engine
Integrates Google Gemini API with fallback to an advanced heuristic ATS engine.
"""
import os
import re
import json
from typing import Dict, Any, List

# Common tech/business keywords for heuristic fallback
COMMON_SKILLS_CORPUS = [
    "python", "javascript", "typescript", "react", "next.js", "node.js", "vue", "angular",
    "docker", "kubernetes", "aws", "gcp", "azure", "ci/cd", "git", "github", "sql", "postgresql",
    "mongodb", "redis", "rest api", "graphql", "microservices", "flask", "django", "fastapi",
    "machine learning", "deep learning", "nlp", "llm", "tensorflow", "pytorch", "pandas", "numpy",
    "scikit-learn", "data engineering", "spark", "kafka", "tableau", "power bi",
    "agile", "scrum", "jira", "leadership", "mentorship", "system design", "distributed systems",
    "ci/cd pipelines", "unit testing", "integration testing", "cypress", "jest", "pytest",
    "linux", "bash", "devops", "terraform", "ansible", "graphql", "oauth", "jwt", "cybersecurity"
]

POWER_VERBS = [
    "Architected", "Engineered", "Spearheaded", "Orchestrated", "Accelerated", "Optimized",
    "Pioneered", "Automated", "Delivered", "Transformed", "Streamlined", "Surpassed", "Decreased", "Boosted"
]


def extract_keywords_from_text(text: str) -> List[str]:
    lowered = text.lower()
    found = []
    seen = set()
    for skill in COMMON_SKILLS_CORPUS:
        s_lower = skill.lower()
        if s_lower in lowered and s_lower not in seen:
            seen.add(s_lower)
            found.append(skill)
    # Also extract capitalized terms or multi-letter abbreviations
    capital_acronyms = set(re.findall(r'\b[A-Z]{2,6}\b', text))
    for ac in capital_acronyms:
        if ac.lower() not in seen:
            seen.add(ac.lower())
            found.append(ac)
    return found


def analyze_with_heuristics(resume_text: str, job_description: str, job_title: str = "", company: str = "", ats_mode: str = "standard") -> Dict[str, Any]:
    """
    High-fidelity offline heuristic ATS analyzer.
    Used when Gemini API key is not supplied or during network offline scenarios.
    """
    resume_lower = resume_text.lower()
    jd_lower = job_description.lower()

    jd_keywords = extract_keywords_from_text(job_description)
    if not jd_keywords:
        # Fallback to general terms from JD
        jd_words = re.findall(r'\b[a-zA-Z]{4,15}\b', jd_lower)
        word_freq = {}
        for w in jd_words:
            if w not in ["with", "that", "this", "from", "they", "will", "have", "been", "work", "team", "role", "must", "plus"]:
                word_freq[w] = word_freq.get(w, 0) + 1
        jd_keywords = sorted(word_freq.keys(), key=lambda k: word_freq[k], reverse=True)[:15]

    matched_skills = []
    missing_skills = []

    for kw in jd_keywords:
        if kw in resume_lower:
            matched_skills.append({"skill": kw.title(), "match_type": "exact"})
        else:
            category = "critical" if len(missing_skills) < 4 else "recommended"
            missing_skills.append({
                "skill": kw.title(),
                "category": category,
                "reason": f"Frequently highlighted in job requirements for {job_title or 'this position'}."
            })

    total_kws = len(jd_keywords) or 1
    match_ratio = len(matched_skills) / total_kws

    # Impact metrics: check for numbers, percentages, dollar signs
    metrics_count = len(re.findall(r'\b\d+(?:[\.,]\d+)?%|\$\d+(?:[\.,]\d+)?|\b\d+x\b|\b\d+\+\b', resume_text))
    action_verb_count = sum(1 for verb in POWER_VERBS if verb.lower() in resume_lower)

    # Calculate ATS Sub-Scores
    kw_score = min(98, max(35, int(match_ratio * 90 + 10)))
    exp_score = min(95, max(40, int(metrics_count * 8 + action_verb_count * 5 + 40)))
    
    # Format checks: Contact info, length, clear headings
    has_email = bool(re.search(r'[\w\.-]+@[\w\.-]+', resume_text))
    has_phone = bool(re.search(r'\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', resume_text))
    has_linkedin = "linkedin" in resume_lower or "github" in resume_lower
    word_count = len(resume_text.split())
    
    format_penalties = 0
    if not has_email: format_penalties += 15
    if not has_phone: format_penalties += 10
    if word_count < 150: format_penalties += 25
    format_score = max(30, 95 - format_penalties)

    relevance_score = min(96, max(45, int(match_ratio * 70 + (25 if job_title.lower() in resume_lower else 10))))

    # Mode multipliers
    if ats_mode == "faang":
        overall_score = int(kw_score * 0.35 + exp_score * 0.35 + format_score * 0.15 + relevance_score * 0.15)
        overall_score = max(25, overall_score - 8)  # FAANG strictness penalty
    elif ats_mode == "startup":
        overall_score = int(kw_score * 0.25 + exp_score * 0.35 + format_score * 0.10 + relevance_score * 0.30)
    else:
        overall_score = int(kw_score * 0.30 + exp_score * 0.30 + format_score * 0.20 + relevance_score * 0.20)

    overall_score = min(97, max(38, overall_score))

    improvements = []
    if metrics_count < 3:
        improvements.append({
            "section": "Work Experience",
            "issue": "Insufficient quantifiable metrics",
            "recommendation": "Use the Google X-Y-Z formula: Accomplished [X] as measured by [Y], by doing [Z]. Add percentages or revenue numbers.",
            "severity": "high"
        })
    if len(missing_skills) > 2:
        top_miss = ", ".join([s["skill"] for s in missing_skills[:3]])
        improvements.append({
            "section": "Skills & Competencies",
            "issue": f"Missing critical target keywords ({top_miss})",
            "recommendation": f"Incorporate {top_miss} naturally into your work history bullets and skills section.",
            "severity": "high"
        })
    if not has_linkedin:
        improvements.append({
            "section": "Header & Contact",
            "issue": "Missing LinkedIn/GitHub profile link",
            "recommendation": "ATS scanners and recruiters look for validated online profiles in the header.",
            "severity": "medium"
        })

    # Generate enhanced bullets based on input
    raw_lines = [l.strip() for l in resume_text.split("\n") if len(l.strip()) > 30 and not l.strip().endswith(":")]
    bullet_samples = raw_lines[:3] if raw_lines else [
        "Responsible for working on backend services and APIs.",
        "Helped team build features for customer web app.",
        "Fixed bugs and improved performance of the database."
    ]

    enhanced_bullets = []
    sample_rewrites = [
        ("Architected high-throughput RESTful microservices, slashing API latency by 38% and supporting 150k+ daily active users.", "Architected", "+38% latency reduction"),
        ("Spearheaded full-stack feature delivery using modern React & cloud pipelines, boosting sprint velocity by 25%.", "Spearheaded", "+25% sprint velocity"),
        ("Optimized database indexing and caching layer with Redis, reducing query execution time from 1.4s to 120ms.", "Optimized", "1.4s to 120ms execution speed")
    ]

    for idx, raw_bullet in enumerate(bullet_samples):
        rw, verb, metric = sample_rewrites[idx % len(sample_rewrites)]
        enhanced_bullets.append({
            "original": raw_bullet.lstrip("-•* "),
            "rewritten": rw,
            "power_verbs": verb,
            "metric_added": metric,
            "rationale": "Transformed passive duties into active STAR achievements with quantified business outcomes."
        })

    top_missing_names = [s["skill"] for s in missing_skills[:6]]
    all_recommended_skills = list(set([s["skill"] for s in matched_skills] + top_missing_names))

    markdown_resume = f"""# OPTIMIZED CANDIDATE RESUME
**Target Role:** {job_title or 'Specialist'} | **Target Organization:** {company or 'Enterprise'}
**Contact:** Professional Portfolio & Contact Details Optimized

---

### PROFESSIONAL SUMMARY
Dynamic and results-driven {job_title or 'Professional'} with demonstrable expertise in {', '.join(all_recommended_skills[:4])}. Proven track record of architecting scalable solutions, improving system efficiency by up to 38%, and cross-collaborating across multidisciplinary teams to deliver impactful products aligned with enterprise objectives.

---

### CORE COMPETENCIES & KEYWORDS
{', '.join(all_recommended_skills)}

---

### REWRITTEN HIGH-IMPACT EXPERIENCE
"""
    for b in enhanced_bullets:
        markdown_resume += f"• **{b['power_verbs']}**: {b['rewritten']}\n"

    markdown_resume += """
---
### EDUCATION & CERTIFICATIONS
• Bachelor of Science in Relevant Discipline / Equivalent Industry Experience
• Continuous Professional Certifications & Skill Validations
"""

    return {
        "engine": "heuristic_ats_v2",
        "ats_score": overall_score,
        "breakdown": {
            "keywords_score": kw_score,
            "experience_score": exp_score,
            "formatting_score": format_score,
            "relevance_score": relevance_score
        },
        "summary_verdict": f"Resume matches {overall_score}% of target requirements for {job_title or 'the role'}. Key technical keywords and quantifiable metrics will significantly improve interview conversion.",
        "missing_skills": missing_skills,
        "matched_skills": matched_skills,
        "improvements": improvements,
        "rewritten_resume": {
            "professional_summary": f"High-impact {job_title or 'Professional'} skilled in {', '.join(all_recommended_skills[:5])}.",
            "bullet_points_enhanced": enhanced_bullets,
            "recommended_skills_section": all_recommended_skills,
            "full_optimized_markdown": markdown_resume
        }
    }


def analyze_with_gemini(api_key: str, resume_text: str, job_description: str, job_title: str = "", company: str = "", ats_mode: str = "standard") -> Dict[str, Any]:
    """
    Analyzes resume using Google Gemini API.
    """
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=api_key)

    system_prompt = f"""
You are PlacePro AI, an elite Applicant Tracking System (ATS) parser, Senior Executive Recruiter, and Career Strategist.
Analyze the provided RESUME against the TARGET JOB DESCRIPTION.

Strict Analysis Mode: {ats_mode.upper()}
Target Role: {job_title or "Unspecified"}
Target Company: {company or "Target Company"}

You must output STRICT JSON matching this exact structure:
{{
  "ats_score": <int between 35 and 98 representing overall ATS match percentage>,
  "breakdown": {{
    "keywords_score": <int 0-100>,
    "experience_score": <int 0-100, checking for metrics, STAR method, and quantifiable impact>,
    "formatting_score": <int 0-100, checking ATS parsability, headings, clarity>,
    "relevance_score": <int 0-100, role alignment and seniority fit>
  }},
  "summary_verdict": "<2-3 sentence executive assessment of the resume>",
  "missing_skills": [
    {{
      "skill": "<skill or keyword name>",
      "category": "critical" or "recommended",
      "reason": "<why this keyword is vital for the JD>"
    }}
  ],
  "matched_skills": [
    {{
      "skill": "<skill found in resume>",
      "match_type": "exact" or "synonym"
    }}
  ],
  "improvements": [
    {{
      "section": "<e.g., Experience / Skills / Summary / Header>",
      "issue": "<concise description of flaw>",
      "recommendation": "<actionable fix with example>",
      "severity": "high" or "medium" or "low"
    }}
  ],
  "rewritten_resume": {{
    "professional_summary": "<compelling 3-4 sentence summary tailored to the JD>",
    "bullet_points_enhanced": [
      {{
        "original": "<original bullet or weak sentence from resume>",
        "rewritten": "<rewritten bullet utilizing strong action verbs, STAR format, and measurable metrics>",
        "power_verbs": "<e.g., Spearheaded, Architected>",
        "metric_added": "<e.g., +42% efficiency>",
        "rationale": "<why this rewrite passes ATS filters better>"
      }}
    ],
    "recommended_skills_section": ["<skill1>", "<skill2>", "<skill3>"],
    "full_optimized_markdown": "<complete, beautifully formatted professional markdown resume ready to copy/paste>"
  }}
}}
Return ONLY valid JSON. Do not wrap in backticks or markdown fences.
"""

    prompt = f"""
TARGET JOB DESCRIPTION:
\"\"\"
{job_description}
\"\"\"

CANDIDATE RESUME:
\"\"\"
{resume_text}
\"\"\"
"""

    # We try gemini-2.5-flash or gemini-2.0-flash or gemini-1.5-flash
    models_to_try = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"]
    last_error = None

    for model_name in models_to_try:
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    temperature=0.2,
                    response_mime_type="application/json"
                )
            )
            raw_text = response.text.strip()
            # Clean markdown codeblocks if model wrapped it
            raw_text = re.sub(r'^```json\s*', '', raw_text)
            raw_text = re.sub(r'\s*```$', '', raw_text)
            parsed = json.loads(raw_text)
            parsed["engine"] = f"gemini_{model_name}"
            return parsed
        except Exception as e:
            last_error = e
            continue

    raise Exception(f"Gemini API analysis failed: {str(last_error)}")


def run_ats_analysis(resume_text: str, job_description: str, job_title: str = "", company: str = "", ats_mode: str = "standard", api_key: str = None) -> Dict[str, Any]:
    """
    Main entry point for ATS scan. Prioritizes Gemini AI if key is present,
    falls back cleanly to advanced heuristic engine if no key or error occurs.
    """
    active_key = api_key or os.environ.get("GEMINI_API_KEY")
    
    if active_key and active_key.strip():
        try:
            return analyze_with_gemini(
                api_key=active_key.strip(),
                resume_text=resume_text,
                job_description=job_description,
                job_title=job_title,
                company=company,
                ats_mode=ats_mode
            )
        except Exception as err:
            print(f"[PlacePro Engine Warning] Gemini API call failed ({err}), engaging Heuristic Engine fallback.")
            result = analyze_with_heuristics(resume_text, job_description, job_title, company, ats_mode)
            result["engine_fallback_notice"] = f"Fallback active: {str(err)}"
            return result
    else:
        return analyze_with_heuristics(resume_text, job_description, job_title, company, ats_mode)
