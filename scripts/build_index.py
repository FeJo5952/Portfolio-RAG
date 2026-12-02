"""Build a local search index from the approved Markdown notes."""

import argparse
import json
import os
import pickle
import struct
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from backend import config
from backend.index import STOPWORDS, TOKEN_PATTERN, build_keyword_index, load_index
from backend.knowledge import all_chunks, corpus_hash, read_notes, sha256
from backend.providers import ProviderError, embed


def compact_json(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--keyword-only", action="store_true", help="build an offline keyword-only preview")
    args = parser.parse_args()

    notes = read_notes()
    chunks = all_chunks(notes)
    embedding = None if args.keyword_only else {
        "model": config.EMBED_MODEL,
        "dimensions": config.EMBED_DIMENSIONS,
        "documentTask": "RETRIEVAL_DOCUMENT",
        "queryTask": "RETRIEVAL_QUERY",
    }
    corpus = corpus_hash(notes)
    version_bits = compact_json({"corpus": corpus, "embedding": embedding, "size": config.CHUNK_SIZE, "overlap": config.CHUNK_OVERLAP, "stopwords": sorted(STOPWORDS), "tokenPattern": TOKEN_PATTERN, "keywordModel": "rank-bm25-0.2.2"})
    suffix = "keyword" if args.keyword_only else "gemini"
    version = sha256(version_bits.encode())[:16] + "-" + suffix

    cache = {}  # Reuse unchanged vectors from the current index.
    try:
        previous = load_index()
        previous_embedding = previous["manifest"]["embedding"]
        # Older indexes normalized vectors, which cosine similarity also accepts.
        if previous_embedding:
            previous_embedding = {key: value for key, value in previous_embedding.items() if key != "normalized"}
        if previous_embedding == embedding and embedding:
            for row, chunk in enumerate(previous["chunks"]):
                cache[chunk["id"]] = previous["vectors"][row]
    except Exception:
        pass

    vectors = []
    reused = 0
    if embedding:
        if not config.GEMINI_KEY:
            raise ValueError("Add GEMINI_API_KEY to .env first.")
        for position, chunk in enumerate(chunks, start=1):
            saved = cache.get(chunk["id"])
            if isinstance(saved, list) and len(saved) == config.EMBED_DIMENSIONS:
                vector = saved
                reused += 1
            else:
                for attempt in range(3):
                    try:
                        vector = embed(chunk["text"], "RETRIEVAL_DOCUMENT", f"{chunk['title']}: {chunk['section']}")
                        break
                    except ProviderError as error:
                        if error.status != 429 or attempt == 2:
                            raise
                        print("Gemini limit reached; waiting before retrying.")
                        time.sleep(15 * (attempt + 1))
                cache[chunk["id"]] = vector
            vectors.append(vector)
            if position % 10 == 0 or position == len(chunks):
                print(f"Prepared {position}/{len(chunks)} chunks ({reused} reused).")

    bm25_raw = pickle.dumps(build_keyword_index(chunks))
    content = (json.dumps({"sources": notes, "chunks": chunks}, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
    vectors_raw = b"".join(struct.pack("<f", value) for vector in vectors for value in vector)
    manifest = {
        "schema": 1,
        "version": version,
        "createdAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "corpusHash": corpus,
        "sourceCount": len(notes),
        "chunkCount": len(chunks),
        "embedding": embedding,
        "chunking": {"size": config.CHUNK_SIZE, "overlap": config.CHUNK_OVERLAP},
        "files": {"content": sha256(content), "bm25": sha256(bm25_raw)},
    }
    if embedding:
        manifest["files"]["vectors"] = sha256(vectors_raw)
    write_index(content, vectors_raw, bm25_raw, manifest)
    print(json.dumps({"version": version, "sources": len(notes), "chunks": len(chunks), "mode": "hybrid" if embedding else "keyword preview", "reused": reused, "indexDirectory": str(config.INDEX_DIR)}, indent=2))


def write_index(content, vectors, bm25, manifest):
    config.INDEX_DIR.mkdir(parents=True, exist_ok=True)
    files = {"content.json": content, "bm25.pkl": bm25, "manifest.json": (json.dumps(manifest, indent=2) + "\n").encode("utf-8")}
    if vectors:
        files["vectors.f32"] = vectors
    # Prepare all files before replacing the existing index.
    for name, data in files.items():
        (config.INDEX_DIR / (name + ".tmp")).write_bytes(data)
    for name in ("content.json", "vectors.f32", "bm25.pkl", "manifest.json"):
        if name in files:
            os.replace(config.INDEX_DIR / (name + ".tmp"), config.INDEX_DIR / name)
    if not vectors:
        (config.INDEX_DIR / "vectors.f32").unlink(missing_ok=True)


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(str(error))
        raise SystemExit(1)
