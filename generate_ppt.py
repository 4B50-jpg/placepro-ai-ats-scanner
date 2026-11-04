"""
PlacePro AI - Professional 10-Slide Presentation Generator
Generates PlacePro_Presentation.pptx with 16:9 widescreen layout and executive styling.
"""
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

# Color Theme
BG_COLOR = RGBColor(11, 17, 32)        # Slate 900
CARD_BG = RGBColor(15, 23, 42)         # Slate 850
CARD_BORDER = RGBColor(30, 41, 59)     # Slate 800
ACCENT_INDIGO = RGBColor(99, 102, 241) # Indigo 500
ACCENT_CYAN = RGBColor(56, 189, 248)   # Cyan 400
ACCENT_EMERALD = RGBColor(16, 185, 129)# Emerald 500
ACCENT_AMBER = RGBColor(245, 158, 11)  # Amber 500
TEXT_WHITE = RGBColor(248, 250, 252)   # Slate 50
TEXT_MUTED = RGBColor(148, 163, 184)   # Slate 400
TEXT_LIGHT = RGBColor(203, 213, 225)   # Slate 300


def set_slide_background(slide):
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = BG_COLOR


def add_header(slide, title_text, category_text="PLACEPRO AI RESUME & ATS SCANNER"):
    # Category tag
    cat_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.5), Inches(11.7), Inches(0.4))
    tf_cat = cat_box.text_frame
    tf_cat.word_wrap = True
    p_cat = tf_cat.paragraphs[0]
    p_cat.text = category_text.upper()
    p_cat.font.name = "Calibri"
    p_cat.font.size = Pt(11)
    p_cat.font.bold = True
    p_cat.font.color.rgb = ACCENT_INDIGO

    # Main Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.85), Inches(11.7), Inches(0.8))
    tf_title = title_box.text_frame
    tf_title.word_wrap = True
    p_title = tf_title.paragraphs[0]
    p_title.text = title_text
    p_title.font.name = "Calibri"
    p_title.font.size = Pt(26)
    p_title.font.bold = True
    p_title.font.color.rgb = TEXT_WHITE


def add_card(slide, left, top, width, height, title, items, badge=""):
    # Card Background shape
    card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    card.fill.solid()
    card.fill.fore_color.rgb = CARD_BG
    card.line.color.rgb = CARD_BORDER
    card.line.width = Pt(1.5)

    # Card Content
    tb = slide.shapes.add_textbox(left + Inches(0.25), top + Inches(0.2), width - Inches(0.5), height - Inches(0.4))
    tf = tb.text_frame
    tf.word_wrap = True

    # Title paragraph
    p_t = tf.paragraphs[0]
    p_t.text = title
    p_t.font.name = "Calibri"
    p_t.font.size = Pt(17)
    p_t.font.bold = True
    p_t.font.color.rgb = ACCENT_CYAN
    p_t.space_after = Pt(10)

    for item in items:
        p = tf.add_paragraph()
        p.text = f"•  {item}"
        p.font.name = "Calibri"
        p.font.size = Pt(13)
        p.font.color.rgb = TEXT_LIGHT
        p.space_after = Pt(8)


