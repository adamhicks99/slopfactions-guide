/**
 * SlopFactions 3D Minecraft Cuboid Model Viewer (window.SlopViewer3D)
 * Zero-dependency WebGL 1.0 renderer with pixel-sharp NEAREST texture filtering,
 * procedural ground grid & contact shadow, orbit/zoom/touch controls, and an
 * automatic 2D Canvas software fallback.
 */
(function (global) {
  'use strict';

  const DEFAULT_YAW = 2.48;   // ~142 deg: dramatic 3/4 front-right hero angle for -Z-facing Minecraft models
  const DEFAULT_PITCH = 0.28; // ~16 deg elevation
  const MIN_PITCH = -0.85;
  const MAX_PITCH = 1.42;
  const MIN_ZOOM = 0.52;
  const MAX_ZOOM = 2.35;
  const SPIN_SPEED = 0.42;    // rad/sec
  const STYLE_ID = 'sf-viewer3d-styles';

  // In-memory caches so switching models across wiki tabs is instant
  const modelJsonCache = new Map();
  const imageCache = new Map();

  // ---------------------------------------------------------------------------
  // Scoped Styles (theme-aware via CSS custom properties with Obsidian Slate fallbacks)
  // ---------------------------------------------------------------------------

  function ensureStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
.sf-v3d-root {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 300px;
  overflow: hidden;
  border-radius: var(--radius-md, 10px);
  border: 1px solid var(--border-subtle, #262c38);
  background:
    radial-gradient(ellipse 75% 65% at 50% 45%,
      var(--v3d-glow, rgba(229, 169, 60, 0.06)) 0%,
      transparent 72%),
    var(--bg-surface, #13161c);
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
  font-family: var(--font-sans, Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
}
.sf-v3d-canvas {
  display: block;
  width: 100%;
  height: 100%;
  cursor: grab;
}
.sf-v3d-canvas.is-dragging {
  cursor: grabbing;
}
.sf-v3d-hud-top {
  position: absolute;
  top: 12px;
  left: 14px;
  right: 14px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  pointer-events: none;
}
.sf-v3d-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-width: 70%;
}
.sf-v3d-title {
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--text-primary, #e6edf3);
  line-height: 1.25;
}
.sf-v3d-subtitle {
  font-size: 0.75rem;
  color: var(--text-muted, #8b949e);
  font-family: var(--font-mono, "JetBrains Mono", ui-monospace, SFMono-Regular, monospace);
  line-height: 1.3;
}
.sf-v3d-badge {
  font-size: 0.68rem;
  font-family: var(--font-mono, "JetBrains Mono", ui-monospace, SFMono-Regular, monospace);
  color: var(--text-muted, #8b949e);
  background: var(--bg-elevated, rgba(26, 31, 40, 0.78));
  border: 1px solid var(--border-subtle, #262c38);
  padding: 3px 8px;
  border-radius: 999px;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  white-space: nowrap;
}
.sf-v3d-hud-bottom {
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  pointer-events: none;
}
.sf-v3d-hint {
  font-size: 0.7rem;
  font-family: var(--font-mono, "JetBrains Mono", ui-monospace, SFMono-Regular, monospace);
  color: var(--text-muted, #8b949e);
  opacity: 0.78;
}
.sf-v3d-controls {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px;
  border-radius: 8px;
  background: var(--bg-elevated, rgba(26, 31, 40, 0.85));
  border: 1px solid var(--border-subtle, #262c38);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  pointer-events: auto;
}
.sf-v3d-btn {
  appearance: none;
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-secondary, #c9d1d9);
  font-family: var(--font-mono, "JetBrains Mono", ui-monospace, SFMono-Regular, monospace);
  font-size: 0.72rem;
  font-weight: 500;
  line-height: 1;
  padding: 6px 8px;
  border-radius: 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;
}
.sf-v3d-btn:hover {
  background: var(--bg-hover, rgba(255, 255, 255, 0.07));
  color: var(--text-primary, #f0f6fc);
}
.sf-v3d-btn:focus-visible {
  outline: 2px solid var(--accent, #e5a93c);
  outline-offset: 1px;
}
.sf-v3d-btn.is-active {
  background: rgba(229, 169, 60, 0.14);
  border-color: rgba(229, 169, 60, 0.42);
  color: var(--accent, #e5a93c);
}
.sf-v3d-btn svg {
  width: 13px;
  height: 13px;
  display: block;
  flex-shrink: 0;
}
.sf-v3d-status {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  font-family: var(--font-mono, "JetBrains Mono", ui-monospace, SFMono-Regular, monospace);
  font-size: 0.78rem;
  color: var(--text-muted, #8b949e);
  transition: opacity 160ms ease;
}
.sf-v3d-status.is-hidden {
  opacity: 0;
}
.sf-v3d-status.is-error {
  color: var(--danger, #e05555);
}
@media (max-width: 560px) {
  .sf-v3d-hint { display: none; }
  .sf-v3d-badge { display: none; }
}
`;
    document.head.appendChild(style);
  }

  // ---------------------------------------------------------------------------
  // Matrix & Vector Math (Column-Major Float32Array for WebGL)
  // ---------------------------------------------------------------------------

  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad * 0.5);
    const nf = 1.0 / (near - far);
    const out = new Float32Array(16);
    out[0] = f / aspect;
    out[5] = f;
    out[10] = (far + near) * nf;
    out[11] = -1;
    out[14] = 2 * far * near * nf;
    return out;
  }

  function mat4LookAt(eye, target, up) {
    let zx = eye[0] - target[0];
    let zy = eye[1] - target[1];
    let zz = eye[2] - target[2];
    let len = Math.hypot(zx, zy, zz) || 1;
    zx /= len; zy /= len; zz /= len;

    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    len = Math.hypot(xx, xy, xz) || 1;
    xx /= len; xy /= len; xz /= len;

    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;

    const out = new Float32Array(16);
    out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
    out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
    out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
    out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
    out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
    out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
    out[15] = 1;
    return out;
  }

  function mat4Multiply(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      const b0 = b[c * 4];
      const b1 = b[c * 4 + 1];
      const b2 = b[c * 4 + 2];
      const b3 = b[c * 4 + 3];
      out[c * 4]     = a[0] * b0 + a[4] * b1 + a[8]  * b2 + a[12] * b3;
      out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9]  * b2 + a[13] * b3;
      out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
      out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
    }
    return out;
  }

  // ---------------------------------------------------------------------------
  // Minecraft Model Parsing & Geometry Builder
  // ---------------------------------------------------------------------------

  function rotatePoint(pt, rot) {
    if (!rot || !rot.angle) return pt;
    const ox = rot.origin ? rot.origin[0] : 8;
    const oy = rot.origin ? rot.origin[1] : 8;
    const oz = rot.origin ? rot.origin[2] : 8;
    const rad = (rot.angle * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    let x = pt[0] - ox;
    let y = pt[1] - oy;
    let z = pt[2] - oz;

    let rx = x, ry = y, rz = z;
    if (rot.axis === 'x') {
      ry = y * c - z * s;
      rz = y * s + z * c;
    } else if (rot.axis === 'y') {
      rx = x * c + z * s;
      rz = -x * s + z * c;
    } else if (rot.axis === 'z') {
      rx = x * c - y * s;
      ry = x * s + y * c;
    }

    if (rot.rescale) {
      const scale = 1.0 / Math.max(Math.abs(c), Math.abs(s));
      if (rot.axis !== 'x') rx *= scale;
      if (rot.axis !== 'y') ry *= scale;
      if (rot.axis !== 'z') rz *= scale;
    }
    return [rx + ox, ry + oy, rz + oz];
  }

  function rotateNormal(n, rot) {
    if (!rot || !rot.angle) return n;
    const rad = (rot.angle * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    const [x, y, z] = n;
    if (rot.axis === 'x') return [x, y * c - z * s, y * s + z * c];
    if (rot.axis === 'y') return [x * c + z * s, y, -x * s + z * c];
    if (rot.axis === 'z') return [x * c - y * s, x * s + y * c, z];
    return n;
  }

  function resolveTextureKey(model, ref) {
    const textures = model.textures || {};
    let current = ref || '#0';
    let guard = 0;
    while (typeof current === 'string' && current.startsWith('#') && guard < 8) {
      const key = current.slice(1);
      if (!(key in textures)) return null;
      current = textures[key];
      guard++;
    }
    return typeof current === 'string' ? current : null;
  }

  function resolveTextureUrl(rawRef, textureBaseUrl) {
    if (!rawRef) return null;
    if (/^https?:\/\//i.test(rawRef) || rawRef.startsWith('/') || rawRef.startsWith('data:')) {
      return rawRef;
    }
    let rel = rawRef.includes(':') ? rawRef.split(':').slice(1).join(':') : rawRef;
    rel = rel.replace(/^\/+/, '');
    if (!rel.endsWith('.png')) rel += '.png';

    const base = (textureBaseUrl || 'assets/textures/').replace(/\/+$/, '');
    // Avoid duplicating "item/item/" if caller passed "assets/textures/item/"
    if (base.endsWith('/item') && rel.startsWith('item/')) {
      return base + '/' + rel.slice(5);
    }
    return base + '/' + rel;
  }

  function getFaceCorners(faceName, from, to) {
    const [x1, y1, z1] = from;
    const [x2, y2, z2] = to;
    // Ordered [TL, BL, BR, TR] facing outward (CCW winding)
    switch (faceName) {
      case 'north': // -Z
        return {
          verts: [[x2, y2, z1], [x2, y1, z1], [x1, y1, z1], [x1, y2, z1]],
          normal: [0, 0, -1],
          defaultUv: [16 - x2, 16 - y2, 16 - x1, 16 - y1]
        };
      case 'south': // +Z
        return {
          verts: [[x1, y2, z2], [x1, y1, z2], [x2, y1, z2], [x2, y2, z2]],
          normal: [0, 0, 1],
          defaultUv: [x1, 16 - y2, x2, 16 - y1]
        };
      case 'east': // +X
        return {
          verts: [[x2, y2, z2], [x2, y1, z2], [x2, y1, z1], [x2, y2, z1]],
          normal: [1, 0, 0],
          defaultUv: [16 - z2, 16 - y2, 16 - z1, 16 - y1]
        };
      case 'west': // -X
        return {
          verts: [[x1, y2, z1], [x1, y1, z1], [x1, y1, z2], [x1, y2, z2]],
          normal: [-1, 0, 0],
          defaultUv: [z1, 16 - y2, z2, 16 - y1]
        };
      case 'up': // +Y
        return {
          verts: [[x1, y2, z1], [x1, y2, z2], [x2, y2, z2], [x2, y2, z1]],
          normal: [0, 1, 0],
          defaultUv: [x1, z1, x2, z2]
        };
      case 'down': // -Y
        return {
          verts: [[x1, y1, z2], [x1, y1, z1], [x2, y1, z1], [x2, y1, z2]],
          normal: [0, -1, 0],
          defaultUv: [x1, 16 - z2, x2, 16 - z1]
        };
      default:
        return null;
    }
  }

  function buildUvCorners(uv, faceRotation) {
    // Minecraft UVs are in [0, 16] with v=0 at top of image.
    // Inset slightly inside texel bounds to prevent edge bleeding across atlas tiles.
    let u1 = uv[0] / 16;
    let v1 = uv[1] / 16;
    let u2 = uv[2] / 16;
    let v2 = uv[3] / 16;
    const eps = 0.0005;
    if (u2 > u1) { u1 += eps; u2 -= eps; } else if (u1 > u2) { u1 -= eps; u2 += eps; }
    if (v2 > v1) { v1 += eps; v2 -= eps; } else if (v1 > v2) { v1 -= eps; v2 += eps; }

    let coords = [
      [u1, v1], // TL
      [u1, v2], // BL
      [u2, v2], // BR
      [u2, v1]  // TR
    ];
    const steps = ((faceRotation || 0) / 90) & 3;
    if (steps > 0) {
      coords = coords.slice(steps).concat(coords.slice(0, steps));
    }
    return coords;
  }

  function buildModelGeometry(model, textureBaseUrl) {
    const elements = Array.isArray(model.elements) ? model.elements : [];
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

    // First pass: collect rotated quads and compute tight bounding box
    const rawQuads = [];
    for (let i = 0; i < elements.length; i++) {
      const el = elements[i];
      if (!el || !el.from || !el.to || !el.faces) continue;
      const from = el.from;
      const to = el.to;
      const rot = el.rotation || null;

      const faceNames = Object.keys(el.faces);
      for (let f = 0; f < faceNames.length; f++) {
        const faceName = faceNames[f];
        const faceDef = el.faces[faceName];
        if (!faceDef) continue;
        const geom = getFaceCorners(faceName, from, to);
        if (!geom) continue;

        const verts = geom.verts.map((v) => rotatePoint(v, rot));
        const normal = rotateNormal(geom.normal, rot);
        const nLen = Math.hypot(normal[0], normal[1], normal[2]) || 1;
        normal[0] /= nLen; normal[1] /= nLen; normal[2] /= nLen;

        for (let k = 0; k < 4; k++) {
          const v = verts[k];
          if (v[0] < minX) minX = v[0];
          if (v[1] < minY) minY = v[1];
          if (v[2] < minZ) minZ = v[2];
          if (v[0] > maxX) maxX = v[0];
          if (v[1] > maxY) maxY = v[1];
          if (v[2] > maxZ) maxZ = v[2];
        }

        const uvArr = Array.isArray(faceDef.uv) && faceDef.uv.length === 4
          ? faceDef.uv
          : geom.defaultUv;
        const uvs = buildUvCorners(uvArr, faceDef.rotation);
        const rawTexRef = resolveTextureKey(model, faceDef.texture);
        const texUrl = resolveTextureUrl(rawTexRef, textureBaseUrl) || '__fallback__';

        rawQuads.push({
          verts,
          normal,
          uvs,
          uvRaw: uvArr,
          texUrl
        });
      }
    }

    if (rawQuads.length === 0) {
      minX = -8; maxX = 8; minY = 0; maxY = 16; minZ = -8; maxZ = 8;
    }

    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    const sizeX = Math.max(maxX - minX, 1);
    const sizeY = Math.max(maxY - minY, 1);
    const sizeZ = Math.max(maxZ - minZ, 1);

    // Center vertices around (0, 0, 0) and compute bounding radius
    let radius = 0;
    const groupsByTex = new Map();

    for (let i = 0; i < rawQuads.length; i++) {
      const q = rawQuads[i];
      for (let k = 0; k < 4; k++) {
        q.verts[k][0] -= cx;
        q.verts[k][1] -= cy;
        q.verts[k][2] -= cz;
        const d = Math.hypot(q.verts[k][0], q.verts[k][1], q.verts[k][2]);
        if (d > radius) radius = d;
      }
      if (!groupsByTex.has(q.texUrl)) groupsByTex.set(q.texUrl, []);
      groupsByTex.get(q.texUrl).push(q);
    }

    // Build interleaved vertex arrays per texture: [px, py, pz, nx, ny, nz, u, v] (8 floats/vert)
    const batches = [];
    groupsByTex.forEach((quads, texUrl) => {
      const data = new Float32Array(quads.length * 6 * 8);
      let offset = 0;
      const triOrder = [0, 1, 2, 0, 2, 3];
      for (let i = 0; i < quads.length; i++) {
        const q = quads[i];
        const [nx, ny, nz] = q.normal;
        for (let t = 0; t < 6; t++) {
          const idx = triOrder[t];
          const v = q.verts[idx];
          const uv = q.uvs[idx];
          data[offset++] = v[0];
          data[offset++] = v[1];
          data[offset++] = v[2];
          data[offset++] = nx;
          data[offset++] = ny;
          data[offset++] = nz;
          data[offset++] = uv[0];
          data[offset++] = uv[1];
        }
      }
      batches.push({ texUrl, data, vertexCount: quads.length * 6, quads });
    });

    // Ground plane sits flush beneath grounded models (minY=0) and below hovering models (e.g. Pterodactyl minY=4)
    const groundY = Math.min(0, minY) - cy - 0.06;

    return {
      elementCount: elements.length,
      batches,
      quads: rawQuads,
      radius: Math.max(radius, 8),
      size: [sizeX, sizeY, sizeZ],
      groundY
    };
  }

  // ---------------------------------------------------------------------------
  // Procedural Fallback Texture & UV Color Sampling
  // ---------------------------------------------------------------------------

  function createFallbackTexturePixels() {
    // 16x16 subtle 4x4 tiled metallic-slate placeholder so geometry is immediately legible before PNG loads
    const pixels = new Uint8Array(16 * 16 * 4);
    const tilePalette = [
      [148, 156, 168], [122, 130, 142], [96, 104, 116], [134, 146, 162],
      [78, 84, 94],    [164, 172, 182], [108, 116, 128], [186, 192, 198],
      [176, 146, 98],  [162, 92, 92],   [152, 160, 170], [138, 146, 158],
      [88, 94, 106],   [142, 150, 160], [128, 136, 148], [156, 164, 174]
    ];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const tx = (x >> 2) & 3;
        const ty = (y >> 2) & 3;
        const base = tilePalette[ty * 4 + tx];
        const shade = ((x + y) & 1) === 0 ? 6 : -6;
        const i = (y * 16 + x) * 4;
        pixels[i]     = Math.max(0, Math.min(255, base[0] + shade));
        pixels[i + 1] = Math.max(0, Math.min(255, base[1] + shade));
        pixels[i + 2] = Math.max(0, Math.min(255, base[2] + shade));
        pixels[i + 3] = 255;
      }
    }
    return pixels;
  }

  function extractImagePixels(img) {
    try {
      const w = img.naturalWidth || img.width || 16;
      const h = img.naturalHeight || img.height || 16;
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      return { width: w, height: h, data: ctx.getImageData(0, 0, w, h).data };
    } catch (_) {
      return null;
    }
  }

  function sampleUvAverageColor(pixelData, uvRaw) {
    if (!pixelData) return [142, 150, 162];
    const { width, height, data } = pixelData;
    const x1 = Math.max(0, Math.min(width - 1, Math.floor((Math.min(uvRaw[0], uvRaw[2]) / 16) * width)));
    const x2 = Math.max(x1 + 1, Math.min(width, Math.ceil((Math.max(uvRaw[0], uvRaw[2]) / 16) * width)));
    const y1 = Math.max(0, Math.min(height - 1, Math.floor((Math.min(uvRaw[1], uvRaw[3]) / 16) * height)));
    const y2 = Math.max(y1 + 1, Math.min(height, Math.ceil((Math.max(uvRaw[1], uvRaw[3]) / 16) * height)));

    let r = 0, g = 0, b = 0, count = 0;
    for (let y = y1; y < y2; y++) {
      for (let x = x1; x < x2; x++) {
        const idx = (y * width + x) * 4;
        if (data[idx + 3] > 20) {
          r += data[idx];
          g += data[idx + 1];
          b += data[idx + 2];
          count++;
        }
      }
    }
    if (count === 0) return [142, 150, 162];
    return [r / count, g / count, b / count];
  }

  // ---------------------------------------------------------------------------
  // Asset Loading with Caching
  // ---------------------------------------------------------------------------

  function loadModelJson(url) {
    if (modelJsonCache.has(url)) {
      return Promise.resolve(modelJsonCache.get(url));
    }
    return fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status + ' loading ' + url);
        return res.json();
      })
      .then((json) => {
        modelJsonCache.set(url, json);
        return json;
      });
  }

  function loadTextureImage(url) {
    if (imageCache.has(url)) {
      return imageCache.get(url);
    }
    const promise = new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve({ img, pixels: extractImagePixels(img) });
      img.onerror = () => resolve({ img: null, pixels: null });
      img.src = url;
    });
    imageCache.set(url, promise);
    return promise;
  }

  // ---------------------------------------------------------------------------
  // WebGL 1.0 Renderer
  // ---------------------------------------------------------------------------

  const MODEL_VS = `
attribute vec3 aPos;
attribute vec3 aNormal;
attribute vec2 aUv;
uniform mat4 uMvp;
varying vec3 vNormal;
varying vec2 vUv;
void main() {
  vNormal = aNormal;
  vUv = aUv;
  gl_Position = uMvp * vec4(aPos, 1.0);
}
`;

  const MODEL_FS = `
precision mediump float;
varying vec3 vNormal;
varying vec2 vUv;
uniform sampler2D uTex;
void main() {
  vec4 tex = texture2D(uTex, vUv);
  if (tex.a < 0.1) discard;
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;

  // Crisp Minecraft-style directional + hemisphere shading
  vec3 keyDir = normalize(vec3(0.45, 0.82, -0.52));
  vec3 fillDir = normalize(vec3(-0.6, 0.35, 0.72));
  float keyLight = max(dot(n, keyDir), 0.0);
  float fillLight = max(dot(n, fillDir), 0.0);
  float hemi = n.y * 0.5 + 0.5;

  float shade = mix(0.56, 0.80, hemi) + keyLight * 0.28 + fillLight * 0.11;
  shade = clamp(shade, 0.50, 1.12);

  vec3 warmTint = vec3(1.02, 1.00, 0.97);
  vec3 coolTint = vec3(0.95, 0.98, 1.03);
  vec3 tint = mix(coolTint, warmTint, keyLight);

  gl_FragColor = vec4(tex.rgb * shade * tint, tex.a);
}
`;

  const GROUND_VS = `
attribute vec3 aPos;
attribute vec2 aLocal;
uniform mat4 uMvp;
varying vec2 vLocal;
void main() {
  vLocal = aLocal;
  gl_Position = uMvp * vec4(aPos, 1.0);
}
`;

  const GROUND_FS = `
precision mediump float;
varying vec2 vLocal;
uniform float uGridHalf;
uniform float uGridStep;
uniform vec2 uShadowRadii;
uniform vec3 uGridColor;
uniform vec3 uShadowColor;
uniform float uShadowStrength;
void main() {
  float dist = length(vLocal);
  float radialFade = 1.0 - smoothstep(uGridHalf * 0.22, uGridHalf * 0.96, dist);

  // Analytic anti-aliased grid lines (zero WebGL extensions required)
  vec2 cell = abs(fract(vLocal / uGridStep + 0.5) - 0.5) * uGridStep;
  float lineDist = min(cell.x, cell.y);
  float lineAlpha = (1.0 - smoothstep(0.06, 0.24, lineDist)) * radialFade * 0.28;

  // Subtle center crosshairs
  float axisDist = min(abs(vLocal.x), abs(vLocal.y));
  float axisAlpha = (1.0 - smoothstep(0.08, 0.28, axisDist)) * radialFade * 0.18;

  // Soft elliptical contact shadow under the model footprint
  vec2 sr = max(uShadowRadii, vec2(4.0));
  float shadowDist = length(vLocal / sr);
  float shadowAlpha = (1.0 - smoothstep(0.25, 1.18, shadowDist)) * uShadowStrength;

  float totalGrid = max(lineAlpha, axisAlpha);
  float outAlpha = max(totalGrid, shadowAlpha);
  if (outAlpha < 0.004) discard;

  vec3 col = mix(uGridColor, uShadowColor, shadowAlpha / max(outAlpha, 0.0001));
  gl_FragColor = vec4(col, outAlpha);
}
`;

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return null;
    }
    return prog;
  }

  function isLightTheme() {
    if (typeof document === 'undefined') return false;
    const root = document.documentElement;
    if (root.getAttribute('data-theme') === 'light') return true;
    if (document.body && document.body.classList.contains('theme-light')) return true;
    return false;
  }

  function createWebGLBackend(canvas) {
    const attrs = { alpha: true, antialias: true, depth: true, premultipliedAlpha: false };
    const gl = canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs);
    if (!gl) return null;

    let modelProg = null;
    let groundProg = null;
    let modelLocs = null;
    let groundLocs = null;
    let fallbackTex = null;
    let groundBuf = null;
    let gpuBatches = [];
    const gpuTextures = new Map();

    function initPrograms() {
      modelProg = createProgram(gl, MODEL_VS, MODEL_FS);
      groundProg = createProgram(gl, GROUND_VS, GROUND_FS);
      if (!modelProg || !groundProg) return false;

      modelLocs = {
        aPos: gl.getAttribLocation(modelProg, 'aPos'),
        aNormal: gl.getAttribLocation(modelProg, 'aNormal'),
        aUv: gl.getAttribLocation(modelProg, 'aUv'),
        uMvp: gl.getUniformLocation(modelProg, 'uMvp'),
        uTex: gl.getUniformLocation(modelProg, 'uTex')
      };
      groundLocs = {
        aPos: gl.getAttribLocation(groundProg, 'aPos'),
        aLocal: gl.getAttribLocation(groundProg, 'aLocal'),
        uMvp: gl.getUniformLocation(groundProg, 'uMvp'),
        uGridHalf: gl.getUniformLocation(groundProg, 'uGridHalf'),
        uGridStep: gl.getUniformLocation(groundProg, 'uGridStep'),
        uShadowRadii: gl.getUniformLocation(groundProg, 'uShadowRadii'),
        uGridColor: gl.getUniformLocation(groundProg, 'uGridColor'),
        uShadowColor: gl.getUniformLocation(groundProg, 'uShadowColor'),
        uShadowStrength: gl.getUniformLocation(groundProg, 'uShadowStrength')
      };

      fallbackTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, fallbackTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 16, 16, 0, gl.RGBA, gl.UNSIGNED_BYTE, createFallbackTexturePixels());

      groundBuf = gl.createBuffer();
      return true;
    }

    if (!initPrograms()) return null;

    function clearModelBuffers() {
      for (let i = 0; i < gpuBatches.length; i++) {
        gl.deleteBuffer(gpuBatches[i].vbo);
      }
      gpuBatches = [];
    }

    function uploadModel(geom) {
      clearModelBuffers();
      if (!geom) return;

      for (let i = 0; i < geom.batches.length; i++) {
        const b = geom.batches[i];
        const vbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, b.data, gl.STATIC_DRAW);
        gpuBatches.push({
          vbo,
          texUrl: b.texUrl,
          vertexCount: b.vertexCount
        });
      }

      const h = geom.radius * 2.5;
      const y = geom.groundY;
      // 2 triangles: [px, py, pz, lx, lz]
      const gVerts = new Float32Array([
        -h, y, -h,  -h, -h,
        -h, y,  h,  -h,  h,
         h, y,  h,   h,  h,
        -h, y, -h,  -h, -h,
         h, y,  h,   h,  h,
         h, y, -h,   h, -h
      ]);
      gl.bindBuffer(gl.ARRAY_BUFFER, groundBuf);
      gl.bufferData(gl.ARRAY_BUFFER, gVerts, gl.STATIC_DRAW);
    }

    function setTextureImage(texUrl, img) {
      if (!img) return;
      let tex = gpuTextures.get(texUrl);
      if (!tex) {
        tex = gl.createTexture();
        gpuTextures.set(texUrl, tex);
      }
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    }

    function render(geom, mvp) {
      if (gl.isContextLost()) return;
      const w = canvas.width;
      const h = canvas.height;
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (!geom) return;

      // 1. Opaque Minecraft cuboid model
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.disable(gl.CULL_FACE);

      gl.useProgram(modelProg);
      gl.uniformMatrix4fv(modelLocs.uMvp, false, mvp);
      gl.uniform1i(modelLocs.uTex, 0);
      gl.activeTexture(gl.TEXTURE0);

      const stride = 8 * 4;
      for (let i = 0; i < gpuBatches.length; i++) {
        const b = gpuBatches[i];
        const tex = gpuTextures.get(b.texUrl) || fallbackTex;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.bindBuffer(gl.ARRAY_BUFFER, b.vbo);

        gl.enableVertexAttribArray(modelLocs.aPos);
        gl.vertexAttribPointer(modelLocs.aPos, 3, gl.FLOAT, false, stride, 0);
        gl.enableVertexAttribArray(modelLocs.aNormal);
        gl.vertexAttribPointer(modelLocs.aNormal, 3, gl.FLOAT, false, stride, 12);
        gl.enableVertexAttribArray(modelLocs.aUv);
        gl.vertexAttribPointer(modelLocs.aUv, 2, gl.FLOAT, false, stride, 24);

        gl.drawArrays(gl.TRIANGLES, 0, b.vertexCount);
      }

      // 2. Ground grid & soft contact shadow plane
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);

      gl.useProgram(groundProg);
      gl.uniformMatrix4fv(groundLocs.uMvp, false, mvp);
      gl.uniform1f(groundLocs.uGridHalf, geom.radius * 2.5);
      gl.uniform1f(groundLocs.uGridStep, 4.0);
      gl.uniform2f(groundLocs.uShadowRadii, geom.size[0] * 0.62, geom.size[2] * 0.62);

      const light = isLightTheme();
      if (light) {
        gl.uniform3f(groundLocs.uGridColor, 0.25, 0.22, 0.18);
        gl.uniform3f(groundLocs.uShadowColor, 0.12, 0.10, 0.08);
        gl.uniform1f(groundLocs.uShadowStrength, 0.22);
      } else {
        gl.uniform3f(groundLocs.uGridColor, 0.62, 0.68, 0.78);
        gl.uniform3f(groundLocs.uShadowColor, 0.02, 0.03, 0.05);
        gl.uniform1f(groundLocs.uShadowStrength, 0.52);
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, groundBuf);
      gl.enableVertexAttribArray(groundLocs.aPos);
      gl.vertexAttribPointer(groundLocs.aPos, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(groundLocs.aLocal);
      gl.vertexAttribPointer(groundLocs.aLocal, 2, gl.FLOAT, false, 20, 12);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.depthMask(true);
    }

    function restore(geom, loadedTextures) {
      gpuTextures.clear();
      gpuBatches = [];
      if (!initPrograms()) return;
      if (geom) uploadModel(geom);
      loadedTextures.forEach((entry, url) => {
        if (entry && entry.img) setTextureImage(url, entry.img);
      });
    }

    function destroy() {
      clearModelBuffers();
      gpuTextures.forEach((tex) => gl.deleteTexture(tex));
      gpuTextures.clear();
      if (fallbackTex) gl.deleteTexture(fallbackTex);
      if (groundBuf) gl.deleteBuffer(groundBuf);
      if (modelProg) gl.deleteProgram(modelProg);
      if (groundProg) gl.deleteProgram(groundProg);
    }

    return { type: 'webgl', uploadModel, setTextureImage, render, restore, destroy };
  }

  // ---------------------------------------------------------------------------
  // 2D Canvas Software Fallback (if WebGL is unavailable)
  // ---------------------------------------------------------------------------

  function createCanvas2DBackend(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const texPixels = new Map();

    function projectPoint(pt, mvp, w, h) {
      const x = pt[0], y = pt[1], z = pt[2];
      const cx = mvp[0] * x + mvp[4] * y + mvp[8]  * z + mvp[12];
      const cy = mvp[1] * x + mvp[5] * y + mvp[9]  * z + mvp[13];
      const cz = mvp[2] * x + mvp[6] * y + mvp[10] * z + mvp[14];
      const cw = mvp[3] * x + mvp[7] * y + mvp[11] * z + mvp[15];
      if (cw <= 0.01) return null;
      const invW = 1 / cw;
      return [
        (cx * invW * 0.5 + 0.5) * w,
        (0.5 - cy * invW * 0.5) * h,
        cz * invW
      ];
    }

    function render(geom, mvp) {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      if (!geom) return;

      const light = isLightTheme();
      // Subtle ground ellipse
      const center = projectPoint([0, geom.groundY, 0], mvp, w, h);
      if (center) {
        const rx = w * 0.24;
        const ry = h * 0.08;
        const grad = ctx.createRadialGradient(center[0], center[1], 2, center[0], center[1], rx);
        grad.addColorStop(0, light ? 'rgba(30,24,18,0.22)' : 'rgba(0,0,0,0.45)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.translate(center[0], center[1]);
        ctx.scale(1, ry / Math.max(rx, 1));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const drawList = [];
      const keyDir = [0.43, 0.78, -0.45];
      for (let i = 0; i < geom.quads.length; i++) {
        const q = geom.quads[i];
        const p0 = projectPoint(q.verts[0], mvp, w, h);
        const p1 = projectPoint(q.verts[1], mvp, w, h);
        const p2 = projectPoint(q.verts[2], mvp, w, h);
        const p3 = projectPoint(q.verts[3], mvp, w, h);
        if (!p0 || !p1 || !p2 || !p3) continue;

        const depth = (p0[2] + p1[2] + p2[2] + p3[2]) * 0.25;
        const n = q.normal;
        const keyLight = Math.max(0, n[0] * keyDir[0] + n[1] * keyDir[1] + n[2] * keyDir[2]);
        const hemi = n[1] * 0.5 + 0.5;
        const shade = Math.max(0.5, Math.min(1.12, (0.56 + hemi * 0.24) + keyLight * 0.30));

        const baseRgb = sampleUvAverageColor(texPixels.get(q.texUrl), q.uvRaw);
        const r = Math.min(255, Math.round(baseRgb[0] * shade));
        const g = Math.min(255, Math.round(baseRgb[1] * shade));
        const b = Math.min(255, Math.round(baseRgb[2] * shade));

        drawList.push({ p0, p1, p2, p3, depth, color: 'rgb(' + r + ',' + g + ',' + b + ')' });
      }

      drawList.sort((a, b) => b.depth - a.depth);
      ctx.lineWidth = 0.75;
      ctx.lineJoin = 'round';
      for (let i = 0; i < drawList.length; i++) {
        const d = drawList[i];
        ctx.beginPath();
        ctx.moveTo(d.p0[0], d.p0[1]);
        ctx.lineTo(d.p1[0], d.p1[1]);
        ctx.lineTo(d.p2[0], d.p2[1]);
        ctx.lineTo(d.p3[0], d.p3[1]);
        ctx.closePath();
        ctx.fillStyle = d.color;
        ctx.fill();
        ctx.strokeStyle = d.color;
        ctx.stroke();
      }
    }

    return {
      type: '2d',
      uploadModel: function () {},
      setTextureImage: function (texUrl, _img, pixels) {
        if (pixels) texPixels.set(texUrl, pixels);
      },
      render,
      restore: function () {},
      destroy: function () { texPixels.clear(); }
    };
  }

  // ---------------------------------------------------------------------------
  // SVG Icons (zero emojis, crisp 1px stroke)
  // ---------------------------------------------------------------------------

  const ICONS = {
    plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M8 3.5v9M3.5 8h9"/></svg>',
    minus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3.5 8h9"/></svg>',
    spin: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 8a5 5 0 1 1-1.35-3.42"/><path d="M13 3v2.5h-2.5"/></svg>',
    reset: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8a5 5 0 1 0 1.4-3.47L3 6"/><path d="M3 3v3h3"/></svg>'
  };

  // ---------------------------------------------------------------------------
  // Public Mount Implementation
  // ---------------------------------------------------------------------------

  function mount(containerEl, options) {
    if (!containerEl) {
      throw new Error('SlopViewer3D.mount requires a valid container element');
    }
    ensureStyles();

    const opts = options || {};
    let textureBaseUrl = opts.textureBaseUrl || 'assets/textures/';
    let defaultYaw = Number.isFinite(opts.initialYaw) ? opts.initialYaw : DEFAULT_YAW;
    let defaultPitch = Number.isFinite(opts.initialPitch) ? opts.initialPitch : DEFAULT_PITCH;

    // Camera state with smooth damping
    let yaw = defaultYaw;
    let pitch = defaultPitch;
    let targetYaw = defaultYaw;
    let targetPitch = defaultPitch;
    let zoom = 1.0;
    let targetZoom = 1.0;
    let autoRotate = opts.autoRotate !== undefined ? Boolean(opts.autoRotate) : true;

    let destroyed = false;
    let rafId = 0;
    let lastTime = 0;
    let loadToken = 0;
    let currentGeom = null;
    const loadedTextures = new Map();

    // Build DOM
    containerEl.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'sf-v3d-root';

    const canvas = document.createElement('canvas');
    canvas.className = 'sf-v3d-canvas';
    canvas.setAttribute('aria-label', opts.title ? ('Interactive 3D model: ' + opts.title) : 'Interactive 3D Minecraft model');
    root.appendChild(canvas);

    const statusEl = document.createElement('div');
    statusEl.className = 'sf-v3d-status';
    statusEl.textContent = 'Loading 3D model...';
    root.appendChild(statusEl);

    const hudTop = document.createElement('div');
    hudTop.className = 'sf-v3d-hud-top';
    const titleWrap = document.createElement('div');
    titleWrap.className = 'sf-v3d-title-wrap';
    const titleEl = document.createElement('div');
    titleEl.className = 'sf-v3d-title';
    const subtitleEl = document.createElement('div');
    subtitleEl.className = 'sf-v3d-subtitle';
    titleWrap.appendChild(titleEl);
    titleWrap.appendChild(subtitleEl);

    const badgeEl = document.createElement('div');
    badgeEl.className = 'sf-v3d-badge';
    badgeEl.textContent = '3D MODEL';

    hudTop.appendChild(titleWrap);
    hudTop.appendChild(badgeEl);
    root.appendChild(hudTop);

    const hudBottom = document.createElement('div');
    hudBottom.className = 'sf-v3d-hud-bottom';

    const hintEl = document.createElement('div');
    hintEl.className = 'sf-v3d-hint';
    hintEl.textContent = 'Drag to orbit · Scroll to zoom';

    const controlsEl = document.createElement('div');
    controlsEl.className = 'sf-v3d-controls';

    const btnZoomIn = document.createElement('button');
    btnZoomIn.type = 'button';
    btnZoomIn.className = 'sf-v3d-btn';
    btnZoomIn.title = 'Zoom in';
    btnZoomIn.setAttribute('aria-label', 'Zoom in');
    btnZoomIn.innerHTML = ICONS.plus;

    const btnZoomOut = document.createElement('button');
    btnZoomOut.type = 'button';
    btnZoomOut.className = 'sf-v3d-btn';
    btnZoomOut.title = 'Zoom out';
    btnZoomOut.setAttribute('aria-label', 'Zoom out');
    btnZoomOut.innerHTML = ICONS.minus;

    const btnSpin = document.createElement('button');
    btnSpin.type = 'button';
    btnSpin.className = 'sf-v3d-btn' + (autoRotate ? ' is-active' : '');
    btnSpin.title = 'Toggle auto-spin';
    btnSpin.setAttribute('aria-pressed', String(autoRotate));
    btnSpin.innerHTML = ICONS.spin + '<span>Spin</span>';

    const btnReset = document.createElement('button');
    btnReset.type = 'button';
    btnReset.className = 'sf-v3d-btn';
    btnReset.title = 'Reset camera view';
    btnReset.innerHTML = ICONS.reset + '<span>Reset</span>';

    controlsEl.appendChild(btnZoomIn);
    controlsEl.appendChild(btnZoomOut);
    controlsEl.appendChild(btnSpin);
    controlsEl.appendChild(btnReset);

    hudBottom.appendChild(hintEl);
    hudBottom.appendChild(controlsEl);
    root.appendChild(hudBottom);
    containerEl.appendChild(root);

    function updateHeader(title, subtitle) {
      titleEl.textContent = title || '';
      subtitleEl.textContent = subtitle || '';
      titleWrap.style.display = (title || subtitle) ? 'flex' : 'none';
      if (title) canvas.setAttribute('aria-label', 'Interactive 3D model: ' + title);
    }
    updateHeader(opts.title, opts.subtitle);

    // Initialize WebGL backend with automatic 2D fallback
    const backend = createWebGLBackend(canvas) || createCanvas2DBackend(canvas);
    if (!backend) {
      statusEl.textContent = 'Canvas rendering unavailable';
      statusEl.classList.add('is-error');
    }

    // Resize handling (HiDPI aware)
    function resizeCanvas() {
      if (destroyed) return;
      const rect = root.getBoundingClientRect();
      const cssW = Math.max(1, Math.round(rect.width));
      const cssH = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      const nextW = Math.round(cssW * dpr);
      const nextH = Math.round(cssH * dpr);
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
    }
    resizeCanvas();

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(resizeCanvas);
      resizeObserver.observe(root);
    } else {
      global.addEventListener('resize', resizeCanvas);
    }

    // Pointer & Touch Interaction (orbit + pinch zoom)
    const activePointers = new Map();
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let lastPinchDist = 0;

    function getPinchDistance() {
      const pts = Array.from(activePointers.values());
      if (pts.length < 2) return 0;
      return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }

    function onPointerDown(e) {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      }
      if (activePointers.size === 1) {
        isDragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        canvas.classList.add('is-dragging');
      } else if (activePointers.size === 2) {
        isDragging = false;
        lastPinchDist = getPinchDistance();
      }
    }

    function onPointerMove(e) {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 2) {
        const dist = getPinchDistance();
        if (lastPinchDist > 0 && dist > 0) {
          const factor = lastPinchDist / dist;
          targetZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, targetZoom * factor));
        }
        lastPinchDist = dist;
        return;
      }

      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      targetYaw -= dx * 0.0085;
      targetPitch = Math.max(MIN_PITCH, Math.min(MAX_PITCH, targetPitch + dy * 0.0075));
    }

    function onPointerUp(e) {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) lastPinchDist = 0;
      if (activePointers.size === 1) {
        const rem = Array.from(activePointers.values())[0];
        lastX = rem.x;
        lastY = rem.y;
        isDragging = true;
      } else if (activePointers.size === 0) {
        isDragging = false;
        canvas.classList.remove('is-dragging');
      }
    }

    function onWheel(e) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 1.1 : 0.91;
      targetZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, targetZoom * delta));
    }

    function onContextLost(e) {
      e.preventDefault();
    }

    function onContextRestored() {
      if (backend && backend.restore) {
        backend.restore(currentGeom, loadedTextures);
      }
    }

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    // Control buttons
    function zoomBy(factor) {
      targetZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, targetZoom * factor));
    }

    function resetView() {
      targetYaw = defaultYaw;
      targetPitch = defaultPitch;
      targetZoom = 1.0;
    }

    function toggleSpin(forceState) {
      autoRotate = typeof forceState === 'boolean' ? forceState : !autoRotate;
      btnSpin.classList.toggle('is-active', autoRotate);
      btnSpin.setAttribute('aria-pressed', String(autoRotate));
      return autoRotate;
    }

    const onZoomInClick = () => zoomBy(0.82);
    const onZoomOutClick = () => zoomBy(1.22);
    const onSpinClick = () => toggleSpin();
    const onResetClick = () => resetView();

    btnZoomIn.addEventListener('click', onZoomInClick);
    btnZoomOut.addEventListener('click', onZoomOutClick);
    btnSpin.addEventListener('click', onSpinClick);
    btnReset.addEventListener('click', onResetClick);

    // Model loading
    function loadModel(modelUrl, modelOpts) {
      if (destroyed || !modelUrl) return Promise.resolve();
      const token = ++loadToken;

      if (modelOpts && typeof modelOpts === 'object') {
        if (modelOpts.textureBaseUrl) textureBaseUrl = modelOpts.textureBaseUrl;
        if (modelOpts.title !== undefined || modelOpts.subtitle !== undefined) {
          updateHeader(
            modelOpts.title !== undefined ? modelOpts.title : titleEl.textContent,
            modelOpts.subtitle !== undefined ? modelOpts.subtitle : subtitleEl.textContent
          );
        }
        if (Number.isFinite(modelOpts.initialYaw)) {
          defaultYaw = modelOpts.initialYaw;
          targetYaw = defaultYaw;
        }
        if (Number.isFinite(modelOpts.initialPitch)) {
          defaultPitch = modelOpts.initialPitch;
          targetPitch = defaultPitch;
        }
      }

      statusEl.classList.remove('is-hidden', 'is-error');
      statusEl.textContent = 'Loading 3D model...';

      return loadModelJson(modelUrl)
        .then((json) => {
          if (destroyed || token !== loadToken) return;
          const geom = buildModelGeometry(json, textureBaseUrl);
          currentGeom = geom;
          if (backend) backend.uploadModel(geom);

          badgeEl.textContent = geom.elementCount + ' cuboids';
          statusEl.classList.add('is-hidden');

          // Load all referenced textures asynchronously (fallback texture renders immediately)
          const urls = new Set();
          for (let i = 0; i < geom.batches.length; i++) {
            const u = geom.batches[i].texUrl;
            if (u && u !== '__fallback__') urls.add(u);
          }
          urls.forEach((url) => {
            loadTextureImage(url).then((result) => {
              if (destroyed || !result) return;
              loadedTextures.set(url, result);
              if (backend && result.img) {
                backend.setTextureImage(url, result.img, result.pixels);
              }
            });
          });
        })
        .catch((err) => {
          if (destroyed || token !== loadToken) return;
          statusEl.textContent = 'Model unavailable';
          statusEl.classList.remove('is-hidden');
          statusEl.classList.add('is-error');
          if (typeof console !== 'undefined' && console.warn) {
            console.warn('[SlopViewer3D]', err);
          }
        });
    }

    // Animation loop
    function frame(now) {
      if (destroyed) return;
      rafId = global.requestAnimationFrame(frame);

      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.1) : 0.016;
      lastTime = now;

      if (autoRotate && !isDragging && activePointers.size === 0) {
        targetYaw += SPIN_SPEED * dt;
      }

      // Smooth exponential damping
      const damp = 1 - Math.exp(-12 * dt);
      yaw += (targetYaw - yaw) * damp;
      pitch += (targetPitch - pitch) * damp;
      zoom += (targetZoom - zoom) * damp;

      if (backend && currentGeom && canvas.width > 0 && canvas.height > 0) {
        const aspect = canvas.width / canvas.height;
        const fov = (36 * Math.PI) / 180;
        // Frame the bounding sphere comfortably on both wide and narrow viewports
        const minHalfFov = aspect < 1 ? Math.atan(Math.tan(fov * 0.5) * aspect) : fov * 0.5;
        const baseDist = (currentGeom.radius / Math.sin(minHalfFov)) * 1.12;
        const dist = baseDist * zoom;

        const cosP = Math.cos(pitch);
        const eye = [
          Math.sin(yaw) * cosP * dist,
          Math.sin(pitch) * dist,
          Math.cos(yaw) * cosP * dist
        ];
        const proj = mat4Perspective(fov, aspect, Math.max(0.5, dist * 0.05), dist * 8);
        const view = mat4LookAt(eye, [0, 0, 0], [0, 1, 0]);
        const mvp = mat4Multiply(proj, view);
        backend.render(currentGeom, mvp);
      }
    }

    rafId = global.requestAnimationFrame(frame);
    if (opts.modelUrl) {
      loadModel(opts.modelUrl);
    } else {
      statusEl.classList.add('is-hidden');
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      loadToken++;
      if (rafId) global.cancelAnimationFrame(rafId);
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      } else {
        global.removeEventListener('resize', resizeCanvas);
      }
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      btnZoomIn.removeEventListener('click', onZoomInClick);
      btnZoomOut.removeEventListener('click', onZoomOutClick);
      btnSpin.removeEventListener('click', onSpinClick);
      btnReset.removeEventListener('click', onResetClick);
      if (backend) backend.destroy();
      loadedTextures.clear();
      currentGeom = null;
      containerEl.innerHTML = '';
    }

    return {
      loadModel,
      destroy,
      resetView,
      toggleSpin
    };
  }

  global.SlopViewer3D = { mount };
})(typeof window !== 'undefined' ? window : globalThis);
