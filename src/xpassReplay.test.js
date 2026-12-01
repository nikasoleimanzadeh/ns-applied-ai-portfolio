import {test} from 'node:test';import assert from 'node:assert/strict';import {validateReplay,replayCSV,label,pct} from './xpassReplay.js';
const sample={id:'sample-01',name:'test.jpg',image:'sample-01-input.png',scores:[.2,.8],index:1,width:100,height:100};
const manifest={schema:1,mode:'saved-model-results',class_names:['Train No sharp','Train Sharp'],samples:[sample]};
test('valid saved outputs',()=>assert.equal(validateReplay(manifest),manifest));
test('reject inconsistent class, invalid scores and unsafe image paths',()=>{for(const s of [{...sample,index:0},{...sample,scores:[.2,.9]},{...sample,image:'../fake.png'}])assert.throws(()=>validateReplay({...manifest,samples:[s]}));});
test('correct labels and CSV mode',()=>{assert.equal(label(0),'No sharp object predicted');assert.equal(pct(.8),'80.00%');assert.match(replayCSV([sample]),/"test.jpg","Potential sharp object",0.2,0.8,saved-model-results/);});
