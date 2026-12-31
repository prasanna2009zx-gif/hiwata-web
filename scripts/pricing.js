/**
 * Pricing billing interval toggle (Monthly <-> Annual save 20%).
 */

import { PRICING_PRICES } from './copy.js';

export function initPricing() {
  const monthlyBtn = document.getElementById('billMonthly');
  const annualBtn = document.getElementById('billAnnual');
  const liveEl = document.getElementById('priceLive');
  const priceEls = document.querySelectorAll('[data-price]');

  if (!monthlyBtn || !annualBtn) return;

  function setPlan(plan) {
    const prices = PRICING_PRICES[plan] || PRICING_PRICES.monthly;
    monthlyBtn.setAttribute('aria-pressed', String(plan === 'monthly'));
    annualBtn.setAttribute('aria-pressed', String(plan === 'annual'));

    priceEls.forEach((el) => {
      const key = el.dataset.price;
      if (key && prices[key]) {
        el.textContent = prices[key];
      }
    });

    if (liveEl) {
      liveEl.textContent =
        plan === 'annual'
          ? `Annual billing selected. Team is ${prices.team} per month.`
          : `Monthly billing selected. Team is ${prices.team} per month.`;
    }
  }

  monthlyBtn.addEventListener('click', () => setPlan('monthly'));
  annualBtn.addEventListener('click', () => setPlan('annual'));
}
