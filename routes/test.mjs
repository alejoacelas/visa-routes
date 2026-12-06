// Runs the engine on two cases and checks the results make sense.
//   node test.mjs            prints both cases and runs the checks
//   node test.mjs --json     prints the example case's full analysis as JSON

import fs from 'node:fs';
import assert from 'node:assert/strict';
import { loadModel, evaluate, rankQuestions, rankBlockers, rankAnswers, analyse, mixShares } from './engine.js';
import { refusalRates, applicantScenario, applyApplicantScenario } from './b-applicants.js';
import { example } from './example.js';
import { locate } from './app/locate.js';

const load = (name) => JSON.parse(fs.readFileSync(new URL(`./data/${name}`, import.meta.url), 'utf8'));
const premisesJson = load('premises.json');
const routesJson = load('routes.json');
const sourcesJson = load('sources.json');
const model = loadModel(premisesJson, routesJson);

// (a) Nothing answered.
const unknown = {};

// (b) The example case, shared with the interface (app/), which can load it.
const pct = (x) => `${(100 * x).toFixed(1).padStart(5)}%`;
const pad = (s, n) => String(s).slice(0, n).padEnd(n);

function print(title, answers, top = 8) {
  const { routes, questions, blockers, total, needsExact } = analyse(model, answers);
  console.log(`\n=== ${title} ===`);
  console.log(`Sum of expected value over routes: ${total.toFixed(3)}`);
  console.log('\nRoutes, by expected value / effort');
  console.log(`  ${pad('route', 46)} ${pad('via', 18)}   prob  value     EV  effort`);
  for (const r of routes.filter((x) => !x.blocked).slice(0, top)) {
    console.log(`  ${pad(r.label, 46)} ${pad(r.category, 18)} ${pct(r.probability)} ${pct(r.value)} ${pct(r.expectedValue)}  ${r.effort.channel}`);
  }
  const blocked = routes.filter((x) => x.blocked);
  if (blocked.length) {
    console.log(`\nBlocked (${blocked.length})`);
    for (const r of blocked) console.log(`  ${pad(r.label, 46)} ${[...new Set(r.blockedBy.map((b) => b.premise))].join(', ')}`);
  }
  console.log('\nQuestions, by expected change in expected value');
  for (const q of questions.slice(0, top)) console.log(`  ${pad(q.premise, 18)} ${q.score.toFixed(4)}  touches ${q.routesAffected} routes, could block ${q.couldBlock.length}`);
  console.log(`  ... lowest: ${questions.slice(-3).map((q) => `${q.premise} ${q.score.toFixed(4)}`).join(', ')}`);
  if (blockers.length) {
    console.log('\nStated constraints, by expected value regained if relaxed');
    for (const b of blockers.slice(0, top)) {
      console.log(`  ${pad(b.variable, 22)} = ${pad(b.currentLabel, 34)} regain ${b.regain.toFixed(3)}  blocks ${b.blocks.length}  best: ${b.bestSingleAnswer ? `${b.bestSingleAnswer.label.slice(0, 40)} (${b.bestSingleAnswer.netChange >= 0 ? '+' : ''}${b.bestSingleAnswer.netChange.toFixed(3)})` : '-'}`);
    }
  }
  if (needsExact.length) console.log(`\nAn exact number would settle a rule for: ${needsExact.join(', ')}`);
  return { routes, questions, blockers, total };
}

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(analyse(model, example), null, 1));
  process.exit(0);
}

const a = print('(a) Nothing answered', unknown);
const b = print('(b) Small San Francisco nonprofit, no staff, 501(c)(3) pending, self-funded six-month stays', example);

// ---------------------------------------------------------------- checks

const checks = [];
const check = (name, fn) => { fn(); checks.push(name); };
const rank = (list, id) => list.findIndex((q) => q.premise === id);
const route = (res, id) => res.routes.find((r) => r.id === id);

check('every source id used in the data resolves', () => {
  const ids = new Set();
  JSON.stringify([premisesJson, routesJson], (k, v) => {
    if ((k === 'sources' || k === 'detailSources') && Array.isArray(v)) v.forEach((id) => ids.add(id));
    return v;
  });
  for (const id of ids) assert.ok(sourcesJson.sources[id], `missing source ${id}`);
});

