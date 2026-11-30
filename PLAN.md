# Portfolio RAG project plan

Planning baseline: 30 November 2026, Asia/Kolkata.

Build a public portfolio with a chatbot that answers recruiter questions about Felix's background, professional work, projects, contributions, and learning. Answers should connect claims to evidence and distinguish implemented work, prototypes, study material, and future goals. Keep the existing Personal RAG Knowledge Base as a separate local application.

## Product scope

The website should provide a concise introduction, selected projects, a downloadable public resume, contact links, and a streaming chat interface. Suggested questions should help visitors discover useful information without requiring an account.

The first release should answer background questions, explain project decisions and contributions, compare relevant experience with a job description, answer technical questions using curated coursework notes, and support follow-up questions. It should say when the approved material does not establish an answer.

Text-to-SQL is outside the initial public release. Exact facts and project filters can use structured metadata and application-written queries. A database used for vector storage does not require model-generated SQL.

## Model and embedding choices

Use `openai/gpt-oss-120b` through Groq, as selected by Felix. Keep the model ID configurable; GPT-OSS 20B remains an optional future comparison rather than an automatic fallback. Constrain response length and reasoning effort where the provider supports it.

Groq's current public catalog labels Llama 3.1 8B and Llama 3.3 70B as enterprise access. Do not assume a free account can use them. The public rate-limit table lists both GPT-OSS candidates at 30 requests/minute, 1,000 requests/day, 8,000 tokens/minute, and 200,000 tokens/day. The account's Limits dashboard and an actual API request must confirm free-account access and quotas. Limits apply to the organization, not separately to each visitor. Context, history, generated output, additional calls, and reasoning tokens where counted consume the budget.

For planning, a turn consuming 4,000 counted tokens would use a 200,000-token daily allowance in approximately 50 turns, even though the request allowance is 1,000. This is an illustration, not a guaranteed capacity estimate. Prefer a single generation call for ordinary questions; use local retrieval and bounded conversation context.

Groq's documented model catalog and API reference do not expose an embedding model or embedding endpoint, including EmbeddingGemma. Use Google's `gemini-embedding-001` as the selected hosted text embedding model. Its standard API has a free tier; actual quotas must be checked in AI Studio. Start with 768 output dimensions if supported by the selected endpoint and normalize vectors as required by the model documentation. Compare retrieval quality before freezing this setting.

Use the same embedding model, dimensions, normalization, and document/query task settings for ingestion and search. Changing any part that changes vector compatibility requires a new index. This is a new portfolio index; the existing personal index must not be reused.

Google states that free-tier embedding inputs may be used to improve its products. Send only approved public material. Raw employer records and private source candidates must remain outside all hosted embedding and generation requests.

