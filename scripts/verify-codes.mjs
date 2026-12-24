// Reads every code back and checks the ones that the 3D models point to.
import { every, families, read } from '../src/codes/catalog.js';
import { codesOf, modelsFor } from '../src/codes/models.js';
import { fleet } from '../src/fleet/registry.js';

const codes = every(), known = new Set(codes), problems = [];
if (known.size !== codes.length) problems.push('repeated code');
for (const code of codes) { const r = read(code); if (!/^[A-Z]\d{3}$/.test(code) || !r.valid || r.fields.some(f => f.state !== 'ok' || !f.meaning)) problems.push(code); }
for (const bad of ['N100', 'X123']) if (read(bad)) problems.push(`${bad} should not exist`);
for (const bad of ['C154', 'A920', 'T630', 'M130', 'Q820', 'K235']) if (read(bad).valid) problems.push(`${bad} should be unused`);
for (const [code, text] of [['C114', 'Gravity'], ['T178', '117J100W'], ['T389', '112J340W'], ['F483', 'Center beam'], ['M930', 'Caboose'], ['V900', 'Two levels'], ['B537', 'Plug doors'], ['U285', 'Dry van']]) { const r = read(code); if (!r.fields.some(f => f.meaning?.includes(text))) problems.push(`${code} does not say ${text}`); }
for (const m of fleet) { const p = codesOf(m); if (!p.length || p.some(x => !codes.some(c => [...x].every((d, i) => d === 'x' || d === c[i])))) problems.push(`${m.id} has no valid code`); }
if (!modelsFor('C114').some(m => m.id === 'covered-hopper')) problems.push('C114 does not find the covered hopper');
if (problems.length) { console.error(problems.slice(0, 20).join('\n')); process.exit(1); }
console.log(`${codes.length} codes in ${Object.keys(families).length} families, no problems`);
