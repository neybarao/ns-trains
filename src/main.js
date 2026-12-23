import { modelFormats, exportModel } from './export-model.js';
import { byId, fleet, groups } from './fleet/registry.js';
import { sources } from './fleet/sources.js';
import { angles, createViewer } from './viewer.js';

const $ = id => document.getElementById(id), el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const nf = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }), metres = ([f, i = 0]) => (f + i / 12) * .3048, imperial = ([f, i = 0]) => `${f} pés${i ? ` ${nf(i, Number.isInteger(i) ? 0 : 1)} pol` : ''}`;
const press = (box, value) => box.querySelectorAll('[data-v]').forEach(b => b.setAttribute(box.role === 'tablist' ? 'aria-selected' : 'aria-pressed', b.dataset.v === String(value)));
const base = import.meta.env.BASE_URL;

const gradient = (x, w, h) => { const g = x.createRadialGradient(w / 2, h * .42, 0, w / 2, h * .42, Math.hypot(w, h) * .6); g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#f4f5f4'); g.addColorStop(1, '#dfe2e1'); return g; };
const night = (x, w, h) => { const g = x.createRadialGradient(w / 2, h * .42, 0, w / 2, h * .42, Math.hypot(w, h) * .6); g.addColorStop(0, '#5b6063'); g.addColorStop(1, '#1b1d1f'); return g; };
const backgrounds = {
  none: { label: 'Sem fundo', css: '', paint: null }, white: { label: 'Branco', css: '#fff', paint: () => '#fff' },
  studio: { label: 'Estúdio', css: 'radial-gradient(circle at 50% 42%, #fff, #f4f5f4 55%, #dfe2e1)', paint: gradient }, dark: { label: 'Escuro', css: 'radial-gradient(circle at 50% 42%, #5b6063, #1b1d1f)', paint: night }, color: { label: 'Cor', css: '#008258', paint: () => state.color },
};
const formats = { tight: ['Justo', 'tight'], '16:9': ['16:9', 16 / 9], '3:1': ['3:1', 3], '4:3': ['4:3', 4 / 3], '1:1': ['1:1', 1], '9:16': ['9:16', 9 / 16] };
const state = { id: null, tab: 'sheet', background: 'none', color: '#008258', format: 'tight', size: 3840, kind: 'all', query: '', busy: false, angle: 'three-front' };

const stage = $('stage'), crop = $('crop');
let viewer, toast;
const say = (text, short) => { clearTimeout(toast); $('status').textContent = text; $('status').classList.toggle('toast', !!short); if (short) toast = setTimeout(() => { $('status').textContent = ''; }, 3600); };
try {
  viewer = createViewer($('canvas'), {
    onChange(view, f) {
      if (state.tab === 'export') Object.assign(crop.style, { left: `${f.x}px`, top: `${f.y}px`, width: `${f.w}px`, height: `${f.h}px` });
      const t = Math.round(view.turn), e = Math.round(view.tilt); $('turn').value = t; $('tilt').value = e; $('turn-out').value = `${t}°`; $('tilt-out').value = `${e}°`;
    },
    onLost: () => say('O navegador interrompeu o 3D. Recarregue a página para continuar.'), onRestored: () => location.reload(),
  });
} catch { say('Este navegador não abriu o 3D. As fichas e o catálogo continuam disponíveis.'); }

// Specification sheet. Unconfirmed values carry a "≈".
function sheet(m) {
  const about = k => m.approx?.includes(k) ? '≈ ' : '', tons = lb => nf(lb * .00045359237, 1), box = $('sheet'), fig = (label, value, small) => el('div', {}, el('dt', { textContent: label }), el('dd', {}, value, ...(small ? [el('small', { textContent: small })] : [])));
  const row = (label, value, small) => value && el('div', {}, el('dt', { textContent: label }), el('dd', {}, value, ...(small ? [el('small', { textContent: small })] : [])));
  const size = (k, label) => m[k] && row(label, `${about(k)}${nf(metres(m[k]), 2)} m`, imperial(m[k])), weight = (k, label) => m[k] && row(label, `${about(k)}${tons(m[k])} t`, `${nf(m[k])} lb`), loco = m.kind === 'loco';
  const figures = loco ? [fig('Potência', m.hp.startsWith('Sem') ? 'Sem motor' : `${m.hp} hp`), fig('Na frota', `${about('count')}${nf(m.count)}`, `números ${m.series}`), fig('Comprimento', `${about('length')}${nf(metres(m.length), 1)} m`, imperial(m.length)), m.weight ? fig('Peso', `${about('weight')}${nf(m.weight * .00045359237)} t`, `${nf(m.weight)} lb`) : fig('Peso', 'Não confirmado')]
    : [m.load ? fig('Carga máxima', `${about('load')}${nf(m.load * .00045359237)} t`, `${nf(m.load)} lb`) : m.gross ? fig('Peso bruto máximo', `${about('gross')}${nf(m.gross * .00045359237)} t`, `${nf(m.gross)} lb`) : fig('Carga máxima', 'Não confirmada'), fig('Comprimento', `${about('length')}${nf(metres(m.length), 1)} m`, imperial(m.length))];
  const rows = loco ? [row('Fabricante', m.maker), row('Motor', `${about('engine')}${m.engine}`), row('Eixos', m.axles === 'C-C' ? '6, todos motrizes' : '4, todos motrizes', `Arranjo ${m.axles}`), size('width', 'Largura'), size('height', 'Altura'), m.showCenters && size('centers', 'Entre centros de truque'), m.wheels && row('Rodas', `${about('wheels')}${nf(m.wheels * 25.4)} mm`, `${m.wheels} pol`), m.fuel && row('Tanque', `${nf(m.fuel * 3.785411784)} L`, `${nf(m.fuel)} galões`), m.year && row('Primeira unidade', m.year)]
    : [row('Nome em inglês', m.en), size('width', 'Largura'), size('height', 'Altura'), m.showCenters && size('centers', 'Entre centros de truque'), row('Espaço interno', m.inside), m.volume && row('Volume', `${about('volume')}${m.volume}`), weight('tare', 'Peso vazio'), m.load && weight('gross', 'Peso bruto máximo')];
  box.replaceChildren(el('span', { className: 'tag', textContent: m.group }), el('p', { className: 'lead', textContent: m.text }), el('dl', { className: 'figures' }, ...figures), el('dl', { className: 'rows' }, ...rows.filter(Boolean)),
    el('h3', { textContent: loco ? 'Serviço' : 'O que carrega' }), el('p', { textContent: m.use }), ...(m.spot ? [el('h3', { textContent: 'Como reconhecer' }), el('p', { textContent: m.spot })] : []),
    el('h3', { textContent: 'Fontes' }), el('ul', { className: 'links' }, ...m.src.map(s => el('li', {}, el('a', { href: sources[s][1], textContent: sources[s][0], target: '_blank', rel: 'noopener' })))), ...(m.kind === 'car' ? [el('p', { className: 'note', textContent: 'Medidas representativas do tipo. O número pintado é ilustrativo.' })] : []));
  box.scrollTop = 0;
}

function select(id, { push = true, scroll = false } = {}) {
  const m = byId[id] ?? byId.ac44c6m; state.id = m.id; $('title').replaceChildren(el('b', { textContent: `${m.mark} ${m.number}` }), el('i', { textContent: ' · ' }), el('span', { textContent: m.name })); $('subtitle').textContent = m.use; $('canvas').setAttribute('aria-label', `Modelo 3D: ${m.name}. Use as setas para girar.`); document.title = `${m.name} · NS Trains`; sheet(m);
  if (push) history.pushState(null, '', `?modelo=${m.id}`); document.querySelectorAll('.card').forEach(c => c.setAttribute('aria-current', c.dataset.id === m.id)); if (scroll) $('visualizador').scrollIntoView();
  if (!viewer) return; say('Montando o modelo');
  // Two frames let the title and message paint before the model is built.
  requestAnimationFrame(() => requestAnimationFrame(() => { if (state.id !== m.id || viewer.current?.entry === m) { if (state.id === m.id) say(''); return; } try { viewer.load(m); say(''); } catch (e) { console.error(e); say('Não foi possível montar este modelo. Escolha outro no catálogo.'); } }));
}
const step = n => { const i = fleet.findIndex(m => m.id === state.id); select(fleet[(i + n + fleet.length) % fleet.length].id); };
$('prev').onclick = () => step(-1); $('next').onclick = () => step(1); addEventListener('popstate', () => select(new URLSearchParams(location.search).get('modelo'), { push: false }));

function tab(name) {
  state.tab = name; press($('tabs'), name); for (const n of ['sheet', 'export']) { $(n).hidden = n !== name; $(`tab-${n}`).tabIndex = n === name ? 0 : -1; }
  $('visualizador').classList.toggle('to-export', name === 'export'); stage.classList.toggle('exporting', name === 'export'); crop.hidden = name !== 'export'; viewer?.set({ format: name === 'export' ? formats[state.format][1] : null, shadow: name === 'export' ? $('shadow').checked : true });
}
$('tabs').onclick = e => e.target.dataset.v && tab(e.target.dataset.v); $('tabs').onkeydown = e => { if (/Arrow(Left|Right)/.test(e.key)) { tab(state.tab === 'sheet' ? 'export' : 'sheet'); $(`tab-${state.tab}`).focus(); } };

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
for (const [id, b] of Object.entries(backgrounds)) { const i = el('i', { className: id === 'none' ? 'checker' : '' }); if (b.css) i.style.background = b.css; const n = id === 'color' ? el('label', {}, i, b.label, el('input', { type: 'color', value: state.color, ariaLabel: 'Escolher cor do fundo', oninput: e => { state.color = i.style.background = e.target.value; background('color'); }, onclick: () => background('color') })) : el('button', { type: 'button', onclick: () => background(id) }, i, b.label); n.dataset.v = id; $('backgrounds').append(n); }
const format = id => { state.format = id; press($('formats'), id); if (state.tab === 'export') viewer?.set({ format: formats[id][1] }); }, size = v => { state.size = +v; press($('sizes'), v); };
for (const [id, [label]] of Object.entries(formats)) { const b = el('button', { type: 'button', textContent: label, onclick: () => format(id) }); b.dataset.v = id; $('formats').append(b); } $('sizes').onclick = e => e.target.dataset.v && size(e.target.dataset.v);

const download = (blob, name) => { const url = URL.createObjectURL(blob), a = el('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); };
const nextFrame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r))), suffix = () => viewer.view.finish === 'clay' ? '-branco' : '';
async function work(message, job) { if (state.busy || !viewer?.current) return; state.busy = true; const buttons = [$('save-png'), ...$('downloads').children]; buttons.forEach(b => { b.disabled = true; }); say(message); await nextFrame(); try { say(await job(), true); } catch (e) { console.error(e); say('A exportação falhou. Tente um tamanho menor ou outro formato.', true); } finally { state.busy = false; buttons.forEach(b => { b.disabled = false; }); } }
$('save-png').onclick = () => work('Gerando a imagem', async () => {
  const paint = backgrounds[state.background].paint, out = viewer.shoot(state.size, paint && ((x, w, h) => { x.fillStyle = paint(x, w, h); x.fillRect(0, 0, w, h); }), formats[state.format][1]);
  const blob = await new Promise(r => out.toBlob(r, 'image/png')); if (!blob) throw new Error('PNG vazio'); const name = `ns-${state.id}-${state.angle ?? 'livre'}${suffix()}${state.background === 'none' ? '-sem-fundo' : ''}.png`; download(blob, name); return `PNG de ${nf(out.width)} × ${nf(out.height)} px baixado`;
});
for (const [id, f] of Object.entries(modelFormats)) $('downloads').append(el('button', { type: 'button', onclick: () => work(`Gerando o ${f.label}`, async () => { const data = await exportModel(viewer.current.model, id), blob = new Blob([data], { type: f.type }); download(blob, `ns-${state.id}${suffix()}.${id}`); return `${f.label} de ${nf(blob.size / 1048576, 1)} MB baixado`; }) }, f.label, el('small', { textContent: f.hint })));

