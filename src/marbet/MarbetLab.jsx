import React, { useEffect, useRef, useState } from 'react';
import { passages } from './sample.js';
import { scenarios, datasets } from './examples.js';
import './marbet.css';

const API = '/api/marbet';
const entries = Object.entries(passages);
const statuses = {
  answered: 'ANSWERED', clarification: 'CLARIFICATION',
  unavailable: 'DETAIL UNAVAILABLE', out_of_scope: 'OUT OF SCOPE'
};
const modelName = id => id === 'openai/gpt-oss-120b' ? 'GPT-OSS-120B' : id || 'Hosted LLM';
const titleFor = id => String(passages[id] || '').split('\n')[0];
const formatMs = ms => Number.isFinite(ms) ? `${Math.round(ms)} ms` : 'Not reported';

function Download({ kind }) {
  const item = datasets[kind];
  if (!item?.file) return null;
  return <a className="mb2-link" href={'/marbet/' + item.file} download={item.file}>{item.label} ↓</a>;
}

export default function MarbetLab({ onBack }) {
  const [config, setConfig] = useState({ state: 'checking', model: '' });
  const [turns, setTurns] = useState([]);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  const [source, setSource] = useState(null);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('sources');
  const [example, setExample] = useState(null);
  const [exampleIndex, setExampleIndex] = useState(0);
  const active = useRef(null);
  const probe = useRef(null);
  const end = useRef(null);
  const field = useRef(null);
  const inspector = useRef(null);

  async function checkConfig() {
    probe.current?.abort();
    const controller = new AbortController();
    probe.current = controller;
    setConfig({ state: 'checking', model: '' });
    try {
      const response = await fetch(API, { cache: 'no-store', signal: controller.signal });
      if (!response.ok) throw new Error('Configuration unavailable');
      const data = await response.json();
      if (!controller.signal.aborted) setConfig({
        state: data.configured && String(data.version).startsWith('2.') ? 'configured' : 'offline',
        model: data.model || ''
      });
    } catch {
      if (!controller.signal.aborted) setConfig({ state: 'offline', model: '' });
    }
  }
  useEffect(() => {
    document.title = 'Marbet | NS Applied AI';
    checkConfig();
    return () => { probe.current?.abort(); active.current?.abort(); };
  }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [turns, pending]);

  function reset() {
    active.current?.abort();
    active.current = null;
    setTurns([]); setInput(''); setPending(''); setError('');
    setExample(null); setExampleIndex(0); setSource(null);
  }
  function inspect(id) {
    setSource(String(id)); setTab('sources'); setSearch('');
    if (window.matchMedia('(max-width: 850px)').matches) {
      requestAnimationFrame(() => inspector.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    }
  }
  async function send(value, previous = turns, item = null) {
    const question = value.trim();
    if (!question || active.current || config.state !== 'configured') return;
    const controller = new AbortController();
    active.current = controller;
    setPending(question); setInput(''); setError('');
    const history = previous.slice(-4).map(t => ({ question: t.question, answer: t.answer }));
    const timer = setTimeout(() => controller.abort('timeout'), 30000);
    try {
      const response = await fetch(API, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, history }), signal: controller.signal
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 429) {
          const wait = Number(data.retry_after || response.headers.get('Retry-After'));
          throw new Error(`Inference limit reached. ${Number.isFinite(wait) && wait > 0 ? `Try again in about ${Math.ceil(wait)} seconds.` : 'Please try again later.'}`);
        }
        throw new Error(data.error || 'Inference is temporarily unavailable.');
      }
      if (typeof data.answer !== 'string' || !Array.isArray(data.sources) || !statuses[data.status]) {
        throw new Error('The server returned an unexpected response.');
      }
      if (active.current !== controller) return;
      setTurns([...previous, { question, answer: data.answer, sources: data.sources,
        status: data.status, model: data.model, latency: data.latency_ms, item }]);
      if (data.sources.length) setSource(String(data.sources[0]));
      if (item) setExampleIndex(n => n + 1);
    } catch (e) {
      if (active.current !== controller) return;
      setError(controller.signal.aborted ? 'The request timed out. Please try again.' : e.message);
      setInput(question);
    } finally {
      clearTimeout(timer);
      if (active.current === controller) {
        active.current = null; setPending('');
        if (window.matchMedia('(pointer: fine)').matches) field.current?.focus({ preventScroll: true });
      }
    }
  }
  function startExample(items) {
    if (active.current) return;
    reset(); setExample(items); setExampleIndex(0); setTab('examples');
    setInput(items[0].question); field.current?.focus({ preventScroll: true });
  }
  const next = example?.[exampleIndex];
  const last = turns.at(-1);
  const visibleSources = entries.filter(([id, value]) => (id + ' ' + value).toLowerCase().includes(search.trim().toLowerCase()));
  const ready = config.state === 'configured';

  return <main className="shell mb2-page">
    <div className="mb2-nav"><button onClick={onBack}>← Back to Marbet case study</button><span>NS APPLIED AI / LAB 04</span></div>
    <header className="mb2-hero">
      <div><p className="mb2-kicker">NLP / GROUNDED GENERATION</p><h1>Grounded by <em>design.</em></h1>
        <p>Explore a conversational assistant that generates answers from a fictional cruise guide. Inspect the sources, resolve ambiguous excursions and test follow-up questions.</p></div>
      <div className="mb2-mark"><strong>{entries.length}</strong><span>SOURCE PASSAGES</span><small>7 fictional ports · The Paper Coast</small></div>
    </header>
    <div className="mb2-notice"><strong>INTERACTIVE RESEARCH PROTOTYPE</strong><p>Real hosted inference via Groq. The entire fictional guide and up to four previous exchanges are provided as context. Source IDs are validated; factual accuracy is not guaranteed. Avoid personal information.</p></div>
    <div className="mb2-metrics">
      <div><span>INFERENCE MODEL</span><strong>{modelName(config.model)}</strong><small>Hosted generative model</small></div>
      <div><span>CONTEXT WINDOW</span><strong>4 exchanges</strong><small>Session only · resettable</small></div>
      <div><span>LAST API LATENCY</span><strong>{last ? formatMs(last.latency) : '—'}</strong><small>Observed request time</small></div>
    </div>
    <section className="mb2-section" aria-labelledby="mb2-lab-title">
      <div className="mb2-section-head"><div><p className="mb2-kicker">INTERACTIVE / 01</p><h2 id="mb2-lab-title">Conversation lab.</h2></div><div className={'mb2-status ' + (ready ? 'ready' : '')}><i/>{ready ? 'API CONFIGURED' : config.state === 'checking' ? 'CHECKING API' : 'API UNAVAILABLE'}</div></div>
      {!ready && config.state !== 'checking' && <div className="mb2-alert" role="status">Live inference is not configured or could not be reached. Source inspection is still available. <button onClick={checkConfig}>Check connection</button></div>}
      <div className="mb2-grid">
        <div className="mb2-panel mb2-chat">
          <div className="mb2-panel-head"><div><span className="mb2-kicker">SESSION / LIVE</span><h3>Marbet<span>.</span></h3></div><button className="mb2-button" onClick={reset}>Reset session</button></div>
          <div className="mb2-thread" role="log" aria-label="Conversation" aria-live="polite">
            {!turns.length && !pending && <div className="mb2-empty"><span className="mb2-empty-symbol">⌘</span><h3>Ask a grounded question.</h3><p>Explore the itinerary, compare activities or ask for an unavailable detail.</p><div className="mb2-prompts">{['How long is the trolley tour?', 'Can I go cycling in Reedhaven?', 'What excursions are available in Bellford?'].map(q => <button key={q} className="mb2-button" disabled={!ready} onClick={() => {setExample(null); send(q);}}>{q} ↗</button>)}</div></div>}
            {turns.map((t, i) => <article className="mb2-turn" key={i}>
              <div className="mb2-user"><span>PASSENGER / {String(i+1).padStart(2,'0')}</span><p>{t.question}</p></div>
              <div className="mb2-answer"><div className="mb2-answer-meta"><strong>MARBET</strong><span>{statuses[t.status]} · {formatMs(t.latency)}</span></div><p>{t.answer}</p>
                {t.sources.length > 0 && <div className="mb2-citations">{t.sources.map(id => <button key={id} onClick={() => inspect(id)} title={titleFor(id)}>[{id}] Source ↗</button>)}</div>}
                {t.item && <details className="mb2-reference"><summary>Reference answer (historical example)</summary><p>{t.item.reference} {(t.item.sources || []).map(id => `[${id}]`).join(' ')}</p><small>Manual comparison only. Not an automated accuracy score.</small></details>}
              </div></article>)}
            {pending && <article className="mb2-turn"><div className="mb2-user"><span>PASSENGER</span><p>{pending}</p></div><div className="mb2-answer"><span className="mb2-kicker" role="status">GENERATING GROUNDED RESPONSE…</span></div></article>}
            <div ref={end}/>
          </div>
          <div className="mb2-compose">
            {error && <div role="alert" className="mb2-alert">{error}</div>}
            {next && !pending && <button className="mb2-button mb2-next" onClick={() => {setInput(next.question); field.current?.focus();}}>Example {exampleIndex+1}/{example.length}: {next.question} ↗</button>}
            <form onSubmit={e => {e.preventDefault(); const match = next && next.question.trim() === input.trim(); if (!match) {setExample(null); setExampleIndex(0);} send(input, turns, match ? next : null);}}>
              <label className="mb2-sr" htmlFor="mb2-input">Question</label><input id="mb2-input" ref={field} value={input} onChange={e => setInput(e.target.value)} maxLength={480} placeholder="Enter a question about the guide…" autoComplete="off" disabled={!!pending}/>
              <button type="submit" className="mb2-primary" disabled={!ready || !!pending || !input.trim()}>Send →</button>
            </form><p>Public demo · limited inference quota · no simulated fallback</p>
          </div>
        </div>
        <aside className="mb2-panel mb2-inspector" ref={inspector}>
          <div className="mb2-panel-head"><div><span className="mb2-kicker">EVIDENCE / 02</span><h3>Knowledge base.</h3></div></div>
          <div className="mb2-tabs" role="group" aria-label="Inspector view">{['sources','examples'].map(t => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t === 'sources' ? 'Source passages' : 'Test examples'}</button>)}</div>
          {tab === 'sources' ? <div className="mb2-inspector-body">
            <label className="mb2-sr" htmlFor="mb2-search">Search source passages</label><input id="mb2-search" className="mb2-search" type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search the guide…"/>
            {source && passages[source] && <article className="mb2-source-detail"><div><span className="mb2-kicker">SOURCE [{source}]</span><button className="mb2-button" onClick={() => setSource(null)}>Close</button></div><p>{String(passages[source])}</p></article>}
            <div className="mb2-source-list">{visibleSources.map(([id]) => <button key={id} aria-pressed={source === id} onClick={() => setSource(id)}><span>[{id}]</span><strong>{titleFor(id)}</strong><span>↗</span></button>)}{!visibleSources.length && <p>No matching passages.</p>}</div>
          </div> : <div className="mb2-inspector-body"><p className="mb2-muted">Start a fresh session with a documented example. Compare generated responses with the reference answers.</p>{scenarios.map((items, i) => <article className="mb2-example" key={i}><strong>{items[0].title}</strong><small>{items.length} {items.length === 1 ? 'turn' : 'turns'}</small><p>{items.map(t => t.question).join(' / ')}</p><button className="mb2-button" disabled={!!pending || !ready} onClick={() => startExample(items)}>Load scenario →</button></article>)}</div>}
          <div className="mb2-downloads"><Download kind="guide"/><Download kind="questions"/></div>
        </aside>
      </div>
    </section>
    <section className="mb2-section mb2-method"><p className="mb2-kicker">ENGINEERING / 03</p><h2>From context to answer.</h2><div className="mb2-flow">{[['01','Context','22 public passages and recent conversation.'],['02','Generation','GPT-OSS via the Groq API.'],['03','Validation','Structured output and citation-ID checks.']].map(([n,title,body]) => <div key={n}><span>{n}</span><h3>{title}</h3><p>{body}</p></div>)}</div><p className="mb2-muted">The original Python/Qwen hybrid benchmark is documented separately in the case study. Its results do not measure this API-based implementation. <a className="mb2-link" href="https://github.com/nikasoleimanzadeh/marbet-rag-chatbot" target="_blank" rel="noreferrer">Original research ↗</a></p></section>
  </main>;
}
