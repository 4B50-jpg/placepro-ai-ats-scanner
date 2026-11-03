"""
Automated unit verification for PlacePro backend
"""
import json
from app import app
from database import init_db, save_scan, get_all_scans, delete_scan

def test_full_pipeline():
    print("1. Testing Database...")
    init_db()
    scan_id = save_scan({
        "job_title": "Senior Frontend Engineer",
        "company": "Google",
        "resume_name": "TestResume.pdf",
        "ats_score": 85,
        "breakdown": {"keywords_score": 88, "experience_score": 82, "formatting_score": 90, "relevance_score": 80},
        "missing_skills": [{"skill": "GraphQL", "category": "critical", "reason": "High frequency in JD"}],
        "matched_skills": [{"skill": "React", "match_type": "exact"}, {"skill": "TypeScript", "match_type": "exact"}],
        "improvements": [{"section": "Summary", "issue": "A bit brief", "recommendation": "Add metrics", "severity": "medium"}],
        "original_summary": "Test resume text",
        "rewritten_resume": "{\"professional_summary\": \"Updated summary\"}",
        "ats_mode": "standard"
    })
    print(f"   -> Inserted scan ID: {scan_id}")
    scans = get_all_scans()
    assert len(scans) >= 1, "Failed to retrieve scans from DB"
    print(f"   -> Retrieved {len(scans)} scan(s) from DB")

    print("\n2. Testing Flask Test Client Endpoints...")
    client = app.test_client()
    
    # Health check
    res_health = client.get("/api/health")
    assert res_health.status_code == 200
    print("   -> /api/health OK:", res_health.get_json())

    # Scan endpoint test
    sample_resume = """
    Jane Doe
    jane.doe@email.com | (555) 019-2834 | linkedin.com/in/janedoe
    Software Engineer with experience in Python, React, Docker, and PostgreSQL.
    Worked on backend services and improved API response times by 35%.
    Collaborated in agile teams and built modern responsive web applications.
    """

    sample_jd = """
    We are looking for a Senior Full Stack Engineer proficient in React, TypeScript, Python, Docker, Kubernetes, and GraphQL.
    Must have experience designing distributed systems, writing unit tests, and optimizing cloud architectures on AWS.
    Strong track record of mentoring juniors and leading technical projects.
    """

    res_scan = client.post("/api/scan", data={
        "resume_text": sample_resume,
        "job_description": sample_jd,
        "job_title": "Full Stack Engineer",
        "company": "Tech Corp",
        "ats_mode": "standard"
    })
    assert res_scan.status_code == 200, f"Scan failed: {res_scan.data}"
    data = res_scan.get_json()
    print("   -> /api/scan SUCCESS!")
    print(f"      ATS Score: {data['ats_score']}%")
    print(f"      Missing Skills: {[s['skill'] for s in data['missing_skills']]}")
    print(f"      Matched Skills: {[s['skill'] for s in data['matched_skills']]}")
    print(f"      Rewritten bullets count: {len(data['rewritten_resume']['bullet_points_enhanced'])}")

    # History test
    res_hist = client.get("/api/history")
    assert res_hist.status_code == 200
    hist_data = res_hist.get_json()
    print(f"   -> /api/history retrieved {len(hist_data['scans'])} scans.")

    print("\nALL BACKEND AUTOMATED TESTS PASSED!")

if __name__ == "__main__":
    test_full_pipeline()
