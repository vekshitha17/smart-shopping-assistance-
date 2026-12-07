import { GoogleGenAI, ThinkingLevel } from '@google/genai';

function parseUpstreamError(raw?: string): string {
  if (!raw) return 'Unable to reach Gemini AI right now.';
  try {
    const parsed = JSON.parse(raw) as { error?: { message?: string } };
    if (parsed?.error?.message) return parsed.error.message;
  } catch {
    // Plain message
  }
  return raw;
}

export async function generateGeminiText(params: {
  prompt: string;
  systemInstruction: string;
}): Promise<{ text: string; model: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets to enable AI features.',
    ) as Error & { status?: number; code?: string };
    err.status = 503;
    err.code = 'MISSING_GEMINI_API_KEY';
    throw err;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const attempts: Array<{ model: string; thinkingLevel: ThinkingLevel }> = [
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
  ];

  let lastError: unknown;
  for (let i = 0; i < attempts.length; i++) {
    const { model, thinkingLevel } = attempts[i];
    try {
      const response = await ai.models.generateContent({
        model,
        contents: params.prompt,
        config: {
          systemInstruction: params.systemInstruction,
          thinkingConfig: { thinkingLevel },
        },
      });
      const text = response.text?.trim();
      if (!text) {
        throw new Error('Empty response returned from Gemini API.');
      }
      return { text, model };
    } catch (error) {
      lastError = error;
      const status = (error as { status?: number })?.status;
      const retryable = status === 429 || status === 500 || status === 503 || status === 504;
      if (!retryable || i === attempts.length - 1) break;
      await new Promise((r) => setTimeout(r, 400 * (i + 1)));
    }
  }

  const errObj = lastError as { status?: number; code?: string; message?: string };
  const wrapped = new Error(parseUpstreamError(errObj?.message)) as Error & {
    status?: number;
    code?: string;
  };
  wrapped.status =
    typeof errObj?.status === 'number' && errObj.status >= 400 && errObj.status < 600
      ? errObj.status
      : 502;
  wrapped.code = errObj?.code ?? 'GEMINI_UPSTREAM_ERROR';
  throw wrapped;
}
