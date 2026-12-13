import {
  HERO_CHANNELS,
  PERSONAL_DATASETS,
  EXPOSURE_POPUP_NODES,
  LINEAR_STAKEHOLDERS,
} from './data.js';

export function initHeroTextStagger() {
  const headline = document.getElementById('hero-headline');
  if (!headline) return;
  const lines = ['Know your DPDPA', 'exposure in 3 minutes.'];
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  headline.innerHTML = '';
  let wordIndex = 0;
  lines.forEach((line, lineIdx) => {
    const p = document.createElement('span');
    p.style.display = 'block';
    const words = line.split(' ');
    words.forEach((word, wIdx) => {
      const span = document.createElement('span');
      span.className = 'stagger-word';
      span.textContent = word + (wIdx < words.length - 1 ? '\u00A0' : '');
      if (!prefersReduced) {
        span.style.animationDelay = `${(0.06 + wordIndex * 0.085).toFixed(3)}s`;
      } else {
        span.style.opacity = '1';
        span.style.animation = 'none';
      }
      wordIndex++;
      p.appendChild(span);
    });
    if (lineIdx === 0) p.style.marginBottom = '2px';
    headline.appendChild(p);
  });
}

export function initScrollReveals() {
  const els = document.querySelectorAll('.scroll-reveal, .flow-stage-card, .clock-band, .sircle-reveal-group');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const revealPassed = () => {
    const cutoff = window.innerHeight + 60;
    els.forEach((el) => {
      const top = el.getBoundingClientRect().top;
      if (top <= cutoff) {
        el.classList.add('is-visible');
      }
    });
  };

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('is-visible');
      });
    },
    { threshold: 0.08, rootMargin: '40px 0px 40px 0px' }
  );

  els.forEach((el) => obs.observe(el));
  window.addEventListener('scroll', revealPassed, { passive: true });
  revealPassed();
}

