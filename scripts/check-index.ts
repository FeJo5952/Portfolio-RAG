import { config } from "../src/lib/config";
import { corpusHash, readCorpus } from "../src/lib/corpus";
import { loadIndex } from "../src/lib/index-store";

try {
  const index = loadIndex();
  if (index.manifest.corpusHash !== corpusHash(readCorpus())) throw new Error("knowledge/ changed. Run npm run index:build before deploying.");
  if (index.manifest.chunking.size !== config.chunkSize || index.manifest.chunking.overlap !== config.overlap) {
    throw new Error("Chunk settings changed. Rebuild the index.");
  }
  if (config.chatEnabled && (!index.manifest.embedding || !config.groqKey || !config.geminiKey)) {
    throw new Error("CHAT_ENABLED=true requires a Gemini index and both API keys.");
  }
  console.log(`Index checked: ${index.sources.length} sources, ${index.chunks.length} chunks, ${index.manifest.embedding ? "hybrid ready" : "keyword preview"}.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : "Index check failed.");
  process.exitCode = 1;
}
