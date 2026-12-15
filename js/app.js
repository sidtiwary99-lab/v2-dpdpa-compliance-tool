import { PENALTY_MATRIX, RESOURCES_DATA, BLOG_ARTICLES, FAQ_ITEMS } from './data.js';
import {
  initHeroTextStagger,
  initScrollReveals,
  initScrollChoreography,
  initComplianceClock,
  initHeroDataExposureDiagram,
  initStage1ExposureRadar,
  initLinearCircuitInteractive,
  initOrganizationsAssessedCounter,
  initScrollFlowConduit,
} from './motion-visuals.js';
import { initHomepageStudio, initFullAssessment } from './assessment.js';
import { CONFIG, isoIST, esc } from './dpdpa-engine.js';

/* ---------- form delivery: every site form posts to the same receiver (CONFIG.LEAD_ENDPOINT) ---------- */
const FORMS_ON = !!CONFIG.LEAD_ENDPOINT;
const CONTACT_EMAIL = 'wtamahendra@gmail.com';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function sendToInbox(payload) {
  if (!FORMS_ON) return false;
  const body = JSON.stringify(payload);
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      // text/plain keeps this a simple request (no CORS preflight), which the receiver needs.
      const res = await fetch(CONFIG.LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json().catch(() => ({ ok: true }));
      if (data && data.ok === false) throw new Error(data.error || 'rejected');
      return true;
    } catch (err) {
      if (attempt === 1) await new Promise((r) => setTimeout(r, 1500));
      else console.warn('[DPDPA] Form delivery failed.', err);
    }
  }
  return false;
}

const consentRecord = () => ({ given: true, noticeVersion: CONFIG.NOTICE_VERSION, capturedAt: isoIST(Date.now()) });

