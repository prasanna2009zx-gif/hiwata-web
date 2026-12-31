/**
 * Shared motion engine:
 * - Single requestAnimationFrame loop coordinating WebGL rings, orbit SVG,
 *   and builder packets; paused when the tab is hidden or reduced motion is set.
 * - Scroll-scrubbed watermark drift & sticky header state.
 * - One-shot IntersectionObserver reveals for [data-reveal].
 * - Mobile drawer toggle with Escape & outside-click close.
 * - Hosted metal-rings video visibility play/pause control.
 * - Hero cursor-following invert reticle lens & live telemetry ticker.
 */

export function initNavigation() {
  const header = document.getElementById('siteHeader');
  const burger = document.getElementById('burgerBtn');
  const sheet = document.getElementById('mobileSheet');

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('stuck', window.scrollY > 24);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  function setDrawer(open) {
    if (!burger || !sheet) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    sheet.classList.toggle('open', open);
    sheet.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (!open && document.activeElement && sheet.contains(document.activeElement)) {
      burger.focus();
    }
  }

  burger?.addEventListener('click', () => {
    const isOpen = burger.getAttribute('aria-expanded') === 'true';
    setDrawer(!isOpen);
  });

  sheet?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setDrawer(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sheet?.classList.contains('open')) {
      setDrawer(false);
    }
  });

  return {
    closeDrawer: () => setDrawer(false)
  };
}

export function initReveals() {
  const items = document.querySelectorAll('[data-reveal]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in-view'));
    return;
  }

  const io = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -24px 0px' }
  );

  items.forEach((el) => io.observe(el));
}

export function initMotionLoop({ heroRings, bandRings, orbit, builder }) {
  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.getElementById('hero');
  const giant = document.getElementById('heroGiant');
  const coords = document.getElementById('heroCoords');
  const reticle = document.getElementById('heroReticle');
  const video = document.getElementById('heroVideo');

  const eventsEl = document.getElementById('statEventsSec');
  const flowsEl = document.getElementById('statLiveFlows');
  const hopEl = document.getElementById('statHopP50');

  let rafId = null;
  let lastTick = 0;

  // Track hosted video state so fallback shows cleanly on error/blocked network
  let videoFailed = false;
  let videoFallbackTimer = null;

  function setVideoState(state) {
    if (hero) hero.dataset.videoState = state;
  }

  if (video) {
    setVideoState(video.readyState > 0 ? 'ready' : 'loading');

    const markReady = () => {
      if (videoFailed) return;
      clearTimeout(videoFallbackTimer);
      setVideoState(video.paused ? 'ready' : 'playing');
    };

    const markFallback = () => {
      videoFailed = true;
      clearTimeout(videoFallbackTimer);
      setVideoState('fallback');
    };

    video.addEventListener('loadedmetadata', markReady);
    video.addEventListener('loadeddata', markReady);
    video.addEventListener('canplay', markReady);
    video.addEventListener('playing', markReady);
    video.addEventListener('error', markFallback);

    videoFallbackTimer = setTimeout(() => {
      if (video.readyState === 0) {
        markFallback();
      }
    }, 4500);
  }

  // Pause hosted video when off-screen or when reduced motion is enabled
  function syncVideo(visible) {
    if (!video || videoFailed) return;
    if (reducedQuery.matches || !visible) {
      video.pause();
    } else {
      video.play().catch(() => {
        // Autoplay may be blocked; keep loaded poster/video frame or fallback visible
        if (video.readyState === 0) {
          setVideoState('fallback');
        }
      });
    }
  }

  if (video && 'IntersectionObserver' in window) {
    const vio = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => syncVideo(e.isIntersecting));
      },
      { threshold: 0.05 }
    );
    vio.observe(video);
  }

  // Pointer tracking for hero rings tilt + invert reticle
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (hero && isFinePointer) {
    hero.addEventListener('pointermove', (e) => {
      if (reducedQuery.matches) return;
      const rect = hero.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const ny = (e.clientY - rect.top) / Math.max(rect.height, 1);

      heroRings?.setPointer((nx - 0.5) * 1.4, (0.5 - ny) * 1.2);
      if (coords) {
        coords.textContent = `AX ${nx.toFixed(2)} · AY ${ny.toFixed(2)}`;
      }
      if (reticle) {
        const size = 263;
        reticle.style.transform = `translate3d(${e.clientX - size / 2}px, ${e.clientY - size / 2}px, 0)`;
        reticle.classList.add('active');
      }
    });

    hero.addEventListener('pointerleave', () => {
      heroRings?.setPointer(0, 0);
      reticle?.classList.remove('active');
      if (coords) coords.textContent = 'AX 0.68 · AY 0.50';
    });
  }

  // Resize listener for WebGL canvases
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      heroRings?.resize();
      bandRings?.resize();
      if (reducedQuery.matches) {
        heroRings?.render(0.4, 0, true);
        bandRings?.render(0.8, 0, true);
      }
    }, 120);
  });

  function renderOnce() {
    const heroScroll = Math.min(1, window.scrollY / Math.max(window.innerHeight, 1));
    heroRings?.render(0.4, reducedQuery.matches ? 0 : heroScroll, true);
    bandRings?.render(0.8, 0, true);
    orbit?.update(0, true);
    builder?.update(0, true);
  }

  function frame(now) {
    if (document.hidden || reducedQuery.matches) {
      rafId = null;
      return;
    }

    const t = now * 0.001;
    const heroScroll = Math.min(1.2, window.scrollY / Math.max(window.innerHeight, 1));

    // Scroll-scrubbed watermark drift (transform only, 60 fps)
    if (giant && heroScroll <= 1.2) {
      giant.style.transform = `translate3d(-50%, ${(heroScroll * 46).toFixed(1)}px, 0)`;
    }

    heroRings?.render(t, heroScroll);
    bandRings?.render(t + 1.8, 0);
    orbit?.update(t, false);
    builder?.update(t, false);

    // Subtle live telemetry update every ~1.4s
    if (now - lastTick > 1400) {
      lastTick = now;
      if (eventsEl) {
        const val = 18380 + Math.floor(Math.sin(t * 1.3) * 140 + Math.random() * 90);
        eventsEl.textContent = val.toLocaleString('en-US');
      }
      if (flowsEl) {
        const val = 3202 + Math.floor(Math.sin(t * 0.7) * 8 + Math.random() * 5);
        flowsEl.textContent = val.toLocaleString('en-US');
      }
      if (hopEl) {
        hopEl.textContent = String(40 + Math.floor(Math.random() * 3));
      }
    }

    rafId = requestAnimationFrame(frame);
  }

  function startOrStop() {
    if (reducedQuery.matches) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      syncVideo(false);
      if (giant) giant.style.transform = 'translateX(-50%)';
      reticle?.classList.remove('active');
      renderOnce();
      return;
    }

    if (!document.hidden && rafId === null) {
      rafId = requestAnimationFrame(frame);
    }
    syncVideo(true);
  }

  document.addEventListener('visibilitychange', startOrStop);
  reducedQuery.addEventListener('change', startOrStop);

  // Initial draw so hero is never blank
  renderOnce();
  startOrStop();
}
