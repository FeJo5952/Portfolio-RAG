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


# API keys stay private in the environment.
GROQ_KEY = setting("GROQ_API_KEY", "")
GEMINI_KEY = setting("GEMINI_API_KEY", "")
# Model choices can be changed through .env or Vercel settings.
CHAT_MODEL = setting("CHAT_MODEL", "openai/gpt-oss-120b")
EMBED_MODEL = setting("EMBED_MODEL", "gemini-embedding-001")
REASONING_EFFORT = setting("CHAT_REASONING_EFFORT", "low")

GROQ_URL = "https://api.groq.com/openai/v1"  # Groq API address.
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta"  # Gemini API address.
TRANSCRIPTION_MODEL = "whisper-large-v3-turbo"  # Groq model for voice input.
EMBED_DIMENSIONS = 768  # Length of each document and question vector.
KNOWLEDGE_DIR = ROOT / "knowledge"  # Public Markdown notes to ingest.
INDEX_DIR = ROOT / "data"  # Saved searchable index snapshots.
CHUNK_SIZE = 1000  # Maximum characters per note chunk.
CHUNK_OVERLAP = 150  # Characters shared between adjacent chunks.
TOP_K = 5  # Number of chunks passed on after ranking.
RETRIEVAL_CANDIDATES = 20  # Candidates from each search method before fusion.
RRF_K = 60  # Controls how much rank position affects reciprocal rank fusion.
MAX_CONTEXT_CHARS = 5000  # Maximum retrieved characters sent to Groq.
MAX_QUESTION_CHARS = 1000  # Maximum characters in one visitor question.
MAX_HISTORY_MESSAGES = 6  # Maximum previous messages sent with a question.
MAX_HISTORY_CHARS = 2500  # Maximum combined characters in earlier messages.
MAX_COMPLETION_TOKENS = 1200  # Maximum tokens generated for an answer.
PROVIDER_TIMEOUT_SECONDS = 45  # Maximum wait for provider network operations.
REQUESTS_PER_MINUTE = 10  # Best-effort per-instance limit for each visitor.
