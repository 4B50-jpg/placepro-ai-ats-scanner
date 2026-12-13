/**
 * PlacePro API Client
 * Connects frontend to Python Flask backend with local backup storage.
 */

const API_BASE = '/api';

function createDemoScan({ resumeText, jobDescription, jobTitle, company, atsMode }) {
  const text = `${resumeText || ''} ${jobDescription || ''}`.toLowerCase();
  const skills = ['javascript', 'react', 'typescript', 'node.js', 'python', 'sql', 'aws', 'docker', 'git'];
  const matchedSkills = skills.filter((skill) => text.includes(skill));
  const missingSkills = skills.filter((skill) => !text.includes(skill)).slice(0, 5);
  const atsScore = Math.min(94, 58 + matchedSkills.length * 4);

  const scan = {
    id: `demo-${Date.now()}`,
    ats_score: atsScore,
    breakdown: {
      keyword_match: Math.min(95, 55 + matchedSkills.length * 5),
      star_impact: 72,
      ats_format: 84,
      role_seniority: 78
    },
    summary_verdict: `Strong ${atsMode === 'strict' ? 'FAANG-ready' : 'ATS-compatible'} baseline with clear keyword gaps. Strengthen measurable outcomes and align the summary to ${jobTitle || 'the target role'}.`,
    missing_skills: missingSkills.map((skill) => ({
      skill,
      priority: ['aws', 'docker', 'typescript'].includes(skill) ? 'Critical' : 'Recommended'
    })),
    matched_skills: matchedSkills,
    improvements: [
      'Lead bullets with a strong action verb.',
      'Quantify impact with percentages, revenue, or delivery metrics.',
      'Mirror the target role terminology in the summary and skills section.'
    ],
    rewritten_resume: {
      professional_summary: `Results-driven technology professional targeting ${jobTitle || 'a high-impact role'} at ${company || 'a leading organization'}, with experience in ${matchedSkills.slice(0, 4).join(', ') || 'modern software development'}.`,
      full_optimized_markdown: `# Professional Summary\n\nResults-driven technology professional targeting ${jobTitle || 'a high-impact role'} at ${company || 'a leading organization'}.\n\n## Core Skills\n\n${matchedSkills.join(', ') || 'Software Engineering, Problem Solving'}\n\n## Experience\n\n- Improved engineering delivery by implementing measurable process and quality improvements.\n- Collaborated across teams to ship reliable, maintainable solutions.\n- Added performance, testing, and documentation practices that improved customer outcomes.\n\n## Static Demo Notice\n\nThis browser-only demo generated a representative report without uploading resume data to a backend.`
    },
    job_title: jobTitle || 'Target Role',
    company: company || 'Organization',
    resume_name: 'Static Demo Resume',
    engine: 'PlacePro Browser Demo',
    engine_fallback_notice: 'Static demo mode: AI/backend services are not connected on GitHub Pages.'
  };

  const history = JSON.parse(localStorage.getItem('placepro_history') || '[]');
  localStorage.setItem('placepro_history', JSON.stringify([scan, ...history].slice(0, 20)));
  return scan;
}

export async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error('Health check failed');
    return await res.json();
  } catch (err) {
    return { status: 'offline', error: err.message };
  }
}

export async function scanResume({ file, resumeText, jobDescription, jobTitle, company, atsMode, apiKey }) {
  const formData = new FormData();
  if (file) {
    formData.append('file', file);
  }
  if (resumeText) {
    formData.append('resume_text', resumeText);
  }
  formData.append('job_description', jobDescription || '');
  formData.append('job_title', jobTitle || '');
  formData.append('company', company || '');
  formData.append('ats_mode', atsMode || 'standard');
  if (apiKey) {
    formData.append('api_key', apiKey);
  }

  try {
    const res = await fetch(`${API_BASE}/scan`, {
      method: 'POST',
      body: formData,
      signal: AbortSignal.timeout(3000)
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || `Scan failed with status ${res.status}`);
    }

    return await res.json();
  } catch (err) {
    if (file && !resumeText) {
      throw new Error('PDF extraction requires the backend demo. Please paste resume text for this static GitHub Pages demo.');
    }
    return createDemoScan({ resumeText, jobDescription, jobTitle, company, atsMode });
  }
}

export async function getHistory() {
  try {
    const res = await fetch(`${API_BASE}/history`);
    if (!res.ok) throw new Error('Failed to fetch history');
    const data = await res.json();
    return data.scans || [];
  } catch (err) {
    console.warn('Backend history fetch failed, checking local backup:', err);
    const local = localStorage.getItem('placepro_history');
    return local ? JSON.parse(local) : [];
  }
}

export async function getScan(id) {
  const res = await fetch(`${API_BASE}/history/${id}`);
  if (!res.ok) throw new Error('Failed to fetch scan detail');
  return await res.json();
}

export async function deleteScan(id) {
  const res = await fetch(`${API_BASE}/history/${id}`, { method: 'DELETE' });
  return res.ok;
}

export async function clearAllHistory() {
  const res = await fetch(`${API_BASE}/history`, { method: 'DELETE' });
  localStorage.removeItem('placepro_history');
  return res.ok;
}

export async function testApiKey(apiKey) {
  const res = await fetch(`${API_BASE}/test-key`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ api_key: apiKey }),
  });
  return await res.json();
}
