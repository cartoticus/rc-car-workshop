{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'rc-car-workshop';
const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const showDate = s => new Date(s + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const cash = n => '$' + (n % 1 ? n.toFixed(2) : n.toLocaleString());
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const lower = s => s.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase());

/* ---------- saved data ---------- */
const TYPES = { build: 'Build', run: 'Run', setup: 'Setup change', repair: 'Repair', idea: 'Idea' };
const STATUS = { need: 'Need it', ordered: 'Ordered', have: 'Have it', fitted: 'Fitted' };
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const LIB = Object.fromEntries(LIBRARY.map(i => [i.id, i]));
const fresh = () => ({ v: 2, builds: [], active: '', custom: [], log: [], checks: {}, pack: {}, draft: {}, walk: null,
  calc: { 'g-kv': 3600, 'g-cells': 2, 'g-pinion': 21, 'g-spur': 81, 'g-internal': 2.6, 'g-tire': 85, 'b-mah': 5000, 'b-c': 50, 'b-amps': 20, 'b-rate': 1, 's-real': 4500, 's-scale': 10 } });
const newBuild = (type, size, name) => ({ id: uid(), name: name || CARS[type].name, type, size, slots: {}, done: {}, tasks: [], setup: {}, budget: 0, oil: [], dims: {}, walk: null });
// Accept only the shapes this page knows, so a damaged backup cannot break it.
function clean(o) {
  const f = fresh(); if (!isObj(o)) return f;
  for (const k of ['checks', 'pack', 'draft']) if (isObj(o[k])) f[k] = o[k];
  if (isObj(o.calc)) Object.assign(f.calc, o.calc);
  if (Array.isArray(o.custom)) f.custom = o.custom.filter(c => isObj(c) && CATS[c.cat] && typeof c.id === 'string').map(c => { const n = { id: c.id, cat: c.cat, own: true, name: String(c.name || 'My part'), sub: 'Added by you', price: [+c.price?.[0] || 0, +c.price?.[0] || 0] }; if (/^https?:\/\//.test(c.url || '')) n.url = c.url; for (const s of SPECS[c.cat] || []) { const v = c[s[0]]; if (typeof v === 'number' || (typeof v === 'string' && s[2] && s[2].includes(v))) n[s[0]] = v; } return n; });
  const walk = w => isObj(w) ? { step: String(w.step || ''), ans: isObj(w.ans) ? w.ans : {}, done: !!w.done } : null; f.walk = walk(o.walk);
  const known = id => LIB[id] || f.custom.some(c => c.id === id);
  if (Array.isArray(o.builds)) f.builds = o.builds.filter(b => isObj(b) && CARS[b.type]).map(b => ({ ...newBuild(b.type, CARS[b.type].sizes.includes(b.size) ? b.size : CARS[b.type].sizes[0], String(b.name || '')), id: String(b.id || uid()), done: isObj(b.done) ? b.done : {}, setup: isObj(b.setup) ? b.setup : {}, dims: isObj(b.dims) ? b.dims : {}, walk: walk(b.walk), budget: +b.budget || 0, oil: Array.isArray(b.oil) ? b.oil : [],
    tasks: Array.isArray(b.tasks) ? b.tasks.filter(isObj).map(t => ({ id: String(t.id || uid()), stage: String(t.stage), name: String(t.name || ''), done: !!t.done })) : [],
    slots: Object.fromEntries(Object.entries(isObj(b.slots) ? b.slots : {}).filter(([, s]) => isObj(s) && known(s.item)).map(([k, s]) => [k, { item: s.item, status: STATUS[s.status] ? s.status : 'need', paid: s.paid === '' || s.paid == null ? '' : +s.paid || 0, note: String(s.note || '') }])) }));
  f.active = f.builds.some(b => b.id === o.active) ? o.active : f.builds[0]?.id || '';
  if (Array.isArray(o.log)) f.log = o.log.filter(isObj).map(e => ({ ...e, id: String(e.id || uid()), type: TYPES[e.type] ? e.type : 'build', date: /^\d{4}-\d\d-\d\d$/.test(e.date) ? e.date : today(), photo: /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(e.photo || '') ? e.photo : '' }));
  return f;
}
// Facts a person can enter for a part that is not in the library. [field, label, choices]
const PLUGS = ['XT60', 'XT90', 'T-plug', 'EC2', 'EC3', 'EC5', 'Traxxas', 'Tamiya', '5 mm bullets'];
const SPECS = {
  platform: [['pitch', 'Spur gear pitch', ['48P', '32P', 'M0.6', 'M1']], ['hex', 'Wheel hex, mm'], ['cellsMax', 'Highest cell count'], ['plug', 'Battery plug', PLUGS]],
  motor: [['kind', 'Kind', ['brushed', 'brushless']], ['kv', 'KV'], ['turns', 'Turns'], ['cellsMax', 'Highest cell count'], ['shaft', 'Shaft, mm']],
  esc: [['kind', 'Motor kind', ['brushed', 'brushless']], ['amps', 'Amps'], ['cellsMax', 'Highest cell count'], ['plug', 'Battery plug', PLUGS]],
  battery: [['cells', 'Cells (S)'], ['mah', 'Capacity, mAh'], ['c', 'C rating'], ['plug', 'Plug', PLUGS], ['chem', 'Chemistry', ['LiPo', 'LiHV', 'NiMH']]],
  charger: [['cellsMin', 'Lowest cell count'], ['cellsMax', 'Highest cell count'], ['maxA', 'Highest amps'], ['watts', 'Watts']],
  pinion: [['pitch', 'Pitch', ['48P', '32P', 'M0.6', 'M1']], ['bore', 'Bore, mm'], ['teeth', 'Teeth']],
  tires: [['hex', 'Wheel hex, mm']], radio: [['channels', 'Channels']],
};
let S; try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch { S = fresh(); }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
  catch { toast('Could not save. This browser’s storage is full or turned off.'); return false; }
}
let toastTimer;
function toast(msg, label, fn) {
  const t = $('toast'); t.textContent = msg;
  if (fn) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { t.className = ''; fn(); }; t.append(b); }
  t.className = 'on'; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = ''; }, fn ? 8000 : 3500);
}

/* ---------- the active build ---------- */
const build = () => S.builds.find(b => b.id === S.active);
const itemOf = id => LIB[id] || S.custom.find(c => c.id === id);
const slotsOf = b => Object.entries(b.slots).map(([key, s]) => ({ key, ...s, it: itemOf(s.item) })).filter(s => s.it);
const ctxOf = b => Object.fromEntries(slotsOf(b).filter(s => !s.key.startsWith('x:')).map(s => [s.key, s.it]));
const included = b => { const m = {}; slotsOf(b).forEach(s => (s.it.includes || []).forEach(c => { if (!b.slots[c]) m[c] = s.it.name; })); return m; };
const routeOf = b => itemOf(b.slots.platform?.item)?.route || 'kit';
const wanted = b => { const r = routeOf(b), own = r === 'own' || r === 'print'; return Object.keys(CATS).filter(c => !CATS[c][2] && (c !== 'gyro' || b.type === 'drift' || b.slots.gyro) && (!OWN.includes(c) || c === 'shocks' || own || b.slots[c])); };
const missing = b => { const i = included(b); return wanted(b).filter(c => !b.slots[c] && !i[c]); };
const guess = it => it.own ? it.price[0] : it.seen && !/set/i.test(it.seen[0]) ? it.seen[1] : (it.price[0] + it.price[1]) / 2;
const costOf = s => s.paid === '' || s.paid == null ? guess(s.it) : +s.paid;
// Every check for one item against a build. skip = the slot it would replace.
function against(it, b, skip = it.cat) {
  const out = suits(it, b.type, b.size).map(([l, w]) => ({ l, w, with: 'Car type and size' })), ctx = { ...ctxOf(b), [it.cat]: it };
  slotsOf(b).forEach(s => { if (s.key === skip || s.it.id === it.id) return; (pair(it, s.it, ctx) || []).forEach(([l, w]) => out.push({ l, w, with: s.it.name, id: s.it.id })); });
  return out;
}
function allChecks(b) {
  const list = slotsOf(b), ctx = ctxOf(b), out = [];
  list.forEach((s, i) => { suits(s.it, b.type, b.size).forEach(([l, w]) => out.push({ l, w, a: s.it, keys: [s.key] })); list.slice(i + 1).forEach(q => (pair(s.it, q.it, ctx) || []).forEach(([l, w]) => out.push({ l, w, a: s.it, b: q.it, keys: [s.key, q.key] }))); });
  return out;
}
const LEVEL = { ok: 'Fits', check: 'Check', no: 'Won’t fit' }, badge = l => `<span class="badge ${l}">${LEVEL[l]}</span>`;
const lvl = cs => worst(cs.map(c => [c.l]));
function addItem(it) {
  let b = build();
  if (!b) { if (!it.type) { toast('Pick a car type first, so the part can be checked.'); location.hash = '#explore'; return; } b = newBuild(it.type, it.sizes[0], CARS[it.type].name); S.builds.push(b); S.active = b.id; }
  const key = CATS[it.cat][2] ? 'x:' + it.id : it.cat, old = b.slots[key], was = [b.type, b.size];
  if (it.type) { b.type = it.type; b.size = it.sizes[0]; }
  b.slots[key] = { item: it.id, status: 'need', paid: '', note: '' }; save(); route(true);
  const changed = it.type && was[0] !== it.type;
  toast(changed ? `Added. Your car is now a ${lower(CARS[it.type].name)}.` : old ? 'Part replaced.' : `Added to ${b.name}.`, 'Undo', () => { if (old) b.slots[key] = old; else delete b.slots[key]; [b.type, b.size] = was; save(); route(true); });
}
function startBuild(p) {
  const b = newBuild(p.type, p.size, p.name); p.parts.forEach(id => { const it = LIB[id]; b.slots[it.cat] = { item: id, status: 'need', paid: '', note: '' }; });
  S.builds.push(b); S.active = b.id; save(); toast(`${p.name} loaded. Change any part you like.`); location.hash = '#map';
}
const presetCost = p => p.parts.reduce((a, id) => a + guess(LIB[id]), 0);

/* ---------- views ---------- */
const GUIDE = { walk: 'Walkthrough', design: 'Design', plan: 'Build', wire: 'Wire', tune: 'Tune', calc: 'Gearing', drive: 'Drive', reference: 'Reference' };
const MINE = { car: 'In my car', map: 'Build map', plan: 'Build plan', log: 'Log' };
const VIEWS = ['home', 'explore', 'type', 'library', 'item', 'car', 'map', 'plan', 'log', 'walk', 'design', 'wire', 'tune', 'calc', 'drive', 'reference'];
const RENDER = {};
function route(stay) {
  stay = stay === true;
  const h = location.hash.slice(1), [, k, arg] = /^(type|item)-(.+)$/.exec(h) || [];
  let v = k || (VIEWS.includes(h) && h !== 'type' && h !== 'item' ? h : 'home'); if ((v === 'type' && !CARS[arg]) || (v === 'item' && !itemOf(arg))) v = v === 'type' ? 'explore' : 'library';
  const grp = MINE[v] ? MINE : GUIDE[v] ? GUIDE : null, tab = grp === MINE ? 'mine' : grp ? 'guide' : v === 'type' ? 'explore' : v === 'item' ? 'library' : v;
  VIEWS.forEach(x => { $('v-' + x).hidden = x !== v; });
  document.querySelectorAll('.tabs a').forEach(a => a.toggleAttribute('aria-current', a.dataset.tab === tab));
  $('sub').hidden = !grp;
  if (grp) { $('sub').innerHTML = Object.entries(grp).map(([id, n]) => `<a href="#${id}"${id === v ? ' aria-current' : ''}>${n}</a>`).join(''); const on = $('sub').querySelector('[aria-current]'); $('sub').scrollLeft = on.offsetLeft - 90; $(grp === MINE ? 'mineTab' : 'guideTab').href = '#' + v; }
  const y = scrollY; RENDER[v]?.(arg); scrollTo(0, stay ? y : 0);
}
const pressed = (box, attr, val) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[attr] === val));
const onPick = (box, attr, fn) => box.addEventListener('click', e => { const b = e.target.closest('[data-' + attr + ']'); if (b && box.contains(b)) fn(b.dataset[attr], b); });
const noCar = what => `<div class="band clay"><h1>${what}</h1><p>You have no car yet. Pick a type or load a starter build, and this page fills in.</p><div class="row"><a class="btn dark" href="#walk">Design my car step by step</a><a class="btn ghost" href="#explore">Explore cars</a></div></div>`;

