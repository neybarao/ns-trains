import '../theme.js';
import { byId, groups, placards } from './catalog.js';
import { MAX, MIN, accepts, detailFor, draw } from './draw.js';

const $ = id => document.getElementById(id), el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const press = (box, value) => box.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(value)));
const state = { id: null, size: 256, detail: 'auto', background: 'none', color: '#f3f4f3' };
const details = { auto: 'Auto', full: 'Full', both: 'Symbol and number', symbol: 'Symbol', number: 'Number' }, sizes = [20, 24, 32, 48, 64, 128, 256, 512, 1024, 2048];
const paper = () => ({ none: '', white: '#ffffff', color: state.color })[state.background], number = () => /^\d{4}$/.test($('number').value) ? $('number').value : '';
const uri = svg => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

let toast; const say = text => { clearTimeout(toast); $('status').textContent = text; toast = setTimeout(() => { $('status').textContent = ''; }, 3600); };

// What the current choices mean for one placard. Choices it does not take are dropped.
function options(p, more) {
  const can = accepts(p), here = p.id === state.id;
  return { size: state.size, detail: state.detail, background: paper(), title: p.name, square: can.square && $('square').checked, edge: $('edge').checked, id: here && can.id ? number() : '', text: here && can.words ? +$('words').value : 0, group: here && p.groups ? $('group').value : '', symbolInk: here && p.symbolInks ? $('ink').value : undefined, ...(here && p.layout === 'fumigant' ? Object.fromEntries(['fumigant', 'date', 'time', 'vented'].map(k => [k, $(k).value.toUpperCase().replace(/[^A-Z0-9.,\-/()' ]/g, '')])) : {}), ...more };
}

function hint(p) {
  const can = accepts(p), level = detailFor(state.size, state.detail), notes = [];
  if (p.noId) notes.push(`US rules do not allow an ID number on the placard for ${p.noId}.`);
  if (can.id && number() && ['tiny', 'symbol', 'number'].includes(level) && !p.number) notes.push('The ID number does not fit this detail level, so it is left out. Use 48 px or more with Auto.');
  if (p.must && $('words').value === '-1' && !(p.id === 'oxygen' && number())) notes.push('US rules require the word on this placard.');
  if (p.square) notes.push(`White square: ${p.square[0].toLowerCase()}${p.square.slice(1)}.`);
  if (p.whiteFoot && number()) notes.push('With an ID number, rail uses a white lower corner.');
  $('hint').textContent = notes.join(' '); $('hint').hidden = !notes.length;
  $('detail-note').textContent = state.detail !== 'auto' ? '' : level === 'full' ? 'Auto shows the full design from 100 px.' : 'Below 100 px, Auto drops the words and enlarges the symbol and number.'; $('detail-note').hidden = !$('detail-note').textContent;
}

function render() {
  const p = byId[state.id], svg = draw(p, options(p)), small = state.size <= 128;
  const img = el('img', { src: uri(svg), alt: `${p.name} placard` }); $('show').replaceChildren(img);
  $('show').className = `show${state.background === 'none' ? '' : ' solid'}`; $('show').style.background = paper();
  $('actual').hidden = !small; if (small) $('actual-box').replaceChildren(el('img', { src: uri(svg), alt: '', width: state.size, height: state.size }));
  $('all-note').textContent = `${placards.length} PNG and ${placards.length} SVG, ${state.size} px`; press($('sizes'), state.size); hint(p);
}

function select(id, { push = true, scroll = false } = {}) {
  const p = byId[id] ?? byId.flammable, can = accepts(p); state.id = p.id;
  $('title').replaceChildren(el('b', { textContent: p.name })); $('subtitle').textContent = p.division ? `${p.division === 'Mixed' ? 'Mixed load' : p.division.includes('.') ? `Division ${p.division}` : `Class ${p.division}`} · ${p.use}` : p.use; document.title = `${p.name} placard · NS Trains`;
  $('words').replaceChildren(...p.text.map((lines, i) => el('option', { value: i, textContent: lines.join(' ') })), el('option', { value: -1, textContent: 'No words, international style' }));
  $('group').replaceChildren(el('option', { value: '', textContent: 'None' }), ...[...p.groups ?? ''].map(g => el('option', { value: g, textContent: `${p.division}${g}` })));
  $('number').value = p.number ?? ''; $('number').placeholder = p.un ? `For example ${p.un}` : 'Four digits'; $('ink').value = '#000';
  $('words-box').hidden = !can.words; $('group-box').hidden = !p.groups; $('number-box').hidden = !can.id; $('ink-box').hidden = !p.symbolInks; $('fumigant-box').hidden = p.layout !== 'fumigant'; $('square-box').hidden = $('edge-box').hidden = !can.square;
  $('source').href = p.source; $('source').textContent = `49 CFR ${p.cfr}`;
  $('content').hidden = !(can.words || can.id || can.square || p.layout === 'fumigant');
  if (push) history.pushState(null, '', `?placard=${p.id}`); document.querySelectorAll('.card').forEach(c => c.setAttribute('aria-current', c.dataset.id === p.id)); render(); if (scroll) $('maker').scrollIntoView();
}
const linked = () => new URLSearchParams(location.search).get('placard'), step = n => select(placards[(placards.findIndex(p => p.id === state.id) + n + placards.length) % placards.length].id);
$('prev').onclick = () => step(-1); $('next').onclick = () => step(1); addEventListener('popstate', () => select(linked(), { push: false }));

$('options').onsubmit = e => e.preventDefault(); $('number').oninput = () => { $('number').value = $('number').value.replace(/\D/g, ''); render(); };
for (const id of ['words', 'group', 'ink', 'square', 'edge']) $(id).onchange = render; for (const id of ['fumigant', 'date', 'time', 'vented']) $(id).oninput = render;

function resize(v, typed) { const ok = Number.isInteger(v) && v >= MIN && v <= MAX; for (const id of ['png', 'svg', 'copy', 'all']) $(id).disabled = !ok; if (!ok) return; state.size = v; if (!typed) $('size').value = v; render(); }
const chip = (box, id, label, run) => { const b = el('button', { type: 'button', textContent: label, onclick: run }); b.dataset.v = id; box.append(b); };
for (const s of sizes) chip($('sizes'), s, `${s}`, () => resize(s)); $('size').oninput = () => resize($('size').valueAsNumber, true);
// Leaving the field with a value out of range goes to the nearest allowed size.
$('size').onchange = () => resize(Math.min(MAX, Math.max(MIN, Math.round($('size').valueAsNumber || state.size))));
for (const [id, label] of Object.entries(details)) chip($('details'), id, label, () => { state.detail = id; press($('details'), id); render(); });

function background(id) { state.background = id; press($('backgrounds'), id); render(); }
for (const [id, label] of Object.entries({ none: 'None', white: 'White', color: 'Color' })) { const i = el('i', { className: id === 'none' ? 'checker' : '' }); if (id !== 'none') i.style.background = id === 'white' ? '#fff' : state.color; const n = id === 'color' ? el('label', {}, i, label, el('input', { type: 'color', value: state.color, ariaLabel: 'Pick a background color', oninput: e => { state.color = i.style.background = e.target.value; background('color'); }, onclick: () => background('color') })) : el('button', { type: 'button', onclick: () => background(id) }, i, label); n.dataset.v = id; $('backgrounds').append(n); }

const download = (blob, name) => { const url = URL.createObjectURL(blob), a = el('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); };
async function png(svg, size) { const img = new Image(size, size); img.src = uri(svg); await img.decode(); const c = el('canvas', { width: size, height: size }); c.getContext('2d').drawImage(img, 0, 0, size, size); const blob = await new Promise(r => c.toBlob(r, 'image/png')); if (!blob) throw new Error('empty PNG'); return blob; }
const name = (p, o) => ['placard', p.id, p.groups && o.group && o.group.toLowerCase(), o.id !== p.number && o.id, o.square && 'square', o.size].filter(Boolean).join('-');
async function work(job) { const buttons = ['png', 'svg', 'copy', 'all'].map($); buttons.forEach(b => { b.disabled = true; }); try { say(await job()); } catch (e) { console.error(e); say('That did not work. Try a smaller size.'); } finally { buttons.forEach(b => { b.disabled = false; }); } }
const now = () => { const p = byId[state.id], o = options(p); return { p, o, svg: draw(p, o) }; };
$('png').onclick = () => work(async () => { const { p, o, svg } = now(); download(await png(svg, o.size), `${name(p, o)}.png`); return `Downloaded a ${o.size} × ${o.size} px PNG`; });
$('svg').onclick = () => work(async () => { const { p, o, svg } = now(); download(new Blob([svg], { type: 'image/svg+xml' }), `${name(p, o)}.svg`); return `Downloaded a ${o.size} × ${o.size} px SVG`; });
$('copy').onclick = () => work(async () => { await navigator.clipboard.writeText(now().svg); return 'SVG copied'; });
$('all').onclick = () => work(async () => {
  say('Building the ZIP'); const { zipSync, strToU8 } = await import('three/examples/jsm/libs/fflate.module.js'), files = {};
  for (const p of placards) { const o = options(p, p.number ? { id: p.number } : {}), svg = draw(p, o), n = name(p, o); files[`svg/${n}.svg`] = strToU8(svg); files[`png/${n}.png`] = new Uint8Array(await (await png(svg, o.size)).arrayBuffer()); }
  download(new Blob([zipSync(files, { level: 6 })], { type: 'application/zip' }), `placards-${state.size}.zip`); return `Downloaded ${placards.length} placards in two formats`;
});

function grid() {
  const words = $('search').value.toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
  $('grid').replaceChildren(...groups.map(group => {
    const items = placards.filter(p => p.group === group && words.every(w => `${p.name} ${p.division ?? ''} ${p.group} ${p.use} ${p.un ?? ''} ${p.text.flat().join(' ')}`.toLowerCase().includes(w))); if (!items.length) return null; n += items.length;
    return el('section', { className: 'group' }, el('h3', { textContent: group }), el('div', { className: 'cards' }, ...items.map(p => { const a = el('a', { className: 'card', href: `?placard=${p.id}`, onclick: e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); select(p.id, { scroll: true }); } }, el('img', { src: uri(draw(p, { size: 200, edge: p.fill === '#fff' || p.fill === '#000' })), alt: '', width: 200, height: 200 }), el('strong', { textContent: p.name }), el('span', { textContent: p.use })); a.dataset.id = p.id; a.setAttribute('aria-current', p.id === state.id); return a; })));
  }).filter(Boolean)); $('empty').hidden = n > 0;
}
$('search').oninput = grid;

$('size').value = state.size; press($('details'), 'auto'); press($('backgrounds'), 'none'); grid(); select(linked(), { push: false });