check('every rule and term carries a reason, and every hard rule a quote', () => {
  for (const r of model.routes) for (const v of r.variants) {
    for (const rule of v.rules) {
      assert.ok(rule.reason, `${r.id} ${rule.id}`);
      if (rule.kind === 'hard' && rule.id !== 'cost') assert.ok(rule.quote && rule.sources.length, `${r.id} ${rule.id}`);
    }
    for (const t of v.terms) assert.ok(t.reason, `${r.id} ${t.id}`);
  }
});

check('probabilities and values stay in [0, 1]', () => {
  for (const res of [a, b]) for (const r of res.routes) {
    for (const x of [r.probability, r.value, r.expectedValue, r.stayCoverage, r.participantShare]) assert.ok(x >= 0 && x <= 1, `${r.id} ${x}`);
    assert.ok(r.probability <= r.base + 1e-12, `${r.id} probability above its base`);
  }
});

check('a premise that no rule uses scores zero (US state of incorporation)', () => {
  const withState = structuredClone(premisesJson);
  withState.premises.push({
    id: 'hostState', type: 'categorical', question: 'In which US state is the host incorporated?',
    values: [{ id: 'ca', label: 'California' }, { id: 'de', label: 'Delaware' }, { id: 'other', label: 'Another state' }],
    baseRate: { dist: { ca: 0.3, de: 0.4, other: 0.3 } },
  });
  const m = loadModel(withState, routesJson);
  for (const answers of [unknown, example]) {
    const q = rankQuestions(m, answers).find((x) => x.premise === 'hostState');
    assert.equal(q.score, 0);
    assert.equal(q.routesAffected, 0);
  }
});

check('with nothing answered, the site and work for the host rank near the top and host pay in the top half', () => {
  // The site question now also carries the remote-participation rule (the separate "time on site"
  // question was merged into it), so it cuts every J-1 route more often and ranks above work for the host.
  // Host pay closes the two visitor routes and opens the four work-visa routes, but the 16 J-1
  // routes take paid and unpaid visitors alike, so premises that cut every J-1 route rank above it.
  assert.equal(rank(a.questions, 'hostWorkplace'), 0);
  assert.ok(rank(a.questions, 'workForHost') < 3);
  assert.ok(rank(a.questions, 'hostPay') < a.questions.length / 2, `hostPay ranks ${rank(a.questions, 'hostPay') + 1}`);
  const pay = a.questions.find((q) => q.premise === 'hostPay');
  assert.ok(pay.couldBlock.includes('b1b2') && pay.couldBlock.includes('tn'));
});

check('every premise changes at least one route when nothing is answered', () => {
  for (const q of a.questions) assert.ok(q.score > 0, `${q.premise} scores 0`);
  assert.equal(a.questions.length, premisesJson.premises.length);
});

check('nothing is blocked before any answer is given', () => {
  assert.equal(a.routes.filter((r) => r.blocked).length, 0);
});

check('expected value with a premise unknown equals the average over its answers (single-category routes)', () => {
  // Holds for categorical premises and for routes with one category; a multi-category route
  // takes the best category per answer, so its average can only be higher.
  for (const pid of ['workForHost', 'hostForm', 'activity', 'hostSupervisor']) {
    const v = model.vars[pid];
    for (const r0 of a.routes.filter((r) => r.categories.length === 1)) {
      let avg = 0;
      for (const [val, p] of Object.entries(v.dist)) avg += p * route(evaluate(model, { [pid]: val }), r0.id).expectedValue;
      assert.ok(Math.abs(avg - r0.expectedValue) < 1e-9, `${r0.id} on ${pid}: ${avg} vs ${r0.expectedValue}`);
    }
  }
});

check('example: no pay blocks the work visas, while zero payroll leaves Intern/Trainee open', () => {
  for (const id of ['h1bCapExempt', 'tn', 'e3', 'h1b1']) {
    const r = route(b, id);
    assert.ok(r.blocked, `${id} should be blocked`);
    assert.ok(r.blockedBy.some((x) => x.premise === 'hostPay'), `${id} should name hostPay`);
  }
  assert.ok(!route(b, 'h1bCapExempt').blockedBy.some((x) => x.premise === 'hostForm'));
  assert.ok(!route(b, 'jInternTrainee').blocked);
  // The self-funding question now asks for the share living on personal money (was: the share with outside funding).
  assert.ok(route(b, 'iie').blocked && route(b, 'iie').blockedBy.some((x) => x.premise === 'selfFunded'));
});

