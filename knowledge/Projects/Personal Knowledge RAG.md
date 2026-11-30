---
title: Local personal knowledge RAG project
category: project
evidence: implemented_project
updated: 2026-11-30
---

# Personal Knowledge RAG

## Problem and implementation

A local question-answering application over an Obsidian Markdown vault. It reads notes, splits them into overlapping chunks, uses EmbeddingGemma through Ollama to create vectors, and stores vectors, text, and source metadata in ChromaDB. A terminal interface and Streamlit UI expose the pipeline.

Retrieval supports dense similarity search, BM25 keyword search, hybrid search using Reciprocal Rank Fusion, and optional cross-encoder reranking. The default hybrid pipeline merges 20 candidates from each retrieval method and passes a smaller set of chunks to a local Llama 3.1 8B generator. Source notes, SQL results where relevant, and step timings are displayed.

## Structured queries

An optional PostgreSQL catalog extracts courses, notes, checkbox tasks, and frontmatter. An LLM routes questions to notes, SQL, or both. Text-to-SQL runs over views using a read-only role, timeout, row cap, and statement checks, with one correction attempt after an execution error. This catalog serves vault counts and filtering, rather than storing the full note bodies.

## Recorded evaluation

The October 2026 notes evaluation used 20 questions: 16 answerable and four unanswerable. Dense retrieval had Hit@1 0.69 and Hit@5 0.94; hybrid had Hit@1 0.81 and Hit@5 1.00. An LLM judge's overall answer score increased from 0.68 to 0.80, while the four multi-note questions scored 0.50 with hybrid.

A 4 November 2026 SQL/router evaluation used 40 questions: 20 notes questions, 15 SQL questions, and five requiring both. Routing accuracy was 0.70. Generated queries executed successfully on all 20 SQL/both questions, but execution-result accuracy was 0.60. These are separate component measurements, not full-pipeline answer accuracy.

The small development sets were used for iteration. They do not establish general benchmark performance. Rerankers did not improve on plain hybrid in the saved comparisons.

## Lessons and limitations

Keyword matching helps with rare exact identifiers that embeddings can miss. Removing stopwords improved BM25. Good source retrieval does not guarantee correct numerical comparison or synthesis. Chat history is displayed by the local UI but is not supplied to its generation calls. The local project does not yet implement the planned tool-using agent loop.
