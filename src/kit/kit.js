import * as T from 'three';
import { mergeGeometries, toCreasedNormals, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { Font } from 'three/addons/loaders/FontLoader.js';
import face from './archivo-bold.js';
import artwork from './ns-logo.js';
import { prepare, shade } from './shade.js';

// Units are metres at full size. +Z is the front, +Y is up and Y = 0 is the
// top of the rail, so every exported model lines up on the same track.
export const ft = (feet, inches = 0) => (feet * 12 + inches) * 0.0254;
export const range = n => Array.from({ length: n }, (_, i) => i);
export const spread = (n, a, b) => n === 1 ? [(a + b) / 2] : range(n).map(i => a + (b - a) * i / (n - 1));

const V = a => a.isVector3 ? a : new T.Vector3(...a);
const UP = new T.Vector3(0, 1, 0), FORE = new T.Vector3(0, 0, 1);
const font = new Font(face);
const LOGO = { width: 75.8 };
const TILE = 4; // metres covered by one repeat of the weathering texture

function planarUV(g) {
  const p = g.attributes.position.array, n = g.attributes.normal.array, count = p.length / 3;
  const uv = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const a = i * 3, x = Math.abs(n[a]), y = Math.abs(n[a + 1]), z = Math.abs(n[a + 2]);
    // V follows height on walls, so rain streaks always run downwards.
    const [s, t] = y > x && y > z ? [2, 0] : x >= z ? [2, 1] : [0, 1];
    uv[i * 2] = p[a + s] / TILE; uv[i * 2 + 1] = p[a + t] / TILE;
  }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
}

function flipWinding(g) {
  const index = g.index.array;
  for (let i = 0; i < index.length; i += 3) { const t = index[i + 1]; index[i + 1] = index[i + 2]; index[i + 2] = t; }
}

function sequence(n) { const a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i; return new T.BufferAttribute(a, 1); }

// Box with softened edges. Bevel strips blend between the face normals, which
// reads as a small radius and costs only 24 vertices.
function bevelBox(w, h, l, c) {
  const half = [w / 2, h / 2, l / 2], position = [], normal = [], index = [], id = {};
  for (let axis = 0; axis < 3; axis++) for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    const s = [x, y, z], n = [0, 0, 0]; n[axis] = s[axis];
    id[axis + ':' + s] = position.length / 3;
    position.push(...s.map((v, i) => v * (half[i] - (i === axis ? 0 : c)))); normal.push(...n);
  }
  const a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), out = new T.Vector3();
  const tri = (i, j, k) => {
    a.fromArray(position, i * 3); b.fromArray(position, j * 3); d.fromArray(position, k * 3);
    out.copy(a).add(b).add(d);
    if (b.sub(a).cross(d.sub(a)).dot(out) < 0) index.push(i, k, j); else index.push(i, j, k);
  };
  const quad = (i, j, k, m) => { tri(i, j, k); tri(i, k, m); };
  for (let axis = 0; axis < 3; axis++) {
    const [u, v] = [0, 1, 2].filter(i => i !== axis);
    for (const s of [-1, 1]) {
      const at = (p, q) => { const o = []; o[axis] = s; o[u] = p; o[v] = q; return id[axis + ':' + o]; };
      quad(at(-1, -1), at(1, -1), at(1, 1), at(-1, 1));
    }
    for (const p of [-1, 1]) for (const q of [-1, 1]) {
      const at = (face, e) => { const o = []; o[axis] = e; o[u] = p; o[v] = q; return id[face + ':' + o]; };
      quad(at(u, -1), at(u, 1), at(v, 1), at(v, -1));
    }
  }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri(...[0, 1, 2].map(i => id[i + ':' + [x, y, z]]));
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3)); g.setIndex(index);
  return g;
}

