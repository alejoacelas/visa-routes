// Renders every page in Node for several sets of answers and fails on a thrown error or a leaked
// "undefined". Run: node site/check.mjs   (needs no browser)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { evaluate } from '../evaluate.mjs';
import { makeContext, parseAnswers, answersToSearch } from './derive.js';
import { render } from './views.js';
import { EXAMPLE } from './words.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const load = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const model = load(path.join(HERE, '../paths.json'));

// A model with one trial reply, built the way test.mjs does, to check that a reply fills its place.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'paths-site-'));
const csv = path.join(tmp, 'replies.csv'), out = path.join(tmp, 'paths.json');
fs.writeFileSync(csv, fs.readFileSync(path.join(HERE, '../replies.csv'), 'utf8').split(/\r?\n/)[0] +
  '\ntrial-ciee-house,2027-01-15,ciee,research-scholar,hostWorkplace,residential,allows,"A house is fine, if it has a workspace.",Trial row,Does the home-office sentence cover scholars?,email,https://example.org/trial\n');
execFileSync('node', [path.join(HERE, '../build.mjs')], { env: { ...process.env, PATHS_REPLIES: csv, PATHS_OUT: out }, stdio: 'pipe' });
const withReply = load(out);
fs.rmSync(tmp, { recursive: true });

const CASES = {
  none: {},
  example: EXAMPLE,
  mixed: { ...EXAMPLE, degree: 'some', nationality: ['vwpOther', 'banFull', 'tn'], feeBudget: 'under600', priorJ: 'some', hostSupervisor: 'no' },
  everything: Object.fromEntries(model.conditions.map(c => [c.id, c.kind === 'groups' ? c.options.map(o => o.id) : c.options[0].id])),
};
const routes = m => ['#/', '#/you', '#/you/nationality', '#/grid', '#/sources', '#/guide', '#/nowhere',
  ...m.groups.map(g => `#/sponsor/${g.id}`), ...m.paths.map(p => `#/path/${p.id}`),
  ...m.conditions.flatMap(c => [`#/condition/${c.id}`, ...(c.subgroups ?? c.options).map(o => `#/condition/${c.id}/${o.id}`)]),
  ...Object.keys(m.evidence).map(id => `#/evidence/${encodeURIComponent(id)}`), ...Object.keys(m.measures).map(k => `#/measure/${k}`)];

let pages = 0, bad = 0;
for (const [m, label] of [[model, 'model'], [withReply, 'with a reply']]) for (const [name, answers] of Object.entries(CASES)) {
  const round = parseAnswers(m, answersToSearch(m, answers));
  if (JSON.stringify(round) !== JSON.stringify(parseAnswers(m, answersToSearch(m, round)))) { bad++; console.error(`answers do not survive the address: ${name}`); }
  const ctx = makeContext(m, evaluate, round);
  for (const r of routes(m)) {
    pages++;
    try {
      const v = render(ctx, r);
      const leak = /undefined|NaN|\[object |null(?![a-z])/.exec(v.html.replace(/data-copy="[^"]*"/g, ''));
      if (leak) { bad++; console.error(`${label} / ${name} / ${r}: "${v.html.slice(Math.max(0, leak.index - 80), leak.index + 40)}"`); }
    } catch (e) { bad++; console.error(`${label} / ${name} / ${r}: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); }
  }
}
const r = render(makeContext(withReply, evaluate, EXAMPLE), '#/sponsor/ciee').html;
if (!/Their reply/.test(r) || !/Confirmed in their reply/.test(r)) { bad++; console.error('the trial reply does not show on the CIEE page'); }
if (!/Not asked yet/.test(render(makeContext(model, evaluate, EXAMPLE), '#/sponsor/ciee').html)) { bad++; console.error('no empty reply place on the CIEE page'); }
console.log(`${pages} pages rendered, ${bad} problems`);
process.exitCode = bad ? 1 : 0;
