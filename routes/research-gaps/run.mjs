// Read-only counterfactuals against the live engine. Run with --all for the full inventory.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { evaluate, loadModel } from '../engine.js';
import { example } from '../example.js';

const read = name => JSON.parse(fs.readFileSync(new URL('../data/' + name + '.json', import.meta.url)));
const premises = read('premises'), routes = read('routes'), sources = read('sources');
const profiles = {
  blank: {}, nonprofit: example,
  research: { hostForm: 'nonprofitDetermined', hostResearch: 'yes', hostWorkplace: 'dedicated', hostSupervisor: 'yes', hostStaff: '5plus', hostPay: 'zero', activity: 'research', workForHost: 'field', feeBudget: 2500, stayMonths: 10 },
  training: { hostForm: 'forProfit', hostResearch: 'no', hostWorkplace: 'dedicated', hostSupervisor: 'yes', hostStaff: 'zero', hostPay: '60to100k', activity: 'training', workForHost: 'field', feeBudget: 3500, stayMonths: 6 },
  visitor: { ...example, workForHost: 'none', nationality: { other: 1 }, feeBudget: 500 },
};
const fresh = () => loadModel(structuredClone(premises), structuredClone(routes));
const base = fresh();
const scores = model => Object.fromEntries(Object.entries(profiles).map(([name, answers]) => [name, evaluate(model, answers).routes]));
const baseline = scores(base);
const rows = [];
function probe(kind, input, intervention, sourceIds, model) {
  const results = scores(model);
  const effects = [];
  for (const [profile, original] of Object.entries(baseline)) {
    const next = results[profile];
    const winner = original[0].id;
    const opened = next.filter(r => !r.blocked && original.find(o => o.id === r.id).blocked).map(r => r.id);
    const delta = next[0].priority - next.find(r => r.id === winner).priority;
    if (winner !== next[0].id || opened.length) effects.push({ profile, winner, next: next[0].id, priorityGain: +delta.toFixed(5), opened });
  }
  rows.push({kind, input, intervention, sourceIds, effects});
}

// Remove each resolved hard rule in isolation. Never remove a real-world requirement from the decision tool.
const gates = new Map();
for (const route of base.routes) for (const variant of route.variants) for (const rule of variant.rules) {
  if (rule.kind === 'hard' && rule.id !== 'cost') gates.set(rule.id, rule);
}
for (const [id, rule] of gates) {
  const model = fresh();
  for (const route of model.routes) for (const variant of route.variants) variant.rules = variant.rules.filter(r => r.id !== id);
  probe('hard gate', id, 'waive this rule in every applicable category', rule.sources, model);
}

// Full-weight participant losses and qualifying-only terms can eliminate a route without a hard rule.
const eligibility = new Map();
for (const route of base.routes) for (const variant of route.variants) for (const term of variant.terms) {
  if (term.only || term.onlyAnyOf || term.lose?.some(part => part.weight === 1)) {
    eligibility.set(variant.category + '/' + term.id, {category: variant.category, term});
  }
}
for (const [id, {category, term}] of eligibility) {
  const model = fresh();
  for (const route of model.routes) for (const variant of route.variants) {
    if (variant.category === category) variant.terms = variant.terms.filter(t => t.id !== term.id);
  }
  probe('participant eligibility', id, 'remove this participant restriction for the category', term.sources, model);
}

for (const route of base.routes) {
  const model = fresh(), target = model.routes.find(r => r.id === route.id);
  // The entire affordability gate, including the duration schedule, is removed for this route alone.
  for (const variant of target.variants) variant.rules = variant.rules.filter(r => r.id !== 'cost');
  probe('price', route.id, 'remove this route’s fee constraint', (route.perVisaCost || base.categories[route.categories[0]].perVisaCost).sources, model);
  if (route.kind !== 'sponsor') continue;
  const levels = Object.entries(base.effortLevels).sort((a,b) => a[1].weight - b[1].weight);
  const i = levels.findIndex(([name]) => name === route.effort.channel);
  for (const [channel, level] of [levels[i-1], levels[i+1]].filter(Boolean)) {
    const changed = fresh();
    changed.routes.find(r => r.id === route.id).effort.channel = channel;
    probe('sponsor effort', route.id, 'use adjacent effort weight ' + level.weight, route.effort.sources, changed);
  }
}

// A recorded group weight does not describe all applicants or these hosts. Alter one default share, then renormalise the others.
const nat = premises.premises.find(p => p.id === 'nationality');
for (const group of nat.groups) for (const direction of [-0.1, 0.1]) {
  const p = structuredClone(premises), groups = p.premises.find(p => p.id === 'nationality').groups;
  const before = group.weight.value, after = Math.min(1, Math.max(0, before + direction));
  for (const item of groups) item.weight.value = item.id === group.id ? after : item.weight.value * (1-after)/(1-before);
  probe('nationality prior', group.id, 'default mass ' + after.toFixed(2), group.weight.sources || [], loadModel(p,routes));
}
// Score the best full-duration variant per route, preserving other gates and all effort weights.
const fullStay = [];
for (const [profile, answers] of Object.entries(profiles)) {
  if (typeof answers.stayMonths !== 'number') continue;
  const original = baseline[profile];
  const order = original.map(route => {
    const eligible = route.variants.filter(v => !v.blocked && base.categories[v.category].maxStayMonths.value >= answers.stayMonths);
    return { id: route.id, priority: Math.max(0, ...eligible.map(v => v.expectedValue / route.effort.weight)) };
  }).sort((a,b) => b.priority - a.priority);
  fullStay.push({ profile, months: answers.stayMonths, winner: original[0].id, fullStayWinner: order[0].priority ? order[0].id : null,
    noLongerUseful: original.filter(r => r.priority > 0 && !order.find(o => o.id === r.id).priority).map(r => r.id) });
}
const coefficients = execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/audit-assumptions.mjs', import.meta.url)), '--all'], {encoding:'utf8'});
const sweep = JSON.parse('[' + coefficients.trim().replace(/\n}\s*\n\{/g, '\n},{') + ']');
const all = process.argv.includes('--all');
console.log(JSON.stringify({
  baseline: Object.fromEntries(Object.entries(baseline).map(([k,v])=>[k,{first:v[0].id,open:v.filter(r=>!r.blocked).length}])),
  coefficientSweep: sweep.map(s=>({...s, inputs:all?s.inputs:s.inputs.filter(i=>i.maxRegret>1e-12)})),
  fullStay,
  additionalTests: rows.length,
  counts: Object.fromEntries([...new Set(rows.map(r=>r.kind))].map(k=>[k,rows.filter(r=>r.kind===k).length])),
  additional: all ? rows : rows.filter(r=>r.effects.length),
  unsupportedStatements: sources.unsourced,
},null,2));