/* ---------- explore ---------- */
let surf = 'all';
$('surf').innerHTML = [['all', 'Anywhere'], ...Object.entries(SURFACES)].map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('');
onPick($('surf'), 'k', k => { surf = k; RENDER.explore(); });
const carPic = t => `<img class="pic" src="img/${t}.webp" width="1400" height="787" decoding="async" alt="3D render of a ${lower(CARS[t].name)}">`;
const cheapest = t => { const c = BUILDS.filter(b => b.type === t).map(presetCost); return c.length ? Math.min(...c) : 0; };
RENDER.explore = () => {
  pressed($('surf'), 'k', surf);
  $('types').innerHTML = Object.entries(CARS).filter(([, c]) => surf === 'all' || c.surface.includes(surf)).map(([k, c]) => `<a class="card" href="#type-${k}">${carPic(k)}<div><h3>${c.name}</h3><p>${c.use}</p><p class="hint">${c.level}. ${c.sizes.map(s => SIZES[s][0]).join(', ')}. From about ${cash(Math.round(cheapest(k) / 10) * 10)} complete.</p></div></a>`).join('');
  const top = Math.max(...BUILDS.map(presetCost));
  $('starters').innerHTML = [...BUILDS].sort((a, b) => presetCost(a) - presetCost(b)).map(p => `<div class="starter"><div><b>${p.name}</b><small>${CARS[p.type].name}, ${SIZES[p.size][0]}. ${p.why}</small></div><div class="costbar"><i style="width:${presetCost(p) / top * 100}%"></i><span>${cash(Math.round(presetCost(p)))}</span></div><button class="btn ghost" data-start="${p.id}">Load</button></div>`).join('');
};
onPick(document.body, 'start', id => startBuild(BUILDS.find(b => b.id === id)));
RENDER.type = t => {
  const c = CARS[t], dots = n => `<span class="dots" role="img" aria-label="${n} out of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  $('v-type').innerHTML = `<div class="band clay split"><div><a class="back" href="#explore">All car types</a><h1>${c.name}</h1><p>${c.use}</p></div>${carPic(t)}</div>
  <div class="band"><div class="cols"><div><h2>Good</h2><ul>${c.pros.map(x => `<li>${x}</li>`).join('')}</ul></div><div><h2>Not so good</h2><ul>${c.cons.map(x => `<li>${x}</li>`).join('')}</ul></div>
  <div><h2>At a glance</h2><table class="kv"><tbody><tr><th>Surfaces</th><td>${c.surface.map(s => SURFACES[s]).join(', ')}</td></tr><tr><th>Sizes</th><td>${c.sizes.map(s => SIZES[s][1]).join(', ')}</td></tr><tr><th>Drive</th><td>${c.drive}</td></tr><tr><th>Difficulty</th><td>${c.level}</td></tr><tr><th>Speed</th><td>${dots(c.speed)}</td></tr></tbody></table></div></div></div>
  <div class="band soft"><h2>Starter builds</h2>${BUILDS.filter(b => b.type === t).map(p => `<article class="preset"><div><h3>${p.name}, about ${cash(Math.round(presetCost(p)))}</h3><p>${p.why}</p><div class="thumbs">${p.parts.map(id => `<a href="#item-${id}" title="${esc(LIB[id].name)}">${pic(LIB[id], LIB[id].name)}<span>${CATS[LIB[id].cat][0]}</span></a>`).join('')}</div></div><button class="btn" data-start="${p.id}">Load this build</button></article>`).join('')}</div>
  <div class="band"><h2>Start from nothing</h2><p>Open an empty ${lower(c.name)} and choose every part yourself. The library shows what fits as you go.</p><div class="row">${c.sizes.map(s => `<button class="btn ghost" data-empty="${t}:${s}">Empty ${SIZES[s][1]} car</button>`).join('')}</div></div>`;
};
onPick($('v-type'), 'empty', v => { const [t, s] = v.split(':'), b = newBuild(t, s); S.builds.push(b); S.active = b.id; save(); location.hash = '#car'; });

/* ---------- library ---------- */
let cat = 'all', fitOnly = false;
$('cats').innerHTML = [['all', ['All']], ...Object.entries(CATS)].map(([k, n]) => `<button data-k="${k}">${n[0]}</button>`).join('');
onPick($('cats'), 'k', k => { cat = k; RENDER.library(); }); $('lq').addEventListener('input', () => RENDER.library());
$('fitTick').addEventListener('change', e => { fitOnly = e.target.checked; RENDER.library(); });
const range = it => it.own ? cash(it.price[0]) : it.price[1] ? `about ${it.price[0] === it.price[1] ? cash(it.price[0]) : cash(it.price[0]) + ' to ' + cash(it.price[1])}` : 'cost is in its parts';
const itemCard = (it, b) => { const l = b && lvl(against(it, b)), k = b && Object.values(b.slots).some(s => s.item === it.id); return `<a class="card" href="#item-${esc(it.id)}">${pic(it)}<div><h3>${esc(it.name)}</h3><p>${esc(it.sub || '')}</p><p class="hint">${range(it).replace(/^a/, 'A').replace(/^c/, 'C')}</p>${b ? `<p>${k ? '<span class="badge in">In my car</span> ' : ''}${CATS[it.cat][2] ? '' : badge(l)}</p>` : ''}</div></a>`; };
RENDER.library = () => {
  const b = build(), q = $('lq').value.trim().toLowerCase(); pressed($('cats'), 'k', cat); $('fitTickBox').hidden = !b; $('fitTick').checked = fitOnly; if (b) $('fitTickText').textContent = `Hide parts that won’t fit ${b.name}`;
  $('catHint').textContent = cat === 'all' ? '' : CATS[cat][1];
  const list = [...LIBRARY, ...S.custom].filter(i => (cat === 'all' || i.cat === cat) && (!q || [i.name, i.sub, i.use, CATS[i.cat][0], i.kind, i.plug, i.pitch].join(' ').toLowerCase().includes(q)) && (!b || !fitOnly || lvl(against(i, b)) !== 'no'));
  $('items').innerHTML = list.map(i => itemCard(i, b)).join('') || '<p>Nothing matches. Clear the search, pick another category or show parts that won’t fit.</p>';
};
const openCat = c => { cat = c; fitOnly = true; $('lq').value = ''; location.hash = '#library'; };
onPick(document.body, 'cat', openCat);

/* ---------- item page ---------- */
const FACT = { kind: ['Kind', v => v[0].toUpperCase() + v.slice(1)], kv: ['KV', v => v.toLocaleString()], turns: ['Turns', v => v], amps: ['Current', v => v + ' A'], cells: ['Cells', (v, i) => i.chem === 'NiMH' ? '6 NiMH, 7.2 V' : `${v}S, ${volts(i)} V`], cellsMax: ['Cell range', (v, i) => (i.cellsMin ? i.cellsMin + 'S to ' : 'Up to ') + v + 'S'], mah: ['Capacity', v => v.toLocaleString() + ' mAh'], c: ['C rating', v => v + 'C claimed'], plug: ['Battery plug', v => v], chem: ['Chemistry', v => v], shaft: ['Shaft', v => v + ' mm'], bore: ['Bore', v => v + ' mm'], pitch: ['Gear pitch', v => v], hex: ['Wheel hex', v => v + ' mm'], bec: ['Servo supply', v => v.join(', ') + ' V'], v: ['Voltage', v => v.join(' to ') + ' V'], channels: ['Channels', v => v], watts: ['Power', v => v + ' W'], maxA: ['Charge current', v => 'Up to ' + v + ' A'], sizes: ['Car size', v => v.map(s => SIZES[s][1]).join(', ')], types: ['Suits', v => v.map(t => CARS[t].name).join(', ')], includes: ['Usually includes', v => v.length ? v.map(c => CATS[c][0].toLowerCase()).join(', ') : 'Nothing else'] };
function shops(it) {
  if (it.own) return it.url ? `<li><a href="${esc(it.url)}">Your link</a></li>` : '<li>No link saved.</li>';
  const q = encodeURIComponent(it.q || (/^(Such as )/.test(it.sub || '') ? it.sub.slice(8) : /^[A-Z]\w+ [A-Z0-9]/.test(it.sub || '') && !/^(Sealed|Such|About|Front|Medium)/.test(it.sub) ? it.sub.split(',')[0] : it.name.split(',').slice(0, 2).join('')) + (['tools', 'plate'].includes(it.cat) ? '' : ' RC car')), l = [];
  const s = SHOP[it.seen?.[3]] || SHOP[it.shop]; if (s) l.push([s[0], s[1], 'hobby shop']);
  l.push(['https://www.amazon.com/s?k=' + q, 'Search Amazon', 'fast delivery, mixed sellers'], ['https://www.ebay.com/sch/i.html?_nkw=' + q, 'Search eBay', 'used cars and donor parts'], ...(it.links || []).map(x => [...x, '']));
  return l.map(([u, n, w]) => `<li><a href="${u}">${n}</a>${w ? ', ' + w : ''}</li>`).join('');
}
const checkList = cs => `<ul class="checksOut">${[...cs].sort((a, b) => 'no check ok'.indexOf(a.l) - 'no check ok'.indexOf(b.l)).map(c => `<li>${badge(c.l)}<span><b>${esc(c.with)}</b>${c.w}</span></li>`).join('')}</ul>`;
RENDER.item = id => {
  const it = itemOf(id), b = build(), cs = b ? against(it, b) : [], inCar = b && slotsOf(b).find(s => s.it.id === id), taken = b && !CATS[it.cat][2] && b.slots[it.cat] && !inCar && itemOf(b.slots[it.cat].item);
  const facts = Object.entries(FACT).filter(([k]) => it[k] != null).map(([k, [n, f]]) => `<tr><th>${n}</th><td>${esc(f(it[k], it))}</td></tr>`).join('');
  const groups = Object.keys(CATS).filter(c => c !== it.cat && (PAIRS[it.cat + '|' + c] || PAIRS[c + '|' + it.cat]) && !(it.includes || []).includes(c)).map(c => { const all = LIBRARY.filter(o => o.cat === c).map(o => { const sz = it.sizes && o.sizes && !it.sizes.some(s => o.sizes.includes(s)) ? [['no', `Made for ${o.sizes.map(s => SIZES[s][1]).join(' and ')} cars.`]] : [], ty = o.type || it.type ? suits(o.type ? it : o, o.type || it.type) : [], r = [...sz, ...ty, ...(pair(it, o, { [it.cat]: it, [o.cat]: o }) || [])]; return { o, r, l: worst(r) }; }); return { c, yes: all.filter(x => x.l !== 'no'), no: all.filter(x => x.l === 'no') }; }).filter(g => g.yes.length + g.no.length);
  $('v-item').innerHTML = `<div class="band clay split"><div><a class="back" href="#library">Parts library</a><h1>${esc(it.name)}</h1><p>${esc(it.sub || '')}</p><p class="price">${range(it).replace(/^a/, 'A').replace(/^c/, 'C')}</p>
    ${it.seen ? `<p class="seen">Seen: ${it.seen[0]}, ${cash(it.seen[1])}, ${it.seen[2]}. Prices change, so check before you buy.</p>` : it.own ? '' : '<p class="seen">This range is an estimate, not a quote.</p>'}
    ${inCar ? `<div class="row"><a class="btn dark" href="#car">In my car: ${STATUS[inCar.status].toLowerCase()}</a><button class="btn ghost" data-drop="${esc(inCar.key)}">Remove</button></div>` : `<button class="btn dark" data-add="${esc(id)}">${taken ? `Replace ${esc(taken.name)}` : b ? `Add to ${esc(b.name)}` : 'Add to my car'}</button>`}</div>
    <div class="photo">${pic(it, esc(it.name))}</div></div>
  <div class="band">${it.own ? '' : `<div class="cols"><div><h2>Use it for</h2><p>${it.use}</p>${it.tip ? `<p class="test">${it.tip}</p>` : ''}</div><div><h2>Pros</h2><ul>${it.pros.map(x => `<li>${x}</li>`).join('')}</ul></div><div><h2>Cons</h2><ul>${it.cons.map(x => `<li>${x}</li>`).join('')}</ul></div></div>`}
    <div class="cols"><div><h2>Facts</h2>${facts ? `<table class="kv"><tbody>${facts}</tbody></table>` : '<p>Sizes depend on your car.</p>'}</div><div><h2>Where to buy</h2><ul class="links">${shops(it)}</ul><p class="hint">Your local hobby shop can also match parts by hand.${it.cat === 'motor' || it.cat === 'esc' ? ' Motor and controller sets usually cost less than the two bought apart.' : ''}</p></div></div></div>
  ${b && !CATS[it.cat][2] ? `<div class="band soft"><h2>With ${esc(b.name)}: ${LEVEL[lvl(cs)].toLowerCase()}</h2>${cs.length ? checkList(cs) : '<p>Nothing in the car conflicts with it yet. Checks appear as you add parts.</p>'}</div>` : ''}
  ${groups.length ? `<div class="band"><h2>What works with it</h2><p class="hint">Checked one pair at a time. “Check” means a plug, measurement or manual needs a look.</p>${groups.map(g => `<details${g.yes.length && ['motor', 'esc', 'battery'].includes(g.c) ? ' open' : ''}><summary>${CATS[g.c][0]}: ${g.yes.length} of ${g.yes.length + g.no.length} work</summary>${checkRows(g.yes)}${g.no.length ? `<p class="hint">Won’t work:</p>${checkRows(g.no)}` : ''}</details>`).join('')}</div>` : ''}`;
};
const checkRows = xs => `<ul class="checksOut">${xs.sort((a, b) => (a.l === 'ok' ? 0 : 1) - (b.l === 'ok' ? 0 : 1)).map(({ o, r, l }) => `<li>${badge(l)}<span><a href="#item-${o.id}">${o.name}</a>${(r.filter(x => x[0] === l)).map(x => x[1]).join(' ')}</span></li>`).join('')}</ul>`;
onPick(document.body, 'add', id => addItem(itemOf(id)));
onPick(document.body, 'drop', key => { const b = build(), s = b.slots[key]; delete b.slots[key]; save(); route(true); toast('Removed from the car.', 'Undo', () => { b.slots[key] = s; save(); route(true); }); });

/* ---------- my car ---------- */
const statusPick = (key, s) => `<select id="st-${esc(key)}" data-status="${esc(key)}" aria-label="Status of ${esc(s.it.name)}">${Object.entries(STATUS).map(([k, n]) => `<option value="${k}"${k === s.status ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
function moneyHTML(b) {
  const all = slotsOf(b), total = all.reduce((a, s) => a + costOf(s), 0), got = all.filter(s => s.status !== 'need').reduce((a, s) => a + costOf(s), 0), r = Math.round;
  return `<div class="stat"><b>${cash(r(got))}</b>bought so far, of about ${cash(r(total))} for the parts chosen</div><div class="meter"><b style="width:${total ? got / total * 100 : 0}%"></b></div>${b.budget ? `<p>${total > b.budget ? `That is ${cash(r(total - b.budget))} over your ${cash(b.budget)} budget.` : `${cash(r(b.budget - total))} of your ${cash(b.budget)} budget is left.`}</p>` : ''}`;
}
const issueHTML = (b, cs = allChecks(b)) => { const no = cs.filter(c => c.l === 'no'), ck = cs.filter(c => c.l === 'check'), li = c => ({ ...c, with: c.a.name + (c.b ? ' and ' + c.b.name : '') }); return `<h2>${no.length ? `${no.length} ${no.length === 1 ? 'conflict' : 'conflicts'} to fix` : slotsOf(b).length > 1 ? 'No conflicts found' : 'Compatibility'}</h2>${no.length ? checkList(no.map(li)) : `<p>${slotsOf(b).length > 1 ? 'The chosen parts agree on voltage, motor type, gears and size, as far as the published numbers show.' : 'Add parts and they are checked against each other here.'}</p>`}${ck.length ? `<details><summary>${ck.length} things to check before you buy</summary>${checkList(ck.map(li))}</details>` : ''}`; };
RENDER.car = () => {
  const b = build(), v = $('v-car'); if (!b) { v.innerHTML = noCar('What’s in my car'); return; }
  const inc = included(b), cs = allChecks(b), bad = key => { const m = cs.filter(c => c.keys.includes(key)); return m.length ? worst(m.map(c => [c.l])) : null; };
  const row = c => { const s = b.slots[c] && slotsOf(b).find(x => x.key === c); const name = (CATS[c] || [])[0];
    if (!s) return `<div class="slot empty"><div class="hole"></div><div><small>${name}</small><b>${inc[c] ? 'Included' : 'Not chosen'}</b>${inc[c] ? `<small>With ${esc(inc[c])}</small>` : ''}</div><button class="btn ghost" data-cat="${c}">${inc[c] ? 'Upgrade' : 'Choose'}</button></div>`;
    const l = bad(c); return `<div class="slot"><a href="#item-${esc(s.it.id)}">${pic(s.it)}</a><div><small>${name || CATS[s.it.cat][0]}</small><b><a href="#item-${esc(s.it.id)}">${esc(s.it.name)}</a></b>${l ? badge(l) : ''}</div><div class="ctl">${statusPick(c, s)}<label class="paid">$<input type="number" inputmode="decimal" min="0" step="0.01" id="pd-${esc(c)}" data-paid="${esc(c)}" value="${s.paid}" placeholder="${Math.round(guess(s.it))}" aria-label="Price paid for ${esc(s.it.name)}"></label>${c.startsWith('x:') ? '' : `<button class="lnk" data-cat="${c}">Swap</button>`}<button class="lnk" data-drop="${esc(c)}">Remove</button></div></div>`; };
  v.innerHTML = `<div class="band clay split"><div><h1>${esc(b.name)}</h1><p>${CARS[b.type].name}, ${SIZES[b.size][1]}</p>${moneyHTML(b)}</div>${carPic(b.type)}</div>
  <div class="band">${issueHTML(b, cs)}</div>
  <div class="band soft"><h2>Parts in this car</h2><p>Set a status as each part arrives. Grey prices are estimates: type what you paid over them.</p>${wanted(b).map(row).join('')}
    <h3 class="gap">Tools and supplies</h3>${slotsOf(b).filter(s => s.key.startsWith('x:')).map(s => row(s.key)).join('') || '<p>None added yet.</p>'}<div class="row"><button class="btn ghost" data-cat="tools">Add tools</button><button class="btn ghost" data-cat="hardware">Add supplies</button></div></div>
  <div class="band"><h2>Add a part that isn’t in the library</h2><form id="own" class="fields"><label>What is it?<select id="own-cat">${Object.entries(CATS).map(([k, c]) => `<option value="${k}">${c[0]}</option>`).join('')}</select></label><label>Name<input id="own-name" required maxlength="80" autocomplete="off"></label><label>Price, $<input id="own-price" type="number" inputmode="decimal" min="0" step="0.01"></label><label>Shop link<input id="own-url" type="url" placeholder="https://" autocomplete="off"></label><div class="specs" id="own-specs"></div><button class="btn">Add to my car</button></form><p class="hint">Fill in the facts you know. The more there are, the better the compatibility check.</p></div>
  <div class="band soft"><h2>Your builds</h2><form class="fields" id="facts"><label>Name<input id="f-name" maxlength="40" value="${esc(b.name)}" autocomplete="off"></label><label>Budget, $<input id="f-budget" type="number" inputmode="decimal" min="0" value="${b.budget || ''}"></label></form>
    <div class="list">${S.builds.map(x => `<button data-switch="${esc(x.id)}" aria-pressed="${x.id === b.id}">${esc(x.name)}<small>${CARS[x.type].name}, ${SIZES[x.size][1]}, about ${cash(Math.round(slotsOf(x).reduce((a, s) => a + costOf(s), 0)))}</small></button>`).join('')}</div><div class="row gap"><a class="btn" href="#explore">New build</a><button class="btn ghost" id="copyBuild">Copy this build</button><button class="btn ghost" id="delBuild">Delete this build</button></div></div>`;
  const specs = () => { $('own-specs').innerHTML = (SPECS[$('own-cat').value] || []).map(([k, n, o]) => `<label>${n}${o ? `<select id="os-${k}"><option value="">Not sure</option>${o.map(x => `<option>${x}</option>`).join('')}</select>` : `<input id="os-${k}" type="number" inputmode="decimal" min="0" step="any">`}</label>`).join(''); }; specs(); $('own-cat').onchange = specs;
  $('own').onsubmit = e => { e.preventDefault(); const c = $('own-cat').value, p = +$('own-price').value || 0, u = $('own-url').value.trim(), it = { id: 'my-' + uid(), cat: c, own: true, name: $('own-name').value.trim(), sub: 'Added by you', price: [p, p] }; if (!it.name) return; if (/^https?:\/\//.test(u)) it.url = u; (SPECS[c] || []).forEach(([k, , o]) => { const x = $('os-' + k).value; if (x) it[k] = o ? x : +x; }); S.custom.push(it); addItem(it); };
  $('facts').onsubmit = e => e.preventDefault(); $('facts').onchange = () => { b.name = $('f-name').value.trim() || CARS[b.type].name; b.budget = +$('f-budget').value || 0; save(); route(true); };
  $('copyBuild').onclick = () => { const n = { ...structuredClone(b), id: uid(), name: (b.name + ' copy').slice(0, 40) }; S.builds.push(n); S.active = n.id; save(); route(); toast('Copied. You are now editing the copy.'); };
  $('delBuild').onclick = () => { const i = S.builds.indexOf(b); S.builds.splice(i, 1); S.active = S.builds[0]?.id || ''; save(); route(); toast(`${b.name} deleted.`, 'Undo', () => { S.builds.splice(i, 0, b); S.active = b.id; save(); route(); }); };
};
onPick($('v-car'), 'switch', id => { S.active = id; save(); route(); });
document.body.addEventListener('change', e => { const b = build(), d = e.target.dataset; if (d.status && b.slots[d.status]) { b.slots[d.status].status = e.target.value; save(); route(true); $(e.target.id)?.focus({ preventScroll: true }); } if (d.paid && b.slots[d.paid]) { b.slots[d.paid].paid = e.target.value === '' ? '' : Math.max(0, +e.target.value || 0); save(); route(true); } });

/* ---------- build map ---------- */
let node = 'platform';
RENDER.map = () => {
  const b = build(), v = $('v-map'); if (!b) { v.innerHTML = noCar('Build map'); return; }
  const inc = included(b), want = wanted(b), cs = allChecks(b), W = 90, H = 54, pos = {}, short = { platform: 'Kit or chassis', esc: 'Controller', radio: 'Radio', servo: 'Servo', pinion: 'Pinion', gearbox: 'Gearbox', plate: 'Plate', arms: 'Arms', shafts: 'Driveshafts', gyro: 'Gyro', body: 'Body', shocks: 'Shocks' };
  const seq = [['servo', 'radio'], ['battery', 'esc'], ['pinion', 'motor']]; let y = 46; seq.forEach(([a, c]) => { pos[a] = [76, y]; pos[c] = [194, y]; y += 84; });
  pos.platform = [76, y, 208]; y += 74; const rest = ['shocks', 'gyro', 'plate', 'gearbox', 'arms', 'shafts', 'bearings'].filter(c => want.includes(c)); rest.forEach((c, i) => { pos[c] = [i % 2 ? 194 : 76, y + Math.floor(i / 2) * 66]; }); y += Math.ceil(rest.length / 2) * 66 + 8;
  const end = y; pos.charger = [76, end + 26]; pos.body = [194, end + 26]; const full = end + 100;
  const st = c => b.slots[c] ? b.slots[c].status : inc[c] ? 'inc' : 'none', FILL = { none: 'var(--bg)', need: '#fff', ordered: '#e5a01a', have: '#1670c4', fitted: '#26211d', inc: '#d6cfc9' }, TXT = { none: 'var(--ink)', need: INK, ordered: INK, have: '#fff', fitted: '#fff', inc: INK }, SAY = { none: 'Not chosen', inc: 'Included', ...STATUS };
  const lev = keys => { const m = cs.filter(c => keys.every(k => c.keys.includes(k)) && c.keys.length >= keys.length); return m.length ? worst(m.map(c => [c.l])) : null; }, isBad = c => cs.some(x => x.l === 'no' && x.keys.includes(c));
  const mid = c => [pos[c][0] + (pos[c][2] || W) / 2, pos[c][1] + H / 2], LC = { ok: '#fff', check: '#ffcf5c', no: '#171412' };
  const links = [['servo', 'radio'], ['radio', 'esc'], ['battery', 'esc'], ['esc', 'motor'], ['motor', 'pinion'], ['pinion', 'platform'], ['motor', 'platform'], ['battery', 'charger']].filter(([a, c]) => pos[a] && pos[c] && (a !== 'battery' || c !== 'charger')).map(([a, c]) => { let [x1, y1] = mid(a), [x2, y2] = mid(c); if (y1 !== y2) { x1 = x2 = c === 'platform' ? x1 : x2; } const l = b.slots[a] && b.slots[c] ? lev([a, c]) : null;
    return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${l ? LC[l] : '#ffffff70'}" stroke-width="${l ? 7 : 4}" ${l === 'check' ? 'stroke-dasharray="8 5"' : l === 'no' ? 'stroke-dasharray="3 5"' : l ? '' : 'stroke-dasharray="2 7"'}/>`; }).join('');
  const nd = (c, x, yy, w = W, h = H) => { const s = st(c); return `<g data-node="${c}" tabindex="0" role="button" aria-label="${CATS[c][0]}: ${SAY[s]}${isBad(c) ? ', conflict' : ''}" class="${node === c ? 'on' : ''}"><rect x="${x}" y="${yy}" width="${w}" height="${h}" rx="7" fill="${FILL[s]}" stroke="${node === c ? 'var(--blue)' : INK}" stroke-width="${node === c ? 6 : 2.5}" ${s === 'none' ? 'stroke-dasharray="6 4"' : ''}/><text x="${x + w / 2}" y="${yy + h / 2 - 3}" fill="${TXT[s]}" font-weight="700" font-size="14.5">${short[c] || CATS[c][0].replace('Wheels and tires', 'Tires')}</text><text x="${x + w / 2}" y="${yy + h / 2 + 15}" fill="${TXT[s]}" font-size="13">${SAY[s]}</text>${isBad(c) ? `<circle cx="${x + w - 3}" cy="${yy + 3}" r="11" fill="#fff" stroke="${INK}" stroke-width="3"/><text x="${x + w - 3}" y="${yy + 8.5}" font-weight="800" font-size="16" fill="${INK}">!</text>` : ''}</g>`; };
  const ts = st('tires'), tw = (x, yy) => `<rect x="${x}" y="${yy}" width="42" height="86" rx="10" fill="${INK}" stroke="var(--mute)" stroke-width="1.5"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${x + 6} ${yy + 12 + i * 12.5}h30" stroke="${ts === 'none' ? '#6b615a' : FILL[ts] === '#26211d' ? '#a3978d' : FILL[ts]}" stroke-width="4"/>`).join('')}`;
  v.innerHTML = `<div class="band"><h1>Build map</h1><p>${esc(b.name)} from above, front at the top. Tap a part to change it.</p>
   <div class="mapGrid"><svg id="mapSvg" viewBox="0 0 360 ${full}" role="group" aria-label="Map of the parts in the car" font-family="Barlow,sans-serif" text-anchor="middle"><path d="M104 8H256Q272 8 278 24L300 60V${end - 40}L280 ${end}H80L60 ${end - 40}V60L82 24Q88 8 104 8z" fill="var(--clay)" stroke="${INK}" stroke-width="3"/><path d="M48 90H70M290 90H312M48 ${end - 80}H70M290 ${end - 80}H312" stroke="var(--mute)" stroke-width="9"/>
    <g data-node="tires" tabindex="0" role="button" aria-label="Wheels and tires: ${SAY[ts]}" class="${node === 'tires' ? 'on' : ''}">${tw(8, 46)}${tw(310, 46)}${tw(8, end - 124)}${tw(310, end - 124)}<text x="30" y="150" font-size="13" font-weight="700" fill="var(--ink)">Tires</text></g><g fill="none">${links}</g>
    ${Object.keys(pos).filter(c => want.includes(c) || inc[c]).map(c => nd(c, pos[c][0], pos[c][1], pos[c][2])).join('')}<text x="180" y="${end + 18}" font-size="13" fill="var(--mute)">Off the car</text></svg>
   <div><div id="nodeBox"></div><p class="keyrow"><span><i style="background:#fff"></i>Need it</span><span><i style="background:#e5a01a"></i>Ordered</span><span><i style="background:#1670c4"></i>Have it</span><span><i style="background:#26211d"></i>Fitted</span><span><i style="background:#d6cfc9"></i>Included</span></p><p class="hint">Solid lines join parts that match. Dashed yellow lines need a check. Black dotted lines and ! mean a conflict.</p>${issueHTML(b, cs)}</div></div></div>`;
  const show = () => { if (!want.includes(node) && !b.slots[node]) node = 'platform'; const s = b.slots[node] && slotsOf(b).find(x => x.key === node), mine = cs.filter(c => c.keys.includes(node) && c.l !== 'ok').map(c => ({ ...c, with: c.b ? (c.keys[0] === node ? c.b.name : c.a.name) : 'Car type and size' }));
    $('nodeBox').innerHTML = `<div class="nodeCard">${s ? `<div class="nodeTop">${pic(s.it)}<div><small>${CATS[node][0]}</small><h3><a href="#item-${esc(s.it.id)}">${esc(s.it.name)}</a></h3></div></div><div class="seg" role="group" aria-label="Status">${Object.entries(STATUS).map(([k, n]) => `<button data-set="${k}" aria-pressed="${k === s.status}">${n}</button>`).join('')}</div>${mine.length ? checkList(mine) : ''}<button class="btn ghost" data-cat="${node}">Swap</button>` : `<small>${CATS[node][0]}</small><h3>${inc[node] ? `Included with ${esc(inc[node])}` : 'Not chosen yet'}</h3><p>${CATS[node][1]}</p><button class="btn" data-cat="${node}">${inc[node] ? 'See upgrades' : 'Choose one that fits'}</button>`}</div>`; }; show();
};
const pickNode = k => { node = k; const y = scrollY; RENDER.map(); scrollTo(0, y); };
onPick($('v-map'), 'node', pickNode); $('v-map').addEventListener('keydown', e => { const n = e.target.closest('[data-node]'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const k = n.dataset.node; pickNode(k); $('v-map').querySelector(`[data-node=${k}]`).focus({ preventScroll: true }); } });
onPick($('v-map'), 'set', k => { build().slots[node].status = k; save(); pickNode(node); });

/* ---------- build plan ---------- */
const stepsOf = b => { const skip = SKIP[routeOf(b)] || []; return STAGES.map(s => ({ ...s, steps: s.steps.filter(x => !skip.includes(x[0])).map(([id, name, how, test]) => ({ id, name, how, test })), mine: b.tasks.filter(t => t.stage === s.id) })); };
const progress = s => [s.steps.filter(x => s.b.done[x.id]).length + s.mine.filter(t => t.done).length, s.steps.length + s.mine.length];
const nextStep = b => { for (const s of stepsOf(b)) for (const x of s.steps) if (!b.done[x.id]) return { ...x, stage: s }; };
const usesOf = (b, id) => { const inc = included(b), w = wanted(b); return (USES[id] || []).filter(c => w.includes(c) || b.slots[c]).map(c => ({ c, s: b.slots[c] && slotsOf(b).find(x => x.key === c), inc: inc[c] })).filter(x => x.s || !x.inc); };
let openStep;
RENDER.plan = () => {
  const b = build(), v = $('v-plan'); if (!b) { v.innerHTML = `<div class="band clay"><h1>Build one checked step at a time</h1><p>The plan below covers a full build from your own design. Pick a car and it drops the steps you don’t need, shows the parts each step uses, and lets you tick them off.</p><a class="btn dark" href="#explore">Explore cars</a></div><div class="band">${STAGES.map(s => `<div class="stage"><h2>${s.name}</h2>${s.steps.map(([, n, h, t]) => `<details><summary>${n}</summary><p>${h}</p><p class="test"><b>Test:</b> ${t}</p></details>`).join('')}</div>`).join('')}</div>`; return; }
  const st = stepsOf(b).map(s => ({ ...s, b })), tot = st.map(progress).reduce((a, p) => [a[0] + p[0], a[1] + p[1]], [0, 0]), nx = nextStep(b), miss = missing(b), buy = slotsOf(b).filter(s => s.status === 'need'), way = slotsOf(b).filter(s => s.status === 'ordered'), open = openStep || nx?.id;
  v.innerHTML = `<div class="band clay"><h1>Build plan</h1><p>${esc(b.name)}: ${tot[0]} of ${tot[1]} steps done. ${{ kit: 'Steps are for a kit build.', rtr: 'This car comes assembled, so the plan is short.', own: 'Steps are for your own chassis.', print: 'Steps are for a printed car.' }[routeOf(b)]}</p><div class="track" role="list">${st.map(s => { const [d, n] = progress(s); return `<a role="listitem" href="#plan" data-jump="${s.id}" style="--p:${n ? d / n * 100 : 100}%"><b>${s.name}</b>${d}/${n}</a>`; }).join('')}</div></div>
  <div class="band soft"><h2>Shopping</h2><div class="cols"><div><h3>${miss.length ? `${miss.length} still to choose` : 'Every part is chosen'}</h3><div class="chips">${miss.map(c => `<button data-cat="${c}">${CATS[c][0]}</button>`).join('')}</div></div><div><h3>${buy.length ? `${buy.length} to buy, about ${cash(Math.round(buy.reduce((a, s) => a + costOf(s), 0)))}` : 'Nothing left to buy'}</h3><ul>${buy.map(s => `<li><a href="#item-${esc(s.it.id)}">${esc(s.it.name)}</a></li>`).join('')}</ul></div>${way.length ? `<div><h3>${way.length} on the way</h3><ul>${way.map(s => `<li>${esc(s.it.name)}</li>`).join('')}</ul></div>` : ''}</div></div>
  <div class="band" id="steps">${st.filter(s => progress(s)[1]).map(s => `<div class="stage" id="sg-${s.id}"><h2>${s.name}<span>${progress(s).join('/')}</span></h2>${s.steps.map(x => { const u = usesOf(b, x.id), wait = u.filter(p => !p.s || p.s.status === 'need' || p.s.status === 'ordered'); return `<div class="step${b.done[x.id] ? ' done' : ''}"><label><input type="checkbox" id="st-${x.id}" aria-label="Done: ${x.name}" ${b.done[x.id] ? 'checked' : ''}></label><details${x.id === open ? ' open' : ''}><summary>${x.name}${wait.length && !b.done[x.id] ? ` <small>waiting for ${wait.map(p => CATS[p.c][0].toLowerCase()).join(', ')}</small>` : ''}</summary><p>${x.how}</p>${u.length ? `<p class="uses">Uses: ${u.map(p => p.s ? `<a href="#item-${esc(p.s.it.id)}">${esc(p.s.it.name)}</a> (${STATUS[p.s.status].toLowerCase()})` : `<button class="lnk" data-cat="${p.c}">choose a ${CATS[p.c][0].toLowerCase()}</button>`).join(', ')}</p>` : ''}<p class="test"><b>Test:</b> ${x.test}</p></details></div>`; }).join('')}${s.mine.map(t => `<div class="step${t.done ? ' done' : ''}"><label><input type="checkbox" id="tk-${esc(t.id)}" data-task="${esc(t.id)}" aria-label="Done: ${esc(t.name)}" ${t.done ? 'checked' : ''}></label><div class="own"><span>${esc(t.name)}</span><button class="lnk" data-deltask="${esc(t.id)}">Remove</button></div></div>`).join('')}</div>`).join('')}
   <h2>Add your own step</h2><form class="fields" id="addTask"><label>Step<input id="tk-name" required maxlength="120" autocomplete="off"></label><label>Stage<select id="tk-stage">${STAGES.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}</select></label><button class="btn">Add step</button></form></div>`;
  $('addTask').onsubmit = e => { e.preventDefault(); b.tasks.push({ id: uid(), stage: $('tk-stage').value, name: $('tk-name').value.trim(), done: false }); save(); route(true); toast('Step added.'); };
};
$('v-plan').addEventListener('change', e => { const b = build(), id = e.target.id; if (!/^(st|tk)-/.test(id) || e.target.type !== 'checkbox') return; if (e.target.dataset.task) b.tasks.find(t => t.id === e.target.dataset.task).done = e.target.checked; else if (e.target.checked) b.done[id.slice(3)] = 1; else delete b.done[id.slice(3)]; openStep = null; save(); route(true); $(id)?.focus({ preventScroll: true }); });
$('v-plan').addEventListener('click', e => { const j = e.target.closest('[data-jump]'), d = e.target.closest('[data-deltask]'), b = build(); if (j) { e.preventDefault(); $('sg-' + j.dataset.jump)?.scrollIntoView(); } if (d) { const i = b.tasks.findIndex(t => t.id === d.dataset.deltask), [t] = b.tasks.splice(i, 1); save(); route(true); toast('Step removed.', 'Undo', () => { b.tasks.splice(i, 0, t); save(); route(true); }); } });

/* ---------- dashboard ---------- */
const PACK = { full: 'Charged', store: 'Storage', low: 'Used' };
RENDER.home = () => {
  const b = build();
  if (!b) {
    $('hero').innerHTML = `<div class="split"><div><h1>Build your own RC car</h1><p>Not sure which one yet? Answer a few questions and choose each part in order, or browse eight car types on your own. The site tells you what fits together.</p><div class="row"><a class="btn dark" href="#walk">Design my car step by step</a><a class="btn ghost" href="#explore">Explore cars</a></div></div>${carPic('buggy2')}</div>`;
    $('homeMain').innerHTML = `<h2>How it works</h2><div class="cols"><div><h3><a href="#explore">Pick a car</a></h3><p>Filter by where you will drive and compare full costs.</p></div><div><h3><a href="#library">Choose parts</a></h3><p>${LIBRARY.length} parts with pictures, prices, shops, pros and cons.</p></div><div><h3><a href="#map">Watch the map fill</a></h3><p>See what you have, what is missing and what clashes.</p></div><div><h3><a href="#plan">Follow the plan</a></h3><p>Tick off tested steps, then tune and log your runs.</p></div></div>`;
  } else {
    const st = stepsOf(b).map(s => ({ ...s, b })), n = nextStep(b), cs = allChecks(b).filter(c => c.l === 'no').length, w = wanted(b), miss = missing(b);
    $('hero').innerHTML = `<div class="split"><div><h1>${esc(b.name)}</h1><p>${CARS[b.type].name}, ${SIZES[b.size][1]}. ${w.length - miss.length} of ${w.length} parts chosen${cs ? `, with ${cs} ${cs === 1 ? 'conflict' : 'conflicts'} to fix` : ''}.</p><div class="row"><a class="btn dark" href="#map">Open the build map</a>${b.walk?.done ? '<a class="btn ghost" href="#car">In my car</a>' : '<a class="btn ghost" href="#walk">Continue the design</a>'}</div></div>${carPic(b.type)}</div>`;
    $('homeMain').innerHTML = (n ? `<div class="next"><p class="hint">Next step, ${n.stage.name.toLowerCase()} stage</p><h2>${n.name}</h2><p>${n.how}</p><div class="row"><a class="btn" href="#plan">Open the build plan</a></div></div>` : `<div class="next"><p class="hint">All steps done</p><h2>The car is built. Go and drive it.</h2><p>Log each run so you can see what your changes do.</p><div class="row"><a class="btn" href="#drive">Pre-run checklist</a></div></div>`) +
      `<h2>Build progress</h2><div class="bars">${st.map(s => { const [d, t] = progress(s); return t ? `<a href="#plan"><span>${s.name}</span><i><b style="width:${d / t * 100}%"></b></i><span>${d}/${t}</span></a>` : ''; }).join('')}</div>`;
    $('money').innerHTML = moneyHTML(b);
  }
  $('moneyBox').hidden = !b;
  pressed($('packSeg'), 'k', S.pack.state);
  const days = S.pack.at ? Math.floor((Date.now() - S.pack.at) / 864e5) : 0, ago = days < 1 ? 'today' : days === 1 ? 'yesterday' : days + ' days ago';
  $('packMsg').textContent = !PACK[S.pack.state] ? 'No battery recorded yet.' : S.pack.state === 'store' ? `Set to storage ${ago}. Good to leave.` : S.pack.state === 'full' ? (days >= 3 ? `Charged ${ago}. Use it or bring it down to storage voltage now.` : `Charged ${ago}. Use it within a few days.`) : `Used ${ago}. Let it cool, then set it to storage charge.`;
  const runs = S.log.filter(e => e.type === 'run' && (!b || !e.build || e.build === b.id)), last = runs[0], since = runs.filter(r => !(b?.oil || []).includes(r.id)).length;
  $('runs').innerHTML = `<div class="stat"><b>${runs.length}</b>${runs.length === 1 ? 'run' : 'runs'} logged</div><p>${last ? `Last: ${esc(last.title)}, ${showDate(last.date)}${last.temp ? `, motor ${esc(last.temp)}°F` : ''}. ` : 'Log your first run after the first drive. '}${since >= 10 ? `Shock oil is due: ${since} runs since the last change.` : `Shock oil is due in about ${10 - since} runs.`}</p>${since && b ? '<button class="btn ghost" id="oilDone">I changed the shock oil</button>' : ''}`;
  if ($('oilDone')) $('oilDone').onclick = () => { b.oil = runs.map(r => r.id); save(); route(true); };
};
$('packSeg').innerHTML = Object.entries(PACK).map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('');
onPick($('packSeg'), 'k', k => { S.pack = { state: k, at: Date.now() }; save(); route(true); });

/* ---------- design: tap the car ---------- */
$('car').innerHTML = cutaway();
$('partChips').innerHTML = Object.entries(CAR_PARTS).map(([k, p]) => `<button data-p="${k}">${p[0]}</button>`).join('');
const PART_CAT = { motor: 'motor', battery: 'battery', esc: 'esc', servo: 'servo', shock: 'shocks', tire: 'tires', gearbox: 'pinion', chassis: 'platform', wing: 'body' };
function pickPart(k) {
  document.querySelectorAll('#car [data-p]').forEach(e => e.classList.toggle('on', e.dataset.p === k));
  pressed($('partChips'), 'p', k); const p = CAR_PARTS[k];
  $('partCard').innerHTML = `<h3>${p[0]}</h3><p>${p[1]}</p><div class="row">${p[2] === 'design' ? '' : `<a href="#${p[2]}">${p[3]}</a>`}<button class="lnk" data-cat="${PART_CAT[k]}">Browse in the library</button></div>`;
}
onPick($('car'), 'p', pickPart); onPick($('partChips'), 'p', pickPart);
$('car').addEventListener('keydown', e => { const b = e.target.closest('[data-p]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickPart(b.dataset.p); } });
pickPart('motor');

/* ---------- design: top view ---------- */
{
  const tire = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="78" rx="9" fill="#171412" stroke="var(--line)"/>` + [0, 1, 2, 3, 4, 5].map(i => `<path d="M${x + 5} ${y + 10 + i * 12}h${w - 10}" stroke="#6b615a" stroke-width="3"/>`).join('');
  const t = (x, y, s, f = '#fff', a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${f}" font-family="Barlow,sans-serif" font-weight="600" font-size="14">${s}</text>`;
  $('plan').innerHTML = `<g stroke="var(--mute)" stroke-width="6"><path d="M96 90L150 70M96 100L150 118M264 90L210 70M264 100L210 118M100 348L150 326M100 358L150 380M260 348L210 326M260 358L210 380"/></g>
    <path d="M152 46H208L214 124L238 158V306L212 334V400H148V334L122 306V158L146 124z" fill="var(--clay)"/>
    ${tire(66, 56, 32)}${tire(262, 56, 32)}${tire(58, 314, 42)}${tire(260, 314, 42)}
    <rect x="148" y="128" width="64" height="34" rx="3" fill="#171412"/>${t(180, 150, 'Servo')}
    <rect x="130" y="172" width="50" height="124" rx="4" fill="#171412"/>${t(155, 238, 'Battery')}
    <rect x="186" y="172" width="44" height="58" rx="4" fill="#4a423c"/>${t(208, 206, 'ESC')}
    <rect x="186" y="238" width="44" height="58" rx="4" fill="#4a423c"/>${t(208, 272, 'Radio')}
    <rect x="152" y="304" width="56" height="36" rx="7" fill="#1670c4"/>${t(180, 327, 'Motor')}
    <rect x="150" y="346" width="60" height="44" rx="6" fill="#26211d"/>${t(180, 373, 'Gears')}
    <g stroke="var(--ink)" fill="none" stroke-width="1.5"><path d="M26 95V353M20 95h12M20 353h12M58 422H302M58 416v12M302 416v12"/></g>
    <text transform="rotate(-90 16 224)" x="16" y="224" text-anchor="middle" fill="var(--ink)" font-family="Barlow,sans-serif" font-weight="600" font-size="14">Wheelbase about 280 mm</text>${t(180, 443, 'Width up to about 250 mm', 'var(--ink)')}${t(180, 32, 'Front', 'var(--ink)')}`;
}

