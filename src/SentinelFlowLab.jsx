import React,{useEffect,useRef,useState} from 'react';
import {loadBundle,predict,parseCSV,perturbation} from './sentinelFlowEngine.js';
import './sentinelFlowLab.css';
const pct=v=>(v*100).toFixed(2)+'%';
const fmt=v=>Number(v).toFixed(4);
function download(name,text){const url=URL.createObjectURL(new Blob([text],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function Bars({values,unit=''}){const max=Math.max(...values.map(x=>Math.abs(x.value)),1e-10);return <div className="sf-bars">{values.slice(0,12).map(x=><div key={x.feature} className="sf-bar-row"><span>{x.feature}</span><div className="sf-track"><i className={x.value<0?'neg':''} style={{width:`${Math.abs(x.value)/max*100}%`}}/></div><code>{x.value>0?'+':''}{fmt(x.value)}{unit}</code></div>)}</div>}
export default function SentinelFlowLab({onBack}){
 const [bundle,setBundle]=useState(null),[error,setError]=useState(''),[rows,setRows]=useState([]),[source,setSource]=useState('demo'),[selected,setSelected]=useState(0),[filter,setFilter]=useState('all'),[mode,setMode]=useState('binary'),[draft,setDraft]=useState(null),[busy,setBusy]=useState(false),[local,setLocal]=useState(null);
 const [results,setResults]=useState([]),[phase,setPhase]=useState('loading'),[progress,setProgress]=useState([0,0]);
 const generation=useRef(0), fileInput=useRef(null);
 const [filename,setFilename]=useState(''),[job,setJob]=useState(null),[revision,setRevision]=useState(0);
 const processing=phase==='reading'||phase==='running';
 const current=results[selected],alerts=results.filter(r=>r.alert).length;
 const pick=i=>{setSelected(i);setDraft(null);setLocal(null);setMode('binary');};
 // Yield between batches. Keep the real working state visible briefly even for fast files.
 const yieldUI=()=>new Promise(resolve=>setTimeout(resolve,0));
 const holdIndicator=started=>new Promise(resolve=>setTimeout(resolve,Math.max(0,450-(performance.now()-started))));
 async function run(b,input,kind,token,started,name=''){
   setPhase('running');setProgress([0,input.length]);setLocal(null);setDraft(null);setBusy(false);
   await yieldUI();
   const next=[];
   for(let i=0;i<input.length;i++){
     if(token!==generation.current)return;
     next.push(predict(b,input[i]));
     if((i+1)%8===0||i===input.length-1){setProgress([i+1,input.length]);await yieldUI();}
   }
   if(kind==='upload')await holdIndicator(started);
   if(token!==generation.current)return;
   setRows(next.map(r=>r.row));setResults(next);setSource(kind);setFilename(name);setFilter('all');
   const first=next.findIndex(r=>r.alert);pick(first<0?0:first);
   setRevision(v=>v+1);setPhase('done');
   setJob(kind==='upload'?{name,state:'success',count:next.length,alerts:next.filter(r=>r.alert).length}:null);
 }
 function fail(err,token,name){
   if(token!==generation.current)return;
   setPhase('failed');
   if(name)setJob({name,state:'error',message:err.message||String(err)});
   else setError(err.message||String(err));
 }
 useEffect(()=>{
   let cancelled=false;const token=++generation.current;setPhase('loading');setError('');
   loadBundle().then(b=>{if(!cancelled){setBundle(b);return run(b,b.demo.map(x=>x.row),'demo',token,performance.now());}}).catch(e=>{if(!cancelled)fail(e,token,'');});
   return()=>{cancelled=true;generation.current++;};
 },[]);
 function reset(){
   if(!bundle){window.location.reload();return;}
   const token=++generation.current;setJob(null);setError('');
   run(bundle,bundle.demo.map(x=>x.row),'demo',token,performance.now()).catch(e=>fail(e,token,''));
 }
 async function upload(e){
   const file=e.target.files?.[0];e.target.value='';if(!file||!bundle||processing)return;
   const token=++generation.current,started=performance.now();
   setError('');setJob({name:file.name,state:'working'});setPhase('reading');setProgress([0,0]);setBusy(false);
   try{
     await yieldUI();
     if(file.size>2*1024*1024)throw new Error('Maximum file size is 2 MB.');
     const input=parseCSV(await file.text());
     if(token!==generation.current)return;
     await run(bundle,input,'upload',token,started,file.name);
   }catch(err){await holdIndicator(started);fail(err,token,file.name);}
 }
 function apply(){try{const r=predict(bundle,draft);setRows(old=>old.map((x,i)=>i===selected?r.row:x));setResults(old=>old.map((x,i)=>i===selected?r:x));setSource('edited');setJob(null);setDraft(null);setLocal(null);setMode('binary');setError('');}catch(e){setError(e.message);}}
 function explain(){setBusy(true);setLocal(null);const token=generation.current;requestAnimationFrame(()=>{try{const values=perturbation(bundle,current.row,bundle.demo[0].row,mode==='binary'?null:current.ranked[0].name);if(token===generation.current)setLocal(values);}catch(e){if(token===generation.current)setError(e.message);}finally{if(token===generation.current)setBusy(false);}});}
 const counts=Object.entries(results.reduce((a,r)=>(a[r.prediction]=(a[r.prediction]||0)+1,a),{})).sort((a,b)=>b[1]-a[1]);
 const exact=source==='demo'&&current?bundle.demo[selected][mode==='binary'?'binaryShap':'familyShap']:null;
 const exactBars=exact?Object.entries(exact.values).map(([feature,value])=>({feature,value})).sort((a,b)=>Math.abs(b.value)-Math.abs(a.value)):[];
 return <main className="sf-page"><div className="shell"><div className="sf-nav"><button onClick={onBack}>← Back to SentinelFlow case study</button><span>NS / APPLIED AI · LAB 03</span></div><header className="sf-hero"><div><p className="sf-eyebrow">SECURITY OPERATIONS / INTERACTIVE RESEARCH LAB</p><h1>Investigate the <em>signal.</em></h1><p>Run the frozen SentinelFlow XGBoost models directly in your browser. Inspect suspicious network flows, ranked attack hypotheses and model explanations.</p></div><div className="sf-mark"><span>42</span>FLOW FEATURES<small>2-stage classification · 9 attack families</small></div></header>
 <div className="sf-notice"><strong>OFFLINE RESEARCH PROTOTYPE</strong><p>Not a live network monitor. Scores are uncalibrated; false alarms and attack-family errors are substantial. Example traffic is synthetic and unlabeled. Uploaded CSV data stays in your browser.</p></div>
 {error&&<div role="alert" className="sf-error">{error}</div>}
 {!bundle?<section className="sf-panel sf-run-state" role="status">{phase==='loading'?<><div className="sf-spinner" aria-hidden="true"/><div><h2>Loading trained models…</h2><p>Fetching frozen XGBoost assets.</p></div></>:<div><h2>Models could not load</h2><button onClick={reset}>Retry loading models</button></div>}</section>:<>
 <div className="sf-panel sf-controls"><div><h2>Traffic investigation</h2><p className="sf-file-name">{processing?'Processing new investigation…':filename?`${filename} · ${rows.length} flows${source==='edited'?' · edited':''}`:source==='edited'?`Edited examples · ${rows.length} flows`:`Synthetic examples · ${rows.length} flows`}</p></div><div className="sf-actions"><button disabled={processing} onClick={reset}>Reset examples</button><button disabled={processing} onClick={()=>download('sentinelflow_input_template.csv',bundle.manifest.feature_columns.join(',')+'\n'+bundle.manifest.feature_columns.map(k=>bundle.demo[0].row[k]).join(',')+'\n')}>CSV template</button><button className="sf-upload-button" disabled={processing} onClick={()=>fileInput.current?.click()}>{processing?'Analyzing…':'Upload CSV'}</button><input ref={fileInput} type="file" accept=".csv,text/csv" onChange={upload} disabled={processing} hidden/></div></div>
 {processing?<section className="sf-upload-state sf-upload-working" role="status" aria-live="polite" aria-busy="true"><div className="sf-spinner" aria-hidden="true"/><div className="sf-upload-copy"><strong>{phase==='reading'?'Reading CSV…':progress[1]&&progress[0]===progress[1]?'Preparing results…':'Analyzing network flows…'}</strong><p className="sf-file-name">{job?.name||'Synthetic examples'} · {phase==='reading'?'Validating file':'Running frozen classifiers'}</p>{phase==='running'&&<><progress max={Math.max(progress[1],1)} value={progress[0]}/><small>{progress[0]} / {progress[1]} flows analyzed</small></>}</div></section>:job?.state==='success'?<section key={`success-${revision}`} className="sf-upload-state sf-upload-success" role="status" aria-live="polite"><span className="sf-upload-symbol" aria-hidden="true">✓</span><div className="sf-upload-copy"><strong>Analysis complete — results updated</strong><p className="sf-file-name">{job.name} · {job.count} flows analyzed · {job.alerts} flagged · {job.count-job.alerts} not flagged</p></div><span className="sf-upload-ready">RESULTS READY</span></section>:job?.state==='error'?<section className="sf-upload-state sf-upload-error" role="alert"><span className="sf-upload-symbol" aria-hidden="true">!</span><div className="sf-upload-copy"><strong>CSV analysis failed</strong><p className="sf-file-name">{job.name}: {job.message}</p><small>{results.length?'Previous results are still shown below.':'No results were generated.'} Choose a corrected CSV to retry.</small></div></section>:null}
 {!processing&&results.length>0&&<div key={revision} className={job?.state==='success'?'sf-results-enter':''}>
 <div className="sf-kpis">{[[results.length,'Flows in session'],[alerts,'Flagged flows'],[pct(alerts/Math.max(results.length,1)),'Alert rate (not FPR)'],[pct(bundle.manifest.decision_threshold),'Frozen threshold']].map(([v,k])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
 <section className="sf-panel sf-distribution"><h2>Current session · predicted attack distribution</h2><p>Changes with every investigation; these counts are predictions, not ground truth.</p>{counts.map(([name,n])=><div className="sf-distribution-row" key={name}><span>{name}</span><div className="sf-track"><i className={name==='Normal'?'':'neg'} style={{width:pct(n/results.length)}}/></div><strong>{n} · {pct(n/results.length)}</strong></div>)}</section>
 <div className="sf-layout"><section className="sf-panel"><div className="sf-panel-head"><h2>Flow queue</h2><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All flows</option><option value="alerts">Flagged</option><option value="normal">Not flagged</option></select></div><div className="sf-table-wrap"><table><thead><tr><th>Flow</th><th>Protocol</th><th>Binary score</th><th>Prediction</th></tr></thead><tbody>{results.map((r,i)=>(filter==='all'||(filter==='alerts'&&r.alert)||(filter==='normal'&&!r.alert))&&<tr key={i} className={i===selected?'selected':''} onClick={()=>pick(i)}><td><button onClick={()=>pick(i)}>{String(i+1).padStart(3,'0')}</button></td><td>{r.row.proto}</td><td>{pct(r.score)}</td><td className={r.alert?'sf-alert':'sf-normal'}>{r.prediction}</td></tr>)}</tbody></table></div><small>Click a flow to inspect it. A Normal prediction is not a guarantee of safety.</small></section>
 <section className="sf-panel"><div className="sf-panel-head"><h2>Flow {selected+1}</h2><span className={current.alert?'sf-alert':'sf-normal'}>{current.alert?'FLAGGED':'NOT FLAGGED'}</span></div><div className="sf-score"><strong>{pct(current.score)}</strong><small>Malicious-class score</small><div className="sf-track"><i style={{width:pct(current.score)}}/><b style={{left:pct(bundle.manifest.decision_threshold)}}/></div></div><h3>Attack-family hypotheses</h3>{current.alert?current.ranked.slice(0,3).map(x=><div className="sf-hypothesis" key={x.name}><span>{x.name}</span><strong>{pct(x.score)}</strong></div>):<p>Family hypotheses are withheld because the binary stage did not flag this flow.</p>}
 <details><summary>Inspect or edit all 42 flow features</summary><div className="sf-fields">{bundle.manifest.feature_columns.map(k=><label key={k}>{k}<input value={draft?.[k]??current.row[k]} onChange={e=>setDraft(old=>({...current.row,...old,[k]:e.target.value}))}/></label>)}</div><button disabled={!draft} onClick={apply}>Run inference with edited values</button></details></section></div>
 <section className="sf-panel sf-explain"><div className="sf-panel-head"><div><h2>Decision explanation</h2><p>{exact?'Exact TreeSHAP, precomputed in Python for this synthetic flow; signed raw-margin contributions.':'Live feature replacement sensitivity — not SHAP; signed change in classifier score relative to replacing one feature with the first synthetic example.'}</p></div><select value={mode} onChange={e=>{setMode(e.target.value);setLocal(null);}}><option value="binary">Binary detector</option>{current.alert&&<option value="family">Top family: {current.ranked[0].name}</option>}</select></div>{exact?<><Bars values={exactBars}/><p>Base margin: {fmt(exact.bias)}. Positive values raise the selected model margin; negative values lower it.</p></>:<><button disabled={busy} onClick={explain}>{busy?'Calculating…':'Calculate feature sensitivity'}</button>{local&&<Bars values={local}/>}</>}</section>
 <section className="sf-panel"><h2>Saved benchmark evidence</h2><div className="sf-kpis sf-evidence">{[[pct(bundle.metrics.binary.recall),'Binary test recall'],[pct(bundle.metrics.binary.false_positive_rate),'Binary test false-positive rate'],[pct(bundle.metrics.attack_only.top3_accuracy),'Attack-only test top-3'],[pct(bundle.metrics.cascade.macro_f1),'Full cascade macro F1']].map(([v,k])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div><p>Official UNSW-NB15 test split: {bundle.metrics.official_test_rows.toLocaleString()} records. These are saved evaluation results, not metrics computed from the unlabeled synthetic examples. The official binary test had been inspected during development. <a href="https://github.com/nikasoleimanzadeh/SentinelFlow" target="_blank" rel="noreferrer">View research and Python application ↗</a></p></section>
 </div>}
 </>}
 </div></main>
}
