import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const revision = '0666fe6ff0cbff74ac1822caaeb19e39121dab54';
const prefix = 'projects/2026-12-05-j1-visa-brief/routes/';
const file = (name) => execFileSync('git', ['show', revision + ':' + prefix + name], {encoding: 'utf8'});
const moduleFromGit = (name) => import('data:text/javascript;base64,' + Buffer.from(file(name)).toString('base64'));
const {evaluate, loadModel} = await moduleFromGit('engine.js');
const {example} = await moduleFromGit('example.js');
const model = loadModel(JSON.parse(file('data/premises.json')), JSON.parse(file('data/routes.json')));
const cases = [
  ['Canadian, independent research, six months, $100', {nationality: {tn: true}, feeBudget: 100, activity: 'research', workForHost: 'none'}, ['esta','b1b2']],
  ['Existing valid multiple-entry B visa, other nationality, $100', {nationality: {other: true}, feeBudget: 100, activity: 'research', workForHost: 'none'}, ['b1b2']],
  ['Covered nationality with visa valid on effective date', {nationality: {banFull:true}, feeBudget:10000, activity:'research', workForHost:'none'}, ['b1b2']],
  ['Qualified on-site trainer, zero paid FTEs', {hostStaff:'zero', hostSupervisor:'yes', feeBudget:10000, activity:'training',workForHost:'field'}, ['jInternTrainee']],
  ['University, teaching role, no host research', {hostForm:'nonprofitDetermined',hostResearch:'no',hostPay:'100kplus',workForHost:'field',feeBudget:10000}, ['h1bCapExempt']],
  ['For-profit petitioner advancing university mission ≥half time', {hostForm:'forProfit',hostResearch:'yes',hostPay:'100kplus',workForHost:'field',feeBudget:10000}, ['h1bCapExempt']],
];
for (const [label, changes, ids] of cases) {
  const {routes} = evaluate(model,{...example,...changes});
  for (const id of ids) {
    const route = routes.find(r=>r.id===id);
    assert.equal(route.expectedValue, 0, label);
    console.log(label, id, route.expectedValue, route.blockedBy.map(b=>b.premise).join(','));
  }
}
for (const [name, changes] of [
  ['example',{}],
  ['self-funded independent research', {activity:'research',workForHost:'none',hostWorkplace:'residential',hostSupervisor:'no',feeBudget:10000}],
  ['sponsored research site with qualified supervisor', {activity:'research',workForHost:'field',hostWorkplace:'dedicated',hostSupervisor:'yes',hostResearch:'yes',feeBudget:10000}],
]) {
  const rows=evaluate(model,{...example,...changes}).routes.slice(0,3);
  console.log(name,rows.map(r=>r.id+' '+r.priority.toFixed(3)).join(', '));
}
