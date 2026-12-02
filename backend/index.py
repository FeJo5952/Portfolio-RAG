"""Load the index and do semantic plus keyword search."""

import json
import pickle
import re
import struct

from rank_bm25 import BM25Okapi
from sklearn.metrics.pairwise import cosine_similarity

from . import config
from .knowledge import sha256


_cached_index = None
STOPWORDS = set("a an and are as at be but by can did do does for from had has have how i in is it its me my of on or so that the their them then there these this to was we what when where which who why will with you your".split())
TOKEN_PATTERN = r"(?u)\b\w+\b"


def tokenize(text):
    return [word for word in re.findall(TOKEN_PATTERN, text.lower()) if word not in STOPWORDS]


def build_keyword_index(chunks):
    documents = [tokenize(chunk["title"] + " " + chunk["section"] + "\n" + chunk["text"]) for chunk in chunks]
    return BM25Okapi(documents)


def load_index():
    global _cached_index
    folder = config.INDEX_DIR
    manifest = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    version = manifest["version"]
    if _cached_index and _cached_index["manifest"]["version"] == version:
        return _cached_index
    content = (folder / "content.json").read_bytes()
    if manifest["schema"] != 1:
        raise ValueError("Incompatible index manifest.")
    if sha256(content) != manifest["files"]["content"]:
        raise ValueError("Index content checksum mismatch.")
    data = json.loads(content)
    if len(data["sources"]) != manifest["sourceCount"] or len(data["chunks"]) != manifest["chunkCount"]:
        raise ValueError("Index record count mismatch.")
    vectors = []
    if manifest["embedding"]:
        embedding = manifest["embedding"]
        if embedding["model"] != config.EMBED_MODEL or embedding["dimensions"] != config.EMBED_DIMENSIONS:
            raise ValueError("Embedding settings changed. Rebuild the index before using chat.")
        raw = (folder / "vectors.f32").read_bytes()
        if sha256(raw) != manifest["files"]["vectors"]:
            raise ValueError("Index vector checksum mismatch.")
        dimensions = embedding["dimensions"]
        expected = len(data["chunks"]) * dimensions * 4
        if len(raw) != expected:
            raise ValueError("Index vector shape mismatch.")
        for offset in range(0, len(raw), dimensions * 4):
            vectors.append(list(struct.unpack("<" + "f" * dimensions, raw[offset:offset + dimensions * 4])))
    bm25 = None
    if "bm25" in manifest["files"]:
        raw = (folder / "bm25.pkl").read_bytes()
        if sha256(raw) != manifest["files"]["bm25"]:
            raise ValueError("Keyword index checksum mismatch.")
        bm25 = pickle.loads(raw)  # Only load the index built from this project's trusted notes.
        if not isinstance(bm25, BM25Okapi) or bm25.corpus_size != len(data["chunks"]):
            raise ValueError("Keyword index does not match the chunks. Rebuild the index.")
    _cached_index = {"manifest": manifest, "sources": data["sources"], "chunks": data["chunks"], "vectors": vectors, "bm25": bm25}
    return _cached_index


def keyword_search(index, question, count=None):
    count = count or config.RETRIEVAL_CANDIDATES
    bm25 = index["bm25"]
    if not bm25:
        raise ValueError("Keyword index is missing. Rebuild the index.")
    query = tokenize(question)
    if not query:
        return []
    scores = bm25.get_scores(query)
    hits = []
    for row, (chunk, score) in enumerate(zip(index["chunks"], scores)):
        if any(word in bm25.doc_freqs[row] for word in query):
            hits.append({"chunk": chunk, "score": float(score), "row": row})
    return sorted(hits, key=lambda hit: hit["score"], reverse=True)[:count]


def dense_search(index, query_vector, count=None):
    count = count or config.RETRIEVAL_CANDIDATES
    scores = cosine_similarity([query_vector], index["vectors"])[0]
    hits = []
    for row, (chunk, score) in enumerate(zip(index["chunks"], scores)):
        hits.append({"chunk": chunk, "score": float(score), "row": row})
    return sorted(hits, key=lambda hit: hit["score"], reverse=True)[:count]


def hybrid_search(index, question, query_vector):
    rankings = [dense_search(index, query_vector), keyword_search(index, question)]
    scores = {}
    for ranking in rankings:
        for rank, hit in enumerate(ranking):
            chunk_id = hit["chunk"]["id"]
            scores[chunk_id] = scores.get(chunk_id, 0) + 1 / (config.RRF_K + rank + 1)
    by_id = {chunk["id"]: chunk for chunk in index["chunks"]}
    return [{"chunk": by_id[key], "score": score} for key, score in sorted(scores.items(), key=lambda item: item[1], reverse=True)[:config.TOP_K]]
