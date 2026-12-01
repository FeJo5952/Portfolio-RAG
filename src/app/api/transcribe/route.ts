import { createHash } from "node:crypto";
import { config } from "@/lib/config";
import { sameOrigin } from "@/lib/http";
import { ProviderError } from "@/lib/providers";
import { MAX_AUDIO_BYTES, transcribe } from "@/lib/transcription";

export const runtime = "nodejs";
export const maxDuration = 60;
const requests = new Map<string, { count: number; expires: number }>();

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Unsupported origin." }, { status: 403 });
  if (!config.chatEnabled || !config.groqKey) return Response.json({ error: "Voice input is not enabled." }, { status: 503 });
  const limit = MAX_AUDIO_BYTES + 20000; // Allow multipart headers, below Vercel's request limit.
  if (Number(request.headers.get("content-length")) > limit) return Response.json({ error: "Recording is too large." }, { status: 413 });
  if (!request.headers.get("content-type")?.startsWith("multipart/form-data;")) return Response.json({ error: "Send an audio recording." }, { status: 400 });
  const client = createHash("sha256").update(request.headers.get("x-forwarded-for")?.split(",")[0] || "local").digest("hex").slice(0, 24);
  const now = Date.now();
  for (const [key, usage] of requests) if (usage.expires <= now) requests.delete(key);
  const usage = requests.get(client) || { count: 0, expires: now + 60000 };
  if (usage.count >= config.requestsPerMinute) return Response.json({ error: "Please wait a minute before recording another question." }, { status: 429, headers: { "Retry-After": "60" } });
  usage.count++; requests.set(client, usage);
  try {
    // Enforce the byte limit even when Content-Length is missing or incorrect.
    if (!request.body) return Response.json({ error: "Recording is missing." }, { status: 400 });
    const reader = request.body.getReader();
    const parts: Uint8Array<ArrayBuffer>[] = [];
    let size = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > limit) { await reader.cancel(); throw new ProviderError(413, "Recording is too large."); }
        parts.push(new Uint8Array(value));
      }
    } finally { reader.releaseLock(); }
    let form: FormData;
    try { form = await new Response(new Blob(parts), { headers: { "Content-Type": request.headers.get("content-type")! } }).formData(); }
    catch { return Response.json({ error: "The recording couldn't be read." }, { status: 400 }); }
    const audio = form.get("audio");
    if (!(audio instanceof File)) return Response.json({ error: "Recording is missing." }, { status: 400 });
    const text = await transcribe(audio, request.signal);
    return Response.json({ text }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ error: error instanceof ProviderError ? error.message : "Voice input is temporarily unavailable. Please type your question." },
      { status: error instanceof ProviderError ? error.status : 503 });
  }
}
