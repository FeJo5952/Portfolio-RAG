import { loadEnvConfig } from "@next/env";
import path from "node:path";

// Next.js and the command-line scripts use the same .env and path rules.
loadEnvConfig(process.cwd());
const integer = (name: string, fallback: number, min = 1, max = 1_000_000) => {
  const value = Number(process.env[name] ?? fallback);
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new Error(`${name} must be an integer from ${min} to ${max}.`);
  }
  return value;
};
// Runtime paths come from .env. next.config.ts explicitly traces INDEX_DIR;
// prevent the bundler from treating this configurable path as the whole vault.
const directory = (name: string, fallback: string) => path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env[name] || fallback);

export const config = {
  groqKey: process.env.GROQ_API_KEY || "",
  groqUrl: process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1",
  chatModel: process.env.CHAT_MODEL || "openai/gpt-oss-120b",
  transcriptionModel: process.env.TRANSCRIPTION_MODEL || "whisper-large-v3-turbo",
  reasoningEffort: process.env.CHAT_REASONING_EFFORT || "low",
  geminiKey: process.env.GEMINI_API_KEY || "",
  geminiUrl: process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta",
  embedModel: process.env.EMBED_MODEL || "gemini-embedding-001",
  dimensions: integer("EMBED_DIMENSIONS", 768, 128, 3072),
  knowledgeDir: directory("KNOWLEDGE_DIR", "./knowledge"),
  indexDir: directory("INDEX_DIR", "./data/index"),
  reviewDir: directory("REVIEW_DIR", "./review"),
  evalFile: directory("EVAL_FILE", "./eval/questions.jsonl"),
  evalOutputDir: directory("EVAL_OUTPUT_DIR", "./eval/results"),
  chunkSize: integer("CHUNK_SIZE", 1200, 200, 6000),
  overlap: integer("CHUNK_OVERLAP", 150, 0, 1000),
  topK: integer("TOP_K", 5, 1, 10),
  candidates: integer("RETRIEVAL_CANDIDATES", 20, 1, 100),
  rrfK: integer("RRF_K", 60, 1, 200),
  contextChars: integer("MAX_CONTEXT_CHARS", 6500, 1000, 16000),
  embedDelayMs: integer("EMBED_REQUEST_DELAY_MS", 1200, 0, 60000),
  questionChars: integer("MAX_QUESTION_CHARS", 1200, 100, 4000),
  historyMessages: integer("MAX_HISTORY_MESSAGES", 6, 0, 12),
  historyChars: integer("MAX_HISTORY_CHARS", 2500, 0, 8000),
  completionTokens: integer("MAX_COMPLETION_TOKENS", 1200, 100, 3000),
  timeoutMs: integer("PROVIDER_TIMEOUT_MS", 45000, 1000, 120000),
  requestsPerMinute: integer("REQUESTS_PER_MINUTE", 4, 1, 30),
  chatEnabled: process.env.CHAT_ENABLED === "true",
};
if (config.overlap >= config.chunkSize) throw new Error("CHUNK_OVERLAP must be smaller than CHUNK_SIZE.");
if (!["low", "medium", "high"].includes(config.reasoningEffort)) throw new Error("Unsupported CHAT_REASONING_EFFORT.");
