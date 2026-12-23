import { modelFormats, exportModel } from './export-model.js';
import { byId, fleet, groups } from './fleet/registry.js';
import { sources } from './fleet/sources.js';
import { angles, createViewer } from './viewer.js';

const $ = id => document.getElementById(id), el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const nf = (v, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }), metres = ([f, i = 0]) => (f + i / 12) * .3048, imperial = ([f, i = 0]) => `${f} ft${i ? ` ${nf(i, Number.isInteger(i) ? 0 : 1)} in` : ''}`;
const press = (box, value) => box.querySelectorAll('[data-v]').forEach(b => b.setAttribute(box.role === 'tablist' ? 'aria-selected' : 'aria-pressed', b.dataset.v === String(value)));
const base = import.meta.env.BASE_URL, linked = () => { const q = new URLSearchParams(location.search); return q.get('model') ?? q.get('modelo'); };

const gradient = (x, w, h) => { const g = x.createRadialGradient(w / 2, h * .42, 0, w / 2, h * .42, Math.hypot(w, h) * .6); g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#f4f5f4'); g.addColorStop(1, '#dfe2e1'); return g; };
const night = (x, w, h) => { const g = x.createRadialGradient(w / 2, h * .42, 0, w / 2, h * .42, Math.hypot(w, h) * .6); g.addColorStop(0, '#5b6063'); g.addColorStop(1, '#1b1d1f'); return g; };
const backgrounds = {
  none: { label: 'None', css: '', paint: null }, white: { label: 'White', css: '#fff', paint: () => '#fff' },
  studio: { label: 'Studio', css: 'radial-gradient(circle at 50% 42%, #fff, #f4f5f4 55%, #dfe2e1)', paint: gradient }, dark: { label: 'Dark', css: 'radial-gradient(circle at 50% 42%, #5b6063, #1b1d1f)', paint: night }, color: { label: 'Color', css: '#008258', paint: () => state.color },
};
const formats = { tight: ['Tight', 'tight'], '16:9': ['16:9', 16 / 9], '3:1': ['3:1', 3], '4:3': ['4:3', 4 / 3], '1:1': ['1:1', 1], '9:16': ['9:16', 9 / 16] };
const state = { id: null, tab: 'sheet', background: 'none', color: '#008258', format: 'tight', size: 3840, kind: 'all', query: '', busy: false, angle: 'three-front' };

const stage = $('stage'), crop = $('crop');
let viewer, toast;
const say = (text, short) => { clearTimeout(toast); $('status').textContent = text; $('status').classList.toggle('toast', !!short); if (short) toast = setTimeout(() => { $('status').textContent = ''; }, 3600); };
try {
  viewer = createViewer($('canvas'), {
    overlay: $('names'),
    room: () => { const s = $('canvas').getBoundingClientRect(), h = document.querySelector('.stage-head > div').getBoundingClientRect(), f = document.querySelector('.stage-foot').getBoundingClientRect(); return [state.tab === 'export' ? 0 : h.bottom - s.top, s.bottom - f.top + 4]; },
    onChange(view, f) {
      if (state.tab === 'export') Object.assign(crop.style, { left: `${f.x}px`, top: `${f.y}px`, width: `${f.w}px`, height: `${f.h}px` });
      const t = Math.round(view.turn), e = Math.round(view.tilt); $('turn').value = t; $('tilt').value = e; $('turn-out').value = `${t}°`; $('tilt-out').value = `${e}°`; const o = Math.round(view.explode * 100); if (+$('amount').value !== o) $('amount').value = o; $('amount').style.setProperty('--at', `${o}%`); $('explode').setAttribute('aria-pressed', o > 0); $('names-box').hidden = !o;
    },
    onLost: () => say('The browser stopped the 3D view. Reload the page to continue.'), onRestored: () => location.reload(),
  });
} catch { say('This browser could not start 3D. The spec sheets and the catalog still work.'); }

// Specification sheet. Unconfirmed values carry a "≈".
function sheet(m) {
  const about = k => m.approx?.includes(k) ? '≈ ' : '', tonnes = lb => `${nf(lb * .00045359237, 1)} t`, box = $('sheet'), loco = m.kind === 'loco';
  const cell = (label, value, small) => value && el('div', {}, el('dt', { textContent: label }), el('dd', {}, value, ...(small ? [el('small', { textContent: small })] : [])));
  const size = (k, label) => m[k] && cell(label, `${about(k)}${imperial(m[k])}`, `${nf(metres(m[k]), 2)} m`), weight = (k, label) => m[k] ? cell(label, `${about(k)}${nf(m[k])} lb`, tonnes(m[k])) : null;
  const figures = loco ? [cell('Power', m.hp.startsWith('No') ? 'No engine' : `${m.hp} hp`), cell('In the fleet', `${about('count')}${nf(m.count)}`, `Numbers ${m.series}`), size('length', 'Length'), weight('weight', 'Weight') ?? cell('Weight', 'Not confirmed')]
    : [weight('load', 'Load limit') ?? weight('gross', 'Maximum gross weight') ?? cell('Load limit', 'Not confirmed'), size('length', 'Length')];
  const rows = loco ? [cell('Builder', m.maker), cell('Engine', `${about('engine')}${m.engine}`), cell('Axles', m.axles === 'C-C' ? '6, all powered' : '4, all powered', `${m.axles} arrangement`), size('width', 'Width'), size('height', 'Height'), m.showCenters && size('centers', 'Truck centers'), m.wheels && cell('Wheels', `${about('wheels')}${m.wheels} in`, `${nf(m.wheels * 25.4)} mm`), m.fuel && cell('Fuel', `${nf(m.fuel)} gal`, `${nf(m.fuel * 3.785411784)} L`), m.year && cell('First unit', m.year)]
    : [cell('Car type', m.en), size('width', 'Width'), size('height', 'Height'), m.showCenters && size('centers', 'Truck centers'), cell('Interior', m.inside), m.volume && cell('Capacity', `${about('volume')}${m.volume}`), weight('tare', 'Light weight'), m.load && weight('gross', 'Maximum gross weight')];
  box.replaceChildren(el('span', { className: 'tag', textContent: m.group }), el('p', { className: 'lead', textContent: m.text }), el('dl', { className: 'figures' }, ...figures), el('dl', { className: 'rows' }, ...rows.filter(Boolean)),
    el('h3', { textContent: loco ? 'Service' : 'What it carries' }), el('p', { textContent: m.use }), ...(m.spot ? [el('h3', { textContent: 'How to spot it' }), el('p', { textContent: m.spot })] : []),
    el('h3', { textContent: 'Sources' }), el('ul', { className: 'links' }, ...m.src.map(s => el('li', {}, el('a', { href: sources[s][1], textContent: sources[s][0], target: '_blank', rel: 'noopener' })))), ...(m.kind === 'car' ? [el('p', { className: 'note', textContent: 'Dimensions are representative of the type. The painted number is illustrative.' })] : []));
  box.scrollTop = 0;
}

function select(id, { push = true, scroll = false } = {}) {
  const m = byId[id] ?? byId.ac44c6m; state.id = m.id; $('title').replaceChildren(el('b', { textContent: `${m.mark} ${m.number}` }), el('i', { textContent: ' · ' }), el('span', { textContent: m.name })); $('subtitle').textContent = m.use; $('canvas').setAttribute('aria-label', `3D model: ${m.name}. Use the arrow keys to rotate.`); document.title = `${m.name} · NS Trains`; sheet(m);
  if (push) history.pushState(null, '', `?model=${m.id}`); document.querySelectorAll('.card').forEach(c => c.setAttribute('aria-current', c.dataset.id === m.id)); if (scroll) $('viewer').scrollIntoView();
  if (!viewer) return; say('Building the model');
  // Two frames let the title and message paint before the model is built.
  requestAnimationFrame(() => requestAnimationFrame(() => { if (state.id !== m.id || viewer.current?.entry === m) { if (state.id === m.id) say(''); return; } try { viewer.load(m); say(''); } catch (e) { console.error(e); say('This model could not be built. Pick another one in the catalog.'); } }));
}
const step = n => { const i = fleet.findIndex(m => m.id === state.id); select(fleet[(i + n + fleet.length) % fleet.length].id); };
$('prev').onclick = () => step(-1); $('next').onclick = () => step(1); addEventListener('popstate', () => select(linked(), { push: false }));

function tab(name) {
  state.tab = name; press($('tabs'), name); for (const n of ['sheet', 'export']) { $(n).hidden = n !== name; $(`tab-${n}`).tabIndex = n === name ? 0 : -1; }
  $('viewer').classList.toggle('to-export', name === 'export'); stage.classList.toggle('exporting', name === 'export'); crop.hidden = name !== 'export'; viewer?.set({ format: name === 'export' ? formats[state.format][1] : null, shadow: name === 'export' ? $('shadow').checked : true });
}
$('tabs').onclick = e => e.target.dataset.v && tab(e.target.dataset.v); $('tabs').onkeydown = e => { if (/Arrow(Left|Right)/.test(e.key)) { tab(state.tab === 'sheet' ? 'export' : 'sheet'); $(`tab-${state.tab}`).focus(); } };

// Light or dark. Follows the system until the person picks one.
const system = matchMedia('(prefers-color-scheme: dark)'), root = document.documentElement;
function theme(v) { root.dataset.theme = v; const dark = v === 'dark'; $('theme').setAttribute('aria-pressed', dark); document.querySelector('meta[name=theme-color]').content = dark ? '#121314' : '#fafafa'; }
const saved = () => { try { return localStorage.getItem('ns-theme'); } catch { return null; } };
$('theme').onclick = () => { const v = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('ns-theme', v); } catch { /* Private windows may refuse storage. */ } theme(v); };
system.addEventListener('change', () => { if (!saved()) theme(system.matches ? 'dark' : 'light'); }); theme(root.dataset.theme);

