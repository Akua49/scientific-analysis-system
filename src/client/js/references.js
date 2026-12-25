import { getReport, isDemoReport } from './api.js';
import { getLastReport, logOut } from './session.js';
import { renderSidebar } from './sidebar.js';
import { t, initLanguage } from './i18n.js';

// Results in the order of the filter buttons, from the most serious to correct
const RESULTS = ['not_found', 'broken', 'mismatch', 'unverified', 'ok'];

const $ = (id) => document.getElementById(id);
const jobId = new URLSearchParams(location.search).get('job'); // references.html?job=...

let references = [];
let filter = 'all';
let message = 'loadingReport'; // key of the text shown instead of the list, or null

// ---------- 1. Load ----------
async function load() {
  message = 'loadingReport';
  render();
  if (!jobId) {
    message = 'noReport';
    return render();
  }
  try {
    const report = await getReport(jobId);
    references = report.sections.references ?? [];
    message = references.length ? null : 'noReferences';
  } catch (error) {
    console.error(error);
    if (error.status === 401) return logOut();
    const messages = { 404: 'noReport', 409: 'reportNotReady' };
    message = messages[error.status] ?? 'errorServer';
  }
  render();
}

// ---------- 2. What is wrong with a source and what to do ----------
function getResult(reference) {
  if (reference.flag === 'not_found') return 'not_found';
  if (reference.linkStatus === 'broken') return 'broken';
  if (reference.mismatches?.length) return 'mismatch';
  if (['working', 'redirected'].includes(reference.linkStatus)) return 'ok';
  return 'unverified';
}

function getAdvice(reference) {
  const { linkStatus, httpCode, mismatches = [], flag } = reference;
  if (flag === 'not_found') return [t('adviceNotFound')];

  const advice = [];
  if (linkStatus === 'broken') advice.push(httpCode ? t('adviceBrokenCode', { code: httpCode }) : t('adviceBroken'));
  if (linkStatus === 'restricted') advice.push(t('adviceRestricted'));
  if (linkStatus === 'timeout') advice.push(t('adviceTimeout'));
  if (linkStatus === 'redirected') advice.push(t('adviceRedirected'));

  const fields = { title: t('fieldTitle'), authors: t('fieldAuthors'), year: t('fieldYear') };
  mismatches.forEach((m) => advice.push(t('adviceMismatch', { ...m, field: fields[m.field] ?? m.field })));
  return advice;
}

function getLink({ doi, url }) {
  if (doi) return `https://doi.org/${encodeURI(doi)}`;
  // Links come from an unknown document, so only ordinary web links are allowed
  return /^https?:\/\//i.test(url ?? '') ? url : null;
}

// ---------- 3. Show ----------
function render() {
  $('message').hidden = !message;
  $('message-text').textContent = message ? t(message) : '';
  $('message-link').hidden = !['noReport', 'noReferences'].includes(message);
  $('retry').hidden = !['reportNotReady', 'errorServer'].includes(message);
  $('report').hidden = Boolean(message);
  $('demo').hidden = !isDemoReport || Boolean(message);
  if (message) return;

  const problems = references.filter((reference) => getResult(reference) !== 'ok').length;
  $('totals').textContent = t('totals', { total: references.length, problems });
  renderFilters();
  renderList();
}

function renderFilters() {
  const count = (result) => references.filter((reference) => getResult(reference) === result).length;
  const options = [['all', references.length], ...RESULTS.map((result) => [result, count(result)])];

  $('filters').setAttribute('aria-label', t('filterLabel'));
  $('filters').innerHTML = options
    .filter(([, number]) => number > 0) // no buttons for empty groups
    .map(([id, number]) => `<button type="button" data-filter="${id}" aria-pressed="${id === filter}">${t(id)} ${number}</button>`)
    .join('');
}

function renderList() {
  const visible = references.filter((reference) => filter === 'all' || getResult(reference) === filter);
  $('references-list').replaceChildren(...visible.map(createItem));
}

// textContent is used everywhere: text from a document must never become HTML
function createItem(reference) {
  const result = getResult(reference);
  const text = element('div', 'reference-text', reference.raw);

  const link = getLink(reference);
  if (link) {
    const a = element('a', '', reference.doi ? `DOI: ${reference.doi}` : reference.url);
    a.href = link;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    text.append(document.createElement('br'), a);
  }
  getAdvice(reference).forEach((advice) => text.append(element('p', 'advice', advice)));

  const item = element('li', 'reference');
  item.append(
    element('span', 'reference-number', `${reference.index}.`),
    text,
    element('span', `status ${result}`, t(result)),
  );
  return item;
}

function element(tag, className, text = '') {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
}

$('filters').addEventListener('click', (event) => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  filter = button.dataset.filter;
  renderFilters();
  renderList();
  document.querySelector(`[data-filter="${filter}"]`).focus();
});
$('retry').addEventListener('click', load);

// ---------- 4. Download as a table ----------
$('export').addEventListener('click', () => {
  const rows = [
    [t('csvNumber'), t('csvSource'), t('csvLink'), t('csvResult'), t('csvAdvice')],
    ...references.map((r) => [r.index, r.raw, getLink(r) ?? '', t(getResult(r)), getAdvice(r).join(' ')]),
  ];
  const cell = (value) => {
    const text = String(value).replace(/^[=+\-@]/, "'$&"); // Excel must not run it as a formula
    return `"${text.replaceAll('"', '""')}"`;
  };
  const csv = rows.map((row) => row.map(cell).join(';')).join('\r\n');

  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv' })); // \uFEFF: correct Cyrillic in Excel
  a.download = 'scirevia-references.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

// ---------- 5. Start ----------
initLanguage(() => {
  document.title = `Scirevia – ${t('references')}`;
  const last = getLastReport();
  $('file-name').textContent = last?.jobId === jobId ? last.fileName : '';
  renderSidebar('references');
  render();
});
load();
