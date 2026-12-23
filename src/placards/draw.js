// Draws a placard as standalone SVG. One unit is one millimeter and the center is at zero, with y pointing down.
import glyphs from './glyphs.js';
import { palette } from './catalog.js';
import { symbols } from './symbols.js';

const { black, white, red, orange } = palette;
const CAP = 686, EDGE = 250 / Math.SQRT2, LINE = 225 / Math.SQRT2, SQUARE = 362 / Math.SQRT2, SQUARE_LINE = 387 / Math.SQRT2;
export const MIN = 20, MAX = 4096;
const n = v => +v.toFixed(2), poly = (points, fill) => `<path fill="${fill}" d="M${points.map(p => p.map(n).join(' ')).join('L')}z"/>`;
const diamond = (r, fill, cy = 0) => poly([[0, cy - r], [r, cy], [0, cy + r], [-r, cy]], fill);
const rect = (x, y, w, h, fill) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill);
// Outline whose outer corners sit at r, drawn as a filled ring so that scaling tools keep its weight.
const ring = (r, w, fill) => { const q = r - w * Math.SQRT2, d = v => `M0 ${n(-v)}L${n(v)} 0 0 ${n(v)} ${n(-v)} 0z`; return `<path fill="${fill}" fill-rule="evenodd" d="${d(r)}${d(q)}"/>`; };
// The slice of a diamond of half diagonal r between two heights, and between two verticals.
function slice(r, y0, y1, fill) { const a = Math.max(y0, -r), b = Math.min(y1, r), w = y => r - Math.abs(y), right = [[w(a), a], ...(a < 0 && b > 0 ? [[r, 0]] : []), [w(b), b]]; return poly([...right, ...right.map(([x, y]) => [-x, y]).reverse()], fill); }
function stripe(r, x0, x1, y1, fill) { const top = x => -(r - Math.abs(x)), foot = x => Math.min(y1, r - Math.abs(x)), xs = [x0, ...(x0 < 0 && x1 > 0 ? [0] : []), x1]; return poly([...xs.map(x => [x, top(x)]), ...xs.map(x => [x, foot(x)]).reverse()].filter(([x]) => Math.abs(x) <= r), fill); }

// Capitals as outlines. Picks the widest cut that fits, then narrows the narrowest one if it still does not.
const cuts = [100, 80, 62], width = (s, w, cap) => [...s].reduce((sum, c) => sum + glyphs[w][c][0], 0) * cap / CAP, widest = (s, cap, room) => cuts.find(w => width(s, w, cap) <= room) ?? 62;
function text(s, y, cap, room, fill, cut = widest(s, cap, room)) {
  const size = cap / CAP, wide = w => width(s, w, cap), squeeze = Math.min(1, room / wide(cut));
  let at = -wide(cut) * squeeze / 2, out = '';
  for (const c of s) { const [adv, d] = glyphs[cut][c]; if (d) out += `<path transform="matrix(${+(size * squeeze).toFixed(5)} 0 0 ${+size.toFixed(5)} ${n(at)} ${n(y + cap / 2)})" d="${d}"/>`; at += adv * size * squeeze; }
  return `<g fill="${fill}">${out}</g>`;
}
function symbol(name, cy, w, h, fill, cx = 0) { const { box: [x, y, bw, bh], art } = symbols[name], s = Math.min(w / bw, h / bh); return `<g fill="${fill}" transform="matrix(${+s.toFixed(5)} 0 0 ${+s.toFixed(5)} ${n(cx - (x + bw / 2) * s)} ${n(cy - (y + bh / 2) * s)})">${art}</g>`; }
const room = (y, cap) => 2 * (LINE - Math.abs(y) - cap / 2) - 24;

// Below 100 px the words turn to noise, and below 48 px so does the inner line.
export const detailFor = (size, wanted = 'auto') => wanted === 'both' || wanted === 'auto' && size < 100 ? (size >= 48 ? 'compact' : 'tiny') : wanted === 'auto' ? 'full' : wanted;

const lineCaps = { 'ORGANIC,PEROXIDE': [30, 30], 'SPONTANEOUSLY,COMBUSTIBLE': [25, 25], 'NON-FLAMMABLE,GAS': [38, 38], 'DANGEROUS,WHEN WET': [36, 36], 'INHALATION,HAZARD': [36, 36], 'BLASTING,AGENTS': [30, 30] };
function words(lines, ink, top) {
  if (lines.length === 1) return text(lines[0], top, 41, room(top, 41), ink);
  const [a, b] = lineCaps[lines.join()] ?? [38, 38], gap = 9, y0 = top - (b + gap) / 2, y1 = top + (a + gap) / 2, cut = Math.min(widest(lines[0], a, room(y0, a)), widest(lines[1], b, room(y1, b)));
  return text(lines[0], y0, a, room(y0, a), ink, cut) + text(lines[1], y1, b, room(y1, b), ink, cut);
}
const idPanel = (id, big, ink = black) => big ? rect(-139, -34, 278, 104, black) + rect(-133, -28, 266, 92, white) + text(id, 18, 80, 250, ink) : rect(-109, -41.500, 218, 103, black) + rect(-107.500, -40, 215, 100, white) + text(id, 10, 88, 203, ink);

