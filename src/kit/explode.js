import * as T from 'three';
import { shade, tones } from './shade.js';

const homes = new WeakMap();

// Moves every assembly along its own path. 0 is the closed model and 1 the
// fully open one. Wheels stay on the rail and everything else rises off them.
export function explode(root, amount) {
  const moving = []; root.traverse(o => { if (o.userData.shift) moving.push(o); });
  const place = t => { for (const o of moving) { if (!homes.has(o)) homes.set(o, o.position.clone()); const [x, y, z] = o.userData.shift, h = homes.get(o); o.position.set(h.x + x * t, h.y + y * t, h.z + z * t); } root.updateMatrixWorld(true); };
  const geometries = new Set(); root.traverse(o => { if (o.isMesh) geometries.add(o.geometry); });
  // Parts that were hidden need their own light once the model is open.
  if (amount > 0 && [...geometries].some(g => !tones.get(g)?.open)) { place(1); shade(root, 'open'); }
  place(amount);
  for (const g of geometries) { const { closed, open } = tones.get(g), c = g.attributes.color; if (!open) continue; for (let i = 0; i < closed.length; i++) c.array[i] = closed[i] + (open[i] - closed[i]) * amount; c.needsUpdate = true; }
}

const plain = name => name.replace(/_(left|right|front|rear|upper|lower|[AB]|\d)$/, '').replaceAll('_', ' ');

// Every named group that carries meshes of its own.
export function assemblies(root) {
  const list = []; root.traverse(o => { if (o !== root && !o.isMesh && o.name && o.children.some(c => c.isMesh)) list.push({ name: plain(o.name), group: o }); }); return list;
}

// A clip for the GLB, so the model can also be opened and closed elsewhere.
export function explodeClip(root) {
  const tracks = []; root.traverse(o => { if (!o.userData.shift) return; const h = homes.get(o) ?? o.position, s = o.userData.shift, open = [h.x + s[0], h.y + s[1], h.z + s[2]]; tracks.push(new T.VectorKeyframeTrack(`${o.uuid}.position`, [0, 2, 3, 5], [h.x, h.y, h.z, ...open, ...open, h.x, h.y, h.z])); });
  return new T.AnimationClip('Explode', 5, tracks);
}
