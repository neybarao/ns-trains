import '../theme.js';
import { every, families, groups, read, source } from './catalog.js';

const $ = id => document.getElementById(id), el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const base = import.meta.env.BASE_URL, start = 'C114', page = 60;
const clean = text => text.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
const linked = () => clean(new URLSearchParams(location.search).get('code') ?? '') || start;
const row = (label, value, small) => el('div', {}, el('dt', { textContent: label }), el('dd', {}, value, ...(small ? [el('small', { textContent: small })] : [])));
const choices = () => groups.map(g => el('optgroup', { label: g }, ...Object.entries(families).filter(([, f]) => f.group === g).map(([k, f]) => el('option', { value: k, textContent: `${k} · ${f.name}` }))));
let code = '';

function problem(r) {
  if (!code) return 'Type a letter and three digits, such as C114.';
  if (!r) return /^\d/.test(code) ? 'A class code starts with a letter.' : code[0] === 'N' ? 'The manual no longer uses N. A caboose is M930.' : `The manual has no family for the letter ${code[0]}.`;
  if (/[A-Z]/.test(code.slice(1))) return 'After the letter, a class code only has digits.';
  const bad = r.fields.find(f => f.state === 'unused'); if (bad) return `This code is not in use: ${bad.digits} has no meaning under "${bad.label.toLowerCase()}".`;
  if (r.fields.some(f => f.state === 'undefined')) return `${r.family.text} The manual does not define the last digit for this combination.`;
  return r.family.text;
}

// The answer follows the code typed or built. Partial codes explain what they can.
function show(next, { push = true, typed = false } = {}) {
  code = next; const r = read(code); if (!typed) $('code').value = code;
  $('title').textContent = r ? r.family.name : code ? 'Not a class code' : 'Look up a class code'; $('message').textContent = problem(r);
  document.title = `${code ? `${code} · ` : ''}AAR car type codes · NS Trains`;
  $('digits').replaceChildren(...(r ? [el('li', {}, el('b', { textContent: r.letter }), el('div', {}, el('span', { textContent: 'Car family' }), el('strong', { textContent: r.family.name }))), ...r.fields.map(f => {
    const li = el('li', {}, el('b', { textContent: f.digits.padEnd(f.width, '–') }), el('div', {}, el('span', { textContent: f.label }), el('strong', { textContent: f.meaning ?? { unused: 'Not used', undefined: 'Not defined in the manual', wait: 'Not chosen yet' }[f.state] })));
    li.dataset.state = f.state; return li; })] : []));
  fits(r);
  if (r) build(r); $('copy').disabled = !(r?.complete && r.valid); $('copied').textContent = '';
  document.querySelectorAll('#list a').forEach(a => a.setAttribute('aria-current', a.dataset.code === code));
  if (push) history.replaceState(null, '', code ? `?code=${code}` : location.pathname);
}

// The 3D models arrive after the page works, because that list brings the 3D library along.
let modelsFor = () => [];
function fits(r) {
  const models = r?.complete && r.valid ? modelsFor(code) : [];
  $('models').replaceChildren(...(models.length ? [el('h3', { textContent: 'In the 3D catalog' }), el('div', { className: 'fits' }, ...models.map(m => el('a', { href: `${base}?model=${m.id}`, textContent: m.name })))] : []));
}
import('./models.js').then(m => { modelsFor = m.modelsFor; fits(read(code)); });

