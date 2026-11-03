/**
 * PlacePro API Client
 * Connects frontend to Python Flask backend with local backup storage.
 */

const API_BASE = '/api';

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

  const res = await fetch(`${API_BASE}/scan`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Scan failed with status ${res.status}`);
  }

  return await res.json();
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
