// Browser-only inference; no API URL, credentials or server.
export const MODEL_ID = 'nikasoleiman/persian-emotion-parsbert-v8';
let worker, sequence = 0;
const pending = new Map();
function failAll(message) {
  for (const {reject} of pending.values()) reject(new Error(message));
  pending.clear();
  worker?.terminate();
  worker = undefined;
}
function getWorker() {
  if (worker) return worker;
  worker = new Worker(new URL('./persianEmotionWorker.js', import.meta.url), {type: 'module'});
  worker.onmessage = ({data}) => {
    const job = pending.get(data.id);
    if (!job) return;
    if (data.kind === 'progress') { job.progress?.(data.message); return; }
    pending.delete(data.id);
    if (data.kind === 'result') job.resolve(data.results);
    else job.reject(new Error(data.message || 'Browser inference failed.'));
  };
  worker.onerror = e => failAll(e.message || 'The browser inference worker failed.');
  worker.onmessageerror = () => failAll('Could not read the inference worker response.');
  return worker;
}
export function classifyInBrowser(texts, progress) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    try {
      const w = getWorker();
      pending.set(id, {resolve, reject, progress});
      w.postMessage({id, texts, modelId: MODEL_ID});
    } catch (e) { pending.delete(id); reject(e); }
  });
}
