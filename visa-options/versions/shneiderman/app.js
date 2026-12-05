/* Overview first, zoom and filter, then details on demand.
   All content comes from ../../data/data.js (window.VISA_DATA, window.HOST_DATA). */
(function () {
'use strict';

const V = window.VISA_DATA, H = window.HOST_DATA;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const main = $('#main'), rail = $('#rail'), toolbar = $('#toolbar'), tip = $('#tip'), toast = $('#toast');

if (!V || !H) {
  main.innerHTML = '<p class="empty">Could not load <code>../../data/data.js</code>. Open this page from inside the visa-options folder.</p>';
  return;
}

/* ---------- presentation constants (labels and keys only; no facts) ---------- */
const KIND_META = {
  law: { letter: 'L', label: 'Law', key: 'z' },
  guidance: { letter: 'G', label: 'Guidance', key: 'x' },
  sponsor: { letter: 'S', label: 'Sponsor policy', key: 'c' },
  practitioner: { letter: 'P', label: 'Practitioner', key: 'v' },
  reading: { letter: 'R', label: 'Our reading', key: 'b' },
  unverified: { letter: '?', label: 'Unverified', key: 'g' }
};
const KINDS = Object.keys(V.sourceKinds);
const kindMeta = k => KIND_META[k] || { letter: (k || '?').charAt(0).toUpperCase(), label: k, key: '' };
const WEAK = { reading: 1, unverified: 1 };

const FIT_META = {
  good: { label: 'Works', glyph: '✓', key: 'a' },
  limited: { label: 'Limited', glyph: '~', key: 's' },
  blocked: { label: 'Blocked', glyph: '✕', key: 'd' },
  na: { label: 'Not applicable', glyph: '–', key: '' }
};
const FITS = ['good', 'limited', 'blocked', 'na'];
const fitMeta = f => FIT_META[f] || { label: f, glyph: '', key: '' };

const VERDICTS = ['meets', 'unknown', 'gap'];
const VERD_META = {
  meets: { label: 'Meets', glyph: '✓', fit: 'good', key: 'a', def: 'FPI meets the requirement as it is today.' },
  unknown: { label: 'Unknown', glyph: '~', fit: 'limited', key: 's', def: 'Public sources do not settle it; "how to close" says who to ask.' },
  gap: { label: 'Gap', glyph: '✕', fit: 'blocked', key: 'd', def: 'FPI does not meet the requirement today.' }
};
const verdMeta = v => VERD_META[v] || { label: v, glyph: '', fit: 'na', key: '', def: '' };

const SHORT = {
  esta: 'ESTA', b1b2: 'B-1/B-2', jSpecialist: 'J-1 Specialist', jShortTermScholar: 'J-1 Short-term',
  jResearchScholar: 'J-1 Research', jInternTrainee: 'J-1 Intern/Trainee', o1a: 'O-1A',
  h1bCapExempt: 'H-1B cap-exempt', tn: 'TN', e3: 'E-3', h1b1: 'H-1B1'
};
const shortName = v => SHORT[v.id] || v.name.replace(/\s*\(.*\)\s*$/, '');
const SC_SHORT = { A: 'Host under a sponsor', B: 'Via Mox', 'B-visitor': 'As visitors' };
const scShort = s => SC_SHORT[s.id] || s.label;
const scCode = s => (s.id.length <= 2 ? s.id : '');

const GROUP_KEYS = 'qwer', SC_KEYS = 'qwe';
const VIEWS = [
  { id: 'options', label: 'Options × questions' },
  { id: 'host', label: 'FPI as host' },
  { id: 'defs', label: 'Definitions' }
];

/* ---------- indexes ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => (/^https?:\/\//i.test(u || '') ? u : '');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? (+m[3]) + ' ' + MONTHS[m[2] - 1] + ' ' + m[1] : (d || ''); };

const Q = {}, VIS = {}, GROUP = {}, BLOCK = {}, REQ = {}, SC = {};
V.blocks.forEach((b, bi) => { BLOCK[b.id] = b; b.questions.forEach(q => { Q[q.id] = Object.assign({ block: b, bi: bi }, q); }); });
V.visas.forEach(v => { VIS[v.id] = v; });
V.groups.forEach(g => { GROUP[g.id] = g; });
H.requirements.forEach(r => { REQ[r.id] = r; });
H.scenarios.forEach(s => { SC[s.id] = s; });
const TOTAL = Object.keys(V.cells).length;

const kindsOf = srcs => KINDS.filter(k => srcs.some(s => s.kind === k))
  .concat(srcs.map(s => s.kind).filter((k, i, a) => KINDS.indexOf(k) < 0 && a.indexOf(k) === i));
const reqKinds = r => kindsOf((r.sourceKind ? [{ kind: r.sourceKind }] : []).concat(r.sources || []));
const valueOf = (q, c) => { const vs = q.valueSet && V.valueSets[q.valueSet]; return (vs && c.valueId && vs.values.find(x => x.id === c.valueId)) || null; };
const srcText = s => [s.title, s.quote, s.claim, s.note].filter(Boolean).join(' ');

const IDX = {}, SRC_USE = {}, SRC_BY_ID = {}, HIDX = {}, HSRC_USE = {};
Object.keys(V.cells).forEach(k => {
  const c = V.cells[k], q = Q[k.split('.')[1]]; if (!q) return;
  const val = valueOf(q, c);
  IDX[k] = [q.label, q.question, c.short, c.detail, val ? val.label : ''].concat(c.sources.map(srcText)).join(' ').toLowerCase();
  c.sources.forEach(s => { (SRC_USE[s.id] = SRC_USE[s.id] || []).push(k); SRC_BY_ID[s.id] = s; });
});
H.requirements.forEach(r => {
  HIDX[r.id] = [r.label, r.fpiState, r.howToClose].concat((r.sources || []).map(srcText)).join(' ').toLowerCase();
  (r.sources || []).forEach(s => { (HSRC_USE[s.id] = HSRC_USE[s.id] || []).push(r.id); if (!SRC_BY_ID[s.id]) SRC_BY_ID[s.id] = s; });
});

/* Nationality filter. Which option is open to whom is read from the natWho and natBan
   answer types; treaty countries are read from the option's name. */
const TREATY = {};
V.visas.forEach(v => {
  const c = V.cells[v.id + '.natWho'];
  if (c && c.valueId === 'treaty-country') { const m = v.name.match(/\(([^)]+)\)\s*$/); TREATY[v.id] = m ? m[1].split(/\s*,\s*/) : []; }
});
const TREATY_COUNTRIES = Array.from(new Set([].concat.apply([], Object.values(TREATY)))).sort();
const VWP_TREATY = ['Australia', 'Chile', 'Singapore']; // treaty countries that are also Visa Waiver countries
const NATS = [{ id: '', label: 'Any nationality' }]
  .concat(TREATY_COUNTRIES.map(c => ({ id: 'c:' + c, label: c })))
  .concat([
    { id: 'vwp', label: 'Other Visa Waiver country' },
    { id: 'other', label: 'Other country, no travel ban' },
    { id: 'partial', label: 'Country under the partial ban' },
    { id: 'full', label: 'Country under the full ban' }
  ]);
function natAllows(nat, v) {
  const scope = (V.cells[v.id + '.natWho'] || {}).valueId, ban = (V.cells[v.id + '.natBan'] || {}).valueId;
  const country = nat.indexOf('c:') === 0 ? nat.slice(2) : '';
  if (scope === 'treaty-country') return !!country && (TREATY[v.id] || []).indexOf(country) >= 0;
  if (scope === 'vwp-countries') return nat === 'vwp' || VWP_TREATY.indexOf(country) >= 0;
  if (nat === 'partial') return ban !== 'full-and-partial';
  if (nat === 'full') return ban !== 'full-and-partial' && ban !== 'full-only';
  return true;
}

function trustTag(t) {
  const m = ((t && t.trustLevel) || '').match(/\b(high|medium|low|our reading)\b/gi) || [], u = [];
  m.forEach(x => { x = x.toLowerCase(); if (u.indexOf(x) < 0) u.push(x); });
  return u.join(' / ');
}

/* ---------- state, kept in the URL hash ---------- */
const LISTS = ['g', 'x', 'b', 'fit', 'k', 'sc', 'ver'];
const DEF = { v: 'options', g: [], x: [], nat: '', b: [], fit: [], k: [], q: '', src: '', val: '', pat: '', z: '', d: '', sc: [], ver: [] };
const ALLOWED = {
  g: V.groups.map(g => g.id), x: V.visas.map(v => v.id), b: V.blocks.map(b => b.id),
  fit: FITS, k: KINDS, sc: H.scenarios.map(s => s.id), ver: VERDICTS
};
function sanitize(s) {
  if (!VIEWS.some(v => v.id === s.v)) s.v = 'options';
  LISTS.forEach(k => { s[k] = ALLOWED[k].filter(x => s[k].indexOf(x) >= 0); });
  if (!NATS.some(n => n.id === s.nat)) s.nat = '';
  if (s.z !== 'a') s.z = '';
  if (!(+s.pat >= 1 && +s.pat <= V.patterns.length)) s.pat = ''; else s.pat = String(+s.pat);
  if (s.src && !SRC_BY_ID[s.src]) s.src = '';
  if (s.val) { const p = s.val.split('.'), vs = V.valueSets[p[0]]; if (!vs || !vs.values.some(x => x.id === p[1])) s.val = ''; }
  return s;
}
function parse(hash) {
  const s = JSON.parse(JSON.stringify(DEF));
  String(hash || '').replace(/^#/, '').split('&').forEach(p => {
    const i = p.indexOf('='); if (i < 0) return;
    const k = p.slice(0, i); let val;
    try { val = decodeURIComponent(p.slice(i + 1)); } catch (e) { return; }
    if (!(k in DEF)) return;
    s[k] = LISTS.indexOf(k) >= 0 ? val.split(',').filter(Boolean) : val;
  });
  return sanitize(s);
}
function ser(s) {
  return Object.keys(DEF).map(k => {
    const v = LISTS.indexOf(k) >= 0 ? s[k].join(',') : s[k];
    if (!v || v === DEF[k]) return '';
    return k + '=' + encodeURIComponent(v).replace(/%2C/g, ',').replace(/%3A/g, ':');
  }).filter(Boolean).join('&');
}