function face(p, o, detail) {
  const full = detail === 'full', only = detail === 'symbol' || detail === 'number' ? detail : '', tiny = detail === 'tiny' || !!only, ink = p.ink, id = !p.noId && o.id && !tiny ? o.id : '', lines = p.text[o.text] ?? null, small = symbols[`${p.symbol}Small`] ? `${p.symbol}Small` : p.symbol;
  const foot = id && p.whiteFoot, half = p.lower ?? (foot ? white : null), cut = foot ? 60 : 0;
  // The first color runs one unit under the second, so no seam or fringe shows between them.
  let s = half ? slice(EDGE, -EDGE, cut + 1, p.fill) + slice(EDGE, cut, EDGE, half) : diamond(EDGE, p.fill);
  // Corrosive and radioactive keep the split color inside the inner line.
  if (p.upper) { const [fill, rule] = p.upper, y = only === 'symbol' ? 40 : tiny ? -6 : rule; if (p.fill === black) s = diamond(EDGE, white) + slice(tiny ? EDGE : LINE, y, EDGE, black); else s += slice(tiny ? EDGE : LINE, -EDGE, y, fill); }
  if (p.layout === 'stripes') { const count = tiny ? 3 : 7, w = tiny ? 50 : 25; for (let i = 0; i < count; i++) { const x = (i - (count - 1) / 2) * w * 2; s += stripe(EDGE, x - w / 2, x + w / 2, EDGE, red); } }
  if (p.layout === 'nine') { const count = tiny ? 3 : 7, y = -25.4, w = tiny ? 26 : (LINE + y) * 2 / 13; for (let i = 0; i < count; i++) { const x = (i - (count - 1) / 2) * w * 2; s += stripe(tiny ? EDGE : LINE, x - w / 2, x + w / 2, y, black); } }
  if (p.layout === 'dangerous') {
    const r = EDGE - 18, h = full ? 42 : 48; s += slice(r, -r, -h, red) + slice(r, h, r, red);
    for (const side of [-1, 1]) { const x = y => side * (r - Math.abs(y)), t = 4.5 * side; s += poly([[x(-h), -h], [x(0), 0], [x(h), h], [x(h) - t, h], [x(0) - t, 0], [x(-h) - t, -h]], red); }
    return s + (tiny ? '' : text('DANGEROUS', 0, full ? 41 : 56, full ? 262 : 258, black));
  }
  const line = p.fill === black || foot ? black : ink, digitInk = foot ? red : ink, mark = o.symbolInk ?? p.symbolInk ?? ink;
  if (!tiny) s += foot ? ring(LINE, 3, ink) + `<path fill="${black}" d="M${n(LINE - 60)} 60L0 ${n(LINE)} ${n(60 - LINE)} 60h${n(3 * Math.SQRT2)}L0 ${n(LINE - 3 * Math.SQRT2)} ${n(LINE - 60 - 3 * Math.SQRT2)} 60z"/>` : ring(LINE, full ? 3 : 6, line);

  if (p.layout === 'inhalation') {
    const y = tiny ? -4 : full ? -65 : -28, top = tiny ? EDGE : LINE, half = (top + y) / 2, cy = y - half; s += diamond(half, black, cy) + symbol(full ? 'skull' : small, cy, half * (full ? 1.04 : 1.12), half * (full ? 1.04 : 1.12), white);
    if (id) s += idPanel(id, !full); else if (full && lines) s += words(lines, ink, 6);
  } else if (only === 'symbol' && p.symbol) {
    s += p.upper ? symbol(small, -34, 176, 124, mark) : symbol(small, -4, 196, 176, mark);
  } else if (p.id.startsWith('explosive') && only !== 'number') {
    const mark = p.division + (full ? o.group : ''), blast = p.symbol;
    if (blast) s += symbol(full ? 'explosion' : small, full ? -78 : -58, full ? 128 : 118, full ? 90 : 112, ink) + text(mark, full ? 57 : tiny ? 54 : 58, full ? 41 : tiny ? 106 : 74, full ? 120 : tiny ? 160 : 124, ink);
    else s += text(p.division, full ? -72 : tiny ? 9 : 0, full ? 64 : tiny ? 124 : 112, full ? 130 : 230, ink) + (full ? text(o.group, 62, 32, 60, ink) : '');
    if (full && lines) s += words(lines, ink, blast ? 0 : 6);
  } else if (id) {
    s += idPanel(id, !full); if (p.symbol) s += symbol(full ? p.symbol : small, full ? -87 : -78, full ? 92 : 80, full ? 82 : 72, mark);
  } else if (p.symbol && !only) {
    const split = p.upper && !full;
    s += full ? symbol(p.symbol, p.upper ? (p.symbol === 'corrosion' ? -78 : -80) : lines?.length === 2 ? -92 : -86, p.symbol === 'corrosion' ? 134 : 116, p.upper ? 82 : lines?.length === 2 ? 80 : 92, mark) : symbol(small, split ? (tiny ? -62 : -82) : tiny ? -68 : -54, split && !tiny ? 110 : 128, split ? (tiny ? 98 : 78) : tiny ? 112 : 108, mark);
    if (full && lines) s += words(lines, ink, p.upper ? 4 : p.id === 'organic-peroxide' ? 41 : p.lower ? 0 : lines.length === 2 ? 8 : 4);
  }

  // Class or division number in the lower corner.
  if (only === 'number' && !p.upper && !p.layout) s += text(p.groups ? p.division : p.digit, 9, 142, 216, ink);
  else if (p.digit && only !== 'symbol' && (full || !p.id.startsWith('explosive'))) {
    const small = p.digit.length > 1, y = full ? (small ? 104 : 112) : tiny ? 54 : id ? 98 : p.symbol ? 70 : 60, cap = full ? 41 : tiny ? 106 : id ? 48 : small ? 72 : 84, fit = full ? 58 : tiny ? 134 : id ? 50 : small ? 104 : 128;
    s += text(p.digit, p.layout === 'nine' && full ? 100 : y, cap, fit, digitInk); if (p.layout === 'nine') s += full ? rect(-14, 126, 28, 5, ink) : id ? rect(-19, 131, 38, 6, ink) : rect(-32, 110, 64, 11, ink);
  }
  return s;
}