check('CIEE applies its host and degree requirements to the specified categories', () => {
  const variants = (answers) => Object.fromEntries(route(evaluate(model, answers), 'ciee').variants.map(v => [v.category, v]));
  const nonresearch = variants({ hostResearch: 'no' });
  assert.ok(nonresearch.jResearchScholar.blocked && nonresearch.jShortTermScholar.blocked);
  assert.ok(!nonresearch.jSpecialist.blocked);
  const noDegree = variants({ hostResearch: 'yes', degree: 0 });
  assert.ok(noDegree.jResearchScholar.blocked);
  assert.ok(!noDegree.jShortTermScholar.blocked && !noDegree.jSpecialist.blocked);
});

check('example: a sponsor blocked in one category falls back to another', () => {
  const sg = route(b, 'stageGlobal');
  assert.ok(!sg.blocked);
  assert.notEqual(sg.category, 'jResearchScholar'); // Research Scholar needs one employee on location
});

check('example: no staff and no pay are the constraints that remove the most', () => {
  assert.equal(b.blockers[0].variable, 'hostStaff');
  assert.equal(b.blockers[1].variable, 'hostPay');
  const mostBlocks = [...b.blockers].sort((x, y) => y.blocks.length - x.blocks.length)[0];
  assert.equal(mostBlocks.variable, 'hostPay');
});

check('paid H-1B jobs can qualify through each statutory employer or employment pathway', () => {
  const facts = { hostPay: '100kplus', workForHost: 'field', hostResearch: 'no' };
  const h1b = (answers) => route(evaluate(model, { ...facts, ...answers }), 'h1bCapExempt');
  for (const [hostForm, capExemption] of [
    ['nonprofitDetermined', 'university'], ['nonprofitDetermined', 'affiliate'],
    ['nonprofitDetermined', 'researchOrg'], ['forProfit', 'qualifyingWork'],
  ]) assert.ok(h1b({ hostForm, capExemption }).expectedValue > 0, capExemption);
  assert.ok(h1b({ capExemption: 'none' }).blockedBy.some(b => b.premise === 'capExemption'));
  assert.ok(h1b({ capExemption: 'university', hostPay: 'zero' }).blocked);
  assert.ok(h1b({}).probability > 0 && h1b({}).probability < h1b({ capExemption: 'university' }).probability);
});

check('a host that meets every premise gets each sponsor\'s base probability', () => {
  // Staff and pay are now choices of a range, shares are levels, and nationality is the set of groups expected.
  const ideal = {
    hostForm: 'nonprofitDetermined', capExemption: 'researchOrg', visitorReady: 'none', hostResearch: 'yes', hostStaff: '5plus', hostYears: 10, hostWorkplace: 'dedicated',
    hostSupervisor: 'yes', hostPay: 'under60k', feeBudget: 10000, stayMonths: 6, workForHost: 'field', activity: 'research',
    field: 'stem', degree: 'all', priorJ: 'none', homeRule: 'none', stayIntent: 'none', extraordinary: 'none',
    selfFunded: 'none', nationality: { vwpOther: true },
  };
  const res = analyse(model, ideal);
  for (const id of ['cenet', 'culturalVistas', 'ciee', 'intrax']) {
    const r = route(res, id);
    assert.equal(r.category, 'jResearchScholar');
    assert.ok(Math.abs(r.probability - r.base) < 1e-12, `${id} ${r.probability}`);
    assert.ok(Math.abs(r.value - 0.89) < 1e-12, `${id} value ${r.value}`); // only the J-1 visa refusal rate is left
  }
  assert.ok(route(res, 'b1b2').blocked && route(res, 'esta').blocked); // paid work for the host
  assert.ok(route(res, 'tn').blocked);                                 // nobody from Canada or Mexico
  assert.equal(res.questions.length, 0);
});

check('no premise drives both the probability and the value of one route', () => {
  // The engine multiplies probability by value, which assumes they do not share a premise.
  for (const r of model.routes) for (const v of r.variants) {
    const inRules = new Set(v.rules.map((x) => x.premise));
    for (const t of v.terms) if (t.given) assert.ok(!inRules.has(t.given.premise), `${r.id} ${v.category} ${t.id}`);
    assert.ok(!inRules.has(v.stayPremise), `${r.id} ${v.category} stay`);
  }
});

