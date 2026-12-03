---
title: Personal and Portfolio RAG Assistants
category: project
evidence: work_in_progress
updated: 2026-12-03
---

# Personal and Portfolio RAG Assistants

I have worked on two related retrieval-augmented generation (RAG) assistants. One helps me search my personal Obsidian notes on my computer. The other is this public portfolio assistant, which helps visitors learn about my work. Both retrieve relevant passages before asking a language model to write an answer, but they use different notes and serve different audiences.

## My local Obsidian assistant

My local assistant reads Markdown files from my Obsidian vault and splits them into smaller passages. It uses EmbeddingGemma through Ollama to turn passages into vectors and stores those vectors and their details in ChromaDB. I can use it from a terminal or a Streamlit page.

For search, I combine semantic similarity with BM25 keyword search. Reciprocal rank fusion combines the two ranked result lists. The project also includes optional reranking and a PostgreSQL catalog with a Text-to-SQL path. Llama 3.1 8B generates answers locally. In a small development evaluation, hybrid search retrieved expected notes better than dense-only search, but combining information from several notes remained difficult. Those results apply only to that small evaluation set.

## My public portfolio assistant

I built Ditto so recruiters and other visitors can ask questions about my background, experience, projects, open-source work, and learning. I want it to make my portfolio easier to explore: visitors can ask a question instead of searching through a long page. The assistant helps them understand who I am and what I have worked on. It is live at [portfolio-rag-azure.vercel.app](https://portfolio-rag-azure.vercel.app).

## My role and use of Codex

I defined the product idea, chose what the assistant should help visitors learn, and guided the design through my own feedback and revisions. The Next.js and React frontend was vibe coded with Codex, while I directed and reviewed its design and product choices.

I worked on my original local RAG system and chose the RAG approach and requirements for this public portfolio. The local assistant and this portfolio are separate projects.

## How the portfolio assistant works

I use a Next.js website with a Python backend, GPT-OSS 120B through Groq for answers, and Gemini Embedding 001 for semantic search. I keep a set of public Markdown notes in the project. A Python ingestion script splits the notes into passages, asks Gemini to embed them, and saves the current index in the project's index folder. The application loads that index into memory.

I use scikit-learn's cosine similarity to compare the question embedding with the saved passage embeddings. For keyword search, the index builder prepares a BM25Okapi object with the rank-bm25 library and saves it as bm25.pkl. This keeps the document preparation out of individual chat requests. When a question arrives, the application tokenizes it, gets BM25 scores from the saved object, and combines the keyword and semantic rankings using reciprocal rank fusion.

The application selects up to five passages and sends their text and the question to Groq. The answer cites those passages, and visitors can open the full public notes to read more. My original Markdown files remain in the knowledge folder; the deployed app reads the saved copies in the index. The notes are written in first person so they sound like my own account of my background and work.

The index is packaged with the application, so I do not need a separate ChromaDB or PostgreSQL service for this public project. When I edit the notes, I need to run the ingestion script to build a fresh index and include it in a new deployment. The deployed website does not read new files from my laptop automatically.

The public assistant also supports speech-to-text input through Groq's Whisper API. The browser sends a recording for transcription, then lets the visitor review the text before sending the question. A bounded tool-using agent loop is a possible later improvement; it is not part of the current assistant.

## What I learned

Building these assistants helped me connect document processing, embeddings, keyword search, vector search, API calls, and a user interface. I also learned that answer quality depends on how clearly and completely I write the notes. The local and public systems are separate applications: local Ollama and ChromaDB details and evaluation results describe my personal assistant, not this public portfolio.
