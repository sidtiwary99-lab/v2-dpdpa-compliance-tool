import { STUDIO_TABS } from './data.js';
import {
  CONFIG, esc, clamp, pad, DAY, uuid, slug, MON, istDay, fmtDay, fmtDayShort, fmtStamp, isoIST, ymd,
  HEADS, HEAD_STATUS, QK, QUESTIONS, QMAP, PHASE_NAMES, compute, riskOf, runSelfTests,
  EMP, INDIA, INDIA_L, FREE_MAIL,
} from './dpdpa-engine.js';

function animateNumber(el, fromVal, toVal, suffix = ' / 100', duration = 420) {
  if (!el) return;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.round(fromVal + (toVal - fromVal) * eased);
    el.textContent = `${val}${suffix}`;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function initHomepageStudio({ onLaunchFull }) {
  const tabsWrap = document.getElementById('studio-tabs');
  const kickerEl = document.getElementById('studio-kicker');
  const questionEl = document.getElementById('studio-question');
  const optsWrap = document.getElementById('studio-options');
  const scoreEl = document.getElementById('studio-score-value');
  const summaryEl = document.getElementById('studio-score-summary');
  const launchBtn = document.getElementById('studio-continue-btn');
  if (!tabsWrap || !optsWrap) return;

  let activeTabIdx = 1;
  const selections = { scope: 0, consent: 0, breach: 1, scorecard: 0 };
  let lastScore = 78;

  const computeStudioScore = () => {
    const base = 36;
    const added = STUDIO_TABS.reduce((sum, tab) => {
      const idx = selections[tab.id] ?? 0;
      return sum + tab.options[idx].pts;
    }, 0);
    return Math.min(100, base + added);
  };

  const render = () => {
    const tab = STUDIO_TABS[activeTabIdx];
    tabsWrap.innerHTML = '';
    STUDIO_TABS.forEach((t, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `studio-tab${idx === activeTabIdx ? ' is-active' : ''}`;
      btn.textContent = t.label;
      btn.addEventListener('click', () => {
        activeTabIdx = idx;
        render();
      });
      tabsWrap.appendChild(btn);
    });

    kickerEl.textContent = tab.kicker;
    questionEl.textContent = tab.question;
    optsWrap.innerHTML = '';

    tab.options.forEach((opt, idx) => {
      const isSelected = selections[tab.id] === idx;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `studio-opt-btn${isSelected ? ' is-selected' : ''}`;
      btn.innerHTML = `<span>${opt.text}</span><span class="studio-pts">+${opt.pts} pts</span>`;
      btn.addEventListener('click', () => {
        selections[tab.id] = idx;
        render();
      });
      optsWrap.appendChild(btn);
    });

    const newScore = computeStudioScore();
    if (newScore !== lastScore) {
      animateNumber(scoreEl, lastScore, newScore);
      lastScore = newScore;
    } else {
      scoreEl.textContent = `${newScore} / 100`;
    }

    const cleared = Math.max(4, Math.round((newScore / 100) * 14));
    summaryEl.textContent = `Your organization currently clears ${cleared} of 14 essential DPDPA readiness benchmarks.`;
  };

  if (launchBtn) {
    launchBtn.addEventListener('click', () => onLaunchFull?.());
  }

  render();
}

/* ==========================================================================
   DPDPA Readiness Review: organisation details → eleven control areas →
   analysing → eight-page A4 readiness report (print to PDF).
   ========================================================================== */
const CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>';
const IC = {
  ok: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.8 8.4l2.7 2.7 5.7-6.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="square"/></svg>',
  gap: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>',
};
const MARK = '<img class="rp-mark" src="/assets/shield.svg" alt="" width="16" height="16" />';
const NPAGES = 8;
const A1_NAMES = { customers: 'customers', employees: 'employees', business: 'business contacts', children: 'children', guardian: 'persons with disability', patients: 'patients' };
const A2_NAMES = { financial: 'financial', health: 'health', biometric: 'biometric', govid: 'government IDs', location: 'location' };
const stOf = (d) => (d.skipped ? 'skip' : !d.applicable ? 'na' : d.pct >= 80 ? 'ok' : d.pct >= 50 ? 'part' : 'gap');
const ST_L = { ok: 'Adequate', part: 'Partial', gap: 'Inadequate', na: 'Not applicable', skip: 'Skipped' };
const WS_L = { done: 'In place', partial: 'Partly in place', todo: 'Not started', skipped: 'Not assessed' };
const listJoin = (a) => (a.length <= 1 ? (a[0] || '') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
const cap1 = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const low1 = (s) => (s ? s[0].toLowerCase() + s.slice(1) : s);
const pctR = (d) => Math.round(d.pct);
const f1 = (n) => (Math.round(n * 10) / 10).toString();

export function initFullAssessment({ onBookReview, showToast, onOpenPrivacy } = {}) {
  const root = document.getElementById('view-assessment');
  if (!root || !document.getElementById('ra-form')) return {};
  const $ = (s, r = root) => r.querySelector(s);
  const $$ = (s, r = root) => Array.from(r.querySelectorAll(s));
  const shell = $('.ra-shell');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toast = (m) => showToast?.(m);
  const leadOn = !!CONFIG.LEAD_ENDPOINT;

  const state = { screen: 'details', qi: 0, maxQi: 0, submissionId: null, lead: null, consent: null, answers: {}, result: null, q9auto: false, bot: false, pending: null, printHintShown: false };
  const ans = (q) => {
    if (!state.answers[q.id]) { const a = {}; q.parts.forEach((p) => { a[p.id] = p.kind === 'single' ? null : []; }); state.answers[q.id] = a; }
    return state.answers[q.id];
  };

  /* ---------- screens ---------- */
  const STEP_OF = { details: 1, quiz: 2, analysing: 3, report: 3 };
  function show(name) {
    $$('.ra-screen').forEach((s) => s.classList.toggle('is-active', s.id === `ra-s-${name}`));
    state.screen = name;
    shell.dataset.screen = name;
    const step = STEP_OF[name];
    $$('#ra-stepper li').forEach((li) => {
      const n = Number(li.dataset.step);
      li.classList.toggle('is-on', n === step);
      li.classList.toggle('is-done', n < step);
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ---------- lead delivery (optional; off unless CONFIG.LEAD_ENDPOINT is set) ---------- */
  async function post(payload) {
    if (!leadOn) return;
    const send = () => fetch(CONFIG.LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), keepalive: true });
    try { await send(); } catch {
      await new Promise((r) => setTimeout(r, 2000));
      try { await send(); } catch (e2) { console.warn('[DPDPA] Lead POST failed after retry.', e2); }
    }
  }
  /* The lead as sent to the receiver: presence in India as readable labels. */
  const leadOut = () => ({ ...state.lead, indiaPresence: (state.lead?.indiaPresence || []).map((v) => INDIA_L[v] || v) });
  /* Each question's outcome and the selected options, in words, for the receiver's email and sheet. */
  function readableAnswers(R) {
    return QUESTIONS.map((q) => {
      const a = state.answers[q.id];
      const d = R.doms[q.id];
      if (!a || (q.id === QK.KIDS && state.q9auto)) return { area: q.name, status: d?.applicable ? `${d.pct}/100` : 'Not applicable', answers: [] };
      if (a.skipped) return { area: q.name, status: 'Skipped', answers: [] };
      const lines = q.parts.map((p) => {
        const ids = Array.isArray(a[p.id]) ? a[p.id] : a[p.id] ? [a[p.id]] : [];
        const opts = [...(p.options || []), ...(p.exclusive || [])];
        const labels = ids.map((id) => opts.find((o) => o.id === id)?.label).filter(Boolean);
        return labels.length ? `${p.label} ${labels.join('; ')}` : '';
      }).filter(Boolean);
      return { area: q.name, status: d.applicable ? `${d.pct}/100` : 'Not applicable', answers: lines };
    });
  }

  /* ======================================================================
     Step 1: organisation details
     ====================================================================== */
  const fv = { employees: '', india: [] };
  const touched = new Set();
  const FIELD_NAMES = { name: 'Your name', email: 'Work email', company: 'Organisation name', employees: 'Number of employees', india: 'Presence in India' };
  const VAL = {
    name: () => { const v = $('#ra-f-name').value.trim(); return v.length >= 2 && v.length <= 80 ? '' : 'Enter your full name (2–80 characters).'; },
    email: () => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($('#ra-f-email').value.trim()) ? '' : 'Enter a valid email address.'),
    company: () => { const v = $('#ra-f-company').value.trim(); return v.length >= 2 && v.length <= 120 ? '' : 'Enter the name of your organisation.'; },
    employees: () => (fv.employees ? '' : 'Select your organisation size.'),
    india: () => (fv.india.length ? '' : 'Tick at least one option.'),
  };
  function setFieldState(f, showErr) {
    const err = VAL[f](); const box = $(`.ra-field[data-f="${f}"]`); const e = $(`#ra-e-${f}`);
    if (showErr) { box.classList.toggle('is-bad', !!err); e.textContent = err; }
    box.classList.toggle('is-good', !err);
    return !err;
  }
  const consentOk = () => $('#ra-c-report').checked;
  function setConsentState(showErr) {
    const ok = consentOk();
    if (showErr) { $('#ra-c-report-wrap').classList.toggle('is-bad', !ok); $('#ra-e-consent').textContent = ok ? '' : 'Tick this box to continue.'; }
    return ok;
  }
  const missingFields = () => Object.keys(VAL).filter((f) => VAL[f]());
  const formValid = () => !missingFields().length && consentOk();
  /* The button looks disabled until the form is complete, but stays clickable so a click can show what is missing. */
  function updateSubmit() {
    const ok = formValid(); const b = $('#ra-submit');
    b.classList.toggle('is-disabled', !ok); b.setAttribute('aria-disabled', String(!ok));
    const box = $('#ra-form-miss'); if (!box.hidden) renderMissing();
  }
  function renderMissing() {
    const names = missingFields().map((f) => FIELD_NAMES[f]); if (!consentOk()) names.push('the consent box');
    const box = $('#ra-form-miss');
    box.hidden = !names.length;
    box.textContent = names.length ? `Please complete the highlighted ${names.length === 1 ? 'field' : 'fields'}: ${listJoin(names)}.` : '';
  }
  function showFormErrors() {
    let first = null;
    Object.keys(VAL).forEach((f) => { touched.add(f); if (!setFieldState(f, true) && !first) first = f; });
    const cOk = setConsentState(true);
    renderMissing();
    const target = first ? $(`.ra-field[data-f="${first}"]`) : !cOk ? $('#ra-c-report-wrap') : null;
    if (target) {
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      const el = first ? $(`.ra-field[data-f="${first}"] input, .ra-field[data-f="${first}"] [role="radio"], .ra-field[data-f="${first}"] [role="checkbox"]`) : $('#ra-c-report');
      setTimeout(() => el?.focus({ preventScroll: true }), reduceMotion ? 0 : 350);
    }
  }

  function initForm() {
    $('#ra-f-emp').innerHTML = EMP.map((e) => `<button type="button" class="pill-select" role="radio" aria-checked="false" data-v="${e}">${e}</button>`).join('');
    $('#ra-f-india').innerHTML = INDIA.map(([v, t, d]) => `<button type="button" class="ra-rcard${v === 'none' ? ' ra-rcard-x' : ''}" role="checkbox" aria-checked="false" data-v="${v}"><span class="ra-cb">${CHECK}</span><span><b>${t}</b>${d}</span></button>`).join('');

    $('#ra-notice').innerHTML = leadOn
      ? `<b>How your information is used.</b> The details you enter here and your answers are sent to us, DPDPA Compliance, to generate your report and so that we can review your results and contact you about them. They are not sold or used for advertising. We keep them for up to ${CONFIG.RETENTION_MONTHS} months or until you withdraw consent, whichever is earlier. To withdraw consent or exercise your rights, email <a href="mailto:wtamahendra@gmail.com">wtamahendra@gmail.com</a>. <a href="#" data-ra-privacy>Read our full Privacy Notice</a>.`
      : '<b>How your information is used.</b> Your details and responses are used only to generate your report in this browser. They are not sent to us unless you choose to request a consultation. <a href="#" data-ra-privacy>Read our full Privacy Notice</a>.';
    $('#ra-c-report-l').innerHTML = leadOn
      ? '<b>Required.</b> I consent to the processing of my details and responses to generate my DPDPA readiness report and to be contacted about the results.'
      : '<b>Required.</b> I consent to the processing of my details and responses to generate my DPDPA readiness report.';
    $('#ra-c-mkt-wrap').hidden = !leadOn;
    $('[data-ra-privacy]').addEventListener('click', (e) => { e.preventDefault(); onOpenPrivacy?.(); });

    /* Number of employees: one choice */
    $('#ra-f-emp').addEventListener('click', (e) => {
      const b = e.target.closest('[role="radio"]'); if (!b) return;
      $$('[role="radio"]', $('#ra-f-emp')).forEach((x) => { const on = x === b; x.setAttribute('aria-checked', String(on)); x.classList.toggle('is-selected', on); });
      fv.employees = b.dataset.v; touched.add('employees'); setFieldState('employees', true); updateSubmit();
    });
    $('#ra-f-emp').addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
      const items = $$('[role="radio"]', $('#ra-f-emp')); const i = items.indexOf(document.activeElement); if (i < 0) return;
      e.preventDefault(); const n = items[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]; n.focus(); n.click();
    });
    /* Presence in India: tick all that apply; "None of these" clears the others */
    $('#ra-f-india').addEventListener('click', (e) => {
      const b = e.target.closest('[role="checkbox"]'); if (!b) return;
      const v = b.dataset.v; let sel = fv.india.slice();
      if (sel.includes(v)) sel = sel.filter((x) => x !== v);
      else sel = v === 'none' ? ['none'] : sel.filter((x) => x !== 'none').concat(v);
      fv.india = INDIA.map(([k]) => k).filter((k) => sel.includes(k));
      $$('[role="checkbox"]', $('#ra-f-india')).forEach((x) => { const on = fv.india.includes(x.dataset.v); x.setAttribute('aria-checked', String(on)); x.classList.toggle('is-selected', on); });
      $('#ra-n-india').classList.toggle('is-on', fv.india.includes('none'));
      touched.add('india'); setFieldState('india', true); updateSubmit();
    });

    const map = { name: '#ra-f-name', email: '#ra-f-email', company: '#ra-f-company' };
    Object.entries(map).forEach(([f, s]) => {
      const el = $(s);
      el.addEventListener('blur', () => { if (el.value.trim() || touched.has(f)) { touched.add(f); setFieldState(f, true); } });
      el.addEventListener('input', () => { setFieldState(f, touched.has(f)); updateSubmit(); });
    });
    $('#ra-f-email').addEventListener('input', () => {
      const dom = ($('#ra-f-email').value.split('@')[1] || '').toLowerCase().trim();
      $('#ra-h-email').classList.toggle('is-on', FREE_MAIL.includes(dom) && !VAL.email());
    });
    $('#ra-c-report').addEventListener('change', () => { if ($('#ra-c-report-wrap').classList.contains('is-bad') || consentOk()) setConsentState(true); updateSubmit(); });

    $('#ra-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!formValid()) { showFormErrors(); return; }
      $('#ra-form-miss').hidden = true;

      let web = $('#ra-f-website').value.trim();
      if (web) { if (!/^https?:\/\//i.test(web)) web = `https://${web}`; web = web.replace(/^http:\/\//i, 'https://'); }
      state.lead = {
        name: $('#ra-f-name').value.trim(), email: $('#ra-f-email').value.trim().toLowerCase(), company: $('#ra-f-company').value.trim(),
        website: web, employees: fv.employees, indiaPresence: fv.india.slice(), designation: $('#ra-f-desig').value.trim(),
      };
      const now = Date.now();
      const firstStart = !state.submissionId;
      state.submissionId = state.submissionId || uuid();
      state.consent = { noticeVersion: CONFIG.NOTICE_VERSION, reportAndFollowUp: true, marketing: leadOn && $('#ra-c-mkt').checked, capturedAt: isoIST(now) };
      state.bot = !!$('#ra-f-hp').value;
      if (!state.bot) post({ event: 'lead_created', submissionId: state.submissionId, timestamp: isoIST(now), lead: leadOut(), consent: state.consent });
      state.qi = 0; show('quiz'); renderQ(0);
      if (firstStart && !state.bot) window.dpdpMeasure?.('assessment_start');
    });
  }

  /* ======================================================================
     Step 2: questionnaire
     ====================================================================== */
  /* The children question is asked when the data inventory says such data is processed,
     or when the data inventory question was skipped and applicability is unknown. */
  const q6Needed = () => (state.answers[QK.MAP]?.A1 || []).some((v) => v === 'children' || v === 'guardian');
  const qVisible = (q) => q.id !== QK.KIDS || q6Needed() || !!state.answers[QK.MAP]?.skipped;
  const visibleQs = () => QUESTIONS.filter(qVisible);
  function stepIndex(i, dir) {
    let j = i + dir;
    while (j >= 0 && j < QUESTIONS.length && !qVisible(QUESTIONS[j])) {
      if (QUESTIONS[j].id === QK.KIDS) { state.answers[QK.KIDS] = { A: 'no', B: [] }; state.q9auto = true; }
      j += dir;
    }
    return j;
  }
  function optBtn(p, o, sel, isX) {
    const checked = p.kind === 'single' ? sel === o.id : (sel || []).includes(o.id);
    return `<button type="button" class="ra-opt${isX ? ' ra-opt-x' : ''}${p.kind === 'single' ? ' ra-opt-radio' : ''}" role="${p.kind === 'single' ? 'radio' : 'checkbox'}" aria-checked="${checked}" data-part="${p.id}" data-id="${o.id}"><span class="ra-obox">${CHECK}</span><span>${esc(o.label)}</span></button>`;
  }
  function renderPart(q, p, a) {
    const sel = a[p.id];
    const head = `<div class="ra-part-h"><span class="ra-part-l" id="ra-pl-${q.id}-${p.id}">${esc(p.label)}</span>${p.scored ? '' : '<span class="ra-ctx">Scoping · not scored</span>'}</div>${p.sub ? `<p class="ra-part-sub">${esc(p.sub)}</p>` : ''}`;
    const body = `<div class="ra-opts${p.kind === 'single' ? ' ra-opts-row' : ''}" role="${p.kind === 'single' ? 'radiogroup' : 'group'}" aria-labelledby="ra-pl-${q.id}-${p.id}">${p.options.map((o) => optBtn(p, o, sel, false)).join('')}</div>${
      p.exclusive?.length ? `<div class="ra-or"><span>or</span></div><div class="ra-opts">${p.exclusive.map((o) => optBtn(p, o, sel, true)).join('')}</div>` : ''}`;
    const inner = `<fieldset class="ra-part" data-partbox="${p.id}">${head}${body}</fieldset>`;
    if (p.cond) return `<div class="ra-cond${a.A === p.cond ? ' is-open' : ''}" data-cond="${p.id}"><div>${inner}</div></div>`;
    return inner;
  }
  function qHTML(i) {
    const q = QUESTIONS[i]; const a = ans(q);
    const vis = visibleQs(); const vi = vis.indexOf(q);
    return `<div class="ra-q-top"><span class="kicker">Question ${vi + 1} of ${vis.length}</span>
        <div class="ra-chips"><span class="ra-chip">${esc(q.label)}</span><span class="ra-chip ra-chip-ref">${esc(q.ref)}</span>${q.penalty ? `<span class="ra-chip ra-chip-pen">${esc(q.penalty)}</span>` : ''}</div></div>
      <h2 class="ra-q-title" id="ra-q-title" tabindex="-1">${esc(q.title)}<span class="ra-info-w"><button type="button" class="ra-info" id="ra-info" aria-label="What does this question mean?" aria-describedby="ra-tip" aria-expanded="false">i</button><span class="ra-tip" role="tooltip" id="ra-tip"><b>In simple terms</b>${esc(q.plain)}</span></span></h2>
      <p class="ra-q-skipped" id="ra-q-skipped"${a.skipped ? '' : ' hidden'}>You skipped this question, so it is not included in your score. Choose an answer to include it, or press Next to keep it skipped.</p>
      <div class="ra-parts">${q.parts.map((p) => renderPart(q, p, a)).join('')}</div>
      <div class="ra-q-warn" id="ra-q-warn" hidden></div>
      <div class="ra-q-warn is-err" id="ra-q-miss" role="alert" hidden></div>
      <div class="ra-why" id="ra-why"><button type="button" class="ra-why-btn" aria-expanded="false" aria-controls="ra-why-body">Legal context
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 8l5 5 5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <div class="ra-why-body" id="ra-why-body"><div><p>${esc(q.why)}</p></div></div></div>
      <p class="ra-q-help">Select only controls you could evidence today. Anything not selected is recorded as a gap. If you would rather not answer, skip the question; it will be left out of your score.</p>
      <div class="ra-q-nav"><button type="button" class="btn-pill btn-outline" id="ra-q-back">← Back</button>
        <div class="ra-q-nav-r"><button type="button" class="ra-q-skip" id="ra-q-skip">Skip this question</button>
        <button type="button" class="btn-pill btn-cobalt" id="ra-q-next">${i === QUESTIONS.length - 1 ? 'Generate report →' : 'Next →'}</button></div></div>`;
  }
  function renderAside(i) {
    const vis = visibleQs(); const vi = Math.max(0, vis.indexOf(QUESTIONS[i]));
    $('#ra-aside-count').innerHTML = `<b>${vi + 1}</b> of ${vis.length} control areas`;
    $('#ra-progress').style.width = `${Math.round(((vi + 1) / vis.length) * 100)}%`;
    $('#ra-areas').innerHTML = vis.map((q, k) => {
      const idx = QUESTIONS.indexOf(q);
      const sk = !!state.answers[q.id]?.skipped && k !== vi;
      const cls = `${k === vi ? 'is-cur' : idx <= state.maxQi ? 'is-done' : ''}${sk ? ' is-skipped' : ''}`.trim();
      const can = idx <= state.maxQi && k !== vi;
      return `<li class="${cls}"><button type="button" data-qi="${idx}" ${can ? '' : 'disabled'}><span class="ra-area-n">${pad(k + 1)}</span><span class="ra-area-t">${esc(q.label)}</span><span class="ra-area-r">${sk ? 'Skipped' : esc(q.ref.split(';')[0])}</span></button></li>`;
    }).join('');
  }
  function renderQ(i, focus = false) {
    const q = QUESTIONS[i]; const a = ans(q);
    if (q.id === QK.KIDS && state.q9auto) { a.A = null; a.B = []; state.q9auto = false; }
    if (q.id === QK.KIDS && !a.A && q6Needed()) a.A = 'yes';
    state.maxQi = Math.max(state.maxQi, i);
    const card = $('#ra-quiz');
    card.innerHTML = qHTML(i);
    if (!reduceMotion) card.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
    renderAside(i);
    updateQ();
    $('#ra-q-live').textContent = `Question ${visibleQs().indexOf(q) + 1} of ${visibleQs().length}: ${q.title}`;
    const top = card.getBoundingClientRect().top;
    if (top < 60 || top > window.innerHeight * 0.5) window.scrollTo({ top: Math.max(0, window.scrollY + top - 110), behavior: reduceMotion ? 'auto' : 'smooth' });
    if (focus) setTimeout(() => $('#ra-q-title')?.focus({ preventScroll: true }), 50);
  }
  /* Parts that still need an answer (a closed conditional part needs none) */
  function missingParts(q) {
    const a = ans(q);
    return q.parts.filter((p) => !(p.cond && a.A !== p.cond) && (p.kind === 'single' ? !a[p.id] : !(a[p.id] || []).length));
  }
  const qComplete = (q) => !!ans(q).skipped || !missingParts(q).length;
  function updateQ() {
    const q = QUESTIONS[state.qi]; const a = ans(q);
    const ok = qComplete(q); const n = $('#ra-q-next');
    n.classList.toggle('is-disabled', !ok); n.setAttribute('aria-disabled', String(!ok));
    $('#ra-q-skipped').hidden = !a.skipped;
    const miss = new Set(missingParts(q).map((p) => p.id));
    $$('.ra-part.is-missing').forEach((fs) => { if (!miss.has(fs.dataset.partbox)) fs.classList.remove('is-missing'); });
    if (!$$('.ra-part.is-missing').length) $('#ra-q-miss').hidden = true;
    const w = $('#ra-q-warn');
    if (q.id === QK.KIDS && a.A === 'no' && q6Needed()) {
      w.hidden = false; w.textContent = 'Your answer on the data inventory indicated that you process personal data of children or of persons acting through a lawful guardian. Please confirm.';
    } else w.hidden = true;
  }
  /* Clicking the greyed-out Next highlights each part that still needs an answer */
  function showMissing() {
    const q = QUESTIONS[state.qi]; const miss = missingParts(q); if (!miss.length) return;
    miss.forEach((p) => $(`[data-partbox="${p.id}"]`)?.classList.add('is-missing'));
    const m = $('#ra-q-miss'); m.hidden = false;
    m.textContent = q.parts.length === 1
      ? 'Choose at least one option to continue, or skip this question.'
      : `${miss.length === 1 ? 'The highlighted part still needs an answer' : `${miss.length} highlighted parts still need an answer`}. Answer ${miss.length === 1 ? 'it' : 'them'} to continue, or skip this question.`;
    const first = $(`[data-partbox="${miss[0].id}"]`);
    first?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => first?.querySelector('.ra-opt')?.focus({ preventScroll: true }), reduceMotion ? 0 : 300);
  }
  function toggleOpt(btn) {
    const q = QUESTIONS[state.qi]; const a = ans(q); const pid = btn.dataset.part; const id = btn.dataset.id;
    const p = q.parts.find((x) => x.id === pid);
    a.skipped = false;
    if (p.kind === 'single') a[pid] = id;
    else {
      let arr = a[pid] || []; const isX = (p.exclusive || []).some((x) => x.id === id);
      if (arr.includes(id)) arr = arr.filter((v) => v !== id);
      else arr = isX ? [id] : arr.filter((v) => !(p.exclusive || []).some((x) => x.id === v)).concat(id);
      a[pid] = arr;
    }
    const box = btn.closest('[data-partbox]');
    $$('.ra-opt', box).forEach((o) => { const on = p.kind === 'single' ? a[pid] === o.dataset.id : a[pid].includes(o.dataset.id); o.setAttribute('aria-checked', String(on)); });
    if (pid === 'A' && q.parts.some((x) => x.cond)) $('[data-cond="B"]')?.classList.toggle('is-open', a.A === 'yes');
    updateQ();
  }
  function goTo(i) { state.qi = i; renderQ(i, true); }
  function advance() {
    const nx = stepIndex(state.qi, 1);
    if (nx >= QUESTIONS.length) finish(); else goTo(nx);
  }
  function closeTip() {
    const w = $('.ra-info-w.is-open'); if (!w) return;
    w.classList.remove('is-open'); $('#ra-info')?.setAttribute('aria-expanded', 'false');
  }
  function initQuiz() {
    $('#ra-quiz').addEventListener('click', (e) => {
      const o = e.target.closest('.ra-opt'); if (o) { toggleOpt(o); return; }
      const ib = e.target.closest('#ra-info');
      if (ib) { const w = ib.parentElement; const open = !w.classList.contains('is-open'); w.classList.toggle('is-open', open); ib.setAttribute('aria-expanded', String(open)); return; }
      if (e.target.closest('#ra-q-back')) { if (state.qi === 0) show('details'); else goTo(stepIndex(state.qi, -1)); return; }
      if (e.target.closest('#ra-q-next')) {
        if (!qComplete(QUESTIONS[state.qi])) { showMissing(); return; }
        advance(); return;
      }
      if (e.target.closest('#ra-q-skip')) { ans(QUESTIONS[state.qi]).skipped = true; advance(); return; }
      const wb = e.target.closest('.ra-why-btn');
      if (wb) { const w = $('#ra-why'); const open = !w.classList.contains('is-open'); w.classList.toggle('is-open', open); wb.setAttribute('aria-expanded', String(open)); }
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('.ra-info-w')) closeTip(); });
    $('#ra-areas').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-qi]'); if (!b || b.disabled) return;
      goTo(Number(b.dataset.qi));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeTip(); return; }
      if (state.screen !== 'quiz' || root.classList.contains('view-hidden') || e.key !== 'Enter' || e.target.closest('button,a,input,select,textarea')) return;
      $('#ra-q-next')?.click();
    });
  }

  /* ======================================================================
     Finish → analysing → report
     ====================================================================== */
  let skip = false;
  /* Timers drive the sequence so it also completes in a background tab;
     animation frames only paint the numbers. Skip resolves everything at once. */
  let skipWaiters = [];
  const wait = (ms) => new Promise((res) => {
    if (skip || reduceMotion) return res();
    const id = setTimeout(done, ms);
    function done() { clearTimeout(id); skipWaiters = skipWaiters.filter((f) => f !== done); res(); }
    skipWaiters.push(done);
  });
  function countUp(el, to, dur, done) {
    const end = () => { if (finished) return; finished = true; el.textContent = String(Math.round(to)); done?.(); };
    let finished = false;
    if (reduceMotion || skip || !dur) { end(); return; }
    const start = performance.now();
    const step = (now) => {
      if (finished) return;
      const t = clamp((now - start) / dur, 0, 1);
      el.textContent = String(Math.round(to * (1 - Math.pow(2, -10 * t))));
      if (t < 1 && !skip) requestAnimationFrame(step); else end();
    };
    requestAnimationFrame(step);
    wait(dur + 60).then(end);
  }
  async function finish() {
    const now = Date.now();
    const R = compute(state.answers, state.lead, now, state.submissionId);
    if (!R.wSum) {
      updateQ();
      const m = $('#ra-q-miss'); m.hidden = false;
      m.textContent = 'Every question that applies to you has been skipped. Answer at least one question to generate your report.';
      return;
    }
    state.result = R;
    const payload = {
      event: 'assessment_completed', submissionId: state.submissionId, timestamp: isoIST(now), lead: leadOut(), consent: state.consent,
      assessment: {
        answers: state.answers, domainScores: Object.fromEntries(QUESTIONS.map((q) => [q.key, R.doms[q.id].applicable ? R.doms[q.id].pct : null])), overall: R.score, rawScore: R.raw,
        band: R.band.name, capped: R.capped, criticalFlags: R.flags.map((f) => f.id), criticalFlagLabels: R.flags.map((f) => f.label),
        penaltyHeads: Object.fromEntries(Object.entries(R.heads).map(([k, v]) => [`head${k}`, HEAD_STATUS[v]])),
        dataSensitivity: R.sensitivity, skipped: R.skipped.map((q) => q.key), skippedNames: R.skipped.map((q) => q.name), children: R.children,
        leadPriority: R.leadPriority, topActions: R.top3.map((r) => r.rec), readable: readableAnswers(R),
      },
    };
    if (!state.bot && leadOn) { state.pending = payload; post(payload).then(() => { if (state.pending === payload) state.pending = null; }); }
    await analyse(R);
  }
  async function analyse(R) {
    skip = false;
    const an = $('#ra-an'); an.classList.remove('is-revealing', 'is-banded');
    $$('#ra-an-lines li').forEach((l) => l.classList.remove('is-on', 'is-done'));
    $('#ra-an-pct').textContent = '0'; $('#ra-an-score').textContent = '0';
    const bar = $('#ra-an-bar'); bar.style.transition = 'none'; bar.style.width = '0%';
    const band = $('#ra-an-band'); band.className = `ra-band b-${R.band.key}`; band.textContent = R.band.name;
    const nApp = QUESTIONS.filter((q) => R.doms[q.id].applicable).length;
    $('#ra-an-sub').textContent = R.capped ? `Capped from ${R.raw} because ${R.flags.length} critical gap${R.flags.length > 1 ? 's were' : ' was'} identified` : `Across ${nApp} DPDPA control areas`;
    show('analysing');
    requestAnimationFrame(() => { bar.style.transition = reduceMotion ? 'none' : 'width 2.3s cubic-bezier(.2,.6,.3,1)'; bar.style.width = '100%'; });
    countUp($('#ra-an-pct'), 100, 2300);
    const lines = $$('#ra-an-lines li');
    for (let i = 0; i < lines.length; i++) { lines[i].classList.add('is-on'); await wait(560); lines[i].classList.add('is-done'); await wait(180); }
    await wait(420);
    an.classList.add('is-revealing');
    await wait(260);
    await new Promise((r) => countUp($('#ra-an-score'), R.score, 1500, r));
    an.classList.add('is-banded');
    await wait(1300);
    buildReport(R);
    show('report');
    if (!state.bot) window.dpdpMeasure?.('assessment_complete');
    setActiveSec('rp-cover');
  }

  /* ======================================================================
     Report: eight fixed A4 pages
     ====================================================================== */
  function buildReport(R) {
    $('#ra-report').innerHTML = reportMarkup(R, state.answers);
  }

  /* ---------- report chrome: section nav, scaling, actions ---------- */
  function setActiveSec(id) {
    const t = id === 'rp-findings2' ? 'rp-findings' : id;
    $$('#ra-secnav button').forEach((b) => b.classList.toggle('is-selected', b.dataset.t === t));
  }
  function initReportChrome() {
    $('#ra-secnav').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-t]'); if (!b) return;
      const t = document.getElementById(b.dataset.t);
      if (t) window.scrollTo({ top: window.scrollY + t.getBoundingClientRect().top - 150, behavior: reduceMotion ? 'auto' : 'smooth' });
      setActiveSec(b.dataset.t);
    });
    let raf = 0;
    window.addEventListener('scroll', () => {
      if (state.screen !== 'report' || raf || root.classList.contains('view-hidden')) return;
      raf = requestAnimationFrame(() => {
        raf = 0; let cur = 'rp-cover';
        $$('#ra-report .rpage').forEach((el) => { if (el.getBoundingClientRect().top < window.innerHeight * 0.35) cur = el.id; });
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = 'rp-next';
        setActiveSec(cur);
      });
    }, { passive: true });

    const book = () => onBookReview?.(state.result?.score ?? 0, state.lead?.email || '');
    $('#ra-book').addEventListener('click', book);
    $('#ra-report').addEventListener('click', (e) => { if (e.target.closest('[data-ra-book]')) book(); });
    $('#ra-pdf').addEventListener('click', downloadPDF);
    $('#ra-retake').addEventListener('click', () => {
      state.answers = {}; state.result = null; state.qi = 0; state.maxQi = 0; $('#ra-report').innerHTML = '';
      show('quiz'); renderQ(0);
    });
    $('#ra-an-skip').addEventListener('click', () => { skip = true; skipWaiters.slice().forEach((f) => f()); });
  }

  /* ---------- PDF export: the browser's print engine produces a vector A4 PDF ---------- */
  const origTitle = document.title;
  const reportTitle = () => `DPDPA-Readiness-Report_${slug(state.result.lead.company)}_${ymd(state.result.now)}`;
  const reportVisible = () => state.result && state.screen === 'report' && !root.classList.contains('view-hidden');
  window.addEventListener('beforeprint', () => { if (reportVisible()) { document.body.classList.add('ra-printing'); document.title = reportTitle(); } });
  window.addEventListener('afterprint', () => { document.body.classList.remove('ra-printing'); document.title = origTitle; });
  async function downloadPDF() {
    if (!state.result) return;
    try { await document.fonts.ready; } catch { /* fonts optional */ }
    if (!state.printHintShown) { state.printHintShown = true; toast('In the print dialog, choose “Save as PDF” as the destination.'); await new Promise((r) => setTimeout(r, 900)); }
    document.body.classList.add('ra-printing'); document.title = reportTitle();
    if (!state.bot) window.dpdpMeasure?.('report_print_request');
    try { window.print(); } catch { /* print unavailable */ }
  }

  window.addEventListener('pagehide', () => {
    if (state.pending && leadOn && navigator.sendBeacon) {
      try { navigator.sendBeacon(CONFIG.LEAD_ENDPOINT, new Blob([JSON.stringify(state.pending)], { type: 'text/plain;charset=utf-8' })); state.pending = null; } catch { /* ignore */ }
    }
  });

  initForm();
  initQuiz();
  initReportChrome();
  window.__DPDPA = { state, compute, runSelfTests, QUESTIONS, buildReport, show, renderQ };

  return {};
}


  function gaugeSVG(score) {
    const r = 74; const cx = 96; const cy = 96; const a0 = 135; const sweep = 270; const C = 2 * Math.PI * r; const L = C * sweep / 360;
    const pt = (a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = pt(a0); const [x1, y1] = pt(a0 + sweep);
    const arc = `M${f1(x0)} ${f1(y0)} A${r} ${r} 0 1 1 ${f1(x1)} ${f1(y1)}`;
    const on = L * clamp(score, 0, 100) / 100;
    const ticks = [0, 20, 40, 60, 80, 100].map((v) => { const a = a0 + sweep * v / 100; const p = cx + (r + 13) * Math.cos(a * Math.PI / 180); const q = cy + (r + 13) * Math.sin(a * Math.PI / 180); return `<text class="gx-t" x="${f1(p)}" y="${f1(q + 3)}">${v}</text>`; }).join('');
    const [mx, my] = pt(a0 + sweep * 0.8);
    return `<svg class="gx" viewBox="-6 -6 204 190" aria-hidden="true"><path class="gx-tr" d="${arc}"/><path class="gx-on" d="${arc}" stroke-dasharray="${f1(on)} ${f1(C)}"/>
      <circle class="gx-th" cx="${f1(mx)}" cy="${f1(my)}" r="3.2"/>${ticks}
      <text class="gx-n" x="${cx}" y="${cy + 14}">${score}</text><text class="gx-s" x="${cx}" y="${cy + 34}">out of 100</text></svg>`;
  }
  function monthTicks(t0, t1) {
    const out = []; const d = new Date(t0); let y = d.getUTCFullYear(); let m = d.getUTCMonth() + 1;
    for (let k = 0; k < 40; k++) { if (m > 11) { m = 0; y++; } const t = Date.UTC(y, m, 1, 12); if (t > t1) break; if (t > t0 + 4 * DAY) out.push(t); m++; }
    return out;
  }
  const monLabel = (t) => { const d = new Date(t); return d.getUTCMonth() === 0 ? `Jan ${d.getUTCFullYear()}` : MON[d.getUTCMonth()]; };
  function projSVG(R, W) {
    const H = 176;
    const m = { l: 30, r: 56, t: 24, b: 26 }; const iw = W - m.l - m.r; const ih = H - m.t - m.b;
    const { plan } = R; const t0 = plan.today; const t1 = plan.end; const span = Math.max(DAY, t1 - t0);
    const X = (t) => m.l + (t - t0) / span * iw; const Y = (v) => m.t + (1 - v / 100) * ih;
    const pts = R.traj.pts; const base = R.traj.base; const target = R.traj.target;
    let g = '';
    plan.seg.slice(0, 3).forEach((s, k) => {
      const xa = X(s); const xb = X(plan.seg[k + 1]);
      g += `<rect class="pj-ph p${k + 1}" x="${f1(xa)}" y="${m.t}" width="${f1(Math.max(0, xb - xa))}" height="${f1(ih)}"/>`;
      const lab = xb - xa > 120 ? `Phase ${k + 1} · ${PHASE_NAMES[k]}` : xb - xa > 40 ? `Phase ${k + 1}` : `P${k + 1}`;
      g += `<text class="pj-pl" x="${f1(xa + 6)}" y="${m.t - 8}">${lab}</text>`;
    });
    [0, 20, 40, 60, 80, 100].forEach((v) => { g += `<line class="pj-gl" x1="${m.l}" x2="${W - m.r}" y1="${f1(Y(v))}" y2="${f1(Y(v))}"/><text class="pj-ax" x="${m.l - 6}" y="${f1(Y(v) + 3.5)}" text-anchor="end">${v}</text>`; });
    monthTicks(t0, t1).forEach((t) => { g += `<text class="pj-ax" x="${f1(X(t))}" y="${H - m.b + 15}" text-anchor="middle">${monLabel(t)}</text>`; });
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${f1(X(p.t))} ${f1(Y(p.v))}`).join('');
    const area = `${line}L${f1(X(t1))} ${f1(Y(0))}L${f1(X(t0))} ${f1(Y(0))}Z`;
    const mpos = [];
    R.steps.forEach((st) => {
      let x = X(st.t); let y = Y(st.v);
      for (let k = 0; k < 12 && mpos.some((p) => Math.abs(p.x - x) < 16 && Math.abs(p.y - y) < 16); k++) { x += 16; const q = pts.reduce((b, p) => (Math.abs(X(p.t) - x) < Math.abs(X(b.t) - x) ? p : b), pts[0]); y = Y(q.v); }
      mpos.push({ x: Math.min(x, W - m.r - 8), y });
    });
    const marks = R.steps.map((s, i) => `<g><title>${esc(s.label)}: workstream ${s.ws.n}, by ${fmtDay(s.t)}</title><circle class="pj-mk" cx="${f1(mpos[i].x)}" cy="${f1(mpos[i].y)}" r="7.5"/><text class="pj-mt" x="${f1(mpos[i].x)}" y="${f1(mpos[i].y + 3)}">${s.n}</text></g>`).join('');
    const yT = Y(target); const yB = Y(base); let yBl = yB; if (Math.abs(yB - yT) < 16) yBl = yT + 16;
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${g}
      <line class="pj-th" x1="${m.l}" x2="${W - m.r}" y1="${f1(Y(80))}" y2="${f1(Y(80))}"/>
      <path class="pj-area" d="${area}"/>
      <line class="pj-sq" x1="${f1(X(t0))}" x2="${f1(X(t1))}" y1="${f1(yB)}" y2="${f1(yB)}"/>
      <path class="pj-ln" d="${line}"/>
      <rect class="pj-dl" x="${f1(X(t1) - 0.75)}" y="${m.t}" width="1.5" height="${f1(ih)}"/>
      ${marks}
      <text class="pj-end" x="${f1(X(t1) + 7)}" y="${f1(yT + 4)}">${Math.round(target)}</text>
      <text class="pj-end s" x="${f1(X(t1) + 7)}" y="${f1(yBl + 4)}">${Math.round(base)}</text></svg>`;
  }

export function reportMarkup(R, answers, sample = false) {
    const scope = sample ? QUESTIONS.filter(q => R.doms[q.id].applicable) : QUESTIONS;
    const pageCount = sample ? 4 + Math.max(1, Math.ceil(R.recs.length / 10)) : NPAGES;
    const L = R.lead; const { plan } = R; const T = CONFIG.RISK_THRESHOLD;
    const inforce = plan.mode === 'inforce'; const days = inforce ? 0 : plan.daysLeft;
    const dlTxt = inforce ? fmtDay(plan.end) : '13 May 2027';
    const doms = scope.map((q) => R.doms[q.id]); const appl = doms.filter((d) => d.applicable);
    const ranked = appl.slice().sort((a, b) => b.pct - a.pct || b.q.weight - a.q.weight);
    const strongest = ranked[0]; const weakest = ranked[ranked.length - 1];
    const nCrit = R.flags.length; const meet = appl.filter((d) => d.pct >= T).length;
    const invSkipped = !!R.doms[QK.MAP].skipped;
    const qa = invSkipped ? {} : answers[QK.MAP] || {}; const a1 = qa.A1 || []; const a2 = (qa.A2 || []).filter((k) => k !== 'none');
    const nSkip = R.skipped.length;
    const kids = R.children === 'yes';
    const co = esc(L.company);
    const assessed = fmtDay(istDay(R.now));

    const page = (id, n, body, cls = '') => `<section class="rpage ${cls}" id="${id}" data-page="${n}"><div class="rp-in">
      <header class="rp-hd"><span class="rp-hd-l">${MARK}<span>DPDPA Compliance Readiness Report</span></span><span class="rp-hd-r">${co}</span></header>
      <div class="rp-body">${body}</div>
      <footer class="rp-ft"><span>Confidential</span><span>Page ${n} of ${pageCount}</span></footer></div></section>`;
    const sh = (k, title, lede) => `<div class="sh"><span class="sh-n" aria-hidden="true">${pad(k)}</span><div class="sh-t"><h2>${title}</h2>${lede ? `<p class="sh-l">${lede}</p>` : ''}</div></div>`;

    /* ---------- Page 1: cover. Only details the user entered, plus the assessment's fixed facts. ---------- */
    const rows = (list) => list.filter((r) => r[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    const presence = (L.indiaPresence || []).map((v) => INDIA_L[v]).filter(Boolean).map(esc).join('<br>');
    const org = rows([
      ['Name', co],
      ['Employees', esc(L.employees)],
      ['Presence in India', presence],
    ]);
    const asm = rows([
      ['Assessment date', assessed],
      ['Framework', 'DPDP Act, 2023 and DPDP Rules, 2025'],
      [inforce ? 'Obligations in force since' : 'Obligations take effect', '13 May 2027'],
    ]);
    const cover = `<section class="rpage cover" id="rp-cover" data-page="1"><div class="rp-in">
      <div class="cv-top"><span class="cv-mark">${MARK}<span>${esc(CONFIG.PRODUCT)}</span></span><span class="cv-conf">Confidential</span></div>
      <div class="cv-title">
        <p class="cv-k">DPDPA Compliance Readiness Report</p>
        <h1 class="cv-co${L.company.length > 70 ? ' xl' : L.company.length > 38 ? ' l' : ''}">${co}</h1>
        <p class="cv-meta"><span>Self-assessment</span><span>${assessed}</span></p>
      </div>
      <div class="cv-dossier">
        <div><h3>Organisation</h3><dl>${org}</dl></div>
        <div><h3>This assessment</h3><dl>${asm}</dl></div>
      </div>
      <footer class="rp-ft cv-ft"><span>Prepared from responses submitted on ${fmtStamp(R.now)}. Not independently verified.</span><span>Page 1 of ${pageCount}</span></footer>
    </div></section>`;

    /* ---------- Page 2: executive summary ---------- */
    const sec = R.doms[QK.SEC]; const br = R.doms[QK.BR];
    const obs = [];
    obs.push(`${meet} of ${appl.length} applicable areas meet the readiness threshold of ${T}. The strongest is ${low1(strongest.q.label)} (${pctR(strongest)}) and the weakest is ${low1(weakest.q.label)} (${pctR(weakest)}).`);
    obs.push(sec.skipped ? 'Security safeguards were not assessed because the question was skipped. This area carries the highest penalty under the Act, up to ₹250 crore for each instance, and should be reviewed.'
      : sec.pct >= T ? `Security safeguards score ${pctR(sec)}, which mitigates exposure under the provision carrying the highest penalty.` : `Security safeguards score ${pctR(sec)}. A failure in this area carries the highest penalty under the Act, up to ₹250 crore for each instance.`);
    obs.push(br.skipped ? 'Breach response was not assessed because the question was skipped. The ability to intimate the Board and affected Data Principals without delay should be confirmed.'
      : br.pct >= T ? `Breach response scores ${pctR(br)}; the organisation appears able to intimate the Board within the prescribed timelines.` : `Breach response scores ${pctR(br)}. Intimation to the Board and affected Data Principals without delay, and a detailed report within 72 hours, may not be achievable today.`);
    if (nCrit) obs.push(`${nCrit === 1 ? 'One critical gap was' : `${nCrit} critical gaps were`} identified: ${esc(low1(listJoin(R.flags.map((f) => f.label))))}.`);
    const bars = ranked.concat(doms.filter((d) => !d.applicable)).map((d) => {
      const st = stOf(d);
      return `<div class="rb ${st}"><span class="rb-l">${esc(d.q.label)}</span><span class="rb-t">${d.applicable ? `<i style="--w:${Math.max(0.012, d.pct / 100)}"></i>` : ''}</span><span class="rb-v">${d.applicable ? pctR(d) : '–'}</span><span class="rb-s">${ST_L[st]}</span></div>`;
    }).join('');
    const kpi = (v, l, cls = '') => `<div class="kp ${cls}"><b>${v}</b><span>${l}</span></div>`;
    const benchNote = (L.indiaPresence || []).includes('none') ? ' No presence in India was reported, so the Act may not apply (Sec. 3); read this report as a benchmark.' : '';
    const skipNote = sample ? ' This score covers five areas only. The six remaining areas are excluded.' : nSkip ? ` ${nSkip === 1 ? 'One question was' : `${nSkip} questions were`} skipped and ${nSkip === 1 ? 'is' : 'are'} not included in the score.` : '';
    const summary = page('rp-summary', 2, `${sh(1, 'Executive summary', `How ${co} measures against the Act and the Rules today.`)}
      <div class="sx b-${R.band.key}">
        <div class="sx-g">${gaugeSVG(R.score)}</div>
        <div class="sx-m"><p class="sx-k">Overall readiness</p><p class="sx-b b-${R.band.key}">${esc(R.band.name)}</p><p class="sx-v">${esc(R.band.verdict)}${R.capped ? ` Capped at ${R.cap} because ${nCrit === 1 ? 'a critical gap was' : `${nCrit} critical gaps were`} identified (unadjusted ${R.raw}).` : ''}${skipNote}${benchNote}</p></div>
        <div class="sx-kp">${kpi(`${meet}<small>/${appl.length}</small>`, 'Areas at 80 or above')}${kpi(R.recs.length, 'Control gaps')}${kpi(nCrit, nCrit === 1 ? 'Critical gap' : 'Critical gaps', nCrit ? 'r' : '')}${kpi(inforce ? '–' : days, inforce ? 'Obligations in force' : 'Days to 13 May 2027')}</div>
      </div>
      <div class="blk"><div class="blk-h"><h3>Readiness by area</h3><span class="lg"><i class="ok"></i>Adequate, 80+<i class="part"></i>Partial, 50 to 79<i class="gap"></i>Inadequate, below 50</span></div>
        <div class="rbs"><div class="rb-ax" aria-hidden="true"><span></span><span class="rb-axt"><em style="left:50%">50</em><em style="left:80%">80</em></span></div>${bars}</div></div>
      <div class="two">
        <div class="blk"><h3>Key observations</h3><ol class="obs">${obs.slice(0, 3).map((o) => `<li>${o}</li>`).join('')}</ol></div>
        <div class="blk"><h3>Immediate priorities</h3><ol class="pri">${R.top3.map((r) => `<li><b>${esc(r.rec)}</b><span>${esc(r.q.label)}&ensp;·&ensp;${esc(r.q.owner)}</span></li>`).join('')}</ol></div>
      </div>`);

    /* ---------- Page 3: regulatory exposure and risk ---------- */
    const risks = scope.map((q, i) => ({ q, i, r: riskOf(R, q) })).filter((x) => x.r);
    const nHigh = risks.filter((x) => x.r.rating === 'High').length;
    const cell = (li, ii) => {
      const s = li + ii; const lvl = s >= 3 ? 'h' : s === 2 ? 'm' : 'l';
      const dots = risks.filter((x) => x.r.li === li && x.r.ii === ii).map((x) => `<span class="dot" title="${esc(x.q.label)}: score ${pctR(R.doms[x.q.id])}, ${x.r.rating.toLowerCase()} risk">${x.i + 1}</span>`).join('');
      return `<div class="mx-c ${lvl}">${dots}</div>`;
    };
    let grid = ''; [2, 1, 0].forEach((ii) => { [0, 1, 2].forEach((li) => { grid += cell(li, ii); }); });
    const RT = { High: 'h', Medium: 'm', Low: 'l' };
    const rlist = risks.slice().sort((a, b) => (b.r.li + b.r.ii) - (a.r.li + a.r.ii) || a.i - b.i).map((x) => `<li><span class="dot sm">${x.i + 1}</span><span class="rl-n">${esc(x.q.label)}</span><span class="rl-s">${pctR(R.doms[x.q.id])}</span><span class="rt ${RT[x.r.rating]}">${x.r.rating}</span></li>`).join('');
    const others = [QK.GOV, QK.MAP, QK.NC, QK.TRK, QK.HR, QK.VEN, QK.RTS, QK.RET].filter((id) => R.doms[id].applicable).map((id) => QMAP[id].label);
    const AREAS = { 1: [QMAP[QK.SEC].label], 2: [QMAP[QK.BR].label], 3: [QMAP[QK.KIDS].label], 7: others };
    const ptab = HEADS.filter(h => !sample || h.id !== 3).map((h) => {
      const st = R.heads[h.id]; const ar = AREAS[h.id]; const arTxt = ar.length > 2 ? `${ar.slice(0, 2).join(', ')} and ${ar.length - 2} more` : ar.join(', ');
      return `<tr class="${st}"><td><b>${h.label}</b><small>${h.ref}</small></td><td class="pv">₹${h.cap}<small> crore</small></td><td class="pa">${esc(arTxt)}</td><td><span class="hs ${st}">${HEAD_STATUS[st]}</span></td></tr>`;
    }).join('');
    const profile = [
      ['Data Principals', invSkipped ? 'Not answered' : a1.length ? esc(cap1(listJoin(a1.map((k) => A1_NAMES[k]).filter(Boolean)))) : 'Not specified'],
      ['Higher-risk data', invSkipped ? 'Not answered' : a2.length ? esc(cap1(listJoin(a2.map((k) => A2_NAMES[k]).filter(Boolean)))) : 'None reported'],
      ['Children or persons with disability', kids ? 'Processed' : R.children === 'no' ? 'Not processed' : 'To be confirmed'],
      ['Tracking and marketing', R.tracking === 'no' ? 'Not in use' : R.tracking === 'unsure' ? 'Not answered' : 'In use'],
    ];
    const risk = page('rp-risk', 3, `${sh(2, 'Regulatory exposure and risk', nHigh ? `${nHigh} ${nHigh === 1 ? 'area is' : 'areas are'} rated high risk, combining the likelihood of non-compliance with the penalty that would apply.` : 'No area is rated high risk on the responses provided.')}
      <dl class="pp">${profile.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <div class="rk">
        <div class="mx-w"><div class="mx-y"><span>Impact</span></div><div class="mx-yl"><span>High</span><span>Medium</span><span>Low</span></div>
          <div class="mx"><div class="mx-g">${grid}</div><div class="mx-xl"><span>Low</span><span>Medium</span><span>High</span></div><p class="mx-x">Likelihood of non-compliance</p></div></div>
        <div class="rk-l"><h3>Risk rating by area</h3><ol class="rl">${rlist}</ol></div>
      </div>
      <p class="note">Likelihood reflects the area score: low at 80 and above, medium from 50 to 79, high below 50. Impact reflects the maximum penalty under the provision most closely linked to the area and the weight of the area in the overall score.</p>
      <div class="blk"><h3>Penalty provisions under the Schedule</h3>
        <table class="pt"><thead><tr><th>Provision</th><th class="pv">Maximum penalty</th><th>Areas assessed</th><th>Position</th></tr></thead><tbody>${ptab}</tbody></table></div>
      <p class="note">Amounts are the maximum penalty for each instance of breach. The Data Protection Board of India determines any penalty after an inquiry, having regard to the nature, gravity and duration of the breach and the other factors in Sec. 33(2).</p>`);

    /* ---------- Pages 4 and 5: findings ---------- */
    const li = (items, cls, icon) => (items.length ? `<ul class="${cls}">${items.map((t) => `<li>${icon}<span>${esc(t)}</span></li>`).join('')}</ul>` : '<p class="none">None</p>');
    const fa = (q, i) => {
      const d = R.doms[q.id]; const st = stOf(d);
      const top = `<header class="fa-h"><span class="fa-n">${pad(i + 1)}</span><div class="fa-t"><b>${esc(q.name)}</b><small>${esc(q.ref)}</small></div>
        <div class="fa-s">${d.applicable ? `<b>${pctR(d)}</b><span class="sb"><i style="--w:${d.pct / 100}"></i></span>` : ''}<span class="stp ${st}">${ST_L[st]}</span></div></header>`;
      if (d.skipped) return `<article class="fa na">${top}<p class="fa-na">This question was skipped, so this area was not assessed and is not included in the score.</p></article>`;
      if (!d.applicable) return `<article class="fa na">${top}<p class="fa-na">${q.id === QK.KIDS ? 'No personal data of children or of persons with disability is processed.' : 'No cookies, analytics, advertising pixels or digital marketing are used.'}</p></article>`;
      const gaps = d.unsure ? ['Applicability not yet confirmed'] : d.gaps.map((o) => o.gap);
      return `<article class="fa ${st}">${top}<p class="fa-b">${esc(q.brief)}</p><div class="fa-c"><div><p class="fa-k">In place</p>${li(d.inPlace.map((o) => o.s), 'ok', IC.ok)}</div><div><p class="fa-k">Gaps</p>${li(gaps, 'gp', IC.gap)}</div></div></article>`;
    };
    const est = (q) => { const d = R.doms[q.id]; return d.applicable ? 5.0 + (q.brief.length > 118 ? 0.9 : 0) + Math.max(d.inPlace.length, d.unsure ? 1 : d.gaps.length) : 2.3; };
    let split = 6; let best = Infinity;
    for (let k = 4; k <= 8; k++) { const a = QUESTIONS.slice(0, k).reduce((s, q) => s + est(q), 0) + 4.5; const b = QUESTIONS.slice(k).reduce((s, q) => s + est(q), 0); const mx = Math.max(a, b); if (mx < best) { best = mx; split = k; } }
    if (sample) split = scope.length;
    const find1 = page('rp-findings', 4, `${sh(3, 'Detailed findings', R.recs.length ? `${R.recs.length} control gaps were identified across ${appl.length} applicable areas.` : 'No control gaps were identified in the responses.')}
      <div class="fas">${scope.slice(0, split).map((q, i) => fa(q, i)).join('')}</div>`);
    const find2 = page('rp-findings2', 5, `${sh(3, 'Detailed findings, continued', '')}
      <div class="fas">${QUESTIONS.slice(split).map((q, i) => fa(q, i + split)).join('')}</div>`, 'cont');

    /* ---------- Page 6: action plan ---------- */
    const tgt = (r) => { const p = r.pri === 'Immediate' ? Math.min(r.phase, 2) : r.phase; return p >= 3 ? dlTxt : fmtDay(plan.seg[p]); };
    const MAXA = sample ? 10 : 12;
    const actionPage = (offset) => {
    const shown = R.recs.slice(offset, offset + MAXA);
    const pc = { Immediate: 0, High: 0, Medium: 0 }; R.recs.forEach((r) => { pc[r.pri]++; });
    const tot = Math.max(1, R.recs.length);
    const arows = shown.map((r, k) => `<tr><td class="n">${pad(offset+k + 1)}</td><td class="a"><b>${esc(r.rec)}</b><small>Gap: ${esc(r.gap)}</small></td><td>${esc(r.q.label)}</td><td>${esc(r.q.owner)}</td><td><span class="pr ${r.pri.toLowerCase()}">${r.pri}</span></td><td class="d">${tgt(r)}</td></tr>`).join('');
    return page('rp-actions'+(offset||''), sample ? 5+offset/MAXA : 6, `${sh(4, 'Prioritised action plan', R.recs.length ? `${R.recs.length} actions, ranked by urgency and penalty exposure, with an accountable function and a target date.` : 'No remedial actions are required on the responses provided.')}
      <div class="pmix"><div class="pm-bar">${['Immediate', 'High', 'Medium'].map((p) => (pc[p] ? `<span class="${p.toLowerCase()}" style="flex:${pc[p] / tot}"></span>` : '')).join('')}</div>
        <div class="pm-l">${['Immediate', 'High', 'Medium'].map((p) => `<span><i class="${p.toLowerCase()}"></i>${p}<b>${pc[p]}</b></span>`).join('')}</div></div>
      ${R.recs.length ? `<table class="at"><thead><tr><th>#</th><th>Action</th><th>Area</th><th>Accountable</th><th>Priority</th><th>Target</th></tr></thead><tbody>${arows}</tbody></table>` : ''}
      ${sample ? '<p class="note">Targets reflect the assessment schedule. Verify each action with its owner and retain evidence of closure. This limited self-assessment is illustrative and does not constitute legal advice or certification.</p>' : R.recs.length > MAXA ? `<p class="note">${R.recs.length - MAXA} further ${R.recs.length - MAXA === 1 ? 'action addresses' : 'actions address'} the remaining gaps listed in Section 3. Target dates follow the phases in Section 5.</p>` : '<p class="note">Target dates follow the phases set out in Section 5.</p>'}`);

    };
    const actions = actionPage(0);
    if (sample) {
      const allActions = Array.from({length:pageCount-4}, (_,i)=>actionPage(i*MAXA)).join('');
      return (cover + summary + risk + find1 + allActions)
        .replaceAll('Confidential','Illustrative sample')
        .replace('Self-assessment','Five-area self-assessment')
        .replace('Overall readiness','Sample readiness')
        .replace('How Sample Retail Co. measures against the Act and the Rules today.', 'Assessment of five operational areas for a fictional online retailer.');
    }

    /* ---------- Page 7: implementation roadmap ---------- */
    const PH = [
      { items: ['Discovery workshops with each function', 'Personal data inventory and flow map', 'Gap analysis and risk register'], out: 'Agreed remediation plan' },
      { items: ['Notices, consent and preference management', 'Safeguards, breach response and vendor contracts', 'Rights handling, retention and erasure'], out: 'Controls in operation' },
      { items: ['Training and awareness', 'Periodic audits and registers', 'Reporting to senior management'], out: 'Sustained compliance' },
    ];
    const cnt = { done: 0, partial: 0, todo: 0, skipped: 0 }; R.ws.forEach((w) => { cnt[w.status]++; });
    const phd = (k) => (k < 2 ? `${fmtDayShort(plan.phases[k].start)} to ${fmtDayShort(plan.phases[k].end)}` : `From ${fmtDayShort(plan.phases[2].start)}, ongoing`);
    const wsRows = R.ws.map((w) => `<li class="${w.status}"><span class="ws-n">${pad(w.n)}</span><span class="ws-t">${esc(w.title)}</span><span class="ws-p">P${w.ph}</span><span class="wst ${w.status}">${WS_L[w.status]}</span></li>`).join('');
    const roadmap = page('rp-roadmap', 7, `${sh(5, 'Implementation roadmap', R.traj.target > R.score ? `Delivered on schedule, the programme could raise readiness from ${R.score} to ${R.traj.target} by ${dlTxt}.` : 'Readiness is at the target level; the focus is on sustaining it.')}
      <div class="phs">${PH.map((p, k) => `<div class="phc p${k + 1}"><p class="phc-k">Phase ${k + 1}<span>${k < 2 ? (plan.weeks[k] === 4 ? '4 weeks' : `${plan.phases[k].days} days`) : 'Ongoing'}</span></p><b>${PHASE_NAMES[k]}</b><em>${phd(k)}</em><ul>${p.items.map((t) => `<li>${t}</li>`).join('')}</ul><p class="phc-o">Outcome: ${p.out}</p></div>`).join('')}</div>
      <div class="blk"><div class="blk-h"><h3>Projected readiness</h3><span class="lg"><i class="ln"></i>With the programme<i class="ds"></i>No action<i class="th"></i>Threshold, 80</span></div>
        <div class="chart" role="img" aria-label="Projected readiness rising from ${R.score} today to ${R.traj.target} by ${dlTxt}.">${projSVG(R, 670)}</div></div>
      <div class="blk"><div class="blk-h"><h3>Workstreams</h3><span class="lg">${cnt.done} in place&ensp;·&ensp;${cnt.partial} partly in place&ensp;·&ensp;${cnt.todo} not started${cnt.skipped ? `&ensp;·&ensp;${cnt.skipped} not assessed` : ''}</span></div><ol class="wsl">${wsRows}</ol></div>
      <div class="blk"><h3>Statutory timelines to build into procedures</h3><dl class="tl">${[
        ['Intimation of a personal data breach to the Board and each affected Data Principal', 'Without delay', 'Sec. 8(6); Rule 7'],
        ['Detailed report on the breach to the Board', 'Within 72 hours', 'Rule 7(2)'],
        ['Reporting of a cyber security incident to CERT-In', 'Within 6 hours', 'CERT-In Directions, 2022'],
        ['Redressal of grievances raised by Data Principals', 'Within 90 days', 'Rule 14(3)'],
        ['Retention of logs and associated personal data', 'At least 1 year', 'Rules 6 and 8(3)'],
        ['Notice to a Data Principal before erasure, where Rule 8 applies', '48 hours before', 'Rule 8'],
      ].map(([a, b, c]) => `<div><dt>${a}<small>${c}</small></dt><dd>${b}</dd></div>`).join('')}</dl></div>`);

    /* ---------- Page 8: responsibilities, next steps, basis ---------- */
    const SH = [
      ['Board and senior management', true, 'Sponsor the programme, approve budget and designate a privacy lead.'],
      ['Legal and compliance', true, 'Notices, consent design, vendor contracts and grievance redressal.'],
      ['IT and information security', true, 'Security safeguards, logging, breach response and erasure.'],
      ['Human resources', true, 'Workforce data, HR vendors and retention of HR records.'],
      ['Marketing and digital', R.tracking !== 'no', 'Cookies, analytics, advertising partners and marketing consent.'],
      ['Product and engineering', a1.some((k) => ['customers', 'children', 'guardian', 'patients'].includes(k)), kids ? 'Consent flows, age-gating and verifiable consent of the parent.' : 'Consent, withdrawal and rights requests in web and app journeys.'],
      ['Customer operations', a1.some((k) => ['customers', 'patients'].includes(k)), 'Rights requests and grievances within 90 days.'],
      ['Procurement', true, 'Vendor due diligence and data protection terms in contracts.'],
    ].filter((x) => x[1]).slice(0, 8);
    const urgent = R.band.key === 'crit' || R.band.key === 'high';
    const steps = [
      ['Designate an accountable privacy lead', urgent ? 'Within 7 days' : 'Within 14 days', 'Confirm ownership, budget and reporting to senior management.'],
      ['Complete the data inventory and gap analysis', `By ${fmtDay(plan.phases[0].end)}`, 'Validate these findings against evidence and agree the risk register.'],
      ['Remediate priority gaps', `By ${fmtDay(plan.phases[1].end)}`, 'Begin with the Immediate actions in Section 4.'],
      ['Test, train and monitor', inforce ? 'Ongoing' : `Before ${dlTxt}`, 'Run a breach simulation, train staff and schedule a readiness audit.'],
    ];
    const nextp = page('rp-next', 8, `${sh(6, 'Responsibilities and next steps', `Readiness depends on functions across ${co}, not only on legal and IT.`)}
      <div class="blk"><h3>Functions to involve</h3><div class="fn">${SH.map(([f, , r]) => `<div><b>${f}</b><p>${esc(r)}</p></div>`).join('')}</div></div>
      <div class="blk"><h3>Recommended next steps</h3><ol class="ns">${steps.map(([t, w, d]) => `<li><div><b>${t}</b><p>${d}</p></div><span>${w}</span></li>`).join('')}</ol></div>
      <div class="blk basis"><h3>Basis of assessment</h3><p>The assessment covers ${QUESTIONS.length} control areas derived from the Digital Personal Data Protection Act, 2023 and the Digital Personal Data Protection Rules, 2025. Each area is scored from 0 to 100 according to the controls reported, and the overall score is the weighted average of the applicable areas. Skipped questions are left out of the score. Areas scoring 80 or more are treated as adequate. Where a critical gap is reported, the overall score is capped at 59, or at 39 where three or more critical gaps are reported.</p></div>
      <div class="cta"><div><b>Discuss this report</b><p>Request a consultation to validate these findings and plan remediation.</p></div><button type="button" class="cta-btn" data-ra-book>Request a consultation</button></div>
      <p class="disc"><b>Important notice.</b> This report has been generated automatically from the responses provided, which have not been independently verified. It is a preliminary self-assessment and does not constitute legal advice, a legal opinion, an audit or a certification of compliance. Penalty amounts are the maximums in the Schedule to the Digital Personal Data Protection Act, 2023; the Data Protection Board of India determines any penalty after an inquiry. Dates reflect the Digital Personal Data Protection Rules, 2025 as notified on 13 November 2025 and may change by notification. Legal position as of ${esc(CONFIG.LEGAL_VERIFIED_ON)}.</p>`);

    return cover + summary + risk + find1 + find2 + actions + roadmap + nextp;
  }