check('an exact number settles a threshold rule that a band leaves open', () => {
  const band = evaluate(model, { feeBudget: '2000to4999' });
  assert.ok(band.needsExact.includes('feeBudget'));
  const cv = (ans) => route(evaluate(model, {stayMonths: 6, ...ans}), 'culturalVistas');
  assert.ok(cv({ feeBudget: 2000 }).blocked);            // fees are about $2,415
  assert.ok(!cv({ feeBudget: 2500 }).blocked);
  assert.ok(cv({ feeBudget: '2000to4999' }).probability < cv({ feeBudget: 2500 }).probability);
  assert.ok(route(evaluate(model, { feeBudget: 300 }), 'b1b2').blocked);
  assert.ok(!route(evaluate(model, { feeBudget: 300 }), 'esta').blocked);
});

check('a route rule replaces the category rule it overrides', () => {
  const cenet = model.routes.find((r) => r.id === 'cenet').variants[0];
  assert.ok(cenet.rules.some((r) => r.id === 'cenet.staff'));
  assert.ok(!cenet.rules.some((r) => r.id === 'j.staff'));
  assert.ok(!cenet.terms.some((t) => t.id === 'selfFunded'));
});

check('relaxing a blocker restores the route', () => {
  const pay = b.blockers.find((x) => x.variable === 'hostPay');
  assert.ok(pay.blocks.includes('tn'));
  assert.ok(pay.routes.some((r) => r.id === 'tn' && r.unblocked && r.gain > 0));
  // With the cap exemption unanswered, offering pay reopens the route for investigation.
  assert.ok(pay.routes.some((r) => r.id === 'h1bCapExempt' && r.unblocked));
});

check('example: each alternative to a stated answer shows what it gains and what it costs', () => {
  const pay = b.blockers.find((x) => x.variable === 'hostPay');
  assert.equal(pay.alternatives.length, 3);
  for (const alt of pay.alternatives) {
    // Any pay reopens TN and removes both visitor routes.
    assert.ok(alt.routes.some((r) => r.id === 'tn' && r.unblocked), `${alt.answer} should reopen TN`);
    for (const id of ['b1b2', 'esta']) assert.ok(alt.routes.some((r) => r.id === id && r.blocked), `${alt.answer} should remove ${id}`);
    assert.ok(alt.gain > 0 && alt.loss < 0);
    assert.ok(Math.abs(alt.net - (alt.gain + alt.loss)) < 1e-12);
  }
  // `regain` credits each route with its best answer, so no single alternative gains more.
  for (const x of b.blockers) for (const alt of x.alternatives) assert.ok(alt.gain <= x.regain + 1e-9, `${x.variable} ${alt.answer}`);
  const best = pay.alternatives[0];
  assert.ok(Math.abs(best.net - pay.bestSingleAnswer.netChange) < 1e-9);
});

check('invalid answers are rejected', () => {
  assert.throws(() => evaluate(model, { hostForm: 'llc' }));
  assert.throws(() => evaluate(model, { degree: 1.5 }));
  assert.throws(() => evaluate(model, { degree: 'lots' }));
  assert.throws(() => evaluate(model, { hostStaff: -1 }));
  assert.throws(() => evaluate(model, { feeBudget: -1 }));
});

// ---------------------------------------------------------------- answer shapes

const near = (x, y, msg) => assert.ok(Math.abs(x - y) < 1e-9, `${msg || ''} ${x} vs ${y}`);

check('a share given as a level equals the share the level stands for', () => {
  const levelShare = Object.fromEntries(premisesJson.levels.map((l) => [l.id, l.share]));
  assert.deepEqual(levelShare, { none: 0, few: 0.15, half: 0.5, most: 0.85, all: 1 });
  for (const [id, share] of Object.entries(levelShare)) {
    for (const pid of ['degree', 'stayIntent']) {
      near(evaluate(model, { [pid]: id }).total, evaluate(model, { [pid]: share }).total, `${pid} ${id}`);
    }
  }
});

check('several levels ticked are read as the average share', () => {
  near(evaluate(model, { stayIntent: ['few', 'half'] }).total, evaluate(model, { stayIntent: 0.325 }).total);
  near(evaluate(model, { stayIntent: ['few'] }).total, evaluate(model, { stayIntent: 'few' }).total);
});

