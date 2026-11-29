import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {predict,parseCSV} from './sentinelFlowEngine.js';
const get=(file)=>{const b=readFileSync(new URL('../public/sentinelflow/'+file,import.meta.url));return JSON.parse((file.endsWith('.gz')?gunzipSync(b):b).toString());};
test('frozen browser models reproduce Python synthetic fixture scores',()=>{
  const bundle={manifest:get('manifest.json'),binary:get('binary.json.gz'),multi:get('multi.json.gz')};
  const fixtures=get('fixtures.json'); let maxError=0;
  for(const f of fixtures){const p=predict(bundle,f.row);const error=Math.max(Math.abs(p.score-f.binary),...p.family.map((v,i)=>Math.abs(v-f.multi[i])));maxError=Math.max(maxError,error);assert.ok(error<2e-5,`Score mismatch: ${error}`);assert.equal(p.alert,f.binary>=bundle.manifest.decision_threshold);}
  console.log(`${fixtures.length} fixtures verified; maximum absolute score difference ${maxError}`);
});
test('CSV parser and row limit',()=>{assert.deepEqual(parseCSV('proto,dur\r\n"tcp",1\r\n'),[{proto:'tcp',dur:'1'}]);assert.throws(()=>parseCSV('x,x\n1,2'));});
