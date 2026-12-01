---
title: Local and portfolio retrieval augmented generation systems
category: project
evidence: work_in_progress
updated: 2026-11-30
---

# Retrieval augmented generation projects

Felix has built two related retrieval augmented generation systems. The first is a local personal knowledge assistant over an Obsidian vault. The second is this public recruiter-facing portfolio assistant. They share the idea of grounded answers with source notes but serve different audiences and use different deployment architectures.

## Local personal knowledge assistant

The local application reads Obsidian Markdown, chunks notes, embeds them using EmbeddingGemma through Ollama, and stores vectors and metadata in ChromaDB. It offers a terminal interface and Streamlit UI. Dense retrieval and BM25 are combined with reciprocal rank fusion; optional reranking and a PostgreSQL catalog/Text-to-SQL path are also documented. Llama 3.1 8B generates local answers. A small development evaluation recorded better retrieval scores for hybrid search than dense-only retrieval, while multi-note synthesis remained a weakness. Detailed architecture, metrics, and limitations are in this note's companion section below.

## Public portfolio assistant

The public application uses Next.js, GPT-OSS 120B through Groq for answers, and Gemini embeddings. It stores a versioned index of approved public document chunks, metadata, and vectors; the backend loads that index into memory. There is no separate ChromaDB or PostgreSQL service in this design. Hybrid retrieval combines cosine similarity and BM25 using reciprocal rank fusion.

The knowledge collection is curated for public use: professional background, experience summaries, project descriptions, contributions, and selected technical learning notes. Raw private vault material is not an ingestion source for the deployed application.

The portfolio assistant is deployed as a website. A bounded tool-using agent loop remains deferred. The public interface also supports speech-to-text dictation through Groq's Whisper API; recorded audio is transcribed for the visitor's current question.

The local system and public assistant are separate implementations. Local Ollama/ChromaDB details and their recorded evaluation figures apply only to the personal knowledge assistant, not to the public portfolio app.
