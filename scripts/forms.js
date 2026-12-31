/**
 * Form validation (inline on blur + submit), loading states, and accessible
 * modal dialogs (signup, signin, contact) with Escape/outside-click close,
 * focus trap, and focus return.
 */

import { MESSAGES } from './copy.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getFocusable(container) {
  return Array.from(
    container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el.offsetParent !== null);
}

function bindEmailForm({ form, emailInput, msgEl, submitLabel = 'Creating workspace…', successText, onSuccess }) {
  if (!form || !emailInput || !msgEl) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  const labelSpan = submitBtn?.querySelector('span:first-child');
  const originalLabel = labelSpan ? labelSpan.textContent : '';
  const isCta = form.classList.contains('cta-form');
  let touched = false;
  let busy = false;
  let timer = null;

  function validate() {
    const val = emailInput.value.trim();
    const ok = EMAIL_RE.test(val);
    if (!ok) {
      form.classList.add('invalid');
      emailInput.setAttribute('aria-invalid', 'true');
      msgEl.textContent = MESSAGES.emailError;
      msgEl.className = isCta ? 'form-msg mono err' : 'modal-msg mono err';
      return false;
    }
    form.classList.remove('invalid');
    emailInput.removeAttribute('aria-invalid');
    msgEl.textContent = '';
    msgEl.className = isCta ? 'form-msg mono' : 'modal-msg mono';
    return true;
  }

  emailInput.addEventListener('blur', () => {
    if (emailInput.value.trim().length > 0 || touched) {
      validate();
    }
  });

  emailInput.addEventListener('input', () => {
    if (form.classList.contains('invalid')) {
      validate();
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (busy) return;
    touched = true;
    if (!validate()) {
      emailInput.focus();
      return;
    }

    busy = true;
    form.classList.remove('done');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.classList.add('is-loading');
      submitBtn.setAttribute('aria-busy', 'true');
      if (labelSpan) labelSpan.textContent = submitLabel;
    }
    msgEl.textContent = 'Spinning up your workspace…';
    msgEl.className = isCta ? 'form-msg mono' : 'modal-msg mono';

    clearTimeout(timer);
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 250 : 650;
    timer = setTimeout(() => {
      busy = false;
      emailInput.value = '';
      form.classList.add('done');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('is-loading');
        submitBtn.removeAttribute('aria-busy');
        if (labelSpan) labelSpan.textContent = originalLabel;
      }
      msgEl.textContent = successText;
      msgEl.className = isCta ? 'form-msg mono ok' : 'modal-msg mono ok';
      onSuccess?.();
    }, delay);
  });

  return {
    reset() {
      clearTimeout(timer);
      busy = false;
      touched = false;
      form.classList.remove('invalid', 'done');
      emailInput.removeAttribute('aria-invalid');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('is-loading');
        submitBtn.removeAttribute('aria-busy');
        if (labelSpan) labelSpan.textContent = originalLabel;
      }
      msgEl.textContent = '';
      msgEl.className = isCta ? 'form-msg mono' : 'modal-msg mono';
    }
  };
}

export function initFormsAndModals(onCloseDrawer) {
  // Final CTA signup form
  bindEmailForm({
    form: document.getElementById('ctaForm'),
    emailInput: document.getElementById('ctaEmail'),
    msgEl: document.getElementById('ctaMsg'),
    submitLabel: 'Warming up…',
    successText: MESSAGES.emailSuccess
  });

  // Start free workspace signup modal form
  const signupFormCtrl = bindEmailForm({
    form: document.getElementById('signupForm'),
    emailInput: document.getElementById('signupEmail'),
    msgEl: document.getElementById('signupMsg'),
    submitLabel: 'Warming up…',
    successText: MESSAGES.emailSuccess
  });

  // Sign in modal form
  bindEmailForm({
    form: document.getElementById('signinForm'),
    emailInput: document.getElementById('signinEmail'),
    msgEl: document.getElementById('signinMsg'),
    submitLabel: 'Sending link…',
    successText: MESSAGES.signinSuccess
  });

  // Contact modal form
  const contactForm = document.getElementById('contactForm');
  const contactNote = document.getElementById('contactNote');
  bindEmailForm({
    form: contactForm,
    emailInput: document.getElementById('contactEmail'),
    msgEl: document.getElementById('contactMsg'),
    submitLabel: 'Sending…',
    successText: MESSAGES.contactSuccess,
    onSuccess() {
      if (contactNote) contactNote.value = '';
    }
  });

  // Modal dialog controller
  const modals = {
    signup: document.getElementById('signupModal'),
    signin: document.getElementById('signinModal'),
    contact: document.getElementById('contactModal')
  };

  let activeModal = null;
  let lastTrigger = null;

  function openModal(key, trigger) {
    const backdrop = modals[key];
    if (!backdrop) return;
    onCloseDrawer?.();

    if (key === 'signup') {
      signupFormCtrl?.reset();
    }

    lastTrigger = trigger || document.activeElement;
    activeModal = backdrop;
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Focus the email field directly for quick keyboard entry
    const preferred = backdrop.querySelector('input[type="email"]');
    const focusables = getFocusable(backdrop);
    const target = preferred || focusables[0];
    if (target) {
      requestAnimationFrame(() => target.focus());
    }
  }

  function closeModal() {
    if (!activeModal) return;
    activeModal.classList.remove('open');
    activeModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    activeModal = null;
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(btn.getAttribute('data-open-modal'), btn);
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeModal);
  });

  Object.values(modals).forEach((backdrop) => {
    backdrop?.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (!activeModal) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key === 'Tab') {
      const focusables = getFocusable(activeModal);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}
