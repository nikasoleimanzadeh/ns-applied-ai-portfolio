// Ground truth is evaluation-only: never pass it to the frozen model as a predictor.
export function readTruth(raw, manifest) {
  const get = name => Object.entries(raw).find(([k]) => k.trim().toLowerCase() === name)?.[1];
  const b = String(get('label') ?? '').trim();
  const f = String(get('attack_cat') ?? '').trim();
  if (!b && !f) return {binary:null,family:null,status:'unlabeled'};
  const family = manifest.cascade_classes.find(x=>x.toLowerCase()===f.toLowerCase()) ?? null;
  const familyBinary = family===null?null:Number(family!=='Normal');
  const binary = b==='0'||b==='1'?Number(b):null;
  if ((b && binary===null) || (binary!==null&&familyBinary!==null&&binary!==familyBinary))
    return {binary:null,family:null,status:'invalid/conflicting'};
  const actual = binary??familyBinary;
  // A known benign binary label unambiguously maps to Normal unless an unknown category was supplied.
  const actualFamily = family??(!f&&actual===0?'Normal':null);
  return {binary:actual,family:actualFamily,status:actual===null?'invalid/conflicting':actualFamily===null?'binary only':'labeled'};
}
const ratio=(n,d)=>d?n/d:null;
export function evaluateSession(results, classes) {
  let tn=0,fp=0,fn=0,tp=0,invalid=0,edited=0,unlabeled=0;
  const matrix=classes.map(()=>classes.map(()=>0));
  for(const r of results){
    const t=r.truth;
    if(r.edited){edited++;continue;}
    if(!t||t.status==='unlabeled'){unlabeled++;continue;}
    if(t.status==='invalid/conflicting'){invalid++;continue;}
    if(t.binary===0){if(r.alert)fp++;else tn++;}
    if(t.binary===1){if(r.alert)tp++;else fn++;}
    const a=classes.indexOf(t.family), p=classes.indexOf(r.prediction);
    if(a>=0&&p>=0)matrix[a][p]++;
  }
  const binaryN=tn+fp+fn+tp;
  const familyN=matrix.flat().reduce((a,b)=>a+b,0);
  let correct=0;const f1=[];
  for(let i=0;i<classes.length;i++){
    const hit=matrix[i][i];correct+=hit;
    const actual=matrix[i].reduce((a,b)=>a+b,0),predicted=matrix.reduce((a,row)=>a+row[i],0);
    if(actual+predicted>0)f1.push(2*hit/(actual+predicted));
  }
  return {tn,fp,fn,tp,binaryN,familyN,invalid,edited,unlabeled,matrix,
    accuracy:ratio(tn+tp,binaryN),recall:ratio(tp,tp+fn),precision:ratio(tp,tp+fp),fpr:ratio(fp,fp+tn),
    binaryF1:ratio(2*tp,2*tp+fp+fn),familyAccuracy:ratio(correct,familyN),macroF1:ratio(f1.reduce((a,b)=>a+b,0),f1.length)};
}
// CSV output is spreadsheet-safe even if a user-supplied value begins with a formula character.
function cell(value,spreadsheetSafe){let s=String(value??'');if(spreadsheetSafe&&typeof value==='string'&&/^[\s]*[=+@-]|^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}
export function encodeCSV(header, rows, spreadsheetSafe=true){return [header,...rows].map(row=>row.map(value=>cell(value,spreadsheetSafe)).join(',')).join('\r\n')+'\r\n';}
export function predictionCSV(results){
  const header=['flow','protocol','malicious_score','flagged','prediction','actual_binary','actual_family','evaluation_status','hypothesis_1','score_1','hypothesis_2','score_2','hypothesis_3','score_3'];
  return encodeCSV(header,results.map((r,i)=>[i+1,r.row.proto,r.score,Number(r.alert),r.prediction,r.edited?'':r.truth?.binary,r.edited?'':r.truth?.family,r.edited?'edited - excluded':r.truth?.status??'unlabeled',...Array.from({length:3},(_,j)=>r.alert?[r.ranked[j]?.name,r.ranked[j]?.score]:['','']).flat()]));
}
export const familyDescriptions={Analysis:'Traffic associated with analysis-oriented attacks in the benchmark.',Backdoor:'Activity resembling unauthorized access paths.',DoS:'Activity resembling attempts to disrupt service availability.',Exploits:'Traffic resembling attempts to take advantage of vulnerabilities.',Fuzzers:'Traffic associated with unexpected or malformed input testing.',Generic:'A broad benchmark attack category, including attacks on cryptographic systems.',Reconnaissance:'Traffic resembling discovery or information gathering.',Shellcode:'Traffic resembling payloads used to execute code.',Worms:'Traffic resembling self-propagating malicious software.'};
