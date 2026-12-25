{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'rc-car-workshop';
const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const showDate = s => new Date(s + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const cash = n => '$' + Math.round(n).toLocaleString();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- saved data ---------- */
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const fresh = () => ({ v: 1, car: {}, done: {}, parts: PARTS.map(p => ({ id: p[1], group: p[0], name: p[2], price: p[3], note: p[4], status: 'need' })), log: [], setup: {}, checks: {}, pack: {}, draft: {},
  calc: { 'g-kv': 3300, 'g-cells': 2, 'g-pinion': 21, 'g-spur': 81, 'g-internal': 2.6, 'g-tire': 85, 'b-mah': 5000, 'b-c': 50, 'b-amps': 20, 'b-rate': 1, 's-real': 2800, 's-scale': 10 } });
// Accept only the shapes this page knows, so a damaged backup cannot break it.
function clean(o) {
  const f = fresh(); if (!isObj(o)) return f;
  for (const k of ['car', 'done', 'setup', 'checks', 'pack', 'draft']) if (isObj(o[k])) f[k] = o[k];
  if (isObj(o.calc)) Object.assign(f.calc, o.calc);
  if (Array.isArray(o.parts)) f.parts = o.parts.filter(isObj).map(p => ({ id: String(p.id || uid()), group: String(p.group || 'Added'), name: String(p.name || ''), note: String(p.note || ''), price: +p.price || 0, status: ['need', 'ordered', 'have'].includes(p.status) ? p.status : 'need' }));
  if (Array.isArray(o.log)) f.log = o.log.filter(isObj).map(e => ({ ...e, id: String(e.id || uid()), type: TYPES[e.type] ? e.type : 'build', date: /^\d{4}-\d\d-\d\d$/.test(e.date) ? e.date : today(), photo: /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(e.photo || '') ? e.photo : '' }));
  return f;
}
const TYPES = { build: 'Build', run: 'Run', setup: 'Setup change', repair: 'Repair', idea: 'Idea' };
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

/* ---------- views ---------- */
const GUIDE = ['design', 'build', 'wire', 'tune', 'drive', 'reference'];
const VIEWS = ['home', ...GUIDE, 'calc', 'parts', 'notebook'];
function route() {
  const h = location.hash.slice(1), v = VIEWS.includes(h) ? h : 'home', g = GUIDE.includes(v);
  VIEWS.forEach(x => { $('v-' + x).hidden = x !== v; });
  document.querySelectorAll('.tabs a').forEach(a => a.toggleAttribute('aria-current', a.dataset.tab === (g ? 'guide' : v)));
  $('sub').hidden = !g;
  document.querySelectorAll('.sub a').forEach(a => { const on = a.hash === '#' + v; a.toggleAttribute('aria-current', on); if (on) $('sub').scrollLeft = a.offsetLeft - 90; });
  if (g) $('guideTab').href = '#' + v;
  if (v === 'home') home();
  if (v === 'build') steps();
  scrollTo(0, 0);
}
const pressed = (box, attr, val) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[attr] === val));
const onPick = (box, attr, fn) => box.addEventListener('click', e => { const b = e.target.closest('[data-' + attr + ']'); if (b) fn(b.dataset[attr], b); });

/* ---------- drawing: the car ---------- */
const spring = (x1, y1, x2, y2, n = 7, w = 15) => { // zigzag coil between two points
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L * w, ny = dx / L * w; let d = '';
  for (let i = 0; i <= n * 2; i++) { const t = i / (n * 2), s = i % 2 ? 1 : -1; d += (i ? 'L' : 'M') + (x1 + dx * t + nx * s).toFixed(1) + ' ' + (y1 + dy * t + ny * s).toFixed(1); }
  return d; };
