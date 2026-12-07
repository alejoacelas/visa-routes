// Checks on paths.json and evaluate.mjs. Run: node test.mjs   (after node build.mjs)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { evaluate, deriveStatus, STATUSES } from './evaluate.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const model = JSON.parse(fs.readFileSync(path.join(HERE, 'paths.json'), 'utf8'));
let passed = 0;
const test = (name, fn) => { try { fn(); passed++; } catch (e) { console.error(`FAIL ${name}\n  ${e.message}`); process.exitCode = 1; } };
const SCHOLAR = ['jResearchScholar', 'jShortTermScholar', 'jSpecialist'];

// The motivating case: a small research nonprofit with no employees, at a house where visitors
// live and work, visitors paying their own way, 501(c)(3) pending, stays of about six months.
const CASE = { hostForm: 'nonprofitPending', hostResearch: 'yes', hostStaff: 'zero', hostWorkplace: 'residential', hostPay: 'zero', workForHost: 'none', activity: 'research', stayMonths: '4to6', selfFunded: 'all' };
const result = evaluate(model, CASE);
const P = id => result.paths.find(p => p.id === id) ?? assert.fail(`no path ${id}`);
const cell = (p, cond) => P(p).steps.flatMap(s => s.conditions).find(c => c.condition === cond).cells[0];
const ids = c => c.evidence.map(e => e.id);

