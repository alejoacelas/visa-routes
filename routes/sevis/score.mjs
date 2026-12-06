// Evaluate the immutable model and checkout against the same grouped FY2022 records.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const here = new URL('.', import.meta.url);
const root = new URL('../', here);
const json = file => JSON.parse(readFileSync(new URL(file, here)));
const baseline = '0666fe6ff0cbff74ac1822caaeb19e39121dab54';
const prefix = execFileSync('git', ['rev-parse', '--show-prefix'], {cwd:root,encoding:'utf8'}).trim();
const cohort = json('cohort.json');
const evidence = json('sponsor-evidence.json');
const total = cohort.reduce((sum, cell) => sum + cell.n, 0);
const evidenceN = Object.values(evidence.sponsors).flatMap(Object.values)
  .reduce((sum, cell) => sum + cell.records, 0);
assert.equal(total, evidenceN);
assert.equal(total, json('flow.json')['2022'].flow['matched catalog sponsor']);

for (const revision of [baseline, process.argv[2] || 'working']) {
  const read = path => revision === 'working' ? readFileSync(new URL(path,root))
    : execFileSync('git', ['show',revision + ':' + prefix + path], {cwd:root});
  const files = ['engine.js','data/premises.json','data/routes.json'].map(read);
  const {loadModel,evaluate} = await import('data:text/javascript;base64,' + files[0].toString('base64'));
  const model = loadModel(JSON.parse(files[1]), JSON.parse(files[2]));
  const summary = new Map();
  const cache = new Map();
  function results(answers) {
    const key = JSON.stringify(answers);
    if (!cache.has(key)) cache.set(key,evaluate(model,answers).routes);
    return cache.get(key);
  }
  function add(label, n, row) {
    if (!summary.has(label)) summary.set(label, {});
    const group = summary.get(label);
    group.n = (group.n || 0) + n;
    for (const [k,v] of Object.entries(row)) group[k] = (group[k] || 0) + (v ? n : 0);
  }
  for (const item of cohort) {
    const all = results(item.answers);
    const sponsors = all.filter(r=>r.kind==='sponsor');
    assert.equal(sponsors.length,Object.keys(evidence.sponsors).length);
    function outcome(routes) {
      const i = routes.findIndex(r => r.id === item.route);
      const match = i >= 0 && routes[i].variants.find(v => v.category === item.category);
      return {i, match, open: Boolean(match && !match.blocked)};
    }
    const {i,match,open} = outcome(sponsors);
    const blank = outcome(results({}).filter(r=>r.kind==='sponsor'));
    const noDuration = outcome(results(item.answers.field ? {field:item.answers.field} : {})
      .filter(r=>r.kind==='sponsor'));
    const row = {
      absentVariant: !match,
      falseExclusions: Boolean(match && match.blocked),
      top3All24: open && all.findIndex(r=>r.id===item.route) < 3,
      top3Sponsors: open && i < 3,
      top3WithCorrectBestCategory: open && i < 3 && sponsors[i].category===item.category,
      blankTop3: blank.open && blank.i < 3,
      fieldOnlyTop3: noDuration.open && noDuration.i < 3,
      priorFrequencyTop3: item.globalHistoryRank <= 3,
      priorSiteTop3: item.siteHistoryRank <= 3,
    };
    for (const label of ['all',item.previousSite ? 'previously seen site' : 'new site label',
      item.category,item.route]) add(label,item.n,row);
  }
  console.log(revision, createHash('sha256').update(Buffer.concat(files)).digest('hex'));
  console.table(Object.fromEntries(summary));
  const facts = json('host-facts.json');
  for (const item of json('host-matches.json')) {
    const host = facts[item.site];
    const all = results(host.answers);
    const sponsors = all.filter(r => r.kind === 'sponsor');
    const rank = sponsors.findIndex(r => r.id === item.route);
    const route = sponsors[rank];
    const actual = route?.variants.find(v => v.category === item.category);
    console.log(host.name, item.n, item.route, item.category,
      'open', Boolean(actual && !actual.blocked), 'overall rank', all.indexOf(route) + 1,
      'sponsor rank', rank + 1, 'best category', route?.category);
  }
}
