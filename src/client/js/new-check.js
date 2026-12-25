import { uploadDocument, startCheck, getCheck } from './api.js';
import { logOut, saveLastReport } from './session.js';
import { renderSidebar } from './sidebar.js';
import { t, initLanguage } from './i18n.js';

const MAX_SIZE = 20 * 1024 * 1024; // 20 MB, FR-01
const POLL_INTERVAL = 3000;        // ask for status every 3 s, FR-63
const CHECKS = ['references', 'citations', 'abstract', 'requirements', 'topic'];

const $ = (id) => document.getElementById(id);

// Everything the page needs to remember
let file = null;                        // { name, size, status, id, pages, language }
let selectedChecks = new Set(CHECKS);
let requirements = [];
let job = null;                         // { checks, status, progress }
let errorKey = null;

// ---------- 1. Document ----------
async function selectFile(chosen) {
  if (!chosen) return;
  if (!/\.(docx|pdf)$/i.test(chosen.name)) return showError('errorType');
  if (chosen.size > MAX_SIZE) return showError('errorSize');
  if (chosen.size === 0) return showError('errorEmpty');

  const current = { name: chosen.name, size: chosen.size, status: 'uploading' };
  file = current;
  showError(null);
  renderFile();

  try {
    const { id, pages, language } = await uploadDocument(chosen);
    Object.assign(current, { id, pages, language, status: 'uploaded' });
  } catch (error) {
    console.error(error);
    current.status = 'uploadFailed';
    if (file === current) handleServerError(error);
  }
  renderFile(); // shows the latest file, even if the user has changed it
}

function renderFile() {
  $('file').hidden = !file;
  if (file) {
    const languages = { en: t('langEn'), ru: t('langRu'), kk: t('langKk') };
    const styles = { uploading: 'running', uploaded: 'done', uploadFailed: 'failed' };
    const size = file.size < 1024 * 1024
      ? `${Math.ceil(file.size / 1024)} ${t('kb')}`
      : `${(file.size / 1024 / 1024).toLocaleString(document.documentElement.lang === 'en' ? 'en' : 'ru', { maximumFractionDigits: 1 })} ${t('mb')}`;
    // Pages and language appear when the server sends them
    const meta = [size, file.pages && `${file.pages} ${t('pages')}`, languages[file.language]];
    $('file-name').textContent = file.name;
    $('file-meta').textContent = meta.filter(Boolean).join(', ');
    $('file-status').textContent = t(file.status);
    $('file-status').className = `status ${styles[file.status]}`;
  }
  renderHint();
}

$('file-input').addEventListener('change', (event) => {
  selectFile(event.target.files[0]);
  event.target.value = ''; // lets the user pick the same file again
});
$('remove-file').addEventListener('click', () => {
  file = null;
  showError(null);
  renderFile();
  $('file-input').focus();
});

const dropZone = $('drop-zone');
dropZone.addEventListener('dragover', (event) => {
  event.preventDefault();
  dropZone.classList.add('dragover');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', (event) => {
  event.preventDefault();
  dropZone.classList.remove('dragover');
  selectFile(event.dataTransfer.files[0]);
});

// ---------- 2. What to check ----------
function renderChecks() {
  $('checks-list').innerHTML = CHECKS.map((id) => `
    <label class="row">
      <input type="checkbox" value="${id}" ${selectedChecks.has(id) ? 'checked' : ''}>
      <span class="row-text"><strong>${t(id)}</strong><small>${t(`${id}Text`)}</small></span>
      <img src="img/${id}.svg" alt="">
    </label>`).join('');
  updateAfterChecks();
}

function updateAfterChecks() {
  $('select-all').checked = selectedChecks.size === CHECKS.length;
  $('select-all').indeterminate = selectedChecks.size > 0 && selectedChecks.size < CHECKS.length;
  // Requirements are needed only for the "requirements" check
  const needed = selectedChecks.has('requirements');
  $('requirements-fields').disabled = !needed;
  $('requirements-off').hidden = needed;
  renderHint();
}

$('checks-list').addEventListener('change', ({ target }) => {
  if (target.checked) selectedChecks.add(target.value);
  else selectedChecks.delete(target.value);
  updateAfterChecks();
});
$('select-all').addEventListener('change', ({ target }) => {
  selectedChecks = new Set(target.checked ? CHECKS : []);
  renderChecks();
});

