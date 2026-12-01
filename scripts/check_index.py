"""Check that the packaged index matches the reviewed Markdown notes."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from backend import config
from backend.index import load_index
from backend.knowledge import corpus_hash, read_notes


def main():
    index = load_index()
    if index["manifest"]["corpusHash"] != corpus_hash(read_notes()):
        raise ValueError("knowledge/ changed. Run python scripts/build_index.py before deploying.")
    if index["manifest"]["chunking"] != {"size": config.CHUNK_SIZE, "overlap": config.CHUNK_OVERLAP}:
        raise ValueError("Chunk settings changed. Rebuild the index.")
    if config.CHAT_ENABLED and (not index["manifest"]["embedding"] or not config.GROQ_KEY or not config.GEMINI_KEY):
        raise ValueError("CHAT_ENABLED=true requires a Gemini index and both API keys.")
    mode = "hybrid ready" if index["manifest"]["embedding"] else "keyword preview"
    print(f"Index checked: {len(index['sources'])} sources, {len(index['chunks'])} chunks, {mode}.")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(str(error))
        raise SystemExit(1)
