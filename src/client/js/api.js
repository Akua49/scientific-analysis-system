// All requests to the server live here.
// Paths and field names follow docs/api/openapi-server.yaml.

// true  – fake answers, no server needed
// false – real requests to Meruert's server
const USE_MOCK = true;
const BASE_URL = 'http://localhost:3000/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(BASE_URL + path, { ...options, headers });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || `Server error (${response.status})`);
  }
  return response.json();
}

// POST /documents → { id, filename, ... }
export function uploadDocument(file) {
  if (USE_MOCK) return mockUpload(file);
  const body = new FormData();
  body.append('file', file);
  return request('/documents', { method: 'POST', body });
}

// POST /checks → { jobId, status }
export function startCheck(settings) {
  if (USE_MOCK) return mockStart(settings);
  return request('/checks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  });
}

// GET /checks/{jobId} → { jobId, status, progress }
export function getCheck(jobId) {
  if (USE_MOCK) return mockStatus(jobId);
  return request(`/checks/${encodeURIComponent(jobId)}`);
}

// ---------- Fake server ----------
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let mockJob = null;

async function mockUpload(file) {
  await wait(500);
  return { id: 'doc_demo', filename: file.name };
}

async function mockStart(settings) {
  await wait(300);
  console.log('POST /checks', settings);
  mockJob = { checks: settings.checks, finished: 0 };
  return { jobId: 'j_demo', status: 'queued' };
}

// Every call finishes one more check
async function mockStatus(jobId) {
  await wait(200);
  const { checks } = mockJob;
  const progress = {};
  checks.forEach((check, i) => {
    if (i < mockJob.finished) progress[check] = 'done';
    else if (i === mockJob.finished) progress[check] = 'running';
    else progress[check] = 'queued';
  });
  const status = mockJob.finished >= checks.length ? 'done' : 'running';
  mockJob.finished += 1;
  return { jobId, status, progress };
}