// Replaces the corners of a polyline with arcs.
export function rounded(points, radius, steps = 4) {
  const p = points.map(V), out = [p[0]];
  for (let i = 1; i < p.length - 1; i++) {
    const u = p[i - 1].clone().sub(p[i]), v = p[i + 1].clone().sub(p[i]);
    const r = Math.min(radius, u.length() * .45, v.length() * .45);
    const a = p[i].clone().addScaledVector(u.normalize(), r), b = p[i].clone().addScaledVector(v.normalize(), r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      out.push(a.clone().multiplyScalar((1 - t) ** 2).addScaledVector(p[i], 2 * t * (1 - t)).addScaledVector(b, t * t));
    }
  }
  out.push(p.at(-1)); return out;
}

// Same idea for closed 2D outlines, for cast and pressed shapes.
export function soften(points, radius, steps = 3) {
  const n = points.length, out = [];
  points.forEach((q, i) => {
    const a = points[(i + n - 1) % n], b = points[(i + 1) % n], r0 = q[2] ?? radius;
    if (!r0) { out.push([q[0], q[1]]); return; }
    const u = [a[0] - q[0], a[1] - q[1]], v = [b[0] - q[0], b[1] - q[1]], lu = Math.hypot(...u), lv = Math.hypot(...v);
    const r = Math.min(r0, lu * .48, lv * .48), s = [q[0] + u[0] / lu * r, q[1] + u[1] / lu * r], e = [q[0] + v[0] / lv * r, q[1] + v[1] / lv * r];
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, m = (1 - t) ** 2, o = 2 * t * (1 - t);
      out.push([m * s[0] + o * q[0] + t * t * e[0], m * s[1] + o * q[1] + t * t * e[1]]);
    }
  });
  return out;
}

export const mirrorOutline = half => [...half, ...half.filter(([x]) => Math.abs(x) > 1e-6).reverse().map(([x, y, r]) => [-x, y, r])];

export class Kit {
  constructor(materials) {
    this.materials = materials; this.frame = new T.Matrix4();
    this.ends_ = ['front', 'rear']; this.root = new T.Group(); this.current = this.open(this.root);
  }
  open(group) { return { group, batches: new Map(), parts: new Map(), route: null }; }
  // Assemblies for the exploded view. Everything added after `into` lands in a
  // child group called `name` that travels by `shift` metres when the model
  // opens. A name ending in * splits into left and right halves, one ending in
  // ^ into front and rear, each moving its own way. A function can sort pieces
  // by their centre, size and role instead.
  into(name, shift) { this.current.route = typeof name === 'function' ? name : () => [name, shift]; }
  part(name, shift, fn) { const { current } = this, saved = current.route; this.into(name, shift); fn(); current.route = saved; }
  assembly(name, [x, y, z], c) {
    const { current } = this, side = name.endsWith('*') && Math.abs(c.x) > .02 ? Math.sign(c.x) : 0, end = name.endsWith('^') ? Math.sign(c.z) || 1 : 0;
    const full = name.replace(/[*^]$/, '') + (side ? side > 0 ? '_left' : '_right' : end ? '_' + this.ends_[end > 0 ? 0 : 1] : '');
    if (!current.parts.has(full)) { const group = new T.Group(); group.name = full; group.userData.shift = [name.endsWith('*') ? x * side : x, y, end ? z * end : z]; current.group.add(group); current.parts.set(full, { group, batches: new Map() }); }
    return current.parts.get(full).batches;
  }
  // A named node with its own pivot. Its parts are baked relative to it.
  node(name, p, fn, r = [0, 0, 0]) {
    const group = new T.Group(); group.name = name; group.position.set(...p); group.rotation.set(...r);
    this.current.group.add(group);
    const saved = this.current, frame = this.frame;
    this.current = this.open(group); this.frame = new T.Matrix4();
    fn(group); this.close(); this.current = saved; this.frame = frame;
    return group;
  }
  // Repeats a finished node. Geometry is shared, so files stay small.
  copy(source, name, p, r = [0, 0, 0]) {
    const group = source.clone(true); group.name = name; group.position.set(...p); group.rotation.set(...r);
    this.current.group.add(group); return group;
  }
  close() {
    for (const { group, batches } of [this.current, ...this.current.parts.values()]) for (const [role, parts] of batches) {
      const merged = mergeGeometries(parts); parts.forEach(g => g.dispose());
      const count = merged.attributes.position.count;
      if (count < 65536) merged.setIndex(new T.BufferAttribute(new Uint16Array(merged.index.array), 1));
      const material = this.materials[role]; if (!material) throw new Error('Unknown material: ' + role);
      const mesh = new T.Mesh(merged, material); mesh.name = (group.name || 'Body') + '_' + role; mesh.userData.role = role;
      group.add(mesh);
    }
    this.current.batches.clear(); this.current.parts.clear();
  }
  finish(name) { this.root.name = name; this.close(); prepare(this.root); shade(this.root); return this.root; }

