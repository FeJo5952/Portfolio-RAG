"""Load a versioned index and do semantic plus keyword search."""

import json
import math
import re
import struct

from . import config
from .knowledge import sha256


_cached_index = None


def load_index():
    global _cached_index
    active = json.loads((config.INDEX_DIR / "active.json").read_text(encoding="utf-8"))
    version = active["version"]
    if not re.fullmatch(r"[a-f0-9]{16}-(keyword|gemini)", version):
        raise ValueError("Invalid index version.")
    if _cached_index and _cached_index["manifest"]["version"] == version:
        return _cached_index
    folder = config.INDEX_DIR / version
    manifest = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    content = (folder / "content.json").read_bytes()
    if manifest["schema"] != 1 or manifest["version"] != version:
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
    _cached_index = {"manifest": manifest, "sources": data["sources"], "chunks": data["chunks"], "vectors": vectors}
    return _cached_index


def normalize(vector):
    length = math.sqrt(sum(value * value for value in vector))
    if not length or any(not math.isfinite(value) for value in vector):
        raise ValueError("Invalid embedding vector.")
    return [value / length for value in vector]


STOPWORDS = set("a an and are as at be but by can did do does for from had has have how i in is it its me my of on or so that the their them then there these this to was we what when where which who why will with you your".split())


def tokenize(text):
    return [word for word in re.findall(r"[\w]+", text.lower(), flags=re.UNICODE) if word not in STOPWORDS]


def keyword_search(index, question, count=None):
    count = count or config.RETRIEVAL_CANDIDATES
    documents = [tokenize(chunk["title"] + " " + chunk["section"] + "\n" + chunk["text"]) for chunk in index["chunks"]]
    terms = tokenize(question)
    average = sum(map(len, documents)) / (len(documents) or 1)
    frequencies = []
    document_frequency = {}
    for document in documents:
        counts = {}
        for word in document:
            counts[word] = counts.get(word, 0) + 1
        frequencies.append(counts)
        for word in counts:
            document_frequency[word] = document_frequency.get(word, 0) + 1
    hits = []
    total = len(documents)
    for row, chunk in enumerate(index["chunks"]):
        score = 0.0
        for term in terms:
            frequency = frequencies[row].get(term, 0)
            if frequency:
                df = document_frequency[term]
                idf = math.log(1 + (total - df + 0.5) / (df + 0.5))
                score += idf * frequency * 2.5 / (frequency + 1.5 * (0.25 + 0.75 * len(documents[row]) / (average or 1)))
        if score > 0:
            hits.append({"chunk": chunk, "score": score, "row": row})
    return sorted(hits, key=lambda hit: hit["score"], reverse=True)[:count]


def dense_search(index, query_vector, count=None):
    count = count or config.RETRIEVAL_CANDIDATES
    unit = normalize(query_vector)
    hits = []
    for row, (chunk, vector) in enumerate(zip(index["chunks"], index["vectors"])):
        score = sum(value * unit[i] for i, value in enumerate(vector))
        hits.append({"chunk": chunk, "score": score, "row": row})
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