let S = parse(location.hash);
let depth = (history.state && history.state.i) || 0;
let wantFocus = false, wantScroll = false;

function setState(patch, opt) {
  const n = sanitize(Object.assign({}, S, patch));
  const h = ser(n), cur = location.hash.replace(/^#/, '');
  if (h !== cur) {
    const url = '#' + h;
    if (opt && opt.replace) {
      try { history.replaceState({ i: depth }, '', url); } catch (e) { location.replace(url); }
    } else {
      try { history.pushState({ i: depth + 1 }, '', url); depth++; } catch (e) { location.hash = h; }
    }
  }
  S = n;
  render();
}
window.addEventListener('popstate', e => { depth = (e.state && e.state.i) || 0; S = parse(location.hash); render(); });
window.addEventListener('hashchange', () => { const s = parse(location.hash); if (ser(s) !== ser(S)) { S = s; render(); } });

const toggleIn = (list, v) => (list.indexOf(v) >= 0 ? list.filter(x => x !== v) : list.concat([v]));

/* ---------- filtering ---------- */
const terms = () => S.q.toLowerCase().split(/\s+/).filter(Boolean);
function cellMatch(k, c, q, skip, tms) {
  if (skip !== 'fit' && S.fit.length && S.fit.indexOf(c.fit) < 0) return false;
  if (skip !== 'k' && S.k.length && !c.sources.some(s => S.k.indexOf(s.kind) >= 0)) return false;
  if (S.src && !c.sources.some(s => s.id === S.src)) return false;
  if (S.val && (q.valueSet + '.' + c.valueId) !== S.val) return false;
  if (tms.length && !tms.every(t => IDX[k].indexOf(t) >= 0)) return false;
  return true;
}
function optView() {
  const natHidden = [], tms = terms();
  let cols = V.visas.filter(v => (!S.g.length || S.g.indexOf(v.group) >= 0) && S.x.indexOf(v.id) < 0);
  cols = cols.filter(v => { if (!S.nat || natAllows(S.nat, v)) return true; natHidden.push(v); return false; });
  let rows = [];
  V.blocks.forEach(b => { if (S.b.length && S.b.indexOf(b.id) < 0) return; b.questions.forEach(q => rows.push(Q[q.id])); });
  const active = !!(S.fit.length || S.k.length || S.src || S.val || tms.length);
  const match = {}, rowHas = {}, fc = { fit: {}, k: {} };
  let matched = 0;
  rows.forEach(q => cols.forEach(v => {
    const k = v.id + '.' + q.id, c = V.cells[k]; if (!c) return;
    const m = cellMatch(k, c, q, '', tms); match[k] = m;
    if (m) { matched++; rowHas[q.id] = 1; }
    if (cellMatch(k, c, q, 'fit', tms)) fc.fit[c.fit] = (fc.fit[c.fit] || 0) + 1;
    if (cellMatch(k, c, q, 'k', tms)) kindsOf(c.sources).forEach(kd => { fc.k[kd] = (fc.k[kd] || 0) + 1; });
  }));
  // Rows with no matching fact drop out; columns stay put so each option keeps its place.
  if (active) rows = rows.filter(q => rowHas[q.id]);
  return { rows: rows, cols: cols, match: match, matched: matched, natHidden: natHidden, active: active, fc: fc };
}
const reqScenarios = r => H.scenarios.filter(s => r.scenario === s.id || (r.scenario === 'both' && (s.id === 'A' || s.id === 'B')));
function hostView() {
  const tms = terms(), fc = { ver: {}, k: {}, sc: {} };
  const cols = H.scenarios.filter(s => !S.sc.length || S.sc.indexOf(s.id) >= 0);
  const test = (r, skip) => {
    if (skip !== 'sc' && S.sc.length && !reqScenarios(r).some(s => S.sc.indexOf(s.id) >= 0)) return false;
    if (skip !== 'ver' && S.ver.length && S.ver.indexOf(r.verdict) < 0) return false;
    if (skip !== 'k' && S.k.length && !reqKinds(r).some(k => S.k.indexOf(k) >= 0)) return false;
    if (S.src && !(r.sources || []).some(s => s.id === S.src)) return false;
    if (tms.length && !tms.every(t => HIDX[r.id].indexOf(t) >= 0)) return false;
    return true;
  };
  const rows = H.requirements.filter(r => {
    if (test(r, 'ver')) fc.ver[r.verdict] = (fc.ver[r.verdict] || 0) + 1;
    if (test(r, 'k')) reqKinds(r).forEach(k => { fc.k[k] = (fc.k[k] || 0) + 1; });
    if (test(r, 'sc')) reqScenarios(r).forEach(s => { fc.sc[s.id] = (fc.sc[s.id] || 0) + 1; });
    return test(r, '');
  });
  return { rows: rows, cols: cols, fc: fc };
}

/* ---------- small html helpers ---------- */
const kbd = k => (k ? '<kbd>' + esc(k) + '</kbd>' : '');
const kl = k => '<span class="kl' + (WEAK[k] ? ' soft' : '') + '">' + esc(kindMeta(k).letter) + '</span>';
const ksHtml = kinds => '<span class="ks' + (kinds.some(k => WEAK[k]) ? ' weak' : '') + '" aria-hidden="true">' +
  kinds.map(k => '<i class="k-' + esc(k) + '">' + esc(kindMeta(k).letter) + '</i>').join('') + '</span>';
const kindWords = kinds => kinds.map(k => kindMeta(k).label.toLowerCase()).join(', ');
function fitBar(counts, order, cls) {
  return '<span class="' + cls + '" aria-hidden="true">' + order.map(f => counts[f] ? '<i class="fit-' + f + '" style="flex:' + counts[f] + '"></i>' : '').join('') + '</span>';
}

/* ---------- header, tabs, toolbar ---------- */
function buildChrome() {
  const m = V.meta;
  $('#scn').innerHTML = '<summary><b>Scenario:</b> ' + esc(m.scenario) + '. Sources checked ' + esc(fmtDate(m.checked)) +
    '. Not legal advice.<span class="more">more</span></summary><p>' + esc(m.scenarioDetail) + '</p><p>' + esc(m.disclaimer) + '</p>';
  $('#tabs').innerHTML = VIEWS.map(v => '<button type="button" class="tab" data-tab="' + v.id + '">' + esc(v.label) + '</button>').join('') +
    '<span class="tabs-hint" title="Previous and next view">' + kbd('[') + kbd(']') + '</span>';
  $('#keys').innerHTML = [
    ['← ↑ ↓ →', 'move across the grid (up into a column title, left into a question)'],
    ['Enter', 'or Space: open detail'], ['Esc', 'close detail'],
    ['q w e r', 'option groups'], ['1–8', 'question blocks'], ['a s d', 'fit'], ['z x c v b g', 'source kinds'],
    ['f', 'hide the current column'], ['t', 'tiles or text'], ['/', 'search'], ['[ ]', 'switch view'],
    ['⌫', 'undo'], ['0', 'reset']
  ].map(x => '<span>' + kbd(x[0]) + esc(x[1]) + '</span>').join('');
}
function chip(f, v, key, inner, title) {
  return '<button type="button" class="chip" data-f="' + f + '" data-v="' + esc(v) + '" aria-pressed="false"' +
    (title ? ' title="' + esc(title) + '"' : '') + '>' + kbd(key) + inner + '<span class="n"></span></button>';
}
let toolbarView = null;
function buildToolbar() {
  if (toolbarView === S.v) return;
  toolbarView = S.v;
  if (S.v === 'defs') { toolbar.innerHTML = ''; return; }
  const kinds = '<div class="tg"><span class="tl">Source kind</span>' + KINDS.map(k => chip('k', k, kindMeta(k).key, kl(k) + esc(kindMeta(k).label), V.sourceKinds[k])).join('') + '</div>';
  const search = '<div class="tg"><input type="search" class="search" id="search" placeholder="Search facts and quotes   /" aria-label="Search facts and quotes" autocomplete="off"></div>';
  const zoom = '<div class="tg"><span class="tl">Zoom</span><span class="seg"><button type="button" data-z="" title="One small tile per fact">Tiles</button><button type="button" data-z="a" title="Show the short answer in every cell">Text ' + kbd('t') + '</button></span></div>';
  const status = '<div class="status"><span id="tokens" class="tg"></span><span class="count" id="count"></span></div>';
  let h = '<div class="trow">';
  if (S.v === 'options') {
    h += '<div class="tg"><span class="tl">Options</span>' +
      V.groups.map((g, i) => chip('g', g.id, GROUP_KEYS[i], esc(g.label), g.blurb)).join('') +
      '<select class="natsel" id="nat" aria-label="Resident’s nationality" title="Hide options closed to this nationality">' +
      NATS.map(n => '<option value="' + esc(n.id) + '">' + esc(n.id ? 'Citizen of: ' + n.label : n.label) + '</option>').join('') + '</select></div>' + status + '</div><div class="trow">';
    h += '<div class="tg"><span class="tl">Questions</span>' + V.blocks.map((b, i) => chip('b', b.id, String(i + 1), esc(b.label), b.questions.map(q => q.label).join(' · '))).join('') + '</div>';
    h += '<div class="tg"><span class="tl">Fit</span>' + ['good', 'limited', 'blocked'].map(f => chip('fit', f, fitMeta(f).key, '<span class="sw fit-' + f + '"></span>' + esc(fitMeta(f).label), V.meta.fitScale[f])).join('') + '</div>';
  } else {
    h += '<div class="tg"><span class="tl">Scenario</span>' + H.scenarios.map((s, i) => chip('sc', s.id, SC_KEYS[i], esc((scCode(s) ? scCode(s) + ' · ' : '') + scShort(s)), s.label)).join('') + '</div>';
    h += '<div class="tg"><span class="tl">Verdict</span>' + VERDICTS.map(v => chip('ver', v, verdMeta(v).key, '<span class="sw fit-' + verdMeta(v).fit + '"></span>' + esc(verdMeta(v).label), verdMeta(v).def)).join('') + '</div>' + status;
  }
  toolbar.innerHTML = h + '</div><div class="trow">' + kinds + search + zoom + '</div>';
}
function token(label, key) {
  return '<span class="token"><span>' + esc(label) + '</span><button type="button" data-clear="' + key + '" aria-label="Remove filter: ' + esc(label) + '">×</button></span>';
}
function syncChrome(view) {
  document.body.dataset.view = S.v;
  $$('.tab').forEach(b => { if (b.dataset.tab === S.v) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  $('#undo').disabled = depth < 1;
  $('#csv').disabled = S.v === 'defs';
  if (S.v === 'defs') return;
  const fc = view.fc;
  $$('.chip', toolbar).forEach(b => {
    const f = b.dataset.f, v = b.dataset.v, on = S[f].indexOf(v) >= 0;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    const n = b.querySelector('.n'), src = fc[f];
    if (src) { const c = src[v] || 0; n.textContent = c; b.classList.toggle('zero', !c); } else n.textContent = '';
  });
  $$('[data-z]', toolbar).forEach(b => b.setAttribute('aria-pressed', b.dataset.z === S.z ? 'true' : 'false'));
  const nat = $('#nat'); if (nat) nat.value = S.nat;
  const sb = $('#search'); if (sb && document.activeElement !== sb) sb.value = S.q;
  let t = '';
  if (S.v === 'options') {
    if (S.x.length) t += token(S.x.length > view.cols.length && view.cols.length ? 'Only: ' + view.cols.map(shortName).join(', ') : 'Hidden: ' + S.x.map(id => shortName(VIS[id])).join(', '), 'x');
    if (S.val) { const p = S.val.split('.'), vs = V.valueSets[p[0]]; t += token('Answer: ' + vs.values.find(x => x.id === p[1]).label, 'val'); }
    if (S.pat) t += token('Pattern ' + S.pat + ' highlighted', 'pat');
    if (view.natHidden.length) t += '<span class="token info"><span>Closed to this nationality: ' + esc(view.natHidden.map(shortName).join(', ')) + '</span></span>';
  }
  if (S.src) t += token('Source: ' + (SRC_BY_ID[S.src] || {}).title, 'src');
  $('#tokens').innerHTML = t;
  $('#count').innerHTML = S.v === 'options'
    ? '<b>' + view.matched + '</b> of ' + TOTAL + ' facts'
    : '<b>' + view.rows.length + '</b> of ' + H.requirements.length + ' requirements';
}

/* ---------- options grid ---------- */
let lastView = null;
let cur = { row: null, col: null }, curReq = null;

function renderOptions(view) {
  const rows = view.rows, cols = view.cols, text = S.z === 'a';
  if (!rows.length || !cols.length) {
    main.innerHTML = '<div class="empty"><p>' + (S.nat && !view.active && !cols.length
      ? 'No option is open to this nationality with the current filters. The travel-ban row explains who is blocked.'
      : 'No fact matches these filters.') + '</p><button type="button" class="btn" data-clear="all">Reset filters ' + kbd('0') + '</button></div>';
    return;
  }
  const pat = S.pat ? V.patterns[+S.pat - 1] : null;
  const patQ = pat && Array.isArray(pat.questions) ? pat.questions : null;
  const sel = S.d.slice(0, 2), selId = S.d.slice(2);
  let h = '<div class="gridwrap ' + (text ? 'answers' : 'tiles') + '"><div class="grid ' + (text ? 'answers' : 'tiles') + '" role="grid" aria-label="Visa options by question" style="--n:' + cols.length + '">';
  h += '<div class="corner" style="grid-row:1/3;grid-column:1/3">One tile is one fact. Colour: fit for the scenario. Letters: the kinds of source behind it. ' +
    (text ? 'Click a cell for the quote and link.' : 'Hover to read it, click for the quote and link.') + '</div>';
  // group band
  let i = 0;
  while (i < cols.length) {
    let j = i; while (j < cols.length && cols[j].group === cols[i].group) j++;
    const g = GROUP[cols[i].group] || { id: cols[i].group, label: cols[i].group, blurb: '' };
    h += '<button type="button" class="gb" data-f="g" data-v="' + esc(g.id) + '" style="grid-row:1;grid-column:' + (3 + i) + '/' + (3 + j) + '" title="' + esc(g.blurb + ' Click to show only this group.') + '"><span>' + esc(g.label) + '</span></button>';
    i = j;
  }
  // column headers
  h += '<div class="r" role="row">';
  cols.forEach((v, ci) => {
    const counts = {};
    rows.forEach(q => { const c = V.cells[v.id + '.' + q.id]; if (c && view.match[v.id + '.' + q.id]) counts[c.fit] = (counts[c.fit] || 0) + 1; });
    const dim = pat && pat.covers.indexOf(v.id) < 0;
    h += '<div class="ch' + (dim ? ' dim' : '') + (sel === 'v:' && selId === v.id ? ' sel' : '') + '" role="columnheader" tabindex="-1" data-col="' + v.id + '" style="grid-row:2;grid-column:' + (3 + ci) + '">' +
      '<span class="nm">' + esc(shortName(v)).replace('/', '/<wbr>') + '</span>' + fitBar(counts, FITS, 'bar') + '</div>';
  });
  h += '</div>';
  // rows, grouped by block
  let r = 3, lastBlock = null;
  rows.forEach((q, qi) => {
    if (q.block.id !== lastBlock) {
      lastBlock = q.block.id;
      const n = rows.filter(x => x.block.id === q.block.id).length;
      h += '<div class="bsep" style="grid-row:' + r + ';grid-column:1/-1"><span>' + esc(q.block.label) + '</span></div>'; r++;
      h += '<button type="button" class="gut" data-f="b" data-v="' + esc(q.block.id) + '" style="grid-column:1;grid-row:' + r + '/span ' + n + '" title="Click to show only this block of questions">' +
        kbd(String(q.bi + 1)) + '<span>' + esc(q.block.label) + '</span></button>';
    }
    const tag = q.trust ? trustTag(q.trust) : '';
    const rdim = patQ && patQ.indexOf(q.id) < 0;
    h += '<div class="r" role="row">';
    h += '<div class="rl' + (rdim ? ' dim' : '') + (sel === 'r:' && selId === q.id ? ' sel' : '') + '" role="rowheader" tabindex="-1" data-row="' + q.id + '" style="grid-column:2;grid-row:' + r + '">' +
      '<span class="lt">' + esc(q.label) + '</span>' +
      '<span class="qq">' + esc(q.question) + '</span>' +
      (q.trust ? '<span class="tr">Trust: ' + esc(text ? q.trust.trustLevel : (tag || 'see note')) + '</span>' : '') + '</div>';
    cols.forEach((v, ci) => {
      const k = v.id + '.' + q.id, c = V.cells[k];
      const st = 'grid-row:' + r + ';grid-column:' + (3 + ci);
      if (!c) { h += '<div class="cell fit-na dim" style="' + st + '" role="gridcell"></div>'; return; }
      const kinds = kindsOf(c.sources);
      const cls = 'cell fit-' + esc(c.fit) + ((!view.match[k] || (pat && pat.covers.indexOf(v.id) < 0) || rdim) ? ' dim' : '') + (sel === 'c:' && selId === k ? ' sel' : '');
      h += '<div class="' + cls + '" role="gridcell" tabindex="-1" data-k="' + k + '" style="' + st + '" aria-label="' +
        esc(v.name + ', ' + q.label + ': ' + c.short + '. ' + fitMeta(c.fit).label + '. Sources: ' + kindWords(kinds)) + '">' +
        (text ? '<span class="short">' + esc(c.short) + '</span>' : '<span class="fg" aria-hidden="true">' + fitMeta(c.fit).glyph + '</span>') +
        ksHtml(kinds) + '</div>';
    });
    h += '</div>';
    r++;
  });
  h += '</div></div>';
  main.innerHTML = h;
}

/* ---------- host view ---------- */
function renderHost(view) {
  const rows = view.rows, cols = view.cols, text = S.z === 'a';
  if (!rows.length) {
    main.innerHTML = '<div class="empty"><p>No requirement matches these filters.</p><button type="button" class="btn" data-clear="all">Reset filters ' + kbd('0') + '</button></div>';
    return;
  }
  let h = '<div class="hgrid ' + (text ? 'answers' : 'tiles') + '" role="table" aria-label="What a host must meet, by scenario" style="--n:' + cols.length + '">';
  h += '<div class="hhead" role="row"><div class="muted" role="columnheader">What the host must meet <span style="text-transform:none;letter-spacing:0;font-weight:400">· colour: where FPI stands today · letters: kinds of source</span></div>';
  cols.forEach(s => {
    const counts = {};
    rows.forEach(r => { if (reqScenarios(r).indexOf(s) >= 0) { const f = verdMeta(r.verdict).fit; counts[f] = (counts[f] || 0) + 1; } });
    h += '<div class="hc" role="columnheader" title="' + esc(s.label) + '"><span class="hn">' + esc((scCode(s) ? scCode(s) + ' · ' : '') + scShort(s)) + '</span>' + fitBar(counts, FITS, 'bar') + '</div>';
  });
  if (text) h += '<div class="muted hxh" role="columnheader">FPI today</div><div class="muted hxh" role="columnheader">How to close</div>';
  h += '</div>';
  rows.forEach(r => {
    const vm = verdMeta(r.verdict), kinds = reqKinds(r), app = reqScenarios(r);
    h += '<div class="hrow' + (S.d === 'h:' + r.id ? ' sel' : '') + '" role="row" tabindex="-1" data-req="' + esc(r.id) + '" aria-label="' +
      esc(r.label + '. ' + vm.label + '. Applies to: ' + app.map(scShort).join(', ') + '. Sources: ' + kindWords(kinds)) + '">';
    h += '<div class="hl" role="cell">' + esc(r.label) + '</div>';
    cols.forEach(s => {
      h += app.indexOf(s) >= 0
        ? '<div class="ht fit-' + vm.fit + '" role="cell" title="' + esc(vm.label + ': ' + vm.def) + '"><span class="fg" aria-hidden="true">' + vm.glyph + (text ? '' : ' ' + esc(vm.label)) + '</span>' + (text ? '' : ksHtml(kinds)) + '</div>'
        : '<div class="ht none" role="cell"></div>';
    });
    if (text) h += '<div class="hx" role="cell"><b>FPI today: </b>' + esc(r.fpiState) + '</div><div class="hx" role="cell"><b>How to close: </b>' + esc(r.howToClose) + '</div>';
    h += '</div>';
  });
  main.innerHTML = h + '</div>';
}

/* ---------- definitions view ---------- */
function renderDefs() {
  const m = V.meta, fitN = {}, kindN = {};
  Object.keys(V.cells).forEach(k => { const c = V.cells[k]; fitN[c.fit] = (fitN[c.fit] || 0) + 1; kindsOf(c.sources).forEach(x => { kindN[x] = (kindN[x] || 0) + 1; }); });
  let h = '<div class="defs">';
  h += '<nav class="dindex" aria-label="Definitions on this page"><span class="tl">Jump to</span>' +
    '<button type="button" class="chip" data-jump="def-fit">Fit</button><button type="button" class="chip" data-jump="def-kinds">Source kinds</button>' +
    '<button type="button" class="chip" data-jump="def-verdicts">Host verdicts</button><span class="tl" style="margin-left:10px">Answer types</span>' +
    Object.keys(V.valueSets).map(sid => '<button type="button" class="chip" data-jump="vs-' + esc(sid) + '">' + esc(V.valueSets[sid].label) + '<span class="n">' + V.valueSets[sid].values.length + '</span></button>').join('') + '</nav>';
  h += '<section id="def-fit"><h2>Fit for the scenario</h2><p class="lead">' + esc(m.scenarioDetail) + ' Every fact is coloured by how it fits that stay.</p><div class="dgrid">' +
    FITS.filter(f => m.fitScale[f]).map(f => '<div class="dcard"><h3><span class="sw fit-' + f + '" style="width:14px;height:14px"></span>' + esc(fitMeta(f).label) + '</h3><p>' + esc(m.fitScale[f]) + '</p><p class="sub">' + (fitN[f] || 0) + ' of ' + TOTAL + ' facts' +
      (f !== 'na' ? ' · <button type="button" class="lk" data-goto="fit=' + f + '">show them</button>' : '') + '</p></div>').join('') + '</div></section>';
  h += '<section id="def-kinds"><h2>Source kinds</h2><p class="lead">Every fact lists its sources with the exact quote and a link. Each source is one of these kinds. ' + esc(m.disclaimer) + '</p><div class="dgrid">' +
    KINDS.map(k => '<div class="dcard"><h3>' + kl(k) + esc(kindMeta(k).label) + '</h3><p>' + esc(V.sourceKinds[k]) + '</p><p class="sub">' + (kindN[k] || 0) + ' of ' + TOTAL + ' facts cite one · <button type="button" class="lk" data-goto="k=' + k + '">show them</button></p></div>').join('') + '</div></section>';
  h += '<section><h2>Answer types</h2><p class="lead">' + Object.keys(V.valueSets).length + ' questions have a fixed set of possible answers. Each answer is defined here once; cells in the grid point back to it.</p><div class="vsets">';
  Object.keys(V.valueSets).forEach(sid => {
    const vs = V.valueSets[sid], qs = Object.keys(Q).filter(id => Q[id].valueSet === sid).map(id => Q[id]);
    h += '<div class="vset" id="vs-' + esc(sid) + '"><h3>' + esc(vs.label) + '</h3>' +
      qs.map(q => '<p class="sub">' + esc(q.block.label) + ': ' + esc(q.question) + '</p>').join('');
    vs.values.forEach(val => {
      const users = [];
      qs.forEach(q => V.visas.forEach(v => { const c = V.cells[v.id + '.' + q.id]; if (c && c.valueId === val.id) users.push({ v: v, q: q, c: c }); }));
      h += '<div class="dval"><h4>' + esc(val.label) + '</h4><p>' + esc(val.prose) + '</p><div class="chips">' +
        users.map(u => '<button type="button" class="vc" data-open="c:' + u.v.id + '.' + u.q.id + '" title="' + esc(u.c.short) + '"><span class="dot fit-' + esc(u.c.fit) + '"></span>' + esc(shortName(u.v)) + '</button>').join('') +
        (users.length ? '<button type="button" class="lk" data-val="' + esc(sid + '.' + val.id) + '">show in grid</button>' : '<span class="sub">No option has this answer.</span>') + '</div></div>';
    });
    h += '</div>';
  });
  h += '</div></section>';
  h += '<section id="def-verdicts"><h2>Host verdicts</h2><p class="lead">Used in the “FPI as host” view.</p><div class="dgrid">' +
    VERDICTS.map(v => '<div class="dcard"><h3><span class="sw fit-' + verdMeta(v).fit + '" style="width:14px;height:14px"></span>' + esc(verdMeta(v).label) + '</h3><p>' + esc(verdMeta(v).def) + '</p></div>').join('') + '</div></section>';
  main.innerHTML = h + '</div>';
}

/* ---------- rail: summaries by default, detail on demand ---------- */
function closeBtn() { return '<button type="button" class="x" data-close aria-label="Close detail">Close ' + kbd('Esc') + '</button>'; }
function sourcesHtml(srcs, useMap, unit) {
  const kinds = kindsOf(srcs);
  return '<section class="ds"><h3>Sources (' + srcs.length + ')</h3><ul class="srcs">' + srcs.map(s => {
    const url = safeUrl(s.url), n = (useMap[s.id] || []).length;
    return '<li><div class="src-h"><span class="kb k-' + esc(s.kind) + '" title="' + esc(V.sourceKinds[s.kind] || '') + '">' + kl(s.kind) + esc(kindMeta(s.kind).label) + '</span>' +
      (url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.title) + ' ↗</a>' : '<span class="st">' + esc(s.title) + '</span>') + '</div>' +
      (s.quote ? '<blockquote>' + esc(s.quote) + '</blockquote>' : '') +
      (s.note ? '<p class="note">' + esc(s.note) + '</p>' : '') +
      (s.claim ? '<p class="claim">What it shows: ' + esc(s.claim) + '</p>' : '') +
      '<div class="src-m">' + (s.quote ? 'Exact quote. ' : '') + 'Checked ' + esc(fmtDate(s.checked)) +
      (s.localFile ? ' · <a href="../../' + esc(encodeURI(s.localFile)) + '" target="_blank" rel="noopener noreferrer">saved copy</a>' : '') +
      (n > 1 ? ' · <button type="button" class="lk" data-src="' + esc(s.id) + '">show all ' + n + ' ' + unit + ' citing it</button>' : '') + '</div></li>';
  }).join('') + '</ul><div class="kdefs">' + kinds.map(k => '<div><b>' + esc(kindMeta(k).label) + ':</b> ' + esc(V.sourceKinds[k] || '') + '</div>').join('') + '</div></section>';
}
function trustHtml(q) {
  if (!q.trust) return '';
  const t = q.trust;
  return '<section class="ds"><h3>How much to trust this row</h3><dl class="dl">' +
    '<dt>Trust</dt><dd>' + esc(t.trustLevel) + '</dd><dt>Measured by</dt><dd>' + esc(t.proxy) + '</dd><dt>Kind of answer</dt><dd>' + esc(t.answerType) + '</dd></dl></section>';
}
function cellDetail(k) {
  const vid = k.split('.')[0], qid = k.split('.')[1], v = VIS[vid], q = Q[qid], c = V.cells[k], val = valueOf(q, c), fm = fitMeta(c.fit);
  const same = val ? V.visas.filter(o => o.id !== vid && (V.cells[o.id + '.' + qid] || {}).valueId === c.valueId) : [];
  let h = '<div class="dh"><div class="crumb"><button type="button" class="lk" data-open="v:' + vid + '">' + esc(v.name) + '</button> · ' + esc(q.block.label) + '</div>' + closeBtn() + '</div>';
  h += '<h2 class="dt">' + esc(q.label) + '</h2><p class="dq">' + esc(q.question) + '</p>';
  h += '<div class="ans fit-' + esc(c.fit) + '"><span class="fb">' + fm.glyph + ' ' + esc(fm.label) + '</span><strong>' + esc(c.short) + '</strong></div>';
  h += '<p class="fitdef">' + esc(fm.label) + ': ' + esc(V.meta.fitScale[c.fit] || '') + '</p>';
  h += '<p class="det">' + esc(c.detail) + '</p>';
  if (val) {
    h += '<section class="ds"><h3>Answer type</h3><p><b>' + esc(val.label) + '.</b> ' + esc(val.prose) + '</p><div class="chips">' +
      (same.length ? '<span class="crumb">Same answer:</span>' + same.map(o => '<button type="button" class="vc" data-open="c:' + o.id + '.' + qid + '">' + esc(shortName(o)) + '</button>').join('')
        : '<span class="crumb">No other option gets this answer.</span>') + '</div></section>';
  }
  h += trustHtml(q);
  h += sourcesHtml(c.sources, SRC_USE, 'facts');
  h += '<div class="dact"><button type="button" class="btn" data-open="r:' + qid + '">Compare this question across options</button><button type="button" class="btn" data-copyfact="' + k + '">Copy fact with sources</button></div>';
  return h;
}
function rowDetail(qid) {
  const q = Q[qid], vs = q.valueSet && V.valueSets[q.valueSet];
  const arow = v => { const c = V.cells[v.id + '.' + qid]; return c ? '<button type="button" class="arow" data-open="c:' + v.id + '.' + qid + '"><span class="dot fit-' + esc(c.fit) + '"></span><span class="who">' + esc(shortName(v)) + '</span><span>' + esc(c.short) + '</span></button>' : ''; };
  let h = '<div class="dh"><div class="crumb">Question · ' + esc(q.block.label) + '</div>' + closeBtn() + '</div>';
  h += '<h2 class="dt">' + esc(q.label) + '</h2><p class="dq">' + esc(q.question) + '</p>';
  h += trustHtml(q);
  if (vs) {
    h += '<section class="ds"><h3>Answers, by answer type</h3>';
    vs.values.forEach(val => {
      const users = V.visas.filter(v => (V.cells[v.id + '.' + qid] || {}).valueId === val.id);
      if (!users.length) return;
      h += '<div class="vdef"><p><b>' + esc(val.label) + '.</b> ' + esc(val.prose) + '</p><div class="alist">' + users.map(arow).join('') + '</div></div>';
    });
    const rest = V.visas.filter(v => { const c = V.cells[v.id + '.' + qid]; return c && !valueOf(q, c); });
    if (rest.length) h += '<div class="vdef"><p><b>Other answers</b></p><div class="alist">' + rest.map(arow).join('') + '</div></div>';
    h += '</section>';
  } else {
    h += '<section class="ds"><h3>Answers</h3><div class="alist">' + V.visas.map(arow).join('') + '</div></section>';
  }
  h += '<div class="dact"><button type="button" class="btn" data-solo-b="' + esc(q.block.id) + '">Show only “' + esc(q.block.label) + '” questions</button></div>';
  return h;
}
function visaDetail(vid) {
  const v = VIS[vid], g = GROUP[v.group] || { label: v.group, blurb: '' }, counts = {}, by = { blocked: [], limited: [] };
  Object.keys(Q).forEach(qid => { const c = V.cells[vid + '.' + qid]; if (!c) return; counts[c.fit] = (counts[c.fit] || 0) + 1; if (by[c.fit]) by[c.fit].push(qid); });
  const only = S.x.length === V.visas.length - 1 && S.x.indexOf(vid) < 0;
  const arow = qid => { const c = V.cells[vid + '.' + qid]; return '<button type="button" class="arow" data-open="c:' + vid + '.' + qid + '"><span class="dot fit-' + esc(c.fit) + '"></span><span class="who">' + esc(Q[qid].label) + '</span><span>' + esc(c.short) + '</span></button>'; };
  let h = '<div class="dh"><div class="crumb">Option · ' + esc(g.label) + '</div>' + closeBtn() + '</div>';
  h += '<h2 class="dt">' + esc(v.name) + '</h2><p class="det">' + esc(v.oneLine) + '</p><p class="dq">' + esc(g.label) + ': ' + esc(g.blurb) + '</p>';
  h += fitBar(counts, FITS, 'fitsum') + '<p class="fitleg">' + ['good', 'limited', 'blocked'].map(f => (counts[f] || 0) + ' ' + fitMeta(f).label.toLowerCase()).join(' · ') + ' of ' + Object.keys(Q).length + ' questions</p>';
  h += '<div class="dact"><button type="button" class="btn" data-hide="' + vid + '">Hide this option ' + kbd('f') + '</button>' +
    '<button type="button" class="btn" data-only="' + vid + '" aria-pressed="' + (only ? 'true' : 'false') + '">' + (only ? 'Showing only this option' : 'Show only this option') + '</button></div>';
  ['blocked', 'limited'].forEach(f => {
    if (by[f].length) h += '<section class="ds"><h3>' + esc(fitMeta(f).label) + ' (' + by[f].length + ')</h3><div class="alist">' + by[f].map(arow).join('') + '</div></section>';
  });
  const pats = V.patterns.map((p, i) => ({ p: p, i: i })).filter(x => x.p.covers.indexOf(vid) >= 0);
  if (pats.length) h += '<section class="ds"><h3>Patterns that cover it</h3>' + pats.map(x => '<p><span class="crumb">' + (x.i + 1) + '.</span> ' + esc(x.p.text) + '</p>').join('') + '</section>';
  return h;
}
function patternsHtml() {
  let h = '<div class="rh"><h2>True across most options</h2><small>click one to highlight the options it covers</small></div><div class="pats">';
  V.patterns.forEach((p, i) => {
    const on = S.pat === String(i + 1), hasExc = p.exceptions && !/^none\.?$/i.test(p.exceptions.trim());
    let cov = '', lastG = null;
    V.visas.forEach(v => { cov += '<i class="' + (p.covers.indexOf(v.id) >= 0 ? 'on' : '') + (lastG && lastG !== v.group ? ' gs' : '') + '" title="' + esc(shortName(v)) + '"></i>'; lastG = v.group; });
    h += '<button type="button" class="pat" data-pat="' + (i + 1) + '" aria-pressed="' + (on ? 'true' : 'false') + '"><span class="pn">' + (i + 1) + '</span><span><span>' + esc(p.text) + '</span>' +
      '<span class="pm"><span class="cov" aria-hidden="true">' + cov + '</span><span>' + p.covers.length + ' of ' + V.visas.length + ' options' + (hasExc && !on ? ' · <span class="exl">exceptions</span>' : '') + '</span></span>' +
      (on ? '<span class="exc" style="display:block"><b>Exceptions:</b> ' + esc(p.exceptions || 'None.') + '</span>' : '') + '</span></button>';
  });
  return h + '</div>';
}
function scenariosHtml() {
  let h = '<div class="rh"><h2>Three ways FPI could host</h2><small>verdict for each</small></div>';
  H.scenarios.forEach(s => {
    const counts = {}, n = {};
    H.requirements.forEach(r => { if (reqScenarios(r).indexOf(s) >= 0) { const f = verdMeta(r.verdict).fit; counts[f] = (counts[f] || 0) + 1; n[r.verdict] = (n[r.verdict] || 0) + 1; } });
    const on = S.sc.length === 1 && S.sc[0] === s.id;
    h += '<div class="scard"><h3>' + esc((scCode(s) ? scCode(s) + ' · ' : '') + s.label) + '</h3>' + fitBar(counts, FITS, 'fitsum') +
      '<p class="fitleg">' + VERDICTS.map(v => (n[v] || 0) + ' ' + verdMeta(v).label.toLowerCase()).join(' · ') + '</p><p>' + esc(s.verdict) + '</p>' +
      '<div class="dact" style="margin-top:6px"><button type="button" class="btn" data-solo-sc="' + esc(s.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + (on ? 'Showing only this scenario' : 'Show only its requirements') + '</button></div></div>';
  });
  return h;
}
function reqDetail(id) {
  const r = REQ[id], vm = verdMeta(r.verdict), app = reqScenarios(r);
  let h = '<div class="dh"><div class="crumb">Host requirement · applies to ' + esc(app.map(s => (scCode(s) ? scCode(s) + ' · ' : '') + scShort(s)).join(', ')) + '</div>' + closeBtn() + '</div>';
  h += '<h2 class="dt">' + esc(r.label) + '</h2>';
  h += '<div class="ans fit-' + vm.fit + '"><span class="fb">' + vm.glyph + ' ' + esc(vm.label) + '</span><strong>' + esc(r.fpiState) + '</strong></div>';
  h += '<p class="fitdef">' + esc(vm.label) + ': ' + esc(vm.def) + (r.sourceKind ? ' The requirement itself comes from: ' + esc(kindMeta(r.sourceKind).label.toLowerCase()) + '.' : '') + '</p>';
  h += '<section class="ds"><h3>How to close</h3><p>' + esc(r.howToClose) + '</p></section>';
  h += sourcesHtml(r.sources || [], HSRC_USE, 'requirements');
  h += '<div class="dact"><button type="button" class="btn" data-copyreq="' + esc(id) + '">Copy requirement with sources</button></div>';
  return h;
}
function renderRail() {
  let h = '', has = false;
  const t = S.d.slice(0, 2), id = S.d.slice(2);
  if (S.v === 'options') {
    if (t === 'c:' && V.cells[id] && Q[id.split('.')[1]]) h = cellDetail(id);
    else if (t === 'r:' && Q[id]) h = rowDetail(id);
    else if (t === 'v:' && VIS[id]) h = visaDetail(id);
    has = !!h; if (!h) h = patternsHtml();
  } else if (S.v === 'host') {
    if (t === 'h:' && REQ[id]) h = reqDetail(id);
    has = !!h; if (!h) h = scenariosHtml();
  }
  const key = S.v + '|' + (has ? S.d : ''), st = rail.scrollTop;
  const act = document.activeElement, refocus = rail.contains(act) && act.dataset.pat ? '[data-pat="' + act.dataset.pat + '"]' : '';
  rail.innerHTML = h;
  rail.classList.toggle('has-detail', has);
  rail.scrollTop = rail.dataset.key === key ? st : 0;
  rail.dataset.key = key;
  if (refocus) { const el = $(refocus, rail); if (el) el.focus({ preventScroll: true }); }
}

/* ---------- cursor and focus ---------- */
function normCur() {
  if (S.v === 'options' && lastView) {
    const R = lastView.rows.map(q => q.id), C = lastView.cols.map(v => v.id);
    if (cur.row && R.indexOf(cur.row) < 0) cur.row = R[0] || null;
    if (cur.col && C.indexOf(cur.col) < 0) cur.col = C[0] || null;
    if (!cur.row && !cur.col) { cur.row = R[0] || null; cur.col = C[0] || null; }
  } else if (S.v === 'host' && lastView) {
    const R = lastView.rows.map(r => r.id);
    if (!curReq || R.indexOf(curReq) < 0) curReq = R[0] || null;
  }
}
function curEl() {
  if (S.v === 'options') {
    if (cur.row && cur.col) return $('[data-k="' + cur.col + '.' + cur.row + '"]', main);
    if (cur.row) return $('.rl[data-row="' + cur.row + '"]', main);
    if (cur.col) return $('.ch[data-col="' + cur.col + '"]', main);
  } else if (S.v === 'host' && curReq) return $('.hrow[data-req="' + curReq + '"]', main);
  return null;
}
function setRoving() {
  $$('[tabindex="0"]', main).forEach(e => e.setAttribute('tabindex', '-1'));
  const el = curEl(); if (el) el.setAttribute('tabindex', '0');
  return el;
}
function focusCur(scroll) {
  const el = setRoving(); if (!el) return;
  el.focus({ preventScroll: true });
  if (scroll) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function curDetail() {
  if (cur.row && cur.col) return 'c:' + cur.col + '.' + cur.row;
  if (cur.row) return 'r:' + cur.row;
  return 'v:' + cur.col;
}
function move(dr, dc, abs) {
  if (!lastView || S.v === 'defs') return;
  const fresh = !main.contains(document.activeElement) || !document.activeElement.matches('[data-k],[data-col],[data-row],[data-req]');
  kbMode = true;
  if (S.v === 'host') {
    const R = lastView.rows.map(r => r.id); if (!R.length) return;
    let i = Math.max(0, R.indexOf(curReq));
    if (!fresh) i = abs === 'home' ? 0 : abs === 'end' ? R.length - 1 : Math.max(0, Math.min(R.length - 1, i + dr));
    curReq = R[i];
    if (S.d) { wantFocus = wantScroll = true; setState({ d: 'h:' + curReq }, { replace: true }); } else focusCur(true);
    return;
  }
  const R = lastView.rows.map(q => q.id), C = lastView.cols.map(v => v.id); if (!R.length || !C.length) return;
  normCur();
  let ri = cur.row ? R.indexOf(cur.row) : -1, ci = cur.col ? C.indexOf(cur.col) : -1;
  if (!fresh) {
    if (abs === 'home') ci = 0; else if (abs === 'end') ci = C.length - 1;
    else {
      ri = Math.max(ci < 0 ? 0 : -1, Math.min(R.length - 1, ri + dr));
      ci = Math.max(ri < 0 ? 0 : -1, Math.min(C.length - 1, ci + dc));
    }
  }
  cur = { row: ri < 0 ? null : R[ri], col: ci < 0 ? null : C[ci] };
  if (S.d) { wantFocus = wantScroll = true; setState({ d: curDetail() }, { replace: true }); }
  else { focusCur(true); showTipFor(curEl()); }
}

/* ---------- tooltip and crosshair ---------- */
let kbMode = false;
function hideTip() { tip.hidden = true; $$('.xc,.xr', main).forEach(e => e.classList.remove('xc', 'xr')); }
function showTipFor(el) {
  hideTip();
  if (!el || S.v !== 'options') return;
  let h = '';
  if (el.dataset.k) {
    const k = el.dataset.k, vid = k.split('.')[0], qid = k.split('.')[1], c = V.cells[k];
    const ch = $('.ch[data-col="' + vid + '"]', main), rl = $('.rl[data-row="' + qid + '"]', main);
    if (ch) ch.classList.add('xc'); if (rl) rl.classList.add('xr');
    if (S.z === 'a' || S.d === 'c:' + k) return;
    h = '<span class="tw">' + esc(shortName(VIS[vid])) + ' · ' + esc(Q[qid].label) + '</span><span class="ts">' + esc(c.short) + '</span><span class="tw">' +
      esc(fitMeta(c.fit).label) + ' · sources: ' + esc(kindWords(kindsOf(c.sources))) + '</span>';
  } else if (el.dataset.col) {
    const v = VIS[el.dataset.col]; h = '<span class="ts">' + esc(v.name) + '</span><span class="tw">' + esc(v.oneLine) + '</span>';
  } else if (el.dataset.row) {
    if (S.z === 'a') return;
    const q = Q[el.dataset.row]; h = '<span class="ts">' + esc(q.question) + '</span>' + (q.trust ? '<span class="tw">Trust: ' + esc(q.trust.trustLevel) + '</span>' : '');
  } else return;
  tip.innerHTML = h; tip.hidden = false;
  const r = el.getBoundingClientRect(), w = tip.offsetWidth, th = tip.offsetHeight;
  let top = r.bottom + 6; if (top + th > window.innerHeight - 6) top = Math.max(6, r.top - th - 6);
  tip.style.left = Math.max(6, Math.min(r.left, window.innerWidth - w - 6)) + 'px';
  tip.style.top = top + 'px';
}
main.addEventListener('mouseover', e => { const el = e.target.closest('[data-k],[data-col],[data-row]'); if (el) { kbMode = false; showTipFor(el); } });
main.addEventListener('mouseleave', hideTip);
main.addEventListener('focusin', e => {
  const el = e.target.closest('[data-k],[data-col],[data-row],[data-req]'); if (!el) return;
  if (el.dataset.req) curReq = el.dataset.req;
  else if (el.dataset.k) cur = { col: el.dataset.k.split('.')[0], row: el.dataset.k.split('.')[1] };
  else if (el.dataset.col) cur = { col: el.dataset.col, row: null };
  else cur = { col: null, row: el.dataset.row };
  setRoving();
});
window.addEventListener('scroll', () => { if (!tip.hidden) hideTip(); }, { passive: true });

/* ---------- extract: copy and export ---------- */
function flash(msg) { toast.textContent = msg; toast.classList.add('on'); clearTimeout(flash.t); flash.t = setTimeout(() => toast.classList.remove('on'), 1600); }
function copy(text, msg) {
  const done = () => flash(msg), fallback = () => {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove(); flash(ok ? msg : 'Copy failed: select and copy the address bar instead');
  };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
}
const srcLines = srcs => srcs.map(s => '- [' + kindMeta(s.kind).label + '] ' + s.title + (s.url ? ' <' + s.url + '>' : '') + (s.quote ? '\n  > ' + s.quote : '') + (s.note ? '\n  Note: ' + s.note : '')).join('\n');
function factText(k) {
  const v = VIS[k.split('.')[0]], q = Q[k.split('.')[1]], c = V.cells[k], val = valueOf(q, c);
  return v.name + ' — ' + q.label + '\n' + q.question + '\n\n' + c.short + ' (' + fitMeta(c.fit).label + ')\n' + c.detail +
    (val ? '\n\nAnswer type: ' + val.label + '. ' + val.prose : '') + '\n\nSources:\n' + srcLines(c.sources) + '\n\n' + location.href;
}
function reqText(id) {
  const r = REQ[id];
  return r.label + ' (' + verdMeta(r.verdict).label + ')\nFPI today: ' + r.fpiState + '\nHow to close: ' + r.howToClose + '\n\nSources:\n' + srcLines(r.sources || []) + '\n\n' + location.href;
}
function exportCsv() {
  const q = s => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
  const srcCol = srcs => srcs.map(s => '[' + kindMeta(s.kind).label + '] ' + s.title + ' ' + (s.url || '') + (s.quote ? ' “' + s.quote + '”' : '')).join(' | ');
  let lines = [], name = 'visa-options-view.csv';
  if (S.v === 'options') {
    lines.push(['Option', 'Group', 'Block', 'Question', 'Short answer', 'Fit', 'Answer type', 'Detail', 'Source kinds', 'Sources']);
    lastView.rows.forEach(qq => lastView.cols.forEach(v => {
      const k = v.id + '.' + qq.id, c = V.cells[k]; if (!c || !lastView.match[k]) return;
      const val = valueOf(qq, c);
      lines.push([v.name, (GROUP[v.group] || {}).label, qq.block.label, qq.label, c.short, fitMeta(c.fit).label, val ? val.label : '', c.detail, kindWords(kindsOf(c.sources)), srcCol(c.sources)]);
    }));
  } else if (S.v === 'host') {
    name = 'fpi-host-view.csv';
    lines.push(['Requirement', 'Applies to', 'Verdict', 'FPI today', 'How to close', 'Source kinds', 'Sources']);
    lastView.rows.forEach(r => lines.push([r.label, reqScenarios(r).map(s => s.label).join(' | '), verdMeta(r.verdict).label, r.fpiState, r.howToClose, kindWords(reqKinds(r)), srcCol(r.sources || [])]));
  } else return;
  const blob = new Blob(['﻿' + lines.map(l => l.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  flash('Exported ' + (lines.length - 1) + ' rows to ' + name);
}

/* ---------- render ---------- */
function render() {
  const hadFocus = main.contains(document.activeElement);
  buildToolbar();
  let view = null;
  if (S.v === 'options') { view = optView(); renderOptions(view); }
  else if (S.v === 'host') { view = hostView(); renderHost(view); }
  else renderDefs();
  lastView = view;
  normCur();
  renderRail();
  syncChrome(view);
  tip.hidden = true;
  if (hadFocus || wantFocus) focusCur(wantScroll); else setRoving();
  wantFocus = wantScroll = false;
  measure();
}
function measure() {
  const sticky = getComputedStyle(toolbar).position === 'sticky' && toolbar.offsetHeight;
  document.documentElement.style.setProperty('--stick', (sticky ? toolbar.offsetHeight : 0) + 'px');
}
window.addEventListener('resize', measure);

/* ---------- actions ---------- */
function openDetail(d) {
  const t = d.slice(0, 2), id = d.slice(2);
  if (t === 'h:') { curReq = id; wantFocus = true; setState({ v: 'host', d: d }); return; }
  if (t === 'c:') cur = { col: id.split('.')[0], row: id.split('.')[1] };
  else if (t === 'r:') cur = { col: null, row: id };
  else if (t === 'v:') cur = { col: id, row: null };
  const patch = { v: 'options', d: d };
  wantFocus = true; wantScroll = S.v !== 'options';
  // make sure the opened item is not filtered out of the grid
  const vid = t === 'c:' ? id.split('.')[0] : t === 'v:' ? id : '', qid = t === 'c:' ? id.split('.')[1] : t === 'r:' ? id : '';
  if (vid && VIS[vid]) {
    if (S.g.length && S.g.indexOf(VIS[vid].group) < 0) patch.g = [];
    if (S.x.indexOf(vid) >= 0) patch.x = S.x.filter(x => x !== vid);
    if (S.nat && !natAllows(S.nat, VIS[vid])) patch.nat = '';
  }
  if (qid && Q[qid] && S.b.length && S.b.indexOf(Q[qid].block.id) < 0) patch.b = [];
  setState(patch);
}
function hideCol(id) {
  const C = lastView && S.v === 'options' ? lastView.cols.map(v => v.id) : [], i = C.indexOf(id);
  if (i < 0) return;
  if (C.length < 2) return flash('The last option stays in view');
  if (cur.col === id) cur.col = C[i + 1] || C[i - 1];
  setState({ x: S.x.concat([id]), d: S.d === 'v:' + id || S.d.indexOf('c:' + id + '.') === 0 ? '' : S.d });
}
function toggleDetail(d) { if (S.d === d) setState({ d: '' }); else openDetail(d); }
function resetAll() { cur = { row: null, col: null }; setState(Object.assign({}, DEF, { v: S.v, z: S.z })); }
function switchView(v) { if (v !== S.v) { hideTip(); setState({ v: v, d: '' }); window.scrollTo(0, 0); } }

document.addEventListener('click', e => {
  const t = e.target.closest('button,[data-k],[data-col],[data-row],[data-req]'); if (!t) return;
  const d = t.dataset;
  if (t.id === 'undo') { if (depth > 0) history.back(); return; }
  if (t.id === 'reset') return resetAll();
  if (t.id === 'copylink') return copy(location.href, 'Link to this view copied');
  if (t.id === 'csv') return exportCsv();
  if (d.tab) return switchView(d.tab);
  if (d.f) return setState({ [d.f]: toggleIn(S[d.f], d.v) });
  if ('z' in d) return setState({ z: d.z });
  if (d.clear) return d.clear === 'all' ? resetAll() : setState({ [d.clear]: DEF[d.clear] });
  if ('close' in d) return setState({ d: '' });
  if (d.pat) return setState({ pat: S.pat === d.pat ? '' : d.pat });
  if (d.open) return openDetail(d.open);
  if (d.src) return setState({ src: d.src });
  if (d.val) return setState(Object.assign({}, DEF, { z: S.z, val: d.val }));
  if (d.goto) { const p = d.goto.split('='); return setState(Object.assign({}, DEF, { z: S.z, [p[0]]: [p[1]] })); }
  if (d.jump) { const el = document.getElementById(d.jump); if (el) el.scrollIntoView({ block: 'start' }); return; }
  if (d.hide) return hideCol(d.hide);
  if (d.only) { const others = V.visas.map(v => v.id).filter(id => id !== d.only); return setState({ x: S.x.length === others.length && S.x.indexOf(d.only) < 0 ? [] : others }); }
  if (d.soloB) return setState({ b: S.b.length === 1 && S.b[0] === d.soloB ? [] : [d.soloB] });
  if (d.soloSc) return setState({ sc: S.sc.length === 1 && S.sc[0] === d.soloSc ? [] : [d.soloSc] });
  if (d.copyfact) return copy(factText(d.copyfact), 'Fact and sources copied');
  if (d.copyreq) return copy(reqText(d.copyreq), 'Requirement and sources copied');
  if (d.k) { wantFocus = true; return toggleDetail('c:' + d.k); }
  if (d.col) { wantFocus = true; return toggleDetail('v:' + d.col); }
  if (d.row) { wantFocus = true; return toggleDetail('r:' + d.row); }
  if (d.req) { wantFocus = true; curReq = d.req; return toggleDetail('h:' + d.req); }
});

let searchTimer = null;
toolbar.addEventListener('input', e => {
  if (e.target.id !== 'search') return;
  clearTimeout(searchTimer);
  const val = e.target.value;
  searchTimer = setTimeout(() => setState({ q: val.trim() }, { replace: true }), 140);
});
toolbar.addEventListener('change', e => { if (e.target.id === 'nat') setState({ nat: e.target.value }); });

document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const t = e.target, key = e.key;
  if (t.matches && t.matches('input,select,textarea')) {
    if (key === 'Escape' || (key === 'Enter' && t.id === 'search')) { t.blur(); if (key === 'Enter') { wantFocus = true; focusCur(false); } e.preventDefault(); }
    return;
  }
  const lower = key.length === 1 ? key.toLowerCase() : key;
  const onGrid = t.matches && t.matches('[data-k],[data-col],[data-row],[data-req]');
  const done = () => e.preventDefault();
  switch (key) {
    case 'ArrowUp': move(-1, 0); return done();
    case 'ArrowDown': move(1, 0); return done();
    case 'ArrowLeft': move(0, -1); return done();
    case 'ArrowRight': move(0, 1); return done();
    case 'Home': if (onGrid) { move(0, 0, 'home'); return done(); } return;
    case 'End': if (onGrid) { move(0, 0, 'end'); return done(); } return;
    case 'Enter': case ' ':
      if (!onGrid) return;
      wantFocus = true;
      if (S.v === 'host') openDetail('h:' + t.dataset.req); else openDetail(curDetail());
      return done();
    case 'Escape':
      if (!tip.hidden) hideTip();
      if (S.d) { wantFocus = main.contains(t); setState({ d: '' }); } else if (S.pat) setState({ pat: '' });
      return done();
    case 'Backspace': if (depth > 0) history.back(); return done();
    case '/': { const sb = $('#search'); if (sb) { sb.focus(); sb.select(); done(); } return; }
    case '[': case ']': {
      const i = VIEWS.findIndex(v => v.id === S.v), n = (i + (key === ']' ? 1 : VIEWS.length - 1)) % VIEWS.length;
      switchView(VIEWS[n].id); return done();
    }
    case '0': resetAll(); return done();
  }
  if (S.v === 'defs' || key.length !== 1) return;
  if (lower === 't') { setState({ z: S.z === 'a' ? '' : 'a' }); return done(); }
  const kind = KINDS.find(k => kindMeta(k).key === lower);
  if (kind) { setState({ k: toggleIn(S.k, kind) }); return done(); }
  if (S.v === 'options') {
    const gi = GROUP_KEYS.indexOf(lower);
    if (gi >= 0 && V.groups[gi]) { setState({ g: toggleIn(S.g, V.groups[gi].id) }); return done(); }
    const fit = ['good', 'limited', 'blocked'].find(f => fitMeta(f).key === lower);
    if (fit) { setState({ fit: toggleIn(S.fit, fit) }); return done(); }
    if (/^[1-9]$/.test(key) && V.blocks[+key - 1]) { setState({ b: toggleIn(S.b, V.blocks[+key - 1].id) }); return done(); }
    if (lower === 'f' && cur.col) { hideCol(cur.col); return done(); }
  } else if (S.v === 'host') {
    const si = SC_KEYS.indexOf(lower);
    if (si >= 0 && H.scenarios[si]) { setState({ sc: toggleIn(S.sc, H.scenarios[si].id) }); return done(); }
    const ver = VERDICTS.find(v => verdMeta(v).key === lower);
    if (ver) { setState({ ver: toggleIn(S.ver, ver) }); return done(); }
  }
});

buildChrome();
render();
if (window.ResizeObserver) new ResizeObserver(measure).observe(toolbar);
})();