function showToast(message) {
  const toast = document.getElementById('global-toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove('is-visible'), 3800);
}

function renderPenaltyMatrix() {
  const grid = document.getElementById('penalty-matrix-grid');
  if (!grid) return;
  grid.innerHTML = PENALTY_MATRIX.map(
    (item) => `
    <article class="sircle-cream-card sircle-card-pop" data-route="assessment">
      <div class="sircle-card-badge">₹</div>
      <span class="penalty-sec">${item.section}</span>
      <div class="penalty-amt">${item.amount}</div>
      <h4 style="font-size:18px;font-weight:700;color:var(--ink-primary);line-height:1.25">${item.title}</h4>
      <p style="font-size:14.5px;color:var(--ink-slate);line-height:1.52;flex:1">${item.desc}</p>
      <span class="sircle-card-link">ASSESS CONTROL <span class="sircle-arrow">→</span></span>
    </article>`
  ).join('');
  grid.querySelectorAll('[data-route="assessment"]').forEach((card) => {
    card.addEventListener('click', () => {
      document.querySelector('[data-nav-view="assessment"]')?.click();
    });
  });
}

function renderFaq() {
  const list = document.getElementById('home-faq-list');
  if (!list) return;
  list.innerHTML = '';
  FAQ_ITEMS.forEach((item, idx) => {
    const wrap = document.createElement('div');
    wrap.className = `faq-item${idx === 0 ? ' is-open' : ''}`;
    wrap.innerHTML = `
      <button type="button" class="faq-trigger" aria-expanded="${idx === 0}">
        <span>${item.q}</span>
        <span style="font-size:20px;color:var(--cobalt);flex-shrink:0">${idx === 0 ? '−' : '+'}</span>
      </button>
      <div class="faq-body">${item.a}</div>
    `;
    const btn = wrap.querySelector('.faq-trigger');
    const icon = btn.querySelector('span:last-child');
    btn.addEventListener('click', () => {
      const open = wrap.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      icon.textContent = open ? '−' : '+';
    });
    list.appendChild(wrap);
  });
}

function renderResources(filterCat = 'All Resources') {
  const filtersEl = document.getElementById('resources-filter-bar');
  const listEl = document.getElementById('resources-directory-list');
  if (!filtersEl || !listEl) return;

  const cats = ['All Resources', 'Checklists', 'Notice Templates', 'Engineering Specs', 'Board Briefs'];
  filtersEl.innerHTML = '';
  cats.forEach((c) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `pill-select${filterCat === c ? ' is-selected' : ''}`;
    btn.textContent = c;
    btn.addEventListener('click', () => renderResources(c));
    filtersEl.appendChild(btn);
  });

  const filtered = filterCat === 'All Resources'
    ? RESOURCES_DATA
    : RESOURCES_DATA.filter((r) => r.category === filterCat);

  listEl.innerHTML = '';
  filtered.forEach((r) => {
    const row = document.createElement('div');
    row.className = 'resource-row';
    row.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:4px;">
        <span class="kicker">${r.meta}</span>
        <h3 style="font-size:20px;font-weight:600;letter-spacing:-0.015em">${r.title}</h3>
        <p style="font-size:15px;color:var(--ink-slate);max-width:760px">${r.desc}</p>
      </div>
      <button type="button" class="btn-pill btn-outline btn-sm">${r.action}</button>
    `;
    row.querySelector('button').addEventListener('click', () => {
      const brief = [
        `DPDPA COMPLIANCE — RESOURCE BRIEF`,
        `Document: ${r.title}`,
        `Format: ${r.meta}`,
        '',
        r.desc,
        '',
        'Key Controls Included:',
        '- Itemized Purpose Notice & Multilingual Access',
        '- Section 6 Affirmative Consent & Withdrawal Parity (Sec. 6(4))',
        '- Section 8(5)–(6) Security Safeguards & 72h Breach Escalation',
        '- Section 10 SDF Governance, DPO & Periodic DPIA Cadence',
      ].join('\n');
      const blob = new Blob([brief], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${r.id}-dpdpa-compliance.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(`Downloaded "${r.title}"`);
    });
    listEl.appendChild(row);
  });
}

function openArticleModal(article) {
  const modal = document.getElementById('article-modal');
  const titleEl = document.getElementById('modal-article-title');
  const metaEl = document.getElementById('modal-article-meta');
  const bodyEl = document.getElementById('modal-article-body');
  if (!modal || !titleEl || !bodyEl) return;

  metaEl.textContent = article.meta;
  titleEl.textContent = article.title;
  bodyEl.innerHTML = article.body.map((p) => `<p style="font-size:16px;line-height:1.68;color:var(--ink-slate);margin-bottom:16px">${p}</p>`).join('');
  modal.classList.add('is-open');
}

function renderBlog(filterTopic = 'All Briefings') {
  const bar = document.getElementById('blog-topic-bar');
  const featEl = document.getElementById('blog-featured-slot');
  const gridEl = document.getElementById('blog-cards-grid');
  if (!bar || !featEl || !gridEl) return;

  const topics = ['All Briefings', 'DPDP Act', 'Consent Engineering', 'Governance', 'Case Studies'];
  bar.innerHTML = '';
  topics.forEach((tp) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `pill-select${filterTopic === tp ? ' is-selected' : ''}`;
    btn.textContent = tp;
    btn.addEventListener('click', () => renderBlog(tp));
    bar.appendChild(btn);
  });

  const featured = BLOG_ARTICLES[0];
  featEl.innerHTML = `
    <div class="blog-thumb" style="aspect-ratio:620/410;cursor:pointer">
      <img src="${featured.image}" alt="${featured.title}" />
    </div>
    <div style="display:flex;flex-direction:column;gap:14px;align-items:flex-start;">
      <span class="kicker">${featured.meta}</span>
      <h2 style="font-family:var(--font-serif);font-size:38px;line-height:1.14;font-weight:500;letter-spacing:-0.02em">${featured.title}</h2>
      <p style="font-size:16px;line-height:1.58;color:var(--ink-slate)">${featured.excerpt}</p>
      <button type="button" class="text-link-btn" style="font-size:15px">Read Full Essay →</button>
    </div>
  `;
  featEl.querySelectorAll('button, .blog-thumb').forEach((el) => el.addEventListener('click', () => openArticleModal(featured)));

  const list = BLOG_ARTICLES.slice(1).filter((a) => filterTopic === 'All Briefings' || a.category === filterTopic);
  gridEl.innerHTML = '';
  list.forEach((art) => {
    const card = document.createElement('article');
    card.className = 'blog-card';
    card.innerHTML = `
      <div class="blog-thumb"><img src="${art.image}" alt="${art.title}" /></div>
      <span class="kicker">${art.meta}</span>
      <h3 style="font-size:21px;line-height:1.22;font-weight:700;letter-spacing:-0.018em">${art.title}</h3>
      <p style="font-size:15px;color:var(--ink-slate);line-height:1.5">${art.excerpt}</p>
    `;
    card.addEventListener('click', () => openArticleModal(art));
    gridEl.appendChild(card);
  });
}

function bindContactForm(formEl) {
  if (!formEl) return;
  let selectedRole = 'General Counsel';
  let selectedTopic = 'Assessment Tool Demo';

  const wirePillGroup = (selector, setter) => {
    const btns = formEl.querySelectorAll(selector);
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        btns.forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        setter(btn.textContent.trim());
      });
    });
  };

  wirePillGroup('[data-role-pill]', (val) => { selectedRole = val; });
  wirePillGroup('[data-topic-pill]', (val) => { selectedTopic = val; });

  const statusBox = formEl.querySelector('[data-form-status]');
  const setStatus = (html, ok) => {
    if (!statusBox) return;
    statusBox.style.display = 'block';
    statusBox.style.background = ok ? 'var(--emerald-soft)' : 'var(--crimson-soft)';
    statusBox.style.color = ok ? 'var(--emerald)' : 'var(--crimson)';
    statusBox.innerHTML = html;
  };
  const mailLink = `<a href="mailto:${CONTACT_EMAIL}" style="color:inherit;text-decoration:underline">${CONTACT_EMAIL}</a>`;
  let busy = false;

  formEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    const name = formEl.querySelector('[name="fullName"]').value.trim();
    const email = formEl.querySelector('[name="workEmail"]').value.trim().toLowerCase();
    const organisation = formEl.querySelector('[name="organization"]')?.value.trim() || '';
    const query = formEl.querySelector('[name="queryText"]').value.trim();
    const consent = formEl.querySelector('[name="consentCheck"]').checked;
    const hp = formEl.querySelector('[name="company_fax"]')?.value || '';

    if (!name || !email || !query) {
      showToast('Please complete your name, work email, and query details.');
      return;
    }
    if (!EMAIL_RE.test(email)) {
      showToast('Please enter a valid work email address.');
      return;
    }
    if (!consent) {
      showToast('Please tick the consent box so that we can respond to your enquiry.');
      return;
    }
    if (!FORMS_ON) {
      setStatus(`Our enquiry form is temporarily unavailable. Please email us at ${mailLink}.`, false);
      return;
    }

    const btn = formEl.querySelector('[type="submit"]');
    const label = btn.textContent;
    busy = true; btn.disabled = true; btn.textContent = 'Sending…';
    const reference = `DPDPA-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const ok = await sendToInbox({
      event: 'contact', reference, timestamp: isoIST(Date.now()),
      source: formEl.id === 'home-contact-form' ? 'Home page' : 'Contact page',
      name, email, organisation, role: selectedRole, topic: selectedTopic, message: query,
      consent: consentRecord(), hp,
    });
    busy = false; btn.disabled = false; btn.textContent = label;

    if (ok) {
      setStatus(`<strong>Thank you, ${esc(name)}.</strong> Your enquiry has reached us (reference ${reference}). We will reply to ${esc(email)}.`, true);
      showToast('Your enquiry has been sent.');
      formEl.reset();
    } else {
      setStatus(`We could not send your enquiry. Please try again, or email us at ${mailLink}.`, false);
    }
  });
}

