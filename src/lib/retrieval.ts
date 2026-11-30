import { config } from "./config";
import type { Hit, SearchIndex } from "./types";

const STOPWORDS = new Set("a an and are as at be but by can did do does for from had has have how i in is it its me my of on or so that the their them then there these this to was we what when where which who why will with you your".split(" "));
export function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[\p{L}\p{N}_]+/gu) || []).filter((word) => !STOPWORDS.has(word));
}
export function normalize(vector: number[]): number[] {
  const norm = Math.hypot(...vector);
  if (!norm || vector.some((x) => !Number.isFinite(x))) throw new Error("Invalid embedding vector.");
  return vector.map((x) => x / norm);
}
export function denseSearch(index: SearchIndex, query: number[], k = config.candidates): Hit[] {
  if (!index.manifest.embedding || query.length !== index.manifest.embedding.dimensions) throw new Error("Query and index embedding dimensions differ.");
  const unit = normalize(query);
  return index.chunks.map((chunk, row) => ({ chunk,
    score: index.vectors[row].reduce((sum, value, col) => sum + value * unit[col], 0) }))
    .sort((a, b) => b.score - a.score).slice(0, k);
}

export function keywordSearch(index: SearchIndex, question: string, k = config.candidates): Hit[] {
  const docs = index.chunks.map((chunk) => tokenize(`${chunk.title} ${chunk.section}\n${chunk.text}`));
  const terms = tokenize(question);
  const averageLength = docs.reduce((sum, d) => sum + d.length, 0) / (docs.length || 1);
  const frequencies = docs.map((doc) => {
    const counts = new Map<string, number>();
    for (const word of doc) counts.set(word, (counts.get(word) || 0) + 1);
    return counts;
  });
  const documentFrequency = new Map<string, number>();
  for (const counts of frequencies) for (const word of counts.keys()) documentFrequency.set(word, (documentFrequency.get(word) || 0) + 1);
  return index.chunks.map((chunk, row) => {
    let score = 0;
    for (const term of terms) {
      const frequency = frequencies[row].get(term) || 0;
      if (!frequency) continue;
      const df = documentFrequency.get(term) || 0;
      // BM25 with positive IDF, k1=1.5 and b=0.75.
      const idf = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5));
      score += idf * frequency * 2.5 / (frequency + 1.5 * (0.25 + 0.75 * docs[row].length / (averageLength || 1)));
    }
    return { chunk, score };
  }).filter((hit) => hit.score > 0).sort((a, b) => b.score - a.score).slice(0, k);
}

export function fuse(rankings: Hit[][], k = config.topK): Hit[] {
  const merged = new Map<string, Hit>();
  for (const ranking of rankings) ranking.forEach((hit, i) => {
    const existing = merged.get(hit.chunk.id);
    merged.set(hit.chunk.id, { chunk: hit.chunk, score: (existing?.score || 0) + 1 / (config.rrfK + i + 1) });
  });
  return [...merged.values()].sort((a, b) => b.score - a.score).slice(0, k);
}

export function hybridSearch(index: SearchIndex, question: string, queryVector: number[], k = config.topK): Hit[] {
  return fuse([denseSearch(index, queryVector), keywordSearch(index, question)], k);
}
