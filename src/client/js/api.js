// All requests to the server live here.
// Paths and field names follow docs/api/openapi-server.yaml.
import { getToken } from './session.js';
import { DEMO_REFERENCES } from './mock-report.js';

// true – fake answers, false – real requests to the server
const USE_MOCK = true;         // login, registration and document upload
const USE_MOCK_CHECKS = true;  // checks: the server does not have them yet
const BASE_URL = 'http://localhost:3000/api';

async function request(path, options = {}) {
  const token = getToken();
  const headers = { ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(BASE_URL + path, { ...options, headers });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.message || `Server error (${response.status})`);
    error.status = response.status; // pages choose the text for the user by this number
    throw error;
  }
  return body;
}

function postJson(path, data) {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

// POST /auth/register
export function register(name, email, password) {
  if (USE_MOCK) return wait(500);
  return postJson('/auth/register', { name, email, password });
}

// POST /auth/login → { token, role }
export function login(email, password) {
  if (USE_MOCK) return mockLogin();
  return postJson('/auth/login', { email, password });
}

// POST /documents → { id, filename, pages, language }
export function uploadDocument(file) {
  if (USE_MOCK) return mockUpload(file);
  const body = new FormData();
  body.append('file', file);
  return request('/documents', { method: 'POST', body });
}

// POST /checks → { jobId, status }
export function startCheck(settings) {
  if (USE_MOCK_CHECKS) return mockStart(settings);
  return postJson('/checks', settings);
}

// GET /checks/{jobId} → { jobId, status, progress }
export function getCheck(jobId) {
  if (USE_MOCK_CHECKS) return mockStatus(jobId);
  return request(`/checks/${encodeURIComponent(jobId)}`);
}

// GET /checks/{jobId}/report → { jobId, sections: { references: [...] } }
// The fields of one reference are described in mock-report.js
export function getReport(jobId) {
  if (USE_MOCK_CHECKS) return mockReport(jobId);
  return request(`/checks/${encodeURIComponent(jobId)}/report`);
}

// Pages show a note when the results are not real
export const isDemoReport = USE_MOCK_CHECKS;

// ---------- Fake server ----------
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let mockJob = null;

// Accepts any e-mail and password
async function mockLogin() {
  await wait(500);
  return { token: 'demo', role: 'student' };
}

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

async function mockReport(jobId) {
  await wait(400);
  return { jobId, sections: { references: DEMO_REFERENCES } };
}
