import * as T from 'three';

// Every part asks for a role, not a colour. Finishes recolour the roles, so
// one model can be shown in livery or as the plain white asset used in MTR.
const roles = {
  body: { color: 0x17181b, rough: .42, metal: 0, coat: .3, skin: true },
  accent: { color: 0xe9eae8, rough: .42, skin: true },
  letter: { color: 0xf1f1ee, rough: .5 },
  mark: { color: 0x161719, rough: .6 },
  frame: { color: 0x212326, rough: .62, skin: true },
  deck: { color: 0x202225, rough: .85, skin: true },
  truck: { color: 0x3a3733, rough: .82, metal: .1, skin: true },
  gear: { color: 0x4b4743, rough: .7, metal: .35, skin: true },
  steel: { color: 0xa9abac, rough: .26, metal: .95 },
  wheel: { color: 0x5b5048, rough: .75, metal: .45, skin: true },
  engine: { color: 0x858c89, rough: .5, metal: .25, skin: true },
  cavity: { color: 0x050506, rough: .95 },
  grille: { color: 0x25272a, rough: .6, metal: .4 },
  rail: { color: 0x1c1e20, rough: .45 },
  safety: { color: 0xe8e9e6, rough: .5 },
  hose: { color: 0x0d0d0e, rough: .8 },
  brass: { color: 0xa58646, rough: .35, metal: .9 },
  glass: { color: 0x0d1418, rough: .04, metal: .1, coat: 1, clear: .42 },
  lens: { color: 0xfff6e2, rough: .15, glow: 0xfff0cf, power: 1.5 },
  board: { color: 0xf5f3ea, rough: .4, glow: 0xfff5dd, power: .35 },
  red: { color: 0xb1201c, rough: .4 },
  reflect: { color: 0xf0c21a, rough: .35 },
  panel: { color: 0x8a8d8f, rough: .5, skin: true },
  lining: { color: 0x5a5c5e, rough: .7, skin: true },
  timber: { color: 0x6c5843, rough: .85, skin: true },
  bark: { color: 0x5b4a3b, rough: .95, skin: true },
  wood: { color: 0xb99a6c, rough: .9 },
  load: { color: 0x1a1a1b, rough: .95 },
  coilsteel: { color: 0xb4b8bb, rough: .28, metal: .85 },
  accent2: { color: 0x5e3327, rough: .55, skin: true },
  load2: { color: 0x1d1e20, rough: .5, metal: .3 },
  cover: { color: 0x8f9597, rough: .42, metal: .35, skin: true },
  hoodmark: { color: 0x17181a, rough: .5 },
  hatch: { color: 0xb9bcbc, rough: .55, skin: true },
  rotary: { color: 0xd8d9d5, rough: .5, skin: true },
  flat: { color: 0x2a2c2f, rough: .6, skin: true },
  roof: { color: 0x9ea2a3, rough: .45, metal: .3, skin: true },
  board2: { color: 0x17181a, rough: .5 },
  inside: { color: 0x7d827e, rough: .75 },
  seat: { color: 0x1b1c1e, rough: .85 },
  screen: { color: 0x0c1b26, rough: .2, glow: 0x4d93c4, power: .7 },
  boxA: { color: 0x1c3f66, rough: .5, skin: true },
  boxB: { color: 0xb4b6b2, rough: .5, skin: true },
};

