---
title: Recruiter facing portfolio RAG
category: project
evidence: work_in_progress
updated: 2026-11-30
---

# Recruiter-facing portfolio RAG

This project adapts the idea of Felix's local Obsidian RAG into a public professional portfolio. The chosen interface is Next.js, with GPT-OSS 120B through Groq for answers and Google's Gemini embedding API for semantic representations.

The planned storage is a versioned index of public document chunks, metadata, and vectors. The backend loads that index into memory. There is no separate ChromaDB or PostgreSQL service in this design. Hybrid retrieval combines cosine similarity and BM25 keyword ranking using Reciprocal Rank Fusion.

The knowledge collection is curated for public use: professional background, experience summaries, project descriptions, contributions, and selected technical learning notes. Raw private vault material is not an ingestion source for the deployed application.

This project is under development. Hosting, live provider access, evaluation results, and operational readiness should be described according to actual verified state rather than assumed from the architecture. A bounded tool-using agent loop is deferred until after the initial deployment.
