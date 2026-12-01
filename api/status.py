"""GET /api/status: report whether the index and chat providers are ready."""

from backend import config
from backend.http import JsonHandler
from backend.index import load_index


class handler(JsonHandler):
    def do_GET(self):
        try:
            index = load_index()
            ready = bool(config.CHAT_ENABLED and config.GROQ_KEY and config.GEMINI_KEY and index["manifest"]["embedding"])
            return self.send_json(200, {"available": True, "chat": ready, "sources": len(index["sources"]), "version": index["manifest"]["version"], "questionLimit": config.MAX_QUESTION_CHARS, "historyLimit": config.MAX_HISTORY_MESSAGES})
        except Exception:
            return self.send_json(503, {"available": False, "chat": False})

