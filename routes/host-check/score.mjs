import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';

const read = (name) => fs.readFileSync(new URL(name,import.meta.url),'utf8');
const codedText = read('coded.json');
if (!read('coding.sha256').startsWith(createHash('sha256').update(codedText).digest('hex'))) throw Error('Changed coding');
const hosts = JSON.parse(codedText);
const observed = new Map(JSON.parse(read('observed.json')).map(x=>[x.site,x.labels]));
const prefix = 'projects/2026-12-05-j1-visa-brief/routes/';
const versions = { frozen:'0666fe6ff0cbff74ac1822caaeb19e39121dab54', current:'f5b1b5d1476d95d129df0df4b872e9db9d19b23e' };
const results = {};
for (const [version,revision] of Object.entries(versions)) {
  const file = name=>execFileSync('git',['show',revision+':'+prefix+name],{encoding:'utf8'});
  const {loadModel,evaluate} = await import('data:text/javascript;base64,'+Buffer.from(file('engine.js')).toString('base64'));
  const model = loadModel(JSON.parse(file('data/premises.json')),JSON.parse(file('data/routes.json')));
  const named = new Set(model.routes.filter(r=>r.kind==='sponsor').map(r=>r.id));
  results[version] = hosts.map(host=>{
    const actual = new Set(observed.get(host.site).map(x=>x[0]));
    const assess = answers=>{
      const rows=evaluate(model,answers).routes.filter(r=>named.has(r.id));
      const ix=rows.findIndex(r=>actual.has(r.id));
      if(ix<0) throw Error('Observed sponsor absent');
      return {rank: ix+1, blocked:rows[ix].blocked, top:rows.slice(0,3).map(r=>r.id)};
    };
    return {site:host.site, actual:[...actual], blank:assess({}), coded:assess(host.answers)};
  });
}
console.log(JSON.stringify({versions,results},null,2));
