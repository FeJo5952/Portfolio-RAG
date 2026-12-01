# Portfolio RAG project plan

Planning update: 1 December 2026.

## Goal

Build a public portfolio that lets recruiters and other visitors learn about Felix by asking questions. The notes are public and written in simple first person. The assistant should keep answers tied to those notes, distinguish coursework, experiments, deployed work, and goals, and say when the notes do not establish an answer.

The existing Personal RAG Knowledge Base stays a separate local application.

## Application shape

- **Frontend:** Next.js and React. Keep its code focused on pages, layout, and browser interactions.
- **Backend:** Python. Python scripts read and chunk notes, call Gemini for embeddings, build the local index, run retrieval, call Groq for answers and transcription, and provide the `/api` functions.
- **Hosting:** Vercel serves the Next.js frontend and Python functions from this project. The Vercel Python runtime supports functions under the root `api/` folder.
- **Search data:** A versioned index lives in `data/index/`. The Python backend loads it in memory. No external vector database is needed for the current collection.
- **Providers:** GPT-OSS 120B through Groq for answers and transcription; Gemini Embedding 001 for document and query vectors.

## How search and updates work

Retrieval uses cosine similarity over Gemini vectors and BM25 keyword ranking, combined with reciprocal rank fusion. Indexing and question-time search use the same embedding model and dimensions.

The Markdown files in `knowledge/` are the approved public collection. Run `npm run index:build` to run the Python ingestion script. It embeds new or changed chunks, reuses cached vectors when possible, and writes an immutable index snapshot. Commit and push the notes and matching index together. Vercel redeploys the snapshot but does not run ingestion or make embedding calls. The build checks that the packaged notes, index, and settings match.

The notes and source pages are public. Do not add private material to `knowledge/`. Model providers receive note text during embedding and retrieved excerpts during answer generation.

## Models and free allowances

Groq is used for `openai/gpt-oss-120b`; Google AI Studio is used for `gemini-embedding-001`. Keep both model IDs and API settings configurable through server-side environment variables. Check the account dashboards and provider documentation for current free-tier quotas; they can change and are shared across visitors.

## Knowledge collection

Keep reviewed first-person Markdown files under `knowledge/`, organized by Profile, Experience, Projects, Contributions, IIT Madras, and Programming. Each note should explain what I did, why I chose that work when known, how I approached it, and the result or limitation. Use plain language and preserve technical detail where it helps explain the work.

Do not claim that a learning note proves mastery. Clearly label the IIT Madras workspace-rental project as coursework, the YOLO work as an experiment that was not deployed, and the Parentof XGBoost recommender as deployed and qualitatively evaluated against coaches' expectations. Do not invent repository links, metrics, responsibilities, dates, or outcomes.

## Evaluation and later work

Use `eval/questions.jsonl` to check whether retrieval returns expected notes. Generated answers should be reviewed against their required facts; retrieval scores alone do not establish answer correctness. The evaluation commands and index tooling are Python scripts.

Keep an agent or tool loop out of the first release. Consider it after the public notes, answer grounding, retrieval quality, and deployment have been reviewed.
