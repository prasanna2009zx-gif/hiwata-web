/**
 * HIWATA — Rising Spark main entry point.
 * Initializes WebGL ring scenes, orbit SVG, builder widget, connectors directory,
 * reliability bars, pricing toggle, forms/modals, navigation, and motion loop.
 */

import { createRingsRenderer } from './rings.js';
import { initOrbit } from './orbit.js';
import { initBuilder } from './builder.js';
import { initConnectors } from './connectors.js';
import { initReliability } from './reliability.js';
import { initPricing } from './pricing.js';
import { initFormsAndModals } from './forms.js';
import { initNavigation, initReveals, initMotionLoop } from './motion.js';

function boot() {
  const nav = initNavigation();
  initReveals();

  const heroCanvas = document.getElementById('heroCanvas');
  const heroRings = heroCanvas
    ? createRingsRenderer(heroCanvas, {
        getCenter() {
          // Align sculpture behind orbit SVG on both desktop and mobile
          const isStacked = window.innerWidth <= 1100;
          return isStacked
            ? { x: 0.5, y: 0.72, scale: 0.64 }
            : { x: 0.73, y: 0.5, scale: 0.78 };
        }
      })
    : null;

  const bandCanvas = document.getElementById('bandCanvas');
  const bandRings = bandCanvas
    ? createRingsRenderer(bandCanvas, {
        centerX: 0.5,
        centerY: 0.5,
        scale: 1.05
      })
    : null;

  const orbit = initOrbit();
  const builder = initBuilder();
  initConnectors();
  initReliability();
  initPricing();
  initFormsAndModals(nav.closeDrawer);

  initMotionLoop({ heroRings, bandRings, orbit, builder });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