check('several options ticked keep the base rates among them', () => {
  const v = model.vars.workForHost;
  const two = evaluate(model, { workForHost: ['none', 'field'] });
  const w = v.dist.none / (v.dist.none + v.dist.field);
  for (const r of two.routes.filter((x) => x.categories.length === 1)) {
    const mix = w * route(evaluate(model, { workForHost: 'none' }), r.id).expectedValue + (1 - w) * route(evaluate(model, { workForHost: 'field' }), r.id).expectedValue;
    near(r.expectedValue, mix, r.id);
  }
  // Ticking both answers blocks nothing outright: each visitor and work route survives under one of them.
  assert.ok(!route(two, 'b1b2').blocked && !route(two, 'tn').blocked);
});

check('nationality unanswered: each part takes the weight of its groups', () => {
  const nat = premisesJson.premises.find((p) => p.id === 'nationality');
  near(nat.groups.reduce((t, g) => t + g.weight.value, 0), 1, 'weights sum to 1');
  near(model.vars['nationality.vwp'].mean, 0.4);      // Visa Waiver countries 0.37 + Australia 0.02 + Chile, Singapore 0.01
  near(model.vars['nationality.e3'].mean, 0.02);
  near(model.vars['nationality.banFull'].mean, 0.02);
});

check('nationality: ticked groups share participants by weight, unticked groups count as nobody', () => {
  const only = mixShares(model, 'nationality', { vwpOther: true });
  near(only.parts.vwp, 1); near(only.parts.tn, 0); near(only.parts.banFull, 0);
  // Visa Waiver countries (0.37) and other countries (0.45) ticked: 0.37 / 0.82.
  const two = mixShares(model, 'nationality', { vwpOther: true, other: true });
  near(two.parts.vwp, 0.37 / 0.82); near(two.groups.other, 0.45 / 0.82);
  // Australians are Visa Waiver citizens too.
  const aus = mixShares(model, 'nationality', { e3: true, other: true });
  near(aus.parts.e3, 0.02 / 0.47); near(aus.parts.vwp, aus.parts.e3);
  const sum = (x) => Object.values(x.groups).reduce((t, y) => t + y, 0);
  for (const x of [only, two, aus]) near(sum(x), 1, 'group shares sum to 1');
});

check('nationality: a stated share is kept and the other ticked groups split the rest', () => {
  const x = mixShares(model, 'nationality', { vwpOther: 'few', tn: true, other: true });
  near(x.groups.vwpOther, 0.15); near(x.groups.tn, 0.85 * 0.06 / 0.51); near(x.groups.other, 0.85 * 0.45 / 0.51);
  // Stated shares above 100% are scaled to sum to 100%.
  const over = mixShares(model, 'nationality', { vwpOther: 'most', banFull: 'half' });
  near(over.groups.vwpOther, 0.85 / 1.35); near(over.groups.banFull, 0.5 / 1.35);
  // Stated shares below 100% with nothing else ticked: the rest is people on none of the lists.
  const under = mixShares(model, 'nationality', { banFull: 'few' });
  near(under.groups.banFull, 0.15); near(under.groups.other, 0.85); near(under.parts.vwp, 0);
  // A number works like a level.
  near(mixShares(model, 'nationality', { vwpOther: 0.5, other: true }).parts.vwp, 0.5);
});

check('nationality answers drive the routes', () => {
  const res = (nat) => evaluate(model, { nationality: nat });
  // A restricted nationality alone cannot settle exceptions for admission on existing documents.
  assert.deepEqual(res({ banFull: true }).routes.filter((r) => !r.blocked).map(r => r.id), ['bAdmission']);
  // Nobody from a Visa Waiver country: ESTA is blocked; nobody from Canada or Mexico: TN is blocked.
  const other = res({ other: true });
  for (const id of ['esta', 'tn', 'e3', 'h1b1']) assert.ok(route(other, id).blocked, id);
  assert.ok(!route(other, 'b1b2').blocked && !route(other, 'cenet').blocked);
  // Only Australians: ESTA and E-3 are open at full share, TN is not.
  const aus = res({ e3: true });
  assert.ok(!route(aus, 'esta').blocked && !route(aus, 'e3').blocked && route(aus, 'tn').blocked);
  // Partial-ban citizens lose B and J visas but not work visas.
  const partial = res({ banPartial: true });
  assert.ok(route(partial, 'b1b2').blocked && route(partial, 'cenet').blocked && !route(partial, 'o1a').blocked);
});