def create_presentation():
    prs = Presentation()
    # 16:9 Widescreen Layout
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # ==========================================
    # SLIDE 1: Title Slide
    # ==========================================
    s1 = prs.slides.add_slide(blank_layout)
    set_slide_background(s1)

    # Decorative accent card in center
    hero = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.5), Inches(1.2), Inches(10.333), Inches(5.1))
    hero.fill.solid()
    hero.fill.fore_color.rgb = CARD_BG
    hero.line.color.rgb = ACCENT_INDIGO
    hero.line.width = Pt(2)

    tb = s1.shapes.add_textbox(Inches(2.0), Inches(1.8), Inches(9.333), Inches(4.0))
    tf = tb.text_frame
    tf.word_wrap = True

    p0 = tf.paragraphs[0]
    p0.text = "NEXT-GENERATION CAREER INTELLIGENCE"
    p0.font.name = "Calibri"
    p0.font.size = Pt(13)
    p0.font.bold = True
    p0.font.color.rgb = ACCENT_CYAN
    p0.space_after = Pt(14)

    p1 = tf.add_paragraph()
    p1.text = "PlacePro AI"
    p1.font.name = "Calibri"
    p1.font.size = Pt(44)
    p1.font.bold = True
    p1.font.color.rgb = TEXT_WHITE

    p2 = tf.add_paragraph()
    p2.text = "AI Resume & Applicant Tracking System (ATS) Scanner"
    p2.font.name = "Calibri"
    p2.font.size = Pt(22)
    p2.font.color.rgb = ACCENT_INDIGO
    p2.space_after = Pt(18)

    p3 = tf.add_paragraph()
    p3.text = "A full-stack SaaS platform providing instant ATS match scoring, 4-pillar diagnostics, STAR-method bullet rewriting, and historical candidate audit trails."
    p3.font.name = "Calibri"
    p3.font.size = Pt(14)
    p3.font.color.rgb = TEXT_MUTED
    p3.space_after = Pt(24)

    p4 = tf.add_paragraph()
    p4.text = "Tech Stack: React 18 • Vite • Tailwind CSS • Python Flask • Google Gemini AI • SQLite"
    p4.font.name = "Calibri"
    p4.font.size = Pt(12)
    p4.font.bold = True
    p4.font.color.rgb = ACCENT_EMERALD

    # ==========================================
    # SLIDE 2: The Problem
    # ==========================================
    s2 = prs.slides.add_slide(blank_layout)
    set_slide_background(s2)
    add_header(s2, "The Recruitment Bottleneck: The ATS 'Black Hole'")

    add_card(s2, Inches(0.8), Inches(1.8), Inches(3.6), Inches(5.0),
        "75%+ Auto-Rejections",
        [
            "Major enterprise ATS (Workday, Greenhouse, Taleo) automatically filter resumes before human review.",
            "Qualified candidates are dropped due to semantic mismatches with the job description.",
            "Candidates apply blindly without knowing what automated filters require."
        ]
    )
    add_card(s2, Inches(4.8), Inches(1.8), Inches(3.6), Inches(5.0),
        "Passive Duties vs Impact",
        [
            "Most resumes state generic responsibilities ('responsible for developing APIs').",
            "Modern recruiters require STAR achievements (Situation, Task, Action, Result).",
            "Lack of quantifiable metrics (%, $, scale) severely hurts candidate ranking."
        ]
    )
    add_card(s2, Inches(8.8), Inches(1.8), Inches(3.6), Inches(5.0),
        "Format & Keyword Blindspots",
        [
            "Unreadable PDF tables, graphic columns, or obscure fonts break standard ATS parsers.",
            "Missing high-priority technical skills and acronyms triggers immediate algorithmic rejection.",
            "Zero privacy: Commercial tools harvest and monetize candidate career data."
        ]
    )

    # ==========================================
    # SLIDE 3: The Solution
    # ==========================================
    s3 = prs.slides.add_slide(blank_layout)
    set_slide_background(s3)
    add_header(s3, "The Solution: PlacePro AI Intelligence Suite")

    add_card(s3, Inches(0.8), Inches(1.8), Inches(3.6), Inches(5.0),
        "Instant ATS Compatibility",
        [
            "Animated radial SVG gauge providing a clear 0-100% compatibility score.",
            "Color-coded risk thresholds (Elite >=80%, Competitive 60-79%, Drop Risk <60%).",
            "4-Pillar granular breakdown across Keywords, Impact, Format, and Seniority."
        ]
    )
    add_card(s3, Inches(4.8), Inches(1.8), Inches(3.6), Inches(5.0),
        "STAR AI Rewriter Engine",
        [
            "Automatically identifies weak passive bullet points in work history.",
            "Rewrites bullets into high-impact accomplishments using strong action verbs.",
            "Applies Google's X-Y-Z formula with simulated quantifiable business metrics."
        ]
    )
    add_card(s3, Inches(8.8), Inches(1.8), Inches(3.6), Inches(5.0),
        "Privacy-First & Zero Friction",
        [
            "100% client-side/local SQLite persistence with zero data harvesting.",
            "Dual-Engine architecture: works with Google Gemini or offline heuristic fallback.",
            "1-click launch batch script and fully responsive cross-device access (laptop + mobile)."
        ]
    )

    # ==========================================
    # SLIDE 4: Architecture & Workflow
    # ==========================================
    s4 = prs.slides.add_slide(blank_layout)
    set_slide_background(s4)
    add_header(s4, "System Architecture & Processing Pipeline")

    add_card(s4, Inches(0.8), Inches(1.8), Inches(5.6), Inches(5.0),
        "Client Layer (Vite + React 18)",
        [
            "Tailwind CSS v3 glassmorphism design with obsidian/slate dark theme.",
            "Dynamic mouse spotlight glow tracking cursor position.",
            "Interactive 3D card tilt perspective with real-time surface glare.",
            "Vite proxy layer seamlessly routing /api calls to backend port 5000.",
            "Multi-step radar scanning HUD with live progressive state updates."
        ]
    )
    add_card(s4, Inches(6.8), Inches(1.8), Inches(5.6), Inches(5.0),
        "Engine & Data Layer (Flask + AI)",
        [
            "Python 3.11 Flask REST API with PyPDF robust text extraction.",
            "Dual-Engine ATS Pipeline: Google Gemini API (gemini-2.5-flash) with structured JSON schema.",
            "Proprietary Heuristic Fallback Engine ensuring 100% offline availability.",
            "SQLite database (placepro.db) storing full scan records, metrics, and JSON breakdowns.",
            "REST endpoints for health, scans, and chronological audit history."
        ]
    )

    # ==========================================
    # SLIDE 5: Page 1 Scan Studio
    # ==========================================
    s5 = prs.slides.add_slide(blank_layout)
    set_slide_background(s5)
    add_header(s5, "Page 1: Scan & Match Studio")

    add_card(s5, Inches(0.8), Inches(1.8), Inches(3.6), Inches(5.0),
        "Smart PDF Extraction",
        [
            "Fluid drag-and-drop zone with dashed border glow and validation.",
            "Direct text extraction with PyPDF, handling formatting anomalies cleanly.",
            "Text fallback toggle with live word counter and 1-click sample resume loader."
        ]
    )
    add_card(s5, Inches(4.8), Inches(1.8), Inches(3.6), Inches(5.0),
        "Job Description Matching",
        [
            "Target role and company metadata inputs.",
            "1-Click industry presets: Senior Full Stack (Stripe), AI Engineer (Anthropic), Product Manager.",
            "Rich textarea with instant keyword frequency analysis."
        ]
    )
    add_card(s5, Inches(8.8), Inches(1.8), Inches(3.6), Inches(5.0),
        "Rigor Customization",
        [
            "Standard ATS: Greenhouse and Workday corporate algorithm weights.",
            "Strict FAANG: Higher penalty on missing metrics and distributed system terms.",
            "Startup Mode: Emphasizes versatile end-to-end full-stack capabilities."
        ]
    )

    # ==========================================
    # SLIDE 6: Page 2 ATS Intelligence Hub
    # ==========================================
    s6 = prs.slides.add_slide(blank_layout)
    set_slide_background(s6)
    add_header(s6, "Page 2: ATS Intelligence Hub & Metrics")

    add_card(s6, Inches(0.8), Inches(1.8), Inches(3.6), Inches(5.0),
        "Radial Score Gauge",
        [
            "Animated SVG circular progress ring from 0 to 100%.",
            "Gradient strokes and dynamic glow filter.",
            "Risk classification: Elite Match (>=80%), Competitive (60-79%), High Risk (<60%).",
            "Automatic canvas confetti milestone celebration on 80%+ scores."
        ]
    )
    add_card(s6, Inches(4.8), Inches(1.8), Inches(3.6), Inches(5.0),
        "4-Pillar Score Breakdown",
        [
            "Keywords & Hard Skills Match: Compares core technical stack alignment.",
            "STAR Metric & Impact: Analyzes presence of measurable results.",
            "ATS Formatting: Verifies header, contact info, and section clarity.",
            "Role Relevance: Evaluates seniority and domain terminology."
        ]
    )
    add_card(s6, Inches(8.8), Inches(1.8), Inches(3.6), Inches(5.0),
        "Prioritized Missing Skills",
        [
            "High-Priority Missing Keywords flagged with urgency tags.",
            "Recommended Secondary Skills for competitive edge.",
            "Recognized Matched Skills list.",
            "Interactive '+ Add to Plan' chips for instant candidate action."
        ]
    )

    # ==========================================
    # SLIDE 7: AI STAR Rewriter
    # ==========================================
    s7 = prs.slides.add_slide(blank_layout)
    set_slide_background(s7)
    add_header(s7, "Executive AI Resume Rewriter (STAR Methodology)")

    add_card(s7, Inches(0.8), Inches(1.8), Inches(5.6), Inches(5.0),
        "Before & After Bullet Transformation",
        [
            "BEFORE (Weak): 'Responsible for backend APIs and fixing database bugs.'",
            "AFTER (STAR Optimized): 'Architected high-throughput RESTful microservices and optimized Redis caching, slashing API latency by 38% for 150k+ daily users.'",
            "Power Verbs Highlighted: Spearheaded, Architected, Engineered, Optimized.",
            "Quantified Outcomes: Highlights percentages, latency improvements, and scale."
        ]
    )
    add_card(s7, Inches(6.8), Inches(1.8), Inches(5.6), Inches(5.0),
        "Full Optimized Resume Export",
        [
            "Complete ATS-friendly markdown resume generated in real time.",
            "Tailored Executive Summary aligning candidate background with JD.",
            "Optimized Core Competencies section with target keyword density.",
            "1-Click Clipboard Copy with visual confirmation.",
            "Direct .MD file download ready for job applications."
        ]
    )

    # ==========================================
    # SLIDE 8: Page 3 History
    # ==========================================
    s8 = prs.slides.add_slide(blank_layout)
    set_slide_background(s8)
    add_header(s8, "Page 3: Historical Audits & Score Progression")

    add_card(s8, Inches(0.8), Inches(1.8), Inches(3.6), Inches(5.0),
        "KPI Dashboard",
        [
            "Total Scans Counter tracking evaluation volume.",
            "Average ATS Score across all tested job descriptions.",
            "Highest Benchmark Score achieved.",
            "Recent Role Evaluated indicator."
        ]
    )
    add_card(s8, Inches(4.8), Inches(1.8), Inches(3.6), Inches(5.0),
        "Search & Progression",
        [
            "Live real-time search filtering past scans by role, company, or file name.",
            "Chronological scan cards with color-coded score badges.",
            "Identifies trends in missing skills across different companies."
        ]
    )
    add_card(s8, Inches(8.8), Inches(1.8), Inches(3.6), Inches(5.0),
        "Audit Trail & Export",
        [
            "1-Click 'View Report' button reloads complete analysis into Page 2.",
            "1-Click JSON export of complete candidate scan history.",
            "Selective individual scan deletion and full database clear option."
        ]
    )

    # ==========================================
    # SLIDE 9: Technology & Dual Engine
    # ==========================================
    s9 = prs.slides.add_slide(blank_layout)
    set_slide_background(s9)
    add_header(s9, "Technical Highlights & Dual-Engine Architecture")

    add_card(s9, Inches(0.8), Inches(1.8), Inches(5.6), Inches(5.0),
        "Dual-Engine AI Reliability",
        [
            "Engine A: Google Gemini API (gemini-2.5-flash) providing deep semantic matching and executive resume rewriting.",
            "Engine B: Built-in Heuristic ATS Engine running TF-IDF and regex keyword matching.",
            "Automatic Failover: If no API key is provided or network is offline, the heuristic engine activates with zero downtime.",
            "Strict JSON validation ensures deterministic API responses without formatting errors."
        ]
    )
    add_card(s9, Inches(6.8), Inches(1.8), Inches(5.6), Inches(5.0),
        "Developer & Single-Operator Efficiency",
        [
            "1-Click Windows Launcher (start_placepro.bat) booting backend & frontend concurrently.",
            "Cross-device mobile access enabled via Vite network host (http://192.168.x.x:5173).",
            "Zero cloud database setup required: lightweight SQLite with automatic table schema creation.",
            "Fast build times: Production Vite build compiles in under 3.5 seconds."
        ]
    )

    # ==========================================
    # SLIDE 10: Conclusion & Roadmap
    # ==========================================
    s10 = prs.slides.add_slide(blank_layout)
    set_slide_background(s10)
    add_header(s10, "Project Outcomes & Future Roadmap")

    add_card(s10, Inches(0.8), Inches(1.8), Inches(5.6), Inches(5.0),
        "Key Project Achievements",
        [
            "Delivered all 3 pages within an executive SaaS design system.",
            "Integrated high-polish micro-interactions (mouse spotlight, 3D tilt, radial score gauge).",
            "Robust end-to-end PDF parsing and keyword benchmarking pipeline.",
            "Clean Git repository initialized and prepared for GitHub deployment."
        ]
    )
    add_card(s10, Inches(6.8), Inches(1.8), Inches(5.6), Inches(5.0),
        "Future Roadmap (v2.0)",
        [
            "Direct DOCX & PDF Export: Formatted export matching professional ATS typography.",
            "Job Board Auto-Scraper: Paste a LinkedIn or Indeed URL to auto-extract the JD.",
            "AI Interview Simulator: Interactive mock interview questions based on candidate's missing skills.",
            "Supabase / Firebase Cloud Sync: Optional multi-device account synchronization."
        ]
    )

    output_path = "PlacePro_Presentation.pptx"
    prs.save(output_path)
    print(f"[SUCCESS] Presentation generated: {output_path}")

if __name__ == "__main__":
    create_presentation()
