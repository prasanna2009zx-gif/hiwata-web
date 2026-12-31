/**
 * HIWATA — Rising Spark 24 learning tracks directory (#connectors section).
 */

import { HIWATA_CATEGORIES as CATEGORIES, HIWATA_TRACKS as CONNECTORS, getConnectorIconSvg } from './copy.js';

export function initConnectors() {
  const chipsEl = document.getElementById('chips');
  const gridEl = document.getElementById('connGrid');
  const countEl = document.getElementById('connCount');

  if (!chipsEl || !gridEl) return;

  let activeCat = 'All';

  function renderChips() {
    chipsEl.innerHTML = '';
    CATEGORIES.forEach((cat) => {
      const count = cat === 'All'
        ? CONNECTORS.length
        : CONNECTORS.filter((c) => c.category === cat).length;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn';
      btn.setAttribute('aria-pressed', String(cat === activeCat));
      btn.innerHTML = `${cat} <span>${count}</span>`;
      btn.addEventListener('click', () => {
        activeCat = cat;
        update();
      });
      chipsEl.appendChild(btn);
    });
  }

  function renderGrid() {
    const list = activeCat === 'All'
      ? CONNECTORS
      : CONNECTORS.filter((c) => c.category === activeCat);

    gridEl.innerHTML = list
      .map(
        (conn) => `
        <article class="conn">
          <div class="conn-ico">${getConnectorIconSvg(conn.icon)}</div>
          <div class="conn-meta">
            <strong>${conn.name}</strong>
            <span class="mono">${conn.category} · ${conn.triggers.length} labs</span>
          </div>
        </article>`
      )
      .join('');

    if (countEl) {
      countEl.textContent = `Showing ${list.length} of ${CONNECTORS.length}`;
    }
  }

  function update() {
    chipsEl.querySelectorAll('.chip-btn').forEach((btn, idx) => {
      btn.setAttribute('aria-pressed', String(CATEGORIES[idx] === activeCat));
    });
    renderGrid();
  }

  renderChips();
  renderGrid();
}
