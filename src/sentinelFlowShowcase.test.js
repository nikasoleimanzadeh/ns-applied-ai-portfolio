import test from 'node:test';
import assert from 'node:assert/strict';
import {curateShowcase} from './sentinelFlowShowcase.js';
import {readFileSync} from 'node:fs';
const manifest={feature_columns:['proto','x'],attack_classes:['Exploits','Fuzzers','Generic'],decision_threshold:.62};
test('curation preserves original rows and their SHAP, ranks flags first and excludes unknown protocols',()=>{
 const row=x=>({proto:'tcp',x});const a={row:row(1),binaryShap:{bias:0,values:{x:0}}};
 const fixtures=[{row:a.row,binary:.1,multi:[.8,.1,.1]},{row:row(2),binary:.95,multi:[.8,.1,.1]},{row:row(3),binary:.91,multi:[.1,.8,.1]},{row:{proto:'unseen_protocol',x:4},binary:.99,multi:[.99,.005,.005]}];
 const picked=curateShowcase({manifest,demo:[a]},fixtures);
 assert.deepEqual(picked.map(x=>x.row.x),[2,3,1]);assert.equal(picked[2],a);assert.equal(picked[0].binaryShap,undefined);
});
// The full asset test runs on the portfolio repository (the patch does not ship model assets).
test('real synthetic fixture showcase has a strong first alert and normal examples', {skip:!process.env.SF_TEST_ASSETS},()=>{
 const read=name=>JSON.parse(readFileSync(new URL('../public/sentinelflow/'+name,import.meta.url),'utf8'));
 const bundle={manifest:read('manifest.json'),demo:read('demo.json')};const fixtures=read('fixtures.json');
 const showcase=curateShowcase(bundle,fixtures);const lookup=new Map(fixtures.map(f=>[JSON.stringify(bundle.manifest.feature_columns.map(k=>f.row[k])),f]));
 const selected=showcase.map(x=>lookup.get(JSON.stringify(bundle.manifest.feature_columns.map(k=>x.row[k]))));
 assert.ok(selected[0].binary>.95);assert.ok(Math.max(...selected[0].multi)>.65);
 assert.ok(selected.some(x=>x.binary<bundle.manifest.decision_threshold));assert.ok(selected.length>=8);
 console.log(`${selected.length} curated examples; first detector score ${selected[0].binary}`);
});
