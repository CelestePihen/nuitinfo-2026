/** Minimal Gemini REST API client, called server-side only: the key never leaves the backend. */
export interface AiClient {
  generate(prompt: string, systemInstruction: string): Promise<string>;
}

export interface GeminiOptions {
  readonly apiKey: string;
  readonly model: string;
  readonly fetchImpl?: typeof fetch;
  readonly timeoutMs?: number;
}

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
}

export class AiUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AiUnavailableError';
  }
}

export function createGeminiClient(options: GeminiOptions): AiClient {
  const fetchImpl = options.fetchImpl ?? fetch;
  const url = `${API_BASE}/${encodeURIComponent(options.model)}:generateContent`;

  return {
    async generate(prompt, systemInstruction) {
      const response = await fetchImpl(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': options.apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 200, temperature: 0.9 },
        }),
        signal: AbortSignal.timeout(options.timeoutMs ?? 10_000),
      });
      if (!response.ok) throw new AiUnavailableError(`Gemini a répondu ${response.status}`);
      const data = (await response.json()) as GeminiResponse;
      const text = data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? '')
        .join('')
        .trim();
      if (!text) throw new AiUnavailableError('Réponse Gemini vide');
      return text;
    },
  };
}