// Continuous Webflow Sircle Scroll-Scrub Engine (Curtain Sheet Depth + Parallax Orbit Spin)
export function initScrollChoreography() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const heroCurtain = document.querySelector('.hero-curtain-inner');
  const scrubParallaxEls = Array.from(document.querySelectorAll('[data-scrub-parallax]'));
  const radarRings = document.getElementById('stage1-orbit-rings');
  let ticking = false;

  const update = () => {
    ticking = false;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const vh = window.innerHeight || 900;

    // Subtle Sircle hero sheet peel parallax while scrolling out of Hero
    if (heroCurtain) {
      const p = Math.max(0, Math.min(1, scrollY / 720));
      const scale = 1 - p * 0.032;
      const liftY = -(p * 18);
      heroCurtain.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
    }

    // Rotate Stage 01 radar orbital rings gently tied to vertical scroll depth
    if (radarRings) {
      const deg = (scrollY * 0.09) % 360;
      radarRings.setAttribute('transform', `rotate(${deg.toFixed(1)} 280 180)`);
    }

    // Continuous scroll-linked vertical parallax across showcase visuals & text
    scrubParallaxEls.forEach((el) => {
      const speed = parseFloat(el.dataset.scrubParallax || '0.06');
      const rect = el.getBoundingClientRect();
      const centerRatio = (rect.top + rect.height / 2 - vh / 2) / vh;
      const clamped = Math.max(-1.2, Math.min(1.2, centerRatio));
      const offsetY = clamped * speed * 140;
      el.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0)`;
    });
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );

  update();
}

// Live Ticking Countdown Clock with Falling Digits on Scroll + Per-Tick Digit Drop
export function initComplianceClock() {
  const dEl = document.getElementById('clock-days');
  const hEl = document.getElementById('clock-hours');
  const mEl = document.getElementById('clock-mins');
  const sEl = document.getElementById('clock-secs');
  if (!dEl || !hEl || !mEl || !sEl) return;

  const deadlineMs = new Date('2027-05-13T00:00:00+05:30').getTime();
  const prev = { d: '', h: '', m: '', s: '' };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const setWithFall = (el, key, value) => {
    if (prev[key] !== value) {
      el.textContent = value;
      if (!reduced && prev[key] !== '') {
        el.classList.remove('is-tick-falling');
        void el.offsetWidth;
        el.classList.add('is-tick-falling');
      }
      prev[key] = value;
    }
  };

  const tick = () => {
    const diff = Math.max(0, deadlineMs - Date.now());
    const days = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(3, '0');
    const hours = String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, '0');
    const mins = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, '0');
    const secs = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');

    setWithFall(dEl, 'd', days);
    setWithFall(hEl, 'h', hours);
    setWithFall(mEl, 'm', mins);
    setWithFall(sEl, 's', secs);
  };

  tick();
  setInterval(tick, 1000);
}

// Hero Diagram — Dynamic DOM-Measured SVG Connectors Aligned Dead-Center on "Data Fiduciary"
export function initHeroDataExposureDiagram() {
  const canvas = document.getElementById('hero-diagram-canvas');
  const svg = document.getElementById('hero-flow-svg');
  const channelBtns = Array.from(document.querySelectorAll('[data-hero-channel]'));
  const datasetChips = Array.from(document.querySelectorAll('[data-hero-dataset]'));
  const processorBtns = Array.from(document.querySelectorAll('[data-hero-processor]'));
  const fiduciaryCore = document.getElementById('hero-fiduciary-core');
  if (!canvas || !svg || !fiduciaryCore) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const channelColors = {
    website: '#FFFFFF',
    whatsapp: '#EBC7B5',
    app: '#FFFFFF',
    email: '#F9EBE4',
  };
  const procColors = {
    'Cloud Storage': '#EBC7B5',
    'CRM & Marketing': '#FFFFFF',
    'Analytics Engine': '#F9EBE4',
  };

  let pathElements = {};
  let activeState = { type: 'channel', id: 'whatsapp' };

  const applyHighlightState = () => {
    channelBtns.forEach((b) => b.classList.remove('is-active'));
    datasetChips.forEach((c) => c.classList.remove('is-active'));
    processorBtns.forEach((p) => p.classList.remove('is-active'));
    fiduciaryCore.classList.remove('is-active');
    Object.values(pathElements).forEach((el) => {
      el.setAttribute('stroke-opacity', '0.35');
      el.setAttribute('stroke-width', '2');
    });

    if (activeState.type === 'channel') {
      const ch = HERO_CHANNELS.find((c) => c.id === activeState.id);
      if (!ch) return;
      document.querySelector(`[data-hero-channel="${ch.id}"]`)?.classList.add('is-active');
      ch.datasets.forEach((ds) => {
        document.querySelector(`[data-hero-dataset="${ds}"]`)?.classList.add('is-active');
      });
      document.querySelector(`[data-hero-processor="${ch.processor}"]`)?.classList.add('is-active');
      fiduciaryCore.classList.add('is-active');
      if (pathElements[ch.id]) {
        pathElements[ch.id].setAttribute('stroke-opacity', '0.96');
        pathElements[ch.id].setAttribute('stroke-width', '3.2');
      }
      if (pathElements[ch.processor]) {
        pathElements[ch.processor].setAttribute('stroke-opacity', '0.92');
        pathElements[ch.processor].setAttribute('stroke-width', '3');
      }
    } else if (activeState.type === 'dataset') {
      const ds = PERSONAL_DATASETS.find((d) => d.id === activeState.id);
      if (!ds) return;
      document.querySelector(`[data-hero-dataset="${ds.id}"]`)?.classList.add('is-active');
      HERO_CHANNELS.filter((c) => c.datasets.includes(ds.id)).forEach((c) => {
        document.querySelector(`[data-hero-channel="${c.id}"]`)?.classList.add('is-active');
        if (pathElements[c.id]) {
          pathElements[c.id].setAttribute('stroke-opacity', '0.95');
          pathElements[c.id].setAttribute('stroke-width', '3.2');
        }
      });
      fiduciaryCore.classList.add('is-active');
    } else if (activeState.type === 'processor') {
      const pName = activeState.id;
      document.querySelector(`[data-hero-processor="${pName}"]`)?.classList.add('is-active');
      fiduciaryCore.classList.add('is-active');
      if (pathElements[pName]) {
        pathElements[pName].setAttribute('stroke-opacity', '0.95');
        pathElements[pName].setAttribute('stroke-width', '3.2');
      }
    } else if (activeState.type === 'fiduciary') {
      fiduciaryCore.classList.add('is-active');
      Object.values(pathElements).forEach((el) => {
        el.setAttribute('stroke-opacity', '0.8');
        el.setAttribute('stroke-width', '2.8');
      });
    }
  };

  const syncGeometry = () => {
    const cRect = canvas.getBoundingClientRect();
    const coreRect = fiduciaryCore.getBoundingClientRect();
    if (cRect.width < 120 || cRect.height < 120 || coreRect.width === 0) return;

    const w = Math.round(cRect.width);
    const h = Math.round(cRect.height);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = '';
    pathElements = {};

    const ns = 'http://www.w3.org/2000/svg';
    const coreLeftX = coreRect.left - cRect.left;
    const coreRightX = coreRect.right - cRect.left;
    const coreCenterY = coreRect.top - cRect.top + coreRect.height / 2;

    const drawCurve = (id, d, color, delay, dur) => {
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', color);
      p.setAttribute('stroke-opacity', '0.35');
      p.setAttribute('stroke-width', '2');
      p.setAttribute('stroke-dasharray', '6 8');
      p.setAttribute('stroke-linecap', 'round');
      if (!reduced) p.style.animation = `flowConduitDash ${dur} linear infinite`;
      svg.appendChild(p);
      pathElements[id] = p;

      if (!reduced) {
        const g = document.createElementNS(ns, 'g');
        const halo = document.createElementNS(ns, 'circle');
        halo.setAttribute('r', '6.5');
        halo.setAttribute('fill', color);
        halo.setAttribute('fill-opacity', '0.28');

        const dot = document.createElementNS(ns, 'circle');
        dot.setAttribute('r', '3.5');
        dot.setAttribute('fill', color);

        const anim = document.createElementNS(ns, 'animateMotion');
        anim.setAttribute('dur', dur);
        anim.setAttribute('begin', delay);
        anim.setAttribute('repeatCount', 'indefinite');
        anim.setAttribute('path', d);

        g.appendChild(halo);
        g.appendChild(dot);
        g.appendChild(anim);
        svg.appendChild(g);
      }
    };

    const chLen = channelBtns.length;
    channelBtns.forEach((btn, i) => {
      const r = btn.getBoundingClientRect();
      const x1 = r.right - cRect.left;
      const y1 = r.top - cRect.top + r.height / 2;
      const spreadY = (i - (chLen - 1) / 2) * 9;
      const x2 = coreLeftX;
      const y2 = coreCenterY + spreadY;
      const dx = Math.max(24, x2 - x1);
      const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 + dx * 0.5).toFixed(1)} ${y1.toFixed(1)}, ${(x2 - dx * 0.5).toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      const id = btn.dataset.heroChannel;
      drawCurve(id, d, channelColors[id] || '#FFFFFF', `${(i * 0.45).toFixed(2)}s`, `${(2.6 + i * 0.16).toFixed(2)}s`);
    });

    const pLen = processorBtns.length;
    processorBtns.forEach((btn, j) => {
      const r = btn.getBoundingClientRect();
      const x1 = coreRightX;
      const spreadY = (j - (pLen - 1) / 2) * 11;
      const y1 = coreCenterY + spreadY;
      const x2 = r.left - cRect.left;
      const y2 = r.top - cRect.top + r.height / 2;
      const dx = Math.max(24, x2 - x1);
      const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 + dx * 0.5).toFixed(1)} ${y1.toFixed(1)}, ${(x2 - dx * 0.5).toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      const pName = btn.dataset.heroProcessor;
      drawCurve(pName, d, procColors[pName] || '#EBC7B5', `${(0.3 + j * 0.55).toFixed(2)}s`, `${(2.5 + j * 0.18).toFixed(2)}s`);
    });

    applyHighlightState();
  };

  channelBtns.forEach((btn) => {
    const activate = () => {
      activeState = { type: 'channel', id: btn.dataset.heroChannel };
      applyHighlightState();
    };
    btn.addEventListener('click', activate);
    btn.addEventListener('mouseenter', activate);
  });

  datasetChips.forEach((chip) => {
    const activate = () => {
      activeState = { type: 'dataset', id: chip.dataset.heroDataset };
      applyHighlightState();
    };
    chip.addEventListener('click', activate);
    chip.addEventListener('mouseenter', activate);
  });

  processorBtns.forEach((btn) => {
    const activate = () => {
      activeState = { type: 'processor', id: btn.dataset.heroProcessor };
      applyHighlightState();
    };
    btn.addEventListener('click', activate);
    btn.addEventListener('mouseenter', activate);
  });

  fiduciaryCore.addEventListener('click', () => {
    activeState = { type: 'fiduciary', id: 'core' };
    applyHighlightState();
  });

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => requestAnimationFrame(syncGeometry));
    ro.observe(canvas);
  }
  window.addEventListener('resize', () => requestAnimationFrame(syncGeometry));
  document.fonts?.ready?.then(() => requestAnimationFrame(syncGeometry));
  requestAnimationFrame(syncGeometry);
}

// Stage 01: Kinetic Pop-Up Personal Data Exposure Radar (Scroll-Spun Orbit Rings + Scatter Pops)
export function initStage1ExposureRadar() {
  const stage = document.getElementById('stage1-popup-stage');
  const svg = document.getElementById('stage1-radar-svg');
  const nodesLayer = document.getElementById('stage1-nodes-layer');
  const readoutEl = document.getElementById('stage1-popup-readout');
  const countEl = document.getElementById('exposure-popup-count');
  if (!stage || !svg || !nodesLayer) return;

  const ns = 'http://www.w3.org/2000/svg';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cx = 280;
  const cy = 180;

  const beamLines = {};
  const nodeEls = [];

  EXPOSURE_POPUP_NODES.forEach((item, idx) => {
    const tx = (item.left / 100) * 560;
    const ty = (item.top / 100) * 360;

    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', String(cx));
    line.setAttribute('y1', String(cy));
    line.setAttribute('x2', tx.toFixed(1));
    line.setAttribute('y2', ty.toFixed(1));
    line.setAttribute('stroke', item.color);
    line.setAttribute('stroke-width', '1.8');
    line.setAttribute('stroke-dasharray', '4 5');
    line.setAttribute('stroke-opacity', '0.18');
    svg.appendChild(line);
    beamLines[item.id] = line;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'popup-node';
    btn.style.left = `${item.left}%`;
    btn.style.top = `${item.top}%`;
    btn.style.setProperty('--pop-color', item.color);
    btn.innerHTML = `
      <span class="popup-node-title">${item.label}</span>
      <span class="popup-node-tag" style="background:${item.bg};color:${item.color}">${item.data}</span>
    `;
    btn.dataset.popupIdx = String(idx);
    nodesLayer.appendChild(btn);
    nodeEls.push(btn);
  });

  const waveOrder = [0, 4, 2, 6, 1, 5, 3, 7];
  let step = 0;
  let paused = false;
  const activeQueue = [];

  const highlightNode = (idx, sticky = false) => {
    const item = EXPOSURE_POPUP_NODES[idx];
    const el = nodeEls[idx];
    if (!item || !el) return;

    el.classList.remove('is-popping');
    void el.offsetWidth;
    el.classList.add('is-popping');

    if (!activeQueue.includes(idx)) activeQueue.push(idx);
    while (activeQueue.length > 4) {
      const oldIdx = activeQueue.shift();
      if (oldIdx !== idx && !sticky) {
        nodeEls[oldIdx]?.classList.remove('is-popping');
        const oldItem = EXPOSURE_POPUP_NODES[oldIdx];
        if (oldItem && beamLines[oldItem.id]) {
          beamLines[oldItem.id].setAttribute('stroke-opacity', '0.16');
          beamLines[oldItem.id].setAttribute('stroke-width', '1.6');
        }
      }
    }

    if (beamLines[item.id]) {
      beamLines[item.id].setAttribute('stroke-opacity', '0.9');
      beamLines[item.id].setAttribute('stroke-width', '2.6');
    }
    if (countEl) {
      countEl.textContent = String(12 + (idx % 5) * 3);
    }
    if (readoutEl) {
      readoutEl.innerHTML = `<span style="color:${item.color};font-weight:700">${item.label}</span> (${item.data}): ${item.summary}`;
    }
  };

  nodeEls.forEach((btn, idx) => {
    const inspect = () => {
      paused = true;
      highlightNode(idx, true);
    };
    const resume = () => {
      paused = false;
    };
    btn.addEventListener('mouseenter', inspect);
    btn.addEventListener('mouseleave', resume);
    btn.addEventListener('click', () => {
      paused = true;
      highlightNode(idx, true);
    });
  });

  if (reduced) {
    nodeEls.forEach((btn) => btn.classList.add('is-popping'));
    highlightNode(0, true);
    return;
  }

  highlightNode(0);
  setTimeout(() => highlightNode(4), 220);
  setTimeout(() => highlightNode(2), 440);

  setInterval(() => {
    if (paused) return;
    step = (step + 1) % waveOrder.length;
    highlightNode(waveOrder[step]);
  }, 520);
}

// Stage 02 Interactive Linear Stakeholder Circuit
export function initLinearCircuitInteractive() {
  const nodes = document.querySelectorAll('[data-stakeholder-id]');
  const readout = document.getElementById('circuit-readout-strip');
  if (!nodes.length || !readout) return;

  const activate = (id) => {
    const item = LINEAR_STAKEHOLDERS.find((s) => s.id === id);
    if (!item) return;
    nodes.forEach((n) => n.classList.toggle('is-active', n.dataset.stakeholderId === id));
    readout.textContent = item.readout;
  };

  nodes.forEach((n) => {
    n.addEventListener('click', () => activate(n.dataset.stakeholderId));
    n.addEventListener('mouseenter', () => activate(n.dataset.stakeholderId));
  });

  activate('fiduciary');
}

// Hypothetical Organizations Assessed Counter:
// Starts at 700 when visitor lands, ticks by +1, +2, +3 for +7 over the first few minutes,
// and increments by +2 every 5 minutes thereafter. Purely illustrative client-side counter.
export function initOrganizationsAssessedCounter() {
  const els = Array.from(document.querySelectorAll('.org-assessed-live'));
  if (!els.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let count = 700;

  const render = (animate = false) => {
    const formatted = count.toLocaleString('en-IN');
    els.forEach((el) => {
      el.textContent = formatted;
      if (animate && !reduced) {
        el.classList.remove('is-tick-falling');
        void el.offsetWidth;
        el.classList.add('is-tick-falling');
      }
    });
  };

  render(false);

  // First few minutes: +1, +2, +3, +1 (+7 total)
  [
    { delayMs: 4500, delta: 1 },
    { delayMs: 18000, delta: 2 },
    { delayMs: 45000, delta: 3 },
    { delayMs: 110000, delta: 1 },
  ].forEach(({ delayMs, delta }) => {
    setTimeout(() => {
      count += delta;
      render(true);
    }, delayMs);
  });

  // Every 5 minutes thereafter: +2
  setInterval(() => {
    count += 2;
    render(true);
  }, 300000);
}

export function initScrollFlowConduit() {
  const wrap = document.getElementById('flow-pipeline-wrap');
  const bead = document.getElementById('scroll-flow-bead');
  const path = document.getElementById('scroll-conduit-solid');
  if (!wrap || !bead || !path || typeof path.getTotalLength !== 'function') return;

  const totalLen = path.getTotalLength();
  const update = () => {
    const rect = wrap.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const raw = (vh * 0.65 - rect.top) / Math.max(rect.height, 1);
    const progress = Math.max(0.03, Math.min(0.97, raw));
    const pt = path.getPointAtLength(progress * totalLen);
    bead.setAttribute('cx', pt.x.toFixed(1));
    bead.setAttribute('cy', pt.y.toFixed(1));
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
}
