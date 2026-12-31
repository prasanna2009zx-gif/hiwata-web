/**
 * Interactive SVG Orbit of 10 app nodes linked to three ring ports
 * (silver, blue, copper/accent). Supports hover, keyboard focus, mobile tap,
 * and ambient packet flow driven by the shared requestAnimationFrame loop.
 */

import { ORBIT_NODES, CONNECTORS, MESSAGES, getConnectorIconPaths } from './copy.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const CX = 300;
const CY = 300;
const NODE_RADIUS = 214;
const PORT_RADIUS = 160;

// Fixed anchor ports around the inner bus ring
const PORTS = {
  silver: { angle: 112, label: 'silver ring' },
  blue: { angle: -132, label: 'blue ring' },
  copper: { angle: -12, label: 'copper ring' }
};

const RING_COLORS = {
  silver: '#CBD3DC',
  blue: '#3C78D8',
  copper: '#E58A3A'
};

function el(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

function polar(angleDeg, radius) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: CX + Math.cos(rad) * radius,
    y: CY + Math.sin(rad) * radius
  };
}

function quadPath(p1, p2) {
  // Bend softly toward the center hub so links read as hand-drawn arcs
  const mx = (p1.x + p2.x) * 0.5;
  const my = (p1.y + p2.y) * 0.5;
  const cx = mx + (CX - mx) * 0.34;
  const cy = my + (CY - my) * 0.34;
  return {
    d: `M${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
    cx,
    cy
  };
}

function evalQuad(p1, c, p2, t) {
  const inv = 1 - t;
  return {
    x: inv * inv * p1.x + 2 * inv * t * c.x + t * t * p2.x,
    y: inv * inv * p1.y + 2 * inv * t * c.y + t * t * p2.y
  };
}

export function initOrbit() {
  const svg = document.getElementById('orbit');
  const linksG = document.getElementById('orbitLinks');
  const portsG = document.getElementById('orbitPorts');
  const packetsG = document.getElementById('orbitPackets');
  const nodesG = document.getElementById('orbitNodes');
  const readout = document.getElementById('orbitReadout');

  if (!svg || !linksG || !portsG || !packetsG || !nodesG) {
    return { update() {} };
  }

  const connectorById = new Map(CONNECTORS.map((c) => [c.id, c]));
  const portEls = {};
  const nodeItems = [];

  // Render the 3 inner bus ports
  Object.entries(PORTS).forEach(([key, port]) => {
    const pos = polar(port.angle, PORT_RADIUS);
    const g = el('g', { class: 'port', 'data-ring': key });
    g.appendChild(el('circle', {
      class: 'port-halo',
      'data-ring': key,
      cx: pos.x.toFixed(1),
      cy: pos.y.toFixed(1),
      r: 9
    }));
    g.appendChild(el('circle', {
      class: 'port-dot',
      'data-ring': key,
      cx: pos.x.toFixed(1),
      cy: pos.y.toFixed(1),
      r: 4.8
    }));
    portsG.appendChild(g);
    portEls[key] = { el: g, pos };
  });

  function setActive(item) {
    if (!item) {
      svg.removeAttribute('data-active');
      nodeItems.forEach((n) => {
        n.nodeEl.classList.remove('on');
        n.linkEl.classList.remove('on');
        n.baseEl.classList.remove('on');
      });
      Object.values(portEls).forEach((p) => p.el.classList.remove('on'));
      if (readout) {
        readout.textContent = MESSAGES.orbitIdle;
        readout.classList.remove('on');
      }
      return;
    }

    svg.setAttribute('data-active', item.data.id);
    nodeItems.forEach((n) => {
      const on = n === item;
      n.nodeEl.classList.toggle('on', on);
      n.linkEl.classList.toggle('on', on);
      n.baseEl.classList.toggle('on', on);
    });
    Object.entries(portEls).forEach(([k, p]) => {
      p.el.classList.toggle('on', k === item.data.ring);
    });
    if (readout) {
      readout.textContent = `${item.data.label} → ${item.data.ring} ring · ${item.data.stage} · ${item.data.rate} ev/s · ${item.data.latency} ms`;
      readout.classList.add('on');
    }
  }

  // Render the 10 app nodes, links, and packet dots
  ORBIT_NODES.forEach((data, i) => {
    const startPos = polar(data.angle, NODE_RADIUS);
    const portPos = portEls[data.ring].pos;
    const curve = quadPath(startPos, portPos);

    const baseEl = el('path', { class: 'link-base', d: curve.d });
    const linkEl = el('path', {
      class: 'link',
      'data-ring': data.ring,
      d: curve.d
    });
    linksG.appendChild(baseEl);
    linksG.appendChild(linkEl);

    const packetEl = el('circle', {
      class: 'pk',
      r: 2.4,
      fill: RING_COLORS[data.ring]
    });
    packetsG.appendChild(packetEl);

    const nodeEl = el('g', {
      class: 'node',
      tabindex: '0',
      role: 'button',
      'aria-label': `${data.label}: ${data.ring} ring, ${data.stage}, ${data.rate} events per second, ${data.latency} ms`,
      transform: `translate(${startPos.x.toFixed(1)}, ${startPos.y.toFixed(1)})`
    });

    // Generous 54px hit target for touch & pointer ease
    nodeEl.appendChild(el('circle', { class: 'node-hit', r: 27 }));
    nodeEl.appendChild(el('circle', { class: 'node-bg', r: 19 }));

    const iconGroup = el('g', {
      class: 'node-ico',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      transform: 'translate(-9, -9) scale(0.9)'
    });
    const connector = connectorById.get(data.id);
    if (connector) {
      iconGroup.innerHTML = getConnectorIconPaths(connector.icon);
    }
    nodeEl.appendChild(iconGroup);

    // Position label slightly outward when on bottom half so it stays clear
    const labelY = Math.sin((data.angle * Math.PI) / 180) < -0.55 ? -28 : 35;
    const labelEl = el('text', { class: 'lbl', y: labelY });
    labelEl.textContent = data.label;
    nodeEl.appendChild(labelEl);

    nodesG.appendChild(nodeEl);

    const item = {
      data,
      phase: i * 0.137,
      speed: 0.24 + (i % 3) * 0.06,
      p1: startPos,
      p2: portPos,
      c: { x: curve.cx, y: curve.cy },
      baseEl,
      linkEl,
      packetEl,
      nodeEl
    };

    nodeEl.addEventListener('mouseenter', () => setActive(item));
    nodeEl.addEventListener('mouseleave', () => setActive(null));
    nodeEl.addEventListener('focus', () => setActive(item));
    nodeEl.addEventListener('blur', () => setActive(null));
    nodeEl.addEventListener('click', (e) => {
      e.preventDefault();
      const alreadyOn = nodeEl.classList.contains('on');
      setActive(alreadyOn ? null : item);
    });

    nodeItems.push(item);
  });

  // Update ambient packet motion and subtle orbital drift
  function update(timeSec, reducedMotion = false) {
    for (let i = 0; i < nodeItems.length; i++) {
      const item = nodeItems[i];
      if (reducedMotion) {
        const mid = evalQuad(item.p1, item.c, item.p2, 0.45);
        item.packetEl.setAttribute('cx', mid.x.toFixed(1));
        item.packetEl.setAttribute('cy', mid.y.toFixed(1));
        continue;
      }

      const driftAngle = item.data.angle + Math.sin(timeSec * 0.25 + i * 0.9) * 1.6;
      const np = polar(driftAngle, NODE_RADIUS);
      const q = quadPath(np, item.p2);
      item.nodeEl.setAttribute('transform', `translate(${np.x.toFixed(1)}, ${np.y.toFixed(1)})`);
      item.baseEl.setAttribute('d', q.d);
      item.linkEl.setAttribute('d', q.d);

      const t = (timeSec * item.speed + item.phase) % 1;
      const pt = evalQuad(np, { x: q.cx, y: q.cy }, item.p2, t);
      item.packetEl.setAttribute('cx', pt.x.toFixed(1));
      item.packetEl.setAttribute('cy', pt.y.toFixed(1));
    }
  }

  // Place packets cleanly on first paint
  update(0, true);

  return { update };
}
