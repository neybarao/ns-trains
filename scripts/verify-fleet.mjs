// Builds every model without a browser and checks it against its own sheet.
import { Box3 } from 'three';
import { assemblies, explode } from '../src/kit/explode.js';
import { fleet, groups } from '../src/fleet/registry.js';
import { sources } from '../src/fleet/sources.js';

const metres = ([f, i = 0]) => (f + i / 12) * .3048, problems = [];
for (const m of fleet) {
  const fail = text => problems.push(`${m.id}: ${text}`), { model } = m.build(), box = new Box3().setFromObject(model); let triangles = 0;
  model.traverse(o => { if (!o.isMesh) return; triangles += o.geometry.index.count / 3; if (o.geometry.attributes.position.array.some(v => !Number.isFinite(v))) fail(`invalid coordinate in ${o.name}`); });
  if (Math.abs(box.max.z - box.min.z - metres(m.length)) > .15) fail('length does not match the sheet');
  if (box.max.y < metres(m.height) - .15) fail('lower than the sheet'); if (box.min.y < -.05) fail('below the rail');
  // Opening must part every assembly from its home, and closing must bring it back.
  const names = new Set(assemblies(model).map(a => a.name)), home = JSON.stringify(box); if (names.size < 10) fail('too few parts to explode');
  explode(model, 1); if (new Box3().setFromObject(model).max.y < box.max.y + 1) fail('does not open'); explode(model, 0); if (JSON.stringify(new Box3().setFromObject(model)) !== home) fail('does not close exactly');
  if (!m.src?.length || m.src.some(s => !sources[s])) fail('no source'); if (!groups[m.kind].includes(m.group)) fail('unknown group'); if (triangles < 30000) fail('incomplete geometry');
}
if (new Set(fleet.map(m => m.id)).size !== fleet.length) problems.push('repeated ids');
if (problems.length) { console.error(problems.join('\n')); process.exit(1); } console.log(`${fleet.length} models checked`);
