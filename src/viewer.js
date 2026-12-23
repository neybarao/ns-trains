import * as T from 'three';
import { applyFinish } from './kit/materials.js';
import { buildTrack, configureRenderer, createStudio } from './studio.js';

const rad = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lenses = { persp: 24, flat: 1.5 };

// Turn 0 looks at the front of the model and 90 at its left side.
export const angles = {
  'three-front': { label: '3/4 frente', turn: 38, tilt: 13, lens: 'persp' },
  'three-back': { label: '3/4 traseira', turn: 142, tilt: 13, lens: 'persp' },
  'side-left': { label: 'Lateral, frente à esquerda', turn: 90, tilt: 0, lens: 'flat' },
  'side-right': { label: 'Lateral, frente à direita', turn: -90, tilt: 0, lens: 'flat' },
  front: { label: 'Frente', turn: 0, tilt: 0, lens: 'flat' },
  back: { label: 'Traseira', turn: 180, tilt: 0, lens: 'flat' },
  top: { label: 'Topo', turn: 90, tilt: 90, lens: 'flat' },
  high: { label: 'Aérea', turn: 48, tilt: 38, lens: 'persp' },
  low: { label: 'Rente ao trilho', turn: 26, tilt: 2, lens: 'persp' },
};

// Extreme points of the model in many directions: enough to frame it exactly.
function outline(model) {
  const n = 220, dirs = [], best = new Float64Array(n).fill(-Infinity), points = Array.from({ length: n }, () => new T.Vector3()), v = new T.Vector3();
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996323; dirs.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  dirs.splice(0, 6, [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]);
  model.updateMatrixWorld(true);
  // Even out the proportions first, or a long car would hide its own height.
  const span = new T.Box3().setFromObject(model).getSize(new T.Vector3()); for (const d of dirs) { d[0] /= span.x; d[1] /= span.y; d[2] /= span.z; }
  model.traverse(o => {
    if (!o.isMesh) return; const p = o.geometry.attributes.position, box = o.geometry.boundingBox ?? (o.geometry.computeBoundingBox(), o.geometry.boundingBox), world = box.clone().applyMatrix4(o.matrixWorld), use = [];
    for (let i = 0; i < n; i++) { const d = dirs[i], reach = d[0] * (d[0] > 0 ? world.max.x : world.min.x) + d[1] * (d[1] > 0 ? world.max.y : world.min.y) + d[2] * (d[2] > 0 ? world.max.z : world.min.z); if (reach > best[i]) use.push(i); }
    if (use.length) for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j).applyMatrix4(o.matrixWorld); for (const i of use) { const d = dirs[i], q = v.x * d[0] + v.y * d[1] + v.z * d[2]; if (q > best[i]) { best[i] = q; points[i].copy(v); } } }
  });
  return points;
}

// Soft contact shadow, drawn once and stretched to the footprint.
function contactShadow() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const x = c.getContext('2d'), image = x.createImageData(128, 512);
  const edge = t => { const s = clamp(t, 0, 1); return s * s * (3 - 2 * s); };
  for (let j = 0; j < 512; j++) for (let i = 0; i < 128; i++) { const u = Math.min(i, 127 - i) / 40, v = Math.min(j, 511 - j) / 50; image.data[(j * 128 + i) * 4 + 3] = 255 * edge(u) * edge(v); }
  x.putImageData(image, 0, 0);
  const m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: 0, transparent: true, opacity: .42, depthWrite: false, toneMapped: false }));
  m.renderOrder = -1; return m;
}