/* ---------- Section addresses ----------
   Each section has its own address (/assessment/, /blog/ ...) so search engines can find it.
   tools/build-site.ps1 writes a real page for each address from js/routes.json; in the browser
   we only swap sections, update the address bar and keep the title and canonical link in step. */
const VIEW_PATHS = {
  home: '/', assessment: '/assessment/', resources: '/resources/', blog: '/blog/',
  contact: '/contact/', privacy: '/privacy/', terms: '/terms/',
};
const canPush = /^https?:$/.test(location.protocol);
let routeMeta = null; // view -> { title, description, url }, loaded from routes.json

function viewFromPath(pathname) {
  let p = pathname.replace(/index\.html$/, '');
  if (!p.endsWith('/')) p += '/';
  return Object.keys(VIEW_PATHS).find((v) => VIEW_PATHS[v] === p) || 'home';
}

function loadRouteMeta() {
  fetch('/js/routes.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data?.routes) return;
      routeMeta = {};
      data.routes.forEach((r) => { routeMeta[r.view] = { title: r.title, description: r.description, url: data.site + r.path }; });
    })
    .catch(() => {});
}

function applyRouteMeta(view) {
  const m = routeMeta?.[view];
  if (!m) return;
  document.title = m.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', m.description);
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', m.url);
}

