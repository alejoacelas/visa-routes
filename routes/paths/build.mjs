// Builds paths.json from curation.mjs, replies.csv and the project's saved data.
// Run: node build.mjs        (from anywhere; no dependencies)
// Fails when a quote is not in its saved copy, when an evidence item has no source URL, or when
// a rule of the old model (data/routes.json) is not accounted for.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './curation.mjs';
import { deriveStatus, othersObjecting, STATUSES, ORDERING_RULE } from './evaluate.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROUTES = path.join(HERE, '..');
const PROJECT = path.join(ROUTES, '..'); // source files are recorded relative to this folder
const readJson = f => JSON.parse(fs.readFileSync(path.join(ROUTES, f), 'utf8'));
const routesData = readJson('data/routes.json');
const premises = readJson('data/premises.json');
const SOURCES = readJson('data/sources.json').sources;
const errors = [];
const fail = m => errors.push(m);

// ---------- quote checking ----------
const norm = s => String(s)
  .replace(/[‘’‚′]/g, "'").replace(/[“”„″]/g, '"')
  .replace(/[‐‑‒–—−]/g, '-').replace(/ /g, ' ')
  .replace(/\*\*|\\(?=["'])/g, '').replace(/""/g, '"').replace(/\s+/g, ' ').trim();
const fileCache = new Map();
const readNorm = rel => {
  if (!fileCache.has(rel)) {
    const abs = path.join(PROJECT, rel);
    fileCache.set(rel, fs.existsSync(abs) ? norm(fs.readFileSync(abs, 'utf8')) : null);
  }
  return fileCache.get(rel);
};
const quoteParts = q => norm(q).replace(/^"(.*)"$/, '$1').split(/\s*(?:\.\.\.|…)\s*/).filter(Boolean);
const inFile = (quote, rel) => { const t = readNorm(rel); return t != null && quoteParts(quote).every(p => t.includes(p)); };
const dirText = new Map();
const inDir = (quote, rel) => { // full text saved by the vetting collection; git-ignored, so checked only where present
  const abs = path.join(ROUTES, 'datasets/vetting/text', rel);
  if (!fs.existsSync(abs)) return null;
  if (!dirText.has(rel)) dirText.set(rel, norm(fs.readdirSync(abs).map(f => fs.readFileSync(path.join(abs, f), 'utf8')).join('\n')));
  return quoteParts(quote).every(p => dirText.get(rel).includes(p));
};

// ---------- sources ----------
const usedSources = {};
function resolveSource(item) {
  if (item.src.startsWith('vet:')) {
    const key = item.src.slice(4), v = C.VET[key];
    if (!v) { fail(`${item.id}: unknown document ${item.src}`); return null; }
    usedSources[item.src] = { id: item.src, title: v.title, url: v.url, date: v.date, dateKind: v.dateKind, savedCopy: v.file };
    return { id: item.src, file: v.file, textDir: v.textDir, quote: item.quote, date: v.date, dateKind: v.dateKind, summary: v.dateKind === 'analysis' };
  }
  const s = SOURCES[item.src];
  if (!s) { fail(`${item.id}: unknown source ${item.src}`); return null; }
  usedSources[s.id] = { id: s.id, title: s.title, url: s.url, date: s.checked, dateKind: 'checked', savedCopy: s.localFile, savedCopyIs: s.localFileIs };
  return { id: s.id, file: item.file ?? s.localFile, quote: item.quote ?? s.quote, date: s.checked, dateKind: 'checked', summary: s.localFileIs === 'summary' && !item.file };
}
function sourceRef(id) {
  const s = SOURCES[id];
  if (!s) { fail(`unknown source ${id}`); return; }
  usedSources[id] = { id, title: s.title, url: s.url, date: s.checked, dateKind: 'checked', savedCopy: s.localFile, savedCopyIs: s.localFileIs };
  return id;
}

// ---------- conditions ----------
const premiseById = Object.fromEntries(premises.premises.map(p => [p.id, p]));
const conditions = C.CONDITIONS.map(c => {
  const p = premiseById[c.from];
  const options = c.options
    ?? (c.optionsFrom === 'bands' ? p.bands.map(b => ({ id: b.id, label: b.label, lo: b.lo, hi: b.hi }))
      : c.optionsFrom === 'groups' ? p.groups.map(g => ({ id: g.id, label: g.label, examples: g.examples, detail: g.detail }))
        : p.values.map(v => ({ id: v.id, label: v.label })));
  const w = C.WORDS[c.id];
  if (!w?.short) fail(`condition ${c.id} has no short name in WORDS`);
  const worded = list => list.map(o => {
    if (!w?.phrase?.[o.id]) fail(`${c.id}.${o.id} has no phrase in WORDS`);
    return { ...o, phrase: w?.phrase?.[o.id], ...(w?.ask?.[o.id] ? { ask: w.ask[o.id] } : {}) };
  });
  const COHORT_PHRASE = { all: 'all of the visitors', some: 'some of the visitors', none: 'none of the visitors' };
  const ease = C.EASE[c.id];
  if (!ease || !C.EASE_LEVELS.some(l => l.id === ease[0])) fail(`condition ${c.id} has no ease level`);
  const out = { id: c.id, about: p.group, kind: c.kind, short: w?.short, ease: ease?.[0], easeReason: ease?.[1], question: p.question, detail: (c.detail ?? p.detail).replace(/\broute(s?)\b/g, 'path$1'), options: c.subgroups ? options.map(o => ({ ...o, phrase: COHORT_PHRASE[o.id] })) : worded(options) };
  if (c.subgroups) c = { ...c, subgroups: worded(c.subgroups) };
  for (const k of ['subgroups', 'present', 'alsoAccepts', 'comparedWith']) if (c[k]) out[k] = c[k];
  return out;
});
const condById = Object.fromEntries(conditions.map(c => [c.id, c]));
const answerKeys = c => (c.subgroups || c.options).map(o => o.id);

// ---------- paths ----------
const J_CATS = [C.RS, C.STS, C.SP];
const precedentData = readJson('sevis/hosts/sponsor-precedents.json');
const deciders = structuredClone(C.DECIDERS);
const groups = [], paths = [];
const feeOf = (route, cat) => {
  const routeFee = route.perVisaCost, catFee = routesData.categories[cat].perVisaCost;
  const f = routeFee ?? catFee;
  const usd = routeFee?.byCategory?.[cat] ?? f.usd;
  const kind = routeFee ? (f.basis === 'sponsor' ? 'published by the sponsor' : 'published in part; the rest assumed')
    : (f.basis === 'judgment' ? 'not published by this sponsor; mid-point of other sponsors\' fees' : f.basis === 'practitioner' ? 'practitioner estimates' : 'published');
  const amountIs = routeFee ? (f.basis === 'sponsor' ? 'published' : 'published-in-part') : f.basis === 'judgment' ? 'estimated-from-other-sponsors' : f.basis === 'practitioner' ? 'practitioner-estimate' : 'published';
  return { usd, amountIs, for: 'one participant, six-month stay where length matters', what: f.parts, basis: kind, note: f.reason, sources: (f.sources || []).map(sourceRef).filter(Boolean) };
};
const HOME_RULE = { text: 'A J-1 visitor owes two years in their home country before an H, L or immigrant visa when the stay is funded by the US or home government, or when their country lists their field on the Exchange Visitor Skills List. It follows the stay; no decider weighs it. Waivers by no-objection statement are routine.', sources: ['usc1182e', 'data-212e-waivers'] };

for (const route of routesData.routes) {
  const groupId = C.GROUP_OF[route.id];
  if (!groupId) { fail(`route ${route.id} has no group`); continue; }
  const isSponsor = route.kind === 'sponsor';
  let group = groups.find(g => g.id === groupId);
  if (!group) {
    group = { id: groupId, label: groupId === 'other-sponsor' ? 'J-1 through a sponsor not listed here' : route.label, kind: isSponsor ? 'j1-sponsor' : route.group === 'exchange' ? 'j1-generic' : route.group,
      contact: route.effort ? { channel: route.effort.channel, contacts: route.effort.contacts, note: route.effort.note } : null,
      notes: (C.PATH_NOTES[groupId] || []).map(n => ({ ...n, src: undefined, quote: undefined, source: n.src ? noteSource(n, groupId) : undefined })), paths: [] };
    groups.push(group);
    if (isSponsor) deciders[groupId] = { label: route.label, kind: 'sponsor' };
  }
  for (const cat of route.categories) {
    const isScholar = J_CATS.includes(cat);
    const id = isScholar ? `${groupId}.${C.CATEGORY_SLUG[cat]}` : groupId;
    const family = isScholar ? 'j1-scholar' : groupId;
    const sponsorDecider = isSponsor ? groupId : groupId === 'other-sponsor' ? 'unlisted-sponsor' : 'any-umbrella-sponsor';
    const catData = routesData.categories[cat];
    const p = {
      id, group: groupId, family, category: cat.startsWith('j') ? cat : null,
      label: isScholar ? `${group.label === 'J-1 through a sponsor not listed here' ? 'A sponsor not listed here' : group.label}: ${catData.label.replace('J-1 ', '')}` : route.label,
      decider: C.CHAINS[family][0].decider === '@sponsor' ? sponsorDecider : C.CHAINS[family][0].decider,
      steps: C.CHAINS[family].map(s => ({ id: s.id, label: s.label, decider: s.decider === '@sponsor' ? sponsorDecider : s.decider, conditions: s.conditions, ...(s.measure ? { measure: s.measure } : { unknownBecause: s.unknownBecause }) })),
      cells: {}, evidence: [], precedents: null,
      practical: {
        contact: group.contact, fees: feeOf(route, cat),
        maxStay: { months: catData.maxStayMonths.value, note: catData.maxStayMonths.note, sources: catData.maxStayMonths.sources.map(sourceRef).filter(Boolean) },
        ...(cat.startsWith('j') ? { twoYearHomeRule: { text: HOME_RULE.text, sources: HOME_RULE.sources.map(sourceRef) } } : {}),
      },
      notes: group.notes,
    };
    paths.push(p); group.paths.push(id);
  }
}
function noteSource(n, where) {
  const r = resolveSource({ id: `note on ${where}`, src: n.src, quote: n.quote });
  if (r && n.quote && !inFile(n.quote, r.file)) fail(`note on ${where}: quote not found in ${r.file}: ${n.quote}`);
  return r?.id;
}
const pathById = Object.fromEntries(paths.map(p => [p.id, p]));

// ---------- evidence ----------
const evidence = {};
const authored = [...C.ITEMS];

// Named past placements, from the placement-file analysis.
const catName = { 'Research Scholar': C.RS, Specialist: C.SP };
for (const [routeId, s] of Object.entries(precedentData.sponsors)) {
  const g = C.GROUP_OF[routeId];
  for (const pr of s.precedents) {
    const category = pr.category.replace(/\s*\(\d+\)$/, '');
    const cell = C.PRECEDENT_CELLS[pr.host];
    authored.push({
      id: `${g}.precedent.${pr.host.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`, type: 'precedent', dir: 'for', by: g, on: [`${g}.${C.CATEGORY_SLUG[catName[category]]}`], cats: [catName[category]],
      cond: cell?.cond ?? null, answers: cell?.answers ?? [], src: 'vet:sevis-precedents', quote: pr.host,
      host: pr.host, place: pr.place, category: pr.category, years: pr.years, hostEvidence: pr.evidence,
      text: `${deciders[g].label} placed a ${category} at ${pr.host} (${pr.place}) in ${pr.years}. ${cell?.note ?? 'The host was small, new or both; its tax records do not show which condition here it matches.'}`,
    });
  }
}
C.VET['sevis-precedents'] = { title: `Small or young hosts in the J-1 placement file, ${precedentData.years}, matched to IRS records and checked by hand (sevis/hosts/sponsor-precedents.json)`, url: 'https://github.com/Institute-for-Progress/OPT-observatory', date: '2026-12-06', dateKind: 'analysis-of-records', file: 'routes/sevis/hosts/sponsor-precedents.json' };

// Stated staff minimums against intern placements that happened (cross-checks/FINDINGS.md).
const CROSS = [
  ['cultural-vistas', 'Cultural Vistas', '| Cultural Vistas | 5 full-time on site | 406 | 8 / 44 |', 'a stated minimum of five full-time staff on site', 406, 8, 44],
  ['interexchange', 'InterExchange', '| InterExchange | 3 full-time on site | 157 | 4 / 8 |', 'a stated minimum of three full-time staff on site', 157, 4, 8],
  ['greenheart', 'Greenheart', '| Greenheart | 5 full-time on site | 110 | 1 / 5 |', 'a stated minimum of five full-time staff on site', 110, 1, 5],
  ['aic', 'American Immigration Council', '| American Immigration Council | 6 on payroll | 53 | 1 / 3 |', 'a stated minimum of six on payroll', 53, 1, 3],
  ['ciee', 'CIEE', '| CIEE | none stated | 1,192 | 21 / 96 |', 'no stated minimum', 1192, 21, 96],
  ['intrax', 'Intrax', '| Intrax | 1 intern per 5 employees | 313 | 3 / 25 |', 'a stated ratio of one intern per five employees', 313, 3, 25],
];
for (const [g, name, row, rule, matched, zero, few] of CROSS) {
  authored.push({
    id: `${g}.it.small-hosts-placed`, type: 'precedent', dir: 'for', by: g, on: C.GROUP_OF[Object.keys(C.GROUP_OF).find(k => C.GROUP_OF[k] === g)] ? [g, 'j1-intern-trainee'] : ['j1-intern-trainee'], cats: [C.IT], cond: 'hostStaff', answers: ['zero', '1to4'],
    src: 'vet:cross-checks', quote: row, aggregate: { matchedNonprofitHosts: matched, reportingNoEmployees: zero, reportingOneToFour: few }, category: 'Intern', years: precedentData.years,
    text: `${name} has ${rule} for intern hosts. Of its ${matched.toLocaleString('en-US')} intern hosts matched to nonprofit tax records, ${zero} reported no employees and ${few} reported one to four. Published staff minimums have not been absolute bars. The counts cover nonprofit hosts only, and a tax return's headcount is for the whole organisation in one year, not the site.`,
  });
}

// Sponsor replies.
function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some(c => c !== '')) rows.push(row); row = []; }
    else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); if (row.some(c => c !== '')) rows.push(row); }
  const [head, ...body] = rows;
  return body.map(r => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}
