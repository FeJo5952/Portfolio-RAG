import { createHash } from "node:crypto";
import { config } from "@/lib/config";
import { buildContext, searchQuestion, validateMessages } from "@/lib/chat";
import { loadIndex } from "@/lib/index-store";
import { embed, generateStream, parseEvents, ProviderError } from "@/lib/providers";
import { hybridSearch, keywordSearch } from "@/lib/retrieval";

export const runtime = "nodejs";
export const maxDuration = 60;
const requests = new Map<string, { count: number; expires: number }>();
const encoder = new TextEncoder();
const event = (type: string, data: unknown) => encoder.encode(`data: ${JSON.stringify({ type, ...data as object })}\n\n`);

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: "Unsupported origin." }, { status: 403 });
  if (Number(request.headers.get("content-length")) > 20000) return Response.json({ error: "Message is too large." }, { status: 413 });
  const client = createHash("sha256").update(request.headers.get("x-forwarded-for")?.split(",")[0] || "local").digest("hex").slice(0, 24);
  const now = Date.now();
  for (const [key, value] of requests) if (value.expires <= now) requests.delete(key);
  const usage = requests.get(client) || { count: 0, expires: now + 60000 };
  if (usage.count >= config.requestsPerMinute) return Response.json({ error: "Please wait a minute before asking another question." }, { status: 429, headers: { "Retry-After": "60" } });
  usage.count++; requests.set(client, usage);
  try {
    const body = await request.text();
    if (body.length > 20000) return Response.json({ error: "Message is too large." }, { status: 413 });
    let messages;
    try { messages = validateMessages(JSON.parse(body).messages); }
    catch (error) { return Response.json({ error: error instanceof Error ? error.message : "Invalid request." }, { status: 400 }); }
    const index = loadIndex();
    const question = searchQuestion(messages);
    const available = config.chatEnabled && !!config.groqKey && !!config.geminiKey && !!index.manifest.embedding;
    const start = performance.now();
    const hits = available ? hybridSearch(index, question, await embed(question, "RETRIEVAL_QUERY")) : keywordSearch(index, question, config.topK);
    const context = buildContext(hits);
    const retrievalMs = Math.round(performance.now() - start);
    if (!available) {
      const text = context.sources.length
        ? "This preview searches the portfolio notes; generated answers are not enabled yet. These passages may help:\n\n" + context.sources.slice(0, 3).map((source, i) => `**${source.title} [S${i + 1}]**\n\n${source.excerpt.slice(0, 500)}`).join("\n\n")
        : "I couldn't find a matching passage in the portfolio notes. Try a project name, a skill, or a more specific question.";
      return new Response(new ReadableStream({ start(controller) {
        controller.enqueue(event("sources", { sources: context.sources, mode: "keyword", version: index.manifest.version }));
        controller.enqueue(event("delta", { text }));
        controller.enqueue(event("done", { retrievalMs, generationMs: 0 })); controller.close();
      } }), { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-store" } });
    }
    const upstream = await generateStream(messages, context.system, request.signal);
    const stream = new ReadableStream({ async start(controller) {
      let text = "";
      let tokens: unknown = undefined;
      try {
        controller.enqueue(event("sources", { sources: context.sources, mode: "hybrid", version: index.manifest.version }));
        const generationStart = performance.now();
        for await (const packet of parseEvents(upstream.body!)) {
          const choices = packet.choices as { delta?: { content?: string } }[] | undefined;
          const delta = choices?.[0]?.delta?.content;
          if (delta) { text += delta; controller.enqueue(event("delta", { text: delta })); }
          if (packet.usage) tokens = packet.usage;
        }
        if (!text.trim()) throw new Error("The answer was empty. Please try a shorter question.");
        const invalidCitations = [...text.matchAll(/\[S(\d+)\]/g)].filter((m) => Number(m[1]) < 1 || Number(m[1]) > context.sources.length).length;
        const metrics = { retrievalMs, generationMs: Math.round(performance.now() - generationStart), tokens, invalidCitations };
        console.info(JSON.stringify({ event: "portfolio_answer", version: index.manifest.version, ...metrics }));
        controller.enqueue(event("done", metrics));
      } catch {
        controller.enqueue(event("error", { message: "The answer was interrupted. Please try again shortly." }));
      } finally { controller.close(); }
    } });
    return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
  } catch (error) {
    const status = error instanceof ProviderError ? (error.status === 429 ? 429 : 503) : 503;
    const message = error instanceof ProviderError ? error.message : "The portfolio search is temporarily unavailable. Please try again later.";
    return Response.json({ error: message }, { status });
  }
}