check('nationality: answers in the old shape, or naming nothing, are rejected', () => {
  assert.throws(() => evaluate(model, { nationality: { vwp: 0.5, skillsList: 0.2 } }));   // old shares per list
  assert.throws(() => evaluate(model, { nationality: {} }));
  assert.throws(() => evaluate(model, { nationality: ['vwpOther'] }));
  assert.throws(() => evaluate(model, { nationality: { vwpOther: 'lots' } }));
});

check('a mostly remote programme removes every J-1 route and no other', () => {
  // "No US site" and "less than 60% of time on site" were two questions that cut the same routes; they are one answer now.
  const res = evaluate(model, { hostWorkplace: 'remote' });
  for (const r of res.routes) assert.equal(r.blocked, r.group === 'exchange', r.id);
});

check('questions that no longer exist are not asked and their old answers are rejected', () => {
  const ids = premisesJson.premises.map((p) => p.id);
  for (const id of ['earlyCareer', 'inPerson', 'govFunded', 'outsideFunding']) assert.ok(!ids.includes(id), id);
  assert.equal(ids.length, 21);
  assert.throws(() => evaluate(model, { hostStaff: 3 }));           // staff is a choice of range now
  assert.throws(() => evaluate(model, { hostPay: 40000 }));         // so is host pay
  assert.throws(() => evaluate(model, { hostWorkplace: 'none' }));  // merged into "remote"
  assert.throws(() => evaluate(model, { hostForm: 'academicOrGov' }));
});

check('a host with no employees: scholar routes are lowered, not removed, except where a sponsor says so', () => {
  const zero = evaluate(model, { hostStaff: 'zero' });
  const five = evaluate(model, { hostStaff: '5plus' });
  const ratio = (id) => route(zero, id).probability / route(five, id).probability;
  near(ratio('ciee'), 0.7);            // the general judgment, from the tally of sponsor positions
  near(ratio('cenet'), 0.6);           // "sufficient resources and staff"
  near(ratio('culturalVistas'), 0.5);  // recommends five employees
  assert.ok(!route(evaluate(model, { hostStaff: 'zero', hostSupervisor: 'yes' }), 'jInternTrainee').blocked);
  assert.ok(route(evaluate(model, { hostStaff: 'zero', hostSupervisor: 'no' }), 'jInternTrainee').blocked);
  assert.notEqual(route(zero, 'stageGlobal').category, 'jResearchScholar'); // one employee required for research scholars
  // One to four employees is no handicap for scholar routes without a stated preference.
  near(route(evaluate(model, { hostStaff: '1to4' }), 'ciee').probability, route(five, 'ciee').probability);
});

// The blockers view: each stated answer against the other answers to its question.
check('each stated answer is compared with the best other answer, as one net number', () => {
  const answers = { ...example, workForHost: 'none' };
  const now = evaluate(model, answers).total;
  const ranked = rankAnswers(model, answers);
  assert.deepEqual(ranked.map((a) => a.premise).sort(), Object.keys(answers).sort()); // one entry per question, nationality included as one
  for (const a of ranked) {
    // The lead is exactly what switching to the best other answer would change, with the sign turned.
    near(evaluate(model, { ...answers, [a.premise]: a.other.answer }).total - now, -a.lead);
    near(a.options[0].rel, 0);
    for (let i = 1; i < a.options.length; i++) assert.ok(a.options[i].total <= a.options[i - 1].total + 1e-12, 'best first');
    assert.ok(a.options.filter((o) => o.stated).length <= 1);
    // The per-route changes of an option add up to its net change.
    for (const o of a.options) near(o.routes.reduce((t, r) => t + r.change, 0), o.total - now);
  }
  for (let i = 1; i < ranked.length; i++) assert.ok(ranked[i].lead >= ranked[i - 1].lead, 'most costly first');
  const by = Object.fromEntries(ranked.map((a) => [a.premise, a]));
  // No staff works against the example: five or more would be better.
  assert.ok(by.hostStaff.lead < -0.3);
  assert.equal(by.hostStaff.other.id, '5plus');
  assert.ok(by.hostStaff.options.find((o) => o.id === 'zero').stated);
  // No work for the host works for it: every other answer is worse, and the lead is the gap to the next best.
  assert.ok(by.workForHost.lead > 0.3);
  assert.equal(by.workForHost.options[0].id, 'none');
  near(by.workForHost.lead, -by.workForHost.options[1].rel);
  // An exact number and a mix of groups are not one of the options, so none is marked as stated.
  assert.ok(!by.stayMonths.options.some((o) => o.stated));
  assert.ok(!by.nationality.options.some((o) => o.stated));
  assert.equal(by.nationality.options.length, 8);
  // Skipped questions are left out.
  assert.equal(rankAnswers(model, { hostPay: 'unknown' }).length, 0);
});

