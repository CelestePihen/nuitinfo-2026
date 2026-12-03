import { describe, expect, it, vi } from 'vitest';
import { AiUnavailableError, createGeminiClient } from './gemini.ts';

function reply(status: number, body: unknown) {
  return vi.fn(() => Promise.resolve(new Response(JSON.stringify(body), { status })));
}

describe('client Gemini', () => {
  it('envoie la clé en en-tête et renvoie le texte', async () => {
    const fetchImpl = reply(200, {
      candidates: [{ content: { parts: [{ text: 'Bonjour ' }, { text: 'joueur' }] } }],
    });
    const client = createGeminiClient({
      apiKey: 'cle-test',
      model: 'gemini-flash-latest',
      fetchImpl,
    });
    await expect(client.generate('prompt', 'système')).resolves.toBe('Bonjour joueur');
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain('/models/gemini-flash-latest:generateContent');
    expect(init.headers).toMatchObject({ 'x-goog-api-key': 'cle-test' });
    expect(JSON.parse(String(init.body))).toMatchObject({
      systemInstruction: { parts: [{ text: 'système' }] },
    });
  });

  it('lève une erreur dédiée si l’API échoue ou répond vide', async () => {
    const failing = createGeminiClient({ apiKey: 'k', model: 'm', fetchImpl: reply(429, {}) });
    await expect(failing.generate('p', 's')).rejects.toBeInstanceOf(AiUnavailableError);
    const empty = createGeminiClient({
      apiKey: 'k',
      model: 'm',
      fetchImpl: reply(200, { candidates: [] }),
    });
    await expect(empty.generate('p', 's')).rejects.toThrow('vide');
    const blank = createGeminiClient({
      apiKey: 'k',
      model: 'm',
      fetchImpl: reply(200, { candidates: [{ content: { parts: [{}] } }] }),
    });
    await expect(blank.generate('p', 's')).rejects.toThrow('vide');
  });
});
