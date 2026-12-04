export interface Env {
  GEMINI_API_KEY?: string;
  GROQ_API_KEY?: string;
}

export interface GenerateInput {
  prompt: string;
  signal?: AbortSignal;
}

export interface GenerateResult {
  text: string;
  model: string;
  provider: string;
}

export interface ProviderAdapter {
  id: string;
  model: string;
  generate(input: GenerateInput, env: Env): Promise<GenerateResult>;
  stream(input: GenerateInput, env: Env): Promise<Response>;
}

export class ProviderError extends Error {
  constructor(
    message: string,
    public readonly status: number = 502,
  ) {
    super(message);
    this.name = 'ProviderError';
  }
}
