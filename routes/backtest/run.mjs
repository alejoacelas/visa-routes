// Run with node backtest/run.mjs from routes, or from any directory.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const directory = new URL('../', import.meta.url);
const baseline = '0666fe6ff0cbff74ac1822caaeb19e39121dab54';
const prefix = execFileSync('git', ['rev-parse', '--show-prefix'], {cwd: directory, encoding:'utf8'}).trim();
const cases = JSON.parse(readFileSync(new URL('cases.json', import.meta.url)));
for (const record of cases) {
  assert.deepEqual(Object.keys(record.answers).sort(), Object.keys(record.answerEvidence).sort());
  for (const file of [...Object.values(record.answerEvidence), ...record.outcomeEvidence]) {
    assert.ok(readFileSync(new URL('evidence/' + file, import.meta.url)).length);
  }
}

for (const revision of [baseline, 'working']) {
  const read = path => revision === 'working'
    ? readFileSync(new URL(path, directory))
    : execFileSync('git', ['show', revision + ':' + prefix + path], {cwd: directory});
  const files = ['engine.js','data/premises.json','data/routes.json'].map(read);
  const digest = createHash('sha256').update(Buffer.concat(files)).digest('hex');
  const {loadModel, evaluate} = await import('data:text/javascript;base64,' + files[0].toString('base64'));
  const model = loadModel(JSON.parse(files[1]),JSON.parse(files[2]));
  console.log('\n' + revision + ' (model SHA256 ' + digest + ')');
  const empty = evaluate(model, {}).routes;
  const rows = [];
  for (const record of cases) {
    const {routes} = evaluate(model, record.answers);
    const route = routes.find(r => r.id === record.route);
    const actual = route?.variants.find(v => v.category === record.category);
    const rank = list => {
      const i = list.findIndex(r => r.id === record.route && !r.blocked);
      return i < 0 ? null : i + 1;
    };
    if (record.documentedMonths !== undefined) {
      try {
        evaluate(model, {...record.answers, stayMonths: record.documentedMonths});
        console.log(record.id + ': exact ' + record.documentedMonths + ' months accepted');
      } catch (error) {
        if (!error.message.startsWith('Invalid answer for stayMonths:')) throw error;
        console.log(record.id + ': ' + error.message);
      }
      console.log(record.id + ': modeled category maximum ' +
        model.categories[record.category].maxStayMonths.value + ' months');
    }
    const sponsors = routes.filter(r => r.kind === 'sponsor');
    rows.push({case:record.id, match:record.match, answers:Object.keys(record.answers).length,
      open:actual && !actual.blocked ? 'yes' : 'no', rank:rank(routes), of:routes.length,
      unknownRank:rank(empty), sponsorRank:record.match === 'named' ? rank(sponsors) : null,
      sponsorCount:record.match === 'named' ? sponsors.length : null,
      bestCategory:route?.category, categoryMatchesBest:route?.category === record.category});
  }
  console.table(rows);
  for (const scope of ['named','generic']) {
    const group = rows.filter(r => r.match === scope);
    const top = group.filter(r => r.open === 'yes' && r.rank !== null && r.rank <= 3);
    console.log(scope + ': variant open ' + group.filter(r=>r.open==='yes').length + '/' + group.length +
      ', route among first three of all routes ' + top.length + '/' + group.length);
  }
}
