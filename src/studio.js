import * as T from 'three';

// Long softboxes overhead and beside the track. Black paint only shows its
// shape through what it reflects, so the set matters more than the lamps.
function softboxes(dark) {
  const set = new T.Scene();
  const panel = (color, power, p, w, h) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide }));
    m.position.set(...p); m.lookAt(0, 0, 0); set.add(m);
  };
  set.add(new T.Mesh(new T.SphereGeometry(40, 32, 16), new T.MeshBasicMaterial({ color: dark ? 0x1d2023 : 0x54585c, side: T.BackSide })));
  panel(0xfffaf2, 7, [0, 18, 0], 9, 34);
  // Side walls step from bright to dim, so flat panels pick up a gradient.
  for (const s of [1, -1]) {
    panel(0xffffff, 5, [19 * s, 9, 0], 40, 5); panel(0xf6f7f8, 1.9, [21 * s, 3.4, 0], 44, 4.2);
    panel(0xf1f2f3, 1.3, [21 * s, -1.4, 0], 44, 4.6); panel(0xe9eaec, 1, [19 * s, -7, 0], 44, 6);
  }
  panel(0xf4f6f8, 3, [4, 6, 22], 10, 10); panel(0xf4f6f8, 3, [-4, 6, -22], 10, 10);
  panel(0xf4f2ee, dark ? .25 : .95, [0, -14, 0], 26, 40);
  return set;
}

export function configureRenderer(renderer) {
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  // Only the camera moves, so shadows are drawn once per model.
  renderer.shadowMap.autoUpdate = false;
}

// One rig for every model: the shadow volume follows the model bounds.
export function createStudio(renderer, scene, { compact = false } = {}) {
  const pmrem = new T.PMREMGenerator(renderer), maps = {};
  const environment = dark => { const key = dark ? 'dark' : 'light'; if (!maps[key]) { const set = softboxes(dark); maps[key] = pmrem.fromScene(set, .025).texture; set.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); } return maps[key]; };
  const lamps = [];
  const lamp = (color, power, direction, size, softness) => {
    const d = new T.DirectionalLight(color, power); d.userData = { direction: new T.Vector3(...direction).normalize(), size };
    if (size) { d.castShadow = true; d.shadow.mapSize.set(size, size); d.shadow.radius = softness; d.shadow.bias = -.0002; }
    scene.add(d, d.target); lamps.push(d); return d;
  };
  const key = lamp(0xfff4e6, 2.5, [.62, 1.1, .5], compact ? 2048 : 4096, 2.2);
  const rim = lamp(0xdde9ff, 1.1, [-.75, .5, -.6], compact ? 0 : 2048, 2);
  // Faint shadowed sky lamps stand in for ambient occlusion.
  for (const p of compact ? [[-.3, 1, .4]] : [[-.7, .8, .5], [.15, 1, -.7], [.9, .35, -.1]]) lamp(0xe6eefc, compact ? 1 : .42, p, compact ? 1024 : 2048, 4);
  const lift = lamp(0xf3efe8, .7, [.2, -1, .3], 0);
  const box = new T.Box3(), sphere = new T.Sphere(), corner = new T.Vector3();
  return {
    fit(model) {
      box.setFromObject(model).getBoundingSphere(sphere);
      for (const d of lamps) {
        const { direction, size } = d.userData, r = sphere.radius;
        d.target.position.copy(sphere.center); d.position.copy(sphere.center).addScaledVector(direction, r * 1.6);
        d.updateMatrixWorld(); d.target.updateMatrixWorld();
        if (!size) continue;
        // Wrap the frustum tightly: long, low models would waste a square one.
        const c = d.shadow.camera; c.position.copy(d.position); c.up.set(0, 0, 1); c.lookAt(d.target.position); c.updateMatrixWorld(); d.shadow.camera.up.set(0, 0, 1);
        const lo = new T.Vector2(Infinity, Infinity), hi = new T.Vector2(-Infinity, -Infinity), inverse = c.matrixWorldInverse;
        for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) { corner.set(x, y, z).applyMatrix4(inverse); lo.min(corner); hi.max(corner); }
        Object.assign(c, { left: lo.x - .2, right: hi.x + .2, bottom: lo.y - .2, top: hi.y + .2, near: r * .3, far: r * 3 }); c.updateProjectionMatrix();
        d.shadow.normalBias = .018;
      }
      renderer.shadowMap.needsUpdate = true;
    },
    mood({ dark = false, clay = false }) {
      scene.environment = environment(dark); scene.environmentIntensity = clay ? .58 : .95;
      key.intensity = clay ? 1.75 : 2.9; rim.intensity = clay ? .4 : 1.3; lift.intensity = clay ? .35 : .8;
    },
  };
}

// Rails, ties and fastenings. Kept apart from the models: it is a stage prop
// and only goes into an image when the person asks for it.
export function buildTrack(length = 60) {
  const track = new T.Group(); track.name = 'Trilho';
  const s = new T.Shape(); [[-.07, -.185], [.07, -.185], [.07, -.172], [.016, -.155], [.009, -.06], [.037, -.045], [.037, -.008], [.027, 0], [-.027, 0], [-.037, -.008], [-.037, -.045], [-.009, -.06], [-.016, -.155], [-.07, -.172]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
  const rail = new T.ExtrudeGeometry(s, { depth: length, bevelEnabled: false }); rail.translate(0, 0, -length / 2);
  const steel = new T.MeshStandardMaterial({ color: 0x8d8a86, roughness: .38, metalness: .8 }), wood = new T.MeshStandardMaterial({ color: 0x6d645b, roughness: .95 }), iron = new T.MeshStandardMaterial({ color: 0x5b534b, roughness: .8, metalness: .4 });
  for (const x of [-.754, .754]) { const m = new T.Mesh(rail, steel); m.position.x = x; track.add(m); }
  const pitch = .533, n = Math.floor(length / pitch), ties = new T.InstancedMesh(new T.BoxGeometry(2.6, .17, .23), wood, n), plates = new T.InstancedMesh(new T.BoxGeometry(.36, .02, .19), iron, n * 2), m = new T.Matrix4();
  for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * pitch; ties.setMatrixAt(i, m.makeTranslation(Math.sin(i * 7.3) * .02, -.285, z)); for (const k of [0, 1]) plates.setMatrixAt(i * 2 + k, m.makeTranslation(k ? .754 : -.754, -.192, z)); }
  track.add(ties, plates); track.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
  return track;
}
