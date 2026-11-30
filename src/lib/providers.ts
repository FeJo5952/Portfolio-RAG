import { config } from "./config";
import { normalize } from "./retrieval";
import type { ChatMessage } from "./types";

export class ProviderError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function embed(text: string, task: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY", title?: string): Promise<number[]> {
  if (!config.geminiKey) throw new ProviderError(503, "The embedding service has not been connected yet.");
  const response = await fetch(`${config.geminiUrl}/models/${encodeURIComponent(config.embedModel)}:embedContent`, {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": config.geminiKey },
    body: JSON.stringify({ model: `models/${config.embedModel}`, content: { parts: [{ text }] },
      taskType: task, outputDimensionality: config.dimensions, ...(task === "RETRIEVAL_DOCUMENT" && title ? { title } : {}) }),
    signal: AbortSignal.timeout(config.timeoutMs),
  });
  if (!response.ok) throw new ProviderError(response.status, response.status === 429
    ? "The embedding service's free allowance is temporarily exhausted. Please try again later."
    : "The embedding service could not complete the request.");
  const data = await response.json() as { embedding?: { values?: number[] } };
  if (!data.embedding?.values || data.embedding.values.length !== config.dimensions) throw new ProviderError(502, "The embedding service returned an unexpected vector.");
  return normalize(data.embedding.values);
}

export async function generateStream(messages: ChatMessage[], system: string, signal?: AbortSignal): Promise<Response> {
  if (!config.groqKey) throw new ProviderError(503, "The answer service has not been connected yet.");
  const timeout = AbortSignal.timeout(config.timeoutMs);
  const response = await fetch(`${config.groqUrl}/chat/completions`, {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.groqKey}` },
    body: JSON.stringify({ model: config.chatModel, messages: [{ role: "system", content: system }, ...messages],
      stream: true, stream_options: { include_usage: true }, temperature: 0.2,
      reasoning_effort: config.reasoningEffort, max_completion_tokens: config.completionTokens }),
    signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
  });
  if (!response.ok) throw new ProviderError(response.status, response.status === 429
    ? "The answer service's free allowance is temporarily exhausted. Please try again later."
    : "The answer service could not complete the request.");
  if (!response.body) throw new ProviderError(502, "The answer service returned an empty response.");
  return response;
}

// The network can split an SSE line anywhere, including inside a JSON object.
export async function* parseEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<Record<string, unknown>> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let pending = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      pending += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const lines = pending.split(/\r?\n/);
      pending = lines.pop() || "";
      if (done && pending) { lines.push(pending); pending = ""; }
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const text = line.slice(5).trim();
        if (text === "[DONE]") return;
        if (text) yield JSON.parse(text) as Record<string, unknown>;
      }
      if (done) break;
    }
  } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
}
