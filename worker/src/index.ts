import { runBattle } from './battle';
import { createBattleStreamResponse } from './battleStream';
import { generateText } from './gateway';
import { ProviderError, type Env } from './providers/types';

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

function jsonResponse(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: jsonHeaders,
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/health' && request.method === 'GET') {
      return jsonResponse({
        status: 'ok',
        service: 'promptarena-api',
        timestamp: new Date().toISOString(),
      });
    }


    if (url.pathname === '/api/battle/stream') {
      if (request.method !== 'POST') {
        return jsonResponse({ error: 'Method not allowed' }, 405);
      }

      const payload = await request.json().catch(() => null) as {
        prompt?: unknown;
        providers?: unknown;
      } | null;

      const prompt =
        typeof payload?.prompt === 'string' ? payload.prompt.trim() : '';

      if (!prompt) {
        return jsonResponse({ error: 'A prompt is required' }, 400);
      }

      if (prompt.length > 6000) {
        return jsonResponse({ error: 'Prompt is too long' }, 400);
      }

      const providerIds = payload?.providers;
      if (
        !Array.isArray(providerIds) ||
        providerIds.length < 1 ||
        providerIds.length > 2 ||
        !providerIds.every((id) => id === 'google' || id === 'groq') ||
        new Set(providerIds).size !== providerIds.length
      ) {
        return jsonResponse(
          { error: 'Choose one or two supported, unique providers' },
          400,
        );
      }

      return createBattleStreamResponse(prompt, providerIds, env, request.signal);
    }

    if (url.pathname === '/api/battle') {
      if (request.method !== 'POST') {
        return jsonResponse({ error: 'Method not allowed' }, 405);
      }

      const payload = await request.json().catch(() => null) as {
        prompt?: unknown;
        providers?: unknown;
      } | null;

      const prompt =
        typeof payload?.prompt === 'string' ? payload.prompt.trim() : '';
      const providerIds = payload?.providers;

      if (!prompt) {
        return jsonResponse({ error: 'A prompt is required' }, 400);
      }
      if (prompt.length > 6000) {
        return jsonResponse(
          { error: 'Prompt must be 6000 characters or fewer' },
          413,
        );
      }
      if (
        !Array.isArray(providerIds) ||
        providerIds.length < 1 ||
        providerIds.length > 4 ||
        !providerIds.every((id) => typeof id === 'string') ||
        new Set(providerIds).size !== providerIds.length
      ) {
        return jsonResponse(
          { error: 'Provide 1 to 4 unique provider IDs' },
          400,
        );
      }

      const results = await runBattle(prompt, providerIds, env);
      return jsonResponse({ results });
    }

    if (url.pathname === '/api/generate') {
      if (request.method !== 'POST') {
        return jsonResponse({ error: 'Method not allowed' }, 405);
      }

      const payload = await request.json().catch(() => null) as {
        prompt?: unknown;
        provider?: unknown;
      } | null;

      const prompt =
        typeof payload?.prompt === 'string' ? payload.prompt.trim() : '';

      const provider =
        typeof payload?.provider === 'string' ? payload.provider : 'google';

      if (!prompt) {
        return jsonResponse({ error: 'A prompt is required' }, 400);
      }

      if (prompt.length > 6000) {
        return jsonResponse(
          { error: 'Prompt must be 6000 characters or fewer' },
          413,
        );
      }

      try {
        const result = await generateText(provider, prompt, env);
        return jsonResponse(result);
      } catch (error) {
        const status =
          error instanceof ProviderError ? error.status : 502;
        const message =
          error instanceof ProviderError
            ? error.message
            : 'AI request failed';

        console.error('Gateway request failed:', message);
        return jsonResponse({ error: message }, status);
      }
    }

    return jsonResponse({ error: 'Not found' }, 404);
  },
};
