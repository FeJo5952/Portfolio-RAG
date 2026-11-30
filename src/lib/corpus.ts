import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { config } from "./config";
import type { Chunk, Source } from "./types";

export const hash = (value: string | Uint8Array) => createHash("sha256").update(value).digest("hex");

function readMarkdownFiles(root: string): string[] {
  return fs.readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith(".")) return [];
    const file = path.join(root, entry.name);
    if (entry.isSymbolicLink()) throw new Error("Knowledge sources cannot be symbolic links.");
    if (entry.isDirectory()) return readMarkdownFiles(file);
    return entry.name.toLowerCase().endsWith(".md") ? [file] : [];
  }).sort();
}

export function parseSource(text: string, relativePath: string): Source {
  const match = text.replace(/^\uFEFF/, "").match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error(`Missing source metadata: ${relativePath}`);
  const meta: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const pair = line.match(/^(\w+):\s*(.+)$/);
    if (pair) meta[pair[1]] = pair[2].replace(/^['"]|['"]$/g, "").trim();
  }
  for (const key of ["title", "category", "evidence", "updated"]) {
    if (!meta[key]) throw new Error(`Missing ${key} in ${relativePath}`);
  }
  const body = match[2].trim();
  if (!body) throw new Error(`Empty knowledge document: ${relativePath}`);
  return { id: hash(relativePath).slice(0, 16), path: relativePath, title: meta.title,
    category: meta.category, evidence: meta.evidence, updated: meta.updated, text: body };
}

export function readCorpus(root = config.knowledgeDir): Source[] {
  const files = readMarkdownFiles(root);
  if (!files.length) throw new Error("The configured KNOWLEDGE_DIR has no Markdown documents.");
  return files.map((file) => parseSource(fs.readFileSync(file, "utf8"), path.relative(root, file).replaceAll("\\", "/")));
}

export function corpusHash(sources: Source[]): string { return hash(JSON.stringify(sources)); }

export function chunkSource(source: Source, size = config.chunkSize, overlap = config.overlap): Chunk[] {
  if (size <= 0 || overlap < 0 || overlap >= size) throw new Error("Invalid chunk size or overlap.");
  const sections: { heading: string; lines: string[] }[] = [];
  let section = { heading: source.title, lines: [] as string[] };
  let fence = "";
  for (const line of source.text.split("\n")) {
    const marker = line.match(/^\s*(`{3,}|~{3,})/);
    if (marker) {
      if (!fence) fence = marker[1][0];
      else if (marker[1][0] === fence) fence = "";
    }
    const heading = !fence && line.match(/^#{1,6}\s+(.+)$/);
    if (heading) {
      if (section.lines.join("\n").trim()) sections.push(section);
      section = { heading: heading[1], lines: [line] };
    } else section.lines.push(line);
  }
  if (section.lines.join("\n").trim()) sections.push(section);
  const chunks: Chunk[] = [];
  for (const part of sections) {
    const text = part.lines.join("\n").trim();
    let start = 0;
    while (start < text.length) {
      let end = Math.min(start + size, text.length);
      if (end < text.length) {
        const paragraph = text.lastIndexOf("\n\n", end);
        const boundary = paragraph > start + size / 2 ? paragraph : text.lastIndexOf(" ", end);
        if (boundary > start + size / 2) end = boundary;
      }
      const content = text.slice(start, end).trim();
      if (content) chunks.push({ ...source, id: hash(`${source.id}\n${part.heading}\n${content}`),
        sourceId: source.id, section: part.heading, text: content });
      if (end === text.length) break;
      start = Math.max(start + 1, end - overlap);
    }
  }
  return chunks;
}