/* ---------- wiring ---------- */
{
  const W = (k, ...ps) => `<g class="w" data-w="${k}">${ps.map(([d, c]) => `<path d="${d}" stroke="${c}"/>`).join('')}<path class="hit" d="${ps[0][0]}"/></g>`;
  const box = (x, y, w, h, f, n, s = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${f}" stroke="var(--line)"/><text x="${x + w / 2}" y="${y + h / 2 + (s ? -1 : 5)}" text-anchor="middle" fill="#fff" font-family="Barlow,sans-serif" font-weight="700" font-size="15">${n}</text>${s ? `<text x="${x + w / 2}" y="${y + h / 2 + 16}" text-anchor="middle" fill="#fff" font-family="Barlow,sans-serif" font-size="13">${s}</text>` : ''}`;
  const R = '#e3271b', K = 'light-dark(#171412,#a3978d)', Y = '#e5a01a', B = 'var(--blue)';
  $('wiring').innerHTML = W('power', ['M104 78V160H132', R], ['M88 78V174H132', K]) +
    W('phase', ['M206 150V74H242', B], ['M192 150V60H242', Y], ['M178 150V46H242', K]) +
    W('sensor', ['M228 178H296V96', 'var(--mute)']) +
    W('signal', ['M180 204V300', R], ['M171 204V300', K], ['M189 204V300', Y]) +
    W('steer', ['M150 330H104', R], ['M150 321H104', K], ['M150 339H104', Y]) +
    box(16, 18, 128, 62, '#171412', 'Battery', '2S LiPo') + box(240, 24, 108, 74, '#1670c4', 'Motor', 'A  B  C') + box(130, 148, 100, 58, '#4a423c', 'Speed', 'controller') + box(148, 298, 104, 66, '#26211d', 'Receiver', 'CH2 top, CH1 left') + box(12, 298, 94, 66, '#171412', 'Servo', 'steering');
  $('wireBtns').innerHTML = Object.entries(WIRES).map(([k, w]) => `<button data-w="${k}">${w[0]}</button>`).join('');
  const pick = k => { $('wiring').classList.add('sel'); document.querySelectorAll('#wiring .w').forEach(e => e.classList.toggle('on', e.dataset.w === k)); pressed($('wireBtns'), 'w', k); $('wireInfo').innerHTML = `<h3>${WIRES[k][0]}</h3><p>${WIRES[k][1]}</p>`; };
  onPick($('wiring'), 'w', pick); onPick($('wireBtns'), 'w', pick); pick('power');
}

/* ---------- tuning ---------- */
$('symp').innerHTML = SYMPTOMS.map(s => `<button data-s="${s[0]}"><b>${s[1]}</b>${s[2]}</button>`).join('');
function pickSymptom(k, scroll) {
  const s = SYMPTOMS.find(x => x[0] === k); pressed($('symp'), 's', k);
  $('fixes').innerHTML = `<h2>${s[1]}: try these in order</h2>` + s[3].map((f, i) => `<div class="fix"><b>${i + 1}</b><div><h3>${f[0]}</h3><p>${f[1]}</p></div><button class="btn ghost" data-f="${i}">Log this change</button></div>`).join('');
  $('fixes').dataset.s = k; if (scroll) $('fixes').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
onPick($('symp'), 's', k => pickSymptom(k, true)); pickSymptom('push');
onPick($('fixes'), 'f', i => { const s = SYMPTOMS.find(x => x[0] === $('fixes').dataset.s); startEntry('setup', s[3][i][0], `Problem: ${s[1].toLowerCase()}.\nBefore: \nAfter: \nResult: `); });
RENDER.tune = () => {
  const b = build(), base = b && (b.size === 'eight' && CARS[b.type].setup8 || CARS[b.type].setup), v = b ? b.setup : {};
  $('setupHint').textContent = !b ? 'Pick a car first and this sheet is saved with it.' : base ? `Starting ranges are for a ${SIZES[b.size][1]} ${lower(CARS[b.type].name)}. Use your kit’s manual first if it gives a setup.` : `Start from your kit’s manual: there is no single safe range for a ${lower(CARS[b.type].name)}.`;
  $('setup').innerHTML = SETUP.map(([id, n]) => `<tr><td><b>${n}</b></td>${[['f', 0, 'front'], ['r', 1, 'rear']].map(([e, i, w]) => `<td><input id="su-${id}-${e}" aria-label="${n}, ${w}" value="${esc(v[id + '-' + e])}" autocomplete="off"${b ? '' : ' disabled'}>${base && base[id] ? `<small>Start: ${base[id][i]}</small>` : ''}</td>`).join('')}</tr>`).join('');
};
$('setup').addEventListener('input', e => { build().setup[e.target.id.slice(3)] = e.target.value; save(); });
$('saveSetup').onclick = () => { const v = build()?.setup || {}, t = SETUP.map(([id, n]) => { const f = v[id + '-f'], r = v[id + '-r']; return f || r ? `${n}: front ${f || 'not set'}, rear ${r || 'not set'}` : ''; }).filter(Boolean).join('\n'); if (!t) return toast('Fill in at least one setting first.'); startEntry('setup', 'Setup sheet', t); };

/* ---------- checklists ---------- */
function checks() { for (const [box, list] of [['pre', PRERUN], ['post', POSTRUN]]) $(box).innerHTML = list.map((t, i) => `<label><input type="checkbox" id="ck-${box}-${i}" ${S.checks[box + i] ? 'checked' : ''}>${t}</label>`).join(''); }
document.querySelectorAll('.checks').forEach(b => b.addEventListener('change', e => { S.checks[e.target.id.slice(3).replace('-', '')] = e.target.checked; save(); }));
document.querySelectorAll('[data-clear]').forEach(b => { b.onclick = () => { Object.keys(S.checks).filter(k => k.startsWith(b.dataset.clear)).forEach(k => delete S.checks[k]); save(); checks(); }; });

/* ---------- calculators ---------- */
const CALC = Object.keys(fresh().calc);
const val = id => { const n = parseFloat($(id).value); return n > 0 ? n : NaN; };
function calc() {
  const [kv, cells, pin, spur, inner, tire] = ['g-kv', 'g-cells', 'g-pinion', 'g-spur', 'g-internal', 'g-tire'].map(val);
  const mph = p => kv * cells * 3.7 / (spur / p * inner) * Math.PI * tire / 1e6 * 60 * .621371 * .8;
  const num = (n, d = 1) => Number.isFinite(n) ? n.toFixed(d) : 'n/a';
  $('spd').textContent = num(mph(pin), 0) + ' mph'; $('spdSub').textContent = Number.isFinite(mph(pin)) ? `(${num(mph(pin) * 1.609344, 0)} km/h) estimated on the ground` : 'Fill in every box';
  const ps = Number.isFinite(mph(pin)) ? [-3, -2, -1, 0, 1, 2, 3].map(d => Math.round(pin) + d).filter(p => p > 4) : [], max = mph(ps.at(-1));
  $('pinBars').innerHTML = ps.map(p => `<button type="button" data-pin="${p}" aria-pressed="${p === Math.round(pin)}" aria-label="${p} tooth pinion, ${num(mph(p))} mph">${p}T<i style="width:${mph(p) / max * 100}%">${num(mph(p))} mph</i></button>`).join('');
  const fdr = spur / pin * inner, out = [[num(fdr, 2), 'final drive ratio (motor turns per wheel turn)'], [num(Math.PI * tire / fdr) + ' mm', 'rollout per motor turn'], [Number.isFinite(kv * cells) ? Math.round(kv * cells * 3.7).toLocaleString() : 'n/a', 'motor rpm with no load']];
  const stat = a => a.map(([b, t]) => `<div class="stat"><b>${b}</b>${t}</div>`).join('');
  $('gearOut').innerHTML = stat(out);
  const [mah, c, amps, rate] = ['b-mah', 'b-c', 'b-amps', 'b-rate'].map(val), ah = mah / 1000;
  $('battOut').innerHTML = stat([[num(ah * .8 / amps * 60, 0) + ' min', 'run time, using 80% of the pack'], [num(ah * rate) + ' A', `charger setting${rate > 1 ? '. Above 1C, only if the pack’s label allows it' : ''}`], [num(ah * c, 0) + ' A', 'claimed continuous current']]);
  $('scaleOut').textContent = num(val('s-real') / val('s-scale'), 1) + ' mm on the model';
}
const fillCalc = () => { CALC.forEach(i => { $(i).value = S.calc[i]; }); calc(); };
['gearForm', 'battForm', 'scaleForm'].forEach(f => { $(f).onsubmit = e => e.preventDefault(); $(f).addEventListener('input', e => { S.calc[e.target.id] = e.target.value; save(); calc(); }); });
onPick($('pinBars'), 'pin', p => { $('g-pinion').value = S.calc['g-pinion'] = p; save(); calc(); $('pinBars').querySelector('[aria-pressed=true]').focus(); });

$('fillGear').onclick = () => { const b = build(); if (!b) return toast('Pick a car first.'); const c = ctxOf(b), set = (i, v) => { if (v) { S.calc[i] = v; } }, m = c.motor;
  set('g-kv', m?.kv); set('g-cells', c.battery?.cells); set('g-pinion', c.pinion?.teeth); set('g-tire', b.size === 'eight' && b.type === 'buggy4' ? 118 : b.size === 'mini' ? 0 : CARS[b.type].tire); set('g-internal', b.size === 'eight' ? 3.5 : CARS[b.type].inner); set('b-mah', c.battery?.mah); set('b-c', c.battery?.c); save(); fillCalc();
  toast(m && !m.kv ? 'Filled in what is known. Brushed motors have no KV rating here, so enter it yourself.' : 'Filled in. Count your spur teeth and check the internal ratio in the manual.'); };

/* ---------- log ---------- */
const NF = ['n-title', 'n-text', 'n-surface', 'n-min', 'n-temp', 'n-pinion']; let type = 'build', photo = '', editing = null, lf = 'all', dateSet = false;
$('typeSeg').innerHTML = Object.entries(TYPES).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$('logFilter').innerHTML = [['all', 'All'], ...Object.entries(TYPES)].map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('');
function setType(k) { type = TYPES[k] ? k : 'build'; pressed($('typeSeg'), 'k', type); $('runFields').hidden = type !== 'run'; }
function photoNote() { $('photoNote').hidden = !photo; $('photoNote').textContent = photo ? 'Photo attached. Choose another to replace it.' : ''; }
const keepDraft = () => { if (editing) return; S.draft = { type }; NF.forEach(i => { S.draft[i] = $(i).value; }); save(); };
onPick($('typeSeg'), 'k', k => { setType(k); keepDraft(); });
$('entry').addEventListener('input', e => { if (e.target.id === 'n-date') dateSet = true; else if (e.target.type !== 'file') keepDraft(); });
function resetEntry() { NF.forEach(i => { $(i).value = ''; }); $('n-date').value = ''; $('n-photo').value = ''; photo = ''; editing = null; dateSet = false; $('n-save').textContent = 'Save entry'; $('n-cancel').hidden = true; photoNote(); }
function startEntry(k, title, text) { resetEntry(); setType(k); $('n-title').value = title; $('n-text').value = text; keepDraft(); location.hash = '#log'; }
$('n-photo').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return;
  try { const img = await createImageBitmap(f), k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); photo = c.toDataURL('image/jpeg', .7); photoNote(); }
  catch { toast('That photo could not be read. Try a JPEG or PNG.'); } });
