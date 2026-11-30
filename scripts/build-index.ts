import fs from "node:fs";
import path from "node:path";
import { config } from "../src/lib/config";
import { chunkSource, corpusHash, hash, readCorpus } from "../src/lib/corpus";
import { loadIndex, writeIndex } from "../src/lib/index-store";
import { embed, ProviderError } from "../src/lib/providers";
import type { EmbeddingSpec, SearchIndex } from "../src/lib/types";

async function main() {
  const keywordOnly = process.argv.includes("--keyword-only");
  const sources = readCorpus();
  const chunks = sources.flatMap((source) => chunkSource(source));
  const embedding: EmbeddingSpec | null = keywordOnly ? null : {
    model: config.embedModel, dimensions: config.dimensions, normalized: true,
    documentTask: "RETRIEVAL_DOCUMENT", queryTask: "RETRIEVAL_QUERY",
  };
  const corpus = corpusHash(sources);
  const version = hash(JSON.stringify({ corpus, embedding, size: config.chunkSize, overlap: config.overlap })).slice(0, 16) + (keywordOnly ? "-keyword" : "-gemini");
  const cacheFile = path.join(config.reviewDir, `embedding-cache-${hash(JSON.stringify(embedding)).slice(0, 12)}.json`);
  const cache: Record<string, number[]> = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, "utf8")) : {};
  try {
    const previous = loadIndex();
    if (previous.manifest.embedding && JSON.stringify(previous.manifest.embedding) === JSON.stringify(embedding)) {
      previous.chunks.forEach((chunk, i) => { cache[chunk.id] = previous.vectors[i]; });
    }
  } catch { /* First build, a keyword preview, or an incompatible old index. */ }
  const vectors: number[][] = [];
  let reused = 0;
  if (embedding) {
    if (!config.geminiKey) throw new Error("Add GEMINI_API_KEY to .env, or use --keyword-only for an offline preview.");
    fs.mkdirSync(config.reviewDir, { recursive: true });
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const cached = cache[chunk.id];
      if (cached?.length === config.dimensions && cached.every(Number.isFinite)) {
        vectors.push(cached); reused++;
      } else {
        let vector: number[] | undefined;
        for (let attempt = 0; attempt < 3; attempt++) {
          try { vector = await embed(chunk.text, "RETRIEVAL_DOCUMENT", `${chunk.title}: ${chunk.section}`); break; }
          catch (error) {
            if (!(error instanceof ProviderError) || error.status !== 429 || attempt === 2) throw error;
            console.log("Embedding rate limit reached; retrying after a short delay.");
            await new Promise((resolve) => setTimeout(resolve, 15000 * (attempt + 1)));
          }
        }
        if (!vector) throw new Error("Embedding returned no vector.");
        cache[chunk.id] = vector;
        vectors.push(vector);
        fs.writeFileSync(cacheFile, JSON.stringify(cache));
        await new Promise((resolve) => setTimeout(resolve, config.embedDelayMs));
      }
      if ((i + 1) % 10 === 0 || i + 1 === chunks.length) console.log(`Embedded ${i + 1}/${chunks.length} chunks (${reused} reused).`);
    }
  }
  const index: SearchIndex = { sources, chunks, vectors, manifest: {
    schema: 1, version, createdAt: new Date().toISOString(), corpusHash: corpus,
    sourceCount: sources.length, chunkCount: chunks.length, embedding,
    chunking: { size: config.chunkSize, overlap: config.overlap }, files: { content: "" },
  } };
  writeIndex(config.indexDir, index);
  const verified = loadIndex();
  console.log(JSON.stringify({ version, sources: verified.sources.length, chunks: verified.chunks.length,
    mode: embedding ? "hybrid" : "keyword preview", reused, indexDirectory: config.indexDir }, null, 2));
}
main().catch((error) => { console.error(error instanceof Error ? error.message : "Index build failed."); process.exitCode = 1; });