function marking(p, o, wanted) {
  const detail = wanted === 'symbol' || wanted === 'number' ? (o.size >= 48 ? 'compact' : 'tiny') : wanted, full = detail === 'full', tiny = detail === 'tiny', id = o.id || p.number || '', base = diamond(EDGE, white), border = ring(EDGE, tiny ? 16 : full ? 3 : 7, black);
  if (p.layout === 'plain') return base + border + (tiny ? text(id, 0, 88, 250, black) : text(id, 10, 88, full ? 203 : 236, black));
  if (p.layout === 'panel') return rect(-200, -80, 400, 160, black) + rect(-185, -65, 370, 130, orange) + text(id, 0, 100, 330, black);
  if (p.layout === 'hot') return base + border + (o.id && !tiny ? text('HOT', -82, 50, 150, black) + text(o.id, 10, 88, full ? 203 : 236, black) : text('HOT', 0, 100, 226, black));
  if (p.layout === 'marine') return base + ring(EDGE, tiny ? 14 : 7, black) + symbol(full ? 'environment' : 'environmentSmall', full ? -6 : 0, full ? 164 : 205, full ? 180 : 170, black);
  if (p.layout === 'limited') return base + slice(EDGE, -EDGE, -EDGE / 2, black) + slice(EDGE, EDGE / 2, EDGE, black) + ring(EDGE, tiny ? 14 : 6, black);
  // Fumigant sign, 400 by 300 mm.
  let s = rect(-200, -150, 400, 300, black) + rect(-196, -146, 392, 292, white);
  if (!full) return rect(-200, -150, 400, 300, black) + rect(-184, -134, 368, 268, white) + symbol('skullSmall', tiny ? 0 : -28, 250, tiny ? 210 : 150, black) + (tiny ? '' : text('DANGER', 90, 48, 330, black));
  s += text('DANGER', -122, 27, 340, black) + symbol('skull', -75, 90, 56, black);
  const name = o.fumigant || '(FUMIGANT NAME)', rows = ['THIS UNIT IS UNDER FUMIGATION', `WITH ${name} APPLIED ON`, `DATE ${o.date || '..........'}   TIME ${o.time || '..........'}`, `VENTILATED ON ${o.vented || '..........'}`, 'DO NOT ENTER'];
  rows.forEach((r, i) => { s += text(r, -25 + i * 36, 25, 372, black); }); return s;
}

const placard = p => !!p.division;
export const accepts = p => ({ id: placard(p) ? !p.noId : !!(p.number || p.layout === 'hot'), square: placard(p), words: placard(p) && p.text.length > 0 });

// options: id, text (index, or -1 for none), group, square, edge, symbolInk, size, detail, background.
export function draw(p, options = {}) {
  const o = { text: 0, group: '', size: 512, detail: 'auto', ...options }, detail = detailFor(o.size, o.detail), square = o.square && placard(p);
  const half = square ? SQUARE_LINE : ['panel', 'fumigant'].includes(p.layout) ? 200 : EDGE;
  let art = placard(p) ? face(p, o, detail) : marking(p, o, detail); if (o.edge && placard(p)) art += ring(EDGE, detail === 'full' ? 1.5 : 5, black);
  if (square) art = diamond(SQUARE_LINE, black) + diamond(detail !== 'full' && detail !== 'compact' ? SQUARE - 14 : SQUARE, white) + art;
  if (o.background) art = rect(-half, -half, half * 2, half * 2, o.background) + art;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${o.size}" height="${o.size}" viewBox="${[-half, -half, half * 2, half * 2].map(n).join(' ')}">${o.title ? `<title>${o.title}</title>` : ''}${art}</svg>`;
}