export function createViewer(canvas, { onChange = () => {}, onLost = () => {}, onRestored = () => {} } = {}) {
  const compact = matchMedia('(pointer: coarse)').matches;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  configureRenderer(renderer); renderer.setClearColor(0, 0);
  const scene = new T.Scene(), studio = createStudio(renderer, scene, { compact }), camera = new T.PerspectiveCamera(24, 1, 1, 500), shadow = contactShadow();
  scene.add(shadow);
  const view = { turn: 38, tilt: 13, lens: 'persp', zoom: 1, panX: 0, panY: 0, finish: 'ns', track: true, shadow: true, format: null };
  let current, track, points = [], pending = 0, goal = null, width = 1, height = 1, ratio = 1;

  const basis = () => {
    const a = view.turn * rad, e = view.tilt * rad, back = new T.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    const right = new T.Vector3(Math.cos(a), 0, -Math.sin(a)); return { back, right, up: new T.Vector3().crossVectors(back, right) };
  };
  const framed = () => [...points, ...(track?.visible ? track.userData.points : []), ...(shadow.visible ? [-.47, .47].flatMap(x => [-.485, .485].map(z => new T.Vector3(x * shadow.scale.x, shadow.position.y, z * shadow.scale.z))) : [])];
  // Smallest distance that keeps every point inside the frame, centred.
  function solve(aspect, margin) {
    const { back, right, up } = basis(), tv = Math.tan(lenses[view.lens] * rad / 2), th = tv * aspect, list = framed().map(p => [p.dot(right), p.dot(up), p.dot(back)]);
    let cx = 0, cy = 0, d = 1, bounds;
    const cz = list.reduce((s, p) => s + p[2], 0) / list.length;
    for (let i = 0; i < 14; i++) {
      d = 0; for (const [x, y, z] of list) d = Math.max(d, z - cz + Math.max(Math.abs(x - cx) / th, Math.abs(y - cy) / tv) * margin);
      bounds = [Infinity, -Infinity, Infinity, -Infinity]; for (const [x, y, z] of list) { const w = d - (z - cz), u = (x - cx) / w, v = (y - cy) / w; bounds = [Math.min(bounds[0], u), Math.max(bounds[1], u), Math.min(bounds[2], v), Math.max(bounds[3], v)]; }
      cx += (bounds[0] + bounds[1]) / 2 * d; cy += (bounds[2] + bounds[3]) / 2 * d;
    }
    return { center: new T.Vector3().addScaledVector(right, cx).addScaledVector(up, cy).addScaledVector(back, cz), d, bounds, back, right, up, tv, th };
  }
  const tight = () => { let a = 2; for (let i = 0; i < 6; i++) { const { bounds: b } = solve(a, 1); a = clamp((b[1] - b[0]) / (b[3] - b[2]), .12, 12); } return a; };
  const aspectOf = format => format === 'tight' ? tight() : format;
  function place(aspect, margin = 1.08) {
    const s = solve(aspect, margin), d = s.d / view.zoom, target = s.center.clone().addScaledVector(s.right, view.panX * s.th * s.d).addScaledVector(s.up, view.panY * s.tv * s.d);
    camera.fov = lenses[view.lens]; camera.aspect = aspect; camera.up.copy(s.up); camera.position.copy(target).addScaledVector(s.back, d); camera.lookAt(target);
    camera.near = Math.max(.2, d - 34); camera.far = d + 40;
  }
  // The frame is the part of the stage that ends up in the exported image.
  function frame() {
    const aspect = view.format ? aspectOf(view.format) : width / height; if (!view.format) return { aspect, w: width, h: height, x: 0, y: 0 };
    const pad = Math.min(28, width * .05), w = Math.min(width - 2 * pad, (height - 2 * pad) * aspect), h = w / aspect; return { aspect, w, h, x: (width - w) / 2, y: (height - h) / 2 };
  }
  function draw() {
    pending = 0; if (!current) return;
    if (goal) {
      const k = .2, dt = ((goal.turn - view.turn + 540) % 360) - 180; view.turn += dt * k; view.tilt += (goal.tilt - view.tilt) * k; for (const p of ['zoom', 'panX', 'panY']) view[p] += (goal[p] - view[p]) * k;
      if (Math.abs(dt) + Math.abs(goal.tilt - view.tilt) < .12) { Object.assign(view, goal); goal = null; } else invalidate();
    }
    const f = frame(); place(f.aspect, view.format === 'tight' ? 1.02 : view.format ? 1.08 : 1.12);
    camera.setViewOffset(f.w, f.h, -f.x, -f.y, width, height); camera.updateProjectionMatrix(); renderer.render(scene, camera); onChange(view, f);
  }
  const invalidate = () => { pending ||= requestAnimationFrame(draw); };
  function resize() {
    const r = canvas.parentElement.getBoundingClientRect(); if (!r.width || !r.height) return; width = r.width; height = r.height;
    ratio = Math.min(devicePixelRatio || 1, compact ? 2 : 2.5); renderer.setPixelRatio(ratio); renderer.setSize(width, height, false); if (current) { cancelAnimationFrame(pending); draw(); }
  }
  const observer = new ResizeObserver(resize); observer.observe(canvas.parentElement);

  function clear() {
    for (const o of [current?.model, track]) if (o) { scene.remove(o); const seen = new Set(); o.traverse(q => { if (q.isMesh) { seen.add(q.geometry); if (q.isInstancedMesh) q.dispose(); if (o === track) seen.add(q.material); } }); seen.forEach(q => q.dispose()); }
    if (current) for (const m of Object.values(current.materials)) m.dispose(); current = track = null;
  }
  const ground = () => {
    const box = new T.Box3().setFromPoints(points), on = view.track; track.visible = on; shadow.visible = view.shadow;
    shadow.position.set(0, on ? -.372 : -.034, 0); shadow.scale.set(box.max.x - box.min.x + (on ? 1.7 : 1.3), 1, box.max.z - box.min.z + (on ? 3.4 : 1.5));
  };
  function load(entry) {
    clear(); current = { entry, ...entry.build() }; const { model, materials } = current;
    model.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); applyFinish(materials, view.finish); points = outline(model);
    const l = new T.Box3().setFromPoints(points), size = l.max.z - l.min.z + 2.2; track = buildTrack(size); track.userData.points = [-1.3, 1.3].flatMap(x => [-size / 2, size / 2].map(z => new T.Vector3(x, -.37, z)));
    scene.add(model, track); studio.mood({ clay: view.finish === 'clay' }); studio.fit(model); ground(); invalidate();
  }
  function set(patch) {
    const finish = patch.finish && patch.finish !== view.finish; if (patch.turn !== undefined || patch.tilt !== undefined || patch.zoom !== undefined) goal = null;
    Object.assign(view, patch); view.tilt = clamp(view.tilt, -12, 90); view.zoom = clamp(view.zoom, .5, 8); view.panX = clamp(view.panX, -1, 1); view.panY = clamp(view.panY, -1, 1); view.turn = ((view.turn + 540) % 360) - 180;
    if (current) { if (finish) { applyFinish(current.materials, view.finish); studio.mood({ clay: view.finish === 'clay' }); } ground(); } invalidate();
  }
  function go(id, instant = matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const { turn, tilt, lens } = angles[id], next = { turn, tilt, zoom: 1, panX: 0, panY: 0 }; view.lens = lens; if (instant) { goal = null; Object.assign(view, next); } else goal = next; invalidate();
  }

  // Draws the frame at any size. Big images are rendered in tiles.
  function shoot(longSide, background, format = view.format ?? width / height, margin) {
    if (goal) { Object.assign(view, goal); goal = null; }
    const aspect = aspectOf(format), W = Math.round(aspect >= 1 ? longSide : longSide * aspect), H = Math.round(aspect >= 1 ? longSide / aspect : longSide), out = document.createElement('canvas'); out.width = W; out.height = H;
    const x = out.getContext('2d'); if (!x || !out.width) throw new Error('tamanho'); x.imageSmoothingQuality = 'high'; background?.(x, W, H);
    const scale = longSide <= 3840 ? 2 : 1, limit = Math.min(2048, renderer.capabilities.maxTextureSize), tile = Math.floor(limit / scale);
    place(aspect, margin ?? (format === 'tight' ? 1.02 : 1.08)); renderer.setPixelRatio(1);
    for (let ty = 0; ty < H; ty += tile) for (let tx = 0; tx < W; tx += tile) {
      const w = Math.min(tile, W - tx), h = Math.min(tile, H - ty); renderer.setSize(w * scale, h * scale, false); camera.setViewOffset(W, H, tx, ty, w, h); camera.updateProjectionMatrix(); renderer.render(scene, camera); x.drawImage(canvas, 0, 0, w * scale, h * scale, tx, ty, w, h);
    }
    resize(); return out;
  }

  const fingers = new Map(); let pinch = 0;
  canvas.addEventListener('pointerdown', e => { fingers.set(e.pointerId, [e.clientX, e.clientY, e.button]); canvas.setPointerCapture(e.pointerId); pinch = 0; });
  canvas.addEventListener('pointermove', e => {
    const old = fingers.get(e.pointerId); if (!old) return; const dx = e.clientX - old[0], dy = e.clientY - old[1]; fingers.set(e.pointerId, [e.clientX, e.clientY, old[2]]); const f = frame();
    if (fingers.size === 2) { const [a, b] = [...fingers.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); set({ zoom: view.zoom * (pinch ? l / pinch : 1), panX: view.panX - dx / f.w / view.zoom, panY: view.panY + dy / f.h / view.zoom }); pinch = l; }
    else if (e.shiftKey || old[2] === 2) set({ panX: view.panX - 2 * dx / f.w / view.zoom, panY: view.panY + 2 * dy / f.h / view.zoom, zoom: view.zoom }); else set({ turn: view.turn - dx * .35, tilt: view.tilt + dy * .25 });
  });
  const lift = e => { fingers.delete(e.pointerId); pinch = 0; }; canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift); canvas.addEventListener('contextmenu', e => e.preventDefault());
  // Plain wheel keeps scrolling the page; trackpad pinch and Ctrl zoom.
  canvas.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); set({ zoom: view.zoom * Math.exp(-e.deltaY * .006) }); }, { passive: false });
  canvas.addEventListener('keydown', e => { const k = { ArrowLeft: { turn: view.turn - 5 }, ArrowRight: { turn: view.turn + 5 }, ArrowUp: { tilt: view.tilt + 4 }, ArrowDown: { tilt: view.tilt - 4 }, '+': { zoom: view.zoom * 1.15 }, '=': { zoom: view.zoom * 1.15 }, '-': { zoom: view.zoom / 1.15 } }[e.key]; if (k) { e.preventDefault(); set(k); } });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); onLost(); }); canvas.addEventListener('webglcontextrestored', onRestored);
  resize();
  return { view, load, set, go, shoot, resize, get current() { return current; } };
}
