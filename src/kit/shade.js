import * as T from 'three';

// Bakes soft contact shading into vertex colours. The model is turned into a
// coarse occupancy grid and every vertex looks around for nearby parts, so
// seams, trucks and the underframe sit in natural shadow in every viewer.
export const tones = new WeakMap();
const CELL = .06, EDGE = .7, PLAIN = new Set(['lens', 'glass', 'board', 'cavity', 'reflect']);

// Splits long edges so the shading can change along big flat sheets. The rule
// looks at the edge alone, so neighbouring triangles always split alike.
function subdivide(g) {
  const names = ['position', 'normal', 'uv'], data = names.map(n => Array.from(g.attributes[n].array)), sizes = names.map(n => g.attributes[n].itemSize), P = data[0], middle = new Map(), out = [], stack = [], max = EDGE * EDGE;
  const len = (a, b) => (P[a * 3] - P[b * 3]) ** 2 + (P[a * 3 + 1] - P[b * 3 + 1]) ** 2 + (P[a * 3 + 2] - P[b * 3 + 2]) ** 2;
  const split = (a, b) => { const key = a < b ? a * 4294967 + b : b * 4294967 + a; let m = middle.get(key); if (m === undefined) { m = P.length / 3; data.forEach((d, i) => { for (let k = 0; k < sizes[i]; k++) d.push((d[a * sizes[i] + k] + d[b * sizes[i] + k]) / 2); }); middle.set(key, m); } return m; };
  const index = g.index.array; for (let i = 0; i < index.length; i += 3) {
    stack.push(index[i], index[i + 1], index[i + 2]);
    while (stack.length) { const c = stack.pop(), b = stack.pop(), a = stack.pop(), ab = len(a, b), bc = len(b, c), ca = len(c, a), l = Math.max(ab, bc, ca); if (l <= max) { out.push(a, b, c); continue; } if (l === ab) { const m = split(a, b); stack.push(a, m, c, m, b, c); } else if (l === bc) { const m = split(b, c); stack.push(a, b, m, a, m, c); } else { const m = split(c, a); stack.push(a, b, m, m, b, c); } }
  }
  if (!middle.size) return; names.forEach((n, i) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(data[i]), sizes[i]))); const N = g.attributes.normal, v = new T.Vector3(); for (let i = 0; i < N.count; i++) { v.fromBufferAttribute(N, i).normalize(); N.setXYZ(i, v.x, v.y, v.z); }
  g.setIndex(new T.BufferAttribute(P.length / 3 < 65536 ? new Uint16Array(out) : new Uint32Array(out), 1));
}

// Gives the big sheets enough vertices to hold the shading. Runs once.
export function prepare(root) {
  const seen = new Set(), meshes = []; root.traverse(o => { if (o.isMesh) meshes.push(o); }); for (const m of meshes) if (!seen.has(m.geometry)) { seen.add(m.geometry); if (['body', 'frame', 'flat', 'cover', 'roof', 'deck', 'accent2', 'lining', 'boxA', 'boxB'].includes(m.userData.role)) subdivide(m.geometry); }
}

// The page bakes a new model in short turns, so taps are answered meanwhile.
// Work built inside `unshaded` still has to go through `shading`.
let later = false;
export function unshaded(fn) { later = true; try { return fn(); } finally { later = false; } }

// `slot` keeps one bake for the closed model and one for the exploded view.
export function shade(root, slot) { if (later) return; for (const _ of shading(root, slot)); }

