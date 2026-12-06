// Runs the engine on two cases and checks the results make sense.
//   node test.mjs            prints both cases and runs the checks
//   node test.mjs --json     prints the example case's full analysis as JSON

import fs from 'node:fs';
import assert from 'node:assert/strict';
import { loadModel, evaluate, rankQuestions, rankBlockers, analyse } from './engine.js';
import { example } from './example.js';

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

check('with nothing answered, work for the host ranks first and host pay in the top half', () => {
  // Host pay closes the two visitor routes and opens the four work-visa routes, but the 16 J-1
  // routes take paid and unpaid visitors alike, so premises that cut every J-1 route rank above it.
  assert.equal(rank(a.questions, 'workForHost'), 0);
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

check('example: work visas and Intern/Trainee are blocked by no pay and no staff', () => {
  for (const id of ['h1bCapExempt', 'tn', 'e3', 'h1b1']) {
    const r = route(b, id);
    assert.ok(r.blocked, `${id} should be blocked`);
    assert.ok(r.blockedBy.some((x) => x.premise === 'hostPay'), `${id} should name hostPay`);
  }
  assert.ok(route(b, 'h1bCapExempt').blockedBy.some((x) => x.premise === 'hostForm'));
  assert.ok(route(b, 'jInternTrainee').blockedBy.some((x) => x.premise === 'hostStaff'));
  assert.ok(route(b, 'iie').blocked && route(b, 'iie').blockedBy.some((x) => x.premise === 'outsideFunding'));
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

check('a host that meets every premise gets each sponsor\'s base probability', () => {
  const ideal = {
    hostForm: 'nonprofitDetermined', hostResearch: 'yes', hostStaff: 30, hostYears: 10, hostWorkplace: 'dedicated',
    hostSupervisor: 'yes', hostPay: 40000, feeBudget: 10000, stayMonths: 6, workForHost: 'field', activity: 'research',
    field: 'stem', inPerson: 100, degree: 1, earlyCareer: 0, priorJ: 0, govFunded: 0, stayIntent: 0, extraordinary: 0,
    outsideFunding: 0, nationality: { banFull: 0, banPartial: 0, bondOnly: 0, vwp: 1, tn: 0, e3: 0, h1b1: 0, skillsList: 0 },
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
  const cv = (ans) => route(evaluate(model, ans), 'culturalVistas');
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
  // H-1B is blocked by two premises, so relaxing either one alone regains nothing for it.
  assert.ok(!pay.routes.some((r) => r.id === 'h1bCapExempt'));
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
  assert.throws(() => evaluate(model, { hostStaff: -1 }));
});

console.log(`\n${checks.length} checks passed`);
