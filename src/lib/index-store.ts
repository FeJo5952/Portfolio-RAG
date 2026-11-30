import fs from "node:fs";
import path from "node:path";
import { config } from "./config";
import { hash } from "./corpus";
import type { Manifest, SearchIndex } from "./types";

let cached: { root: string; version: string; index: SearchIndex } | undefined;
export function loadIndex(root = config.indexDir): SearchIndex {
  const active = JSON.parse(fs.readFileSync(path.join(root, "active.json"), "utf8")) as { version: string };
  if (!/^[a-f0-9]{16}-(keyword|gemini)$/.test(active.version)) throw new Error("Invalid index version.");
  if (cached?.root === root && cached.version === active.version) return cached.index;
  const directory = path.join(root, active.version);
  const manifest = JSON.parse(fs.readFileSync(path.join(directory, "manifest.json"), "utf8")) as Manifest;
  if (manifest.schema !== 1 || manifest.version !== active.version) throw new Error("Incompatible index manifest.");
  const content = fs.readFileSync(path.join(directory, "content.json"));
  if (hash(content) !== manifest.files.content) throw new Error("Index content checksum mismatch.");
  const { sources, chunks } = JSON.parse(content.toString("utf8")) as Pick<SearchIndex, "sources" | "chunks">;
  if (sources.length !== manifest.sourceCount || chunks.length !== manifest.chunkCount) throw new Error("Index record count mismatch.");
  if (new Set(sources.map((s) => s.id)).size !== sources.length || chunks.some((c) => !sources.some((s) => s.id === c.sourceId))) {
    throw new Error("Invalid source references in index.");
  }
  const vectors: number[][] = [];
  if (manifest.embedding) {
    if (manifest.embedding.model !== config.embedModel || manifest.embedding.dimensions !== config.dimensions ||
      manifest.embedding.documentTask !== "RETRIEVAL_DOCUMENT" || manifest.embedding.queryTask !== "RETRIEVAL_QUERY") {
      throw new Error("Embedding settings changed. Rebuild the index before using chat.");
    }
    const buffer = fs.readFileSync(path.join(directory, "vectors.f32"));
    if (hash(buffer) !== manifest.files.vectors || buffer.length !== chunks.length * manifest.embedding.dimensions * 4) {
      throw new Error("Index vector checksum or shape mismatch.");
    }
    for (let row = 0; row < chunks.length; row++) {
      const vector = Array.from({ length: manifest.embedding.dimensions }, (_, i) => buffer.readFloatLE((row * manifest.embedding!.dimensions + i) * 4));
      if (vector.some((x) => !Number.isFinite(x))) throw new Error("Index contains invalid vector values.");
      vectors.push(vector);
    }
  }
  const index = { manifest, sources, chunks, vectors };
  cached = { root, version: active.version, index };
  return index;
}

export function writeIndex(root: string, index: SearchIndex): void {
  const directory = path.join(root, index.manifest.version);
  const content = Buffer.from(JSON.stringify({ sources: index.sources, chunks: index.chunks }));
  index.manifest.files.content = hash(content);
  let buffer: Buffer | undefined;
  if (index.manifest.embedding) {
    const dimensions = index.manifest.embedding.dimensions;
    if (index.vectors.length !== index.chunks.length || index.vectors.some((v) => v.length !== dimensions || v.some((n) => !Number.isFinite(n)))) {
      throw new Error("Cannot publish vectors with an invalid shape.");
    }
    const vectorBuffer = Buffer.alloc(index.chunks.length * dimensions * 4);
    index.vectors.forEach((vector, row) => vector.forEach((value, col) => vectorBuffer.writeFloatLE(value, (row * dimensions + col) * 4)));
    buffer = vectorBuffer;
    index.manifest.files.vectors = hash(vectorBuffer);
  }
  const savedManifest = path.join(directory, "manifest.json");
  if (fs.existsSync(savedManifest)) {
    const previous = JSON.parse(fs.readFileSync(savedManifest, "utf8")) as Manifest;
    if (previous.files.content !== index.manifest.files.content || previous.files.vectors !== index.manifest.files.vectors) {
      throw new Error("A version with different contents already exists. Existing snapshots are immutable.");
    }
  } else {
    fs.mkdirSync(root, { recursive: true });
    const pendingDirectory = `${directory}-${process.pid}.tmp`;
    fs.mkdirSync(pendingDirectory);
    fs.writeFileSync(path.join(pendingDirectory, "content.json"), content);
    if (buffer) fs.writeFileSync(path.join(pendingDirectory, "vectors.f32"), buffer);
    fs.writeFileSync(path.join(pendingDirectory, "manifest.json"), JSON.stringify(index.manifest, null, 2) + "\n");
    fs.renameSync(pendingDirectory, directory);
  }
  // Select the replacement only after all its data has been written successfully.
  const pending = path.join(root, `active-${process.pid}.tmp`);
  fs.writeFileSync(pending, JSON.stringify({ version: index.manifest.version }) + "\n");
  fs.renameSync(pending, path.join(root, "active.json"));
  cached = undefined;
}
