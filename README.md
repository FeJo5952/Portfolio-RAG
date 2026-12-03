# Ditto | Portfolio RAG

Felix John's public portfolio and personal AI assistant. Visitors can ask Ditto about my experience, projects, open-source contributions, skills, interests, contact details, and resume. Portfolio answers are grounded in my public notes and include source links.

**[Open the live app](https://portfolio-rag-azure.vercel.app)** | [About me](https://portfolio-rag-azure.vercel.app/about) | [Public notes](https://portfolio-rag-azure.vercel.app/sources) | [GitHub repository](https://github.com/FeJo5952/Portfolio-RAG)

## Features

- Streamed chat answers, follow-up questions, brief small talk, and suggested questions.
- Markdown tables and citations, with chunks from the same note grouped in the source list.
- Voice transcription with a chance to review the text before sending.
- An About page covering my background, work, contributions, and contact links.
- My resume opens in Google Drive from About or by asking Ditto.
- A retry button for failed answers.

The frontend was vibe coded in Codex using Next.js and React. I defined the product, directed the design, and reviewed it through feedback and revisions. Python handles ingestion, retrieval, provider requests, and API routes. This repository is separate from my local Obsidian RAG project.

## Technology

| Part | Implementation |
| --- | --- |
| Website | Next.js, React, TypeScript, and CSS |
| Backend | Python functions in `api/` and shared code in `backend/` |
| Answers | `openai/gpt-oss-120b` through Groq |
| Embeddings | `gemini-embedding-001` through the Gemini API, 768 dimensions |
| Semantic search | scikit-learn's `cosine_similarity()` |
| Keyword search | A prepared `rank_bm25.BM25Okapi` object |
| Combining rankings | Reciprocal rank fusion (RRF) |
| Voice input | Groq's `whisper-large-v3-turbo` transcription API |
| Hosting | Vercel, with the saved index packaged into the Python functions |

This app loads a file-based index into memory. It does not need a separate ChromaDB or PostgreSQL service. It uses Gemini embeddings; EmbeddingGemma belongs to the separate local project.

## Local setup

Use Node.js 22 or newer and Python 3.12 or newer. `.python-version` selects Python 3.12 for deployment. For a new clone, run these commands in the project root in PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
npm ci
Copy-Item .env.example .env
```

Add your keys to `.env`. If you already have a configured `.env` or virtual environment, use it instead of replacing it. The committed index can be used as it is. Rebuild after changing notes or embedding settings:

```powershell
python scripts/build_index.py
```

Start the full local app:

```powershell
npx vercel dev
```

Follow any first-time Vercel sign-in or project-linking prompts. Open the URL printed by the command, usually `http://localhost:3000`. `npm run dev` starts Next.js by itself; the Python chat, notes, status, and transcription routes need `vercel dev` locally. Installing Python dependencies does not start an API server.

### Environment settings

| Key | Purpose |
| --- | --- |
| `GROQ_API_KEY` | Groq key for answers and transcription |
| `GEMINI_API_KEY` | Gemini key for document and question embeddings |
| `CHAT_MODEL` | Defaults to `openai/gpt-oss-120b` |
| `EMBED_MODEL` | Defaults to `gemini-embedding-001` |
| `CHAT_REASONING_EFFORT` | Defaults to `low` |

Keys stay server-side. `.env` is ignored by Git; `.env.example` is the template. Local scripts read `.env`, and deployed functions use Vercel environment settings. There is no `CHAT_ENABLED` switch. Missing keys or provider failures can still make chat unavailable.

Index location, chunking, retrieval limits, and other application settings are constants in `backend/config.py` rather than environment variables.

## How indexing works

`scripts/build_index.py` reads the original Markdown files in `knowledge/`. It splits notes by headings and then into chunks of up to 1,000 characters, with 150 characters of overlap between adjacent chunks within a section.

The builder requests Gemini embeddings for new or changed chunks and reuses compatible vectors for unchanged chunks. It tokenizes chunk titles, headings, and text, removes the stopwords defined in Python, and prepares a `BM25Okapi` object using all chunks. The saved files are:

| File | Contents |
| --- | --- |
| `index/content.json` | Readable JSON: `sources` contains complete notes; `chunks` contains smaller passages with a link to their source |
| `index/vectors.f32` | Embeddings stored as 32-bit floats; vector positions match chunk positions |
| `index/bm25.pkl` | The prepared BM25 object, including its word-frequency statistics |
| `index/manifest.json` | Version identifier, model settings, note/chunk counts, and file checksums |

Only the current index is kept. There is no `active.json` pointer or local archive; committed versions are available in Git history. `bm25.pkl` is a pickle file: only load the object built by this project, rather than files from an untrusted source.

## How a question is answered

1. The API validates the question and bounds the conversation history.
2. Search text combines the current question with up to three earlier user questions available in that history.
3. Gemini creates a query embedding. Scikit-learn compares it with the chunk vectors using cosine similarity, keeping up to 20 candidates.
4. The search text is tokenized and scored against the saved BM25 object, keeping up to 20 matching candidates. The document statistics are not rebuilt per question.
5. RRF combines the rankings and selects up to five chunks. RRF is a formula, not another model call.
6. Up to 5,000 characters of retrieved context, the conversation, and Ditto's instructions go to Groq. The answer streams back with source references.

The loaded index and BM25 object are cached within each Python process. The Notes page reads the full-note copies in `content.json`; the original Markdown is used by the local builder. Cosine similarity handles vector lengths internally, so the app has no separate normalization call.

History is limited to six previous messages and 2,500 characters, so fewer than three earlier questions may be available for search. Questions have a 1,000-character limit. The app has a best-effort limit of 10 requests per minute per visitor, per Python process; it is not a deployment-wide shared quota.

## Update notes and deploy

1. Edit the original `.md` files in `knowledge/`. Do not manually edit their generated copies in `content.json`.
2. Run `python scripts/build_index.py` or `npm run index:build`.
3. Review and commit the note edits and updated files in `index/`.
4. Push to the production branch, `main`, for the connected Vercel project to deploy the changes.

A redeploy does **not** ingest Markdown or call Gemini to rebuild the index. It uses the index included in the deployment. The build command, `npm run build`, builds Next.js without a separate index or provider check. Remember to rebuild after note changes.

Set the environment values separately in Vercel. Local `.env` files are not uploaded. Changing a local value does not update Vercel; redeploy after changing deployed environment values.

Notes and indexed text are public. Include only information intended for visitors, such as approved professional contact links. Gemini receives text for embeddings; Groq receives retrieved excerpts for answers and recordings for transcription. The transcript is shown for review before sending, and the app does not save audio recordings.

## Commands

| Command | Purpose |
| --- | --- |
| `python scripts/build_index.py` | Update embeddings and prepare the BM25 index |
| `npm run index:build` | Run the same Python builder through npm |
| `npx vercel dev` | Run Next.js and the Python API functions locally |
| `npm run dev` | Run Next.js only |
| `npm run typecheck` | Check TypeScript types |
| `npm run build` | Create the production Next.js build |
| `npm start` | Serve that Next.js build; Python routes still need Vercel |

`python scripts/build_index.py --keyword-only` creates an offline keyword-only index and replaces the current index, removing `vectors.f32`. Notes pages can use it, but chat needs a Gemini index. Run the normal builder again before deploying chat. The old `check_index.py` and `check_providers.py` scripts have been removed.

## Directory and root file guide

| Folder | Purpose |
| --- | --- |
| `src/app/`, `src/components/`, `src/lib/` | Website pages, components, styles, imported images, and frontend helpers |
| `api/` | Python chat, status, notes, and transcription routes |
| `backend/` | Settings, Markdown parsing, retrieval, provider calls, and HTTP helpers |
| `scripts/` | Index-building entry point |
| `knowledge/` | Original public Markdown notes |
| `index/` | Saved index included in deployments |

Most root files configure the frontend, Python, or Vercel. Keeping them at the root lets the tools find them without extra configuration.

| Root file | Purpose |
| --- | --- |
| `README.md` | Project overview, setup, indexing, deployment, and this file guide |
| `.env.example` | Shareable settings template without real keys |
| `.gitignore` | Files Git should ignore |
| `.python-version` | Selects the deployment's Python interpreter version |
| `.vercelignore` | Excludes local files from Vercel uploads |
| `package.json` | Frontend dependencies and npm commands |
| `package-lock.json` | Locks the frontend dependency tree for reproducible installs; required by `npm ci` |
| `requirements.txt` | Python dependencies installed for API functions |
| `next.config.ts` | Next.js settings, security headers, and file-tracing exclusions |
| `tsconfig.json` | TypeScript compiler settings and import aliases |
| `next-env.d.ts` | Next.js-generated type declarations; keep it and let Next.js manage it |
| `vercel.json` | Python function duration and packaging, including `index/**` |

Local items include `.env`, `.venv/` or `venv/`, `node_modules/`, `.next/`, `.vercel/`, `.local/`, and `tsconfig.tsbuildinfo`. These contain settings, installed dependencies, or caches rather than application source. Keep the working environment while developing; generated caches and installed dependencies can be recreated when needed.

## Local troubleshooting

On Windows, `vercel dev` can need Developer Mode to create dependency symlinks. A Python startup failure is separate from a successfully loaded Next.js page; check `/api/status` as well as the home page.

Previously observed local issues include Vercel invoking `uv.exe` incorrectly from a path containing spaces, Windows Application Control blocking a generated Python executable, and `DEV_BUILDER_RESULT_HAS_MAXDURATION` in the local Python builder. Check the local toolchain or Windows logs for those errors. A successful Next.js build alone does not verify the Python API.