$('entry').onsubmit = e => { e.preventDefault(); const before = S.log, old = editing && S.log.find(x => x.id === editing);
  const n = { id: old ? old.id : uid(), at: old ? old.at : Date.now(), type, title: $('n-title').value.trim(), text: $('n-text').value.trim(), build: old ? old.build : S.active, date: (dateSet || old) && $('n-date').value || today(), photo };
  if (!n.title) return toast('Add a title first.');
  if (type === 'run') Object.assign(n, { surface: $('n-surface').value.trim(), min: $('n-min').value, temp: $('n-temp').value, pinion: $('n-pinion').value });
  S.log = [n, ...S.log.filter(x => x.id !== n.id)].sort((a, b) => b.date.localeCompare(a.date) || (b.at || 0) - (a.at || 0));
  const draft = S.draft; S.draft = {}; if (!save()) { S.log = before; S.draft = draft; return; }
  const hot = type === 'run' && +n.temp >= 170; resetEntry(); log(); toast(hot ? 'Saved. That motor is too hot: fit a smaller pinion.' : 'Entry saved.'); };
$('n-cancel').onclick = () => { resetEntry(); setType('build'); S.draft = {}; save(); };
RENDER.log = log;
function log() {
  pressed($('logFilter'), 'k', lf); const q = $('q').value.trim().toLowerCase();
  const list = S.log.filter(e => (lf === 'all' || e.type === lf) && (!q || [e.title, e.text, e.surface].join(' ').toLowerCase().includes(q)));
  $('log').innerHTML = list.map(e => `<article class="note" data-id="${esc(e.id)}"><p class="meta">${TYPES[e.type]}, ${showDate(e.date)}${S.builds.length > 1 && S.builds.find(b => b.id === e.build) ? ', ' + esc(S.builds.find(b => b.id === e.build).name) : ''}</p><h3>${esc(e.title)}</h3>${e.type === 'run' ? `<p>${[e.surface && esc(e.surface), e.min && esc(e.min) + ' min', e.temp && 'motor ' + esc(e.temp) + '°F', e.pinion && esc(e.pinion) + 'T pinion'].filter(Boolean).join(', ')}</p>` : ''}${e.text ? `<p>${esc(e.text)}</p>` : ''}${e.photo ? `<img src="${e.photo}" alt="Photo for ${esc(e.title)}">` : ''}<div class="row"><button data-act="edit">Edit</button><button data-act="del">Delete</button></div></article>`).join('')
    || `<p>${S.log.length ? 'Nothing matches.' : 'No entries yet. Start with why you are building this car and where you want to drive it.'}</p>`;
}
onPick($('logFilter'), 'k', k => { lf = k; log(); }); $('q').addEventListener('input', log);
onPick($('log'), 'act', (a, b) => { const id = b.closest('.note').dataset.id, i = S.log.findIndex(x => x.id === id), e = S.log[i];
  if (a === 'del') { S.log.splice(i, 1); save(); log(); if (editing === id) resetEntry(); return toast('Entry deleted.', 'Undo', () => { S.log.splice(i, 0, e); save(); log(); }); }
  resetEntry(); editing = id; setType(e.type); $('n-title').value = e.title || ''; $('n-text').value = e.text || ''; $('n-surface').value = e.surface || ''; $('n-min').value = e.min || ''; $('n-temp').value = e.temp || ''; $('n-pinion').value = e.pinion || ''; $('n-date').value = e.date; photo = e.photo || ''; photoNote(); $('n-save').textContent = 'Save changes'; $('n-cancel').hidden = false; scrollTo(0, 0); });

