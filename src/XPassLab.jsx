import React, { useEffect, useState } from 'react';
import { validateReplay, replayCSV, pct } from './xpassReplay.js';
// Use the portfolio's existing investigation-dashboard design, not a second theme.
import './sentinelFlowLab.css';
import './xpassLab.css';

const base = import.meta.env.DEV ? '/xpass-replay-local/results/' : '/xpass/';
const number = i => String(i + 1).padStart(2, '0');

function download(name, data) {
  const url = URL.createObjectURL(new Blob([data], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Metrics({ items }) {
  return <div className="sf-kpis">{items.map(([value, name]) =>
    <div key={name}><small>{name}</small><strong>{value}</strong></div>
  )}</div>;
}

function Benchmark() {
  return <section className="sf-panel xp-evidence">
    <div className="sf-panel-head"><div>
      <p className="sf-eyebrow">MODEL VALIDATION / ORIGINAL TEST SPLIT</p>
      <h2>Benchmark performance</h2>
      <p>300 labeled X-rays from the original test split; separate from the demonstration dataset.</p>
    </div><span className="xp-tag">300 TEST IMAGES</span></div>
    <Metrics items={[
      ['94.00%', 'Accuracy'], ['93.92%', 'Sharp-class F1'],
      ['95.21%', 'Sharp-class precision'], ['92.67%', 'Sharp-class recall']
    ]}/>
    <div className="xp-bench-grid">
      <div className="sf-matrix-block">
        <h3>Confusion matrix</h3>
        <div className="sf-matrix-scroll"><table className="sf-matrix">
          <caption className="sf-sr-only">Confusion matrix, actual rows and predicted columns</caption>
          <thead><tr><th scope="col">Actual / predicted</th><th scope="col">No sharp object</th><th scope="col">Sharp object</th></tr></thead>
          <tbody><tr><th scope="row">No sharp object</th><td className="xp-matrix-correct">143</td><td className="xp-matrix-error">7</td></tr>
          <tr><th scope="row">Sharp object</th><td className="xp-matrix-error">11</td><td className="xp-matrix-correct">139</td></tr></tbody>
        </table></div>
        <small>11 missed sharp-object cases · 7 false alarms.</small>
      </div>
      <div className="xp-model-spec">
        <h3>Model specification</h3>
        <dl><div><dt>Backbone</dt><dd>MobileNetV2</dd></div>
          <div><dt>Input</dt><dd>224 × 224 RGB</dd></div>
          <div><dt>Preprocessing</dt><dd>Pixel values / 255</dd></div>
          <div><dt>Classification head</dt><dd>GAP · Dense 128 · LeakyReLU</dd></div>
          <div><dt>Output</dt><dd>Two-class softmax</dd></div></dl>
      </div>
    </div>
    <p><a href="https://github.com/nikasoleimanzadeh/XPass-AI-Baggage-X-Ray-Scanner" target="_blank" rel="noreferrer">View research and original Python application ↗</a></p>
  </section>;
}

function ExamplesIcon(){return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="3" width="15" height="15" rx="2"/><path d="M7 21h12a2 2 0 0 0 2-2V7M3 14l5-5 4 4 2-2 4 4"/><circle cx="14" cy="7" r="1"/></svg>}
const assessment = s => s.index === 1 ? 'Possible sharp object detected' : 'No sharp object predicted';

export default function XPassLab({ onBack }) {
  const [bundle, setBundle] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState(null);
  const [picker, setPicker] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  useEffect(() => {
    const controller = new AbortController();
    setError('');
    fetch(base + 'results.json', { signal: controller.signal, cache: 'no-store' })
      .then(r => { if (!r.ok) throw Error('Example data unavailable. Generate the example results first.'); return r.json(); })
      .then(validateReplay).then(data => { if (!controller.signal.aborted) setBundle(data); })
      .catch(e => { if (e.name !== 'AbortError') setError(e.message); });
    return () => controller.abort();
  }, [attempt]);
  const samples = bundle?.samples ?? [];
  const current = samples.find(s => s.id === selected);
  const flagged = history.filter(s => s.index === 1).length;
  const choose = id => { setSelected(id); setResult(null); setPicker(false); };
  const inspect = () => {
    if (!current) return;
    setResult(current);
    setHistory(old => old.some(s => s.id === current.id) ? old : [...old,current]);
  };
  const reset = () => { setSelected(null); setResult(null); setHistory([]); setPicker(false); };
  return <main className="sf-page xp-page"><div className="shell">
    <div className="sf-nav"><button onClick={onBack}>← Back to XPass AI case study</button><span>NS / APPLIED AI · LAB 01</span></div>
    <header className="sf-hero"><div><p className="sf-eyebrow">COMPUTER VISION / INTERACTIVE RESEARCH LAB</p><h1>Inspect the <em>scan.</em></h1><p>Explore baggage X-ray classification with a trained MobileNetV2 network. Select an example image, perform a recorded inspection and review the model's assessment.</p></div><div className="sf-mark"><span>224</span>PIXEL INPUT<small>RGB · MobileNetV2 · Binary classification</small></div></header>
    <div className="sf-notice"><strong>OFFLINE RESEARCH PROTOTYPE</strong><p>Try the inspection workflow using research X-ray examples. This browser demonstration replays predictions generated by the trained Python model; it does not execute new inference.</p><details><summary>Model scope and score interpretation</summary><p>The classifier estimates whether an image belongs to the sharp-object class. It does not locate or verify individual objects. Scores are uncalibrated; a negative prediction is not a safety clearance. The examples lack verified ground truth and are not an evaluation dataset.</p></details></div>
    {error && <div role="alert" className="sf-error">{error} <button onClick={() => setAttempt(n => n + 1)}>Retry</button></div>}
    {!bundle && !error && <section className="sf-panel sf-run-state" role="status"><div className="sf-spinner" aria-hidden="true"/><div><h2>Loading examples…</h2><p>Retrieving research inputs and recorded model outputs.</p></div></section>}
    {bundle && <>
      <section className="sf-panel sf-controls xp-controls">
        <div><h2>Baggage inspection</h2><p className="sf-file-name">{current ? `${current.name} · ${current.width} × ${current.height} px` : 'Select an X-ray to begin an inspection'}</p></div>
        <div className="sf-actions"><button onClick={reset}>Reset session</button><button type="button" className="sf-upload-button xp-icon-btn" aria-expanded={picker} aria-controls="xp-examples" onClick={() => setPicker(v => !v)}><ExamplesIcon/> Examples <span aria-hidden="true">{picker?'−':'+'}</span></button></div>
        <div className="sf-upload-guide"><strong>Example inputs</strong><p>Choose any of the {samples.length} research X-rays. Select a sample, then start the inspection. Recorded predictions are displayed only when you initiate an inspection; arbitrary uploads require the original Python application.</p></div>
        {picker && <div className="xp-picker" id="xp-examples"><div className="sf-panel-head"><h3>Choose an X-ray</h3><button onClick={() => setPicker(false)} aria-label="Close examples">×</button></div><div className="xp-picker-grid">{samples.map((s,i) => <button key={s.id} className="xp-example" onClick={() => choose(s.id)} aria-label={`Select example ${i+1}, ${s.name}`}><img src={base+s.image} alt=""/><span>EXAMPLE {number(i)}</span><small>{s.name}</small></button>)}</div></div>}
      </section>
      <div className="sf-layout xp-inspection">
        <section className="sf-panel xp-image-panel"><div className="sf-panel-head"><h2>X-ray input</h2><span className="xp-tag">{current?'IMAGE LOADED':'NO INPUT'}</span></div>
          {current ? <><div className="xp-image"><img key={current.id} src={base+current.image} alt={`Selected research X-ray ${current.name}`}/></div><div className="xp-image-meta"><span>{current.name}</span><span>MODEL INPUT · 224 × 224 RGB</span></div></> : <div className="xp-empty"><ExamplesIcon/><strong>No X-ray selected</strong><p>Choose an example from the research sample set.</p><button className="xp-icon-btn" onClick={() => setPicker(true)}><ExamplesIcon/> Browse examples</button></div>}
          <div className="xp-scan-actions"><button className="sf-upload-button xp-scan-btn" disabled={!current} onClick={inspect}>Run example inspection →</button><small>Recorded model output</small></div>
        </section>
        <section className="sf-panel xp-assessment" aria-live="polite"><div className="sf-panel-head"><h2>Model assessment</h2><span className="xp-tag">{result?'INSPECTION COMPLETE':'STANDBY'}</span></div>
          {!result ? <div className="xp-empty xp-assessment-empty"><strong>Awaiting inspection</strong><p>{current?'Start the inspection to review the selected image’s classification.':'Select an input image to begin.'}</p></div> : <>
            <div className={'xp-verdict '+(result.index===1?'xp-verdict-alert':'xp-verdict-normal')}><strong>{assessment(result)}</strong><small>{result.index===1?'Manual review recommended.':'Negative prediction; not a safety clearance.'}</small></div>
            <div className="sf-score"><strong>{pct(result.scores[result.index])}</strong><small>Selected-class softmax score</small><div className="sf-track"><i className={result.index===1?'neg':''} style={{width:pct(result.scores[result.index])}}/></div></div>
            <h3>Class scores</h3><div className="xp-class-scores">{[1,0].map(i => <div key={i}><div className="sf-hypothesis"><span>{i===1?'Sharp object present':'No sharp object present'}</span><strong>{pct(result.scores[i])}</strong></div><div className="sf-track"><i className={i===1?'neg':''} style={{width:pct(result.scores[i])}}/></div></div>)}</div>
            <small>Recorded image-level prediction · ground truth not provided. Scores do not represent calibrated safety probabilities.</small>
          </>}
        </section>
      </div>
      {history.length>0 && <div className="sf-results-enter"><Metrics items={[[history.length,'Images inspected'],[flagged,'Flagged images'],[history.length-flagged,'Not flagged'],[pct(flagged/history.length),'Flag rate (not FPR)']]}/><section className="sf-panel xp-queue"><div className="sf-panel-head"><div><h2>Current session · inspection results</h2><p>Only examples inspected in this session are listed.</p></div><button onClick={() => download('xpass_predictions.csv',replayCSV(history))}>↓ Export predictions CSV</button></div><div className="sf-table-wrap"><table><thead><tr><th>Image</th><th>Model assessment</th><th>Selected-class score</th></tr></thead><tbody>{history.map(s=><tr key={s.id}><td><button onClick={()=>{setSelected(s.id);setResult(s);setPicker(false);}}>{s.name}</button></td><td className={s.index?'sf-alert':'sf-normal'}>{assessment(s)}</td><td>{pct(s.scores[s.index])}</td></tr>)}</tbody></table></div><small>Recorded predictions, not verified labels. Each unique inspected example is counted once.</small></section></div>}
      <p className="xp-source">Sample source: {bundle.source || 'User-supplied research samples'}. <a href="https://github.com/nikasoleimanzadeh/XPass-AI-Baggage-X-Ray-Scanner" target="_blank" rel="noreferrer">Original Python application ↗</a></p>
    </>}
    <Benchmark/>
  </div></main>;
}
