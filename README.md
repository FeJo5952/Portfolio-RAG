# Portfolio RAG

A Next.js portfolio and assistant answering questions from curated professional, project, contribution, and learning notes. It uses GPT-OSS 120B through Groq, Gemini embeddings, and cosine similarity + BM25 merged with reciprocal rank fusion. The original Personal RAG Knowledge Base remains a separate application.

## Setup

Use Node.js 22 or newer. Copy `.env.example` to `.env` if `.env` does not exist, then set `GROQ_API_KEY` and `GEMINI_API_KEY`. Never commit the populated `.env`. The model and all data paths are configured centrally through `.env`; scripts and server routes use `src/lib/config.ts`.

```powershell
npm install
npm run providers:check
npm run index:build
npm run dev
```

Review `knowledge/` before enabling generated chat. Set `CHAT_ENABLED=true` in `.env` and restart the server when ready. With `CHAT_ENABLED=false`, the application clearly provides keyword search and source reading only. This is useful for reviewing the content without generating answers.

Voice input uses the same server-side Groq key with `TRANSCRIPTION_MODEL=whisper-large-v3-turbo` (the default). Press the microphone, allow access, speak, then stop. The microphone icon's border responds to input volume and stays still during quiet. The transcript appears in the composer for review before Send. Recording stops at one minute; uploads are capped at 3 MB. Audio is sent to Groq for transcription, is not saved by this application, and consumes the speech model's allowance separately from chat. HTTPS or localhost and a browser supporting microphone recording are required. Typing remains available if permission, browser support, or quotas prevent dictation.

Home includes subtle decorative edge flickers; the reduced-motion preference disables animation. The header and browser tab use the original Facet emblem (option E, selected by Felix). The six SVG design directions remain available at `/emblem-options.svg` as a reference.

Without API keys, `npm run index:build -- --keyword-only` builds an explicit keyword-only preview. It does not produce semantic embeddings or claim to be hybrid search.

## Files and data

| Location | Purpose |
| --- | --- |
| `knowledge/` | Curated notes, directly organized into Profile, Experience, Projects, Contributions, IIT Madras, and Programming. |
| `data/index/` | Versioned index snapshots and `active.json`, unless `INDEX_DIR` selects another location. |
| `src/lib/config.ts` | Shared environment settings and project-relative path resolution. |
| `src/lib/` | Corpus loading, indexing, BM25/cosine/RRF retrieval, provider requests, and answer context. |
| `src/app/` | Next.js pages and server API routes. |
| `scripts/` | Provider checks, local index builds, index validation, and evaluation. |
| `eval/questions.jsonl` | Reference questions and expected source files, with answer-review rubrics. |
| `review/` | Ignored source inventory, provenance, and embedding cache; never deployed. |

The index is a small file-backed vector search index, not a ChromaDB server. A snapshot contains the public source text, chunks, metadata, and normalized Float32 vectors. The backend loads it into memory and searches it. `INDEX_DIR` controls where builders write and runtime code reads. No vector database service or hosting bill is needed.

Building happens locally. A deployed Vercel application uses the snapshot included in its deployment, not a live connection to the laptop. Edit notes locally, run `npm run index:build`, test, and redeploy. Unchanged chunks reuse embeddings; removed notes disappear from the new snapshot. Keep prior snapshots for rollback. Do not put the index under Next.js `public/`, which would expose a bulk download.

The raw vault stays local. Public note contents are represented in the deployed index and retrieved excerpts are sent to Groq. Gemini receives approved note text during indexing and questions at query time. This is a hosted RAG application, not an offline/private model deployment.

## Verification and evaluation

```powershell
npm run typecheck
npm test
npm run index:check
npm run build
npm run eval -- --keyword-only
npm run eval -- --limit=5
npm run eval:answers -- --limit=3
```

Hybrid evaluation uses the Gemini API. Answer evaluation also uses Groq and is deliberately paced to reduce pressure on free-tier quotas. Results are written to `EVAL_OUTPUT_DIR`, which is ignored by Git and Vercel. Retrieval scores measure expected source files. Review answers against `required_facts`; an existing citation label is not proof that the claim is supported. Unknown/private questions are reviewed for appropriate refusal instead of source-retrieval metrics.

## Vercel deployment

Deploy this folder as the project root, using the Next.js framework preset. Use `npm run build` as the build command. The production build verifies that the packaged index matches the knowledge collection and configured embedding settings. Next.js file tracing includes the configured index directory.

Set the same environment values in Vercel's server-side environment settings, including both API keys, model names, dimensions, paths, and `CHAT_ENABLED`. Local `.env` credentials are not uploaded. Keep `INDEX_DIR` relative and inside this project for deployment; an absolute laptop path will not exist on Vercel. The default `./data/index` works on both machines.

Use the account's Hobby/free plan, free API tiers, and the default Vercel subdomain to target zero recurring spend within allowances. A paid API project or optional paid hosting feature can incur charges; model calls are not made free simply by naming this application free. The server handles provider rate-limit errors without switching to a paid service.

The IP limiter is best effort per server instance, not a distributed global budget. Provider free-tier organization limits remain the effective shared cap. Avoid publishing paid API keys without additional organization-level spend controls. Chat can become unavailable when quotas are exhausted while portfolio pages remain accessible.

Agent/tool loops are explicitly deferred until after the initial deployment. See [PLAN.md](PLAN.md) for the agreed milestones.
