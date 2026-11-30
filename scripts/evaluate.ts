import fs from "node:fs";
import path from "node:path";
import { config } from "../src/lib/config";
import { citationNumbers } from "../src/lib/citations";
import { buildContext } from "../src/lib/chat";
import { loadIndex } from "../src/lib/index-store";
import { embed, generateStream, parseEvents } from "../src/lib/providers";
import { hybridSearch, keywordSearch } from "../src/lib/retrieval";

type Question = { question: string; sources: string[]; type: string; required_facts?: string[] };
async function main() {
  const answers = process.argv.includes("--answers");
  const keywordOnly = process.argv.includes("--keyword-only");
  const max = process.argv.find((arg) => arg.startsWith("--limit="))?.split("=")[1];
  const questions: Question[] = fs.readFileSync(config.evalFile, "utf8").split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line));
  const index = loadIndex();
  if (!keywordOnly && !index.manifest.embedding) throw new Error("Build the Gemini index first, or explicitly use --keyword-only.");
  const rows = [];
  for (const question of questions.slice(0, max ? Number(max) : undefined)) {
    const start = performance.now();
    const hits = keywordOnly ? keywordSearch(index, question.question, config.topK)
      : hybridSearch(index, question.question, await embed(question.question, "RETRIEVAL_QUERY"));
    const expected = new Set(question.sources);
    const rank = hits.findIndex((hit) => expected.has(hit.chunk.path));
    const found = new Set(hits.map((hit) => hit.chunk.path));
    let answer: string | undefined;
    let usage: unknown;
    let invalidCitations: number | undefined;
    if (answers) {
      const context = buildContext(hits);
      const response = await generateStream([{ role: "user", content: question.question }], context.system);
      answer = "";
      for await (const packet of parseEvents(response.body!)) {
        answer += (packet.choices as { delta?: { content?: string } }[] | undefined)?.[0]?.delta?.content || "";
        if (packet.usage) usage = packet.usage;
      }
      invalidCitations = citationNumbers(answer).filter((number) => number < 1 || number > context.sources.length).length;
    }
    rows.push({ ...question, retrieved: hits.map((hit) => hit.chunk.path),
      ...(expected.size ? { hit1: Number(rank === 0), hitK: Number(rank >= 0), reciprocalRank: rank < 0 ? 0 : 1 / (rank + 1), allSources: Number([...expected].every((s) => found.has(s))) } : {}),
      answer, usage, invalidCitations, milliseconds: Math.round(performance.now() - start) });
    console.log(`[${rows.length}] ${question.type}: ${question.question}`);
    if (!keywordOnly) await new Promise((resolve) => setTimeout(resolve, answers ? 30000 : config.embedDelayMs));
  }
  const scored = rows.filter((row) => "hit1" in row);
  const average = (key: "hit1" | "hitK" | "reciprocalRank" | "allSources") => scored.reduce((sum, row) => sum + (row[key] || 0), 0) / (scored.length || 1);
  const report = { date: new Date().toISOString(), mode: keywordOnly ? "keyword-only" : "hybrid", answersGenerated: answers,
    index: index.manifest.version, questions: rows.length, scoredQuestions: scored.length,
    hit1: average("hit1"), hitK: average("hitK"), mrr: average("reciprocalRank"), allSources: average("allSources"),
    note: "Retrieval scores use expected source files. Answer correctness needs human review against required_facts; citation IDs do not prove factual support.", rows };
  fs.mkdirSync(config.evalOutputDir, { recursive: true });
  const filename = path.join(config.evalOutputDir, `${new Date().toISOString().replaceAll(":", "-")}.json`);
  fs.writeFileSync(filename, JSON.stringify(report, null, 2) + "\n");
  console.log(JSON.stringify({ ...report, rows: undefined }, null, 2));
  console.log(`Saved ${filename}`);
}
main().catch((error) => { console.error(error instanceof Error ? error.message : "Evaluation failed."); process.exitCode = 1; });