function grid() {
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), words = plain(state.query).split(/\s+/).filter(Boolean), v = viewer?.view.finish ?? 'ns'; let n = 0;
  $('grid').replaceChildren(...Object.entries(groups).filter(([k]) => state.kind === 'all' || state.kind === k).flatMap(([kind, list]) => list.map(group => {
    const items = fleet.filter(m => m.kind === kind && m.group === group && words.every(w => plain(`${m.name} ${m.number} ${m.mark} ${m.group} ${m.use} ${m.en ?? ''} ${m.maker ?? ''} ${m.series ?? ''}`).includes(w))); if (!items.length) return null; n += items.length;
    return el('section', { className: 'group' }, el('h3', { textContent: group }), el('div', { className: 'cards' }, ...items.map(m => { const a = el('a', { className: 'card', href: `?modelo=${m.id}`, onclick: e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); select(m.id, { scroll: true }); } }, el('img', { src: `${base}posters/${v}/${m.id}.webp`, alt: '', loading: 'lazy', width: 1200, height: 272 }), el('strong', {}, el('b', { textContent: `${m.mark} ${m.number}` }), ` · ${m.name}`), el('span', { textContent: `${m.kind === 'loco' ? (m.hp.startsWith('Sem') ? m.hp : `${m.hp} hp`) : m.use} · ${nf(metres(m.length), 1)} m` })); a.dataset.id = m.id; a.setAttribute('aria-current', m.id === state.id); return a; })));
  })).filter(Boolean)); $('empty').hidden = n > 0;
}
$('kinds').onclick = e => { if (e.target.dataset.v) { state.kind = e.target.dataset.v; press($('kinds'), state.kind); grid(); } }; $('search').oninput = e => { state.query = e.target.value; grid(); };

press($('kinds'), 'all'); press($('finish'), 'ns'); angle('three-front'); background('none'); format('tight'); size(3840); tab('sheet'); grid(); select(new URLSearchParams(location.search).get('modelo'), { push: false });