export function* shading(root, slot = 'closed') {
  root.updateMatrixWorld(true); const seen = new Set(), meshes = []; root.traverse(o => { if (o.isMesh) meshes.push(o); });
  const box = new T.Box3().setFromObject(root).expandByScalar(.3), lo = box.min, nx = Math.ceil((box.max.x - lo.x) / CELL), ny = Math.ceil((box.max.y - lo.y) / CELL), nz = Math.ceil((box.max.z - lo.z) / CELL), grid = new Uint8Array(nx * ny * nz), e = new Float32Array(9);
  const read = (p, m, i, o) => { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; e[o] = (m[0] * x + m[4] * y + m[8] * z + m[12] - lo.x) / CELL; e[o + 1] = (m[1] * x + m[5] * y + m[9] * z + m[13] - lo.y) / CELL; e[o + 2] = (m[2] * x + m[6] * y + m[10] * z + m[14] - lo.z) / CELL; };
  for (const mesh of meshes) {
    yield; if (['glass', 'letter', 'mark', 'hoodmark', 'reflect'].includes(mesh.userData.role)) continue; const p = mesh.geometry.attributes.position.array, q = mesh.geometry.index.array, m = mesh.matrixWorld.elements;
    for (let i = 0; i < q.length; i += 3) {
      read(p, m, q[i], 0); read(p, m, q[i + 1], 3); read(p, m, q[i + 2], 6); const a = Math.hypot(e[3] - e[0], e[4] - e[1], e[5] - e[2]), b = Math.hypot(e[6] - e[0], e[7] - e[1], e[8] - e[2]), s = Math.ceil(a / .8) + 1, t = Math.ceil(b / .8) + 1;
      for (let u = 0; u <= s; u++) for (let v = 0; v <= t; v++) { const f = u / s, g = v / t; if (f + g > 1.001) break; const x = e[0] + (e[3] - e[0]) * f + (e[6] - e[0]) * g, y = e[1] + (e[4] - e[1]) * f + (e[7] - e[1]) * g, z = e[2] + (e[5] - e[2]) * f + (e[8] - e[2]) * g; grid[(z | 0) * nx * ny + (y | 0) * nx + (x | 0)] = 1; }
    }
  }
  const dirs = Array.from({ length: 22 }, (_, i) => { const y = 1 - 2 * (i + .5) / 22, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; }), steps = [1.6, 2.8, 4.6, 7.4, 12, 19], reach = [1, .92, .8, .6, .38, .2], ground = (-.2 - lo.y) / CELL, fills = [];
  for (const mesh of meshes) {
    const g = mesh.geometry; if (seen.has(g)) continue; seen.add(g); const p = g.attributes.position.array, n = g.attributes.normal.array, count = p.length / 3, colour = new Uint8Array(count * 3).fill(255); tones.has(g) || tones.set(g, {}); tones.get(g)[slot] = colour; if (slot === 'closed') g.setAttribute('color', new T.BufferAttribute(colour.slice(), 3, true)); fills.push([g, colour]); if (PLAIN.has(mesh.userData.role)) continue; const m = mesh.matrixWorld.elements;
    for (let i = 0; i < count; i++) {
      if (i % 2000 === 0) yield; read(p, m, i, 0); const a = n[i * 3], b = n[i * 3 + 1], c = n[i * 3 + 2], X = m[0] * a + m[4] * b + m[8] * c, Y = m[1] * a + m[5] * b + m[9] * c, Z = m[2] * a + m[6] * b + m[10] * c; let total = 0, blocked = 0;
      for (const d of dirs) { const w = d[0] * X + d[1] * Y + d[2] * Z; if (w < .12) continue; total += w; for (let s = 0; s < 6; s++) { const l = steps[s], x = e[0] + X * 1.1 + d[0] * l, y = e[1] + Y * 1.1 + d[1] * l, z = e[2] + Z * 1.1 + d[2] * l; if (y < ground) { blocked += w * .55; break; } if (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz) break; if (grid[(z | 0) * nx * ny + (y | 0) * nx + (x | 0)]) { blocked += w * reach[s]; break; } } }
      const open = 1 - blocked / (total || 1), value = Math.round(255 * (.16 + .84 * open ** 1.15)); colour[i * 3] = value; colour[i * 3 + 1] = value; colour[i * 3 + 2] = value;
    }
  }
  if (slot === 'closed') for (const [g, colour] of fills) g.attributes.color.array.set(colour);
}
