import {
  ProviderError,
  type Env,
  type GenerateInput,
  type ProviderAdapter,
} from './types';

const MODEL = 'gemini-3.5-flash-lite';
const ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/interactions';


async function streamGemini(
  { prompt, signal }: GenerateInput,
  env: Env,
): Promise<Response> {
  if (!env.GEMINI_API_KEY) {
    throw new ProviderError('AI provider is not configured', 503);
  }

  const timeoutSignal = AbortSignal.timeout(60_000);
  const requestSignal = signal
    ? AbortSignal.any([signal, timeoutSignal])
    : timeoutSignal;

  let upstream: Response;

  try {
    upstream = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        model: MODEL,
        store: false,
        stream: true,
        input: prompt,
        generation_config: {
          thinking_level: 'low',
        },
      }),
      signal: requestSignal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    if (error instanceof Error && error.name === 'TimeoutError') {
      throw new ProviderError('AI provider request timed out', 504);
    }
    throw new ProviderError('Unable to reach the AI provider', 502);
  }

  if (!upstream.ok) {
    console.error('Gemini streaming API error:', upstream.status);
    if (upstream.status === 429) {
      throw new ProviderError('AI provider rate limit reached', 429);
    }
    throw new ProviderError('AI provider streaming request failed', 502);
  }

  if (!upstream.body) {
    throw new ProviderError('AI provider returned no stream', 502);
  }

  return upstream;
}

export const geminiProvider: ProviderAdapter = {
  id: 'google',
  model: MODEL,
  stream: streamGemini,


  async generate({ prompt }, env) {
    if (!env.GEMINI_API_KEY) {
      throw new ProviderError('AI provider is not configured', 503);
    }

    let upstream: Response;

    try {
      upstream = await fetch(ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          model: MODEL,
          store: false,
          input: prompt,
          generation_config: {
            thinking_level: 'low',
          },
        }),
        signal: AbortSignal.timeout(30_000),
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'TimeoutError') {
        throw new ProviderError('AI provider request timed out', 504);
      }
      throw new ProviderError('Unable to reach the AI provider', 502);
    }

    if (!upstream.ok) {
      console.error('Gemini API error:', upstream.status);

      if (upstream.status === 429) {
        throw new ProviderError('AI provider rate limit reached', 429);
      }

      throw new ProviderError('AI provider request failed', 502);
    }

    const result = await upstream.json().catch(() => null) as {
      steps?: Array<{
        type?: string;
        content?: Array<{
          type?: string;
          text?: string;
        }>;
      }>;
    } | null;

    const text = result?.steps
      ?.filter((step) => step.type === 'model_output')
      .flatMap((step) => step.content ?? [])
      .filter((part) => part.type === 'text' && typeof part.text === 'string')
      .map((part) => part.text)
      .join('\n')
      .trim();

    if (!text) {
      throw new ProviderError(
        'The AI provider returned no text response',
        502,
      );
    }

    return {
      text,
      model: MODEL,
      provider: 'google',
    };
  },
};
