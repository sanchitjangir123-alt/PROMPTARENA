import { generateText } from './gateway';
import { ProviderError, type Env } from './providers/types';

export interface BattleResult {
  contestantId: string;
  providerId: string;
  status: 'completed' | 'failed';
  latencyMs: number;
  text?: string;
  model?: string;
  provider?: string;
  error?: string;
}

export async function runBattle(
  prompt: string,
  providerIds: string[],
  env: Env,
): Promise<BattleResult[]> {
  return Promise.all(
    providerIds.map(async (providerId, index): Promise<BattleResult> => {
      const startedAt = performance.now();

      try {
        const result = await generateText(providerId, prompt, env);

        return {
          contestantId: `contestant-${index + 1}`,
          providerId,
          status: 'completed',
          latencyMs: Math.round(performance.now() - startedAt),
          ...result,
        };
      } catch (error) {
        return {
          contestantId: `contestant-${index + 1}`,
          providerId,
          status: 'failed',
          latencyMs: Math.round(performance.now() - startedAt),
          error: error instanceof ProviderError
            ? error.message
            : 'AI request failed',
        };
      }
    }),
  );
}
