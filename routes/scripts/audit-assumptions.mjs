// Run with --all for every tested assumption, its evidence and its effect on the shortlist.
import { readFileSync } from 'node:fs';
import { loadModel, evaluate } from '../engine.js';
import { example } from '../example.js';

const read = (name) => JSON.parse(readFileSync(new URL('../data/' + name + '.json', import.meta.url)));
const premises = read('premises');
const routes = read('routes');
const inputs = [];

function input(name, record, property, evidence) {
  const original = record[property];
  if (typeof original !== 'number') throw new Error('Missing coefficient: ' + name);
  const values = [Math.max(0, original - 0.1), Math.min(1, original + 0.1)];
  inputs.push({ name, evidence, probe(callback) {
    try {
      for (const value of values) {
        record[property] = value;
        callback(value);
      }
    } finally {
      record[property] = original;
    }
  } });
}

for (const route of routes.routes) input(route.id + '.base', route.base, 'p', route.base);
const owners = [...Object.entries(routes.ruleSets), ...Object.entries(routes.categories),
  ...routes.routes.map(r => [r.id, r])];
for (const [id, owner] of owners) {
  for (const rule of owner.rules ?? []) {
    if (rule.kind !== 'soft') continue;
    for (const answer of Object.keys(rule.levels)) {
      input([id, rule.id, answer].join('/'), rule.levels, answer, rule);
    }
  }
  for (const term of owner.participants ?? []) {
    if (term.scale !== undefined) input(id + '/' + term.id, term, 'scale', term);
    for (const loss of term.lose ?? []) {
      if (loss.weight > 0 && loss.weight < 1) input([id, term.id, loss.share].join('/'), loss, 'weight', term);
    }
  }
}
for (const premise of premises.premises) {
  const rate = premise.baseRate;
  if (rate?.mean !== undefined) input(premise.id + '.mean', rate, 'mean', rate);
  if (!rate?.dist) continue;
  const initial = rate.dist;
  for (const [answer, mass] of Object.entries(initial)) {
    if (mass === 1) continue;
    inputs.push({ name: premise.id + '.prior/' + answer, evidence: rate, probe(callback) {
      try {
        for (const value of [Math.max(0, mass - 0.1), Math.min(1, mass + 0.1)]) {
          rate.dist = Object.fromEntries(Object.entries(initial).map(([key, p]) =>
            [key, key === answer ? value : p * (1 - value) / (1 - mass)]));
          callback(value);
        }
      } finally {
        rate.dist = initial;
      }
    } });
  }
}

const cases = { blank: {}, nonprofit: example };
for (const [name, answers] of Object.entries(cases)) {
  const scores = () => evaluate(loadModel(premises, routes), answers).routes;
  const original = scores();
  const first = original[0].id;
  const rows = inputs.map(input => {
    let maxRegret = 0;
    let maxMovement = 0;
    let challenger = '';
    let setting = null;
    input.probe(value => {
      const result = scores();
      const current = result.find(r => r.id === first);
      const regret = result[0].priority - current.priority;
      if (regret > maxRegret) {
        maxRegret = regret;
        challenger = result[0].id;
        setting = value;
      }
      for (const route of original.slice(0, 3)) {
        maxMovement = Math.max(maxMovement, Math.abs(result.find(r => r.id === route.id).priority - route.priority));
      }
    });
    return { input: input.name, maxRegret, maxMovement, challenger, setting,
      basis: input.evidence.basis, sources: input.evidence.sources ?? [] };
  }).sort((a, b) => b.maxRegret - a.maxRegret || b.maxMovement - a.maxMovement);
  console.log(JSON.stringify({ case: name, first, tested: rows.length,
    changedFirst: rows.filter(r => r.maxRegret > 1e-12).length,
    inputs: process.argv.includes('--all') ? rows : rows.slice(0, 10) }, null, 2));
}
