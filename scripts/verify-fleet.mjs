// Builds every model without a browser and checks it against its own sheet.
import { Box3 } from 'three';
import { fleet, groups } from '../src/fleet/registry.js';
import { sources } from '../src/fleet/sources.js';

const metres = ([f, i = 0]) => (f + i / 12) * .3048, problems = [];
for (const m of fleet) {
  const fail = text => problems.push(`${m.id}: ${text}`), { model } = m.build(), box = new Box3().setFromObject(model); let triangles = 0;
  model.traverse(o => { if (!o.isMesh) return; triangles += o.geometry.index.count / 3; if (o.geometry.attributes.position.array.some(v => !Number.isFinite(v))) fail(`coordenada inválida em ${o.name}`); });
  if (Math.abs(box.max.z - box.min.z - metres(m.length)) > .15) fail('comprimento não bate com a ficha');
  if (box.max.y < metres(m.height) - .15) fail('altura menor que a ficha'); if (box.min.y < -.05) fail('abaixo do trilho');
  if (!m.src?.length || m.src.some(s => !sources[s])) fail('sem fonte'); if (!groups[m.kind].includes(m.group)) fail('grupo desconhecido'); if (triangles < 30000) fail('geometria incompleta');
}
if (new Set(fleet.map(m => m.id)).size !== fleet.length) problems.push('ids repetidos');
if (problems.length) { console.error(problems.join('\n')); process.exit(1); } console.log(`${fleet.length} modelos conferidos`);
