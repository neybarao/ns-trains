// Draws every placard with every choice it takes, at each detail level, and checks the result.
import { placards } from '../src/placards/catalog.js';
import { accepts, draw } from '../src/placards/draw.js';

let count = 0; const problems = [];
if (new Set(placards.map(p => p.id)).size !== placards.length) problems.push('repeated id');
for (const p of placards) {
  const can = accepts(p), numbers = can.id ? ['', '1267'] : [''], groups = ['', ...p.groups ?? ''], words = [...p.text.keys(), -1];
  for (const size of [20, 48, 100, 4096]) for (const detail of ['auto', 'full', 'both', 'symbol', 'number']) for (const id of numbers) for (const group of groups) for (const text of words) for (const square of can.square ? [false, true] : [false]) {
    const svg = draw(p, { size, detail, id, group, text, square, edge: true, background: '#ffffff', title: p.name }); count++;
    if (/NaN|undefined|null|Infinity/.test(svg) || !svg.includes(`width="${size}" height="${size}"`)) problems.push(`${p.id} ${JSON.stringify({ size, detail, id, group, text, square })}`);
  }
}
if (problems.length) { console.error(problems.slice(0, 20).join('\n')); process.exit(1); }
console.log(`${placards.length} placards and markings, ${count} drawings, no problems`);
