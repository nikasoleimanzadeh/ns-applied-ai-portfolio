import test from 'node:test';import assert from 'node:assert/strict';
import {readTruth,evaluateSession,predictionCSV,encodeCSV} from './sentinelFlowEvaluation.js';
const manifest={cascade_classes:['Normal','DoS','Fuzzers']};
const row=(raw,prediction,edited=false)=>({truth:readTruth(raw,manifest),prediction,alert:prediction!=='Normal',edited,row:{proto:'tcp'},score:.8,ranked:[{name:'DoS',score:.9}]});
test('recognizes labels, family only, binary only, conflicts and unknowns',()=>{
 assert.deepEqual(readTruth({label:'0',attack_cat:'normal'},manifest),{binary:0,family:'Normal',status:'labeled'});
 assert.equal(readTruth({attack_cat:'dos'},manifest).binary,1);
 assert.equal(readTruth({label:'1'},manifest).family,null);
 assert.equal(readTruth({label:'0',attack_cat:'DoS'},manifest).status,'invalid/conflicting');
 assert.equal(readTruth({label:'x',attack_cat:'DoS'},manifest).binary,null);
 assert.equal(readTruth({attack_cat:'unknown'},manifest).status,'invalid/conflicting');
 assert.equal(readTruth({label:1,attack_cat:'unknown'},manifest).status,'binary only');
});
test('computes actual vs predicted confusion and excludes edited, invalid, unlabeled',()=>{
 const r=[row({label:0},'Normal'),row({label:0},'DoS'),row({attack_cat:'DoS'},'Normal'),row({attack_cat:'Fuzzers'},'DoS'),row({attack_cat:'DoS'},'DoS'),row({label:1},'DoS'),row({label:0,attack_cat:'DoS'},'DoS'),row({},'DoS'),row({label:0},'DoS',true)];
 const e=evaluateSession(r,manifest.cascade_classes);
 assert.deepEqual([e.tn,e.fp,e.fn,e.tp],[1,1,1,3]);assert.equal(e.binaryN,6);assert.equal(e.familyN,5);assert.equal(e.recall,.75);assert.equal(e.fpr,.5);assert.equal(e.accuracy,4/6);assert.deepEqual(e.matrix,[[1,1,0],[1,1,0],[0,1,0]]);assert.equal(e.macroF1,(.5+.4+0)/3);assert.deepEqual([e.invalid,e.edited,e.unlabeled],[1,1,1]);
});
test('undefined metrics remain null, not 0 or 100%',()=>{const e=evaluateSession([row({},'Normal')],manifest.cascade_classes);assert.equal(e.accuracy,null);assert.equal(e.fpr,null);assert.equal(e.macroF1,null);});
test('export includes labels and hypotheses, excludes edited truth, escapes CSV formulas',()=>{const r=row({label:1,attack_cat:'DoS'},'DoS',true);r.row.proto='=2+2';const out=predictionCSV([r]);assert.match(out,/edited - excluded/);assert.match(out,/"'=2\+2"/);assert.match(out,/"DoS"/);assert.equal(encodeCSV(['a'],[['a"b']]),'"a"\r\n"a""b"\r\n');});
