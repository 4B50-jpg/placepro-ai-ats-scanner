"""
PlacePro - Flask Backend Server
Enterprise AI Resume & ATS Scanner REST API
"""
import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from pdf_parser import extract_text_from_pdf
from ats_analyzer import run_ats_analysis
from database import save_scan, get_all_scans, get_scan, delete_scan, clear_all_scans

app = Flask(__name__)
# Enable CORS for frontend development and production ports
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Max payload size: 16MB for PDFs
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024


@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "online",
        "app": "PlacePro AI Engine",
        "version": "1.0.0",
        "has_env_key": bool(os.environ.get("GEMINI_API_KEY"))
    })


@app.route("/api/scan", methods=["POST"])
def scan_resume():
    try:
        job_description = request.form.get("job_description", "").strip()
        job_title = request.form.get("job_title", "").strip()
        company = request.form.get("company", "").strip()
        ats_mode = request.form.get("ats_mode", "standard").strip().lower()
        api_key = request.form.get("api_key", "").strip()
        
        resume_name = "Pasted_Resume.txt"
        resume_text = ""

        # Check if file was uploaded
        if "file" in request.files:
            file = request.files["file"]
            if file.filename != "":
                resume_name = file.filename
                file_bytes = file.read()
                pdf_res = extract_text_from_pdf(file_bytes)
                if not pdf_res["success"]:
                    return jsonify({"error": pdf_res["error"]}), 400
                resume_text = pdf_res["text"]

        # If no file or text extracted, check raw resume_text form field
        if not resume_text:
            resume_text = request.form.get("resume_text", "").strip()

        if not resume_text:
            return jsonify({"error": "Please provide a PDF resume or paste resume text."}), 400

        if not job_description:
            return jsonify({"error": "Please provide the target Job Description to compare against."}), 400

        # Run ATS and AI analysis
        analysis_result = run_ats_analysis(
            resume_text=resume_text,
            job_description=job_description,
            job_title=job_title,
            company=company,
            ats_mode=ats_mode,
            api_key=api_key or None
        )

        # Build payload for persistence
        scan_record = {
            "job_title": job_title or "Target Role",
            "company": company or "Enterprise",
            "resume_name": resume_name,
            "ats_score": analysis_result["ats_score"],
            "breakdown": analysis_result["breakdown"],
            "missing_skills": analysis_result["missing_skills"],
            "matched_skills": analysis_result["matched_skills"],
            "improvements": analysis_result["improvements"],
            "original_summary": resume_text[:350] + ("..." if len(resume_text) > 350 else ""),
            "rewritten_resume": json.dumps(analysis_result["rewritten_resume"]),
            "ats_mode": ats_mode
        }

        scan_id = save_scan(scan_record)
        analysis_result["id"] = scan_id
        analysis_result["resume_name"] = resume_name
        analysis_result["job_title"] = job_title or "Target Role"
        analysis_result["company"] = company or "Enterprise"

        return jsonify(analysis_result)

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": f"Internal scan error: {str(e)}"}), 500


@app.route("/api/history", methods=["GET"])
def history_list():
    try:
        scans = get_all_scans()
        # Parse JSON inside rewritten_resume if needed
        for s in scans:
            if isinstance(s["rewritten_resume"], str):
                try:
                    s["rewritten_resume"] = json.loads(s["rewritten_resume"])
                except Exception:
                    pass
        return jsonify({"scans": scans})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/history/<scan_id>", methods=["GET"])
def history_detail(scan_id):
    try:
        scan = get_scan(scan_id)
        if not scan:
            return jsonify({"error": "Scan record not found"}), 404
        if isinstance(scan["rewritten_resume"], str):
            try:
                scan["rewritten_resume"] = json.loads(scan["rewritten_resume"])
            except Exception:
                pass
        return jsonify(scan)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/history/<scan_id>", methods=["DELETE"])
def history_delete_one(scan_id):
    try:
        success = delete_scan(scan_id)
        return jsonify({"success": success})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/history", methods=["DELETE"])
def history_clear_all():
    try:
        clear_all_scans()
        return jsonify({"success": True, "message": "All history cleared."})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/test-key", methods=["POST"])
def test_api_key():
    data = request.get_json() or {}
    key = data.get("api_key", "").strip()
    if not key:
        return jsonify({"valid": False, "message": "API key cannot be empty"}), 400

    try:
        from google import genai
        client = genai.Client(api_key=key)
        # Quick lightweight call
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents="Say 'OK'"
        )
        return jsonify({"valid": True, "message": "Gemini API Key validated successfully!"})
    except Exception as e:
        return jsonify({"valid": False, "message": f"Validation failed: {str(e)}"}), 400


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print(f"==================================================")
    print(f"[PlacePro AI] Backend Server starting on port {port}")
    print(f"[PlacePro AI] API Endpoint: http://localhost:{port}/api/health")
    print(f"==================================================")
    app.run(host="0.0.0.0", port=port, debug=False)