// Exploded view: the button plays the whole move, the slider sets any point.
$('explode').onclick = () => viewer?.open(viewer.view.explode > .02 ? 0 : 1); $('amount').oninput = e => viewer?.set({ explode: e.target.value / 100 }); $('show-names').onchange = e => viewer?.set({ labels: e.target.checked });

// Two dozen names do not fit a phone, so there they start switched off.
if (matchMedia('(max-width: 640px)').matches) { $('show-names').checked = false; viewer?.set({ labels: false }); }

function finish(v) { press($('finish'), v); viewer?.set({ finish: v }); document.querySelectorAll('.card img').forEach(i => { i.src = `${base}posters/${v}/${i.closest('.card').dataset.id}.webp`; }); }
$('finish').onclick = e => e.target.dataset.v && finish(e.target.dataset.v); $('track').onchange = e => viewer?.set({ track: e.target.checked }); $('shadow').onchange = e => viewer?.set({ shadow: e.target.checked });
$('in').onclick = () => viewer?.set({ zoom: viewer.view.zoom * 1.25 }); $('out').onclick = () => viewer?.set({ zoom: viewer.view.zoom / 1.25 }); $('fit').onclick = () => viewer?.set({ zoom: 1, panX: 0, panY: 0 });

// Angle presets, drawn as small diagrams of a hood unit.
const icons = { 'three-front': 'M4 9l9-3v12l-9-2zM13 6l29 3v7l-29 2M4 12l9-1', 'three-back': 'M42 9l-9-3v12l9-2zM33 6L4 9v7l29 2', 'side-left': 'M3 18V9h4l1-3h5v3h30v9zM8 21h6M32 21h6', 'side-right': 'M43 18V9h-4l-1-3h-5v3H3v9zM8 21h6M32 21h6', front: 'M16 20V8l3-3h8l3 3v12zM18 9h10v4H18z', back: 'M16 20V8l3-3h8l3 3v12zM19 9h8M19 12h8M19 15h8', top: 'M3 8h40v10H3zM12 8v10M20 13h16', high: 'M4 12l10-6 28 6-10 7zM4 12v4l28 7v-4M42 12v4l-10 7', low: 'M4 21V6l12-3v18zM16 3l26 11v4L16 21' };
for (const [id, a] of Object.entries(angles)) { const b = el('button', { type: 'button', textContent: a.label }); b.dataset.v = id; b.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 46 26" aria-hidden="true"><path d="${icons[id]}"/></svg>`); $('angles').append(b); }
const lens = v => { viewer?.set({ lens: v }); press($('lens'), v); }, angle = id => { state.angle = id; press($('angles'), id); if (id) { viewer?.go(id); press($('lens'), angles[id].lens); } };
$('angles').onclick = e => { const b = e.target.closest('[data-v]'); if (b) angle(b.dataset.v); }; $('lens').onclick = e => e.target.dataset.v && lens(e.target.dataset.v);
$('turn').oninput = e => { angle(null); viewer?.set({ turn: +e.target.value }); }; $('tilt').oninput = e => { angle(null); viewer?.set({ tilt: +e.target.value }); }; $('canvas').addEventListener('pointermove', e => { if (e.buttons && state.angle) angle(null); }); $('canvas').addEventListener('keydown', e => { if (e.key.startsWith('Arrow')) angle(null); });

function background(id) { state.background = id; press($('backgrounds'), id); crop.className = `crop${id === 'none' ? ' checker' : ''}`; crop.style.background = id === 'none' ? '' : id === 'color' ? state.color : backgrounds[id].css; }
for (const [id, b] of Object.entries(backgrounds)) { const i = el('i', { className: id === 'none' ? 'checker' : '' }); if (b.css) i.style.background = b.css; const n = id === 'color' ? el('label', {}, i, b.label, el('input', { type: 'color', value: state.color, ariaLabel: 'Pick a background color', oninput: e => { state.color = i.style.background = e.target.value; background('color'); }, onclick: () => background('color') })) : el('button', { type: 'button', onclick: () => background(id) }, i, b.label); n.dataset.v = id; $('backgrounds').append(n); }
const format = id => { state.format = id; press($('formats'), id); if (state.tab === 'export') viewer?.set({ format: formats[id][1] }); }, size = v => { state.size = +v; press($('sizes'), v); };
for (const [id, [label]] of Object.entries(formats)) { const b = el('button', { type: 'button', textContent: label, onclick: () => format(id) }); b.dataset.v = id; $('formats').append(b); } $('sizes').onclick = e => e.target.dataset.v && size(e.target.dataset.v);

const download = (blob, name) => { const url = URL.createObjectURL(blob), a = el('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); };
const nextFrame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r))), suffix = () => (viewer.view.finish === 'clay' ? '-white' : '') + (viewer.view.explode > .02 ? '-exploded' : '');
async function work(message, job) { if (state.busy || !viewer?.current) return; state.busy = true; const buttons = [$('save-png'), ...$('downloads').children]; buttons.forEach(b => { b.disabled = true; }); say(message); await nextFrame(); try { say(await job(), true); } catch (e) { console.error(e); say('The export failed. Try a smaller size or another format.', true); } finally { state.busy = false; buttons.forEach(b => { b.disabled = false; }); } }
$('save-png').onclick = () => work('Rendering the image', async () => {
  const paint = backgrounds[state.background].paint, out = viewer.shoot(state.size, paint && ((x, w, h) => { x.fillStyle = paint(x, w, h); x.fillRect(0, 0, w, h); }), formats[state.format][1]);
  const blob = await new Promise(r => out.toBlob(r, 'image/png')); if (!blob) throw new Error('empty PNG'); const name = `ns-${state.id}-${state.angle ?? 'free'}${suffix()}${state.background === 'none' ? '-transparent' : ''}.png`; download(blob, name); return `Downloaded a ${out.width} × ${out.height} px PNG`;
});
for (const [id, f] of Object.entries(modelFormats)) $('downloads').append(el('button', { type: 'button', onclick: () => work(`Writing the ${f.label}`, async () => { const data = await exportModel(viewer.current.model, id), blob = new Blob([data], { type: f.type }); download(blob, `ns-${state.id}${suffix()}.${id}`); return `Downloaded a ${nf(blob.size / 1048576, 1)} MB ${f.label}`; }) }, f.label, el('small', { textContent: f.hint })));

