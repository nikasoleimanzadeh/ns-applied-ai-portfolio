import { onRequest } from './functions/api/marbet.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/marbet') {
      return onRequest({ request, env });
    }

    return env.ASSETS.fetch(request);
  }
};
