"""
PlacePro - Scan History Database Management
Stores scan records, scores, metrics, and rewritten resumes locally in SQLite.
Supports export to JSON/CSV and integration points for cloud storage.
"""
import sqlite3
import json
import os
from typing import List, Dict, Any, Optional
from datetime import datetime

if os.environ.get("VERCEL"):
    DB_PATH = "/tmp/placepro.db"
else:
    DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "placepro.db")


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS scans (
                id TEXT PRIMARY KEY,
                created_at TEXT NOT NULL,
                job_title TEXT,
                company TEXT,
                resume_name TEXT,
                ats_score INTEGER NOT NULL,
                breakdown TEXT NOT NULL,
                missing_skills TEXT NOT NULL,
                matched_skills TEXT NOT NULL,
                improvements TEXT NOT NULL,
                original_summary TEXT,
                rewritten_resume TEXT NOT NULL,
                ats_mode TEXT DEFAULT 'standard'
            )
        """)
        conn.commit()


def save_scan(scan_data: Dict[str, Any]) -> str:
    init_db()
    scan_id = scan_data.get("id") or f"scan_{int(datetime.utcnow().timestamp()*1000)}"
    created_at = scan_data.get("created_at") or datetime.utcnow().isoformat()
    
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT OR REPLACE INTO scans (
                id, created_at, job_title, company, resume_name,
                ats_score, breakdown, missing_skills, matched_skills,
                improvements, original_summary, rewritten_resume, ats_mode
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            scan_id,
            created_at,
            scan_data.get("job_title", "General Role"),
            scan_data.get("company", "Undisclosed"),
            scan_data.get("resume_name", "Resume.pdf"),
            int(scan_data.get("ats_score", 0)),
            json.dumps(scan_data.get("breakdown", {})),
            json.dumps(scan_data.get("missing_skills", [])),
            json.dumps(scan_data.get("matched_skills", [])),
            json.dumps(scan_data.get("improvements", [])),
            scan_data.get("original_summary", ""),
            scan_data.get("rewritten_resume", ""),
            scan_data.get("ats_mode", "standard")
        ))
        conn.commit()
    return scan_id


def get_all_scans() -> List[Dict[str, Any]]:
    init_db()
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM scans ORDER BY created_at DESC")
        rows = cursor.fetchall()
        
        scans = []
        for r in rows:
            scans.append({
                "id": r["id"],
                "created_at": r["created_at"],
                "job_title": r["job_title"],
                "company": r["company"],
                "resume_name": r["resume_name"],
                "ats_score": r["ats_score"],
                "breakdown": json.loads(r["breakdown"] or "{}"),
                "missing_skills": json.loads(r["missing_skills"] or "[]"),
                "matched_skills": json.loads(r["matched_skills"] or "[]"),
                "improvements": json.loads(r["improvements"] or "[]"),
                "original_summary": r["original_summary"],
                "rewritten_resume": r["rewritten_resume"],
                "ats_mode": r["ats_mode"]
            })
        return scans


def get_scan(scan_id: str) -> Optional[Dict[str, Any]]:
    init_db()
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM scans WHERE id = ?", (scan_id,))
        r = cursor.fetchone()
        if not r:
            return None
        return {
            "id": r["id"],
            "created_at": r["created_at"],
            "job_title": r["job_title"],
            "company": r["company"],
            "resume_name": r["resume_name"],
            "ats_score": r["ats_score"],
            "breakdown": json.loads(r["breakdown"] or "{}"),
            "missing_skills": json.loads(r["missing_skills"] or "[]"),
            "matched_skills": json.loads(r["matched_skills"] or "[]"),
            "improvements": json.loads(r["improvements"] or "[]"),
            "original_summary": r["original_summary"],
            "rewritten_resume": r["rewritten_resume"],
            "ats_mode": r["ats_mode"]
        }


def delete_scan(scan_id: str) -> bool:
    init_db()
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM scans WHERE id = ?", (scan_id,))
        conn.commit()
        return cursor.rowcount > 0


def clear_all_scans() -> bool:
    init_db()
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM scans")
        conn.commit()
        return True