const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#171412"/><circle class="hl" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#171412" stroke-width="11" stroke-dasharray="13 8"/>
  <circle cx="${x}" cy="${y}" r="${r - 12}" fill="#2c2723"/><circle cx="${x}" cy="${y}" r="${r * .6}" fill="#f3f0ec"/><path d="M${x - r * .6} ${y}A${r * .6} ${r * .6} 0 0 0 ${x + r * .6} ${y}A${r * .6} ${r * .46} 0 0 1 ${x - r * .6} ${y}" fill="#cfc8c1"/>
  ${[0, 60, 120, 180, 240, 300].map(a => `<path d="M${x - 5} ${y - 16}L${x - 11} ${y - r * .5}Q${x} ${y - r * .57} ${x + 11} ${y - r * .5}L${x + 5} ${y - 16}z" fill="#171412" transform="rotate(${a} ${x} ${y})"/>`).join('')}
  <circle cx="${x}" cy="${y}" r="13" fill="#1670c4"/><circle cx="${x}" cy="${y}" r="6" fill="#0b3f70"/>`;
const shock = (x1, y1, x2, y2) => { const mx = x1 + (x2 - x1) * .42, my = y1 + (y2 - y1) * .42;
  return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#ddd6cf" stroke-width="7"/><path d="M${x1} ${y1}L${mx} ${my}" stroke="#171412" stroke-width="27" stroke-linecap="round" class="hl"/><path d="M${x1} ${y1}L${mx} ${my}" stroke="#e5a01a" stroke-width="21" stroke-linecap="round"/><path d="M${x1 - 4} ${y1}L${mx - 4} ${my}" stroke="#ffd36a" stroke-width="5" stroke-linecap="round"/>
  <path d="${spring(x1 + (x2 - x1) * .3, y1 + (y2 - y1) * .3, x1 + (x2 - x1) * .92, y1 + (y2 - y1) * .92)}" fill="none" stroke="#171412" stroke-width="10" stroke-linejoin="round"/><path d="${spring(x1 + (x2 - x1) * .3, y1 + (y2 - y1) * .3, x1 + (x2 - x1) * .92, y1 + (y2 - y1) * .92)}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><circle cx="${x1}" cy="${y1}" r="8" fill="#1670c4"/><circle cx="${x2}" cy="${y2}" r="8" fill="#1670c4"/>`; };
const g = (p, s) => `<g data-p="${p}" tabindex="0" role="button" aria-label="${CAR_PARTS[p][0]}">${s}</g>`;
$('car').innerHTML = `
  <path d="M0 384Q200 372 420 382T900 376V420H0z" fill="#7d2706"/><ellipse cx="450" cy="392" rx="390" ry="13" fill="#4f1803"/>
  <path d="M40 408l16-7 14 8zM322 412l11-6 13 7zM812 404l18-8 15 9zM560 414l9-5 8 5z" fill="#c9602f"/>
  ${g('wing', '<path d="M206 214L150 122M226 206L176 118" stroke="#171412" stroke-width="9"/><path class="hl" d="M62 116Q130 128 214 92L208 78Q128 106 60 92z" fill="#f3f0ec" stroke="#171412" stroke-width="4"/><path d="M50 74L86 78L92 138L56 134z" fill="#1670c4" stroke="#171412" stroke-width="4"/>')}
  ${g('chassis', '<path class="hl" d="M206 300H640L742 268L748 280L648 320H206z" fill="#26211d" stroke="#171412" stroke-width="3"/><path d="M208 303H640L740 271" fill="none" stroke="#85796f" stroke-width="3"/><path d="M744 262L806 252Q824 262 816 288L752 288z" fill="#171412"/><path d="M760 266L804 260" stroke="#5c524b" stroke-width="4"/><path d="M640 300L656 146L676 142L684 292z" fill="#26211d"/><path d="M642 292L657 150" stroke="#85796f" stroke-width="3"/>')}
  ${g('gearbox', '<path d="M204 300L222 142L246 136L262 300z" fill="#26211d"/><path class="hl" d="M192 300V252Q196 224 230 222H262Q290 226 292 262V300z" fill="#4a423c" stroke="#171412" stroke-width="4"/><path d="M200 252Q206 232 232 231H258" fill="none" stroke="#a3978d" stroke-width="4"/><circle cx="252" cy="270" r="31" fill="#f3f0ec" stroke="#171412" stroke-width="6" stroke-dasharray="6 4"/><circle cx="252" cy="270" r="9" fill="#171412"/>')}
  ${g('motor', '<rect class="hl" x="296" y="232" width="84" height="66" rx="9" fill="#1670c4" stroke="#171412" stroke-width="4"/><path d="M298 280H378V288Q378 296 370 296H306Q298 296 298 288z" fill="#0b4a85"/><path d="M314 236V294M328 236V294M342 236V294M356 236V294" stroke="#0b4a85" stroke-width="4"/><path d="M302 241H374" stroke="#8ccaff" stroke-width="5" stroke-linecap="round"/><rect x="282" y="258" width="16" height="13" fill="#ddd6cf"/>')}
  <path d="M368 234C392 176 470 176 528 232M362 234C388 160 482 160 540 232" fill="none" stroke="#171412" stroke-width="7"/><path d="M374 236C400 192 460 192 518 234" fill="none" stroke="#e5a01a" stroke-width="6"/>
  ${g('battery', '<rect class="hl" x="388" y="238" width="122" height="60" rx="5" fill="#171412" stroke="#171412" stroke-width="4"/><rect x="394" y="252" width="110" height="30" fill="#f3f0ec"/><text x="449" y="275" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="25" fill="#171412">2S 7.4 V</text><path d="M394 243H502" stroke="#5c524b" stroke-width="4"/><path d="M424 236V300M474 236V300" stroke="#c2410f" stroke-width="7"/>')}
  ${g('esc', '<rect class="hl" x="518" y="244" width="58" height="54" rx="4" fill="#3a332e" stroke="#171412" stroke-width="4"/><path d="M524 232H570V250H524z" fill="#171412"/><path d="M530 236V248M539 236V248M548 236V248M557 236V248M565 236V248" stroke="#a3978d" stroke-width="4"/><rect x="526" y="262" width="42" height="18" fill="#1670c4"/><path d="M518 290C508 306 500 298 508 284" fill="none" stroke="#e3271b" stroke-width="7"/>')}
  ${g('servo', '<rect class="hl" x="584" y="252" width="54" height="46" rx="4" fill="#171412" stroke="#171412" stroke-width="4"/><path d="M584 262H638" stroke="#e5a01a" stroke-width="5"/><circle cx="624" cy="250" r="9" fill="#ddd6cf"/><path d="M624 250L700 292" stroke="#ddd6cf" stroke-width="7" stroke-linecap="round"/>')}
  <path d="M548 232L566 96" stroke="#f3f0ec" stroke-width="4"/>
  ${g('tire', wheel(170, 298, 84) + wheel(740, 302, 80))}
  ${g('shock', shock(238, 146, 280, 284) + shock(668, 150, 634, 286))}`;
