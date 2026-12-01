"""POST /api/chat: search the private notes and stream a grounded answer."""

import json
import re
import time
from http.server import BaseHTTPRequestHandler

from backend import config
from backend.chat import make_context, search_question, validate_messages
from backend.http import JsonHandler, allowed_request, send_event, start_stream
from backend.index import hybrid_search, keyword_search, load_index
from backend.providers import ProviderError, chat_request, embed, read_chat_events


class handler(JsonHandler):
    def do_POST(self):
        stream_started = False
        if not self.same_origin():
            return self.send_json(403, {"error": "Unsupported origin."})
        try:
            raw = self.read_body(20000)
        except ValueError:
            return self.send_json(413, {"error": "Message is too large."})
        if not allowed_request(self, config.REQUESTS_PER_MINUTE):
            return self.send_json(429, {"error": "Please wait a minute before asking another question."}, {"Retry-After": "60"})
        try:
            messages = validate_messages(json.loads(raw.decode("utf-8")).get("messages"))
        except (ValueError, UnicodeDecodeError, AttributeError) as error:
            message = str(error) if str(error) != "" else "Invalid request."
            return self.send_json(400, {"error": message})
        try:
            index = load_index()
            question = search_question(messages)
            ready = config.CHAT_ENABLED and config.GROQ_KEY and config.GEMINI_KEY and index["manifest"]["embedding"]
            start = time.perf_counter()
            if ready:
                hits = hybrid_search(index, question, embed(question, "RETRIEVAL_QUERY"))
                mode = "hybrid"
            else:
                hits = keyword_search(index, question, config.TOP_K)
                mode = "keyword"
            context, sources = make_context(hits)
            retrieval_ms = round((time.perf_counter() - start) * 1000)
            if not ready:
                if sources:
                    answer = "This preview searches the portfolio notes; generated answers are not enabled yet. These passages may help:\n\n" + "\n\n".join(f"**{source['title']} [S{i + 1}]**\n\n{source['excerpt'][:500]}" for i, source in enumerate(sources[:3]))
                else:
                    answer = "I couldn't find a matching passage in the portfolio notes. Try a project name, a skill, or a more specific question."
                start_stream(self)
                stream_started = True
                send_event(self, "sources", sources=sources, mode=mode, version=index["manifest"]["version"])
                send_event(self, "delta", text=answer)
                send_event(self, "done", retrievalMs=retrieval_ms, generationMs=0)
                return
            upstream = chat_request(messages, context)
            start_stream(self)
            stream_started = True
            send_event(self, "sources", sources=sources, mode=mode, version=index["manifest"]["version"])
            generation_start = time.perf_counter()
            full_text = ""
            usage = None
            for packet in read_chat_events(upstream):
                choices = packet.get("choices", [])
                delta = choices[0].get("delta", {}).get("content") if choices else None
                if delta:
                    full_text += delta
                    send_event(self, "delta", text=delta)
                if packet.get("usage"):
                    usage = packet["usage"]
            upstream.close()
            if not full_text.strip():
                raise ProviderError(502, "The answer was empty. Please try a shorter question.")
            invalid = sum(1 for number in re.findall(r"\[S(\d+)\]", full_text) if int(number) < 1 or int(number) > len(sources))
            generation_ms = round((time.perf_counter() - generation_start) * 1000)
            send_event(self, "done", retrievalMs=retrieval_ms, generationMs=generation_ms, tokens=usage, invalidCitations=invalid)
            print(json.dumps({"event": "portfolio_answer", "version": index["manifest"]["version"], "retrievalMs": retrieval_ms, "generationMs": generation_ms, "invalidCitations": invalid}))
        except ProviderError as error:
            if stream_started:
                try:
                    send_event(self, "error", message=str(error))
                except Exception:
                    pass
                return
            self.send_json(error.status if error.status in (400, 429) else 503, {"error": str(error)})
        except Exception:
            if stream_started:
                try:
                    send_event(self, "error", message="The answer was interrupted. Please try again shortly.")
                except Exception:
                    pass
                return
            self.send_json(503, {"error": "The portfolio search is temporarily unavailable. Please try again later."})

