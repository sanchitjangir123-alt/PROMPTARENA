
import {
  ProviderError,
  type Env,
  type GenerateInput,
  type ProviderAdapter,
} from './types'

const MODEL = 'openai/gpt-oss-20b'
const ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions'

export const groqProvider: ProviderAdapter = {
  id: 'groq',
  model: MODEL,
  stream: streamGroq,

  async generate({ prompt }, env) {
    if (!env.GROQ_API_KEY) {
      throw new ProviderError('Groq provider is not configured', 503)
    }

    let upstream: Response

    try {
      upstream = await fetch(ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [{ role: 'user', content: prompt }],
          max_completion_tokens: 2048,
          stream: false,
        }),
        signal: AbortSignal.timeout(30_000),
      })
    } catch (error) {
      if (error instanceof Error && error.name === 'TimeoutError') {
        throw new ProviderError('Groq request timed out', 504)
      }
      throw new ProviderError('Unable to reach Groq', 502)
    }

    if (!upstream.ok) {
      console.error('Groq API error:', upstream.status)

      if (upstream.status === 429) {
        throw new ProviderError('Groq rate limit reached', 429)
      }

      if (upstream.status === 401 || upstream.status === 403) {
        throw new ProviderError('Groq authentication failed', 502)
      }

      throw new ProviderError('Groq request failed', 502)
    }

    const result = await upstream.json().catch(() => null) as {
      model?: string
      choices?: Array<{
        message?: { content?: string | null }
      }>
    } | null

    const text = result?.choices?.[0]?.message?.content?.trim()

    if (!text) {
      throw new ProviderError('Groq returned no text response', 502)
    }

    return {
      text,
      model: result?.model || MODEL,
      provider: 'groq',
    }
  },
}


async function streamGroq(
  { prompt, signal }: GenerateInput,
  env: Env,
): Promise<Response> {
  if (!env.GROQ_API_KEY) {
    throw new ProviderError('Groq provider is not configured', 503);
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
        Authorization: `Bearer ${env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
        max_completion_tokens: 2048,
        stream: true,
      }),
      signal: requestSignal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    if (error instanceof Error && error.name === 'TimeoutError') {
      throw new ProviderError('Groq streaming request timed out', 504);
    }
    throw new ProviderError('Unable to reach Groq', 502);
  }

  if (!upstream.ok) {
    console.error('Groq streaming API error:', upstream.status);
    if (upstream.status === 429) {
      throw new ProviderError('Groq rate limit reached', 429);
    }
    if (upstream.status === 401 || upstream.status === 403) {
      throw new ProviderError('Groq authentication failed', 502);
    }
    throw new ProviderError('Groq streaming request failed', 502);
  }

  if (!upstream.body) {
    throw new ProviderError('Groq returned no stream', 502);
  }

  return upstream;
}
