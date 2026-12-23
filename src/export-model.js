import * as T from 'three';
import { explodeClip } from './kit/explode.js';

export const modelFormats = {
  glb: { label: 'GLB', hint: 'Web and Blender', type: 'model/gltf-binary' },
  usdz: { label: 'USDZ', hint: 'iPhone, Mac and AR', type: 'model/vnd.usdz+zip' },
  obj: { label: 'OBJ', hint: 'Mesh only, no colors', type: 'text/plain' },
  stl: { label: 'STL', hint: 'HO scale 1:87 mesh, in mm', type: 'model/stl' },
};

// Writes one model, without track or lights, in its current finish
// and as open as it is on screen.
export async function exportModel(model, format) {
  model.updateMatrixWorld(true);
  if (format === 'glb') { const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js'); return new GLTFExporter().parseAsync(model, { binary: true, maxTextureSize: 1024, animations: [explodeClip(model)] }); }
  if (format === 'usdz') { const { USDZExporter } = await import('three/examples/jsm/exporters/USDZExporter.js'); return new USDZExporter().parseAsync(model, { maxTextureSize: 1024 }); }
  if (format === 'obj') { const { OBJExporter } = await import('three/examples/jsm/exporters/OBJExporter.js'); return new OBJExporter().parse(model); }
  const { STLExporter } = await import('three/examples/jsm/exporters/STLExporter.js');
  // Printers expect millimetres with Z up. The clone shares its geometry.
  const copy = new T.Group(); copy.add(model.clone()); copy.rotation.x = Math.PI / 2; copy.scale.setScalar(1000 / 87); copy.updateMatrixWorld(true);
  return new STLExporter().parse(copy, { binary: true });
}
