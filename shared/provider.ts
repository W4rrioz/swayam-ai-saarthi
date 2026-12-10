import type { AiAction, ValidatedImageInput } from './prompts';
import { geminiProvider } from './providers/gemini';

export interface AiProviderGenerateParams {
  action: AiAction;
  systemPrompt: string;
  userPrompt: string;
  image?: ValidatedImageInput;
  expectJson: boolean;
  apiKey?: string;
  model?: string;
  signal?: AbortSignal;
}

export interface AiProviderResult {
  text: string;
}

export type AiProviderErrorCode =
  | 'NO_KEY'
  | 'AI_DISABLED'
  | 'RATE_LIMITED'
  | 'TIMEOUT'
  | 'BLOCKED'
  | 'BAD_RESPONSE'
  | 'UPSTREAM';

export class AiProviderError extends Error {
  readonly code: AiProviderErrorCode;
  readonly status: number;
  readonly retryAfterSeconds?: number;

  constructor(
    code: AiProviderErrorCode,
    status: number,
    message: string,
    retryAfterSeconds?: number
  ) {
    super(message);
    this.name = 'AiProviderError';
    this.code = code;
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export interface AiProvider {
  readonly id: string;
  generate(params: AiProviderGenerateParams): Promise<AiProviderResult>;
}

const PROVIDERS: Record<string, AiProvider> = {
  gemini: geminiProvider,
};

export function resolveAiProvider(rawName?: string): AiProvider | null {
  const key = (rawName ?? 'gemini').trim().toLowerCase() || 'gemini';
  return Object.prototype.hasOwnProperty.call(PROVIDERS, key) ? PROVIDERS[key] : null;
}
