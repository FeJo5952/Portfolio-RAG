"""Read approved Markdown files and split them into searchable pieces."""

import hashlib
import json
import re
from pathlib import Path

from . import config


def sha256(value):
    return hashlib.sha256(value).hexdigest()


def read_notes():
    notes = []
    for file in sorted(config.KNOWLEDGE_DIR.rglob("*.md")):
        if any(part.startswith(".") for part in file.relative_to(config.KNOWLEDGE_DIR).parts):
            continue
        relative = file.relative_to(config.KNOWLEDGE_DIR).as_posix()
        content = file.read_text(encoding="utf-8").lstrip("\ufeff")
        match = re.match(r"^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$", content)
        if not match:
            raise ValueError(f"Missing note metadata: {relative}")
        metadata = {}
        for line in match.group(1).splitlines():
            pair = re.match(r"^(\w+):\s*(.+)$", line)
            if pair:
                metadata[pair.group(1)] = pair.group(2).strip().strip("'\"")
        for key in ("title", "category", "evidence", "updated"):
            if not metadata.get(key):
                raise ValueError(f"Missing {key} in {relative}")
        text = match.group(2).strip()
        if not text:
            raise ValueError(f"Empty note: {relative}")
        notes.append({
            "id": sha256(relative.encode())[:16],
            "path": relative,
            "title": metadata["title"],
            "category": metadata["category"],
            "evidence": metadata["evidence"],
            "updated": metadata["updated"],
            "text": text,
        })
    if not notes:
        raise ValueError("The configured knowledge folder has no Markdown notes.")
    return notes


def corpus_hash(notes):
    value = json.dumps(notes, ensure_ascii=False, separators=(",", ":")).encode()
    return sha256(value)


def split_note(note):
    sections = []
    heading = note["title"]
    lines = []
    fenced = False
    for line in note["text"].split("\n"):
        if re.match(r"^\s*(`{3,}|~{3,})", line):
            fenced = not fenced
        match = re.match(r"^#{1,6}\s+(.+)$", line) if not fenced else None
        if match:
            if "\n".join(lines).strip():
                sections.append((heading, "\n".join(lines).strip()))
            heading, lines = match.group(1), [line]
        else:
            lines.append(line)
    if "\n".join(lines).strip():
        sections.append((heading, "\n".join(lines).strip()))

    chunks = []
    size, overlap = config.CHUNK_SIZE, config.CHUNK_OVERLAP
    if size <= 0 or overlap < 0 or overlap >= size:
        raise ValueError("CHUNK_OVERLAP must be smaller than CHUNK_SIZE.")
    for section, text in sections:
        start = 0
        while start < len(text):
            end = min(start + size, len(text))
            if end < len(text):
                paragraph = text.rfind("\n\n", start, end)
                boundary = paragraph if paragraph > start + size / 2 else text.rfind(" ", start, end)
                if boundary > start + size / 2:
                    end = boundary
            excerpt = text[start:end].strip()
            if excerpt:
                chunk = dict(note)
                chunk.update({
                    "id": sha256(f"{note['id']}\n{section}\n{excerpt}".encode()),
                    "sourceId": note["id"],
                    "section": section,
                    "text": excerpt,
                })
                chunks.append(chunk)
            if end == len(text):
                break
            start = max(start + 1, end - overlap)
    return chunks


def all_chunks(notes):
    return [chunk for note in notes for chunk in split_note(note)]
