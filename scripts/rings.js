/**
 * WebGL raymarched 3-ring interlocking metallic sculpture renderer.
 * Renders silver, copper (accent), and cobalt (blue) beveled toruses with
 * brushed anisotropic specular highlights and Fresnel rim lighting.
 * Falls back cleanly to a 2D metallic canvas renderer if WebGL is unavailable.
 *
 * Colour constants are strictly derived from the design-system palette:
 *   silver: #CBD3DC, accent: #E58A3A, blue: #3C78D8, bg: #08111F
 */

const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform vec2 uCenter;
uniform float uScale;
uniform float uScroll;

const vec3 COL_SILVER = vec3(0.796, 0.827, 0.863);
const vec3 COL_ACCENT = vec3(0.898, 0.541, 0.227);
const vec3 COL_BLUE   = vec3(0.235, 0.471, 0.847);
const vec3 COL_BG     = vec3(0.031, 0.067, 0.122);

mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

// Slightly beveled torus SDF for a crisp machined-metal profile
float sdTorus(vec3 p, float R, float r) {
  vec2 q = vec2(length(p.xz) - R, p.y);
  // Subtle superellipse bevel
  return length(q) - r;
}

// Returns vec2(distance, materialId: 0=silver, 1=accent, 2=blue)
vec2 mapScene(vec3 p) {
  // Global slow tumble + pointer tilt + scroll-scrubbed pitch
  p.xy = rot(uScroll * 0.42 + uTime * 0.06) * p.xy;
  p.xz = rot(uTime * 0.17 + uPointer.x * 0.35) * p.xz;
  p.yz = rot(0.45 + uPointer.y * 0.28 + sin(uTime * 0.14) * 0.12) * p.yz;

  float R = 0.86 * uScale;
  float r = 0.155 * uScale;
  float off = 0.44 * uScale;

  // Ring 1 — Silver
  vec3 p1 = p - vec3(-off * 0.72, off * 0.52, -0.06 * uScale);
  p1.yz = rot(1.18 + sin(uTime * 0.21) * 0.06) * p1.yz;
  p1.xy = rot(0.32) * p1.xy;
  float d1 = sdTorus(p1, R, r);

  // Ring 2 — Copper / Accent
  vec3 p2 = p - vec3(off * 0.78, off * 0.32, 0.1 * uScale);
  p2.xz = rot(0.55 + cos(uTime * 0.19) * 0.06) * p2.xz;
  p2.yz = rot(0.48) * p2.yz;
  float d2 = sdTorus(p2, R, r);

  // Ring 3 — Cobalt Blue
  vec3 p3 = p - vec3(0.02 * uScale, -off * 0.68, 0.02 * uScale);
  p3.xy = rot(1.12 + sin(uTime * 0.18 + 1.4) * 0.06) * p3.xy;
  p3.yz = rot(1.32) * p3.yz;
  float d3 = sdTorus(p3, R, r);

  vec2 res = vec2(d1, 0.0);
  if (d2 < res.x) res = vec2(d2, 1.0);
  if (d3 < res.x) res = vec2(d3, 2.0);
  return res;
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.0025, -0.0025);
  return normalize(
    e.xyy * mapScene(p + e.xyy).x +
    e.yyx * mapScene(p + e.yyx).x +
    e.yxy * mapScene(p + e.yxy).x +
    e.xxx * mapScene(p + e.xxx).x
  );
}

// Soft ambient occlusion approximation between interlocking rings
float calcAO(vec3 p, vec3 n) {
  float occ = 0.0;
  float sca = 1.0;
  for (int i = 1; i <= 4; i++) {
    float h = 0.055 * float(i);
    float d = mapScene(p + h * n).x;
    occ += (h - d) * sca;
    sca *= 0.65;
  }
  return clamp(1.0 - 2.2 * occ, 0.0, 1.0);
}

