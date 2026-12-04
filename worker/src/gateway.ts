import { geminiProvider } from './providers/gemini';
import { groqProvider } from './providers/groq';
import { ProviderError, type Env, type ProviderAdapter } from './providers/types';

const providers: Record<string, ProviderAdapter> = {
  google: geminiProvider,
  groq: groqProvider,
};

export async function generateText(
  providerId: string,
  prompt: string,
  env: Env,
) {
  const provider = providers[providerId];

  if (!provider) {
    throw new ProviderError('Requested provider is not available', 400);
  }

  return provider.generate({ prompt }, env);
}

export async function createProviderStream(
  providerId: string,
  prompt: string,
  env: Env,
  signal?: AbortSignal,
) {
  const provider = providers[providerId];

  if (!provider) {
    throw new ProviderError(
      'Requested streaming provider is not available',
      400,
    );
  }

  return {
    response: await provider.stream({ prompt, signal }, env),
    model: provider.model,
    provider: provider.id,
  };
}