test('every evidence item has a source with a URL and a quote', () => {
  for (const e of Object.values(model.evidence)) {
    assert.match(model.sources[e.source]?.url ?? '', /^https?:\/\//, e.id);
    assert.ok(e.quote && e.text && e.paths.length, e.id);
  }
});
test('every cell status is in the vocabulary and follows from its evidence', () => {
  const known = STATUSES.map(s => s.id);
  for (const p of model.paths) for (const [c, byKey] of Object.entries(p.cells)) for (const [k, cl] of Object.entries(byKey)) {
    assert.ok(known.includes(cl.status), `${p.id} ${c} ${k}`);
    assert.equal(cl.status, deriveStatus(cl.evidence.map(e => ({ ...model.evidence[e.id], direction: e.direction }))), `${p.id} ${c} ${k}`);
  }
});
test('no scholar or specialist cell rests on a rule written for another category', () => {
  for (const p of model.paths.filter(p => SCHOLAR.includes(p.category))) for (const [c, byKey] of Object.entries(p.cells)) for (const [k, cl] of Object.entries(byKey)) {
    for (const e of cl.evidence) { const cats = model.evidence[e.id].categories; assert.ok(!cats || cats.includes(p.category), `${p.id} ${c} ${k} rests on ${e.id}`); }
    for (const id of cl.outOfScope) assert.ok(!model.evidence[id].categories.includes(p.category), id);
  }
  // The intern and trainee rules are still visible on the sponsor's scholar paths, as out of scope.
  const cv = model.paths.find(p => p.id === 'cultural-vistas.research-scholar').cells;
  assert.ok(cv.hostStaff.zero.outOfScope.includes('cv.it.five-staff'));
  assert.notEqual(cv.hostStaff.zero.status, 'closed-in-writing');
  assert.ok(model.paths.find(p => p.id === 'aifs.research-scholar').cells.hostWorkplace.residential.outOfScope.includes('aifs.it.residential-offices'));
});
test('a rule closes a path only when its decider or a regulator states it, verbatim, with clear scope', () => {
  for (const p of model.paths) for (const byKey of Object.values(p.cells)) for (const cl of Object.values(byKey)) for (const e of cl.evidence.filter(e => e.direction === 'closes')) {
    const ev = model.evidence[e.id];
    assert.ok(ev.by === p.group || model.deciders[ev.by].kind !== 'sponsor', `${e.id} on ${p.id}`);
    assert.ok(!ev.scopeUnclear && (ev.quoteIs === 'verbatim' || ev.type === 'reply'), e.id);
  }
});
test('works with no answers', () => {
  const r = evaluate(model);
  assert.equal(r.paths.length, model.paths.length);
  assert.ok(r.paths.every(p => p.tier === 'open' && p.pointsToRaise.length === 0));
  assert.deepEqual(r.paths.map(p => p.id), model.paths.map(p => p.id)); // catalogue order
  assert.ok(r.unanswered.length >= 19 && r.unanswered[0].options.some(o => o.wouldClose.length));
  assert.ok(r.paths.find(p => p.id === 'cenet.research-scholar').openQuestions.some(q => /accredited post-secondary institution/.test(q.question)));
  assert.ok(r.paths.find(p => p.id === 'shrm.specialist').closingAnswers.some(c => c.condition === 'hostWorkplace' && c.answer === 'residential'));
});
test('evaluate does not change the model and rejects unknown answers', () => {
  const before = JSON.stringify(model);
  evaluate(model, CASE);
  assert.equal(JSON.stringify(model), before);
  assert.throws(() => evaluate(model, { hostStaff: 'lots' }));
  assert.throws(() => evaluate(model, { nope: 'x' }));
});
test('case: SHRM is closed in writing in all three categories by its residential exclusion', () => {
  for (const c of ['research-scholar', 'short-term-scholar', 'specialist']) {
    const p = P(`shrm.${c}`);
    assert.equal(p.tier, 'closed-in-writing');
    assert.ok(p.closedBy.some(b => b.condition === 'hostWorkplace' && b.evidence.includes('shrm.no-residential')));
  }
  assert.match(model.evidence['shrm.no-residential'].quote, /residential facilities.*home offices/);
  assert.equal(result.groups.find(g => g.id === 'shrm').tier, 'closed-in-writing');
});
test('case: Stage-Global closes Research Scholar on staff; its other categories have no such line', () => {
  const p = P('stage-global.research-scholar');
  assert.equal(p.tier, 'closed-in-writing');
  assert.ok(p.closedBy.some(b => b.condition === 'hostStaff' && b.evidence.includes('stage-global.rs-one-employee')));
  assert.equal(cell('stage-global.research-scholar', 'hostWorkplace').status, 'obstacle-in-writing');
  assert.equal(P('stage-global.specialist').tier, 'open');
  assert.ok(cell('stage-global.specialist', 'hostStaff').outOfScope.includes('stage-global.rs-one-employee'));
});
test('case: CIEE shows the Usuli precedent and the home-office obstacle', () => {
  const staff = cell('ciee.research-scholar', 'hostStaff');
  assert.equal(staff.status, 'precedent-exists');
  const usuli = model.evidence[ids(staff).find(id => /usuli/.test(id))];
  assert.equal(usuli.type, 'precedent'); assert.match(usuli.hostEvidence, /0 employees/); assert.equal(usuli.years, '2021');
  const site = cell('ciee.research-scholar', 'hostWorkplace');
  assert.equal(site.status, 'obstacle-in-writing');
  assert.ok(ids(site).includes('ciee.home-offices') && model.evidence['ciee.home-offices'].scopeUnclear);
  assert.equal(P('ciee.research-scholar').tier, 'open');
  assert.ok(P('ciee.research-scholar').pointsToRaise.some(r => r.condition === 'hostWorkplace' && r.ask.length));
});
test('case: IREX shows no written obstacle', () => {
  for (const c of ['research-scholar', 'short-term-scholar', 'specialist']) {
    const p = P(`irex.${c}`);
    assert.equal(p.tier, 'open');
    assert.equal(p.tally.obstacleInWriting, 0);
  }
  assert.equal(cell('irex.research-scholar', 'hostForm').status, 'accepted-in-writing');
  assert.equal(cell('irex.research-scholar', 'hostWorkplace').status, 'silent');
  assert.ok(P('irex.research-scholar').pointsToRaise.some(r => r.condition === 'hostWorkplace' && r.status === 'silent' && r.othersObject.length));
});
test('case: Cenet shows the April 2026 accredited-institution line as an open question', () => {
  const c = cell('cenet.research-scholar', 'hostForm');
  assert.equal(c.status, 'obstacle-in-writing');
  const ev = model.evidence['cenet.accredited-institution'];
  assert.equal(ev.quote, 'Be an accredited post-secondary institution'); assert.equal(ev.date, '2026-04-15'); assert.ok(ev.scopeUnclear);
  assert.equal(P('cenet.research-scholar').tier, 'open');
  assert.ok(P('cenet.research-scholar').pointsToRaise.find(r => r.condition === 'hostForm').ask.some(q => /only to hosts of Professors/.test(q)));
});
test('case: H-1B shows measured denial rates by income band and is closed by zero pay', () => {
  const p = P('h1b-cap-exempt');
  assert.ok(p.closedBy.some(b => b.condition === 'hostPay' && b.evidence.includes('h1b.cash-wage')));
  const m = p.steps.find(s => s.id === 'uscis-approves').measure;
  assert.ok(m.known && m.numerator === 23005 && m.denominator === 772501);
  assert.equal(m.breakdown.rows.length, 6);
  assert.deepEqual([m.breakdown.rows[0].denied, m.breakdown.rows[0].decided], [23, 145]);
  assert.equal(cell('h1b-cap-exempt', 'hostStaff').status, 'obstacle-in-outcomes');
});
test('each step has a measure with numerator and denominator, or says why it is unknown', () => {
  for (const p of result.paths) for (const s of p.steps) {
    if (s.measure.known) assert.ok(s.measure.population && s.measure.period && model.sources[s.measure.source].url && (s.measure.numerator != null || s.measure.caveat), `${p.id} ${s.id}`);
    else assert.ok(s.measure.value === 'unknown' && s.measure.because.length > 20, `${p.id} ${s.id}`);
  }
  assert.equal(P('irex.research-scholar').steps[0].measure.known, false);
  assert.equal(P('irex.research-scholar').steps[2].measure.numerator, 39747);
});
test('sponsors that began these categories after the placement file ends are marked too new to show', () => {
  const tooNew = new Set(model.paths.filter(p => p.precedents.coverage === 'too-new-to-show').map(p => p.group));
  assert.deepEqual([...tooNew].sort(), ['aic', 'aifs', 'cenet', 'gravity', 'intrax', 'irex', 'pan-atlantic', 'shrm', 'stage-global']);
  assert.equal(model.paths.find(p => p.id === 'irex.research-scholar').precedents.coverage, 'in-data');
  assert.equal(model.paths.find(p => p.id === 'ciee.short-term-scholar').precedents.coverage, 'category-not-in-data');
});
test('stated staff minimums were not absolute bars in past intern placements', () => {
  const c = model.paths.find(p => p.id === 'j1-intern-trainee').cells.hostStaff.zero;
  assert.equal(c.status, 'obstacle-in-writing'); assert.ok(c.mixed);
  assert.equal(model.evidence['cultural-vistas.it.small-hosts-placed'].aggregate.reportingNoEmployees, 8);
  assert.ok(c.evidence.some(e => e.id === 'cultural-vistas.it.small-hosts-placed' && e.direction === 'for'));
  // One sponsor's rule is an obstacle on the any-sponsor path, never a closure.
  assert.ok(c.evidence.some(e => e.id === 'cv.it.five-staff' && e.direction === 'against'));
});
test('cohort and nationality answers close a path only when every subgroup is closed', () => {
  const some = evaluate(model, { degree: 'some' }).paths.find(p => p.id === 'ciee.research-scholar');
  assert.equal(some.tier, 'closed-for-part'); assert.deepEqual(some.closedForPart[0].stillOpenFor, ['with']);
  assert.equal(evaluate(model, { degree: 'none' }).paths.find(p => p.id === 'ciee.research-scholar').tier, 'closed-in-writing');
  const mix = evaluate(model, { nationality: ['vwpOther', 'banFull'] });
  assert.equal(mix.paths.find(p => p.id === 'irex.research-scholar').tier, 'closed-for-part');
  assert.equal(mix.paths.find(p => p.id === 'tn').tier, 'closed-in-writing');
  assert.equal(evaluate(model, { hostWorkplace: 'remote' }).paths.filter(p => p.category && p.tier === 'closed-in-writing').length, model.paths.filter(p => p.category).length);
});
test('paths closed in writing sort last; unanswered conditions say which answers close which paths', () => {
  const tiers = result.paths.map(p => p.tier);
  assert.ok(tiers.lastIndexOf('open') < tiers.indexOf('closed-in-writing'));
  const sup = result.unanswered.find(u => u.condition === 'hostSupervisor');
  assert.ok(sup.options.find(o => o.id === 'no').wouldClose.includes('ciee.research-scholar'));
  assert.ok(!result.unanswered.some(u => u.condition in CASE));
});
test('the latest reply decides a cell', () => {
  const rule = { type: 'written-rule', direction: 'against' };
  assert.equal(deriveStatus([rule, { type: 'reply', direction: 'allows', date: '2027-01-10' }]), 'confirmed-by-reply');
  assert.equal(deriveStatus([rule, { type: 'reply', direction: 'allows', date: '2027-01-10' }, { type: 'reply', direction: 'closes', date: '2027-02-01' }]), 'closed-in-writing');
  assert.equal(deriveStatus([rule, { type: 'reply', direction: 'neutral', date: '2027-01-10' }]), 'obstacle-in-writing');
});
test('a row added to replies.csv flows through the build', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'paths-test-'));
  const csv = path.join(tmp, 'replies.csv'), out = path.join(tmp, 'paths.json');
  fs.writeFileSync(csv, fs.readFileSync(path.join(HERE, 'replies.csv'), 'utf8').split(/\r?\n/)[0] +
    '\ntrial-ciee-house,2027-01-15,ciee,research-scholar,hostWorkplace,residential,allows,"A house is fine, if it has a workspace.",Trial row,Does the home-office sentence cover scholars?,email,https://example.org/trial\n');
  execFileSync('node', [path.join(HERE, 'build.mjs')], { env: { ...process.env, PATHS_REPLIES: csv, PATHS_OUT: out }, stdio: 'pipe' });
  const m = JSON.parse(fs.readFileSync(out, 'utf8'));
  const c = m.paths.find(p => p.id === 'ciee.research-scholar').cells.hostWorkplace.residential;
  assert.equal(c.status, 'confirmed-by-reply'); assert.ok(c.mixed);
  assert.equal(m.paths.find(p => p.id === 'ciee.specialist').cells.hostWorkplace.residential.status, 'obstacle-in-writing');
  assert.equal(m.evidence['reply.trial-ciee-house'].type, 'reply');
  fs.rmSync(csv); fs.rmSync(out); fs.rmdirSync(tmp);
});
test('paths.json is what build.mjs produces now', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'paths-test-')), out = path.join(tmp, 'paths.json');
  execFileSync('node', [path.join(HERE, 'build.mjs')], { env: { ...process.env, PATHS_OUT: out }, stdio: 'pipe' });
  assert.equal(fs.readFileSync(out, 'utf8'), fs.readFileSync(path.join(HERE, 'paths.json'), 'utf8'), 'run node build.mjs');
  fs.rmSync(out); fs.rmdirSync(tmp);
});
// ---------- additions asked for by the interface ----------
const buildWith = rows => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'paths-test-')), csv = path.join(tmp, 'replies.csv'), out = path.join(tmp, 'paths.json');
  fs.writeFileSync(csv, fs.readFileSync(path.join(HERE, 'replies.csv'), 'utf8').split(/\r?\n/)[0] + '\n' + rows.join('\n') + '\n');
  execFileSync('node', [path.join(HERE, 'build.mjs')], { env: { ...process.env, PATHS_REPLIES: csv, PATHS_OUT: out }, stdio: 'pipe' });
  const m = JSON.parse(fs.readFileSync(out, 'utf8'));
  fs.rmSync(tmp, { recursive: true });
  return m;
};
test('every condition has a short name and an ease level; every answer has a phrase', () => {
  const levels = model.easeLevels.map(l => l.id);
  for (const c of model.conditions) {
    assert.ok(c.short && levels.includes(c.ease) && c.easeReason, c.id);
    for (const o of [...c.options, ...(c.subgroups || [])]) assert.ok(o.phrase && !/participant/i.test(o.phrase + (o.ask ?? '')), `${c.id}.${o.id}`);
  }
  assert.equal(model.conditions.find(c => c.id === 'hostWorkplace').options.find(o => o.id === 'residential').phrase, 'a house where visitors also live');
});
test('evidence says whether it is the decider\'s own or a general rule', () => {
  assert.equal(model.evidence['ciee.home-offices'].origin, 'decider');
  assert.equal(model.evidence['law.rs.stay'].origin, 'general');
  for (const e of Object.values(model.evidence)) assert.equal(e.origin, model.deciders[e.by] && model.deciders[e.by].kind !== 'sponsor' ? 'general' : 'decider', e.id);
  assert.equal(cell('irex.research-scholar', 'stayMonths').evidence[0].origin, 'general');
});
test('every point to raise carries a specific question', () => {
  const everything = Object.fromEntries(model.conditions.map(c => [c.id, c.kind === 'groups' ? c.options.map(o => o.id) : c.kind === 'cohort' ? 'some' : c.options[0].id]));
  for (const answers of [CASE, everything, ...model.conditions.filter(c => c.kind === 'choice').flatMap(c => c.options.map(o => ({ [c.id]: o.id })))])
    for (const p of evaluate(model, answers).paths) for (const r of p.pointsToRaise) assert.ok(r.ask.length && r.ask.every(q => /\?$/.test(q)), `${p.id} ${r.condition} ${r.answer}`);
  const silent = P('irex.research-scholar').pointsToRaise.find(r => r.condition === 'hostWorkplace');
  assert.ok(silent.askIsDefault); assert.match(silent.ask[0], /house where the visitors both live and work/);
});
test('each gap attaches to what it qualifies, and GAPS.md says the same', () => {
  const md = fs.readFileSync(path.join(HERE, 'GAPS.md'), 'utf8');
  for (const g of model.gaps) {
    assert.ok(Object.values(g.attachesTo).some(v => v.length), g.id);
    assert.ok(md.includes(g.title), g.id);
    for (const id of g.attachesTo.evidence) assert.ok(model.evidence[id].gaps.includes(g.id), id);
  }
  assert.ok(model.evidence['cenet.accredited-institution'].gaps.includes('cenet-accredited-line'));
  assert.ok(cell('irex.research-scholar', 'hostWorkplace').gaps.includes('residential-site'));
  assert.ok(model.measures['consular.j1'].gaps.includes('j1-refusals-not-split'));
});
test('a question sent to a sponsor shows as asked, then as answered', () => {
  assert.deepEqual(cell('ciee.research-scholar', 'hostWorkplace').enquiry, { state: 'not-asked' });
  assert.equal(cell('esta', 'hostPay').enquiry, null);
  const q = 'Does the home-office sentence cover scholars?';
  const asked = buildWith([`ciee-house,,ciee,,hostWorkplace,residential,,,,${q},email,,asked,2026-12-08`]);
  const c = asked.paths.find(p => p.id === 'ciee.specialist').cells.hostWorkplace.residential;
  assert.equal(c.status, 'obstacle-in-writing');
  assert.deepEqual(c.enquiry, { state: 'asked', dateAsked: '2026-12-08', question: q, enquiries: ['ciee-house'] });
  const r = evaluate(asked, CASE);
  assert.equal(r.paths.find(p => p.id === 'ciee.specialist').pointsToRaise.find(x => x.condition === 'hostWorkplace').enquiry.state, 'asked');
  assert.deepEqual([r.groups.find(g => g.id === 'ciee').enquiry.state, r.groups.find(g => g.id === 'ciee').enquiry.firstAsked, r.groups.find(g => g.id === 'irex').enquiry.state], ['asked', '2026-12-08', 'not-asked']);
  const answered = buildWith([`ciee-house,2027-01-15,ciee,,hostWorkplace,residential,allows,"A house is fine.",Fine.,${q},email,https://example.org/trial,answered,2026-12-08`]);
  const a = answered.paths.find(p => p.id === 'ciee.specialist').cells.hostWorkplace.residential;
  assert.equal(a.status, 'confirmed-by-reply');
  assert.deepEqual([a.enquiry.state, a.enquiry.dateAsked, a.enquiry.dateAnswered, a.enquiry.replies[0]], ['answered', '2026-12-08', '2027-01-15', 'reply.ciee-house']);
});
test('groups carry their cells merged across categories', () => {
  const sg = result.groups.find(g => g.id === 'stage-global').cells.find(c => c.condition === 'hostStaff');
  assert.equal(sg.sameInEveryCategory, false);
  assert.deepEqual(sg.variants.find(v => v.status === 'closed-in-writing').paths, ['stage-global.research-scholar']);
  assert.equal(sg.variants.find(v => v.status === 'silent').paths.length, 2);
  const shrm = result.groups.find(g => g.id === 'shrm').cells.find(c => c.condition === 'hostWorkplace');
  assert.ok(shrm.sameInEveryCategory && shrm.variants[0].paths.length === 3 && shrm.variants[0].openPaths.length === 0);
  const irex = result.groups.find(g => g.id === 'irex').cells.find(c => c.condition === 'hostWorkplace').variants[0];
  assert.ok(irex.silentWhileOthersObject && irex.raised && irex.ask.length);
});
test('for each answer, whether anyone has written on it', () => {
  const b = result.byAnswer.hostWorkplace.residential;
  assert.ok(b.anyoneWritten && b.closing.includes('shrm.research-scholar') && b.silentWhileOthersObject.includes('irex.research-scholar') && b.notWeighedBy.includes('esta'));
  assert.equal(result.byAnswer.hostResearch.yes.anyoneWritten, false);
  assert.deepEqual(evaluate(model).byAnswer, result.byAnswer);
});
test('fees say whether the amount is published or estimated from other sponsors', () => {
  const amount = id => model.paths.find(p => p.id === id).practical.fees.amountIs;
  assert.deepEqual(['cenet.research-scholar', 'cultural-vistas.research-scholar', 'shrm.specialist', 'o1a', 'esta'].map(amount), ['estimated-from-other-sponsors', 'published', 'published-in-part', 'practitioner-estimate', 'published']);
  for (const p of model.paths) assert.ok(model.feeAmounts.some(f => f.id === p.practical.fees.amountIs), p.id);
});
test('unanswered questions come in the order to ask them: known, decision, depends on visitors', () => {
  const r = evaluate(model), list = r.unansweredInOrder, rank = { known: 0, decision: 1, 'depends-on-visitors': 2 };
  assert.equal(list.length, 20); assert.equal(r.nextQuestion, list[0].condition);
  for (let i = 1; i < list.length; i++) {
    const a = list[i - 1], b = list[i];
    assert.ok(rank[a.ease] < rank[b.ease] || (a.ease === b.ease && (a.pathsAnAnswerCouldClose > b.pathsAnAnswerCouldClose || (a.pathsAnAnswerCouldClose === b.pathsAnAnswerCouldClose && a.pathsTouched >= b.pathsTouched))), `${a.condition} before ${b.condition}`);
  }
  assert.equal(list[0].condition, 'hostWorkplace');
  assert.ok(list.findIndex(x => x.condition === 'feeBudget') > list.findIndex(x => x.condition === 'hostStaff'));
  assert.ok(list.findIndex(x => x.condition === 'nationality') > list.findIndex(x => x.condition === 'feeBudget'));
  assert.ok(!result.unansweredInOrder.some(x => x.condition in CASE));
  assert.equal(r.unanswered.length, 19); // the earlier list is unchanged
});
console.log(`${passed} checks passed${process.exitCode ? ', some failed' : ''}`);
