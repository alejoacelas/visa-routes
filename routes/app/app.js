// Interface for the routes decision tool. What each element is for is in ../DESIGN.md.
// Saved page text is shown as text only, never as markup.

import { bandOf, loadModel, evaluate, analyse, mixShares } from '../engine.js';
import { example, exampleTitle } from '../example.js';
import { locate } from './locate.js';
import { refusalRates, applicantScenario, applyApplicantScenario } from '../b-applicants.js';
import { readable } from './reader.js';

const STORE = 'visa-routes.v2';
const STORE_V1 = 'visa-routes.v1'; // answers saved before the questions were reshaped; read once and converted
const VIEWS = ['questions', 'routes', 'blockers'];
const $ = (sel, el = document) => el.querySelector(sel);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false && kid !== '') el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return el;
}
const kbd = (t) => h('kbd', null, t);
// A term with a short definition, shown on hover or keyboard focus. Used sparingly, for terms that need one.
const tip = (text, ...kids) => h('span', { class: 'tip', tabindex: '0', 'data-tip': text }, ...kids);

// ---------- model ----------

const [premisesJson, routesJson, sourcesJson, historicalPlacements, hostPrecedents] = await Promise.all(
  ['../data/premises.json', '../data/routes.json', '../data/sources.json', '../sevis/sponsor-evidence.json', '../sevis/hosts/sponsor-precedents.json']
    .map(path => fetch(new URL(path, import.meta.url)).then(response => response.json())),
);
const rates = refusalRates(await fetch(new URL('../data/fy2025-b-refusals.csv', import.meta.url)).then(r => r.text()));
let applicantText = '';
let bondPercent = '';
let specialistProgram = '';
function setApplicants(text, bond, program = specialistProgram) {
  const scenario = applicantScenario(text, bond, rates);
  model = loadModel(premisesJson, routesJson, { specialistProgram: program });
  specialistProgram = program;
  applyApplicantScenario(model, scenario);
  applicantText = text;
  bondPercent = bond;
}
let model = loadModel(premisesJson, routesJson);
const P = Object.fromEntries(model.premises.map((p) => [p.id, p]));
// Shares of participants are asked as rough levels, not percentages. Each level stands for one share (premises.json).
const LEVELS = premisesJson.levels;
// The level for a level id, or the level nearest to a share given as a number.
const levelOf = (x) => (typeof x === 'number' ? LEVELS.reduce((best, l) => (Math.abs(l.share - x) < Math.abs(best.share - x) ? l : best)) : LEVELS.find((l) => l.id === x));
for (const p of model.premises) if (p.type === 'fraction') p.values = LEVELS;
// What one option stands for as an answer. On the mix question an option is one group, taken alone.
const optVal = (p, o) => (p.type === 'mix' ? { [o.id]: true } : o.id);
const DEF = Object.fromEntries(model.routes.map((r) => [r.id, r]));
const SRC = sourcesJson.sources;
const GROUP = Object.fromEntries(premisesJson.groups.map((g) => [g.id, g.label]));

// Fixed order for the board and the strips: by kind of route, named sponsors before whole categories.
const ORDER = routesJson.groups.flatMap((g) => {
  const rs = model.routes.filter((r) => r.group === g.id);
  return [...rs.filter((r) => r.kind === 'sponsor'), ...rs.filter((r) => r.kind !== 'sponsor')];
});
const TOP_SCORE = analyse(model, {}).questions[0].score;

// ---------- state ----------

const state = {
  marks: null,      // answers ticked as possible on the current question, or null before the card is drawn
  answers: {},      // premise id -> value, 'unknown', or { part: value | 'unknown' }
  order: [],        // premise ids in the order they were answered
  current: null,    // the question in the card; null when none is left
  view: 'questions',
  hi: -1,           // highlighted option, previewed on the board
  hiKeys: false,    // the highlight was set with the arrow keys, so digits type an exact number into that row
  preview: null,    // answers to preview, or null
  def: false,       // definition open
  mix: null,        // groups ticked on the mix question: { groupId: true | level id }, or null before the card is drawn
  open: new Set(),  // opened route ids
  last: null,       // { label, before } for the change shown since the last answer
  allQ: false,      // whole queue shown
  sel: null,        // id of the selected route in the routes view
  selOpen: false,   // on a narrow screen: whether the selected row's detail is open
  selB: null,       // premise of the selected row in the blockers view
  selBi: 0,         // and its position, used when that answer is no longer listed
  back: null,       // { view, label }: the view a question was opened from, so the card can offer the way back
  undos: [],        // what the answers were before each change, most recent last
};
let A;       // analysis of the stored answers
let R;       // route id -> scored route
let openQs;  // unanswered questions, most informative first

function recompute() {
  A = analyse(model, state.answers);
  R = new Map(A.routes.map((r) => [r.id, r]));
  openQs = A.questions.filter((q) => state.answers[q.premise] === undefined);
}
const snapshot = () => new Map(A.routes.map((r) => [r.id, { ev: r.expectedValue, blocked: r.blocked }]));

function save() {
  try { localStorage.setItem(STORE, JSON.stringify({ answers: state.answers, order: state.order, current: state.current, applicantText, bondPercent, specialistProgram })); } catch { /* storage unavailable */ }
}
// Answers saved under the first version of the questions, converted to the current ones. What changed:
// staff and host pay became choices of a range; "no US site" and "less than 60% of time on site" became
// one answer; shares became levels; outside funding is asked as self-funding; government funding and the
// Skills List became the two-year home rule; nationality became the groups expected. An answer that has
// no counterpart (students and new graduates) is left out.
function migrateV1(old) {
  const a = old.answers || {};
  const out = {};
  const each = (v, f) => { if (v === 'unknown') return v; if (Array.isArray(v)) { const l = [...new Set(v.map(f).filter((x) => x !== undefined))]; return l.length > 1 ? l : l[0]; } return f(v); };
  const level = (x) => (typeof x === 'number' ? levelOf(Math.min(1, Math.max(0, x))).id : x);
  const num = (x) => (typeof x === 'number' ? x : undefined);
  const rename = { outsideFunding: 'selfFunded', govFunded: 'homeRule' };
  for (const [id, v] of Object.entries(a)) {
    if (v === undefined || v === null) continue;
    if (id === 'hostStaff') out.hostStaff = each(v, (x) => (typeof x === 'number' ? (x < 1 ? 'zero' : x < 5 ? '1to4' : '5plus') : { '5to24': '5plus', '25plus': '5plus' }[x] || x));
    else if (id === 'hostPay') out.hostPay = each(v, (x) => (typeof x === 'number' ? (x < 1 ? 'zero' : x < 60000 ? 'under60k' : x < 100000 ? '60to100k' : '100kplus') : x));
    else if (id === 'hostForm') out.hostForm = each(v, (x) => (x === 'academicOrGov' ? 'nonprofitDetermined' : x));
    else if (id === 'hostWorkplace') { if (out.hostWorkplace !== 'remote') out.hostWorkplace = each(v, (x) => (x === 'none' ? 'remote' : x)); }
    else if (id === 'inPerson') { if (v === 'under60' || (typeof v === 'number' && v < 60)) out.hostWorkplace = 'remote'; }
    else if (id === 'outsideFunding') out.selfFunded = each(v, (x) => (typeof x === 'number' ? level(1 - x) : undefined));
    else if (id === 'govFunded') { if (v === 'unknown') out.homeRule = out.homeRule || v; else out.homeRule = level(Math.min(1, (Array.isArray(v) ? v.reduce((t, x) => t + x, 0) / v.length : v) + (num(a.nationality && a.nationality.skillsList) || 0))); }
    else if (id === 'earlyCareer') continue;
    else if (id === 'nationality') {
      if (v === 'unknown') { out.nationality = v; continue; }
      const n = (k) => num(v[k]) || 0;
      const shares = { vwpOther: Math.max(0, n('vwp') - n('e3') - n('h1b1')), e3: n('e3'), h1b1: n('h1b1'), tn: n('tn'), bondOnly: n('bondOnly'), banPartial: n('banPartial'), banFull: n('banFull') };
      const mix = {};
      for (const [g, x] of Object.entries(shares)) if (x > 0) mix[g] = levelOf(x).share > 0 ? levelOf(x).id : 'few';
      if (Object.keys(v).some((k) => typeof v[k] === 'number')) { mix.other = true; out.nationality = mix; }
      if (out.homeRule === undefined && num(v.skillsList) !== undefined && a.govFunded === undefined) out.homeRule = level(v.skillsList);
    } else if (P[id] && P[id].type === 'fraction') out[id] = each(v, level);
    else out[id] = v;
  }
  const order = [...new Set((old.order || []).map((id) => rename[id] || id))].filter((id) => out[id] !== undefined);
  return { answers: out, order, current: rename[old.current] || old.current };
}

// Restores the saved answers. An answer that no longer fits the questions (the model changed)
// is dropped, and the board says how many were.
function load() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (!saved) { const old = JSON.parse(localStorage.getItem(STORE_V1) || 'null'); if (old) saved = migrateV1(old); }
  } catch { /* unreadable: start empty */ }
  const answers = {};
  let dropped = 0;
  for (const [id, value] of Object.entries((saved && saved.answers) || {})) {
    try { if (!P[id]) throw new Error('unknown premise'); evaluate(model, { [id]: value }); answers[id] = value; } catch { dropped++; }
  }
  try { setApplicants(saved?.applicantText || '', saved?.bondPercent || '', saved?.specialistProgram || ''); } catch { dropped++; }
  state.answers = answers;
  state.order = ((saved && saved.order) || []).filter((id) => answers[id] !== undefined);
  for (const id of Object.keys(answers)) if (!state.order.includes(id)) state.order.push(id);
  recompute();
  const first = openQs.length ? openQs[0].premise : null;
  state.current = saved && P[saved.current] ? saved.current : first;
  if (dropped) state.last = { label: `${plural(dropped, 'saved answer')} no longer fit the questions and ${dropped === 1 ? 'was' : 'were'} dropped`, before: null };
}

// ---------- formatting ----------

const pct0 = (x) => `${Math.round(x * 100)}%`;
const pct1 = (x) => `${(x * 100).toFixed(1)}%`;
const pts = (d) => `${d > 0 ? '+' : '−'}${Math.abs(d * 100).toFixed(1)}`;
const usd = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
const months = (n) => (n >= 24 && n % 12 === 0 ? `${n / 12} years` : `${n} months`);
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const UNIT = {
  'full-time employees': (n) => plural(n, 'employee'),
  years: (n) => plural(n, 'year'),
  'USD per year': (n) => `${usd(n)} a year`,
  'USD per participant': (n) => usd(n),
  months: (n) => plural(n, 'month'),
  'percent of programme time': (n) => `${n}%`,
};


// The answer to a premise in a few words. `a` defaults to the stored answer.
function answerText(p, a = state.answers[p.id]) {
  if (a === undefined) return 'not answered';
  if (a === 'unknown') return 'Skipped';
  if (Array.isArray(a)) return a.map((x) => answerText(p, x)).join(' or ');
  if (p.type === 'fraction') return levelOf(a).label;
  if (p.type === 'threshold') {
    if (typeof a === 'number') return UNIT[p.unit](a);
    const b = p.bands.find((x) => x.id === a);
    return b.short || b.label;
  }
  if (p.type === 'mix') return p.groups.filter((g) => g.id in a).map((g) => (a[g.id] === true ? g.short : `${g.short} (${levelOf(a[g.id]).short})`)).join(', ');
  const v = p.values.find((x) => x.id === a);
  return v.short || v.label;
}
// A variable is a premise or one part of the mix premise ("nationality.vwp"), whose share is derived from the groups ticked.
function variable(id, answers = state.answers) {
  const [pid, partId] = id.split('.');
  const p = P[pid];
  if (!partId) return { p, short: p.short, text: answerText(p, answers[pid]), answered: answers[pid] !== undefined && answers[pid] !== 'unknown' };
  const part = p.parts.find((x) => x.id === partId);
  const known = answers[pid] !== undefined && answers[pid] !== 'unknown';
  return { p, part, short: part.short, text: known ? pct0(mixShares(model, pid, answers[pid]).parts[partId]) : `assumed ${pct0(model.vars[id].mean)}`, answered: known };
}
const said = (id, answers) => { const v = variable(id, answers); return `${v.short}: ${v.text}`; };
const BASIS = { law: 'law', guidance: 'guidance', sponsor: 'sponsor rule', practitioner: 'practice', reading: 'our reading', judgment: 'judgment', decision: 'budget' };
const tag = (basis, hard) => h('span', { class: `tag${hard ? ' hard' : ''}` }, BASIS[basis] || basis);