const REPLY_HEADER = 'id,date,sponsor,categories,condition,answers,direction,quote,summary,question_asked,channel,source_url,state,date_asked';
// PATHS_REPLIES and PATHS_OUT let test.mjs build from a trial replies file without touching the real ones.
const replyText = fs.readFileSync(process.env.PATHS_REPLIES || path.join(HERE, 'replies.csv'), 'utf8');
if (replyText.split(/\r?\n/)[0].trim() !== REPLY_HEADER) fail(`replies.csv: the first line must be ${REPLY_HEADER}`);
const slugToCat = Object.fromEntries(Object.entries(C.CATEGORY_SLUG).map(([k, v]) => [v, k]));
const replies = parseCsv(replyText);
// One row is one question put to one sponsor. state "asked" = sent, no answer yet; "answered" = the
// row also holds the reply, which becomes an evidence item. An empty state means answered.
const enquiries = [];
const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d);
for (const r of replies) {
  const where = `replies.csv ${r.id || '(no id)'}`;
  const state = r.state || 'answered';
  if (!['asked', 'answered'].includes(state)) fail(`${where}: state must be asked or answered`);
  if (!/^[a-z0-9.-]+$/.test(r.id)) fail(`${where}: id must be lower-case letters, digits, dots and hyphens`);
  if (enquiries.some(q => q.id === r.id)) fail(`${where}: id is used twice`);
  if (!groups.some(g => g.id === r.sponsor && g.kind === 'j1-sponsor')) fail(`${where}: sponsor must be one of ${groups.filter(g => g.kind === 'j1-sponsor').map(g => g.id).join(', ')}`);
  const cats = r.categories ? r.categories.split(';').map(s => slugToCat[s.trim()]) : J_CATS;
  if (cats.some(c => !c)) fail(`${where}: categories must be from ${Object.keys(slugToCat).join('; ')}`);
  const answers = r.answers ? r.answers.split(';').map(s => s.trim()) : [];
  if (r.condition && !condById[r.condition]) fail(`${where}: unknown condition ${r.condition}`);
  else if (r.condition) for (const a of answers) if (!answerKeys(condById[r.condition]).includes(a)) fail(`${where}: "${a}" is not an answer to ${r.condition}`);
  if (r.condition && !answers.length) fail(`${where}: names a condition but no answers`);
  if (r.date_asked && !isDate(r.date_asked)) fail(`${where}: date_asked must be YYYY-MM-DD`);
  enquiries.push({ id: r.id, sponsor: r.sponsor, categories: cats, condition: r.condition || null, answers, state, dateAsked: r.date_asked || null, question: r.question_asked || null,
    channel: r.channel || null, dateAnswered: state === 'answered' ? r.date : null, reply: state === 'answered' ? `reply.${r.id}` : null });
  if (state === 'asked') {
    if (!r.date_asked) fail(`${where}: an asked row needs date_asked`);
    if (!r.question_asked) fail(`${where}: an asked row needs question_asked`);
    if (r.quote || r.direction) fail(`${where}: an asked row has no quote or direction yet; set state to answered when the reply arrives`);
    continue;
  }
  if (!isDate(r.date)) fail(`${where}: date must be YYYY-MM-DD`);
  if (!/^https?:\/\//.test(r.source_url)) fail(`${where}: source_url is required`);
  if (!r.quote) fail(`${where}: quote is required`);
  C.VET[`reply-${r.id}`] = { title: `Reply from ${deciders[r.sponsor]?.label ?? r.sponsor}, ${r.date}${r.channel ? ` (${r.channel})` : ''}`, url: r.source_url, date: r.date, dateKind: 'reply', file: 'routes/paths/replies.csv' };
  authored.push({ id: `reply.${r.id}`, type: 'reply', dir: r.direction, by: r.sponsor, on: [r.sponsor], cats, cond: r.condition || null, answers,
    src: `vet:reply-${r.id}`, quote: r.quote, text: r.summary || r.quote, questionAsked: r.question_asked || undefined, dateAsked: r.date_asked || undefined, date: r.date });
}

const DIRS = ['closes', 'against', 'neutral', 'for', 'allows'];
const TYPES = ['written-rule', 'form-question', 'precedent', 'measured-rate', 'refusal-reason', 'reply'];
const appeals = parseCsv(fs.readFileSync(path.join(ROUTES, 'datasets/appeals/relevant.csv'), 'utf8'));

for (const it of authored) {
  if (evidence[it.id]) { fail(`duplicate evidence id ${it.id}`); continue; }
  if (!TYPES.includes(it.type)) fail(`${it.id}: unknown type ${it.type}`);
  if (!DIRS.includes(it.dir)) fail(`${it.id}: direction must be one of ${DIRS.join(', ')}`);
  if (it.type === 'written-rule' && it.dir === 'for') fail(`${it.id}: a written rule allows, closes or counts against; "for" is for precedents`);
  if (it.scopeUnclear && it.dir === 'closes') fail(`${it.id}: a statement whose scope is unclear cannot close a path`);
  if (!deciders[it.by] && !['greenheart', 'interexchange', 'aiesec'].includes(it.by)) fail(`${it.id}: unknown decider ${it.by}`);
  const cond = it.cond ? condById[it.cond] : null;
  if (it.cond && !cond) fail(`${it.id}: unknown condition ${it.cond}`);
  if (cond) for (const a of it.answers) if (!answerKeys(cond).includes(a)) fail(`${it.id}: "${a}" is not an answer to ${it.cond}`);
  if (cond && !it.answers.length) fail(`${it.id}: names a condition but no answers`);
  const src = resolveSource(it);
  if (!src) continue;
  if (!usedSources[src.id].url) fail(`${it.id}: source ${src.id} has no URL`);
  if (!src.quote) fail(`${it.id}: no quote`);
  else if (it.type !== 'reply') { // a reply's saved copy is its row in replies.csv
    if (!inFile(src.quote, src.file)) fail(`${it.id}: quote not found in ${src.file}: ${src.quote}`);
    // Where the saved text breaks the sentence (form blanks, two-column PDFs) the item names the fragments to look for.
    if (src.textDir) for (const q of it.savedTextHas ?? [src.quote]) if (inDir(q, src.textDir) === false) fail(`${it.id}: not found in the saved text under datasets/vetting/text/${src.textDir}: ${q}`);
  }
  const quoteIs = it.ourWords ? 'our-note' : src.summary ? 'our-summary' : it.type === 'precedent' ? 'record' : 'verbatim';
  let direction = it.dir, directionNote;
  // Only the decider's own words can close a path or count as acceptance.
  if (it.type === 'written-rule' && quoteIs !== 'verbatim' && (direction === 'closes' || direction === 'allows')) {
    directionNote = `Authored as "${direction}". Read as "${direction === 'closes' ? 'against' : 'neutral'}" because the saved text is our summary of the page, not the decider's words.`;
    direction = direction === 'closes' ? 'against' : 'neutral';
  }
  const e = {
    id: it.id, type: it.type, direction, ...(directionNote ? { directionNote } : {}), origin: C.BINDS_ALL.includes(it.by) ? 'general' : 'decider', by: it.by, byLabel: deciders[it.by]?.label ?? it.by[0].toUpperCase() + it.by.slice(1),
    categories: it.cats ?? null, ...(it.scopeUnclear ? { scopeUnclear: true } : {}), condition: it.cond ?? null, answers: it.answers ?? [],
    text: it.text, quote: norm(src.quote).replace(/^"(.*)"$/, '$1'), quoteIs, ...(it.question ? { question: it.question } : {}),
    source: src.id, alsoSources: (it.also || []).map(sourceRef).filter(Boolean), date: it.date ?? src.date, dateKind: it.dateKind ?? src.dateKind,
    paths: [], outOfScopeOn: [],
  };
  for (const k of ['host', 'place', 'category', 'years', 'hostEvidence', 'aggregate', 'decisions', 'questionAsked', 'dateAsked']) if (it[k] != null) e[k] = it[k];
  if (it.appealsTheme) { // counts recomputed from the coded decisions, so the quote cannot drift from the data
    const rows = appeals.filter(r => (!it.appealsCategory || r.category === it.appealsCategory) && r.themes.split(/[;|,]\s*/).includes(it.appealsTheme));
    const by = o => rows.filter(r => r.outcome === o).length;
    e.counts = { decisions: rows.length, dismissed: by('dismissed'), remanded: by('remanded'), sustained: by('sustained'), population: 'appealed denials only, 2015 to 2026', file: 'routes/datasets/appeals/relevant.csv' };
    const nums = (norm(src.quote).match(/\d+/g) || []).map(Number);
    if (!nums.includes(rows.length) || !nums.includes(by('dismissed'))) fail(`${it.id}: the quote's counts (${nums}) do not match relevant.csv (${rows.length} decisions, ${by('dismissed')} dismissed)`);
  }
  if (it.measureKey) e.measure = it.measureKey;
  if (it.savedTextHas) e.checkedAgainst = 'fragments of the saved text';
  e._on = it.on;
  evidence[it.id] = e;
}

// ---------- attach evidence to paths and derive each cell ----------
for (const e of Object.values(evidence)) {
  for (const target of e._on) if (!pathById[target] && !groups.some(g => g.id === target) && !C.CHAINS[target]) fail(`${e.id}: "${target}" is not a path, group or family`);
  for (const p of paths) {
    if (!e._on.some(t => t === p.id || t === p.group || t === p.family)) continue;
    const inScope = !e.categories || !p.category || e.categories.includes(p.category);
    if (!inScope) { if (e.by === p.group) { e.outOfScopeOn.push(p.id); (p._out ||= []).push(e); } continue; }
    e.paths.push(p.id); p.evidence.push(e.id); (p._in ||= []).push(e);
  }
  delete e._on;
}
for (const e of Object.values(evidence)) if (!e.paths.length) fail(`${e.id}: attaches to no path`);

const binds = (e, p) => C.BINDS_ALL.includes(e.by) || e.by === p.group;
for (const p of paths) {
  const used = new Set(p.steps.flatMap(s => s.conditions));
  for (const e of p._in || []) if (e.condition && !used.has(e.condition)) fail(`${e.id}: condition ${e.condition} is not weighed at any step of ${p.id}`);
  for (const condId of used) {
    const cond = condById[condId];
    if (cond.comparedWith) continue;
    p.cells[condId] = {};
    for (const key of answerKeys(cond)) {
      const mine = (p._in || []).filter(e => e.condition === condId && e.answers.includes(key))
        .map(e => ({ id: e.id, type: e.type, date: e.date, direction: e.direction === 'closes' && !binds(e, p) ? 'against' : e.direction }));
      const out = (p._out || []).filter(e => e.condition === condId && e.answers.includes(key)).map(e => e.id);
      const bad = mine.some(i => i.direction === 'closes' || i.direction === 'against'), good = mine.some(i => i.direction === 'allows' || i.direction === 'for');
      const asked = enquiries.filter(q => q.sponsor === p.group && q.categories.includes(p.category) && q.condition === condId && q.answers.includes(key));
      const done = asked.filter(q => q.state === 'answered'), last = (done.length ? done : asked).sort((a, b) => String(b.dateAnswered ?? b.dateAsked).localeCompare(String(a.dateAnswered ?? a.dateAsked)))[0];
      const enquiry = last ? { state: done.length ? 'answered' : 'asked', dateAsked: last.dateAsked, question: last.question, ...(done.length ? { dateAnswered: last.dateAnswered, replies: done.map(q => q.reply) } : {}), enquiries: asked.map(q => q.id) } : null;
      p.cells[condId][key] = { status: deriveStatus(mine), evidence: mine.map(({ id, direction }) => ({ id, direction, origin: evidence[id].origin })), outOfScope: out, ...(bad && good ? { mixed: true } : {}), ...(enquiry ? { enquiry } : {}) };
    }
  }
  // Past placements: what the placement file can and cannot show for this path.
  const routeId = Object.keys(C.GROUP_OF).find(k => C.GROUP_OF[k] === p.group && precedentData.sponsors[k]);
  const s = routeId && precedentData.sponsors[routeId];
  const items = p.evidence.filter(id => evidence[id].type === 'precedent' && !evidence[id].aggregate);
  if (p.family === 'j1-intern-trainee') p.precedents = { coverage: 'in-data', period: precedentData.years, note: 'Intern placements were cross-checked sponsor by sponsor against stated staff minimums; see the hostStaff cells.', items: p.evidence.filter(id => evidence[id].aggregate) };
  else if (p.family !== 'j1-scholar' || !s) p.precedents = { coverage: 'not-applicable', note: p.family === 'j1-scholar' ? 'No sponsor is named, so there are no placements to look up.' : 'No sponsor decides this path.', items };
  else if (s.scholarSince || C.CATEGORY_SINCE[p.id]) p.precedents = { coverage: 'too-new-to-show', since: C.CATEGORY_SINCE[p.id]?.since ?? s.scholarSince, period: precedentData.years, items,
    note: `${C.CATEGORY_SINCE[p.id]?.sourceNote ?? `This sponsor began these categories in ${s.scholarSince}.`} The placement file ends in 2023, so it cannot show a placement here. No precedent means too new to show, not that the sponsor never accepts such hosts.` };
  else if (p.category === C.STS) p.precedents = { coverage: 'category-not-in-data', period: precedentData.years, items, note: 'The placement file has no Short-term Scholar rows, so it cannot show a placement in this category.' };
  else p.precedents = { coverage: 'in-data', period: precedentData.years, hostsOutsideUniversities: s.hosts, placements: s.placements, items,
    note: `${s.hosts} hosts and ${s.placements} Research Scholar and Specialist placements at sites other than the sponsor's own, universities, hospitals and government bodies. ${items.length ? `${items.length} small or young host${items.length > 1 ? 's' : ''} found in this category.` : 'No small or young host found in this category among those matched to tax records; most hosts could not be matched.'}` };
  delete p._in; delete p._out;
}

// ---------- measures ----------
const fmt = n => n.toLocaleString('en-US');
const measures = {};
function measure(key, m) {
  const s = m.source.startsWith('vet:') ? (usedSources[m.source] ||= (v => ({ id: m.source, title: v.title, url: v.url, date: v.date, dateKind: v.dateKind, savedCopy: v.file }))(C.VET[m.source.slice(4)])) : usedSources[sourceRef(m.source)];
  const file = m.file ?? s.savedCopy;
  for (const n of m.check ?? [m.numerator, m.denominator].filter(x => x != null).map(fmt)) if (!readNorm(file)?.includes(n)) fail(`measure ${key}: ${n} not found in ${file}`);
  delete m.check; delete m.file;
  measures[key] = { ...m, rate: m.rate ?? Math.round(1000 * m.numerator / m.denominator) / 1000 };
}
const consular = (key, cls, source, refused, total, caveat) => measure(key, { label: `${cls} visa applications refused at consulates`, counts: 'refused', numerator: refused, denominator: total,
  population: `All ${cls} visa applications decided worldwide, every nationality`, period: 'FY2024', source, caveat });
const J_CAVEAT = 'Covers every J-1 category, including summer work travel and au pairs; no figure exists for scholars alone or by sponsor. A refusal later overcome is still counted.';
consular('consular.j1', 'J-1', 'niv-fy2024-j1', 39747, 362567, J_CAVEAT);
consular('consular.o1', 'O-1', 'niv-fy2024-o1', 1212, 20669, 'A refusal later overcome is still counted.');
consular('consular.h1b', 'H-1B', 'niv-fy2024-h1b', 6298, 225957, 'A refusal later overcome is still counted.');
consular('consular.e3', 'E-3', 'niv-fy2024-e3-h1b1', 96, 4029, 'Principal applicants only. There is no petition, so this decision also covers whether the job and the person qualify.');
consular('consular.h1b1', 'H-1B1', 'niv-fy2024-e3-h1b1', 218, 3288, 'There is no petition, so this decision also covers whether the job and the person qualify.');
consular('consular.tn', 'TN', 'niv-fy2024-tn', 11645, 27317, 'TN visas are needed almost only by Mexicans. Canadians apply at the border, where decisions are not published.');
const bRows = parseCsv(fs.readFileSync(path.join(ROUTES, 'data/fy2025-b-refusals.csv'), 'utf8'));
consular('consular.b', 'B-1/B-2', 'data-b-refusal', 2497104, 8995108, 'Varies widely by nationality: see the breakdown. A refusal later overcome is still counted.');
measures['consular.b'].breakdown = { by: 'nationality', period: 'FY2025', what: 'Adjusted refusal rate for B visas, percent. State publishes the rate only, not the counts.', source: sourceRef('V51'),
  rows: bRows.map(r => ({ nationality: r.nationality, refusedPercent: Number(r.fy2025_adjusted_b_refusal_percent) })) };
measure('esta.denial', { label: 'ESTA applications denied', counts: 'denied', numerator: null, denominator: null, rate: 0.0118, check: ['1.18%'],
  population: 'All ESTA applications', period: 'FY2020', source: 'data-esta-denial', caveat: 'CBP gave percentages only, in testimony: 0.56% in FY2018, 0.80% in FY2019, 1.18% in FY2020. Nothing newer is published.', earlier: [{ period: 'FY2018', rate: 0.0056 }, { period: 'FY2019', rate: 0.008 }] });
measure('uscis.o', { label: 'O petitions denied by USCIS', counts: 'denied', numerator: 1948, denominator: 29733 + 1948, check: ['29,733', '1,948'],
  population: 'All O-1 and O-2 petitions decided, every petitioner', period: 'FY2025', source: 'vet:employers', caveat: 'O-1 and O-2 together; USCIS publishes nothing by petitioner size or for O-1A alone.' });
const emp = readJson('datasets/employers/summary.json');
const all = emp.all_employers_initial['FY2021-26'];
const BANDS = { b_under_100k: 'Nonprofits with income under $100,000', c_100k_500k: '$100,000 to $500,000', d_500k_1m: '$500,000 to $1 million', e_1m_5m: '$1 million to $5 million', f_5m_50m: '$5 million to $50 million', g_50m_plus: '$50 million or more' };
measure('uscis.h1b', { label: 'First-time H-1B petitions denied by USCIS', counts: 'denied', numerator: all.den, denominator: all.appr + all.den, check: [],
  population: 'All first-time H-1B petitions decided, every employer, cap-subject and cap-exempt together', period: 'FY2021 to FY2026', source: 'vet:employers',
  caveat: 'No data records whether a petition was cap-exempt. The breakdown covers nonprofits matched to IRS records, by yearly income; income stands in for size.',
  breakdown: { by: 'nonprofit income band', period: 'FY2021 to FY2026', what: 'First-time H-1B workers denied, of those decided, at nonprofits matched to IRS records.', file: 'routes/datasets/employers/summary.json',
    rows: emp.matched_by_band.filter(b => b.years === 'FY2021-26' && BANDS[b.band]).map(b => ({ band: BANDS[b.band], denied: b.init_den, decided: b.init_appr + b.init_den, rate: Math.round(1000 * b.init_den / (b.init_appr + b.init_den)) / 1000, employers: b.employers_with_initial })) } });
for (const p of paths) for (const s of p.steps) if (s.measure && !measures[s.measure]) fail(`${p.id}: unknown measure ${s.measure}`);

// ---------- every rule of the old model is accounted for ----------
const oldRules = [...Object.values(routesData.ruleSets).flatMap(s => s.rules), ...Object.values(routesData.categories).flatMap(c => c.rules || []), ...routesData.routes.flatMap(r => r.rules || [])];
const oldTerms = [...Object.values(routesData.ruleSets).flatMap(s => s.participants || []), ...Object.values(routesData.categories).flatMap(c => c.participants || []), ...routesData.routes.flatMap(r => r.participants || [])];
const accounting = [];
const account = (kind, list, map) => {
  for (const id of [...new Set(list.map(x => x.id))]) {
    const a = map[id], old = list.find(x => x.id === id);
    if (a == null) { fail(`old ${kind} ${id} is not accounted for in curation.mjs`); continue; }
    const carried = typeof a === 'string' ? [] : a.carried;
    for (const c of carried) if (!evidence[c]) fail(`old ${kind} ${id}: carried evidence ${c} does not exist`);
    accounting.push({ old: id, kind, was: kind === 'rule' ? (old.kind === 'hard' ? 'hard cut' : old.kind === 'allow' ? 'allowance' : 'multiplier') : 'participant term', basis: old.basis, carriedAs: carried, note: typeof a === 'string' ? a : a.note });
  }
  for (const id of Object.keys(map)) if (!list.some(x => x.id === id)) fail(`curation.mjs accounts for ${kind} ${id}, which is not in data/routes.json`);
};
account('rule', oldRules, C.OLD_RULES);
account('term', oldTerms, C.OLD_TERMS);

const dropped = [
  { what: 'Base probability of each route', why: 'Judged numbers (for example 0.6 for a catalogue sponsor). No decider or dataset gives them.' },
  { what: 'Multipliers on rules', why: 'A sourced statement was turned into a number by judgment (0.5 for a residential site, 0.7 for no staff). The statement is kept as evidence; the number is gone.' },
  { what: 'Expected value, effort levels and the ranking built on them', why: 'They multiplied judged numbers. Paths are ordered by what is written down instead.' },
  { what: 'Shares of participants per nationality group and the base rates behind "a few" or "most"', why: 'Judged weights. Cohort questions now take all, some or none, and a path closed for some participants is shown as closed for part.' },
  { what: 'The two-year home rule as a question', why: 'It is a consequence after the stay, not something a decider weighs. Kept as a practical fact on J-1 paths.' },
  { what: 'Fee budget as a filter', why: 'Kept as a comparison against each path\'s known fees; it closes nothing.' },
  ...accounting.filter(a => !a.carriedAs.length).map(a => ({ what: `Old ${a.kind} ${a.old}`, why: a.note })),
];

// ---------- a default question for every answer a decider could be asked about ----------
const RAISED = ['closed-in-writing', 'obstacle-in-writing', 'obstacle-in-outcomes', 'asked-on-form', 'addressed-in-writing'];
for (const p of paths) for (const [c, byKey] of Object.entries(p.cells)) for (const [k, cl] of Object.entries(byKey)) {
  const others = cl.status === 'silent' && othersObjecting({ paths }, p.id, c, k).length;
  if (!others && !RAISED.includes(cl.status)) continue;
  const opt = (condById[c].subgroups || condById[c].options).find(o => o.id === k);
  if (!opt.ask) fail(`${c}.${k} can be raised with a decider (${p.id}) but has no default question in WORDS`);
}

// ---------- gaps ----------
const gapList = [];
const tag = (obj, id) => { if (!(obj.gaps ||= []).includes(id)) obj.gaps.push(id); };
for (const g of C.GAPS) {
  const on = g.on, at = { evidence: [...(on.evidence || [])], groups: on.groups || [], paths: on.paths || [], conditions: on.conditions || [], measures: on.measures || [], steps: on.steps || [], cells: [] };
  if (on.evidenceWhere === 'summary-written-rule') at.evidence.push(...Object.values(evidence).filter(e => e.type === 'written-rule' && e.quoteIs === 'our-summary').map(e => e.id));
  if (on.evidenceWhere === 'fragment-checked') at.evidence.push(...Object.values(evidence).filter(e => e.checkedAgainst).map(e => e.id));
  for (const id of at.evidence) evidence[id] ? tag(evidence[id], g.id) : fail(`gap ${g.id}: no evidence item ${id}`);
  for (const id of at.groups) groups.find(x => x.id === id) ? tag(groups.find(x => x.id === id), g.id) : fail(`gap ${g.id}: no group ${id}`);
  for (const id of at.paths) pathById[id] ? tag(pathById[id], g.id) : fail(`gap ${g.id}: no path ${id}`);
  for (const id of at.conditions) condById[id] ? tag(condById[id], g.id) : fail(`gap ${g.id}: no condition ${id}`);
  for (const id of at.measures) measures[id] ? tag(measures[id], g.id) : fail(`gap ${g.id}: no measure ${id}`);
  for (const id of at.steps) { const hit = paths.flatMap(p => p.steps).filter(s => s.id === id && !s.measure); hit.length ? hit.forEach(s => tag(s, g.id)) : fail(`gap ${g.id}: no unmeasured step ${id}`); }
  for (const c of on.cells || []) for (const p of paths.filter(p => (c.paths || []).includes(p.id) || (c.groups || []).includes(p.group))) for (const k of c.answers) {
    if (!p.cells[c.condition]?.[k]) { fail(`gap ${g.id}: ${p.id} has no cell ${c.condition}.${k}`); continue; }
    tag(p.cells[c.condition][k], g.id); at.cells.push({ path: p.id, condition: c.condition, answer: k });
  }
  if (!Object.values(at).some(v => v.length)) fail(`gap ${g.id} attaches to nothing`);
  gapList.push({ id: g.id, section: g.section, title: g.title, statement: [g.title, g.statement].filter(Boolean).join(' '), settledBy: g.settledBy, attachesTo: at });
}
const gapsMd = `# Gaps: where the evidence is thin, and what would settle each

Written by \`build.mjs\` from the \`GAPS\` list in \`curation.mjs\`; edit it there. The same list is in \`paths.json\` under \`gaps\`, each attached to what it qualifies.
` + C.GAP_SECTIONS.map(([id, title]) => `\n## ${title}\n\n` + C.GAPS.filter(g => g.section === id).map(g => `- **${g.title}**${g.statement ? ` ${g.statement}` : ''}${g.settledBy ? ` Settled by: ${g.settledBy}.` : ''}`).join('\n') + '\n').join('');
for (const g of C.GAPS) if (!C.GAP_SECTIONS.some(([id]) => id === g.section)) fail(`gap ${g.id}: unknown section ${g.section}`);

if (errors.length) { console.error(`${errors.length} problem${errors.length > 1 ? 's' : ''}:\n- ` + errors.join('\n- ')); process.exit(1); }

const byType = {};
for (const e of Object.values(evidence)) byType[e.type] = (byType[e.type] || 0) + 1;
const model = {
  meta: {
    what: 'For a US host with given conditions: each path to a visa as a chain of steps, each step\'s decider and best measured rate, and the sourced evidence on how each decider treats each condition. See README.md.',
    builtBy: 'routes/paths/build.mjs', orderingRule: ORDERING_RULE,
    counts: { gaps: gapList.length, enquiries: enquiries.length, paths: paths.length, groups: groups.length, conditions: conditions.length, evidence: Object.keys(evidence).length, evidenceByType: byType, replies: replies.length, measures: Object.keys(measures).length },
  },
  statuses: STATUSES,
  evidenceTypes: [
    { id: 'written-rule', meaning: 'A sentence the decider or a regulator published. Quoted verbatim unless quoteIs says otherwise.' },
    { id: 'form-question', meaning: 'A question or field on the decider\'s form. It shows the answer is collected, not which answer is accepted.' },
    { id: 'precedent', meaning: 'A named host where the decider placed a visitor, or a count of such hosts, from the placement file FY2004-2023.' },
    { id: 'measured-rate', meaning: 'A count of decisions with numerator, denominator, population and period.' },
    { id: 'refusal-reason', meaning: 'Reasons given in published appeal decisions. They show why petitions fail, not how often.' },
    { id: 'reply', meaning: 'A decider\'s answer to a question we asked, from replies.csv.' },
  ],
  directions: [
    { id: 'closes', meaning: 'States a rule this answer fails.' }, { id: 'against', meaning: 'Counts against this answer without settling it.' },
    { id: 'neutral', meaning: 'Bears on this answer without taking a side.' }, { id: 'for', meaning: 'A past case that matches this answer.' }, { id: 'allows', meaning: 'States that this answer is acceptable.' },
  ],
  precedentCoverage: [
    { id: 'in-data', meaning: 'The placement file covers this sponsor and category; precedents were looked for.' },
    { id: 'too-new-to-show', meaning: 'The sponsor began this category after the placement file ends. No precedent says nothing about what it accepts.' },
    { id: 'category-not-in-data', meaning: 'The placement file has no rows for this category.' },
    { id: 'not-applicable', meaning: 'No named sponsor decides this path.' },
  ],
  origins: [
    { id: 'decider', meaning: 'A sponsor\'s own statement, form, placement or reply.' },
    { id: 'general', meaning: 'A rule, guidance or record of decisions from the State Department, the law or an agency. It binds every decider on that kind of path, so it does not tell sponsors apart.' },
  ],
  easeLevels: C.EASE_LEVELS,
  enquiryStates: [
    { id: 'not-asked', meaning: 'No question has been put to this sponsor about this answer.' },
    { id: 'asked', meaning: 'A question was sent on dateAsked; no answer yet.' },
    { id: 'answered', meaning: 'The sponsor answered; the reply is an evidence item and decides the cell.' },
  ],
  feeAmounts: [
    { id: 'published', meaning: 'Every part of the amount is published by the sponsor or the government.' },
    { id: 'published-in-part', meaning: 'The sponsor publishes its fee; insurance is assumed.' },
    { id: 'estimated-from-other-sponsors', meaning: 'This sponsor publishes no fee. The amount is the mid-point of other sponsors\' fees.' },
    { id: 'practitioner-estimate', meaning: 'Government fees are published; legal fees are practitioners\' estimates.' },
  ],
  conditions, deciders, measures, groups, paths, evidence, enquiries, gaps: gapList, sources: usedSources,
  oldModel: { accounting, dropped },
};
fs.writeFileSync(process.env.PATHS_OUT || path.join(HERE, 'paths.json'), JSON.stringify(model, null, 1) + '\n');
if (!process.env.PATHS_OUT) fs.writeFileSync(path.join(HERE, 'GAPS.md'), gapsMd);
console.log(`paths.json: ${paths.length} paths in ${groups.length} groups, ${conditions.length} conditions, ${Object.keys(evidence).length} evidence items`, byType);
