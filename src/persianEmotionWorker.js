// Lazy, pinned browser runtime. All text stays inside this worker.
const RUNTIME = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
const LABELS = ['happiness','sadness','surprise','anger','disgust','fear','neutral'];
const MAX_LENGTH = 128;
let loading;
function normalize(text) {
  if (typeof text !== 'string') throw new Error('Enter nonempty Persian text.');
  return text.normalize('NFC').replace(/ي/g,'ی').replace(/ك/g,'ک')
    .replace(/[\uFEFF\u200F\u200E]/g,'').replace(/\s+/gu,' ').trim();
}
async function load(modelId, report) {
  if (!loading) loading = (async () => {
    report('Loading browser inference runtime…');
    const { env, AutoTokenizer, AutoModelForSequenceClassification } = await import(/* @vite-ignore */ RUNTIME);
    env.allowLocalModels = false;
    env.useBrowserCache = true;
    // Single-threaded WASM works without cross-origin isolation headers.
    env.backends.onnx.wasm.numThreads = 1;
    env.backends.onnx.wasm.proxy = false;
    const tokenizer = await AutoTokenizer.from_pretrained(modelId);
    report('Downloading full-precision ParsBERT V8 (~621 MiB on first use)…');
    const model = await AutoModelForSequenceClassification.from_pretrained(modelId, {
      dtype: 'fp32', device: 'wasm',
      progress_callback: p => {
        if (p.status === 'progress' && p.file?.endsWith('.onnx')) {
          const pct = Number.isFinite(p.progress) ? ` ${p.progress.toFixed(1)}%` : '';
          report(`Downloading ParsBERT V8…${pct}`);
        }
      }
    });
    const actual = LABELS.map((_, i) => String(model.config.id2label?.[i] || '').toLowerCase());
    if (!actual.every((label,i) => label === LABELS[i])) throw new Error('Unexpected V8 label mapping; refusing to guess.');
    return {tokenizer, model};
  })().catch(error => { loading = undefined; throw error; });
  return loading;
}
async function predict(raw, tokenizer, model) {
  const text = normalize(raw);
  if (!text || text.length > 10000) throw new Error('Each input must contain 1–10,000 characters.');
  const full = tokenizer.encode(text, {add_special_tokens:true});
  const inputs = tokenizer(text, {truncation:true, max_length:MAX_LENGTH, return_token_type_ids:true});
  const {logits} = await model(inputs);
  const values = Array.from(logits.data, Number);
  if (values.length !== 7 || values.some(x => !Number.isFinite(x))) throw new Error('Invalid classifier output.');
  const max = Math.max(...values);
  const exps = values.map(x => Math.exp(x-max));
  const sum = exps.reduce((a,b) => a+b,0);
  const probs = exps.map(x => x/sum);
  const best = probs.indexOf(Math.max(...probs));
  return {text, prediction:LABELS[best], model_score:probs[best], scores:Object.fromEntries(LABELS.map((l,i)=>[l,probs[i]])), tokens_before_truncation:full.length, input_truncated:full.length>MAX_LENGTH};
}
let queue = Promise.resolve();
self.onmessage = ({data:{id, texts, modelId}}) => {
  queue = queue.then(async () => {
    const report = message => self.postMessage({id,kind:'progress',message});
    try {
      if (!Array.isArray(texts) || texts.length < 1 || texts.length > 30) throw new Error('Submit 1–30 sentences.');
      if (texts.some(t => !normalize(t) || normalize(t).length > 10000)) throw new Error('Each sentence must contain 1–10,000 characters.');
      const {tokenizer,model} = await load(modelId, report);
      const results = [];
      for (let i=0;i<texts.length;i++) {
        report(`Running V8 inference (${i+1}/${texts.length})…`);
        results.push(await predict(texts[i],tokenizer,model));
      }
      self.postMessage({id,kind:'result',results});
    } catch (e) { self.postMessage({id,kind:'error',message: String(e?.message || e)}); }
  });
};