// ---------- effects of an answer ----------

function effectOf(answers, base = R) {
  const by = new Map(evaluate(model, answers).routes.map((r) => [r.id, r]));
  return { by, ...compare(base, by) };
}
function compare(before, after) {
  const out = { removed: [], back: [], up: 0, down: 0, net: 0 };
  for (const def of ORDER) {
    const o = before.get(def.id);
    const n = after.get(def.id);
    const d = (n.expectedValue ?? n.ev) - (o.expectedValue ?? o.ev);
    out.net += d;
    if (n.blocked && !o.blocked) out.removed.push(def.id);
    else if (!n.blocked && o.blocked) out.back.push(def.id);
    else if (d > 5e-4) out.up++;
    else if (d < -5e-4) out.down++;
  }
  return out;
}
const changeText = (c) => [
  c.removed.length && `${c.removed.length} removed`, c.back.length && `${c.back.length} back`,
  c.down && `${c.down} lower`, c.up && `${c.up} higher`,
].filter(Boolean).join(' · ') || 'no route changes';

// The routes whose expected value depends on where in the band the exact number falls.
function exactMatters(p, bandId) {
  const b = p.bands.find((x) => x.id === bandId);
  const cuts = new Set();
  for (const r of model.routes) for (const v of r.variants) {
    for (const rule of v.rules) if (rule.premise === p.id && rule.when) [rule.when.lt, rule.when.gte].forEach((c) => c !== undefined && cuts.add(c));
    if (v.stayPremise === p.id) cuts.add(v.maxStayMonths);
  }
  const step = p.exact.integer ? 1 : 0.01;
  const edges = [b.lo, ...[...cuts].filter((c) => c > b.lo && c < b.hi).sort((x, y) => x - y), b.hi];
  const points = new Set([b.lo, b.hi - step]);
  for (let i = 0; i < edges.length - 1; i++) points.add(p.exact.integer ? Math.floor((edges[i] + edges[i + 1] - step) / 2) : (edges[i] + edges[i + 1]) / 2);
  const seen = new Map();
  for (const x of points) {
    if (!(x >= b.lo && x < b.hi)) continue;
    for (const r of evaluate(model, { ...state.answers, [p.id]: x }).routes) {
      const s = seen.get(r.id) || { lo: Infinity, hi: -Infinity };
      s.lo = Math.min(s.lo, r.expectedValue); s.hi = Math.max(s.hi, r.expectedValue);
      seen.set(r.id, s);
    }
  }
  return ORDER.filter((def) => { const s = seen.get(def.id); return s && s.hi - s.lo > 5e-4; }).map((def) => def.id);
}

// ---------- sources ----------