function build(r) {
  $('family').value = r.letter;
  $('fields').replaceChildren(...r.fields.map((f, i) => {
    const select = el('select', { disabled: !f.ready || !f.options }, el('option', { value: '', textContent: f.options === null ? 'Not defined in the manual' : 'Choose' }), ...Object.keys(f.options ?? {}).sort().map(k => el('option', { value: k, textContent: `${k} · ${[f.options[k]].flat()[0]}` })));
    select.value = f.state === 'ok' ? f.digits : ''; select.id = `field-${i}`;
    // Changing a digit keeps the later ones only while they still mean something.
    select.onchange = () => { let next = r.letter + r.fields.slice(0, i).map(x => x.digits).join('') + select.value; if (select.value) for (const f of r.fields.slice(i + 1)) { const now = read(next + f.digits).fields[r.fields.indexOf(f)]; if (now.state !== 'ok') break; next += f.digits; } show(next); $(`field-${i}`).focus(); };
    return el('label', { className: 'field' }, el('span', { textContent: f.label }), select);
  }));
  $('about').replaceChildren(row('Typical cargo', r.family.cargo), row('Mechanical designation', r.designation ?? (r.fields.some(f => f.state === 'wait') ? 'Depends on the type' : 'None in the manual'))); $('note').textContent = r.family.note ?? '';
}

$('find').onsubmit = e => { e.preventDefault(); $('code').blur(); };
$('code').oninput = () => { const v = clean($('code').value); if ($('code').value !== v) $('code').value = v; show(v, { typed: true }); };
$('code').onfocus = () => $('code').select();
$('builder').onsubmit = e => e.preventDefault(); $('family').append(...choices()); $('family').onchange = () => show($('family').value);
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(code); $('copied').textContent = `${code} copied`; } catch { $('copied').textContent = `Copy did not work. The code is ${code}.`; } };

// The whole list, searched by code or by words in any order.
const plain = text => text.toLowerCase().replace(/(\d),(?=\d{3})/g, '$1');
const all = every().map(c => { const r = read(c), about = r.fields.map(f => f.meaning).join(' · '); return { code: c, name: r.family.name, about, text: plain(`${c} ${r.family.name} ${r.designation ?? ''} ${r.family.group} ${about}`) }; });
let shown = page;
function table() {
  const words = plain($('search').value).split(/[\s,]+/).filter(Boolean), only = $('only').value, hits = all.filter(x => (!only || x.code[0] === only) && words.every(w => x.text.includes(w)));
  $('list').replaceChildren(...hits.slice(0, shown).map(x => { const a = el('a', { href: `?code=${x.code}`, onclick: e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); show(x.code); $('lookup').scrollIntoView(); $('code').focus({ preventScroll: true }); } }, el('b', { textContent: x.code }), el('strong', { textContent: x.name }), el('span', { textContent: x.about })); a.dataset.code = x.code; a.setAttribute('aria-current', x.code === code); return el('li', {}, a); }));
  $('count').textContent = `${hits.length.toLocaleString('en-US')} ${hits.length === 1 ? 'code' : 'codes'}`; $('count').hidden = !hits.length; $('empty').hidden = hits.length > 0; $('more').hidden = hits.length <= shown;
}
$('only').append(el('option', { value: '', textContent: 'All families' }), ...choices());
$('search').oninput = $('only').onchange = () => { shown = page; table(); };
$('more').onclick = () => { const from = shown; shown += page * 4; table(); $('list').children[from]?.firstChild.focus(); };

$('total').textContent = `${all.length.toLocaleString('en-US')} possible codes in ${Object.keys(families).length} families, from the Umler manual in effect since ${source.date}.`;
$('source').href = source.url; $('source').textContent = `Umler Data Specification Manual, version ${source.version}`;
$('record').append(...[['Light weight', 'The empty car, in pounds', 'A259'], ['Gross rail load', 'The most the car can weigh when loaded', 'A266'], ['Load limit', 'The most the cargo can weigh', 'LDLT'], ['Outside length', 'Total length of the car', 'OSLG'], ['Outside width and height', 'The extremes, for clearance', 'A186, A185'], ['Volume', 'Exact cubic feet', 'A067'], ['Clearance plate', 'The outline the car fits in', 'A046']].map(([a, b, c]) => row(a, b, `Umler element ${c}`)), row('Commodity', 'Chosen for each shipment', 'On the waybill, as an STCC code'));
addEventListener('popstate', () => show(linked(), { push: false })); show(linked(), { push: false }); table();
