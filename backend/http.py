"""Small helpers shared by the Python API routes."""

import hashlib
import json
import time
from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse


class JsonHandler(BaseHTTPRequestHandler):
    def send_json(self, status, value, extra_headers=None):
        body = json.dumps(value).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        for name, content in (extra_headers or {}).items():
            self.send_header(name, content)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def same_origin(self):
        origin = self.headers.get("Origin")
        host = self.headers.get("Host", "")
        if not origin:
            return True
        return urlparse(origin).netloc.lower() == host.lower()

    def read_body(self, maximum):
        length = int(self.headers.get("Content-Length", "0"))
        if length > maximum:
            raise ValueError("__TOO_LARGE__")
        body = self.rfile.read(length)
        if len(body) > maximum:
            raise ValueError("__TOO_LARGE__")
        return body


_requests = {}


def allowed_request(handler, limit):
    now = time.time()
    client = handler.headers.get("X-Forwarded-For", "local").split(",")[0].strip()
    key = hashlib.sha256(client.encode()).hexdigest()[:24]
    count, expires = _requests.get(key, (0, now + 60))
    if expires <= now:
        count, expires = 0, now + 60
    if count >= limit:
        return False
    _requests[key] = (count + 1, expires)
    for old_key, (_, end) in list(_requests.items()):
        if end <= now:
            del _requests[old_key]
    return True


def send_event(handler, kind, **values):
    body = json.dumps({"type": kind, **values}, ensure_ascii=False)
    handler.wfile.write(("data: " + body + "\n\n").encode("utf-8"))
    handler.wfile.flush()


def start_stream(handler):
    handler.send_response(200)
    handler.send_header("Content-Type", "text/event-stream; charset=utf-8")
    handler.send_header("Cache-Control", "no-store")
    handler.send_header("X-Accel-Buffering", "no")
    handler.end_headers()
