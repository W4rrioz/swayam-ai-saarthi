import type { AiAction } from './prompts';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

export type GeminiThinkingLevel = 'MINIMAL' | 'LOW' | 'MEDIUM' | 'HIGH';

const HIGHER_THINKING_ACTIONS = new Set<AiAction>(['chat-board', 'class-tutor-board']);

export function resolveServerGeminiModel(envModel?: string): string {
  const trimmed = envModel?.trim();
  return trimmed || DEFAULT_GEMINI_MODEL;
}

export function getGeminiGenerateContentUrl(model: string = DEFAULT_GEMINI_MODEL): string {
  return `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
}

export function getThinkingLevelForAction(action: AiAction): GeminiThinkingLevel {
  return HIGHER_THINKING_ACTIONS.has(action) ? 'MEDIUM' : 'MINIMAL';
}

/**
 * Builds generationConfig for Gemini REST requests.
 * Per Gemini 3.5 Flash-Lite API docs, custom temperature/topK/topP are ignored, so they are omitted.
 * Reasoning/thinking tokens count toward maxOutputTokens, so board actions using MEDIUM thinking
 * get an elevated ceiling (8192) to avoid truncating structured JSON output.
 */
export function buildGeminiGenerationConfig(
  action: AiAction,
  expectJson: boolean
): Record<string, unknown> {
  const thinkingLevel = getThinkingLevelForAction(action);
  const maxOutputTokens =
    thinkingLevel !== 'MINIMAL' ? 8192 : expectJson ? 4096 : 2048;

  const config: Record<string, unknown> = {
    maxOutputTokens,
    thinkingConfig: { thinkingLevel },
  };
  if (expectJson) {
    config.responseMimeType = 'application/json';
  }
  return config;
}
