import * as T from 'three';
import { assemblies, explode } from './kit/explode.js';
import { drawLabels } from './labels.js';
import { applyFinish } from './kit/materials.js';
import { shading, unshaded } from './kit/shade.js';
import { buildTrack, configureRenderer, createStudio } from './studio.js';

const rad = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lenses = { persp: 24, flat: 1.5 };

// Turn 0 looks at the front of the model and 90 at its left side.
export const angles = {
  'three-front': { label: '3/4 front', turn: 38, tilt: 13, lens: 'persp' },
  'three-back': { label: '3/4 rear', turn: 142, tilt: 13, lens: 'persp' },
  'side-left': { label: 'Side, facing left', turn: 90, tilt: 0, lens: 'flat' },
  'side-right': { label: 'Side, facing right', turn: -90, tilt: 0, lens: 'flat' },
  front: { label: 'Front', turn: 0, tilt: 0, lens: 'flat' },
  back: { label: 'Rear', turn: 180, tilt: 0, lens: 'flat' },
  top: { label: 'Top', turn: 90, tilt: 90, lens: 'flat' },
  high: { label: 'Aerial', turn: 48, tilt: 38, lens: 'persp' },
  low: { label: 'Rail level', turn: 26, tilt: 2, lens: 'persp' },
};

// Extreme points of the model in many directions: enough to frame it exactly.
function outline(model) {
  const n = 220, dirs = [], best = new Float64Array(n).fill(-Infinity), points = Array.from({ length: n }, () => ({ mesh: null, at: new T.Vector3() })), v = new T.Vector3();
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996323; dirs.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  dirs.splice(0, 6, [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]);
  model.updateMatrixWorld(true);
  // Even out the proportions first, or a long car would hide its own height.
  const span = new T.Box3().setFromObject(model).getSize(new T.Vector3()); for (const d of dirs) { d[0] /= span.x; d[1] /= span.y; d[2] /= span.z; }
  model.traverse(o => {
    if (!o.isMesh) return; const p = o.geometry.attributes.position, box = o.geometry.boundingBox ?? (o.geometry.computeBoundingBox(), o.geometry.boundingBox), world = box.clone().applyMatrix4(o.matrixWorld), use = [];
    for (let i = 0; i < n; i++) { const d = dirs[i], reach = d[0] * (d[0] > 0 ? world.max.x : world.min.x) + d[1] * (d[1] > 0 ? world.max.y : world.min.y) + d[2] * (d[2] > 0 ? world.max.z : world.min.z); if (reach > best[i]) use.push(i); }
    if (use.length) for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j).applyMatrix4(o.matrixWorld); for (const i of use) { const d = dirs[i], q = v.x * d[0] + v.y * d[1] + v.z * d[2]; if (q > best[i]) { best[i] = q; points[i].mesh = o; points[i].at.fromBufferAttribute(p, j); } } }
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

export function createViewer(canvas, { overlay, room = () => [0, 0], onChange = () => {}, onLost = () => {}, onRestored = () => {} } = {}) {
  const compact = matchMedia('(pointer: coarse)').matches;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  configureRenderer(renderer); renderer.setClearColor(0, 0);
  const scene = new T.Scene(), studio = createStudio(renderer, scene, { compact }), camera = new T.PerspectiveCamera(24, 1, 1, 500), shadow = contactShadow();
  scene.add(shadow);
  const view = { turn: 38, tilt: 13, lens: 'persp', zoom: 1, panX: 0, panY: 0, finish: 'ns', track: true, shadow: true, format: null, explode: 0, labels: true };
  let current, track, corners = [], closed = [], opened = [], footprint, parts = [], opening = null, flat = [], pending = 0, goal = null, width = 1, height = 1, ratio = 1;

  const basis = () => {
    const a = view.turn * rad, e = view.tilt * rad, back = new T.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    const right = new T.Vector3(Math.cos(a), 0, -Math.sin(a)); return { back, right, up: new T.Vector3().crossVectors(back, right) };
  };
  const settle = () => { corners = [...closed, ...opened].map(p => p.at.clone().applyMatrix4(p.mesh.matrixWorld)); };
  const framed = () => [...corners, ...(track?.visible ? track.userData.points : []), ...(shadow.visible ? [-.47, .47].flatMap(x => [-.485, .485].map(z => new T.Vector3(x * shadow.scale.x, shadow.position.y, z * shadow.scale.z))) : [])];
  const naming = () => view.labels && view.explode > .02;
  // Space for the names grows with the first third of the opening, so nothing jumps.
  const roomy = margin => { const k = naming() ? Math.min(1, view.explode * 3) : 0; return [margin + (Math.max(margin, 1.06) - margin) * k, margin + (1.36 - margin) * k]; };
  // Smallest distance that keeps every point inside the frame, centred.
  function solve(aspect, margin) {
    const [mx, my] = roomy(margin), { back, right, up } = basis(), tv = Math.tan(lenses[view.lens] * rad / 2), th = tv * aspect, list = framed().map(p => [p.dot(right), p.dot(up), p.dot(back)]);
    let cx = 0, cy = 0, d = 1, bounds;
    const cz = list.reduce((s, p) => s + p[2], 0) / list.length;
    for (let i = 0; i < 14; i++) {
      d = 0; for (const [x, y, z] of list) d = Math.max(d, z - cz + Math.max(Math.abs(x - cx) / th * mx, Math.abs(y - cy) / tv * my));
      bounds = [Infinity, -Infinity, Infinity, -Infinity]; for (const [x, y, z] of list) { const w = d - (z - cz), u = (x - cx) / w, v = (y - cy) / w; bounds = [Math.min(bounds[0], u), Math.max(bounds[1], u), Math.min(bounds[2], v), Math.max(bounds[3], v)]; }
      cx += (bounds[0] + bounds[1]) / 2 * d; cy += (bounds[2] + bounds[3]) / 2 * d;
    }
    return { center: new T.Vector3().addScaledVector(right, cx).addScaledVector(up, cy).addScaledVector(back, cz), d, bounds, back, right, up, tv, th };
  }
  const tight = () => { let a = 2; for (let i = 0; i < 6; i++) { const { bounds: b } = solve(a, 1); a = clamp((b[1] - b[0]) / (b[3] - b[2]) * roomy(1)[0] / roomy(1)[1], .12, 12); } return a; };
  const aspectOf = format => format === 'tight' ? tight() : format;
  function place(aspect, margin = 1.08) {
    const s = solve(aspect, margin), d = s.d / view.zoom, target = s.center.clone().addScaledVector(s.right, view.panX * s.th * s.d).addScaledVector(s.up, view.panY * s.tv * s.d);
    camera.fov = lenses[view.lens]; camera.aspect = aspect; camera.up.copy(s.up); camera.position.copy(target).addScaledVector(s.back, d); camera.lookAt(target);
    const deep = Math.max(34, footprint.max.z * 1.15 + 6); camera.near = Math.max(.2, d - deep); camera.far = d + deep + 6;
  }
  // The frame is the part of the stage that ends up in the exported image.
  function frame() {
    // An opened model is taller, so it stays clear of the title and the controls.
    if (!view.format) { const k = Math.min(1, view.explode * 3), [t, b] = room().map(v => v * k), h = Math.max(120, height - t - b); return { aspect: width / h, w: width, h, x: 0, y: t }; }
    const aspect = aspectOf(view.format);
    const pad = Math.min(28, width * .05), w = Math.min(width - 2 * pad, (height - 2 * pad) * aspect), h = w / aspect; return { aspect, w, h, x: (width - w) / 2, y: (height - h) / 2 };
  }
  // Part names in the coordinates of the frame, one per assembly.
  function names(w, h) {
    const p = new T.Vector3(), ys = corners.map(v => (1 - p.copy(v).project(camera).y) / 2 * h);
    return { list: visible().map(({ name, u, v }) => ({ name, at: [u * w, v * h] })), top: Math.min(...ys), bottom: Math.max(...ys) };
  }
  // Draws each assembly in its own flat colour at low size and reads it back,
  // so every name points at a spot of the part that can really be seen.
  let sight;
  function visible() {
    const W = 360, H = Math.max(40, Math.round(W / camera.aspect)); if (!sight || sight.height !== H) { sight?.dispose(); sight = new T.WebGLRenderTarget(W, H); }
    const swapped = [], list = parts.map(p => ({ ...p, n: 0, x: 0, y: 0 })), hidden = [track, shadow].filter(o => o.visible); hidden.forEach(o => { o.visible = false; });
    parts.forEach(({ group }, i) => { const m = flat[i] ??= new T.MeshBasicMaterial({ toneMapped: false, color: new T.Color().setRGB(((i + 1) & 15) * 16 / 255, ((i + 1) >> 4) * 16 / 255, 0, T.LinearSRGBColorSpace) }); for (const o of group.children) if (o.isMesh) { swapped.push([o, o.material]); o.material = m; } });
    renderer.setRenderTarget(sight); renderer.clear(); renderer.render(scene, camera); const data = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(sight, 0, 0, W, H, data); renderer.setRenderTarget(null);
    for (const [o, m] of swapped) o.material = m; hidden.forEach(o => { o.visible = true; });
    const id = i => data[i * 4 + 3] < 200 ? -1 : (data[i * 4] + 8 >> 4) + ((data[i * 4 + 1] + 8 >> 4) << 4) - 1;
    for (let i = 0; i < W * H; i++) { const p = list[id(i)]; if (p) { p.n++; p.x += i % W; p.y += i / W | 0; } }
    // The nearest pixel to the middle of the visible area, best copy per name.
    for (const p of list) { p.x /= p.n; p.y /= p.n; p.d = Infinity; } for (let i = 0; i < W * H; i++) { const p = list[id(i)]; if (!p) continue; const d = (i % W - p.x) ** 2 + ((i / W | 0) - p.y) ** 2; if (d < p.d) { p.d = d; p.u = (i % W + .5) / W; p.v = 1 - ((i / W | 0) + .5) / H; } }
    const best = new Map(); for (const p of list) if (p.n > 7 && p.n > (best.get(p.name)?.n ?? 0)) best.set(p.name, p); return [...best.values()];
  }
  function pose(t) { view.explode = t; explode(current.model, t); if (t > 0 && !opened.length) { explode(current.model, 1); opened = outline(current.model); explode(current.model, t); } settle(); ground(); studio.fit(current.model); }
  function draw() {
    pending = 0; if (!current) return;
    if (opening) { const t = opening.instant ? 1 : clamp((performance.now() - opening.start) / 1100, 0, 1), e = t * t * (3 - 2 * t); pose(opening.from + (opening.to - opening.from) * e); if (t < 1) invalidate(); else opening = null; }
    if (goal) {
      const k = .2, dt = ((goal.turn - view.turn + 540) % 360) - 180; view.turn += dt * k; view.tilt += (goal.tilt - view.tilt) * k; for (const p of ['zoom', 'panX', 'panY']) view[p] += (goal[p] - view[p]) * k;
      if (Math.abs(dt) + Math.abs(goal.tilt - view.tilt) < .12) { Object.assign(view, goal); goal = null; } else invalidate();
    }
    const f = frame(); place(f.aspect, view.format === 'tight' ? 1.02 : view.format ? 1.08 : 1.12);
    camera.clearViewOffset(); camera.updateProjectionMatrix(); const labels = naming() && overlay ? names(f.w, f.h) : null;
    camera.setViewOffset(f.w, f.h, -f.x, -f.y, width, height); camera.updateProjectionMatrix(); renderer.render(scene, camera);
    if (overlay) { const x = overlay.getContext('2d'); x.setTransform(ratio, 0, 0, ratio, 0, 0); x.clearRect(0, 0, width, height); if (labels) { x.translate(f.x, f.y); drawLabels(x, labels, f.w, f.h); } }
    onChange(view, f);
  }
  const invalidate = () => { pending ||= requestAnimationFrame(draw); };
  function resize() {
    const r = canvas.parentElement.getBoundingClientRect(); if (!r.width || !r.height) return; width = r.width; height = r.height;
    ratio = Math.min(devicePixelRatio || 1, compact ? 2 : 2.5); renderer.setPixelRatio(ratio); renderer.setSize(width, height, false); if (overlay) { overlay.width = Math.round(width * ratio); overlay.height = Math.round(height * ratio); } if (current) { cancelAnimationFrame(pending); draw(); }
  }
  const observer = new ResizeObserver(resize); observer.observe(canvas.parentElement);

  function clear() {
    for (const o of [current?.model, track]) if (o) { scene.remove(o); const seen = new Set(); o.traverse(q => { if (q.isMesh) { seen.add(q.geometry); if (q.isInstancedMesh) q.dispose(); if (o === track) seen.add(q.material); } }); seen.forEach(q => q.dispose()); }
    if (current) for (const m of Object.values(current.materials)) m.dispose(); current = track = opening = null; opened = [];
  }
  const ground = () => {
    const box = footprint, on = view.track; track.visible = on; shadow.visible = view.shadow;
    shadow.position.set(0, on ? -.372 : -.034, 0); shadow.scale.set(box.max.x - box.min.x + (on ? 1.7 : 1.3) + view.explode * 1.6, 1, box.max.z - box.min.z + (on ? 3.4 : 1.5));
  };
  function load(entry) { turn++; clear(); show({ entry, ...entry.build() }); }
  // Same result in short steps, with room for taps and scrolling in between.
  // Resolves to false when another model was asked for on the way.
  let turn = 0;
  async function loadGently(entry) {
    const mine = ++turn, pause = () => new Promise(r => setTimeout(r)); clear();
    const next = { entry, ...unshaded(() => entry.build()) }, drop = () => { next.model.traverse(o => o.geometry?.dispose()); Object.values(next.materials).forEach(m => m.dispose()); return false; };
    await pause(); let end = performance.now() + 12;
    for (const _ of shading(next.model)) if (performance.now() > end) { await pause(); if (mine !== turn) return drop(); end = performance.now() + 12; }
    // Let the graphics driver prepare the materials before the first frame.
    applyFinish(next.materials, view.finish); studio.mood({ clay: view.finish === 'clay' }); next.model.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    await pause(); await renderer.compileAsync(next.model, camera, scene); if (mine !== turn) return drop();
    show(next); return true;
  }
  function show(next) {
    current = next; const { model, materials } = current;
    model.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); applyFinish(materials, view.finish); closed = outline(model); settle(); footprint = new T.Box3().setFromPoints(corners);
    parts = assemblies(model); const l = footprint, size = l.max.z - l.min.z + 2.2; track = buildTrack(size); track.userData.points = [-1.3, 1.3].flatMap(x => [-size / 2, size / 2].map(z => new T.Vector3(x, -.37, z)));
    scene.add(model, track); studio.mood({ clay: view.finish === 'clay' }); if (view.explode > 0) pose(view.explode); else { studio.fit(model); ground(); } invalidate();
  }
  function set(patch) {
    if (patch.explode !== undefined && current) { opening = null; const t = clamp(patch.explode, 0, 1); delete patch.explode; pose(t); }
    const finish = patch.finish && patch.finish !== view.finish; if (patch.turn !== undefined || patch.tilt !== undefined || patch.zoom !== undefined) goal = null;
    Object.assign(view, patch); view.tilt = clamp(view.tilt, -12, 90); view.zoom = clamp(view.zoom, .5, 8); view.panX = clamp(view.panX, -1, 1); view.panY = clamp(view.panY, -1, 1); view.turn = ((view.turn + 540) % 360) - 180;
    if (current) { if (finish) { applyFinish(current.materials, view.finish); studio.mood({ clay: view.finish === 'clay' }); } ground(); } invalidate();
  }
  function go(id, instant = matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const { turn, tilt, lens } = angles[id], next = { turn, tilt, zoom: 1, panX: 0, panY: 0 }; view.lens = lens; if (instant) { goal = null; Object.assign(view, next); } else goal = next; invalidate();
  }

  // Opens or closes the model along its assembly paths.
  function open(to, instant = matchMedia('(prefers-reduced-motion: reduce)').matches) { opening = { from: view.explode, to, start: performance.now(), instant }; invalidate(); }

  // Draws the frame at any size. Big images are rendered in tiles.
  function shoot(longSide, background, format = view.format ?? width / height, margin) {
    if (goal) { Object.assign(view, goal); goal = null; } if (opening) { pose(opening.to); opening = null; }
    const aspect = aspectOf(format), W = Math.round(aspect >= 1 ? longSide : longSide * aspect), H = Math.round(aspect >= 1 ? longSide / aspect : longSide), out = document.createElement('canvas'); out.width = W; out.height = H;
    const x = out.getContext('2d'); if (!x || !out.width) throw new Error('size'); x.imageSmoothingQuality = 'high'; background?.(x, W, H);
    const scale = longSide <= 3840 ? 2 : 1, limit = Math.min(2048, renderer.capabilities.maxTextureSize), tile = Math.floor(limit / scale);
    place(aspect, margin ?? (format === 'tight' ? 1.02 : 1.08)); renderer.setPixelRatio(1);
    for (let ty = 0; ty < H; ty += tile) for (let tx = 0; tx < W; tx += tile) {
      const w = Math.min(tile, W - tx), h = Math.min(tile, H - ty); renderer.setSize(w * scale, h * scale, false); camera.setViewOffset(W, H, tx, ty, w, h); camera.updateProjectionMatrix(); renderer.render(scene, camera); x.drawImage(canvas, 0, 0, w * scale, h * scale, tx, ty, w, h);
    }
    if (naming()) { camera.clearViewOffset(); camera.updateProjectionMatrix(); const f = view.format ? frame() : { w: Math.min(W, 1100) }, s = W / f.w, w = f.w, h = H / s, labels = names(w, h); x.save(); x.scale(s, s); drawLabels(x, labels, w, h); x.restore(); }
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
  return { view, load, loadGently, set, go, open, shoot, resize, get current() { return current; } };
}