function random(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Light road wear. The map stays close to white: it tints any role colour.
let shared;
function weathering() {
  if (shared !== undefined) return shared;
  if (typeof document === 'undefined') return shared = null;
  const size = 1024, rand = random(1827);
  const layer = fill => { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = fill; x.fillRect(0, 0, size, size); return [c, x]; };
  const [colour, c] = layer('#f3f3f2'), [rough, r] = layer('#00c000');
  const wrap = (x, y, w, h, draw) => { for (const dx of [0, -size]) for (const dy of [0, -size]) if (x + w + dx > 0 && x + dx < size && y + h + dy > 0 && y + dy < size) draw(dx, dy); };
  for (let i = 0; i < 90; i++) {
    const x = rand() * size, y = rand() * size, q = 40 + rand() * 170, a = .03 + rand() * .07;
    wrap(x - q, y - q, 2 * q, 2 * q, (dx, dy) => {
      for (const [ctx, tint] of [[c, rand() < .5 ? '96,84,70' : '255,255,255'], [r, rand() < .6 ? '0,255,0' : '0,120,0']]) {
        const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q); g.addColorStop(0, `rgba(${tint},${a * (ctx === r ? 2.4 : 1)})`); g.addColorStop(1, `rgba(${tint},0)`);
        ctx.fillStyle = g; ctx.fillRect(x + dx - q, y + dy - q, 2 * q, 2 * q);
      }
    });
  }
  for (let i = 0; i < 520; i++) {
    const x = rand() * size, y = rand() * size, l = 60 + rand() * 260, w = .6 + rand() * 3, a = .03 + rand() * .09;
    wrap(x, y, w, l, (dx, dy) => {
      for (const [ctx, tint] of [[c, '70,60,50'], [r, '0,255,0']]) {
        const g = ctx.createLinearGradient(0, y + dy, 0, y + dy + l); g.addColorStop(0, `rgba(${tint},${a})`); g.addColorStop(1, `rgba(${tint},0)`);
        ctx.fillStyle = g; ctx.fillRect(x + dx, y + dy, w, l);
      }
    });
  }
  const grain = c.getImageData(0, 0, size, size), d = grain.data;
  for (let i = 0; i < d.length; i += 4) { const n = (rand() - .5) * 7; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  c.putImageData(grain, 0, 0);
  const texture = (canvas, space) => { const t = new T.CanvasTexture(canvas); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (space) t.colorSpace = space; return t; };
  colour.name = 'desgaste'; rough.name = 'rugosidade';
  return shared = { map: texture(colour, T.SRGBColorSpace), roughnessMap: texture(rough) };
}

// Tangent space maps drawn from small height fields: diamond plate for the
// walkways, and the slight waviness of sheet steel for painted panels.
let reliefs;
function relief() {
  if (reliefs !== undefined) return reliefs; if (typeof document === 'undefined') return reliefs = null;
  const make = (size, repeat, power, height) => {
    const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), image = x.createImageData(size, size), h = new Float32Array(size * size);
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) h[j * size + i] = height(i / size, j / size); const at = (i, j) => h[((j + size) % size) * size + (i + size) % size];
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const u = (at(i - 1, j) - at(i + 1, j)) * power, v = (at(i, j + 1) - at(i, j - 1)) * power, l = Math.hypot(u, v, 1), o = (j * size + i) * 4; image.data[o] = 127.5 + 127.5 * u / l; image.data[o + 1] = 127.5 + 127.5 * v / l; image.data[o + 2] = 127.5 + 127.5 / l; image.data[o + 3] = 255; }
    x.putImageData(image, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 8; return t;
  };
  const bar = (u, v, a) => { const c = Math.cos(a), s = Math.sin(a), p = u * c + v * s, q = -u * s + v * c, d = (p / .34) ** 2 + (q / .1) ** 2; return Math.max(0, 1 - d) ** .5; };
  const plate = (u, v) => { u = u * 8 % 1; v = v * 8 % 1; return Math.max(bar(u - .25, v - .25, .785), bar(u - .75, v - .75, .785), bar(u - .75, v - .25, -.785), bar(u - .25, v - .75, -.785)); };
  const TAU = Math.PI * 2, sheet = (u, v) => Math.sin(TAU * (3 * u + Math.sin(TAU * v) * .4)) * .5 + Math.sin(TAU * (5 * v + Math.sin(TAU * 2 * u) * .3)) * .4;
  return reliefs = { deck: make(512, 9, 1.6, plate), skin: make(256, 1.6, .55, sheet) };
}

