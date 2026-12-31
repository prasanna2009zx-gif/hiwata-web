/**
 * Interactive HIWATA — Rising Spark learning-path builder (#build section).
 */

import { HIWATA_TRACKS as CONNECTORS, HIWATA_CATEGORIES as CATEGORIES, HIWATA_MESSAGES as MESSAGES, getConnectorIconPaths } from './copy.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function populateSelect(selectEl, defaultId) {
  const groups = CATEGORIES.filter((c) => c !== 'All');
  selectEl.innerHTML = '';

  groups.forEach((cat) => {
    const og = document.createElement('optgroup');
    og.label = cat;
    CONNECTORS.filter((c) => c.category === cat).forEach((conn) => {
      const opt = document.createElement('option');
      opt.value = conn.id;
      opt.textContent = conn.name;
      if (conn.id === defaultId) opt.selected = true;
      og.appendChild(opt);
    });
    selectEl.appendChild(og);
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const JSON_TOKEN_RE = /("(\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g;

function highlightJson(obj) {
  const raw = JSON.stringify(obj, null, 2);
  return raw
    .split('\n')
    .map((line) => {
      const esc = escapeHtml(line).replace(JSON_TOKEN_RE, (match) => {
        if (match.startsWith('"')) {
          if (match.endsWith(':')) {
            return `<span class="tok-k">${match.slice(0, -1)}</span>:`;
          }
          return `<span class="tok-s">${match}</span>`;
        }
        if (/^(true|false|null)$/.test(match)) {
          return `<span class="tok-b">${match}</span>`;
        }
        return `<span class="tok-n">${match}</span>`;
      });
      return `<span class="ln">${esc}</span>`;
    })
    .join('');
}

function randomHex(len) {
  const chars = 'abcdef0123456789';
  let out = '';
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function buildPayload(source, dest, trigger, latencyMs) {
  const sampleData = {
    'AI & ML': {
      lab_id: `lab_${randomHex(6)}`,
      cohort: 'rising-spark-04',
      rubric_passed: true,
      eval_score: 0.94,
      mentor: 'a.sharma@hiwata.edu'
    },
    Data: {
      notebook_id: `nb_${randomHex(6)}`,
      dataset: 'campus_climate_2026',
      rows_cleaned: 12480,
      checks_passed: true,
      runtime: 'python-3.12'
    },
    Web: {
      repo_id: `repo_${randomHex(6)}`,
      stack: 'typescript + vite',
      lighthouse_a11y: 100,
      deployed: true
    },
    Systems: {
      sandbox_id: `sbx_${randomHex(6)}`,
      image: 'hiwata/lab-linux:24.04',
      cpu_sec: 18,
      status: 'healthy'
    },
    Product: {
      brief_id: `doc_${randomHex(6)}`,
      artifact: 'interactive_prototype',
      peer_notes: 5,
      demo_ready: true
    },
    Research: {
      eval_id: `ev_${randomHex(6)}`,
      paper: 'attention-notes-v2',
      baseline_delta: '+6.2%',
      reproducible: true
    }
  };

  return {
    id: `spk_${randomHex(10)}`,
    milestone: trigger,
    track: source.id,
    mentor_ready: true,
    timestamp: new Date().toISOString(),
    studio: sampleData[source.category] || sampleData['AI & ML'],
    next_step: {
      target_track: dest.id,
      outcome: dest.action,
      portfolio_key: `pf_${randomHex(8)}`,
      hint_latency_ms: latencyMs,
      status: '200 OK'
    }
  };
}

export function initBuilder() {
  const sourceSel = document.getElementById('bSource');
  const triggerSel = document.getElementById('bTrigger');
  const destSel = document.getElementById('bDest');
  const runBtn = document.getElementById('bRun');
  const copyBtn = document.getElementById('bCopy');
  const codeEl = document.getElementById('bCode');
  const statusEl = document.getElementById('bStatus');
  const packetsG = document.getElementById('bPackets');

  const fSourceIcon = document.getElementById('fSourceIcon');
  const fDestIcon = document.getElementById('fDestIcon');
  const fSourceName = document.getElementById('fSourceName');
  const fDestName = document.getElementById('fDestName');
  const fEventLabel = document.getElementById('fEventLabel');
  const fActionLabel = document.getElementById('fActionLabel');
  const fCheck = document.getElementById('fCheck');

  const stepValidate = document.getElementById('stepValidate');
  const stepMap = document.getElementById('stepMap');
  const stepDeliver = document.getElementById('stepDeliver');

  if (!sourceSel || !triggerSel || !destSel || !codeEl) {
    return { update() {} };
  }

  const byId = new Map(CONNECTORS.map((c) => [c.id, c]));

  populateSelect(sourceSel, 'python-core');
  populateSelect(destSel, 'llm-apps');

  let currentJsonText = '';
  let runTimers = [];
  let copyTimer = null;

  const leftPackets = [];
  const rightPackets = [];
  if (packetsG) {
    for (let i = 0; i < 3; i++) {
      const lp = document.createElementNS(SVG_NS, 'circle');
      lp.setAttribute('r', '2.6');
      lp.setAttribute('fill', '#F4F7FA');
      lp.setAttribute('cy', '105');
      packetsG.appendChild(lp);
      leftPackets.push({ el: lp, offset: i / 3 });

      const rp = document.createElementNS(SVG_NS, 'circle');
      rp.setAttribute('r', '2.6');
      rp.setAttribute('fill', '#CBD3DC');
      rp.setAttribute('cy', '105');
      packetsG.appendChild(rp);
      rightPackets.push({ el: rp, offset: i / 3 });
    }
  }

  function clearRunTimers() {
    runTimers.forEach((t) => clearTimeout(t));
    runTimers = [];
  }

  function populateTriggers() {
    const src = byId.get(sourceSel.value) || CONNECTORS[0];
    triggerSel.innerHTML = '';
    src.triggers.forEach((trig, idx) => {
      const opt = document.createElement('option');
      opt.value = trig;
      opt.textContent = trig;
      if (idx === 0) opt.selected = true;
      triggerSel.appendChild(opt);
    });
  }

  function renderDiagramAndJson(animateRun = false) {
    const src = byId.get(sourceSel.value) || CONNECTORS[4];
    const dest = byId.get(destSel.value) || CONNECTORS[1];
    const trig = triggerSel.value || src.triggers[0];
    const latency = 28 + Math.floor(Math.random() * 19);

    if (fSourceIcon) fSourceIcon.innerHTML = getConnectorIconPaths(src.icon);
    if (fDestIcon) fDestIcon.innerHTML = getConnectorIconPaths(dest.icon);
    if (fSourceName) fSourceName.textContent = src.name;
    if (fDestName) fDestName.textContent = dest.name;
    if (fEventLabel) fEventLabel.textContent = trig;
    if (fActionLabel) fActionLabel.textContent = dest.action;

    const payload = buildPayload(src, dest, trig, latency);
    currentJsonText = JSON.stringify(payload, null, 2);
    codeEl.innerHTML = highlightJson(payload);

    clearRunTimers();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!animateRun || prefersReduced) {
      stepValidate?.classList.add('on');
      stepMap?.classList.add('on');
      stepDeliver?.classList.add('on');
      fCheck?.classList.add('on');
      runBtn?.classList.remove('running');
      if (statusEl) {
        statusEl.classList.remove('running');
        statusEl.innerHTML = `<strong>200 OK</strong><span>·</span><span>${latency} ms</span><span>·</span><span>1 path generated</span>`;
      }
      return;
    }

    stepValidate?.classList.remove('on');
    stepMap?.classList.remove('on');
    stepDeliver?.classList.remove('on');
    fCheck?.classList.remove('on');
    runBtn?.classList.add('running');
    if (statusEl) {
      statusEl.classList.add('running');
      statusEl.innerHTML = `<strong>${MESSAGES.running}</strong><span>·</span><span>${trig}</span>`;
    }

    runTimers.push(setTimeout(() => stepValidate?.classList.add('on'), 280));
    runTimers.push(setTimeout(() => stepMap?.classList.add('on'), 760));
    runTimers.push(setTimeout(() => stepDeliver?.classList.add('on'), 1240));
    runTimers.push(setTimeout(() => {
      fCheck?.classList.add('on');
      runBtn?.classList.remove('running');
      if (statusEl) {
        statusEl.classList.remove('running');
        statusEl.innerHTML = `<strong>200 OK</strong><span>·</span><span>${latency} ms</span><span>·</span><span>1 path generated</span>`;
      }
    }, 1620));
  }

  populateTriggers();
  renderDiagramAndJson(false);

  sourceSel.addEventListener('change', () => {
    populateTriggers();
    renderDiagramAndJson(true);
  });
  triggerSel.addEventListener('change', () => renderDiagramAndJson(true));
  destSel.addEventListener('change', () => renderDiagramAndJson(true));
  runBtn?.addEventListener('click', () => renderDiagramAndJson(true));

  copyBtn?.addEventListener('click', async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(currentJsonText);
      ok = true;
    } catch {
      const ta = document.createElement('textarea');
      ta.value = currentJsonText;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      document.body.removeChild(ta);
    }

    if (ok && copyBtn) {
      clearTimeout(copyTimer);
      copyBtn.textContent = MESSAGES.copyDone;
      copyBtn.classList.add('copied');
      copyTimer = setTimeout(() => {
        copyBtn.textContent = MESSAGES.copyDefault;
        copyBtn.classList.remove('copied');
      }, 1500);
    }
  });

  function update(timeSec, reducedMotion = false) {
    if (reducedMotion) {
      leftPackets.forEach((p) => p.el.setAttribute('cx', (145 + p.offset * 160).toFixed(1)));
      rightPackets.forEach((p) => p.el.setAttribute('cx', (413 + p.offset * 160).toFixed(1)));
      return;
    }

    const speed = runBtn?.classList.contains('running') ? 1.15 : 0.42;
    leftPackets.forEach((p) => {
      const t = (timeSec * speed + p.offset) % 1;
      p.el.setAttribute('cx', (138 + t * 176).toFixed(1));
      p.el.setAttribute('opacity', Math.sin(t * Math.PI).toFixed(2));
    });
    rightPackets.forEach((p) => {
      const t = (timeSec * speed + p.offset + 0.16) % 1;
      p.el.setAttribute('cx', (406 + t * 176).toFixed(1));
      p.el.setAttribute('opacity', Math.sin(t * Math.PI).toFixed(2));
    });
  }

  update(0, true);

  return { update };
}