  at({ p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] }, fn) {
    const saved = this.frame.clone();
    this.frame.multiply(new T.Matrix4().compose(V(p), new T.Quaternion().setFromEuler(new T.Euler(...r)), V(s)));
    fn(); this.frame.copy(saved);
  }
  sides(fn) { for (const s of [1, -1]) this.at({ s: [s, 1, 1] }, () => fn(s)); }
  ends(fn) { for (const s of [1, -1]) this.at({ r: [0, s > 0 ? 0 : Math.PI, 0] }, () => fn(s)); }
  corners(fn) { this.ends(e => this.sides(s => fn(e, s))); }

  add(role, g, matrix, { uv = false } = {}) {
    if (!g.index) g.setIndex(sequence(g.attributes.position.count));
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', ...(uv ? ['uv'] : [])].includes(name)) g.deleteAttribute(name);
    const full = matrix ? this.frame.clone().multiply(matrix) : this.frame;
    g.applyMatrix4(full); if (full.determinant() < 0) flipWinding(g);
    if (!uv) planarUV(g);
    if (!(g.index.array instanceof Uint32Array)) g.setIndex(new T.BufferAttribute(new Uint32Array(g.index.array), 1));
    let { batches } = this.current; const { route } = this.current;
    if (route) { g.computeBoundingBox(); const c = g.boundingBox.getCenter(new T.Vector3()); batches = this.assembly(...route(c, g.boundingBox.getSize(new T.Vector3()), role), c); }
    if (!batches.has(role)) batches.set(role, []);
    batches.get(role).push(g);
  }
  matrix(p, r) { return new T.Matrix4().compose(V(p), new T.Quaternion().setFromEuler(new T.Euler(...(r ?? [0, 0, 0]))), new T.Vector3(1, 1, 1)); }

  box(role, p, [w, h, l], { r, bevel = .012 } = {}) {
    const c = Math.min(bevel, Math.min(w, h, l) * .3);
    this.add(role, c > .0015 ? bevelBox(w, h, l, c) : new T.BoxGeometry(w, h, l), this.matrix(p, r));
  }
  // Straight round bar from a to b.
  bar(role, a, b, r0, { r1 = r0, n = 10, open = false } = {}) {
    const A = V(a), B = V(b), d = B.clone().sub(A), l = d.length(); if (l < 1e-6) return;
    const g = new T.CylinderGeometry(r1, r0, l, n, 1, open), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6.28 * r0 / TILE, uv.getY(i) * l / TILE);
    this.add(role, g, new T.Matrix4().compose(A.lerp(B, .5), new T.Quaternion().setFromUnitVectors(UP, d.divideScalar(l)), new T.Vector3(1, 1, 1)), { uv: true });
  }
  // Bent tube through points, for handrails, hoses and piping.
  pipe(role, points, r, { n = 8, bend = .06, steps = 3 } = {}) {
    const path = bend ? rounded(points, bend, steps) : points.map(V), position = [], normal = [], uv = [], index = [];
    const tangent = i => path[Math.min(path.length - 1, i + 1)].clone().sub(path[Math.max(0, i - 1)]).normalize();
    let t = tangent(0), side = Math.abs(t.y) > .9 ? new T.Vector3(1, 0, 0) : UP.clone(), along = 0;
    side = side.cross(t).normalize();
    path.forEach((p, i) => {
      t = tangent(i); side.addScaledVector(t, -side.dot(t)).normalize();
      const other = t.clone().cross(side); if (i) along += p.distanceTo(path[i - 1]);
      for (let j = 0; j <= n; j++) {
        const a = j / n * Math.PI * 2, d = side.clone().multiplyScalar(Math.cos(a)).addScaledVector(other, Math.sin(a));
        position.push(p.x + d.x * r, p.y + d.y * r, p.z + d.z * r); normal.push(d.x, d.y, d.z); uv.push(j / n * r, along / TILE);
        if (i && j) { const q = i * (n + 1) + j, o = q - n - 1; index.push(o - 1, o, q, o - 1, q, q - 1); }
      }
    });
    for (const [ring, sign] of [[0, -1], [path.length - 1, 1]]) {
      const base = position.length / 3, d = tangent(ring).multiplyScalar(sign);
      for (let j = 0; j < n; j++) { const q = (ring * (n + 1) + j) * 3; position.push(position[q], position[q + 1], position[q + 2]); normal.push(d.x, d.y, d.z); uv.push(0, 0); }
      for (let j = 1; j < n - 1; j++) index.push(...(sign > 0 ? [base, base + j, base + j + 1] : [base, base + j + 1, base + j]));
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(position, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(index); this.add(role, g, null, { uv: true });
  }
  coil(role, a, b, radius, wire, turns = 5, n = 12) {
    const A = V(a), d = V(b).clone().sub(A), q = new T.Quaternion().setFromUnitVectors(UP, d.clone().normalize()), l = d.length();
    this.pipe(role, range(turns * n + 1).map(i => new T.Vector3(Math.cos(i / n * 6.2832) * radius, i / (turns * n) * l, Math.sin(i / n * 6.2832) * radius).applyQuaternion(q).add(A)), wire, { n: 5, bend: 0 });
  }
  // Revolved profile [[radius, height], …]. Corners sharper than 35° stay crisp.
  lathe(role, profile, p = [0, 0, 0], axis = [0, 1, 0], n = 32) {
    const position = [], normal = [], uv = [], index = [];
    const dir = profile.slice(1).map((b, i) => { const a = profile[i], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [y / l, -x / l]; });
    let base = 0, run = 0;
    dir.forEach((d, s) => {
      const near = o => o && o[0] * d[0] + o[1] * d[1] > .82 ? [o[0] + d[0], o[1] + d[1]] : d;
      const seg = [[profile[s], near(dir[s - 1])], [profile[s + 1], near(dir[s + 1])]];
      const len = Math.hypot(profile[s + 1][0] - profile[s][0], profile[s + 1][1] - profile[s][1]);
      seg.forEach(([[r, y], m], e) => {
        const l = Math.hypot(...m);
        for (let j = 0; j <= n; j++) {
          const a = j / n * Math.PI * 2, c = Math.cos(a), k = Math.sin(a);
          position.push(c * r, y, k * r); normal.push(c * m[0] / l, m[1] / l, k * m[0] / l); uv.push(j / n * r * 1.6, (run + e * len) / TILE);
          if (e && j) { const q = base + n + 1 + j, o = base + j; index.push(o - 1, q, o, o - 1, q - 1, q); }
        }
      });
      base += 2 * (n + 1); run += len;
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(position, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(index);
    this.add(role, g, new T.Matrix4().compose(V(p), new T.Quaternion().setFromUnitVectors(UP, V(axis).clone().normalize()), new T.Vector3(1, 1, 1)), { uv: true });
  }
  // Outline [[a, b], …] pushed along an axis. plane 'z' draws in X/Y, plane
  // 'x' draws in Z/Y and plane 'y' draws in X/Z.
  extrude(role, outline, from, to, { plane = 'z', bevel = .01, holes = [], crease = .6 } = {}) {
    const flip = plane === 'x' ? -1 : 1, shape = new T.Shape(outline.map(([a, b]) => new T.Vector2(a * flip, b)));
    for (const hole of holes) shape.holes.push(new T.Path(hole.map(([a, b]) => new T.Vector2(a * flip, b))));
    const lo = Math.min(from, to), depth = Math.abs(to - from), c = Math.min(bevel, depth * .4);
    let g = new T.ExtrudeGeometry(shape, { depth: depth - 2 * c, bevelEnabled: c > 0, bevelThickness: c, bevelSize: c, bevelOffset: -c, bevelSegments: 1, curveSegments: 1, steps: 1 });
    g.translate(0, 0, lo + c); g.deleteAttribute('uv');
    g = mergeVertices(toCreasedNormals(g, crease), 1e-4);
    const m = new T.Matrix4();
    if (plane === 'x') m.makeRotationY(Math.PI / 2);
    if (plane === 'y') m.makeRotationX(Math.PI / 2).multiply(new T.Matrix4().makeScale(1, 1, -1));
    this.add(role, g, m);
  }
  // Hull through cross sections, each a list of [x, y, z] with equal length.
  loft(role, rings, { caps = [true, true], crease = .5, closed = true } = {}) {
    const n = rings[0].length, position = [], tri = (...p) => p.forEach(q => position.push(...q));
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < (closed ? n : n - 1); j++) {
      const a = rings[i][j], b = rings[i][(j + 1) % n], c = rings[i + 1][(j + 1) % n], d = rings[i + 1][j]; tri(a, b, c); tri(a, c, d);
    }
    for (const [k, on] of [[0, caps[0]], [rings.length - 1, caps[1]]]) if (on) {
      const o = [0, 1, 2].map(i => rings[k].reduce((s, q) => s + q[i], 0) / n);
      for (let j = 0; j < n; j++) { const a = rings[k][j], b = rings[k][(j + 1) % n]; if (k) tri(a, b, o); else tri(b, a, o); }
    }
    let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(position, 3));
    // Rings may be listed either way round: point the faces away from the centre.
    g.computeBoundingBox(); const mid = g.boundingBox.getCenter(new T.Vector3()), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(); let sum = 0;
    for (let i = 0; i < position.length; i += 9) { a.fromArray(position, i); b.fromArray(position, i + 3).sub(a); c.fromArray(position, i + 6).sub(a); sum += b.cross(c).dot(a.sub(mid)); }
    if (sum < 0) for (let i = 0; i < position.length; i += 9) for (let k = 0; k < 3; k++) { const p = g.attributes.position.array, t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t; }
    g = mergeVertices(toCreasedNormals(g, crease), 1e-4); this.add(role, g);
  }
  // Flat polygon in space, seen from the side given by the point order.
  patch(role, points, { double = false } = {}) {
    const p = points.map(V), n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize(), index = [];
    for (let i = 1; i < p.length - 1; i++) index.push(0, i, i + 1);
    const make = (sign) => {
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p.flatMap(q => q.toArray()), 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(p.flatMap(() => n.clone().multiplyScalar(sign).toArray()), 3)); g.setIndex([...index]);
      if (sign < 0) flipWinding(g); this.add(role, g);
    };
    make(1); if (double) make(-1);
  }
  // Painted lettering as real geometry, so it stays sharp at any zoom and
  // survives every export format. `out` is the direction it faces.
  text(role, string, p, size, { out = [1, 0, 0], align = 'center', track = 0, stretch = 1, up = [0, 1, 0] } = {}) {
    const shapes = []; let x = 0;
    for (const char of String(string)) {
      const glyph = face.glyphs[char] ?? face.glyphs[' '];
      if (char !== ' ') for (const s of font.generateShapes(char, 1)) shapes.push([s, x]);
      x += (glyph.ha / face.resolution) * stretch + track;
    }
    // size is the height of a capital letter.
    const scale = size * face.resolution / face.boundingBox.yMax, width = (x - track) * scale, parts = shapes.map(([s, o]) => new T.ShapeGeometry(s, 3).scale(stretch, 1, 1).translate(o, 0, 0));
    if (!parts.length) return width;
    const g = mergeGeometries(parts); g.scale(scale, scale, 1);
    g.translate(align === 'center' ? -width / 2 : align === 'right' ? -width : 0, -size / 2, 0);
    const z = V(out).clone().normalize(), y = V(up).clone(), xAxis = y.clone().cross(z).normalize(); y.copy(z).cross(xAxis);
    this.paint(role, g, xAxis, y, z, p); return width;
  }
  paint(role, g, x, y, z, p) {
    // Mirrored halves must still read left to right.
    if (this.frame.determinant() < 0) g.scale(-1, 1, 1), flipWinding(g);
    this.add(role, g, new T.Matrix4().makeBasis(x, y, z).setPosition(V(p)));
  }
  // The railway's logo, centred on p. `width` is the full width in metres.
  logo(role, p, width, { out = [1, 0, 0], word = true } = {}) {
    const u = width / LOGO.width, high = word ? 20.05 : 13.4, parts = [...artwork.mark, ...(word ? artwork.word : [])].map(([outer, ...holes]) => { const v = list => list.map(([a, b]) => new T.Vector2(a, -b)), s = new T.Shape(v(outer)); s.holes = holes.map(h => new T.Path(v(h))); return new T.ShapeGeometry(s, 1); });
    const g = mergeGeometries(parts); g.translate(-LOGO.width / 2, high / 2, 0); g.scale(u, u, 1);
    const z = V(out).clone().normalize(), x = UP.clone().cross(z).normalize(); this.paint(role, g, x, z.clone().cross(x), z, p);
  }
  // Domed hexagon heads, cheap enough to use by the hundred.
  studs(role, points, out, r = .012) {
    const z = V(out).clone().normalize(), x = (Math.abs(z.y) > .9 ? FORE : UP).clone().cross(z).normalize(), y = z.clone().cross(x), position = [], normal = [], index = [];
    for (const p of points) { const o = V(p), b = position.length / 3; for (const [q, l] of [[1, 0], [.8, .75]]) for (let i = 0; i < 6; i++) { const a = i * 1.0472, d = x.clone().multiplyScalar(Math.cos(a)).addScaledVector(y, Math.sin(a)), v = o.clone().addScaledVector(d, r * q).addScaledVector(z, r * l); position.push(v.x, v.y, v.z); d.addScaledVector(z, l ? 1.4 : .2).normalize(); normal.push(d.x, d.y, d.z); }
      for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; index.push(b + i, b + j, b + 6 + j, b + i, b + 6 + j, b + 6 + i); } index.push(b + 6, b + 7, b + 8, b + 6, b + 8, b + 9, b + 6, b + 9, b + 10, b + 6, b + 10, b + 11); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(position, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3)); g.setIndex(index); this.add(role, g);
  }
  // Row of studs from a to b, about `gap` apart.
  rivets(role, a, b, out, { gap = .16, r = .009 } = {}) { const A = V(a), B = V(b), n = Math.max(2, Math.round(A.distanceTo(B) / gap) + 1); this.studs(role, range(n).map(i => A.clone().lerp(B, i / (n - 1))), out, r); }
}

export const track = { gauge: 1.435, railHead: .073 };
export { UP, FORE };
