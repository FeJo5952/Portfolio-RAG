"""Build a local, versioned search index from the approved Markdown notes."""

import argparse
import json
import os
import struct
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from backend import config
from backend.index import load_index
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
        "normalized": True,
        "documentTask": "RETRIEVAL_DOCUMENT",
        "queryTask": "RETRIEVAL_QUERY",
    }
    corpus = corpus_hash(notes)
    version_bits = compact_json({"corpus": corpus, "embedding": embedding, "size": config.CHUNK_SIZE, "overlap": config.CHUNK_OVERLAP})
    suffix = "keyword" if args.keyword_only else "gemini"
    version = sha256(version_bits.encode())[:16] + "-" + suffix

    cache_key = sha256(compact_json(embedding).encode())[:12]
    cache_file = config.REVIEW_DIR / f"embedding-cache-{cache_key}.json"
    cache = json.loads(cache_file.read_text(encoding="utf-8")) if cache_file.exists() else {}
    try:
        previous = load_index()
        if previous["manifest"]["embedding"] == embedding:
            for row, chunk in enumerate(previous["chunks"]):
                cache[chunk["id"]] = previous["vectors"][row]
    except Exception:
        pass

    vectors = []
    reused = 0
    if embedding:
        if not config.GEMINI_KEY:
            raise ValueError("Add GEMINI_API_KEY to .env first.")
        config.REVIEW_DIR.mkdir(parents=True, exist_ok=True)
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
                cache_file.write_text(json.dumps(cache), encoding="utf-8")
                time.sleep(config.EMBED_REQUEST_DELAY_MS / 1000)
            vectors.append(vector)
            if position % 10 == 0 or position == len(chunks):
                print(f"Prepared {position}/{len(chunks)} chunks ({reused} reused).")

    content = compact_json({"sources": notes, "chunks": chunks}).encode("utf-8")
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
        "files": {"content": sha256(content)},
    }
    if embedding:
        manifest["files"]["vectors"] = sha256(vectors_raw)
    write_snapshot(version, content, vectors_raw, manifest)
    print(json.dumps({"version": version, "sources": len(notes), "chunks": len(chunks), "mode": "hybrid" if embedding else "keyword preview", "reused": reused, "indexDirectory": str(config.INDEX_DIR)}, indent=2))


def write_snapshot(version, content, vectors, manifest):
    config.INDEX_DIR.mkdir(parents=True, exist_ok=True)
    folder = config.INDEX_DIR / version
    manifest_path = folder / "manifest.json"
    if manifest_path.exists():
        old = json.loads(manifest_path.read_text(encoding="utf-8"))
        if old["files"] != manifest["files"]:
            raise ValueError("A version with different contents already exists. Index snapshots are immutable.")
    else:
        pending = config.INDEX_DIR / f"{version}-{os.getpid()}.tmp"
        pending.mkdir()
        (pending / "content.json").write_bytes(content)
        if vectors:
            (pending / "vectors.f32").write_bytes(vectors)
        (pending / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        os.replace(pending, folder)
    pointer = config.INDEX_DIR / f"active-{os.getpid()}.tmp"
    pointer.write_text(json.dumps({"version": version}) + "\n", encoding="utf-8")
    os.replace(pointer, config.INDEX_DIR / "active.json")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(str(error))
        raise SystemExit(1)