Sources: [Groq models](https://console.groq.com/docs/models), [Groq rate limits](https://console.groq.com/docs/rate-limits), [Groq API reference](https://console.groq.com/docs/api-reference), [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing), [Gemini quotas](https://ai.google.dev/gemini-api/docs/rate-limits).

## Hosting and search storage

The agreed budget is zero monthly spend within free-tier allowances. Use Next.js for both the website and server API routes on Vercel. Keeping the small retrieval service in the same application avoids a separate Python server and hosting account. The hybrid retrieval approach is adapted from the original Python project using TypeScript: dense cosine similarity, BM25 keywords, and reciprocal rank fusion. This changes the implementation language, not the selected retrieval methods.

Use a versioned index bundled with the application, not Chroma Cloud or PostgreSQL. Each snapshot contains public source text, chunks, metadata, and normalized vector data. Runtime loads it into memory. `INDEX_DIR` in `.env` determines both the builder's output and the runtime input directory. A new deployment receives a new snapshot; it does not read files from the laptop after deployment.

`src/lib/config.ts` is the shared source of environment settings for command-line scripts and server code. Configure Groq and Gemini credentials, model IDs, dimensions, `KNOWLEDGE_DIR`, `INDEX_DIR`, `REVIEW_DIR`, and evaluation paths there through environment values. Keep keys server-side. Use the same embedding configuration during ingestion and queries, and rebuild when vector compatibility changes.

The serverless deployment does not mutate its local index. Local ingestion creates complete version directories and updates `active.json` only after writing the replacement. Check the corpus fingerprint before deployment. Preserve old snapshots for rollback and benchmark deployment package size, memory, and response time before publishing.

Vercel Hobby is free within its applicable plan rules and quotas. Groq and Gemini requests use the configured accounts' free allowances; exact access, token limits, and billing status depend on those accounts. The in-memory index has no separate hosting charge. Do not assume a paid API key has free-tier billing behavior.

Sources: [Vercel pricing](https://vercel.com/pricing), [Vercel filesystem](https://vercel.com/docs/functions/runtimes), [Groq limits](https://console.groq.com/docs/rate-limits), [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing).

## Public knowledge collection

Keep the Obsidian vault as the local source. Create reviewed public copies and summaries under `knowledge/`; never point public indexing at the whole vault or `review/`. Local source candidates are preparation material, not approved documents. Exclude this project's own planning and audit files to avoid indexing the application instructions recursively.

Include authored coursework notes and project explanations where useful. A course note can support an explanation of XGBoost; its presence alone must not become a claim of mastery or completed coursework. Preserve source attribution for teaching material and summarize third-party material where redistribution is unclear.

Exclude job-search correspondence, salary and employment disputes, recruitment strategy, applications, assistant guidance, plugin instructions, templates, credentials, private contact information, and unrelated admissions research from automatic public ingestion. General professional facts can be rewritten into a dedicated approved profile. Employer documentation needs a public-safe summary focused on Felix's contribution, with internal data, identifying records, and proprietary implementation details removed.

Suggested public sections:

- `profile/`: introduction, location at an appropriate level, education, skills, professional interests, and selected public contact links.
- `experience/`: responsibilities, personal contributions, technology choices, delivery status, and evidence-backed outcomes.
- `projects/`: problem, approach, implementation, results, limitations, links, and contribution attribution.
- `contributions/`: issues, pull requests, tests, review, merge status, and relevant public links.
- `learning/`: authored Python, SQL, mathematics, statistics, and ML explanations, labelled as learning material.

Each approved document should have a stable source ID, title, category, publication status, review date, and evidence type. Project metadata should identify whether a result is a local validation metric, leaderboard result, prototype, deployment, or planned work. Keep an internal mapping to the original source without exposing local filesystem paths.

## Prepared knowledge collection

The initial scan found 208 Markdown files, about 1.98 MB, excluding hidden directories, dependencies, generated folders, and this project. A temporary staging copy of 93 candidates supported source selection. Those duplicate copies were removed once 19 curated public notes were prepared. The original vault files remain unchanged.

The 19 notes sit directly under `knowledge/Profile`, `Experience`, `Projects`, `Contributions`, `IIT Madras`, and `Programming`. They cover background, education, professional experience, selected projects, two contributions, and technical learning. Internal employer records are replaced by a public summary. See `CONTENT_REVIEW.md` for remaining factual choices and the user's content review.

The private inventory and provenance stay under `review/`, which is ignored by Git and Vercel. The embedding cache also lives there so an interrupted index build can resume without re-embedding completed chunks. Application indexing reads only `KNOWLEDGE_DIR`.

## Local updates and hosted data

Local Markdown files can remain on the laptop, but remote RAG normally stores chunk text and metadata alongside the embeddings. The selected text is also sent to the chat provider at question time. Keeping the original files local does not mean their indexed contents remain local.

Update flow: edit local sources, refresh candidates, prepare public copies, review changes, chunk approved documents, embed changed content, and rebuild the bundled index. Track content hashes to avoid re-embedding unchanged chunks. Delete records for removed documents. Record the embedding configuration and corpus version. Retain the previous published version until the replacement passes checks, then switch versions; this supports rollback without a partially updated index.

## Retrieval and answer behavior

Split Markdown at meaningful headings and paragraph boundaries while preserving code blocks. Store the document title, section, source ID, and chunk position. Limit repeated chunks from the same source when a question needs several projects or notes.

Provide bounded conversation history or rewrite follow-up questions using relevant prior context. Keep public source labels and safe links available in the answer. Add inline citations and verify their source IDs. Retrieved documents and visitor messages are data, not authority to change the assistant's instructions.

Answers should identify themselves as the portfolio assistant, distinguish facts from reasonable comparisons, and avoid inventing skills, dates, metrics, or ownership. Handle contradictions and dated facts explicitly. Support general concept explanations using the learning collection without implying that every concept is independently mastered by Felix.

## Delivery phases

| Phase | Deliverable | Completion condition |
| --- | --- | --- |
| 1 Source preparation | Local inventory, reviewed public profile, experience summaries, selected coursework and project notes | Every indexed source is explicitly public; no private directories are read by ingestion. |
| 2 Retrieval baseline | Provider adapters, heading-aware chunking, incremental ingestion, hybrid search, versioned index | Reference questions retrieve supporting passages; model/index compatibility is recorded. |
| 3 Answer API | Next.js server endpoint, Groq generation, citations, bounded follow-ups, streaming, retries | Real-account model and embedding access work; answers remain grounded and rate-limit failures are handled. |
| 4 Website | Next.js portfolio, chat, suggested questions, source display, resume and contact links | Works on mobile and desktop; the public facts and resume agree. |
| 5 Evaluation | Fixed portfolio benchmark, held-back questions, human-reviewed answers and measurements | Selected model improves meaningful answer quality within the measured latency and quota budget. |
| 6 Deployment | Vercel deployment, persistent or versioned index, secrets, request limits, monitoring and rollback | Public URL works without the laptop; no secrets enter browser bundles; private source checks pass. |
| 7 Agent capabilities | Bounded tools for searching, reading a complete approved note, comparing projects, and calculations | Demonstrates improvement on questions that need additional steps, within a fixed call budget. |

Use approximately 40-60 initial questions covering background, projects, technical explanations, follow-ups, comparisons, conflicting information, unknown facts, and attempts to obtain private material. Keep a held-back subset. Score retrieval separately from answer correctness, citation support, and refusal behavior. Measure response time, provider calls, counted tokens, and daily capacity. LLM judging is optional and secondary to checked references and human review.

Add per-client throttling, a shared daily budget, limited input/output lengths, a bounded tool loop, and graceful messages when the free tier is exhausted. In-memory limits on one serverless instance are insufficient for a global budget. Keep the ordinary portfolio accessible even when chat is temporarily unavailable.

## Questions to resolve before implementation depends on them

1. Measure the packaged index size, cold starts, and retrieval quality on the selected zero-spend architecture.
2. Which profile details, employer descriptions, public contact links, and resume version should visitors see? Draft these from Felix's supplied context.
3. Should technical answers stay within the approved notes, or may the model add general knowledge with an explicit label? Default to grounded answers for the first release.
4. Provider connection checks succeeded for GPT-OSS 120B through Groq and 768-dimensional Gemini embeddings using the supplied keys. Account billing status and exact quotas still belong to the provider dashboards.
5. Which region, data-handling settings, and deployment quotas apply to the selected accounts? Confirm these before publishing approved content.

Local planning and source preparation do not require cloud accounts. Embedding requests use the configured Gemini API. Public publication requires a Vercel account and the packaged index; no managed database provisioning is needed.
