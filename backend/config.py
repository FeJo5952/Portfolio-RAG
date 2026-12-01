"""Small shared settings module for local scripts and Vercel functions."""

import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
env_file = ROOT / ".env"
if env_file.exists():
    for line in env_file.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip().strip("'\""))


def setting(name, default):
    return os.getenv(name, default)


def number(name, default):
    return int(setting(name, str(default)))


def project_path(name, default):
    value = Path(setting(name, default))
    return value if value.is_absolute() else ROOT / value


GROQ_KEY = setting("GROQ_API_KEY", "")
GROQ_URL = setting("GROQ_BASE_URL", "https://api.groq.com/openai/v1").rstrip("/")
CHAT_MODEL = setting("CHAT_MODEL", "openai/gpt-oss-120b")
TRANSCRIPTION_MODEL = setting("TRANSCRIPTION_MODEL", "whisper-large-v3-turbo")
REASONING_EFFORT = setting("CHAT_REASONING_EFFORT", "low")
GEMINI_KEY = setting("GEMINI_API_KEY", "")
GEMINI_URL = setting("GEMINI_BASE_URL", "https://generativelanguage.googleapis.com/v1beta").rstrip("/")
EMBED_MODEL = setting("EMBED_MODEL", "gemini-embedding-001")
EMBED_DIMENSIONS = number("EMBED_DIMENSIONS", 768)
KNOWLEDGE_DIR = project_path("KNOWLEDGE_DIR", "knowledge")
INDEX_DIR = project_path("INDEX_DIR", "data/index")
REVIEW_DIR = project_path("REVIEW_DIR", "review")
EVAL_FILE = project_path("EVAL_FILE", "eval/questions.jsonl")
EVAL_OUTPUT_DIR = project_path("EVAL_OUTPUT_DIR", "eval/results")
CHUNK_SIZE = number("CHUNK_SIZE", 1200)
CHUNK_OVERLAP = number("CHUNK_OVERLAP", 150)
TOP_K = number("TOP_K", 5)
RETRIEVAL_CANDIDATES = number("RETRIEVAL_CANDIDATES", 20)
RRF_K = number("RRF_K", 60)
MAX_CONTEXT_CHARS = number("MAX_CONTEXT_CHARS", 6500)
EMBED_REQUEST_DELAY_MS = number("EMBED_REQUEST_DELAY_MS", 1200)
MAX_QUESTION_CHARS = number("MAX_QUESTION_CHARS", 1200)
MAX_HISTORY_MESSAGES = number("MAX_HISTORY_MESSAGES", 6)
MAX_HISTORY_CHARS = number("MAX_HISTORY_CHARS", 2500)
MAX_COMPLETION_TOKENS = number("MAX_COMPLETION_TOKENS", 1200)
PROVIDER_TIMEOUT_SECONDS = number("PROVIDER_TIMEOUT_MS", 45000) / 1000
REQUESTS_PER_MINUTE = number("REQUESTS_PER_MINUTE", 4)
CHAT_ENABLED = setting("CHAT_ENABLED", "false").lower() == "true"
