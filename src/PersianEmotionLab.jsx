import React, { useEffect, useMemo, useState } from 'react';
import './persianEmotionLab.css';

import { classifyInBrowser, MODEL_ID } from './persianEmotionBrowser.js';

const LABELS = [
  ['happiness', 'شادی', 'Happiness'],
  ['sadness', 'غم', 'Sadness'],
  ['surprise', 'تعجب', 'Surprise'],
  ['anger', 'خشم', 'Anger'],
  ['disgust', 'انزجار', 'Disgust'],
  ['fear', 'ترس', 'Fear'],
  ['neutral', 'خنثی', 'Neutral'],
];
const EXAMPLES = [
  ['JOY', 'امروز بهترین روز زندگی من بود!'],
  ['SADNESS', 'خیلی دلم برای خانواده‌ام تنگ شده'],
  ['ANGER', 'از دست این وضعیت واقعاً عصبانی هستم'],
  ['AMBIGUOUS', 'باورم نمیشه این اتفاق افتاد!'],
];

function saveFile(filename, data, mime) {
  const url = URL.createObjectURL(new Blob([data], { type: mime }));
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function quoteCsv(value) { return `"${String(value ?? '').replace(/"/g, '""')}"`; }

export default function PersianEmotionLab({ onBack }) {
  const [text, setText] = useState(EXAMPLES[0][1]);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('single');
  const [batchText, setBatchText] = useState('');
  const [batch, setBatch] = useState(null);
  const [health, setHealth] = useState('idle');
  const [progress, setProgress] = useState('');
  const onProgress = (message) => { setProgress(message); setHealth('loading'); };

  useEffect(() => {
    document.title = 'Persian Emotion Recognition | NS Applied AI';
    return () => { document.title = 'NS Applied AI | Nika Soleimanzadeh'; };
  }, []);
  const ranked = useMemo(() => result ? LABELS.map(([key, fa, en]) => ({ key, fa, en, score: Number(result.scores?.[key] || 0) }))
    .sort((a, b) => b.score - a.score) : [], [result]);
  const lines = useMemo(() => batchText.split(/\r?\n/).map(x => x.trim()).filter(Boolean), [batchText]);

  async function classify(event) {
    event.preventDefault(); setError(''); setResult(null); setBusy(true);
    try { setResult((await classifyInBrowser([text], onProgress))[0]); setHealth('ready'); }
    catch (e) { setError(e.message || 'Prediction failed'); setHealth('error'); }
    finally { setBusy(false); setProgress(''); }
  }
  async function classifyBatch(event) {
    event.preventDefault(); setError(''); setBatch(null); setBusy(true);
    try { setBatch({results: await classifyInBrowser(lines, onProgress)}); setHealth('ready'); }
    catch (e) { setError(e.message || 'Batch failed'); setHealth('error'); }
    finally { setBusy(false); setProgress(''); }
  }
  const exportBatch = () => {
    if (!batch?.results) return;
    const header = ['text', 'prediction', 'model_score', ...LABELS.map(([k]) => k), 'truncated'];
    const rows = batch.results.map(r => [r.text, r.prediction, r.model_score, ...LABELS.map(([k]) => r.scores?.[k]), r.input_truncated]);
    saveFile('persian_emotion_batch.csv', [header, ...rows].map(r => r.map(quoteCsv).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
  };

  return <main className="pem-page"><div className="shell pem-shell">
    <div className="pem-top"><button className="pem-back" onClick={onBack || (() => { window.location.hash = '/projects/persian-emotion'; })}>← Back to case study</button><span className="pem-top-id">NLP / 09 — RESEARCH LAB</span></div>
    <header className="pem-hero"><div className="pem-hero-main"><div className="pem-eyebrow"><span className="pem-beacon"/> APPLIED LANGUAGE INTELLIGENCE / فارسی</div>
      <h1>Persian emotion <em>recognition</em></h1><p>Explore a fine-tuned ParsBERT V8 classifier trained for seven Persian emotion categories. Inspect its predictions, compare class scores, and see why noisy labels complicate natural-language understanding.</p>
      <div className="pem-hero-tags"><span>PARSBERT V8</span><span>7 EMOTIONS</span><span>PERSIAN NLP</span><span>ON-DEVICE INFERENCE</span></div>
    </div><div className="pem-orbit" aria-hidden="true"><div className="pem-orbit-inner">فا<span>AI</span></div><i className="pem-orbit-ring a"/><i className="pem-orbit-ring b"/></div></header>
    <section className="pem-lab" aria-label="Try the Persian emotion classifier">
      <div className="pem-lab-header"><div><span className="pem-kicker">01 / INTERACTIVE MODEL</span><h2>Inference lab<span className="pem-period">.</span></h2></div><span className={`pem-state ${health === 'ready' ? 'is-ready' : ''}`}><i/>{health === 'ready' ? 'MODEL READY' : health === 'loading' ? 'LOADING MODEL' : health === 'error' ? 'MODEL LOAD / RUN FAILED' : 'BROWSER INFERENCE'}</span></div>
      <div className="pem-modes"><button type="button" className={mode === 'single' ? 'active' : ''} onClick={() => {setMode('single');setError('');}}>Single sentence</button><button type="button" className={mode === 'batch' ? 'active' : ''} onClick={() => {setMode('batch');setError('');}}>Batch text</button></div>
      <div className="pem-warning" role="status">The first prediction downloads the full-precision model (~621 MiB) from Hugging Face. Inference runs on your device; a desktop browser and a stable connection are recommended. <a href={`https://huggingface.co/${MODEL_ID}`} target="_blank" rel="noopener noreferrer">Model files ↗</a></div>
      {busy && progress && <div className="pem-warning" role="status">{progress}</div>}
      {mode === 'single' ? <div className="pem-columns"><form className="pem-form" onSubmit={classify}>
        <label htmlFor="pem-input">Persian input <span>UTF-8 / up to 10,000 characters</span></label>
        <textarea id="pem-input" dir="rtl" lang="fa" value={text} onChange={e => setText(e.target.value)} maxLength={10000} placeholder="متن فارسی را اینجا بنویسید..."/>
        <div className="pem-examples"><span>TRY AN EXAMPLE</span><div>{EXAMPLES.map(([name, value]) => <button key={name} type="button" onClick={() => {setText(value);setResult(null);setError('');}}>{name}</button>)}</div></div>
        <div className="pem-form-foot"><small>{text.length.toLocaleString()} / 10,000</small><button className="pem-primary" type="submit" disabled={busy || !text.trim()}>{busy ? 'Analyzing…' : 'Analyze text'} <span>↗</span></button></div>
      </form><div className="pem-output" aria-live="polite">
        <div className="pem-output-head"><span>MODEL OUTPUT</span>{result && <button type="button" onClick={() => saveFile('persian_emotion_result.json', JSON.stringify(result, null, 2), 'application/json')}>↓ JSON</button>}</div>
        {result ? <><div className="pem-prediction"><span>TOP CLASS</span><strong>{ranked[0]?.fa} <em>{ranked[0]?.en}</em></strong><div className="pem-top-score">{(ranked[0]?.score * 100).toFixed(1)}% <span>softmax score</span></div></div>
          <div className="pem-bars">{ranked.map((item, index) => <div className="pem-bar-row" key={item.key}><div className="pem-bar-label"><span>{item.fa} <small>{item.en}</small></span><b>{(item.score * 100).toFixed(1)}%</b></div><div className="pem-bar-track"><div className={index === 0 ? 'primary' : ''} style={{width: `${Math.min(100, Math.max(0, item.score * 100))}%`}}/></div></div>)}</div>
          {result.input_truncated && <p className="pem-warning">Input was truncated to 128 subword tokens.</p>}
        </> : <div className="pem-empty"><span className="pem-empty-glyph">✳</span><strong>Waiting for a sentence.</strong><p>Submit Persian text to inspect seven emotion-class scores generated by ParsBERT V8 on your device.</p></div>}
      </div></div> : <div className="pem-batch-wrap"><form className="pem-form" onSubmit={classifyBatch}><label htmlFor="pem-batch">One Persian sentence per line <span>Maximum 30 sentences</span></label><textarea id="pem-batch" dir="rtl" lang="fa" value={batchText} onChange={e => setBatchText(e.target.value)} placeholder={'امروز روز خوبی بود\nاز دست این موضوع ناراحتم'}/><div className="pem-form-foot"><small>{lines.length} / 30 sentences</small><button className="pem-primary" type="submit" disabled={busy || lines.length === 0 || lines.length > 30}>{busy ? 'Processing…' : 'Analyze batch'} <span>↗</span></button></div></form>
        {batch?.results && <div className="pem-batch-results"><div className="pem-output-head"><span>{batch.results.length} PREDICTIONS</span><button type="button" onClick={exportBatch}>↓ Download CSV</button></div><div className="pem-table-scroll"><table><thead><tr><th>Persian input</th><th>Prediction</th><th>Score</th></tr></thead><tbody>{batch.results.map((r,i) => <tr key={i}><td lang="fa" dir="rtl">{r.text}</td><td>{r.prediction}</td><td>{(r.model_score * 100).toFixed(1)}%</td></tr>)}</tbody></table></div></div>}</div>}
      {error && <div className="pem-error" role="alert">{error}</div>}
      <div className="pem-disclaimer">Text is processed locally in your browser; model and runtime files are downloaded from external hosts. Scores are uncalibrated and intended for linguistic research, not psychological assessment. Avoid sensitive personal information.</div>
    </section>
    <section className="pem-research"><div className="pem-research-heading"><span className="pem-kicker">02 / ENGINEERING NOTES</span><h2>Dataset quality &amp; <em>evaluation.</em></h2><p>Explore the relationship between label quality, model training and Persian-language emotion classification.</p></div>
      <div className="pem-facts"><article><span>35,313</span><strong>Recovered unique texts</strong><p>Duplicate-heavy original source cleaned before training and validation.</p></article><article><span>60.8%</span><strong>Teacher-label validation accuracy</strong><p>Measured against AI-reannotated validation labels rather than an independent human-verified reference set.</p></article><article><span>105</span><strong>Human-reviewed examples</strong><p>A class-balanced diagnostic review explored persistent label ambiguity; it is separate from held-out model evaluation.</p></article></div>
      <div className="pem-research-foot"><p><strong>Engineering pipeline:</strong> dataset recovery → label audit → controlled training comparison → Qwen-assisted reannotation → final ParsBERT V8 training → FP32 ONNX browser inference.</p><a href="https://github.com/nikasoleimanzadeh/persian-emotion-recognition" target="_blank" rel="noopener noreferrer">View research and source on GitHub ↗</a></div>
    </section>
  </div></main>;
}
