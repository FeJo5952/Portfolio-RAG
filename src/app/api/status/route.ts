import { config } from "@/lib/config";
import { loadIndex } from "@/lib/index-store";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const index = loadIndex();
    return Response.json({ available: true, chat: config.chatEnabled && !!config.groqKey && !!config.geminiKey && !!index.manifest.embedding,
      sources: index.sources.length, version: index.manifest.version }, { headers: { "Cache-Control": "no-store" } });
  } catch { return Response.json({ available: false, chat: false }, { status: 503 }); }
}
