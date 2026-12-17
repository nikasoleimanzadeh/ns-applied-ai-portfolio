import { answers } from './sample.js';
import { fromCatalog } from './guide.js';

export const MODEL = '@cf/qwen/qwen3.8-27b';
export const MODEL_NAME = 'Qwen 3.8 27B';
export const ENDPOINT = '/api/marbet';
export const VERSION = 'paper-coast-1';
export const canSelect = local => Boolean(local.citation || local.unresolved);
export const semanticExample = 'My shirts are muddy. Is there somewhere I can clean them myself?';

// The browser never renders model text. A response key can select only a
// verbatim quote with a known passage, or a built-in nonfactual response.
export function resolveSelection(local, key) {
  if (!canSelect(local)) return null;
  if (key === 'NONE') return {
    key: 'MISSING', message: 'I can’t verify that from the guide. Could you give me a port, activity or ship service?',
    state: local.unresolved ? local.state : {}, choices: [],
  };
  if (typeof key !== 'string' || !Object.hasOwn(answers, key)) return null;
  if (local.citation) return key === local.key ? local : null;
  return fromCatalog(key);
}

export async function configuration(signal, request = fetch) {
  const res = await request(ENDPOINT, { signal, cache: 'no-store', credentials: 'omit' });
  if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return false;
  const config = await res.json();
  return config.version === VERSION && config.model === MODEL && config.configured === true;
}

export async function runTurn({question, context, local, signal, request = fetch}) {
  if (!canSelect(local)) return { ...local, method: 'Guide' };
  const failed = reason => ({ ...local, method: 'Guide fallback', notice: reason });
  try {
    const res = await request(ENDPOINT, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'omit', signal, body: JSON.stringify({ question, context, version: VERSION }),
    });
    if (res.status === 429) return failed('AI request limit reached');
    if (!res.ok) return failed('AI unavailable');
    const data = await res.json();
    if (data.version !== VERSION || data.model !== MODEL) return failed('AI unavailable');
    const answer = resolveSelection(local, data.key);
    if (!answer) return failed('Selection did not match the guide');
    return { ...answer, method: 'Qwen + guide' };
  } catch {
    return failed(signal?.aborted ? 'AI timed out' : 'AI unavailable');
  }
}
