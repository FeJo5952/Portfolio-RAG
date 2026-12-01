# Portfolio RAG

A public portfolio website with a recruiter-facing assistant. Next.js and React render the website. Python handles note ingestion, embeddings, hybrid search, answer generation, transcription, and the public API routes. The assistant uses GPT-OSS 120B through Groq and Gemini Embedding 001.

## Setup

Use Node.js 22 or newer and Python 3.12 or newer. Copy `.env.example` to `.env` and add `GROQ_API_KEY` and `GEMINI_API_KEY`. Keep real keys out of Git and never use a `NEXT_PUBLIC_` prefix.

```powershell
npm install
python -m pip install -r requirements.txt
npm run providers:check
npm run index:build
npm run dev
```

Run `vercel dev` to serve the Next.js site and Python functions together locally. `npm run dev` starts Next.js by itself. Review the Markdown files under `knowledge/` before enabling chat. Set `CHAT_ENABLED=true` in `.env` when the notes and index are ready.

The microphone records a short clip and sends it to the Python transcription function, which calls Groq. The transcript appears in the message box so the visitor can review it before sending. The application does not save the audio.

## How the index works

The Markdown notes in `knowledge/` are the approved source collection. Run `npm run index:build` to execute `scripts/build_index.py`. Python reads and chunks the notes, gets Gemini embeddings for changed chunks, and writes a versioned snapshot under `data/index/`. Existing embeddings are reused where possible. Build the index again after any Markdown change.

The deployed assistant uses the index snapshot included in that deployment. A Vercel redeploy does **not** re-embed or ingest notes automatically. The deployment build only runs `scripts/check_index.py`, which checks that the committed index matches the committed notes and settings. Update notes, run `npm run index:build`, review the new snapshot, then commit and push both the notes and index. Vercel's automatic deployment will use that snapshot.

Search combines Gemini vector similarity with BM25 keyword search. Reciprocal rank fusion combines the two rankings. The Python API loads the small versioned index into memory. This is a file-backed vector index, not a hosted ChromaDB service.

## Public notes

The notes are public portfolio material. The Notes page and source links display their Markdown content through the Python `/api/notes` function. Do not put private vault material, personal contact details, credentials, employer records, or anything you do not want visitors to read into `knowledge/`.

The same approved notes are included in the search index. Gemini receives note text when embeddings are built; Groq receives retrieved excerpts while producing answers. Keep the public Markdown and the deployed index in sync.

## Project structure

| Location | Purpose |
| --- | --- |
| `src/app/`, `src/components/` | Next.js pages and the React portfolio/chat interface |
| `api/` | Python serverless routes for chat, status, transcription, and public notes |
| `backend/` | Python settings, Markdown loading, index reading, retrieval, prompt, and provider requests |
| `scripts/` | Python index build/check and provider check |
| `knowledge/` | First-person public notes reviewed for the portfolio |
| `data/index/` | Versioned content and normalized embedding snapshots |
| `review/` | Local embedding cache; ignored by Git and not deployed |

The small Python backend uses `requests` for provider APIs. Settings and `.env` loading use Python's standard library.

## Local commands

```powershell
npm run index:build
npm run index:build -- --keyword-only
npm run index:check
npm run providers:check
npm run build
```

The keyword-only index is an offline preview. It does not contain semantic embeddings or provide hybrid search. Hybrid retrieval uses the configured Gemini API and consumes its quota.

## Vercel

Deploy this project root with Vercel's Next.js framework preset. The root `api/*.py` files are Python Functions; `requirements.txt` installs their small runtime dependencies, and `.python-version` selects Python 3.12. Vercel supports Python Functions and streaming responses alongside the Next.js frontend. The `vercel.json` file includes the versioned index with those functions.

Set the same server-side environment values in the Vercel project settings. Local `.env` values are not uploaded. Keep `INDEX_DIR=./data/index` for deployment. The Vercel build validates the packaged index but does not call Gemini to rebuild it.

The site and API are public and do not require sign-in. Provider rate limits are best-effort per function instance; shared Groq and Gemini account quotas remain the main limit. A free hosting or model tier is subject to the providers' current plan limits.

## Root files and local folders

| Location | Purpose |
| --- | --- |
| `.env` | Local API keys and application settings; ignored by Git |
| `.env.example` | Settings template without real keys |
| `package.json`, `package-lock.json` | Frontend commands and exact dependency versions |
| `requirements.txt`, `.python-version` | Python dependencies and Vercel Python version |
| `next.config.ts`, `tsconfig.json` | Next.js and TypeScript settings |
| `next-env.d.ts` | Generated Next.js type declarations |
| `vercel.json`, `.vercelignore` | Python function packaging and deployment exclusions |
| `.gitignore` | Files Git should not track |
| `.next/`, `tsconfig.tsbuildinfo` | Generated frontend build and type-check caches |
| `node_modules/` | Installed frontend packages |
| `.vercel/` | Local Vercel CLI project link and cache |

Each `data/index/<version>/` folder is one saved search snapshot. `active.json` chooses the current version. Inside a snapshot, `content.json` holds the approved note text, chunks, and metadata; `vectors.f32` holds the Gemini vectors; `manifest.json` records counts, embedding settings, and checksums. Older versions are retained for rollback and are not searched alongside the active version. Never remove the active version without replacing it with a complete rebuilt index.
