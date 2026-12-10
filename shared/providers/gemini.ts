import {
  buildGeminiGenerationConfig,
  getGeminiGenerateContentUrl,
  resolveServerGeminiModel,
} from '../config';
import { GEMINI_SAFETY_SETTINGS } from '../prompts';
import {
  AiProviderError,
  type AiProvider,
  type AiProviderGenerateParams,
  type AiProviderResult,
} from '../provider';

const UPSTREAM_TIMEOUT_MS = 25_000;

export const geminiProvider: AiProvider = {
  id: 'gemini',
  async generate(params: AiProviderGenerateParams): Promise<AiProviderResult> {
    const apiKey = (params.apiKey ?? '').trim();
    if (!apiKey) {
      throw new AiProviderError('NO_KEY', 503, 'GEMINI_API_KEY is not configured on the server.');
    }

    const parts: Array<Record<string, unknown>> = [{ text: params.userPrompt }];
    if (params.image) {
      parts.push({
        inlineData: {
          mimeType: params.image.mimeType,
          data: params.image.data,
        },
      });
    }

    const endpoint = getGeminiGenerateContentUrl(resolveServerGeminiModel(params.model));
    const generationConfig = buildGeminiGenerationConfig(params.action, params.expectJson);

    const upstreamController = new AbortController();
    const upstreamTimer = setTimeout(() => upstreamController.abort(), UPSTREAM_TIMEOUT_MS);

    try {
      const upstream = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: params.systemPrompt }] },
          contents: [{ role: 'user', parts }],
          safetySettings: GEMINI_SAFETY_SETTINGS,
          generationConfig,
        }),
        signal: upstreamController.signal,
      });

      const data = (await upstream.json().catch(() => null)) as {
        candidates?: Array<{
          finishReason?: string;
          content?: { parts?: Array<{ text?: string }> };
        }>;
        promptFeedback?: { blockReason?: string };
      } | null;

      if (!upstream.ok || !data) {
        if (upstream.status === 429) {
          const retryHeader = upstream.headers?.get?.('retry-after');
          const retryNum = retryHeader ? Number(retryHeader) : NaN;
          const retryAfter = Number.isFinite(retryNum) && retryNum > 0 ? Math.ceil(retryNum) : undefined;
          throw new AiProviderError(
            'RATE_LIMITED',
            429,
            'AI service is temporarily busy. Please try again shortly.',
            retryAfter
          );
        }

        if (upstream.status === 401 || upstream.status === 403) {
          throw new AiProviderError(
            'UPSTREAM',
            502,
            'AI service authentication failed on the server.'
          );
        }

        if (upstream.status === 408 || upstream.status === 504) {
          throw new AiProviderError('TIMEOUT', 504, 'AI service timed out. Please try again.');
        }

        throw new AiProviderError(
          'UPSTREAM',
          502,
          'AI service is temporarily unavailable. Please try again.'
        );
      }

      const blockReason = data.promptFeedback?.blockReason;
      const finishReason = data.candidates?.[0]?.finishReason;
      if (blockReason || finishReason === 'SAFETY' || finishReason === 'PROHIBITED_CONTENT') {
        throw new AiProviderError(
          'BLOCKED',
          422,
          'Sarthi could not answer that topic right now. Try asking in another way, or open Support & Helplines if anything is troubling you.'
        );
      }

      const text =
        data.candidates?.[0]?.content?.parts
          ?.map((p) => p.text ?? '')
          .join('')
          .trim() ?? '';

      if (!text) {
        throw new AiProviderError(
          'BAD_RESPONSE',
          502,
          'AI returned an empty response. Please try again.'
        );
      }

      return { text };
    } catch (err) {
      if (err instanceof AiProviderError) {
        throw err;
      }
      if (err instanceof Error && err.name === 'AbortError') {
        throw new AiProviderError('TIMEOUT', 504, 'AI service timed out. Please try again.');
      }
      throw new AiProviderError('UPSTREAM', 502, 'Failed to reach AI service. Please try again.');
    } finally {
      clearTimeout(upstreamTimer);
    }
  },
};
