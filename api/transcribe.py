"""POST /api/transcribe: send a short recording to Groq for transcription."""

from email import policy
from email.parser import BytesParser
from http.server import BaseHTTPRequestHandler
from io import BytesIO

from backend import config
from backend.http import JsonHandler, allowed_request
from backend.providers import ProviderError, transcribe


MAX_AUDIO_BYTES = 3_000_000
SUPPORTED = {"audio/webm", "audio/mp4", "audio/ogg", "audio/wav", "audio/x-wav", "audio/mpeg"}


class handler(JsonHandler):
    def do_POST(self):
        if not self.same_origin():
            return self.send_json(403, {"error": "Unsupported origin."})
        try:
            raw = self.read_body(MAX_AUDIO_BYTES + 20000)
        except ValueError:
            return self.send_json(413, {"error": "Please record a shorter question (maximum 3 MB)."})
        if not allowed_request(self, config.REQUESTS_PER_MINUTE):
            return self.send_json(429, {"error": "Please wait a minute before recording again."})
        content_type = self.headers.get("Content-Type", "")
        if not content_type.lower().startswith("multipart/form-data;"):
            return self.send_json(400, {"error": "The audio recording could not be read."})
        try:
            message = BytesParser(policy=policy.default).parsebytes((f"Content-Type: {content_type}\r\nMIME-Version: 1.0\r\n\r\n").encode() + raw)
            audio_part = next((part for part in message.iter_parts() if part.get_param("name", header="content-disposition") in ("audio", "file")), None)
            if audio_part is None:
                return self.send_json(400, {"error": "The audio recording could not be read."})
            audio = audio_part.get_payload(decode=True) or b""
            mime = audio_part.get_content_type().lower()
            filename = audio_part.get_filename() or "question.webm"
            if not audio:
                return self.send_json(400, {"error": "The recording is empty. Please try again."})
            if len(audio) > MAX_AUDIO_BYTES:
                return self.send_json(413, {"error": "Please record a shorter question (maximum 3 MB)."})
            if mime not in SUPPORTED:
                return self.send_json(415, {"error": "Unsupported recording format. Please type your question or use another browser."})
            return self.send_json(200, {"text": transcribe(audio, filename, mime)})
        except ProviderError as error:
            status = error.status if error.status in (400, 413, 415, 422, 429) else 503
            return self.send_json(status, {"error": str(error)})
        except Exception:
            return self.send_json(400, {"error": "The audio recording could not be read."})
