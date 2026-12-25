// The menu on the left. It is the same on every page.
import { getEmail, getLastReport, logOut } from './session.js';
import { t } from './i18n.js';

// Report pages in the menu. When a new page is ready, write its file here.
const REPORT_PAGES = {
  overview: null,
  references: 'references.html',
  citations: null,
  abstract: null,
  requirements: null,
  topic: null,
};

// activePage: 'newCheck' or a key from REPORT_PAGES
export function renderSidebar(activePage) {
  const report = getLastReport();

  const links = Object.entries(REPORT_PAGES).map(([id, file]) => {
    const href = file && report ? `${file}?job=${encodeURIComponent(report.jobId)}` : null;
    return menuItem(id, href, id === activePage);
  });

  document.getElementById('sidebar').innerHTML = `
    <div class="app"><span class="app-icon">S</span> Scirevia</div>
    <nav>
      ${menuItem('newCheck', 'index.html', activePage === 'newCheck', 'new-check')}
      <p class="nav-title">${t('report')}</p>
      ${links.join('')}
      ${report ? '' : `<p class="nav-note">${t('reportLater')}</p>`}
    </nav>
    <div class="account">
      <span id="user-email"></span>
      <button type="button" id="log-out" class="text-button">${t('logOut')}</button>
    </div>`;

  document.getElementById('user-email').textContent = getEmail();
  document.getElementById('log-out').addEventListener('click', logOut);
}

function menuItem(id, href, isActive, icon = id) {
  const content = `<img src="img/${icon}.svg" alt=""><span>${t(id)}</span>`;
  if (!href) return `<span class="nav-item later">${content}</span>`;
  return `<a href="${href}" class="nav-item ${isActive ? 'active' : ''}" ${isActive ? 'aria-current="page"' : ''}>${content}</a>`;
}