// Footnotes: every number in the prose must sit inside its text and open a real source, and a
// source list must be exactly what its text cites (plus the source of a quoted rule).
check('every footnote sits inside its text and names a known source', () => {
  let marks = 0;
  const visit = (o, where) => {
    if (Array.isArray(o)) { o.forEach((x, i) => visit(x, `${where}/${(x && x.id) || i}`)); return; }
    if (!o || typeof o !== 'object') return;
    if (o.cites) {
      const cited = new Set();
      for (const [field, list] of Object.entries(o.cites)) {
        assert.equal(typeof o[field], 'string', `${where}.${field}`);
        assert.ok(!/[{}]/.test(o[field]), `${where}.${field} still has a marker`);
        for (const [at, ids] of list) {
          assert.ok(at > 0 && at <= o[field].length, `${where}.${field} offset ${at}`);
          for (const id of ids) { marks++; if (id !== '?') { assert.ok(sourcesJson.sources[id], `${where}: unknown source ${id}`); cited.add(id); } }
        }
      }
      if (o.quoteSource) cited.add(o.quoteSource);
      assert.deepEqual([...(o.sources || o.detailSources)].sort(), [...cited].sort(), where);
    }
    if (o.quote !== undefined) assert.equal(sourcesJson.sources[o.quoteSource].quote, o.quote, `${where}: quote and its source`);
    for (const [k, v] of Object.entries(o)) if (k !== 'cites') visit(v, `${where}/${k}`);
  };
  visit(routesJson, 'routes');
  visit(premisesJson, 'premises');
  assert.ok(marks > 400, `only ${marks} footnotes`);
  // The statements flagged as having no source are the ones marked in the prose.
  const flagged = JSON.stringify([routesJson, premisesJson]).split('"?"').length - 1;
  assert.equal(sourcesJson.unsourced.length, flagged);
  // A blocked route carries the footnotes of the rule that blocked it.
  const b = route(evaluate(model, { hostWorkplace: 'remote' }), 'ciee').blockedBy[0];
  assert.ok(b.cites.reason.length && b.quoteSource);
});

// The drawer shows a sponsor quote on the saved page it came from, or says that it is from our notes.
check('a sponsor quote opens on a saved page that contains it, or is labelled as our summary', () => {
  const all = Object.values(sourcesJson.sources);
  const pages = all.filter((s) => s.localFileIs === 'page');
  const summaries = all.filter((s) => s.localFileIs === 'summary');
  assert.ok(pages.length >= 40 && summaries.length > 0);
  for (const s of pages) {
    assert.ok(s.localFile.startsWith('visa-options/sponsors/raw/'), s.id);
    const text = fs.readFileSync(new URL(`../${s.localFile}`, import.meta.url), 'utf8');
    for (const piece of s.quote.split(/\s*(?:\.\.\.|\u2026)\s*/).filter(Boolean)) assert.ok(locate(text, piece), `${s.id}: "${piece}" not on the page`);
  }
  for (const s of summaries) assert.ok(s.localFile.startsWith('visa-options/sponsors/scans/'), s.id);
  // No source still points at a scan profile without saying so.
  for (const s of all) if ((s.localFile || '').includes('/sponsors/scans/')) assert.equal(s.localFileIs, 'summary', s.id);
});


check('Cultural Vistas prices each covered stay before applying the budget', () => {
  const cv = (months, cap) => route(evaluate(model, { stayMonths: months, feeBudget: cap }), 'culturalVistas');
  assert.equal(cv(2, 2000).perVisaCostUsd, 1875);
  assert.equal(cv(2, 2000).blocked, false);
  assert.ok(cv(10, 2500).variants.filter(v => v.category !== 'jShortTermScholar').some(v => v.blocked));
  assert.equal(cv(10, 2955).variants[0].blocked, false);
  assert.equal(cv(2, 1874).blocked, true);
  assert.equal(cv(2, 1875).blocked, false);
});

