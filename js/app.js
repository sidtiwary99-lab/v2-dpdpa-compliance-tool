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

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = formEl.querySelector('[name="fullName"]').value.trim();
    const email = formEl.querySelector('[name="workEmail"]').value.trim();
    const query = formEl.querySelector('[name="queryText"]').value.trim();
    const consent = formEl.querySelector('[name="consentCheck"]').checked;

    if (!name || !email || !query) {
      showToast('Please complete your name, work email, and query details.');
      return;
    }
    if (!consent) {
      showToast('Please confirm the privacy consent notice before submitting.');
      return;
    }

    const refId = `DPDPA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const statusBox = formEl.querySelector('[data-form-status]');
    if (statusBox) {
      statusBox.style.display = 'block';
      statusBox.innerHTML = `<strong>Inquiry logged (${refId})</strong> — Received for ${name} (${selectedRole} · ${selectedTopic}). Our specialist desk responds within 4 business hours.`;
    }
    showToast(`Inquiry ${refId} submitted securely.`);
    formEl.reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const views = ['home', 'assessment', 'resources', 'blog', 'contact', 'privacy', 'terms'];

  const switchView = (target, scrollTargetId = null) => {
    if (!views.includes(target)) target = 'home';

    views.forEach((v) => {
      const el = document.getElementById(`view-${v}`);
      if (el) el.classList.toggle('view-hidden', v !== target);
    });

    document.querySelectorAll('[data-nav-view]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.navView === target);
    });

    document.getElementById('primary-nav-links')?.classList.remove('is-mobile-open');

    if (scrollTargetId) {
      setTimeout(() => {
        document.getElementById(scrollTargetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  document.querySelectorAll('[data-route]').forEach((el) => {
    el.addEventListener('click', () => {
      switchView(el.dataset.route, el.dataset.scroll || null);
    });
  });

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

  document.getElementById('blog-newsletter-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = document.getElementById('blog-newsletter-input');
    if (!inp?.value.trim()) {
      showToast('Enter a work email to subscribe to monthly DPDPA briefings.');
      return;
    }
    showToast(`Subscribed ${inp.value.trim()} to DPDPA Compliance Briefings.`);
    inp.value = '';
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
