import { fleet } from '../fleet/registry.js';

// The codes each 3D model fits, read from its published size and equipment.
// An x marks a digit that the published data does not settle.
const cars = {
  'boxcar-60': ['B537', 'B637'], 'boxcar-50': ['B3x5', 'B4x5'], 'covered-coil': ['E1x2', 'E2x2'], 'open-coil': ['E5x2', 'E6x2'], 'gondola-52': ['G4xx', 'G5xx'], 'gondola-65': ['G6xx', 'G7xx'],
  centerbeam: ['F483'], 'bulkhead-flat': ['F343'], 'flat-89': ['F1x6'], 'frame-flat': ['F2x6'], 'coal-gondola': ['J3xx'], 'open-hopper': ['H3xx'], 'covered-hopper': ['C114'], 'cement-hopper': ['C112'],
  'tank-117': ['T178'], 'tank-pressure': ['T389'], 'autorack-tri': ['V4xx'], 'autorack-bi': ['V9xx'], 'well-53': ['S61x'],
  'boxcar-86': ['A837'], 'reefer-72': ['R56x', 'R66x'], woodchip: ['E80x', 'E70x'], 'depressed-flat': ['F431'], pulpwood: ['L026', 'L027'], 'rapid-hopper': ['K380'], 'plastic-hopper': ['C214', 'C314'],
  'tank-acid': ['T054'], 'tank-hcl': ['T055'], 'tank-stainless': ['T067', 'T077', 'T087', 'T097'], 'tank-co2': ['T956', 'T946'], 'autorack-uni': ['V0xx'], 'well-53-3': ['S63x'], 'well-40-5': ['S162'], 'spine-car': ['Q151'], 'piggyback-flat': ['P8x3'], caboose: ['M930'],
};
function locomotive(m) {
  const hp = +(m.hp.replace(/,/g, '').match(/\d+/) ?? [0])[0], power = hp < 1000 ? 0 : Math.min(9, Math.floor(hp / 500) - 1);
  return [`D${m.group === 'Slugs' ? 6 : m.id === 'sw1001' ? 3 : 1}${m.axles === 'C-C' ? 2 : 1}${power}`];
}
export const codesOf = m => m.kind === 'loco' ? locomotive(m) : cars[m.id] ?? [];
const fits = (pattern, code) => [...pattern].every((c, i) => c === 'x' || c === code[i]);
export const modelsFor = code => fleet.filter(m => codesOf(m).some(p => fits(p, code)));
