export type Source = {
  id: string; path: string; title: string; category: string; evidence: string;
  updated: string; text: string;
};
export type Chunk = Omit<Source, "text"> & { sourceId: string; section: string; text: string };
export type EmbeddingSpec = {
  model: string; dimensions: number; normalized: true;
  documentTask: "RETRIEVAL_DOCUMENT"; queryTask: "RETRIEVAL_QUERY";
};
export type Manifest = {
  schema: 1; version: string; createdAt: string; corpusHash: string;
  sourceCount: number; chunkCount: number; embedding: EmbeddingSpec | null;
  chunking: { size: number; overlap: number };
  files: { content: string; vectors?: string };
};
export type SearchIndex = { manifest: Manifest; sources: Source[]; chunks: Chunk[]; vectors: number[][] };
export type Hit = { chunk: Chunk; score: number };
export type ChatMessage = { role: "user" | "assistant"; content: string };
export type PublicSource = { id: string; title: string; category: string; section: string; excerpt: string };
