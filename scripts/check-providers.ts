import { config } from "../src/lib/config";
import { embed, generateStream, parseEvents } from "../src/lib/providers";

async function main() {
  if (!config.groqKey || !config.geminiKey) throw new Error("Set GROQ_API_KEY and GEMINI_API_KEY in .env first.");
  const vector = await embed("A connection check for a professional portfolio.", "RETRIEVAL_QUERY");
  console.log(`Gemini connected: ${config.embedModel}, ${vector.length} dimensions.`);
  const response = await generateStream([{ role: "user", content: "Reply with the single word connected." }], "You are checking an API connection. Follow the user's short request.");
  let content = "";
  let usage: unknown;
  for await (const packet of parseEvents(response.body!)) {
    content += (packet.choices as { delta?: { content?: string } }[] | undefined)?.[0]?.delta?.content || "";
    if (packet.usage) usage = packet.usage;
  }
  if (!content.trim()) throw new Error("Groq connected but returned no answer content.");
  console.log(`Groq connected: ${config.chatModel}; streamed answer received.`);
  if (usage) console.log(JSON.stringify({ tokenUsage: usage }));
}
main().catch((error) => { console.error(error instanceof Error ? error.message : "Provider connection check failed."); process.exitCode = 1; });