// Footnotes. Prose carries a small number after each statement, linking to the source and quote
// that support it. Numbers are per panel: a source keeps its number wherever the panel cites it.
let fnNumbers = new Map();
const newNotes = () => { fnNumbers = new Map(); };
function fnMark(id) {
  if (id === '?') return h('span', { class: 'fn none', tabindex: '0', 'data-tip': 'No source is attached to this statement yet.' }, 'no source');
  if (!SRC[id]) return null;
  if (!fnNumbers.has(id)) fnNumbers.set(id, fnNumbers.size + 1);
  // e.detail is 0 when the number was activated with the keyboard
  return h('button', { class: 'fn', 'data-tip': SRC[id].title, 'aria-label': `Source ${fnNumbers.get(id)}: ${SRC[id].title}`, onclick: (e) => { e.stopPropagation(); hideTip(); toggleSource(id, e.currentTarget, e.detail === 0); if (e.detail > 0 && drawer.hidden) e.currentTarget.blur(); } }, String(fnNumbers.get(id)));
}
const marks = (ids) => (ids || []).map(fnMark);
// Where the statement that ends at `end` starts. The data records where each source's statement
// ends, not where it starts, so the start is taken to be the last sentence end or semicolon since
// the previous footnote (`from`). Spaces and punctuation before it stay outside.
function statementStart(text, from, end) {
  const seg = text.slice(from, end);
  let at = 0;
  const re = /(?:[.!?]["”’)]*|;)\s+/g;
  for (let m; (m = re.exec(seg));) at = m.index + m[0].length;
  return from + at + /^[\s,;:.]*/.exec(seg.slice(at))[0].length;
}
// The text from `from` to `to`, with the marks that fall inside it. Each statement that carries
// marks is wrapped (`.st`), so that it can be highlighted while its source is open.
function prose(text, cites, from = 0, to = text ? text.length : 0, cap = false) {
  if (!text) return null;
  const out = [];
  let at = from;
  const up = (s, first) => (cap && first && s ? s[0].toUpperCase() + s.slice(1) : s);
  for (const [off, ids] of cites || []) {
    if (off <= from || off > to) continue;
    const start = statementStart(text, at, off);
    const first = !out.length && start === at;
    if (start > at) out.push(up(text.slice(at, start), !out.length));
    // the number stays on the line of the word it follows
    const seg = text.slice(start, off);
    const sp = seg.lastIndexOf(' ') + 1;
    out.push(h('span', { class: 'st' }, up(seg.slice(0, sp), first), h('span', { class: 'nb' }, up(seg.slice(sp), first && sp === 0), marks(ids))));
    at = off;
  }
  if (at < to) out.push(up(text.slice(at, to), !out.length));
  return out;
}
const cited = (o, field) => prose(o[field], o.cites && o.cites[field]);
// A text followed by one number, which stays on the line of the last word.
function withMark(text, id) {
  const sp = text.lastIndexOf(' ') + 1;
  return [text.slice(0, sp), h('span', { class: 'nb' }, text.slice(sp), fnMark(id))];
}
// Sources of an entry that has no prose of its own follow its label, and the label is the statement.
const lone = (o, ...label) => (o.cites || !(o.sources || []).length ? h('span', null, label) : h('span', { class: 'st' }, label, marks(o.sources)));

// The source drawer. It opens beside the column that holds the clicked number, on the side away
// from it, so it never covers the number or the statement. On a narrow screen there is one column:
// the drawer is a sheet over the lower part of the screen and the page scrolls the statement into
// the part left above it.
const drawer = $('#drawer');
const narrow = matchMedia('(max-width: 920px)');
const DRAWER_MAX = 720; // widest the drawer gets, in px
const DRAWER_GAP = 12;  // space left between the drawer and the column it sits beside
let drawerChip = null;  // the footnote number the drawer was opened from
let drawerSt = null;    // the statement that number follows, highlighted while the drawer is open
let drawerKeys = false; // opened with the keyboard, so closing gives the focus back to the number
let drawerLoad = 0;
const KIND = { law: 'Law', guidance: 'Government guidance', sponsor: 'Sponsor page', practitioner: 'Practitioner source', unverified: 'Unverified', reading: 'Our reading' };

function citeFrom(chip) {
  if (drawerChip) drawerChip.classList.remove('on');
  if (drawerSt) drawerSt.classList.remove('cited');
  drawerChip = chip || null;
  drawerSt = chip ? chip.closest('.st') : null;
  if (drawerChip) drawerChip.classList.add('on');
  if (drawerSt) drawerSt.classList.add('cited');
}
function placeDrawer() {
  const pane = drawerChip && drawerChip.closest('.board, .pdetail, .card');
  const s = drawer.style;
  const sheet = narrow.matches || !pane;
  document.body.classList.toggle('sheet', sheet);
  if (sheet) { drawer.dataset.side = 'bottom'; s.left = s.width = ''; return; }
  const r = pane.getBoundingClientRect();
  const left = r.left + r.width / 2 > innerWidth / 2; // the column is on the right, so the drawer goes left
  const room = left ? r.left - DRAWER_GAP : innerWidth - r.right - DRAWER_GAP;
  const width = Math.max(320, Math.min(DRAWER_MAX, room));
  drawer.dataset.side = left ? 'left' : 'right';
  drawer.classList.toggle('float', room > width); // it no longer reaches the edge of the window
  s.width = `${width}px`;
  s.left = `${left ? Math.max(0, room - width) : Math.min(innerWidth - width, r.right + DRAWER_GAP)}px`;
}
// Under a sheet, scrolls the page so that the statement sits between the header and the sheet.
function revealCited() {
  if (drawer.dataset.side !== 'bottom' || !drawerChip) return;
  const top = $('header').getBoundingClientRect().bottom + 10;
  const bottom = drawer.getBoundingClientRect().top - 20;
  const st = (drawerSt || drawerChip).getBoundingClientRect();
  const chip = drawerChip.getBoundingClientRect();
  // the number ends its statement: show the end, and the start too when the whole statement fits
  const dy = st.bottom - st.top > bottom - top ? chip.bottom - bottom : st.bottom > bottom ? st.bottom - bottom : st.top < top ? st.top - top : 0;
  if (Math.abs(dy) > 1) window.scrollBy({ top: dy, behavior: calm.matches ? 'auto' : 'smooth' });
}
function toggleSource(id, chip, byKeys) {
  if (!drawer.hidden && chip === drawerChip) closeSource(); else openSource(id, chip, byKeys);
}
async function openSource(id, chip, byKeys = false) {
  const s = SRC[id];
  const load = ++drawerLoad;
  citeFrom(chip);
  drawerKeys = byKeys;
  const body = h('div', { class: 'pb', tabindex: '-1' }, s.localFile ? 'Loading the saved copy…' : '');
  drawer.replaceChildren(
    h('div', { class: 'ph' },
      h('button', { class: 'x', onclick: () => closeSource() }, 'Close', kbd('esc')),
      h('div', { class: 't' }, s.title),
      h('div', { class: 'm' }, h('span', { class: 'tag' }, s.localFileIs === 'summary' ? 'Our notes on the sponsor' : KIND[s.kind] || s.kind), h('span', null, `checked ${s.checked}`), h('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.url)),
      s.quote && h('blockquote', { class: 'q' }, s.quote),
      s.claim && h('p', { class: 'claim' }, s.claim),
      s.note && h('p', { class: 'claim' }, s.note),
    ),
    h('div', { class: 'rawh' }, !s.localFile ? 'No saved copy: follow the link'
      : s.localFileIs === 'summary' ? ['Our summary', h('span', null, 'The quote is from our notes on this sponsor’s pages; no saved page contains it.')]
        : ['Saved copy', h('span', null, s.localFile)]),
    body,
  );
  placeDrawer();
  drawer.hidden = false;
  renderKeys();
  revealCited();
  // The keys now belong to the drawer: arrows, space and page keys scroll the saved copy.
  body.focus({ preventScroll: true });
  if (!s.localFile) return;
  let text;
  try {
    const res = await fetch(new URL(`../../${s.localFile}`, import.meta.url));
    if (!res.ok) throw new Error(res.status);
    text = await res.text();
  } catch {
    if (load === drawerLoad) body.textContent = 'The saved copy could not be loaded. Serve the project folder (one level above routes/) so that it is reachable.';
    return;
  }
  if (load !== drawerLoad) return; // another source was opened, or the drawer closed, meanwhile
  const { node, first } = readable(text, locate(text, s.quote) || []);
  body.replaceChildren(node);
  if (first) body.scrollTop = Math.max(0, first.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 90);
}
// `refocus` is false when a pointer closed the drawer: the focus then goes back to the page, not the number.
function closeSource(refocus = true) {
  if (drawer.hidden) return;
  const chip = drawerChip;
  drawerLoad++;
  drawer.hidden = true;
  document.body.classList.remove('sheet');
  citeFrom(null);
  renderKeys();
  if (refocus && drawerKeys && chip && chip.isConnected) chip.focus({ preventScroll: true });
}
addEventListener('resize', () => { if (!drawer.hidden) { placeDrawer(); revealCited(); } });
// The header wraps onto two lines on a narrow screen. Everything pinned under it (the board, the
// selected route, the drawer, the scroll offset) follows its real height.
new ResizeObserver(() => document.documentElement.style.setProperty('--head', `${$('header').offsetHeight}px`)).observe($('header'));

// ---------- strips ----------

const alpha = (ev) => (0.16 + 0.84 * Math.min(1, Math.sqrt(ev / 0.3))).toFixed(2);
// `shade` replaces the true shading. The answer strips of one question pass a stretched one,
// so the gap between answers shows; the header strip and the board keep true values.
function strip(by, base, shade = alpha) {
  // Sorted best to worst, removed routes last, so strips compare at a glance across answers.
  const sorted = ORDER.slice().sort((x, y) => {
    const a = by.get(x.id), b = by.get(y.id);
    return (a.blocked - b.blocked) || (b.expectedValue - a.expectedValue);
  });
  let firstOut = true;
  return h('span', { class: 'strip' }, sorted.map((def) => {
    const r = by.get(def.id);
    const gap = r.blocked && firstOut && sorted[0] !== def; if (r.blocked) firstOut = false;
    const cls = [gap && 'g', r.blocked && 'out', r.blocked && base && !base.get(def.id).blocked && 'new'].filter(Boolean).join(' ');
    return h('i', { class: cls, style: r.blocked ? null : `--a:${shade(r.expectedValue)}`, title: `${def.short}: ${r.blocked ? 'removed' : pct1(r.expectedValue)}` });
  }));
}

// ---------- header ----------

function renderHeader() {
  const openCount = A.routes.filter((r) => !r.blocked).length;
  const tabs = [
    ['questions', 'Questions', `${state.order.length}/${model.premises.length}`, 'Q'],
    ['routes', 'Routes', `${openCount} open`, 'R'],
    ['blockers', 'Blockers', `${A.routes.length - openCount} removed`, 'B'],
  ];
  $('#tabs').replaceChildren(...tabs.map(([id, name, n, key]) => h('button', { role: 'tab', 'aria-selected': String(state.view === id), id: `tab-${id}`, 'data-fk': `tab-${id}`, onclick: () => go(id) }, name, h('span', { class: 'n' }, n), kbd(key))));
  $('#space').replaceChildren(strip(R));
  $('#asof').textContent = `as of ${new Date(`${routesJson.meta.checked}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · not legal advice`;
}

function renderKeys() {
  const k = (keys, what) => h('span', null, ...[].concat(keys).map((x) => [kbd(x), ' ']), what);
  let items;
  $('#keys').hidden = !drawer.hidden; // the drawer shows its own key
  if (state.view === 'questions') {
    const m = mode();
    items = [
      m === 'options' && k('1–9', 'answer'), m === 'options' && k('⇧1–9', 'tick several'),
      m === 'options' && k(['↑', '↓'], shownOf(P[state.current]).exact ? 'preview, then type an exact number where a range offers it' : 'preview on the board'),
      m === 'mix' && k('1–8', 'tick a group'), m === 'mix' && k(['↑', '↓'], 'move'), m === 'mix' && k('X', 'tick'), m === 'mix' && k('A', 'how many'),
      k('⏎', m === 'done' ? 'see the routes' : 'confirm, next question'), m !== 'done' && k('space', isStated(state.answers[state.current]) ? 'clear this answer' : 'skip for now'),
      k(['←', '→'], 'other questions'), m !== 'done' && k('D', 'definition'), k('⌘⏎', 'routes'),
    ];
  } else if (state.view === 'routes') items = [k(['↑', '↓'], 'select a route'), k('Q', 'questions'), k('B', 'blockers')];
  else items = [k(['↑', '↓'], 'select'), k('⏎', 'open that question'), k('Q', 'questions'), k('R', 'routes')];
  $('#keys').replaceChildren(...items.filter(Boolean));
}

// ---------- route detail: the chain behind a route's numbers ----------

function premiseLink(id, answers) {
  const v = variable(id, answers);
  return h('button', { class: `pr${v.answered ? '' : ' open-p'}`, title: 'Open this question', onclick: (e) => { e.stopPropagation(); ask(v.p.id, v.part && v.part.id); } }, `${v.short}: ${v.text}`);
}
// `quoted` is a rule or term whose quote is shown, with the number of the source it is from.
function step(f, what, why, quoted, cls = '') {
  return h('div', { class: `step ${cls}` },
    h('span', { class: `f${f === '×0' ? ' zero' : ''}` }, f), h('span', { class: 'what' }, what),
    why && h('div', { class: 'why' }, why), quoted && quoted.quote && h('blockquote', { class: 'st' }, quoted.quoteSource ? withMark(quoted.quote, quoted.quoteSource) : quoted.quote));
}
const costWhy = (rule, cost) => [rule.reason, ' ', cited(cost, 'parts')];
const times = (x) => (x <= 1e-12 ? '×0' : `×${x.toFixed(2)}`);

function applicantForm() {
  const text = h('textarea', { rows: 3, placeholder: '1 INDIA\n1 KENYA', 'aria-label': 'New B applicants by nationality' }, applicantText);
  const bond = h('input', { type: 'number', min: '0', max: '100', step: 'any', 'aria-label': 'Bond-country applicants unable to proceed (%)', value: bondPercent });
  const status = h('p', { role: 'alert' });
  const form = h('form', { class: 'chain', onkeydown: e => e.stopPropagation(), onsubmit: e => {
    e.preventDefault();
    try { setApplicants(text.value, bond.value); } catch (error) { status.textContent = error.message; return; }
    state.last = { label: 'B applicant assumptions updated', before: snapshot() };
    recompute(); render();
  } }, h('h4', null, 'New B visa applicants'),
    h('p', null, 'Count people who still need and will apply for a new visa after restrictions. Use one count and nationality per line. Leave blank to use the worldwide FY2024 estimate.'),
    text, h('p', null, h('a', { href: '../data/fy2025-b-refusals.csv', target: '_blank' }, 'Reporting names and FY2025 rates'), ' · ',
      h('a', { href: 'https://travel.state.gov/content/dam/visas/Statistics/Non-Immigrant-Statistics/RefusalRates/FY25.pdf', target: '_blank' }, 'State Department source')),
    h('label', null, 'Percent of the bond-only group who cannot proceed because of a required bond ', bond),
    h('p', null, 'Leave blank if unknown. The score then assumes everyone in the bond-only group can proceed.'),
    h('button', { type: 'submit' }, 'Apply applicant assumptions'), status);
  return form;
}

function placementHistory(r) {
  const categories = historicalPlacements.sponsors[r.id];
  if (!categories) return null;
  const counts = Object.entries(categories).map(([category, data]) =>
    h('div', null, model.categories[category].label, ' · ', plural(data.records, 'placement'),
      ' at ', plural(data.sites, 'recorded site')));
  return h('div', { class: 'chain' },
    h('h4', null, `Observed placements in FY${historicalPlacements.fiscalYear}`),
    ...(counts.length ? counts : [h('div', null, 'No matching placement in this extract.')]),
    r.id === 'iaa' && h('p', null, 'One recorded Research Scholar site was Cub Creek Foundation, a nonprofit ceramics residency with dedicated studios and on-site housing. ',
      h('a', { href: 'https://www.hood.edu/news/cub-creek-foundation-ceramics-exhibit', target: '_blank', rel: 'noopener' }, 'Host description')),
    r.id === 'iie' && h('p', null, 'Two Research Scholar records name Genentech as the primary site.'),
    h('p', { class: 'mute' }, 'Historical Research Scholar and Specialist records with a recorded visa, entry and site. The extract omits unsuccessful enquiries and applications. ',
      h('a', { href: 'https://github.com/Institute-for-Progress/OPT-observatory', target: '_blank', rel: 'noopener' }, 'SEVIS data and documentation')),
    outsideHosts(r));
}

// What twenty years of placement records show about this sponsor and hosts other than itself:
// how many it placed with, and the small or newly recognised nonprofits among them.
function outsideHosts(r) {
  const p = hostPrecedents.sponsors[r.id];
  if (!p) return null;
  return h('div', null,
    h('h4', null, `Outside hosts, ${hostPrecedents.years}`),
    h('div', null, p.hosts
      ? `${plural(p.hosts, 'outside host')} for Research Scholars and Specialists, ${plural(p.placements, 'placement')}.`
      : 'No Research Scholar or Specialist placed with an outside host.'),
    p.scholarSince && h('div', null, `It has offered these categories only since ${p.scholarSince}, so the records cannot show how it treats a host.`),
    p.precedents.length > 0 && h('p', null, 'Small or newly recognised nonprofits among them:'),
    ...p.precedents.map(x => h('div', null, h('b', null, x.host), ` (${x.place}) · ${x.category}, ${x.years} · ${x.evidence}`)),
    p.hosts > 0 && !p.precedents.length && h('div', null, 'None of those matched to an IRS record was a small or newly recognised nonprofit.'),
    h('p', { class: 'mute' }, hostPrecedents.scope, ' ',
      h('a', { href: '../sevis/hosts/FINDINGS.md', target: '_blank' }, 'How the hosts were identified')));
}

function routeDetail(r, fresh = true) {
  if (fresh) newNotes();
  const def = DEF[r.id];
  const cat = model.categories[r.category];
  const cost = def.perVisaCost || cat.perVisaCost;
  const out = h('div', { class: 'det' });

  const history = placementHistory(r);
  if (r.blocked) {
    const rules = new Map();
    for (const b of r.blockedBy) {
      const key = b.rule;
      if (!rules.has(key)) rules.set(key, { ...b, premises: [] });
      if (!rules.get(key).premises.includes(b.premise)) rules.get(key).premises.push(b.premise);
    }
    out.append(h('div', { class: 'chain' },
      h('h4', null, 'Removed by'),
      [...rules.values()].map((b) => {
        const isCost = b.rule === 'cost';
        const c = DEF[r.id].perVisaCost || model.categories[b.category].perVisaCost;
        return step('×0',
          [b.premises.map((id) => premiseLink(id)), tag(b.basis || (isCost ? 'decision' : 'law'), true), def.categories.length > 1 && h('span', { class: 'mute' }, `as ${model.categories[b.category].label}`)],
          isCost ? costWhy(b, c) : cited(b, 'reason'), b);
      })));
    if (history) out.append(history);
    if (r.id === 'b1b2') out.append(applicantForm());
    return out;
  }

  out.append(h('div', { class: 'facts' },
    def.kind === 'sponsor' && h('span', null, `as ${r.categoryLabel}`),
    h('span', null, `up to ${months(r.maxStayMonths)}`),
    h('span', null, `about ${usd(r.perVisaCostUsd)} a person in fees`),
  ));

  // Chance
  const answered = r.factors.filter((f) => f.answered).sort((a, b) => a.factor - b.factor);
  const unanswered = r.factors.filter((f) => !f.answered).sort((a, b) => a.factor - b.factor);
  const chance = h('div', { class: 'chain' },
    h('h4', null, 'Estimated chance', h('span', { class: 'v' }, pct1(r.probability)), h('span', { class: 'of' }, 'that it works out and leads to visas')),
    step(pct0(r.base), ['Starting point', tag(def.base.basis)], cited(def.base, 'reason')),
    answered.map((f) => {
      const rules = f.rules.filter((x) => x.kind !== 'allow' || f.factor === 1);
      const hard = rules.some((x) => x.kind === 'hard');
      const isCost = rules.some((x) => x.id === 'cost');
      return step(times(f.factor),
        [premiseLink(f.premise), rules.map((x) => (x.kind === 'allow' ? h('span', { class: 'tag' }, 'allowed') : null)), tag(isCost ? 'decision' : rules[0] ? rules[0].basis : 'judgment', hard),
          r.needsExact.includes(f.premise) && h('span', { class: 'mute' }, 'an exact number would settle this')],
        rules.map((x) => h('div', null, x.id === 'cost' ? costWhy(x, cost) : cited(x, 'reason'))),
        rules.find((x) => x.quote));
    }),
    unanswered.length ? h('div', { class: 'sub-h' }, 'Not answered yet: averaged over the base rates') : null,
    unanswered.map((f) => step(times(f.factor), [premiseLink(f.premise), f.blockRisk > 1e-9 && h('span', { class: 'chip cut' }, `${pct0(f.blockRisk)} chance this removes it`)], null, null, 'open-q')),
  );

  // Covers
  const stayP = P[model.meta.stayPremise];
  const terms = r.terms.filter((t) => t.allow || t.value < 0.9995);
  const covers = h('div', { class: 'chain' },
    h('h4', null, 'Covers', h('span', { class: 'v' }, pct1(r.value)), h('span', { class: 'of' }, 'of the participants and their stay, if it works')),
    step(times(r.stayCoverage), [lone(r.specialistProgram ? { sources: ['fam-japanese-specialists'] } : cat.maxStayMonths, `Longest stay ${months(r.maxStayMonths)}`), premiseLink(stayP.id), tag(r.specialistProgram ? 'guidance' : cat.maxStayMonths.basis)], r.specialistProgram ? 'Confirmed Japanese language Specialist placement under ' + r.specialistProgram + '.' : cited(cat.maxStayMonths, 'note')),
    terms.map((t) => step(times(t.value), [t.label, t.premises.map((id) => premiseLink(id)), t.allow ? h('span', { class: 'tag' }, 'allowed') : null, tag(t.basis)], cited(t, 'reason'), t)),
  );

  const fees = h('div', { class: 'chain' },
    h('h4', null, 'Fees', h('span', { class: 'v' }, usd(r.perVisaCostUsd)), h('span', { class: 'of' }, `a person · ${r.costLabel}`)),
    step('', [lone(cost, cited(cost, 'parts')), tag(cost.basis)], cited(cost, 'reason')));

  if (history) out.append(history);
  out.append(chance, covers, fees);
  if (r.id === 'b1b2') out.append(applicantForm());
  return out;
}

const removedBy = (r, answers) => [...new Set(r.blockedBy.map((b) => b.premise))].map((id) => said(id, answers)).join(' + ');

// ---------- board ----------

const board = h('section', { class: 'board panel', 'aria-label': 'All routes' });
const askEl = h('div', { class: 'ask' }, h('div'), h('div'), board);
const rows = new Map();
function buildBoard() {
  board.append(
    h('div', { class: 'bh' }, h('span', { class: 'count' }),
      h('span', { class: 'legend' },
        h('span', null, h('i', { class: 'cov' }), tip('The share of your participants, and of their intended stay, that the route would cover if it works out.', 'covers if it works')),
        h('span', null, h('i'), tip('The chance that the route works out, times what it covers. Routes are ranked by it, and it is the percentage at the end of each row.', 'expected')))),
    h('div', { class: 'status' }, h('span', { class: 'msg' }), h('button', { class: 'undo', hidden: true, onclick: () => undo() }, 'Undo', kbd('Z'))),
  );
  const KIND = { visitor: 'visitor', exchange: 'J-1', petition: 'work petition', nationality: 'by nationality' };
  for (const def of ORDER) {
    const el = h('div', { class: 'row' },
      h('button', { 'aria-expanded': 'false', title: def.label, onclick: () => toggleRoute(def.id) },
        h('span', { class: 'car' }), h('span', { class: 'nm' }, def.short, h('span', { class: 'kd' }, KIND[def.group] || '')),
        h('span', { class: 'barw' }, h('i', { class: 'cov' }), h('i', { class: 'ev' }), h('i', { class: 'was', hidden: true })),
        h('span', { class: 'why' }), h('span', { class: 'ev-n' }), h('span', { class: 'dl' })),
    );
    rows.set(def.id, el);
    board.append(el);
  }
}
function toggleRoute(id) {
  const opening = !state.open.has(id);
  if (opening) state.open.add(id); else state.open.delete(id);
  paintBoard(true);
  // A row low on the board would otherwise open out of sight. Showing the detail over most of the
  // board is enough: a row near the top stays where it is, with the board's heading above it.
  if (opening) reveal(rows.get(id), true, 0.6);
}
// Scrolls as little as needed to bring `el` into sight: all of it when it fits, otherwise from its
// top. It scrolls the panel that holds `el` when that panel scrolls by itself, and the page when not.
// On the page, the part in sight is what lies between the header and the key bar. `enough` is the
// share of that part which suffices for something taller than it.
function reveal(el, smooth = true, enough = 1) {
  let box = el.parentElement;
  while (box && box !== document.body && !(/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight + 1)) box = box.parentElement;
  const page = !box || box === document.body;
  const keys = $('#keys');
  const top = page ? $('header').getBoundingClientRect().bottom + 10 : box.getBoundingClientRect().top + 6;
  const bottom = page ? (keys.offsetHeight ? keys.getBoundingClientRect().top : innerHeight) - 10 : box.getBoundingClientRect().bottom - 6;
  const r = el.getBoundingClientRect();
  const need = Math.min(r.height, (bottom - top) * enough);
  const dy = r.top < top ? r.top - top : r.top + need > bottom ? Math.min(r.top - top, r.top + need - bottom) : 0;
  if (Math.abs(dy) > 1) (page ? window : box).scrollBy({ top: dy, behavior: smooth && !calm.matches ? 'smooth' : 'auto' });
}

// Paints the board from the stored answers, or from the previewed answers when there are any.
function paintBoard(details = false) {
  const pv = state.preview ? effectOf(state.preview) : null;
  const shown = pv ? pv.by : R;
  const answers = state.preview || state.answers;
  board.classList.toggle('pv', Boolean(pv));
  $('.count', board).textContent = `${[...shown.values()].filter((r) => !r.blocked).length} of ${ORDER.length} routes open`;

  const status = $('.status', board);
  if (pv) {
    const pid = Object.keys(state.preview).find((id) => state.preview[id] !== state.answers[id]) || state.current;
    $('.msg', status).replaceChildren('If ', h('b', null, `${P[pid].short}: ${P[pid].type === 'mix' ? 'as ticked' : answerText(P[pid], state.preview[pid])}`), ` — ${changeText(pv)}`);
  } else if (state.last) {
    $('.msg', status).replaceChildren(h('b', null, state.last.label), state.last.before ? ` — ${changeText(compare(state.last.before, R))}` : '');
  } else $('.msg', status).replaceChildren();
  // The last change can be taken back from where it is announced.
  const undoEl = $('.undo', status);
  const u = state.undos[state.undos.length - 1];
  undoEl.hidden = !u;
  if (u) undoEl.title = `Take back “${u.label}”`;

  // Most promising first, by the committed answers; removed routes last. Previews move bars, not rows.
  const ranked = ORDER.slice().sort((x, y) => {
    const a = R.get(x.id), b = R.get(y.id);
    return (a.blocked - b.blocked) || (b.expectedValue - a.expectedValue);
  });
  const key = ranked.map((d) => d.id).join();
  if (key !== board.dataset.order) {
    const first = new Map(ranked.map((d) => [d.id, rows.get(d.id).getBoundingClientRect().top]));
    for (const d of ranked) board.append(rows.get(d.id));
    if (board.dataset.order && !calm.matches) for (const d of ranked) {
      const el = rows.get(d.id), dy = first.get(d.id) - el.getBoundingClientRect().top;
      if (dy) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 350, easing: 'ease' });
    }
    board.dataset.order = key;
  }

  for (const def of ORDER) {
    const el = rows.get(def.id);
    const r = shown.get(def.id);
    const now = R.get(def.id);
    const before = pv ? { ev: now.expectedValue, blocked: now.blocked } : state.last && state.last.before ? state.last.before.get(def.id) : null;
    el.classList.toggle('out', r.blocked);
    $('.cov', el).style.width = `${r.blocked ? 0 : r.value * 100}%`;
    $('.ev', el).style.width = `${r.blocked ? 0 : r.expectedValue * 100}%`;
    const was = $('.was', el);
    was.hidden = !(pv && !now.blocked && !r.blocked && Math.abs(r.expectedValue - now.expectedValue) > 5e-4);
    was.style.left = `${now.expectedValue * 100}%`;
    $('.ev-n', el).textContent = r.blocked ? '' : pct1(r.expectedValue);
    $('.why', el).textContent = r.blocked ? removedBy(r, answers) : '';
    const dl = $('.dl', el);
    const d = before ? r.expectedValue - before.ev : 0;
    dl.className = 'dl';
    if (before && r.blocked && !before.blocked) { dl.textContent = 'removed'; dl.classList.add('down'); }
    else if (before && !r.blocked && before.blocked) { dl.textContent = 'back'; dl.classList.add('up'); }
    else if (Math.abs(d) > 5e-4) { dl.textContent = pts(d); dl.classList.add(d > 0 ? 'up' : 'down'); }
    else dl.textContent = '';

    const isOpen = state.open.has(def.id);
    el.classList.toggle('open', isOpen);
    $('button', el).setAttribute('aria-expanded', String(isOpen));
    const det = $('.det', el);
    if (!isOpen) { if (det) det.remove(); } else if (details || !det) { if (det) det.remove(); el.append(routeDetail(now)); }
  }
}

// ---------- questions view ----------

function mode() {
  const p = P[state.current];
  if (state.view !== 'questions') return state.view;
  if (!p) return 'done';
  return p.type === 'mix' ? 'mix' : 'options';
}
const optionsOf = (p) => p.bands || p.values || p.groups;
const SAME = 5e-4; // totals closer than a twentieth of a point count as equal

// The answers to a question as shown: best first, by the total expected value over all routes
// if that answer is given. Ties keep the order of the data. Number keys follow this order.
// `rel` is each answer's total against the best one, and `shade` is the strip shading
// stretched over the routes this question moves, so the difference between answers is plain.
let shownMemo = { key: null };
function shownOf(p) {
  const key = `${p.id}|${JSON.stringify(state.answers)}|${applicantText}|${bondPercent}|${specialistProgram}`;
  if (shownMemo.key === key) return shownMemo;
  const rest = { ...state.answers };
  delete rest[p.id];
  const list = optionsOf(p).map((o, i) => {
    const by = new Map(evaluate(model, { ...rest, [p.id]: optVal(p, o) }).routes.map((r) => [r.id, r]));
    let total = 0;
    for (const r of by.values()) total += r.expectedValue;
    return { o, i, by, total };
  });
  list.sort((a, b) => (Math.abs(a.total - b.total) > SAME ? b.total - a.total : a.i - b.i));
  const best = list[0].total;
  for (const x of list) x.rel = x.total - best;
  // Stretch: the lowest and highest expected value among the routes that differ between answers.
  let lo = Infinity, hi = -Infinity;
  for (const def of ORDER) {
    const evs = list.map((x) => x.by.get(def.id).expectedValue);
    if (Math.max(...evs) - Math.min(...evs) <= SAME) continue;
    for (const x of list) { const r = x.by.get(def.id); if (!r.blocked) { lo = Math.min(lo, r.expectedValue); hi = Math.max(hi, r.expectedValue); } }
  }
  const shade = hi - lo > SAME ? (ev) => (0.1 + 0.9 * Math.min(1, Math.max(0, (ev - lo) / (hi - lo))) ** 1.5).toFixed(2) : alpha;
  // On a range question: the routes an exact number would settle within each range. Only those ranges offer the field.
  for (const x of list) x.settles = p.type === 'threshold' ? exactMatters(p, x.o.id) : [];
  shownMemo = { key, list, opts: list.map((x) => x.o), shade, spread: -list[list.length - 1].rel, exact: list.some((x) => x.settles.length > 0) };
  return shownMemo;
}
const shownOpts = (p) => shownOf(p).opts;
const QUEUE = 6; // questions listed under "Up next" before the rest are folded away
const touch = matchMedia('(hover: none)').matches;

function setPreview(answers) {
  state.preview = answers;
  paintBoard();
}
// Highlights an option and previews it on the board. On a range question the highlighted row
// shows a field for an exact number, which is optional.
function setHi(i, byKeys = false) {
  state.hiKeys = byKeys && i >= 0;
  if (state.hi === i) return;
  state.hi = i;
  const p = P[state.current];
  const opts = shownOpts(p);
  document.querySelectorAll('.opts .opt').forEach((el, j) => {
    el.classList.toggle('hi', j === i);
    if (j === i && byKeys) reveal(el, false);
    const x = el.querySelector('.xn');
    if (x && j !== i) { x.value = x.dataset.stored || ''; x.classList.remove('bad'); if (document.activeElement === x) x.blur(); }
  });
  exactHint(p);
  renderKeys();
  // A row that already holds an exact number previews that number, not its whole range.
  const xf = i >= 0 && i < opts.length ? exactField() : null;
  const held = xf ? parseExact(p, xf.value) : undefined;
  setPreview(i < 0 ? null : { ...state.answers, [p.id]: i === opts.length ? 'unknown' : typeof held === 'number' && !Number.isNaN(held) ? held : optVal(p, opts[i]) });
}
// The line under a range question's answers: what an exact number would do in the highlighted range.
function exactHint(p, typed) {
  const el = $('.card .xhint');
  if (!el) return;
  const x = shownOf(p).list[state.hi];
  el.removeAttribute('title');
  if (!x || !exactField()) return el.replaceChildren(touch ? 'An exact number is optional.' : 'Optional: where an exact number would change a route, the highlighted range offers a field for it.');
  if (typeof typed === 'number' && bandOf(p, typed).id !== x.o.id) return el.replaceChildren(`${UNIT[p.unit](typed)} falls in “${bandOf(p, typed).label}” and will be counted there.`);
  if (!x.settles.length) return el.replaceChildren('Optional. No route depends on the exact number in this range.');
  el.title = x.settles.map((id) => DEF[id].short).join(', ');
  el.replaceChildren('Optional. An exact number here would settle ', h('b', null, plural(x.settles.length, 'route')), `: ${x.settles.slice(0, 2).map((id) => DEF[id].short).join(', ')}${x.settles.length > 2 ? ` and ${x.settles.length - 2} more` : ''}.`);
}

const isStated = (a) => a !== undefined && a !== 'unknown';
// Keeps what the answers are now, so that the change about to be made can be undone.
function remember() {
  const was = { label: '', answers: structuredClone(state.answers), order: [...state.order], current: state.current, applicantText, bondPercent, specialistProgram };
  state.undos.push(was);
  if (state.undos.length > 50) state.undos.shift();
  return was;
}
// Takes back the last change: the answers return to what they were, and so does the question in the card.
function undo() {
  const was = state.undos.pop();
  if (!was) return;
  const before = snapshot();
  if (was.applicantText !== applicantText || was.bondPercent !== bondPercent || was.specialistProgram !== specialistProgram) setApplicants(was.applicantText, was.bondPercent, was.specialistProgram);
  state.answers = was.answers;
  state.order = was.order;
  recompute();
  state.last = { label: `Undone: ${was.label}`, before };
  state.current = P[was.current] ? was.current : openQs.length ? openQs[0].premise : null;
  resetCard();
  render();
  window.scrollTo({ top: 0 });
}
function commit(pid, value) {
  const p = P[pid];
  const before = snapshot();
  const was = remember();
  state.answers[pid] = value;
  if (!state.order.includes(pid)) state.order.push(pid);
  recompute();
  state.last = { label: p.type === 'mix' && value !== 'unknown' ? `${p.short} answered` : `${p.short}: ${answerText(p)}`, before };
  was.label = state.last.label;
  state.preview = null;
  state.hi = -1;
  advance();
  render();
}
function advance() {
  state.current = openQs.length ? openQs[0].premise : null;
  resetCard();
}
function resetCard() { state.marks = null; state.mix = null; state.hi = -1; state.hiKeys = false; state.def = false; state.preview = null; }
// `exact` opens a range question on its stated range, ready for an exact number to be typed.
function ask(pid, partId, exact) {
  state.current = pid;
  resetCard();
  // Asked from one part of the mix ("Visa Waiver citizens"): open on the first group that holds it.
  if (partId && P[pid].type === 'mix') { state.hi = shownOpts(P[pid]).findIndex((g) => g.parts.includes(partId)); keepHi = state.view !== 'questions'; }
  const a = state.answers[pid];
  if (exact && P[pid].type === 'threshold' && a !== undefined && a !== 'unknown' && !Array.isArray(a)) {
    state.hi = shownOpts(P[pid]).findIndex((o) => o.id === idOf(P[pid], a));
    state.hiKeys = state.hi >= 0;
    keepHi = state.view !== 'questions'; // the view change below would clear the highlight
  }
  if (state.view === 'questions') { render(); window.scrollTo({ top: 0 }); return; }
  // Opened from a route or a blocker: the card offers the way back to it.
  state.back = { view: state.view, label: state.view === 'routes' && DEF[state.sel] ? DEF[state.sel].short : 'Blockers' };
  toTop = true;
  go('questions');
}
function nav(dir) {
  const seq = [...state.order, ...openQs.map((q) => q.premise)];
  if (!seq.length) return;
  const i = state.current === null ? seq.length : seq.indexOf(state.current);
  const j = Math.min(seq.length, Math.max(0, i + dir));
  if (j === i) return;
  state.current = j === seq.length ? (openQs.length ? seq[seq.length - 1] : null) : seq[j];
  resetCard();
  render();
}

function parseExact(p, s) {
  const t = s.trim().replace(/[$,%\s]/g, '');
  if (t === '') return undefined;
  const n = Number(t);
  return bandOf(p, n) && (!p.exact.integer || Number.isInteger(n)) ? n : NaN;
}
// The exact-number field in use: the focused one, or the highlighted row's.
function exactField() {
  const f = document.activeElement;
  if (f && f.classList && f.classList.contains('xn')) return f;
  const row = document.querySelectorAll('.opts .opt')[state.hi];
  return row ? row.querySelector('.xn') : null;
}

function confirmCard() {
  const p = P[state.current];
  const m = mode();
  if (m === 'done') return go('routes');
  if (m === 'options') {
    const opts = shownOpts(p);
    const a = state.answers[p.id];
    const el = p.type === 'threshold' ? exactField() : null;
    if (el && el.value.trim() !== '') {
      const n = parseExact(p, el.value);
      if (Number.isNaN(n)) return el.classList.add('bad');
      return commit(p.id, n);
    }
    // An emptied field on the row that held an exact number goes back to the range.
    if (el && el.dataset.stored && typeof a === 'number') return commit(p.id, bandOf(p, a).id);
    if (state.marks && state.marks.length) return commit(p.id, marksValue(p));
    if (state.hi >= 0) return commit(p.id, state.hi === opts.length ? 'unknown' : optVal(p, opts[state.hi]));
    if (a !== undefined) { advance(); render(); }
    return;
  }
  // mix: the groups ticked. With none ticked there is nothing to confirm.
  const mix = mixOf(p);
  if (Object.keys(mix).length) return commit(p.id, { ...mix });
  if (state.answers[p.id] !== undefined) { advance(); render(); }
}
function dontKnow() {
  const p = P[state.current];
  const m = mode();
  if (m === 'done') return;
  commit(p.id, 'unknown');
}

function renderCard() {
  const p = P[state.current];
  if (!p) {
    return h('section', { class: 'card panel done' },
      backLink(),
      h('div', { class: 'top' }, h('span', { class: 'label' }, 'All questions answered')),
      h('h2', null, `${A.routes.filter((r) => !r.blocked).length} routes are open.`),
      h('p', null, 'Any answer below can still be changed.'),
      h('button', { class: 'go', onclick: () => go('routes') }, 'See the routes', kbd('⏎')));
  }
  const a = state.answers[p.id];
  const q = A.questions.find((x) => x.premise === p.id);
  const openCount = A.routes.filter((r) => !r.blocked).length;
  const cuts = new Set(A.blockers.filter((b) => b.premise === p.id).flatMap((b) => b.blocks));
  const hint = a !== undefined && a !== 'unknown'
    ? (cuts.size ? `your answer removes ${plural(cuts.size, 'route')}` : 'answered')
    : q && q.couldBlock.length ? tip('Routes that at least one possible answer to this question would rule out.', `could remove ${q.couldBlock.length} of the ${openCount} open routes`) : q ? `moves ${plural(q.routesAffected, 'route')}` : '';

  const card = h('section', { class: 'card panel' },
    backLink(),
    h('div', { class: 'top' }, h('span', { class: 'label' }, GROUP[p.group]), h('span', { class: 'hint' }, hint)),
    h('h2', null, p.question),
    h('button', { class: 'def-t', 'data-fk': 'def', 'aria-expanded': String(state.def), onclick: () => { state.def = !state.def; render(); } }, state.def ? 'Hide definition' : 'Definition', kbd('D')),
    state.def && definition(p),
  );
  card.append(...[].concat(p.type === 'mix' ? mixControl(p, a) : optionsControl(p, a)));
  return card;
}

// After a question was opened from a route or a blocker: the way back to where it was opened from.
function backLink() {
  const b = state.back;
  return b ? h('button', { class: 'back', 'data-fk': 'back', onclick: () => go(b.view) }, `← Back to ${b.label}`, kbd(b.view === 'routes' ? 'R' : 'B')) : null;
}

function definition(p) {
  newNotes();
  const sep = ' Why it matters: ';
  const i = p.detail.indexOf(sep);
  const c = p.cites && p.cites.detail;
  return h('div', { class: 'def' },
    h('p', null, prose(p.detail, c, 0, i < 0 ? p.detail.length : i)),
    i >= 0 && h('p', null, h('b', null, 'Why it matters. '), prose(p.detail, c, i + sep.length, p.detail.length, true)),
    (p.groups || []).map((g) => h('p', { class: 'gdef' }, h('b', null, `${g.short}. `), cited(g, 'detail'))));
}

// Marking several answers says "one of these, not the others". Marks are option ids.
const idOf = (p, x) => (typeof x === 'number' ? (p.type === 'fraction' ? levelOf(x).id : bandOf(p, x).id) : x);
function marksOf(p) {
  if (state.marks === null) { const a = state.answers[p.id]; state.marks = Array.isArray(a) ? a.map((x) => idOf(p, x)) : []; }
  return state.marks;
}
function marksValue(p) {
  const opts = optionsOf(p);
  const list = state.marks.map((id) => optVal(p, opts.find((o) => o.id === id)));
  return list.length === 1 ? list[0] : list;
}
function toggleMark(p, id) {
  const marks = marksOf(p);
  state.marks = marks.includes(id) ? marks.filter((x) => x !== id) : shownOpts(p).map((o) => o.id).filter((x) => x === id || marks.includes(x));
  state.preview = state.marks.length ? { ...state.answers, [p.id]: marksValue(p) } : null;
  render();
}
// The last row skips the question. On a question that has an answer, skipping is how the answer is removed, and the row says so.
const skipLabel = (a) => h('span', null, isStated(a) ? ['Clear this answer', h('span', { class: 'note' }, 'the question then counts as skipped')] : 'Skip for now');
function optionsControl(p, a) {
  const shown = shownOf(p);
  const opts = shown.opts;
  const marks = marksOf(p);
  const stored = Array.isArray(a) ? null : idOf(p, a);
  const differ = shown.spread > SAME;
  const range = p.type === 'threshold';
  // A range row carries a field for an exact number only where the number would change a route (or where
  // one is already held). It shows on the highlighted row; picking the range without it answers at once.
  const exact = (o, i, settles) => {
    const held = typeof a === 'number' && stored === o.id ? String(a) : '';
    if (!settles.length && !held && !o.openEnded) return null;
    return h('input', { class: `xn${held ? ' has' : ''}`, inputmode: 'decimal', autocomplete: 'off', placeholder: 'exact number', 'aria-label': `${p.exact.prompt}, optional`, value: held, 'data-stored': held,
      onclick: (e) => e.stopPropagation(),
      onfocus: () => { if (state.hi !== i) setHi(i, true); else { state.hiKeys = true; renderKeys(); } },
      oninput: (e) => {
        const el = e.target;
        el.classList.remove('bad');
        el.classList.toggle('has', el.value.trim() !== '');
        const n = parseExact(p, el.value);
        const ok = typeof n === 'number' && !Number.isNaN(n);
        exactHint(p, ok ? n : undefined);
        setPreview({ ...state.answers, [p.id]: ok ? n : o.id });
      } });
  };
  const list = h('div', { class: `opts${range ? ' range' : ''}`, onpointerleave: () => { if (!document.activeElement || !document.activeElement.classList.contains('xn')) setHi(-1); } }, shown.list.map(({ o, by, rel, settles }, i) => {
    const top = rel > -SAME;
    return h('div', {
      class: `opt${stored === o.id || (Array.isArray(a) && !marks.length && a.map((x) => idOf(p, x)).includes(o.id)) ? ' on' : ''}${marks.includes(o.id) ? ' mk' : ''}${state.hi === i ? ' hi' : ''}`,
      onclick: () => (marks.length ? toggleMark(p, o.id) : commit(p.id, optVal(p, o))),
      onpointermove: (e) => pointerMoved(e) && !(document.activeElement && document.activeElement.classList.contains('xn')) && setHi(i),
    }, h('span', { class: 'tk', role: 'checkbox', 'aria-checked': String(marks.includes(o.id)), title: 'Mark as possible (shift + number)', onclick: (e) => { e.stopPropagation(); toggleMark(p, o.id); } }),
    kbd(i + 1), h('span', { class: 'lb' }, h('button', { class: 'pick' }, o.label), range ? exact(o, i, settles) : null), strip(by, R, shown.shade),
    h('span', { class: 'rel', title: differ ? (top ? 'The answer that leaves the routes worth most, summed over all routes' : `${pts(rel)} points against the best answer, summed over all routes`) : 'Every answer leaves the routes worth the same' },
      differ ? (top ? '+0' : pts(rel)) : ''),
    );
  }),
  h('button', { class: `opt unk${a === 'unknown' ? ' on' : ''}${state.hi === opts.length ? ' hi' : ''}`, onclick: () => commit(p.id, 'unknown'), onpointermove: (e) => pointerMoved(e) && setHi(opts.length) },
    kbd('space'), skipLabel(a)));

  const out = [h('div', { class: 'cols' }, tip('One cell per route if that answer is given, best route first. A hollow cell is a route the answer removes. The shading is stretched across these answers so their differences show; the board shows the true values.', 'routes if so'),
    h('span', { class: 'rel-h' }, tip('Points lost against the best answer. A point is one percentage point of one route’s expected value, summed over all routes.', 'vs best'))), list];
  if (shown.exact || typeof a === 'number') { out.push(h('p', { class: 'xhint' })); queueMicrotask(() => exactHint(p)); }
  if (p.id === 'stayMonths') {
    const select = h('select', {
      'aria-label': 'Confirmed Japanese language Specialist program',
      onkeydown: e => e.stopPropagation(),
      onchange: e => {
        setApplicants(applicantText, bondPercent, e.target.value);
        state.preview = null;
        recompute(); render();
      },
    }, h('option', { value: '' }, 'None confirmed'),
    model.meta.specialistPrograms.map(program => h('option', { value: program.number }, program.sponsor + ' · ' + program.number)));
    select.value = specialistProgram;
    out.push(h('label', null, 'Confirmed Japanese language Specialist program ', select),
      h('p', { class: 'mhint' }, 'Select a program only if the sponsor has confirmed this placement under that number. The Specialist limit for that program is three years.', lone({ sources: ['fam-japanese-specialists'] })));
  }
  if (marks.length) {
    out.push(h('div', { class: 'marks' },
      h('span', null, marks.length === 1 ? 'Only ' : 'One of ', h('b', null, marks.map((id) => { const o = opts.find((x) => x.id === id); return p.type === 'fraction' ? o.label : o.short || o.label; }).join(marks.length > 2 ? ', ' : ' or ')), marks.length < opts.length ? ', not the others' : ''),
      h('button', { class: 'go', onclick: confirmCard }, 'Confirm', kbd('⏎')),
      h('button', { class: 'clr', onclick: () => { state.marks = []; state.preview = null; render(); } }, 'Clear')));
  } else if (!Array.isArray(a)) out.push(h('p', { class: 'mhint' }, 'Not sure? Tick every answer that could be true.'));
  return out;
}

// ---------- the mix question: which groups participants are expected from ----------

// A ticked group can also say how many: one of these levels. Left unsaid, the engine shares the
// participants among the ticked groups by weight.
const HOW_MANY = ['few', 'half', 'most'];
function mixOf(p) {
  if (state.mix === null) { const a = state.answers[p.id]; state.mix = a && a !== 'unknown' ? { ...a } : {}; }
  return state.mix;
}
function mixChanged(p) {
  state.preview = Object.keys(state.mix).length ? { ...state.answers, [p.id]: { ...state.mix } } : null;
  render();
}
function toggleGroup(p, id) {
  const mix = mixOf(p);
  if (id in mix) delete mix[id]; else mix[id] = true;
  mixChanged(p);
}
// Sets how many for a group (ticking it if needed); the level already set clears back to "not said".
function setHowMany(p, id, level) {
  const mix = mixOf(p);
  mix[id] = mix[id] === level ? true : level;
  mixChanged(p);
}
function cycleHowMany(p, id) {
  const mix = mixOf(p);
  const i = HOW_MANY.indexOf(mix[id]);
  mix[id] = id in mix && i === HOW_MANY.length - 1 ? true : HOW_MANY[i + 1];
  mixChanged(p);
}
function setMixHi(i) {
  state.hi = i;
  document.querySelectorAll('.opts .opt').forEach((el, j) => { el.classList.toggle('hi', j === i); if (j === i) reveal(el, false); }); // the list is longer than most screens
}
function mixControl(p, a) {
  const shown = shownOf(p);
  const mix = mixOf(p);
  const ticked = Object.keys(mix).length > 0;
  const differ = shown.spread > SAME;
  const list = h('div', { class: 'opts mix' }, shown.list.map(({ o: g, by, rel }, i) => {
    const on = g.id in mix;
    return h('div', { class: `opt${on ? ' mk' : ''}${state.hi === i ? ' hi' : ''}`, onclick: () => { state.hi = i; toggleGroup(p, g.id); } },
      h('span', { class: 'tk', role: 'checkbox', 'aria-checked': String(on) }),
      kbd(i + 1),
      h('span', { class: 'lb col' }, h('button', { class: 'pick' }, g.label, g.examples ? h('span', { class: 'eg' }, g.examples) : null),
        on ? h('span', { class: 'how' }, h('span', { class: 'hq' }, 'How many?'), HOW_MANY.map((id) => h('button', { class: `lv${mix[g.id] === id ? ' on' : ''}`, onclick: (e) => { e.stopPropagation(); state.hi = i; setHowMany(p, g.id, id); } }, levelOf(id).short)), state.hi === i ? kbd('A') : null) : null),
      strip(by, R, shown.shade),
      h('span', { class: 'rel', title: differ ? `If every participant came from this group: ${rel > -SAME ? 'the best group' : `${pts(rel)} points against the best group`}, summed over all routes` : '' }, differ ? (rel > -SAME ? '+0' : pts(rel)) : ''));
  }),
  h('button', { class: `opt unk${a === 'unknown' ? ' on' : ''}`, onclick: () => commit(p.id, 'unknown') }, kbd('space'), skipLabel(a)));

  // What the ticks count as: the share of participants the model gives each group.
  let counts = null;
  if (ticked) {
    const shares = mixShares(model, p.id, mix).groups;
    counts = p.groups.filter((g) => shares[g.id] > 0.004).sort((x, y) => shares[y.id] - shares[x.id]).map((g) => `${g.short} ${pct0(shares[g.id])}`).join(' · ');
  }
  return [
    h('div', { class: 'cols' }, tip('One cell per route if every participant came from that group, best route first. A hollow cell is a route that group cannot use. The shading is stretched across these groups so their differences show.', 'routes if all came from there'),
      h('span', { class: 'rel-h' }, tip('Points lost against the best group: the sum over all routes of expected value, in percentage points, if every participant came from that group.', 'vs best'))),
    list,
    h('div', { class: 'marks' },
      ticked ? h('span', { class: 'counts' }, tip('Unticked groups count as nobody. Ticked groups share the participants in proportion to how common each is among visiting researchers, unless you say how many.', 'Counts as'), ` ${counts}`)
        : h('span', { class: 'mute' }, 'Tick every group you expect someone from.'),
      ticked ? h('button', { class: 'go', onclick: confirmCard }, 'Confirm', kbd('⏎')) : null,
      ticked ? h('button', { class: 'clr', onclick: () => { state.mix = {}; mixChanged(p); } }, 'Clear') : null),
  ];
}

function renderLists() {
  const cur = state.current;
  const next = h('section', { class: 'list' },
    h('h3', { class: 'label' }, `Up next · ${openQs.length}`, h('span', { class: 'sub' }, 'ordered by how much the answer could change the routes')),
    openQs.slice(0, state.allQ ? openQs.length : QUEUE).map((q) => h('button', { class: `qrow${q.premise === cur ? ' cur' : ''}`, title: P[q.premise].question, onclick: () => ask(q.premise) },
      h('span', null, P[q.premise].short),
      h('span', { class: 'imp' }, h('i', { style: `width:${Math.min(100, (q.score / TOP_SCORE) * 100)}%` })),
      h('span', { class: 'cb', 'data-tip': q.couldBlock.length ? 'Routes that at least one possible answer to this question would rule out.' : null }, q.couldBlock.length ? `could remove ${q.couldBlock.length}` : ''))),
    openQs.length > QUEUE ? h('button', { class: 'qmore', 'data-fk': 'qmore', onclick: () => { state.allQ = !state.allQ; render(); } }, state.allQ ? 'Show fewer' : `${openQs.length - QUEUE} more, each mattering less`) : null);
  const unknownScore = new Map(A.questions.filter((q) => state.answers[q.premise] === 'unknown').map((q) => [q.premise, q.score]));
  const done = h('section', { class: 'list' },
    h('h3', { class: 'label' }, `Answered · ${state.order.length}`, state.order.length ? h('span', { class: 'sub' }, 'click one to change it') : null),
    state.order.map((id) => {
      const p = P[id];
      const cuts = new Set(A.blockers.filter((b) => b.premise === id).flatMap((b) => b.blocks));
      return h('button', { class: `arow${id === cur ? ' cur' : ''}`, title: p.question, onclick: () => ask(id) },
        h('span', null, p.short), h('span', { class: `ans${state.answers[id] === 'unknown' ? ' unk' : ''}` }, answerText(p)),
        // An answer left unknown keeps its bar: how much finding it out could still change the routes.
        unknownScore.has(id) ? h('span', { class: 'imp', title: 'How much an answer could still change the routes' }, h('i', { style: `width:${Math.min(100, (unknownScore.get(id) / TOP_SCORE) * 100)}%` }))
          : h('span', { class: 'cut' }, cuts.size ? `✕${cuts.size}` : ''));
    }));
  const tools = h('div', { class: 'tools' },
    h('button', { onclick: () => replaceAnswers(structuredClone(example), Object.keys(example), `Example: ${exampleTitle}`) }, `Load the example: ${exampleTitle}`),
    state.order.length ? h('button', { onclick: () => replaceAnswers({}, [], 'Answers cleared') }, 'Clear all answers') : null);
  return h('div', { class: 'lists' }, openQs.length ? next : null, done, tools);
}
function replaceAnswers(answers, order, label, text = '', bond = '', program = '') {
  const before = snapshot();
  remember().label = label;
  setApplicants(text, bond, program);
  state.answers = answers;
  state.order = [...order];
  recompute();
  state.last = { label, before };
  advance();
  render();
  window.scrollTo({ top: 0 }); // the links are at the foot of the page; what changed is at its head
}

// ---------- routes view: the plan ----------

function contactLink(c) {
  if (c.type === 'email') return h('a', { href: `mailto:${c.value}` }, c.value);
  if (c.type === 'phone') return h('a', { href: `tel:${c.value.replace(/[^\d+]/g, '')}` }, c.value);
  let text = c.value;
  try { const u = new URL(c.value); text = (u.hostname.replace(/^www\./, '') + u.pathname).replace(/\/$/, ''); } catch { /* keep the raw value */ }
  return h('a', { href: c.value, target: '_blank', rel: 'noopener', title: c.value }, `${c.type === 'form' ? 'Form' : 'Page'}: ${text.length > 44 ? `${text.slice(0, 42)}…` : text} ↗`);
}
const jumpTo = (id) => { const v = variable(id); ask(v.p.id, v.part && v.part.id); };
// Opens the Routes view on one route.
function openRoute(id) {
  state.sel = id;
  state.selOpen = true;
  showSel = true;
  go('routes');
}

// Everything about one route: what to do next, what to raise, what could still remove it, and the chain.
function planDetail(r) {
  newNotes();
  const def = DEF[r.id];
  if (r.blocked) {
    return h('div', { class: 'pd' },
      h('h3', { class: 'gone' }, def.label),
      h('p', { class: 'eq' }, 'Removed. Change an answer below to bring it back.'),
      routeDetail(r, false));
  }
  const contacts = def.effort.contacts || [];
  const notes = [def.effort.note, ...contacts.map((c) => c.note)].filter(Boolean).join(' ');
  const weak = r.factors.filter((f) => f.answered && f.factor < 0.9995).sort((a, b) => a.factor - b.factor);
  const risks = r.openRisks.slice().sort((a, b) => b.blockRisk - a.blockRisk);
  const raise = { self: 'Weak points', lawyer: 'Put to the lawyer', search: 'Weak points' }[r.effort.channel] || 'Raise with them';
  return h('div', { class: 'pd' },
    h('h3', null, def.label, def.kind === 'sponsor' && h('span', { class: 'via' }, `as ${r.categoryLabel}`)),
    h('p', { class: 'eq' }, `${pct0(r.probability)} `, tip('The model estimates this chance from your answers and judgment calls. Its percentages have not been calibrated against applications and refusals.', 'chance'), ' × ', `${pct0(r.value)} `, tip('The share of your participants, and of their intended stay, that the route would cover if it works out.', 'covered'), ' = ', h('b', null, `${pct1(r.expectedValue)} expected`)),
    h('div', { class: 'next' },
      h('div', { class: 'k' }, 'Next step'),
      h('div', { class: `act${notes ? '' : ' st'}` }, h('span', { class: 'do' }, r.effort.action), contacts.map(contactLink), !notes && h('span', null, marks(def.effort.sources))),
      notes && h('div', { class: 'mute st' }, notes, marks(def.effort.sources))),
    weak.length ? h('div', null, h('div', { class: 'k' }, raise),
      h('div', { class: 'chips' }, weak.map((f) => h('button', { class: 'chip', title: 'Open this question', onclick: () => jumpTo(f.premise) }, said(f.premise), h('span', { class: 'x' }, times(f.factor)))))) : null,
    risks.length || r.needsExact.length ? h('div', null, h('div', { class: 'k' }, 'Could still remove it'),
      h('div', { class: 'chips' },
        risks.map((x) => h('button', { class: 'chip cut', title: 'Answer this question', onclick: () => ask(x.premise) }, P[x.premise].short, h('span', { class: 'x' }, pct0(x.blockRisk)))),
        r.needsExact.map((id) => h('button', { class: 'chip cut', onclick: () => ask(id, null, true) }, `${P[id].short}: an exact number would settle it`)))) : null,
    routeDetail(r, false));
}

function planList() { return [...A.routes.filter((r) => !r.blocked), ...A.routes.filter((r) => r.blocked)]; }
narrow.addEventListener('change', () => { if (state.view === 'routes') keepFocus(renderView); if (!drawer.hidden) { placeDrawer(); revealCited(); } });

function renderPlan() {
  const list = planList();
  const openN = list.filter((r) => !r.blocked).length;
  // The selection follows the route, so it stays on the same route when answers reorder the list.
  const sel = Math.max(0, list.findIndex((r) => r.id === state.sel));
  state.sel = list[sel].id;
  const detail = h('section', { class: 'pdetail panel' }, planDetail(list[sel]));
  const row = (r, i) => {
    const def = DEF[r.id];
    const el = h('button', { class: `prow${r.blocked ? ' gone' : ''}${sel === i ? ' sel' : ''}`, 'aria-current': sel === i ? 'true' : null, 'data-fk': `route-${r.id}`, title: def.label,
      // On a narrow screen the detail that was open above closes, which moves the tapped row: keep it in sight.
      onclick: () => { state.selOpen = !(narrow.matches && sel === i && state.selOpen); state.sel = r.id; keyNav = narrow.matches; keepFocus(renderView); } },
      h('span', { class: 'rk' }, r.blocked ? '✕' : i + 1), h('span', { class: 'nm' }, def.short),
      r.blocked ? h('span', { class: 'why' }, removedBy(r)) : [
        h('span', { class: 'barw' }, h('i', { class: 'cov', style: `width:${r.value * 100}%` }), h('i', { class: 'ev', style: `width:${r.expectedValue * 100}%` })),
        h('span', { class: 'ev-n' }, pct1(r.expectedValue)), h('span', { class: 'do' }, r.effort.action)]);
    return narrow.matches && state.selOpen && sel === i ? [el, detail] : el; // on a narrow screen the detail opens under the tapped row
  };
  return h('div', { class: 'plan' },
    h('div', { class: 'plist' },
      h('div', { class: 'lede' }, h('h2', null, `${plural(openN, 'route')} to approach`),
        h('span', { class: 'sub' }, 'Use this order to plan enquiries. Small differences between sponsors depend on judgment about acceptance and effort.')),
      list.slice(0, openN).map(row),
      list.length > openN ? h('div', { class: 'sect' }, h('h3', null, `Removed · ${list.length - openN}`), h('span', { class: 'sub' }, 'by the answer shown')) : null,
      list.slice(openN).map((r, i) => row(r, openN + i))),
    narrow.matches ? null : detail);
}

// ---------- blockers view ----------

// Each stated answer against the other possible answers to its question, everything else as
// stated (the engine's rankAnswers). An answer works against the user when another answer would
// leave more expected value open, and for the user when no other answer would.
const optLabel = (p, o) => (p.type === 'mix' ? `everyone from ${answerText(p, o.answer)}` : answerText(p, o.answer));
function answerRows() {
  const rows = A.answers.filter((a) => a.other);
  return {
    against: rows.filter((a) => a.lead < -SAME),
    forYou: rows.filter((a) => a.lead > SAME).reverse(),
    same: rows.filter((a) => Math.abs(a.lead) <= SAME),
  };
}
function blockerRows() { const r = answerRows(); return [...r.against, ...r.forYou]; }
// Routes that flip (come back, or are removed) are always listed; of the rest, the five largest, with the others behind a button.
function changeChips(xs, kind) {
  const chip = (x) => h('button', { class: `chip${x.flip ? (kind === 'gain' ? ' gain' : ' cut') : ''}`, title: `${DEF[x.id].label}: open this route`, onclick: () => openRoute(x.id) }, x.flip ? (kind === 'gain' ? 'back: ' : 'removes: ') : '', DEF[x.id].short, h('span', { class: 'x' }, pts(x.d)));
  const flips = xs.filter((x) => x.flip);
  const rest = xs.filter((x) => !x.flip);
  const out = [...flips.map(chip), ...rest.slice(0, 5).map(chip)];
  if (rest.length > 5) {
    const more = rest.slice(5);
    out.push(h('button', { class: 'chip', onclick: (e) => { e.currentTarget.replaceWith(...more.map(chip)); } }, `and ${more.length} more, ${pts(more.reduce((t, x) => t + x.d, 0))}`));
  }
  return out;
}
function answerRow(a, kind, selected) {
  const p = P[a.premise];
  const v = variable(a.premise);
  const jump = () => jumpTo(a.premise);
  // The answer as stated is listed among the options; when it is not one of them (several
  // options, an exact number, a mix of groups) it gets a line of its own.
  const best = a.options[0].total;
  const list = a.options.map((o) => ({ label: answerText(p, o.answer), total: o.total, rel: o.rel, you: o.stated }));
  if (!list.some((x) => x.you)) {
    list.push({ label: p.type === 'mix' ? 'The mix you gave' : v.text, total: a.total, rel: a.total - best, you: true });
    list.sort((x, y) => y.total - x.total);
  }
  const top = Math.max(best, a.total, 1e-9);
  const cuts = ORDER.filter((def) => R.get(def.id).blocked && R.get(def.id).blockedBy.some((x) => x.premise.split('.')[0] === a.premise));
  const routes = a.other.routes.filter((r) => Math.abs(r.change) > SAME).map((r) => ({ id: r.id, d: r.change, flip: r.unblocked || r.blocked }));
  const gains = routes.filter((r) => r.d > 0).sort((x, y) => y.flip - x.flip || y.d - x.d);
  const losses = routes.filter((r) => r.d < 0).sort((x, y) => y.flip - x.flip || x.d - y.d);
  const n = `${Math.abs(a.lead * 100).toFixed(1)} points`;
  return h('article', { class: `br-row panel ${kind}${selected ? ' sel' : ''}`, onclick: () => selectBlocker(a.premise) },
    h('div', { class: 'said' },
      h('span', { class: 'p' }, p.short), h('span', { class: 'a' }, v.text),
      h('span', { class: 'about' }, `About ${GROUP[p.group][0].toLowerCase()}${GROUP[p.group].slice(1)}`),
      h('button', { class: 'chg', onclick: jump }, 'Open this question', kbd('⏎')),
      cuts.length ? h('div', null, h('div', { class: 'k' }, `Removes ${plural(cuts.length, 'route')}`),
        h('div', { class: 'chips' }, cuts.map((def) => {
          const also = [...new Set(R.get(def.id).blockedBy.map((x) => x.premise.split('.')[0]))].filter((x) => x !== a.premise);
          return h('button', { class: 'chip cut', title: `${also.length ? `Also removed by ${also.map((x) => P[x].short).join(', ')}` : 'Removed by this answer alone'}. Open this route.`, onclick: () => openRoute(def.id) },
            def.short, also.length ? h('span', { class: 'x' }, `also ${also.map((x) => P[x].short).join(', ')}`) : null);
        }))) : null),
    h('div', null,
      h('p', { class: 'verdict' }, kind === 'against'
        ? ['Costs ', h('b', { class: 'n' }, n), ' compared with ', h('b', null, optLabel(p, a.other)), ', the best answer.']
        : ['Worth ', h('b', { class: 'n' }, n), ' more than ', h('b', null, optLabel(p, a.other)), ', the next-best answer.']),
      h('div', { class: 'cmp' },
        h('div', { class: 'cmp-h' }, h('span', null, p.type === 'mix' ? 'If everyone came from one group: expected value left across all routes' : 'Every possible answer: expected value left across all routes'), h('span', null, tip('Points lost against the best answer: the sum over all routes of expected value, in percentage points, with your other answers unchanged.', 'vs best'))),
        list.map((x) => h('div', { class: `cmp-row${x.you ? ' you' : ''}` },
          h('span', { class: 'lb' }, x.label, x.you ? h('span', { class: 'yours' }, 'your answer') : null),
          h('span', { class: 'cbar' }, h('i', { style: `width:${Math.max(0, (x.total / top) * 100).toFixed(1)}%` })),
          h('span', { class: 'rel' }, x.rel > -SAME ? '+0' : pts(x.rel))))),
      gains.length || losses.length ? h('details', { class: 'chg-routes' },
        h('summary', null, `Routes that change with ${optLabel(p, a.other)}`),
        h('div', { class: 'chips' }, changeChips(gains, 'gain'), changeChips(losses, 'loss'))) : null));
}
function renderBlockers() {
  const { against, forYou, same } = answerRows();
  const rows = [...against, ...forYou];
  // The selection follows the answer, so it stays on it when a changed answer reorders the rows.
  const at = rows.findIndex((a) => a.premise === state.selB);
  state.selBi = at >= 0 ? at : Math.max(0, Math.min(state.selBi, rows.length - 1));
  state.selB = rows.length ? rows[state.selBi].premise : null;
  if (!A.answers.length) return h('div', { class: 'cost' }, h('div', { class: 'lede' }, h('h2', null, 'Nothing stated yet')), h('p', { class: 'empty' }, 'Each answer you give appears here, with what it costs or gains you against the other possible answers.'));
  const section = (title, sub, list, kind, offset) => (list.length ? [
    h('h3', { class: `sec ${kind}` }, title, h('span', { class: 'sub' }, sub)),
    list.map((a, i) => answerRow(a, kind, state.selBi === offset + i)),
  ] : null);
  return h('div', { class: 'cost' },
    h('div', { class: 'lede' }, h('h2', null, 'Your answers, against the alternatives'),
      h('span', { class: 'sub' }, 'Each answer is compared with the other possible answers to the same question, with your other answers unchanged. One point is one percentage point of one route’s expected value.')),
    section('Working against you', 'Another answer would leave more open. Largest cost first.', against, 'against', 0),
    section('Working for you', 'No other answer would do better. Largest lead first.', forYou, 'for', against.length),
    same.length ? h('p', { class: 'nocost' }, `${plural(same.length, 'answer')} where the best alternative does equally well: `, same.map((a) => h('button', { class: 'chip', style: 'margin-right:4px', onclick: () => jumpTo(a.premise) }, said(a.premise)))) : null);
}

// Moves the selection in place, so that what is unfolded in the rows stays unfolded.
function selectBlocker(premise, show = false) {
  const rows = blockerRows();
  const i = rows.findIndex((a) => a.premise === premise);
  if (i < 0) return;
  state.selB = premise;
  state.selBi = i;
  document.querySelectorAll('#view .br-row').forEach((el, j) => { el.classList.toggle('sel', j === i); if (show && j === i) reveal(el, false); });
}

// ---------- render ----------

function renderView() {
  const view = $('#view');
  if (state.view === 'questions') {
    // The board stays in the page between answers so that its bars move instead of being redrawn.
    if (askEl.parentNode !== view) view.replaceChildren(askEl);
    askEl.replaceChild(renderCard(), askEl.children[0]);
    askEl.replaceChild(renderLists(), askEl.children[1]);
    paintBoard(true);
  } else {
    view.replaceChildren(state.view === 'routes' ? renderPlan() : renderBlockers());
    const sel = $('.sel', view);
    if (sel && keyNav) reveal(sel, false);
  }
  if (!drawer.hidden && drawerChip && !drawerChip.isConnected) closeSource(); // its footnote was redrawn away
}
// A control that had the keyboard focus keeps it when the page is redrawn around it (`data-fk` names it).
function keepFocus(draw) {
  const a = document.activeElement;
  const fk = a && a.dataset ? a.dataset.fk : null;
  draw();
  if (!fk || (document.activeElement && document.activeElement.dataset.fk === fk)) return;
  const el = document.querySelector(`[data-fk="${fk}"]`);
  if (el) el.focus({ preventScroll: true });
}
function render() {
  keepFocus(() => { renderHeader(); renderView(); renderKeys(); });
  save();
}
function go(view) {
  if (location.hash !== `#${view}`) location.hash = view; // hashchange renders
  else { state.view = view; render(); }
}
// Each view keeps its place. Leaving one records how far the page was scrolled and whether the
// selected row was in sight; coming back restores both, so a trip to a question and back lands
// where it started even if the answer moved the row.
history.scrollRestoration = 'manual';
const place = {};
const inSight = (el) => { const r = el.getBoundingClientRect(); return r.bottom > $('header').getBoundingClientRect().bottom && r.top < innerHeight; };
addEventListener('hashchange', () => {
  const hash = location.hash.slice(1);
  const v = VIEWS.includes(hash) ? hash : 'questions';
  if (v !== state.view) { const sel = $('#view .sel'); place[state.view] = { y: scrollY, sel: Boolean(sel && inSight(sel)) }; }
  closeSource(false);
  state.view = v;
  state.preview = null; keyNav = false;
  if (v !== 'questions') state.back = null;
  if (!keepHi) state.hi = -1;
  keepHi = false;
  render();
  const was = toTop ? null : place[v];
  window.scrollTo({ top: was ? was.y : 0 });
  const sel = $('#view .sel');
  if (sel && (showSel || (was && was.sel))) reveal(sel, false);
  toTop = false; showSel = false;
});

// ---------- definitions on hover or focus ----------

const tipEl = h('div', { id: 'tip', role: 'tooltip', hidden: true });
document.body.append(tipEl);
let tipFor = null;
function showTip(el) {
  if (tipFor === el) return;
  tipFor = el;
  tipEl.textContent = el.dataset.tip;
  tipEl.hidden = false;
  const r = el.getBoundingClientRect();
  const w = tipEl.offsetWidth, hgt = tipEl.offsetHeight;
  const left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
  const above = r.top - hgt - 6;
  tipEl.style.left = `${left}px`;
  tipEl.style.top = `${above >= 4 ? above : r.bottom + 6}px`;
}
function hideTip() { tipFor = null; tipEl.hidden = true; }
const tipOf = (e) => (e.target.closest ? e.target.closest('[data-tip]') : null);
addEventListener('pointerover', (e) => { const el = tipOf(e); if (el) showTip(el); else hideTip(); });
addEventListener('focusin', (e) => { const el = tipOf(e); if (el) showTip(el); else hideTip(); });
addEventListener('focusout', hideTip);
addEventListener('scroll', hideTip, true);

// ---------- pointer and keys ----------

// A pointer event counts as movement only if the pointer really moved, so that a card
// redrawn under a resting pointer does not start a preview.
let lastXY = '';
addEventListener('pointermove', (e) => { lastXY = `${e.clientX},${e.clientY}`; }); // runs after the handlers on the options
const pointerMoved = (e) => `${e.clientX},${e.clientY}` !== lastXY;
// A button clicked with the pointer gives the keys back to the page.
addEventListener('click', (e) => { if (e.detail > 0 && document.activeElement && document.activeElement.tagName === 'BUTTON') document.activeElement.blur(); });

// A click outside the open drawer closes it and does nothing else, as Esc does: whatever sits
// under the pointer is not triggered. Two things are let through. Another footnote number
// switches the drawer to that source (and the open one closes it). A drag, which selects text
// in the page or starts inside the drawer, is not a click.
let down = null; // where the pointer went down while the drawer was open
addEventListener('pointerdown', (e) => { down = drawer.hidden ? null : { x: e.clientX, y: e.clientY, inside: drawer.contains(e.target) }; }, true);
addEventListener('click', (e) => {
  if (drawer.hidden || drawer.contains(e.target)) return;
  if (e.target.closest && e.target.closest('button.fn')) return;
  e.preventDefault();
  e.stopPropagation();
  const dragged = e.detail > 0 && down && (down.inside || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4);
  if (dragged) return;
  closeSource(false);
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
}, true);

let keyNav = false;
let keepHi = false;
let toTop = false;   // the next view change opens at the top of the page, not where the view was left
let showSel = false; // the next view change brings the selected row into sight
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    hideTip();
    if (!drawer.hidden) { closeSource(); e.preventDefault(); }
    else if (e.target.classList && e.target.classList.contains('xn')) { e.target.value = e.target.dataset.stored || ''; e.target.blur(); setHi(-1); }
    return;
  }
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { if (state.view === 'questions') { e.preventDefault(); go('routes'); } return; }
  // Cmd+Z undoes the last answer, except in a field, where it undoes typing.
  if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'z' && state.view === 'questions' && drawer.hidden && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName) && state.undos.length) { e.preventDefault(); return undo(); }
  if (e.metaKey || e.ctrlKey || e.altKey || !drawer.hidden) return;
  const t = e.target;
  const typing = t.tagName === 'INPUT' && t.type !== 'range';
  const onControl = t.tagName === 'BUTTON' || t.tagName === 'A';
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (onControl && (k === 'Enter' || k === ' ')) return; // the focused control handles it
  const done = () => e.preventDefault();
  // In a number field only Enter and the arrows act; an empty field gives the keys back on Backspace.
  if (typing) {
    if (k === 'Backspace' && t.value === '') { done(); t.blur(); return; }
    if (k === ' ') return done();
    if (!['Enter', 'ArrowUp', 'ArrowDown'].includes(k)) return;
  }

  if (k === 'q') { done(); return go('questions'); }
  if (k === 'r') { done(); return go('routes'); }
  if (k === 'b') { done(); return go('blockers'); }

  if (state.view === 'routes' || state.view === 'blockers') {
    const isRoutes = state.view === 'routes';
    if (k === 'ArrowDown' || k === 'ArrowUp') {
      done(); keyNav = true;
      const step = k === 'ArrowDown' ? 1 : -1;
      if (isRoutes) {
        const list = planList();
        const i = Math.max(0, list.findIndex((r) => r.id === state.sel));
        state.sel = list[Math.max(0, Math.min(list.length - 1, i + step))].id;
        state.selOpen = true;
      } else {
        const list = blockerRows();
        if (list.length) selectBlocker(list[Math.max(0, Math.min(list.length - 1, state.selBi + step))].premise, true);
        return;
      }
      return keepFocus(renderView);
    }
    if (!isRoutes && k === 'Enter' && state.selB) { done(); jumpTo(state.selB); }
    return;
  }

  // questions view
  const m = mode();
  const p = P[state.current];
  if (k === 'ArrowLeft') { done(); return nav(-1); }
  if (k === 'ArrowRight') { done(); return nav(1); }
  if (k === 'd' && p) { done(); state.def = !state.def; return render(); }
  if (k === 'z' && state.undos.length) { done(); return undo(); }
  if (k === 'Enter') { done(); return confirmCard(); }
  if (k === ' ') { done(); return dontKnow(); }
  if (m === 'options') {
    const opts = shownOpts(p);
    if (e.shiftKey && /^Digit[1-9]$/.test(e.code) && Number(e.code.slice(5)) <= opts.length) { done(); return toggleMark(p, opts[Number(e.code.slice(5)) - 1].id); }
    if (k === 'x' && state.hi >= 0 && state.hi < opts.length) { done(); return toggleMark(p, opts[state.hi].id); }
    // On a range row highlighted with the arrows, digits type the exact number into that row.
    if (!typing && /^[0-9.]$/.test(k) && p.type === 'threshold' && state.hiKeys && state.hi >= 0 && state.hi < opts.length) { const el = exactField(); if (el) { el.focus(); el.select(); return; } }
    if (/^[1-9]$/.test(k) && marksOf(p).length && Number(k) <= opts.length) { done(); return toggleMark(p, opts[Number(k) - 1].id); }
    if (/^[1-9]$/.test(k) && Number(k) <= opts.length) { done(); return commit(p.id, optVal(p, opts[Number(k) - 1])); }
    if (k === 'ArrowDown') { done(); return setHi(Math.min(opts.length, state.hi + 1), true); }
    if (k === 'ArrowUp') { done(); return setHi(state.hi < 0 ? opts.length : Math.max(0, state.hi - 1), true); }
    return;
  }
  if (m === 'mix') {
    const groups = shownOpts(p);
    if (k === 'ArrowDown' || k === 'ArrowUp') { done(); return setMixHi(Math.max(0, Math.min(groups.length - 1, state.hi + (k === 'ArrowDown' ? 1 : -1)))); }
    if (/^[1-9]$/.test(k) && Number(k) <= groups.length) { done(); state.hi = Number(k) - 1; return toggleGroup(p, groups[state.hi].id); }
    if (k === 'x' && groups[state.hi]) { done(); return toggleGroup(p, groups[state.hi].id); }
    if (k === 'a' && groups[state.hi]) { done(); return cycleHowMany(p, groups[state.hi].id); }
  }
});

// ---------- start ----------

load();
buildBoard();
state.view = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'questions';
render();
