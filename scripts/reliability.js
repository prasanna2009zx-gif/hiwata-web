/**
 * Reliability section: 90-day uptime bars with accessible incident details
 * and one-shot count-up animation for the 4 key metrics.
 */

import { UPTIME_INCIDENTS } from './copy.js';

export function initReliability() {
  const barsEl = document.getElementById('bars');
  const detailEl = document.getElementById('uptimeDetail');
  const idleText = 'Day 1–90 · Hover or select any bar for status detail';

  if (barsEl) {
    barsEl.innerHTML = '';
    for (let day = 1; day <= 90; day++) {
      const incident = UPTIME_INCIDENTS[day];
      const btn = document.createElement('button');
      btn.type = 'button';
      if (incident) btn.className = 'bad';
      btn.setAttribute(
        'aria-label',
        incident ? `Day ${day}: ${incident}` : `Day ${day}: Operational, 100% delivery`
      );

      const show = () => {
        if (!detailEl) return;
        detailEl.textContent = incident
          ? `Day ${day} · ${incident}`
          : `Day ${day} · Operational · 100% delivery`;
        detailEl.classList.toggle('bad', Boolean(incident));
      };
      const reset = () => {
        if (!detailEl) return;
        detailEl.textContent = idleText;
        detailEl.classList.remove('bad');
      };

      btn.addEventListener('mouseenter', show);
      btn.addEventListener('focus', show);
      btn.addEventListener('click', show);
      btn.addEventListener('mouseleave', reset);
      btn.addEventListener('blur', reset);
      barsEl.appendChild(btn);
    }
  }

  // Count-up animation when the stats band enters the viewport
  const counters = document.querySelectorAll('[data-count]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!counters.length || reduced) return;

  const io = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);

        const el = entry.target;
        const target = parseFloat(el.dataset.count || '0');
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const suffix = el.dataset.suffix || '';
        if (target === 0) return;

        const duration = 900;
        const start = performance.now();

        function tick(now) {
          const p = Math.min(1, (now - start) / duration);
          // Ease-out cubic so numbers settle smoothly
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = `${(target * eased).toFixed(decimals)}${suffix}`;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    },
    { threshold: 0.25 }
  );

  counters.forEach((c) => io.observe(c));
}