function grid() {
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), words = plain(state.query).split(/\s+/).filter(Boolean), v = viewer?.view.finish ?? 'ns'; let n = 0;
  $('grid').replaceChildren(...Object.entries(groups).filter(([k]) => state.kind === 'all' || state.kind === k).flatMap(([kind, list]) => list.map(group => {
    const items = fleet.filter(m => m.kind === kind && m.group === group && words.every(w => plain(`${m.name} ${m.number} ${m.mark} ${m.group} ${m.use} ${m.en ?? ''} ${m.maker ?? ''} ${m.series ?? ''}`).includes(w))); if (!items.length) return null; n += items.length;
    return el('section', { className: 'group' }, el('h3', { textContent: group }), el('div', { className: 'cards' }, ...items.map(m => { const a = el('a', { className: 'card', href: `?model=${m.id}`, onclick: e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); select(m.id, { scroll: true }); } }, el('img', { src: `${base}posters/${v}/${m.id}.webp`, alt: '', loading: 'lazy', width: 1200, height: 272 }), el('strong', {}, el('b', { textContent: `${m.mark} ${m.number}` }), ` · ${m.name}`), el('span', { textContent: `${m.kind === 'loco' ? (m.hp.startsWith('No') ? m.hp : `${m.hp} hp`) : m.use} · ${imperial(m.length)}` })); a.dataset.id = m.id; a.setAttribute('aria-current', m.id === state.id); return a; })));
  })).filter(Boolean)); $('empty').hidden = n > 0;
}
$('kinds').onclick = e => { if (e.target.dataset.v) { state.kind = e.target.dataset.v; press($('kinds'), state.kind); grid(); } }; $('search').oninput = e => { state.query = e.target.value; grid(); };

press($('kinds'), 'all'); press($('finish'), 'ns'); angle('three-front'); background('none'); format('tight'); size(3840); tab('sheet'); grid(); select(linked(), { push: false });
