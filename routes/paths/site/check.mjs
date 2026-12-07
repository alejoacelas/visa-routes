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
  '\ntrial-ciee-house,2027-01-15,ciee,research-scholar,hostWorkplace,residential,allows,"A house is fine, if it has a workspace.",Trial row,Does the home-office sentence cover scholars?,email,https://example.org/trial,answered,2027-01-05' +
  '\ntrial-cenet-letter,,cenet,,hostForm,nonprofitPending,,,,Does the accredited-institution line apply to hosts of scholars?,email,,asked,2027-01-03\n');
execFileSync('node', [path.join(HERE, '../build.mjs')], { env: { ...process.env, PATHS_REPLIES: csv, PATHS_OUT: out }, stdio: 'pipe' });
const withReply = load(out);
fs.rmSync(tmp, { recursive: true });

const CASES = {
  none: {},
  example: EXAMPLE,
  mixed: { ...EXAMPLE, degree: 'some', nationality: ['vwpOther', 'banFull', 'tn'], feeBudget: 'under600', priorJ: 'some', hostSupervisor: 'no' },
  everything: Object.fromEntries(model.conditions.map(c => [c.id, c.kind === 'groups' ? c.options.map(o => o.id) : c.options[0].id])),
};
const routes = m => ['#/', '#/you', '#/you/nationality', '#/you/hostStaff', '#/grid', '#/sources', '#/guide', '#/nowhere',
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
// The three states of a sponsor's reply, and the first screen leading with evaluate()'s next question.
const page = (m, answers, route, ui) => render(makeContext(m, evaluate, answers), route, ui).html;
const expect = (ok, what) => { if (!ok) { bad++; console.error(what); } };
expect(/Not asked yet/.test(page(model, EXAMPLE, '#/sponsor/ciee')), 'no "not asked yet" place on the CIEE page');
expect(/Their reply/.test(page(withReply, EXAMPLE, '#/sponsor/ciee')) && /Answered on 15 Jan 2027/.test(page(withReply, EXAMPLE, '#/path/ciee.research-scholar')), 'the trial reply does not show as answered');
expect(/Asked on 3 Jan 2027, awaiting an answer/.test(page(withReply, EXAMPLE, '#/sponsor/cenet')), 'the trial question does not show as awaiting an answer');
for (const answers of [{}, EXAMPLE]) {
  const ctx = makeContext(model, evaluate, answers);
  const q = model.conditions.find(c => c.id === ctx.res.nextQuestion).question.replace(/'/g, '&#39;');
  const home = render(ctx, '#/').html, you = render(ctx, '#/you').html;
  expect(home.indexOf(q) > 0 && home.indexOf(q) < home.indexOf('class="result"'), 'the first screen does not lead with the next question');
  expect(you.indexOf(q) > 0 && you.indexOf(q) === you.indexOf('<h3 tabindex="-1">') + '<h3 tabindex="-1">'.length, 'the questionnaire does not start with the next question');
}
const held = render(makeContext(model, evaluate, { nationality: ['vwpOther'] }), '#/you', { hold: 'nationality' }).html;
expect(/data-open-q="nationality"/.test(held) && /data-done/.test(held), 'a tick-several question does not keep its place while it is being answered');
expect(/You skipped 20 questions/.test(render(makeContext(model, evaluate, {}), '#/', { skipped: model.conditions.map(c => c.id) }).html), 'skipping every question does not end the card');
expect(!/Is this acceptable to you/.test(page(model, EXAMPLE, '#/sponsor/ciee')), 'a generic question is still written by the interface');
console.log(`${pages} pages rendered, ${bad} problems`);
process.exitCode = bad ? 1 : 0;