/* ---------- backup ---------- */
if (self !== top) $('saveFile').hidden = true; // downloads are blocked inside an embedded preview
$('saveFile').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `rc-car-workshop-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); };
$('copyBackup').onclick = () => navigator.clipboard.writeText(JSON.stringify(S)).then(() => toast('Backup copied. Paste it somewhere safe.'), () => toast('Copying was blocked by the browser.'));
function restore(text) {
  let o; try { o = JSON.parse(text); } catch { return toast('That is not a valid backup.'); }
  if (!isObj(o) || o.v !== 2 || !Array.isArray(o.log)) return toast('That is not a backup from this site.');
  const old = S; S = clean(o); if (!save()) { S = old; return; } fill(); toast('Backup restored.', 'Undo', () => { S = old; save(); fill(); });
}
$('restoreFile').addEventListener('change', async e => { const f = e.target.files[0]; if (f) restore(await f.text()); e.target.value = ''; });
$('restoreBtn').onclick = () => restore($('restoreText').value);

/* ---------- glossary ---------- */
function gloss() { const q = $('gq').value.trim().toLowerCase(); $('gloss').innerHTML = GLOSSARY.filter(x => x.join(' ').toLowerCase().includes(q)).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('') || '<div>No match.</div>'; }
$('gq').addEventListener('input', gloss);

/* ---------- design walkthrough ---------- */
const INTRO = ['surface', 'goal', 'room', 'make', 'money', 'type'];
const PART_ORDER = ['motor', 'esc', 'battery', 'charger', 'radio', 'servo', 'gyro', 'pinion', 'tires', 'shocks', 'body', 'gearbox', 'arms', 'shafts', 'bearings', 'plate'];
const voltsFor = b => { const k = itemOf(b.slots.platform?.item), base = { mini: k?.route === 'rtr' ? [2, 3] : [2], ten: ['touring', 'drift'].includes(b.type) ? [2] : [2, 3], eight: [3, 4, 6] }[b.size]; return base.filter(n => !k?.cellsMax || n <= k.cellsMax); };
const partSteps = b => { const inc = included(b), w = wanted(b); return ['platform', ...(inc.battery ? [] : ['volts']), ...PART_ORDER.filter(c => w.includes(c) && !inc[c]), 'supplies', 'numbers', 'review']; };
const stepName = s => ({ surface: 'Ground', goal: 'Style', room: 'Space', make: 'Making', money: 'Budget', type: 'Car type', volts: 'Voltage', supplies: 'Supplies and tools', numbers: 'Size and layout', review: 'Review' }[s] || CATS[s][0]);
// Rank every type and size against the answers, keeping the reasons.
function rankCars(a) {
  const cap = +a.money || 0, out = [];
  for (const [t, c] of Object.entries(CARS)) for (const size of c.sizes) {
    let n = 0; const yes = [], no = [], bases = LIBRARY.filter(i => i.cat === 'platform' && (i.type ? i.type === t : true) && (!i.sizes || i.sizes.includes(size)));
    if (a.surface) { if (c.surface.includes(a.surface)) { n += c.surface[0] === a.surface ? 5 : 4; yes.push(`Drives well on ${SURFACES[a.surface].toLowerCase() === 'indoors' ? 'indoor floors' : SURFACES[a.surface].toLowerCase()}`); } else { n -= 5; no.push(`Not suited to ${a.surface === 'indoor' ? 'indoor use' : SURFACES[a.surface].toLowerCase()}`); } }
    if (a.goal) { if (GOALS[a.goal].includes(t)) { n += 7 - GOALS[a.goal].indexOf(t) * .5; yes.push({ race: 'Made for fast corners', bash: 'Takes rough driving', climb: 'Made for climbing', slide: 'Made for drifting', cruise: 'Easy everyday fun' }[a.goal]); } else no.push({ race: 'Not a corner-carver', bash: 'Not built for hard jumps', climb: 'Poor at climbing', slide: 'Not a drift car', cruise: 'More specialized than you asked for' }[a.goal]); }
    if (a.room === 'small') { if (size === 'mini' || ['crawler', 'drift'].includes(t)) { n += 3; yes.push('Works in a small space'); } else { n -= size === 'eight' ? 6 : 2; no.push('Wants more space than you have'); } }
    if (a.room === 'medium' && size === 'eight') { n -= 2; no.push('A big, fast car for a medium space'); }
    if (a.room === 'large' && size === 'eight') { n += 1; yes.push('Makes use of a large space'); }
    if (a.make) { if (bases.some(i => i.route === a.make)) { n += 2; } else { n -= 2; no.push({ kit: 'No kit for it in the library', rtr: 'No finished car for it in the library', own: '', print: 'No printed design for it in the library' }[a.make]); } }
    const ps = BUILDS.filter(p => p.type === t && p.size === size), same = ps.filter(p => LIB[p.parts[0]].route === a.make);
    // With no starter build for the chosen route, a ready-to-run price would be far too low for a car you make yourself.
    const cost = same.length ? Math.min(...same.map(presetCost)) : ps.length ? Math[a.make && a.make !== 'rtr' ? 'max' : 'min'](...ps.map(presetCost)) : 0;
    if (cap && cost) { if (cost <= cap) { n += 2; yes.push('Within your budget'); } else { n -= cost > cap * 1.3 ? 5 : 2; no.push('Usually over your budget'); } }
    out.push({ t, size, n, yes, no: no.filter(Boolean), cost });
  }
  return out.sort((x, y) => y.n - x.n);
}
// Rank the parts for one slot. The chosen voltage stands in for the battery until one is picked.
function rankParts(c, b) {
  const v = b.walk.ans.volts || 0, cap = b.budget, ph = v && !b.slots.battery && c !== 'battery' && LIBRARY.find(i => i.cat === 'battery' && i.cells === v && i.sizes.includes(b.size)), b2 = ph ? { ...b, slots: { ...b.slots, battery: { item: ph.id } } } : b, make = b.walk.ans.make;
  const presets = BUILDS.filter(p => p.type === b.type && p.size === b.size);
  const list = [...LIBRARY, ...S.custom].filter(i => i.cat === c).map(it => {
    const cs = against(it, b2).filter(x => !(ph && x.id === ph.id && x.l !== 'no')).map(x => ph && x.id === ph.id ? { ...x, with: `Your ${v}S choice` } : x), l = lvl(cs), pre = presets.find(p => p.parts.includes(it.id));
    let n = (pre ? 4 : 0) + (it.types?.includes(b.type) ? 2 : 0) + (cs.some(x => x.with === 'Car type and size') ? -4 : 0) - guess(it) / (cap && cap <= 600 ? 25 : 60);
    if (c === 'battery' && v) n += it.cells === v ? 12 : 0; if (c === 'platform') n += it.route === make ? 14 : 0;
    if (c === 'motor' && b.walk.ans.goal === 'race' && it.sensored) n += 1; if (c === 'charger' && it.cellsMax >= 6) n += 1;
    return { it, cs, l, n, pre };
  }).sort((x, y) => y.n - x.n), good = list.filter(x => x.l !== 'no'), low = Math.min(...good.map(x => guess(x.it)));
  if (good[0]) { const g = good[0]; g.why = c === 'platform' && g.it.route === make ? { kit: 'A kit, as you asked, for this kind of car.', own: 'The route for your own design.', print: 'The route for a printed car.', rtr: 'A finished car, as you asked.' }[make] : c === 'battery' && v && g.it.cells === v ? `Matches your ${v}S choice.` : g.pre ? `Used in the ${g.pre.name} starter build.` : guess(g.it) === low ? 'The lowest-cost one that fits.' : 'The closest match to your car so far.'; }
  return { good, bad: list.filter(x => x.l === 'no') };
}
const REAR = { front: .2, middle: .5, rear: .8 };
function balance(b) { const d = b.dims, bat = ctxOf(b).battery, wb = b.size === 'eight' ? 550 : b.size === 'mini' ? 110 : bat?.mah < 3000 ? 180 : 290, wm = b.size === 'eight' ? 350 : b.size === 'mini' ? 60 : 180, rest = b.size === 'eight' ? 2400 : b.size === 'mini' ? 450 : 1050; return Math.round((rest * .5 + wb * REAR[d.bat || 'middle'] + wm * REAR[d.mot || 'rear']) / (rest + wb + wm) * 100); }
function sizeSVG(b) {
  const [W0, H0] = DIMS[b.type][b.size], wb = Math.min(700, Math.max(60, +b.dims.wb || W0)), wd = Math.min(700, Math.max(50, +b.dims.w || H0)), k = Math.min(250 / wb, 210 / wd), h = wb * k, w = wd * k, x = 180 - w / 2, y = 62, tw = Math.max(16, w * .16), th = Math.min(h * .36, 80), at = p => y + h * REAR[p], t = (x, y, s, f = 'var(--ink)', r = '') => `<text x="${x}" y="${y}" fill="${f}" font-size="14" font-weight="600" text-anchor="middle" ${r}>${s}</text>`;
  const own = ['own', 'print'].includes(routeOf(b)), same = (b.dims.bat || 'middle') === (b.dims.mot || 'rear'), bw = Math.min(62, w * .36), blk = (cx, p, f, s) => `<rect x="${cx - bw / 2}" y="${at(p) - 18}" width="${bw}" height="36" rx="5" fill="${f}" stroke="#fff" stroke-width="1.5"/>${t(cx, at(p) + 5, s, '#fff')}`;
  return `<svg id="sizeSvg" viewBox="0 0 360 ${Math.round(h + 150)}" role="img" aria-label="Top view to scale: wheelbase ${wb} mm, width ${wd} mm" font-family="Barlow,sans-serif">${t(180, 16, 'Front')}<path d="M${180 - w * .16} ${y - 34}H${180 + w * .16}L${180 + w * .27} ${y + h * .2}V${y + h * .85}L${180 + w * .18} ${y + h + 36}H${180 - w * .18}L${180 - w * .27} ${y + h * .85}V${y + h * .2}z" fill="var(--clay)"/><path d="M${x + tw} ${y}H${x + w - tw}M${x + tw} ${y + h}H${x + w - tw}" stroke="var(--mute)" stroke-width="6"/>${[[x, y], [x + w - tw, y], [x, y + h], [x + w - tw, y + h]].map(([a, c]) => `<rect x="${a}" y="${c - th / 2}" width="${tw}" height="${th}" rx="7" fill="#171412" stroke="var(--mute)"/>`).join('')}
  ${own ? blk(same ? 180 - bw / 2 - 2 : 180, b.dims.bat || 'middle', '#171412', bw < 46 ? 'Bat' : 'Battery') + blk(same ? 180 + bw / 2 + 2 : 180, b.dims.mot || 'rear', '#1670c4', 'Motor') : ''}<path d="M22 ${y}V${y + h}M15 ${y}h14M15 ${y + h}h14M${x} ${y + h + 62}H${x + w}M${x} ${y + h + 55}v14M${x + w} ${y + h + 55}v14" stroke="var(--ink)" stroke-width="1.5"/>${t(12, y + h / 2, wb + ' mm', undefined, `transform="rotate(-90 12 ${y + h / 2})"`)}${t(180, y + h + 82, wd + ' mm')}</svg>`;
}
const designText = b => { const d = b.dims, a = b.walk?.ans || {}, lab = k => ASK[k][2].find(x => x[0] === a[k])?.[1]; return [`${b.name}: ${CARS[b.type].name}, ${SIZES[b.size][1]}`, ...['surface', 'goal', 'room', 'make', 'money'].filter(lab).map(k => `${stepName(k)}: ${lab(k)}`), '', ...slotsOf(b).map(s => `${CATS[s.it.cat][0]}: ${s.it.name} (about ${cash(Math.round(costOf(s)))})`), '', `Total: about ${cash(Math.round(slotsOf(b).reduce((x, s) => x + costOf(s), 0)))}`, d.wb || d.w ? `Wheelbase ${d.wb || '?'} mm, width ${d.w || '?'} mm` : '', d.why ? 'Notes: ' + d.why : ''].filter((x, i, l) => x || l[i - 1]).join('\n').trim(); };
RENDER.walk = () => {
  const b = build(), v = $('v-walk'); if (!S.walk && !b) S.walk = { step: 'surface', ans: {} };
  const intro = !!S.walk; if (!intro && !b.walk) b.walk = { step: 'platform', ans: { make: routeOf(b) }, done: false };
  const W = intro ? S.walk : b.walk, steps = intro ? INTRO : partSteps(b); if (!steps.includes(W.step)) { const i = PART_ORDER.indexOf(W.step); W.step = intro ? 'surface' : steps.find(s => PART_ORDER.indexOf(s) > i && i > -1) || 'platform'; }
  const s = W.step, i = steps.indexOf(s), done = x => intro ? W.ans[x] != null : x === 'volts' ? W.ans.volts : x === 'review' ? W.done : x === 'numbers' ? b.dims.wb && b.dims.w : x === 'supplies' ? slotsOf(b).some(q => q.key.startsWith('x:')) : !!b.slots[x];
  const opt = (id, on, art, title, text, extra = '', tag = '') => `<button class="opt" data-pick="${esc(id)}" aria-pressed="${on}">${art}<span>${tag ? `<em>${tag}</em>` : ''}<b>${title}</b>${text}${extra}</span></button>`;
  let title, help, main = '', picked = done(s);
  if (ASK[s]) { [title, help] = ASK[s]; main = `<div class="opts">${ASK[s][2].map(([k, n, t]) => opt(k, W.ans[s] === k, '', n, t)).join('')}</div>`; }
  else if (s === 'type') {
    title = 'Which car suits your answers?'; help = 'These are ranked from what you told us. Choose the one you like best, even if it is not first.';
    const r = rankCars(W.ans), one = (x, k) => opt(x.t + ':' + x.size, false, carPic(x.t), `${CARS[x.t].name}, ${SIZES[x.size][0]}`, CARS[x.t].use, `${x.yes.length ? `<small><b>For:</b> ${x.yes.join('. ')}.</small>` : ''}${x.no.length ? `<small><b>Against:</b> ${x.no.join('. ')}.</small>` : ''}${x.cost ? `<small>From about ${cash(Math.round(x.cost / 10) * 10)} complete</small>` : ''}`, k === 0 ? 'Best match' : '');
    main = `<div class="opts">${r.slice(0, 4).map(one).join('')}</div><details><summary>See the other ${r.length - 4}</summary><div class="opts">${r.slice(4).map(x => one(x, 9)).join('')}</div></details>`;
  } else if (s === 'volts') { const vs = voltsFor(b); title = 'How much voltage?'; help = 'Voltage sets the speed, the heat and what every electrical part must handle, so decide it before the motor.' + (vs.length === 1 ? ' One choice makes sense for this car.' : ''); main = `<div class="opts">${vs.map((n, k) => opt(n, W.ans.volts === n, '', VOLTS[n][0], VOLTS[n][1], '', (b.size === 'eight' && vs.includes(4) ? n === 4 : k === 0) ? 'Recommended' : '')).join('')}</div>`; }
  else if (DECIDE[s]) {
    [title, help] = DECIDE[s]; const { good, bad } = rankParts(s, b), cur = b.slots[s]?.item, row = (x, k) => opt(x.it.id, cur === x.it.id, pic(x.it), esc(x.it.name), esc(x.it.sub || ''), `<small>${range(x.it).replace(/^a/, 'A').replace(/^c/, 'C')}</small>${x.why && k === 0 ? `<small><b>Why:</b> ${x.why}</small>` : ''}${x.it.pros ? `<small><b>For:</b> ${x.it.pros[0]}. <b>Against:</b> ${x.it.cons[0]}.</small>` : ''}${x.cs.filter(q => q.l !== 'ok').slice(0, 2).map(q => `<small>${badge(q.l)} ${q.w}</small>`).join('')}`, k === 0 ? 'Recommended' : '');
    if (s === 'platform' && W.ans.make && !good.some(x => x.it.route === W.ans.make)) help += ' The library has nothing for this car in the way you wanted to make it, so these are the nearest choices.';
    main = good.length ? `<div class="opts">${good.map(row).join('')}</div>` : '<p>Nothing in the library fits. Skip this step, then add your own part on the In my car page.</p>';
    if (cur) main += `<p><a href="#item-${esc(cur)}">Read the full page for ${esc(itemOf(cur).name)}</a></p>`;
    if (bad.length) main += `<details><summary>${bad.length} that won’t work, and why</summary><ul class="checksOut">${bad.map(x => `<li>${badge('no')}<span><a href="#item-${esc(x.it.id)}">${esc(x.it.name)}</a>${x.cs.find(q => q.l === 'no').w}</span></li>`).join('')}</ul></details>`;
  } else if (s === 'supplies') {
    title = 'Do you have the supplies and tools?'; help = 'Tap what you need to buy, so it joins the shopping list. Leave out anything you already own.';
    main = `<div class="opts">${LIBRARY.filter(x => CATS[x.cat][2]).map(x => opt(x.id, !!b.slots['x:' + x.id], pic(x), x.name, x.use, `<small>${range(x).replace(/^a/, 'A')}</small>`)).join('')}</div>`;
  } else if (s === 'numbers') {
    const [d0, d1] = DIMS[b.type][b.size], own = ['own', 'print'].includes(routeOf(b)), base = b.size === 'eight' && CARS[b.type].setup8 || CARS[b.type].setup, seg = (k, l, def) => `<div><b>${l}</b><div class="seg" role="group" aria-label="${l}">${Object.keys(REAR).map(p => `<button data-lay="${k}:${p}" aria-pressed="${(b.dims[k] || def) === p}">${p[0].toUpperCase() + p.slice(1)}</button>`).join('')}</div></div>`, r = own ? balance(b) : 0;
    title = own ? 'Set the size and layout' : 'Write down the size'; help = own ? 'These numbers fix your drawing. A longer wheelbase is steadier and a shorter one turns quicker. More width resists rolling over.' : 'Your base car already fixes these. Copy them from its manual, so you can match a body and spares.'; picked = done(s);
    main = `<div class="mapGrid"><div id="sizeBox">${sizeSVG(b)}</div><div><div class="fields"><label>Wheelbase, mm<input id="d-wb" type="number" inputmode="numeric" min="60" max="700" value="${esc(b.dims.wb)}" placeholder="${d0}"></label><label>Width, mm<input id="d-w" type="number" inputmode="numeric" min="50" max="700" value="${esc(b.dims.w)}" placeholder="${d1}"></label></div><p class="hint">A ${SIZES[b.size][1]} ${lower(CARS[b.type].name)} is typically around ${d0} by ${d1} mm.${base ? ` Ride height starts at ${base.ride[0]} mm front and ${base.ride[1]} mm rear.` : ''}</p><button class="btn ghost" id="useTyp">Use the typical size</button>
     ${own ? `<div class="gap">${seg('bat', 'Battery position', 'middle')}${seg('mot', 'Motor position', 'rear')}</div><div class="stat"><b>${r}%</b>of the weight on the rear axle, as a rough guess</div><p>${b.type === 'buggy2' || b.type === 'drift' ? (r >= 57 ? 'Good for rear-wheel drive: the driven tires are loaded.' : 'Light at the back for rear-wheel drive. Move the battery or motor rearward for more grip.') : b.type === 'crawler' ? (r <= 48 ? 'Weight toward the front helps a crawler climb.' : 'Crawlers climb better with more weight at the front.') : (r >= 47 && r <= 57 ? 'Close to even, which suits four-wheel drive.' : 'Four-wheel drive likes a more even split.')}</p>` : ''}
     <label class="gap">Design notes<textarea id="d-why" rows="3" placeholder="Why you chose this, and anything to remember">${esc(b.dims.why)}</textarea></label></div></div>`;
  } else {
    const miss = missing(b), cs = allChecks(b), tot = Math.round(slotsOf(b).reduce((x, q) => x + costOf(q), 0)), bad = cs.some(c => c.l === 'no'), tidy = !miss.length && !bad;
    title = W.done ? 'Your design is finished' : tidy ? 'Your design is ready' : 'Almost there'; help = tidy ? 'Every part is chosen and nothing conflicts. Go through the last checks before you spend money.' : 'Settle the points below, or finish now and come back later.';
    main = `<div class="cols"><div><h2>${esc(b.name)}</h2>${carPic(b.type)}</div><div><h2>Cost</h2><div class="stat"><b>${cash(tot)}</b>estimated total${b.budget ? `, ${tot > b.budget ? cash(tot - b.budget) + ' over' : cash(b.budget - tot) + ' under'} your ${cash(b.budget)} budget` : ''}</div>${b.budget && tot > b.budget ? '<p>To cut the cost, look first at the base car, then the charger, radio and servo.</p>' : ''}${b.dims.wb ? `<p>Wheelbase ${esc(b.dims.wb)} mm, width ${esc(b.dims.w || '?')} mm.</p>` : '<p>No size written down yet.</p>'}</div></div>
     ${miss.length ? `<h2>Still to choose</h2><div class="chips">${miss.map(c => `<button data-goto="${c}">${CATS[c][0]}</button>`).join('')}</div>` : ''}
     <h2>Parts</h2><div class="thumbs wide">${slotsOf(b).map(q => `<button data-goto="${q.key.startsWith('x:') ? 'supplies' : q.key}">${pic(q.it)}<span><b>${CATS[q.it.cat][0]}</b>${esc(q.it.name)}</span></button>`).join('')}</div><div class="gap">${issueHTML(b, cs)}</div>
     <div class="row gap">${W.done ? '<a class="btn" href="#plan">Go to the build plan</a><a class="btn ghost" href="#map">See the build map</a>' : `<button class="btn" id="finish">Finish the design</button>`}<button class="btn ghost" id="copySheet">Copy the design sheet</button></div>${W.done ? `<h2 class="gap">What to do next</h2><ol class="big">${(stepsOf(b)[0].steps.filter(x => !b.done[x.id])).map(x => `<li><b>${x.name}.</b> ${x.how}</li>`).join('')}</ol>` : ''}`;
  }
  const spent = b && !intro ? Math.round(slotsOf(b).reduce((x, q) => x + costOf(q), 0)) : 0;
  v.innerHTML = `<div class="band clay walkTop"><div class="walkBar" role="group" aria-label="Steps">${steps.map(x => `<button data-goto="${x}" class="${x === s ? 'now' : ''}${done(x) ? ' did' : ''}" aria-label="${stepName(x)}${done(x) ? ', done' : ''}"${x === s ? ' aria-current="step"' : ''}></button>`).join('')}</div><p class="where">${intro ? 'Part 1, the car' : `Part 2, ${esc(b.name)}`}: ${stepName(s)}, ${i + 1} of ${steps.length}</p><h1>${title}</h1><p>${help}</p></div>
   <div class="band">${main}</div><div class="walkNav"><div>${i > 0 ? '<button class="btn ghost" data-move="-1">Back</button>' : intro && b ? '<button class="btn ghost" data-move="quit">Keep my current car</button>' : !intro ? '<button class="btn ghost" data-move="type">Change car type</button>' : '<span></span>'}${!intro ? `<span class="sum">${cash(spent)} <small>${b.budget ? `of ${cash(b.budget)}` : 'so far'}</small></span>` : ''}${s === 'review' ? '<button class="btn ghost" data-move="new">Start over</button>' : s === 'type' ? '<span></span>' : `<button class="btn" data-move="1">${picked ? 'Next' : 'Skip'}</button>`}</div></div>`;
  if (s === 'numbers') {
    const put = () => { b.dims.wb = $('d-wb').value; b.dims.w = $('d-w').value; b.dims.why = $('d-why').value; save(); }, nx = () => { v.querySelector('[data-move="1"]').textContent = b.dims.wb && b.dims.w ? 'Next' : 'Skip'; };
    ['d-wb', 'd-w', 'd-why'].forEach(id => { $(id).oninput = () => { put(); $('sizeBox').innerHTML = sizeSVG(b); nx(); }; }); $('useTyp').onclick = () => { [$('d-wb').value, $('d-w').value] = DIMS[b.type][b.size]; put(); route(true); };
  }
  if (s === 'review') {
    $('copySheet').onclick = () => navigator.clipboard.writeText(designText(b)).then(() => toast('Design sheet copied.'), () => toast('Copying was blocked by the browser.'));
    if ($('finish')) $('finish').onclick = () => { W.done = true; b.done.p1 = 1; if (b.dims.wb && b.dims.w) b.done.p2 = 1; if (['gearbox', 'arms', 'shocks'].every(c => b.slots[c])) b.done.p3 = 1; S.log.unshift({ id: uid(), at: Date.now(), build: b.id, type: 'build', title: 'Design finished', text: designText(b), date: today(), photo: '' }); save(); route(); toast('Design saved. The sheet is in your log.'); };
  }
};
const stepAt = s => { (S.walk || build().walk).step = s; save(); route(); };
onPick($('v-walk'), 'goto', stepAt);
onPick($('v-walk'), 'lay', x => { const [k, p] = x.split(':'); build().dims[k] = p; save(); route(true); });
onPick($('v-walk'), 'move', m => { const b = build();
  if (m === 'quit') { S.walk = null; save(); return route(); }
  if (m === 'new') { S.walk = { step: 'surface', ans: {} }; save(); return route(); }
  if (m === 'type') { S.walk = { step: 'type', ans: { ...b.walk.ans } }; save(); return route(); }
  const steps = S.walk ? INTRO : partSteps(b), i = steps.indexOf((S.walk || b.walk).step); stepAt(steps[i + +m]); });
onPick($('v-walk'), 'pick', k => { const b = build();
  if (S.walk) { const W = S.walk;
    if (W.step !== 'type') { W.ans[W.step] = k; return stepAt(INTRO[INTRO.indexOf(W.step) + 1]); }
    const [t, z] = k.split(':'), reuse = b && b.walk && !slotsOf(b).length, n = reuse ? b : newBuild(t, z); if (!reuse) S.builds.push(n); else if (n.name === CARS[n.type].name) n.name = CARS[t].name;
    n.type = t; n.size = z; n.budget = +W.ans.money || n.budget; n.walk = { step: 'platform', ans: { ...W.ans, volts: null }, done: false }; S.active = n.id; S.walk = null; save(); return route(); }
  const s = b.walk.step;
  if (s === 'volts') { b.walk.ans.volts = +k; save(); return route(true); }
  const key = s === 'supplies' ? 'x:' + k : s; if (b.slots[key]?.item === k) delete b.slots[key]; else b.slots[key] = { item: k, status: 'need', paid: '', note: '' };
  if (s === 'platform' && b.walk.ans.volts && !voltsFor(b).includes(b.walk.ans.volts)) b.walk.ans.volts = null;
  save(); route(true); });

function fill() { checks(); fillCalc(); gloss(); resetEntry(); setType(S.draft.type); NF.forEach(i => { $(i).value = S.draft[i] || ''; }); route(true); }
addEventListener('hashchange', () => { openStep = null; route(); });
fill();
}