export const finishes = { ns: 'Livery', clay: 'White' };

// Baked shading also has to dim reflections, or black paint would ignore it.
function dimReflections(material) {
  material.onBeforeCompile = shader => { shader.fragmentShader = shader.fragmentShader.replace('#include <aomap_fragment>', `#include <aomap_fragment>
#ifdef USE_COLOR
  float shut = clamp(vColor.r * 1.12, 0., 1.); reflectedLight.indirectSpecular *= shut;
  #ifdef USE_CLEARCOAT
    clearcoatSpecularIndirect *= shut;
  #endif
#endif`); };
  material.customProgramCacheKey = () => 'baked-shade';
}

export function palette(paint = {}) {
  const set = {}, skin = weathering(), bump = relief();
  for (const [role, base] of Object.entries(roles)) {
    const spec = { ...base, ...(paint[role] === undefined ? {} : typeof paint[role] === 'object' ? paint[role] : { color: paint[role] }) };
    const m = new T.MeshPhysicalMaterial({ color: spec.color, roughness: spec.rough, metalness: spec.metal ?? 0, clearcoat: spec.coat ?? 0, clearcoatRoughness: .18 });
    if (!spec.coat) { const plain = new T.MeshStandardMaterial({ color: spec.color, roughness: spec.rough, metalness: spec.metal ?? 0 }); m.dispose(); set[role] = plain; } else set[role] = m;
    const material = set[role]; material.name = role; material.vertexColors = true; dimReflections(material);
    if (bump && (role === 'deck' || spec.skin)) { material.normalMap = role === 'deck' ? bump.deck : bump.skin; material.normalScale.setScalar(role === 'deck' ? .8 : .16); }
    if (spec.clear) { material.transparent = true; material.opacity = spec.clear; material.depthWrite = false; }
    if (spec.glow) { material.emissive.setHex(spec.glow); material.emissiveIntensity = spec.power; }
    if (spec.skin && skin) { material.map = skin.map; material.roughnessMap = skin.roughnessMap; material.roughness = Math.min(1, spec.rough * 1.33); }
    material.userData = { livery: { color: spec.color, rough: material.roughness, metal: spec.metal ?? 0, coat: spec.coat ?? 0, glow: spec.power ?? 0, map: material.map, roughnessMap: material.roughnessMap } };
  }
  return set;
}

const clay = { cavity: 0x6f7173, glass: 0x2b3136, grille: 0xa9abab, letter: 0x55585a, mark: 0x55585a, steel: 0xd2d3d2, wheel: 0xcfd0ce, truck: 0xd9dad8, gear: 0xcfd0ce, frame: 0xdfe0de, hose: 0xbfc0bf, load: 0xc9cac8, reflect: 0xe0a21c, lining: 0xcfd0ce, hoodmark: 0x55585a, board2: 0xdfe0de, coilsteel: 0xd8d9d8, deck: 0xd6d7d5, bark: 0xd2d3d1, wood: 0xe4e4e1, inside: 0xc9cbc9, seat: 0x8a8d8d, screen: 0x3c4448 };
export function applyFinish(materials, finish) {
  for (const [role, m] of Object.entries(materials)) {
    const o = m.userData.livery, plain = finish === 'clay';
    m.color.setHex(plain ? clay[role] ?? 0xecedeb : o.color);
    m.roughness = plain ? role === 'glass' ? .1 : .62 : o.rough; m.metalness = plain ? 0 : o.metal;
    if ('clearcoat' in m) m.clearcoat = plain && role !== 'glass' ? 0 : o.coat;
    if (o.glow) m.emissiveIntensity = plain ? .05 : o.glow;
    m.map = plain ? null : o.map; m.roughnessMap = plain ? null : o.roughnessMap; m.needsUpdate = true;
  }
}
