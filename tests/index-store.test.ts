import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { loadIndex, writeIndex } from "../src/lib/index-store";
import { config } from "../src/lib/config";
import { chunkSource, corpusHash } from "../src/lib/corpus";
import type { SearchIndex, Source } from "../src/lib/types";

test("an invalid replacement cannot change the active snapshot, and existing versions are immutable", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-index-test-"));
  const source: Source = { id: "test", path: "test.md", title: "Test", category: "project", evidence: "test", updated: "2026-11-30", text: "A test source." };
  const chunks = chunkSource(source);
  const index: SearchIndex = { sources: [source], chunks, vectors: [], manifest: { schema: 1,
    version: "0123456789abcdef-keyword", createdAt: "test", corpusHash: corpusHash([source]), sourceCount: 1, chunkCount: chunks.length,
    chunking: { size: config.chunkSize, overlap: config.overlap }, embedding: null, files: { content: "" } } };
  writeIndex(root, index);
  assert.equal(loadIndex(root).sources[0].title, "Test");
  const originalPointer = fs.readFileSync(path.join(root, "active.json"), "utf8");
  const invalid = structuredClone(index);
  invalid.manifest.version = "fedcba9876543210-gemini";
  invalid.manifest.embedding = { model: config.embedModel, dimensions: config.dimensions, normalized: true, documentTask: "RETRIEVAL_DOCUMENT", queryTask: "RETRIEVAL_QUERY" };
  assert.throws(() => writeIndex(root, invalid), /invalid shape/);
  assert.equal(fs.readFileSync(path.join(root, "active.json"), "utf8"), originalPointer);
  const changed = structuredClone(index);
  changed.sources[0].text = "Different source content.";
  assert.throws(() => writeIndex(root, changed), /immutable/);
});