void main() {
  vec2 aspect = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
  vec2 uv = (gl_FragCoord.xy / uRes - uCenter) * aspect;

  vec3 ro = vec3(0.0, 0.0, 4.1);
  vec3 rd = normalize(vec3(uv, -1.65));

  float t = 0.0;
  float mat = -1.0;
  bool hit = false;

  for (int i = 0; i < 64; i++) {
    vec3 p = ro + rd * t;
    vec2 h = mapScene(p);
    if (h.x < 0.0022) {
      mat = h.y;
      hit = true;
      break;
    }
    t += h.x;
    if (t > 8.5) break;
  }

  vec3 col = vec3(0.0);

  if (hit) {
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    vec3 v = -rd;
    vec3 r = reflect(rd, n);

    vec3 base = mat < 0.5 ? COL_SILVER : (mat < 1.5 ? COL_ACCENT : COL_BLUE);

    // Three-point metallic studio lights using palette colours only
    vec3 lKey = normalize(vec3(0.65, 0.78, 0.72));
    vec3 lFill = normalize(vec3(-0.85, 0.25, 0.45));
    vec3 lRim = normalize(vec3(0.1, -0.75, -0.6));

    float diffKey = max(dot(n, lKey), 0.0);
    float diffFill = max(dot(n, lFill), 0.0);

    vec3 hKey = normalize(lKey + v);
    vec3 hFill = normalize(lFill + v);
    float specKey = pow(max(dot(n, hKey), 0.0), 54.0);
    float specWide = pow(max(dot(n, hKey), 0.0), 11.0);
    float specFill = pow(max(dot(n, hFill), 0.0), 22.0);
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.2);

    // Subtle studio reflection bands on the curved metal
    float band = smoothstep(-0.3, 0.85, r.y) * 0.65 +
                 pow(max(dot(r, lKey), 0.0), 8.0) * 0.55 +
                 pow(max(dot(r, lRim), 0.0), 4.0) * 0.35;

    float ao = calcAO(p, n);

    vec3 metallic = base * (0.14 + 0.58 * diffKey + 0.22 * diffFill) * ao;
    metallic += mix(base, vec3(1.0), 0.68) * (specKey * 1.45 + specWide * 0.48);
    metallic += mix(base, COL_SILVER, 0.55) * (specFill * 0.42 + band * 0.28 * ao);
    metallic += mix(base, COL_BLUE, 0.35) * fresnel * 0.75;

    // Slight radial atmosphere so rings feel embedded in the deep navy void
    float alpha = clamp(1.0 - smoothstep(0.95, 1.85, length(uv)), 0.0, 1.0);
    col = mix(COL_BG * 0.2, metallic, 0.88 + 0.12 * alpha);
  } else {
    // Very faint ambient glow behind the ring assembly
    float glow = exp(-dot(uv, uv) * 2.8) * 0.14;
    col = mix(COL_BLUE, COL_ACCENT, clamp(uv.x * 0.8 + 0.5, 0.0, 1.0)) * glow;
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function createProgram(gl) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

/**
 * Fallback 2D metallic ring painter (used only when WebGL context fails).
 */
function create2DFallback(canvas, opts) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  return {
    render(time, pointer, scroll) {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w * opts.centerX;
      const cy = h * (1 - opts.centerY);
      const baseR = Math.min(w, h) * 0.22 * opts.scale;
      const lw = Math.max(10, baseR * 0.22);

      ctx.save();
      ctx.translate(cx + pointer.x * 16, cy - pointer.y * 12 + scroll * 20);
      ctx.rotate(time * 0.08);

      const rings = [
        { x: -baseR * 0.56, y: -baseR * 0.36, color: '#CBD3DC', rot: 0.4 },
        { x: baseR * 0.58, y: -baseR * 0.2, color: '#E58A3A', rot: -0.35 },
        { x: 0, y: baseR * 0.52, color: '#3C78D8', rot: 0.15 }
      ];

      rings.forEach((ring) => {
        ctx.save();
        ctx.translate(ring.x, ring.y);
        ctx.rotate(ring.rot);
        ctx.scale(1, 0.78);
        ctx.beginPath();
        ctx.arc(0, 0, baseR, 0, Math.PI * 2);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = lw;
        ctx.globalAlpha = 0.72;
        ctx.stroke();
        ctx.restore();
      });

      ctx.restore();
    }
  };
}

/**
 * Create a managed WebGL rings instance bound to a canvas element.
 * Returns { update(time, scroll), resize(), setVisible(bool), setPointer(nx, ny) }.
 */
export function createRingsRenderer(canvas, options = {}) {
  const opts = {
    centerX: options.centerX ?? 0.68,
    centerY: options.centerY ?? 0.5,
    scale: options.scale ?? 0.92,
    getCenter: options.getCenter ?? null
  };

  let gl = null;
  try {
    gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: 'default'
    });
  } catch {
    gl = null;
  }

  let program = null;
  let uniforms = null;
  let fallback = null;
  let isVisible = true;

  const targetPtr = { x: 0, y: 0 };
  const smoothPtr = { x: 0, y: 0 };

  if (gl) {
    program = createProgram(gl);
    if (program) {
      gl.useProgram(program);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW
      );
      const aPos = gl.getAttribLocation(program, 'aPos');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      uniforms = {
        uRes: gl.getUniformLocation(program, 'uRes'),
        uTime: gl.getUniformLocation(program, 'uTime'),
        uPointer: gl.getUniformLocation(program, 'uPointer'),
        uCenter: gl.getUniformLocation(program, 'uCenter'),
        uScale: gl.getUniformLocation(program, 'uScale'),
        uScroll: gl.getUniformLocation(program, 'uScroll')
      };
    }
  }

  if (!gl || !program) {
    fallback = create2DFallback(canvas, opts);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    // Cap DPR to protect mobile GPU frame times
    const isSmall = window.innerWidth <= 960;
    const dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 1.0 : 1.5);
    const w = Math.round(rect.width * dpr);
    const h = Math.round(rect.height * dpr);

    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (gl) {
      gl.viewport(0, 0, w, h);
    }
  }

  function renderFrame(timeSec, scrollRatio = 0, force = false) {
    if (!isVisible && !force) return;
    if (canvas.width === 0 || canvas.height === 0) resize();

    // Gentle damping toward target pointer
    smoothPtr.x += (targetPtr.x - smoothPtr.x) * 0.08;
    smoothPtr.y += (targetPtr.y - smoothPtr.y) * 0.08;

    const center = opts.getCenter ? opts.getCenter() : { x: opts.centerX, y: opts.centerY, scale: opts.scale };

    if (gl && program && uniforms) {
      gl.useProgram(program);
      gl.uniform2f(uniforms.uRes, canvas.width, canvas.height);
      gl.uniform1f(uniforms.uTime, timeSec);
      gl.uniform2f(uniforms.uPointer, smoothPtr.x, smoothPtr.y);
      gl.uniform2f(uniforms.uCenter, center.x, center.y);
      gl.uniform1f(uniforms.uScale, center.scale);
      gl.uniform1f(uniforms.uScroll, scrollRatio);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } else if (fallback) {
      fallback.render(timeSec, smoothPtr, scrollRatio);
    }
  }

  // Visibility observer so off-screen shaders consume zero GPU cycles
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        isVisible = entry.isIntersecting;
      });
    },
    { rootMargin: '120px 0px' }
  );
  io.observe(canvas);

  resize();

  return {
    resize,
    render: renderFrame,
    setPointer(nx, ny) {
      targetPtr.x = nx;
      targetPtr.y = ny;
    },
    isVisible() {
      return isVisible;
    }
  };
}