check('B visitor admission skips only the new application for personally eligible travelers', () => {
  const facts = { activity: 'research', workForHost: 'none', hostPay: 'zero', stayIntent: 'none', stayMonths: 6 };
  const score = (id, more) => route(evaluate(model, { ...facts, ...more }), id);
  for (const nationality of [{tn:true}, {other:true}, {banFull:true}]) {
    const answers = { nationality, visitorReady:'all', feeBudget:100 };
    const admitted = score('bAdmission', answers);
    assert.ok(!admitted.blocked && admitted.probability < 1);
    near(admitted.value, 1);
    assert.ok(score('b1b2', {...answers, feeBudget:1000}).blocked);
    assert.ok(score('bAdmission', {...answers, workForHost:'field'}).blocked);
    assert.ok(score('bAdmission', {...answers, hostPay:'under60k'}).blocked);
  }
  const mixed = { nationality:{other:true}, visitorReady:'half', feeBudget:1000 };
  near(score('bAdmission',mixed).value, 0.5);
  near(score('b1b2',mixed).value, 0.5 * 0.72);
  near(score('bAdmission',{...mixed, stayMonths:12}).value, 0.25);
  assert.ok(score('bAdmission',{...mixed, visitorReady:'none'}).blocked);
  assert.ok(score('b1b2',{...mixed, feeBudget:100}).blocked);
});

check('B applicant rates use the remaining applicant mix and bond losses occur only within bond-only participants', () => {
  const rates = refusalRates(fs.readFileSync(new URL('./data/fy2025-b-refusals.csv', import.meta.url), 'utf8'));
  assert.equal(rates.size, 199);
  const scenario = applicantScenario('1 india\n1 Kenya', '83', rates);
  near(scenario.issuance, 0.54865);
  const original = loadModel(premisesJson, routesJson);
  const changed = loadModel(premisesJson, routesJson);
  applyApplicantScenario(changed, scenario);
  const ans = { nationality: { banFull: 0.5, bondOnly: 0.5 } };
  const terms = (m) => route(evaluate(m, ans), 'b1b2').terms;
  near(terms(changed).find(t => t.id === 'ban').value, 0.085);
  near(terms(changed).find(t => t.id === 'issuance').value, 0.54865);
  near(terms(original).find(t => t.id === 'ban').value, 0.5);
  near(terms(original).find(t => t.id === 'issuance').value, 0.72);
  assert.throws(() => applicantScenario('1 MONACO', '', rates), /no adjudications/);
  assert.throws(() => applicantScenario('3 Missing', '', rates), /Unknown reporting/);
});
check('long exact stays and the two confirmed Japanese language Specialist programs', () => {
  const stay = premisesJson.premises.find(p => p.id === 'stayMonths');
  const before = structuredClone(premisesJson);
  delete before.premises.find(p => p.id === 'stayMonths').bands.at(-1).openEnded;
  const oldModel = loadModel(before, routesJson);
  for (const stayMonths of [undefined, 'over12']) {
    assert.equal(evaluate(model, {stayMonths}).total, evaluate(oldModel, {stayMonths}).total);
  }
  assert.equal(stay.bands.at(-1).hi, 24);
  assert.doesNotThrow(() => analyse(model, {stayMonths: 48}));
  assert.throws(() => evaluate(model, {stayMonths: Infinity}));
  for (const program of routesJson.meta.specialistPrograms) {
    const scoped = loadModel(premisesJson, routesJson, {specialistProgram: program.number});
    const specialist = r => r.variants.find(v => v.category === 'jSpecialist');
    for (const route of scoped.routes.filter(specialist)) {
      assert.equal(specialist(route).maxStayMonths, route.id === program.route ? 36 : 12);
    }
    const ans = {stayMonths: 24, activity: 'expertise', field: 'business'};
    const confirmed = route(evaluate(scoped, ans), program.route);
    assert.equal(confirmed.specialistProgram, program.number);
    assert.equal(confirmed.stayCoverage, 1);
    assert.equal(route(evaluate(scoped, {...ans, stayMonths: 48}), 'jSpecialistOther').stayCoverage,
      program.route === 'jSpecialistOther' ? 0.75 : 0.25);
  }
  assert.equal(route(evaluate(model, {stayMonths: 24}), 'jSpecialistOther').stayCoverage, 0.5);
});
console.log(`\n${checks.length} checks passed`);