// ---------- 3. Requirements ----------
function renderRequirements() {
  $('requirements-list').replaceChildren(...requirements.map((text, index) => {
    const item = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = text; // textContent is safe for user input
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'text-button';
    button.textContent = t('remove');
    button.setAttribute('aria-label', `${t('remove')}: ${text}`);
    button.addEventListener('click', () => {
      requirements.splice(index, 1);
      renderRequirements();
      $('requirement-input').focus();
    });
    item.append(label, button);
    return item;
  }));
}

function addRequirement() {
  const text = $('requirement-input').value.trim();
  if (text) requirements.push(text);
  $('requirement-input').value = '';
  renderRequirements();
}

$('add-requirement').addEventListener('click', () => {
  addRequirement();
  $('requirement-input').focus();
});
$('requirement-input').addEventListener('keydown', (event) => {
  if (event.key !== 'Enter') return;
  event.preventDefault(); // Enter adds a requirement instead of starting the check
  addRequirement();
});

// ---------- 4. Start ----------
// Returns the key of what is missing, or null if everything is ready
function whatIsMissing() {
  if (file?.status === 'uploading') return 'hintUploading';
  if (file?.status !== 'uploaded') return 'hintNoFile';
  if (selectedChecks.size === 0) return 'hintNoChecks';
  return null;
}

function renderHint() {
  $('hint').textContent = t(whatIsMissing() ?? 'hintReady');
  $('hint').classList.remove('attention');
}

$('check-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  showError(null);
  if (whatIsMissing()) {
    $('hint').classList.add('attention');
    return;
  }
  addRequirement(); // do not lose text the user typed but did not add

  const checks = CHECKS.filter((id) => selectedChecks.has(id));
  const useRequirements = selectedChecks.has('requirements');
  $('start').disabled = true;
  try {
    const { jobId } = await startCheck({
      documentId: file.id,
      checks,
      templateId: (useRequirements && $('template').value) || null,
      customRequirements: useRequirements ? requirements : [],
      llmConsent: $('llm-consent').checked,
    });
    await followProgress(jobId, checks);
  } catch (error) {
    console.error(error);
    job = null;
    renderProgress();
    handleServerError(error);
  } finally {
    $('start').disabled = false;
  }
});

// ---------- 5. Progress ----------
async function followProgress(jobId, checks) {
  job = { checks, status: 'queued', progress: {} };
  renderProgress();
  $('progress-title').focus();

  while (job.status === 'queued' || job.status === 'running') {
    const { status, progress = {} } = await getCheck(jobId);
    job = { checks, status, progress };
    renderProgress();
    if (status === 'queued' || status === 'running') {
      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL));
    }
  }
  if (job.status === 'done') {
    saveLastReport(jobId, file.name);
    $('open-report').href = `references.html?job=${encodeURIComponent(jobId)}`;
    renderSidebar('newCheck'); // the report is now available in the menu
  }
  $('progress-title').focus(); // screen readers announce the result
}

function renderProgress() {
  $('check-form').hidden = Boolean(job);
  $('progress').hidden = !job;
  if (!job) return;

  const titles = { done: 'completed', failed: 'failedTitle' };
  $('progress-title').textContent = t(titles[job.status] ?? 'checking');
  $('finished').hidden = !titles[job.status];
  // Only the References page is ready, so there is nothing to open without this check
  $('open-report').hidden = job.status !== 'done' || !job.checks.includes('references');
  $('progress-list').innerHTML = job.checks.map((id) => {
    const known = ['queued', 'running', 'done', 'failed'];
    const status = known.includes(job.progress[id]) ? job.progress[id] : 'queued';
    return `
      <div class="row">
        <img src="img/${id}.svg" alt="">
        <span class="row-text"><strong>${t(id)}</strong></span>
        <span class="status ${status}">${t(status)}</span>
      </div>`;
  }).join('');
}

$('again').addEventListener('click', () => {
  file = null;
  job = null;
  renderFile();
  renderProgress();
  $('file-input').focus();
});

// ---------- Errors and language ----------
function handleServerError(error) {
  if (error.status === 401) return logOut(); // the token is wrong or too old
  const errors = { 413: 'errorSize', 415: 'errorType' };
  showError(errors[error.status] ?? 'errorServer');
}

function showError(key) {
  errorKey = key;
  $('error').textContent = key ? t(key) : '';
  $('error').hidden = !key;
}

// Draws everything now and again after each language change
initLanguage(() => {
  document.title = `Scirevia – ${t('newCheck')}`;
  renderSidebar('newCheck');
  renderFile();
  renderChecks();
  renderRequirements();
  renderProgress();
  showError(errorKey);
});
