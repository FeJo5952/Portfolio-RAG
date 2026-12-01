"""GET /api/notes: list the public notes or return one public note."""

import json
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlparse

from backend.http import JsonHandler
from backend.index import load_index


class handler(JsonHandler):
    def do_GET(self):
        try:
            index = load_index()
            note_id = parse_qs(urlparse(self.path).query).get("id", [""])[0]
            if note_id:
                note = next((item for item in index["sources"] if item["id"] == note_id), None)
                if note is None:
                    return self.send_json(404, {"error": "That note is not available."})
                public_note = {key: note[key] for key in ("id", "title", "category", "updated", "text")}
                return self.send_json(200, public_note)
            sources = [{key: item[key] for key in ("id", "title", "category", "updated")} for item in index["sources"]]
            return self.send_json(200, {"sources": sources})
        except Exception:
            return self.send_json(503, {"error": "The notes are temporarily unavailable."})