$('partChips').innerHTML = Object.entries(CAR_PARTS).map(([k, p]) => `<button data-p="${k}">${p[0]}</button>`).join('');
function pickPart(k) {
  document.querySelectorAll('#car [data-p]').forEach(e => e.classList.toggle('on', e.dataset.p === k));
  pressed($('partChips'), 'p', k); const p = CAR_PARTS[k];
  $('partCard').innerHTML = `<h3>${p[0]}</h3><p>${p[1]}</p><a href="#${p[2]}">${p[3]}</a>`;
}
onPick($('car'), 'p', pickPart); onPick($('partChips'), 'p', pickPart);
$('car').addEventListener('keydown', e => { const b = e.target.closest('[data-p]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickPart(b.dataset.p); } });
pickPart('motor');

/* ---------- dashboard ---------- */
const flat = STAGES.flatMap(s => s.steps.map(x => ({ stage: s, id: x[0], name: x[1], how: x[2] })));
function moneyHTML() {
  const have = S.parts.filter(p => p.status === 'have'), total = S.parts.reduce((a, p) => a + p.price, 0), spent = S.parts.filter(p => p.status !== 'need').reduce((a, p) => a + p.price, 0), cap = +S.car.budget || 0;
  return `<div class="stat"><b>${cash(spent)}</b>bought or already owned, of ${cash(total)} on the list</div><div class="meter"><b style="width:${total ? Math.min(100, spent / total * 100) : 0}%"></b></div>
    <p>${have.length} of ${S.parts.length} parts on hand.${cap ? (total > cap ? ` The list is ${cash(total - cap)} over your ${cash(cap)} budget.` : ` The list fits your ${cash(cap)} budget with ${cash(cap - total)} left.`) : ''}</p>`;
}
const PACK = { full: 'Charged', store: 'Storage', low: 'Used' };
function home() {
  $('carTitle').textContent = S.car.name || 'Build your own RC car';
  const n = flat.find(x => !S.done[x.id]), all = flat.filter(x => S.done[x.id]).length;
  $('next').innerHTML = n ? `<p class="hint">Next step, ${n.stage.name.toLowerCase()} stage (${all} of ${flat.length} done)</p><h2>${n.name}</h2><p>${n.how}</p><div class="row"><a class="btn" href="#build">Open the build guide</a></div>`
    : `<p class="hint">All ${flat.length} steps done</p><h2>The car is built. Go and drive it.</h2><p>Log each run so you can see what your changes do.</p><div class="row"><a class="btn" href="#drive">Pre-run checklist</a></div>`;
  $('stages').innerHTML = STAGES.map(s => { const d = s.steps.filter(x => S.done[x[0]]).length; return `<a href="#build"><span>${s.name}</span><i><b style="width:${d / s.steps.length * 100}%"></b></i><span>${d}/${s.steps.length}</span></a>`; }).join('');
  $('money').innerHTML = moneyHTML();
  pressed($('packSeg'), 'k', S.pack.state);
  const days = S.pack.at ? Math.floor((Date.now() - S.pack.at) / 864e5) : 0, ago = days < 1 ? 'today' : days === 1 ? 'yesterday' : days + ' days ago';
  $('packMsg').textContent = !PACK[S.pack.state] ? 'No battery recorded yet.' : S.pack.state === 'store' ? `Set to storage ${ago}. Good to leave.` : S.pack.state === 'full' ? (days >= 3 ? `Charged ${ago}. Use it or bring it down to storage voltage now.` : `Charged ${ago}. Use it within a few days.`) : `Used ${ago}. Let it cool, then set it to storage charge.`;
  const runs = S.log.filter(e => e.type === 'run'), last = runs[0], since = S.car.serviced ? runs.filter(r => !(S.car.servicedIds || []).includes(r.id)).length : runs.length;
  $('runs').innerHTML = `<div class="stat"><b>${runs.length}</b>${runs.length === 1 ? 'run' : 'runs'} logged</div><p>${last ? `Last: ${esc(last.title)}, ${showDate(last.date)}${last.temp ? `, motor ${esc(last.temp)}°F` : ''}. ` : 'Log your first run after the first drive. '}${since >= 10 ? `Shock oil is due: ${since} runs since the last change.` : `Shock oil is due in about ${10 - since} runs.`}</p>${since ? '<button class="btn ghost" id="oilDone">I changed the shock oil</button>' : ''}`;
  if ($('oilDone')) $('oilDone').onclick = () => { S.car.serviced = today(); S.car.servicedIds = runs.map(r => r.id); save(); home(); };
}
$('packSeg').innerHTML = Object.entries(PACK).map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('');
onPick($('packSeg'), 'k', k => { S.pack = { state: k, at: Date.now() }; save(); home(); });
function fillCar() { $('car-name').value = S.car.name || ''; $('car-type').value = S.car.type || 'Buggy'; $('car-scale').value = S.car.scale || '1/10'; $('car-budget').value = S.car.budget || ''; }
$('carForm').addEventListener('input', () => { S.car.name = $('car-name').value.trim(); S.car.type = $('car-type').value; S.car.scale = $('car-scale').value; S.car.budget = $('car-budget').value; save(); home(); });
$('carForm').onsubmit = e => e.preventDefault();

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

/* ---------- build steps ---------- */
function steps() {
  const next = flat.find(x => !S.done[x.id]);
  $('steps').innerHTML = STAGES.map(s => `<div class="stage"><h2>${s.name}<span>${s.steps.filter(x => S.done[x[0]]).length}/${s.steps.length}</span></h2>${s.steps.map(([id, n, how, test]) =>
    `<div class="step${S.done[id] ? ' done' : ''}"><label><input type="checkbox" id="st-${id}" aria-label="Done: ${n}" ${S.done[id] ? 'checked' : ''}></label><details${next && next.id === id ? ' open' : ''}><summary>${n}</summary><p>${how}</p><p class="test"><b>Test:</b> ${test}</p></details></div>`).join('')}</div>`).join('');
}
$('steps').addEventListener('change', e => { const id = e.target.id.slice(3); if (e.target.checked) S.done[id] = 1; else delete S.done[id]; save();
  const row = e.target.closest('.step'), st = STAGES.find(s => s.steps.some(x => x[0] === id)); row.classList.toggle('done', e.target.checked);
  row.closest('.stage').querySelector('h2 span').textContent = st.steps.filter(x => S.done[x[0]]).length + '/' + st.steps.length;
  if (e.target.checked) { row.querySelector('details').open = false; const n = flat.find(x => !S.done[x.id]); if (n) $('st-' + n.id).closest('.step').querySelector('details').open = true; } });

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
function setupTable() { $('setup').innerHTML = SETUP.map(([id, n, f, r]) => `<tr><td><b>${n}</b></td>${[['f', f, 'front'], ['r', r, 'rear']].map(([e, b, w]) => `<td><input id="su-${id}-${e}" aria-label="${n}, ${w}" value="${esc(S.setup[id + '-' + e])}" autocomplete="off"><small>Start: ${b}</small></td>`).join('')}</tr>`).join(''); }
$('setup').addEventListener('input', e => { S.setup[e.target.id.slice(3)] = e.target.value; save(); });
$('saveSetup').onclick = () => { const t = SETUP.map(([id, n]) => { const f = S.setup[id + '-f'], r = S.setup[id + '-r']; return f || r ? `${n}: front ${f || 'not set'}, rear ${r || 'not set'}` : ''; }).filter(Boolean).join('\n'); if (!t) return toast('Fill in at least one setting first.'); startEntry('setup', 'Setup sheet', t); };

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

/* ---------- parts ---------- */
const STATUS = { need: 'Need it', ordered: 'Ordered', have: 'Have it' }; let pf = 'all';
$('partFilter').innerHTML = [['all', 'All'], ...Object.entries(STATUS)].map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('');
function parts() {
  $('partsMoney').innerHTML = moneyHTML(); pressed($('partFilter'), 'k', pf);
  const list = S.parts.filter(p => pf === 'all' || p.status === pf), groups = [...new Set(list.map(p => p.group))];
  $('partList').innerHTML = groups.map(gr => `<h3>${esc(gr)}</h3>` + list.filter(p => p.group === gr).map(p => `<div class="part ${p.status}" data-id="${esc(p.id)}"><div><b>${esc(p.name)}</b><small>${esc(p.note)}</small></div><input type="number" inputmode="decimal" min="0" step="0.01" value="${+p.price}" data-e="price" aria-label="Price of ${esc(p.name)} in dollars"><select data-e="status" aria-label="Status of ${esc(p.name)}">${Object.entries(STATUS).map(([k, n]) => `<option value="${k}"${k === p.status ? ' selected' : ''}>${n}</option>`).join('')}</select><button class="x" data-del aria-label="Remove ${esc(p.name)}">×</button></div>`).join('')).join('') || '<p>No parts in this group.</p>';
}
onPick($('partFilter'), 'k', k => { pf = k; parts(); });
$('partList').addEventListener('change', e => { const p = S.parts.find(x => x.id === e.target.closest('.part').dataset.id); if (e.target.dataset.e === 'price') p.price = Math.max(0, +e.target.value || 0); else p.status = e.target.value; save(); if (e.target.dataset.e === 'price') $('partsMoney').innerHTML = moneyHTML(); else { const y = scrollY; parts(); scrollTo(0, y); } });
$('partList').addEventListener('click', e => { if (!e.target.closest('[data-del]')) return; const i = S.parts.findIndex(x => x.id === e.target.closest('.part').dataset.id), [p] = S.parts.splice(i, 1); save(); parts(); toast('Part removed.', 'Undo', () => { S.parts.splice(i, 0, p); save(); parts(); }); });
$('addPart').onsubmit = e => { e.preventDefault(); S.parts.push({ id: uid(), group: 'Added by you', name: $('np-name').value.trim(), note: '', price: +$('np-price').value || 0, status: 'need' }); save(); e.target.reset(); pf = 'all'; parts(); toast('Part added.'); };

/* ---------- notebook ---------- */
const NF = ['n-title', 'n-text', 'n-surface', 'n-min', 'n-temp', 'n-pinion']; let type = 'build', photo = '', editing = null, lf = 'all', dateSet = false;
$('typeSeg').innerHTML = Object.entries(TYPES).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$('logFilter').innerHTML = [['all', 'All'], ...Object.entries(TYPES)].map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('');
function setType(k) { type = TYPES[k] ? k : 'build'; pressed($('typeSeg'), 'k', type); $('runFields').hidden = type !== 'run'; }
function photoNote() { $('photoNote').hidden = !photo; $('photoNote').textContent = photo ? 'Photo attached. Choose another to replace it.' : ''; }
const keepDraft = () => { if (editing) return; S.draft = { type }; NF.forEach(i => { S.draft[i] = $(i).value; }); save(); };
onPick($('typeSeg'), 'k', k => { setType(k); keepDraft(); });
$('entry').addEventListener('input', e => { if (e.target.id === 'n-date') dateSet = true; else if (e.target.type !== 'file') keepDraft(); });
function resetEntry() { NF.forEach(i => { $(i).value = ''; }); $('n-date').value = ''; $('n-photo').value = ''; photo = ''; editing = null; dateSet = false; $('n-save').textContent = 'Save entry'; $('n-cancel').hidden = true; photoNote(); }
function startEntry(k, title, text) { resetEntry(); setType(k); $('n-title').value = title; $('n-text').value = text; keepDraft(); location.hash = '#notebook'; }
$('n-photo').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return;
  try { const img = await createImageBitmap(f), k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); photo = c.toDataURL('image/jpeg', .7); photoNote(); }
  catch { toast('That photo could not be read. Try a JPEG or PNG.'); } });