document.addEventListener('DOMContentLoaded', () => {
  const views = Object.keys(VIEW_PATHS);

  const switchView = (target, scrollTargetId = null, { push = true, scroll = true } = {}) => {
    if (!views.includes(target)) target = 'home';

    views.forEach((v) => {
      const el = document.getElementById(`view-${v}`);
      if (el) el.classList.toggle('view-hidden', v !== target);
    });

    document.querySelectorAll('[data-nav-view]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.navView === target);
    });

    document.getElementById('primary-nav-links')?.classList.remove('is-mobile-open');

    if (push && canPush && viewFromPath(location.pathname) !== target) {
      try { history.pushState({ view: target }, '', VIEW_PATHS[target]); } catch { /* address bar stays as it is */ }
    }
    applyRouteMeta(target);

    if (!scroll) return;
    if (scrollTargetId) {
      setTimeout(() => {
        document.getElementById(scrollTargetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  document.querySelectorAll('[data-route]').forEach((el) => {
    el.addEventListener('click', (e) => {
      // Let Ctrl/Cmd/Shift-click and middle-click open the link in a new tab as usual.
      if (el.tagName === 'A' && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)) return;
      if (el.tagName === 'A') e.preventDefault();
      switchView(el.dataset.route, el.dataset.scroll || null);
    });
  });

  window.addEventListener('popstate', () => {
    switchView(viewFromPath(location.pathname), null, { push: false });
  });

  loadRouteMeta();
  switchView(viewFromPath(location.pathname), null, { push: false, scroll: false });

  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    document.getElementById('primary-nav-links')?.classList.toggle('is-mobile-open');
  });

  initHeroTextStagger();
  initScrollReveals();
  initScrollChoreography();
  initComplianceClock();
  initHeroDataExposureDiagram();
  initStage1ExposureRadar();
  initLinearCircuitInteractive();
  initOrganizationsAssessedCounter();
  initScrollFlowConduit();

  renderPenaltyMatrix();
  renderFaq();
  renderResources();
  renderBlog();

  initFullAssessment({
    showToast,
    onOpenPrivacy: () => switchView('privacy'),
    onBookReview: (score, email) => {
      switchView('home', 'home-contact-section');
      const emailField = document.querySelector('#home-contact-form [name="workEmail"]');
      const queryField = document.querySelector('#home-contact-form [name="queryText"]');
      if (emailField && email) emailField.value = email;
      if (queryField) {
        queryField.value = `Requesting a specialist gap review following our DPDPA readiness assessment (Score: ${score}/100).`;
      }
      showToast(`Prefilled contact request with your ${score}/100 assessment score.`);
    },
  });

  initHomepageStudio({
    onLaunchFull: () => switchView('assessment'),
  });

  const nlForm = document.getElementById('blog-newsletter-form');
  nlForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const inp = document.getElementById('blog-newsletter-input');
    const email = inp?.value.trim().toLowerCase() || '';
    if (!EMAIL_RE.test(email)) {
      showToast('Enter a valid work email to subscribe to the DPDPA briefings.');
      return;
    }
    if (!FORMS_ON) {
      showToast(`Sign-ups are temporarily unavailable. Please email ${CONTACT_EMAIL} to subscribe.`);
      return;
    }
    const btn = nlForm.querySelector('[type="submit"]');
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Sending…';
    const ok = await sendToInbox({
      event: 'newsletter', timestamp: isoIST(Date.now()), email, source: 'Blog page',
      consent: consentRecord(), hp: nlForm.querySelector('[name="company_fax"]')?.value || '',
    });
    btn.disabled = false; btn.textContent = label;
    if (ok) {
      showToast('You are subscribed. You can unsubscribe at any time.');
      inp.value = '';
    } else {
      showToast(`We could not complete your sign-up. Please try again, or email ${CONTACT_EMAIL}.`);
    }
  });

  bindContactForm(document.getElementById('home-contact-form'));
  bindContactForm(document.getElementById('page-contact-form'));

  const modal = document.getElementById('article-modal');
  document.getElementById('modal-close-btn')?.addEventListener('click', () => modal?.classList.remove('is-open'));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('is-open');
  });

  document.getElementById('resources-playbook-btn')?.addEventListener('click', () => {
    showToast('2026 DPDPA Compliance Implementation Playbook opened.');
  });
});