$('entry').onsubmit = e => { e.preventDefault(); const before = S.log, old = editing && S.log.find(x => x.id === editing);
  const n = { id: old ? old.id : uid(), at: old ? old.at : Date.now(), type, title: $('n-title').value.trim(), text: $('n-text').value.trim(), date: (dateSet || old) && $('n-date').value || today(), photo };
  if (!n.title) return toast('Add a title first.');
  if (type === 'run') Object.assign(n, { surface: $('n-surface').value.trim(), min: $('n-min').value, temp: $('n-temp').value, pinion: $('n-pinion').value });
  S.log = [n, ...S.log.filter(x => x.id !== n.id)].sort((a, b) => b.date.localeCompare(a.date) || (b.at || 0) - (a.at || 0));
  const draft = S.draft; S.draft = {}; if (!save()) { S.log = before; S.draft = draft; return; }
  const hot = type === 'run' && +n.temp >= 170; resetEntry(); log(); toast(hot ? 'Saved. That motor is too hot: fit a smaller pinion.' : 'Entry saved.'); };
$('n-cancel').onclick = () => { resetEntry(); setType('build'); S.draft = {}; save(); };
function log() {
  pressed($('logFilter'), 'k', lf); const q = $('q').value.trim().toLowerCase();
  const list = S.log.filter(e => (lf === 'all' || e.type === lf) && (!q || [e.title, e.text, e.surface].join(' ').toLowerCase().includes(q)));
  $('log').innerHTML = list.map(e => `<article class="note" data-id="${esc(e.id)}"><p class="meta">${TYPES[e.type]}, ${showDate(e.date)}</p><h3>${esc(e.title)}</h3>${e.type === 'run' ? `<p>${[e.surface && esc(e.surface), e.min && esc(e.min) + ' min', e.temp && 'motor ' + esc(e.temp) + '°F', e.pinion && esc(e.pinion) + 'T pinion'].filter(Boolean).join(', ')}</p>` : ''}${e.text ? `<p>${esc(e.text)}</p>` : ''}${e.photo ? `<img src="${e.photo}" alt="Photo for ${esc(e.title)}">` : ''}<div class="row"><button data-act="edit">Edit</button><button data-act="del">Delete</button></div></article>`).join('')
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
  if (!isObj(o) || o.v !== 1 || !Array.isArray(o.log)) return toast('That is not a backup from this site.');
  const old = S; S = clean(o); if (!save()) { S = old; return; } fill(); toast('Backup restored.', 'Undo', () => { S = old; save(); fill(); });
}
$('restoreFile').addEventListener('change', async e => { const f = e.target.files[0]; if (f) restore(await f.text()); e.target.value = ''; });
$('restoreBtn').onclick = () => restore($('restoreText').value);

/* ---------- glossary ---------- */
function gloss() { const q = $('gq').value.trim().toLowerCase(); $('gloss').innerHTML = GLOSSARY.filter(x => x.join(' ').toLowerCase().includes(q)).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('') || '<div>No match.</div>'; }
$('gq').addEventListener('input', gloss);

function fill() { fillCar(); setupTable(); checks(); fillCalc(); parts(); log(); gloss(); resetEntry(); setType(S.draft.type); NF.forEach(i => { $(i).value = S.draft[i] || ''; }); route(); }
addEventListener('hashchange', route);
fill();
}
