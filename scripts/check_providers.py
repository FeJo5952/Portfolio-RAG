"""Check both configured model APIs with one small request each."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from backend import config
from backend.providers import chat_request, embed, read_chat_events


def main():
    if not config.GROQ_KEY or not config.GEMINI_KEY:
        raise ValueError("Set GROQ_API_KEY and GEMINI_API_KEY in .env first.")
    vector = embed("A connection check for a professional portfolio.", "RETRIEVAL_QUERY")
    print(f"Gemini connected: {config.EMBED_MODEL}, {len(vector)} dimensions.")
    response = chat_request([{"role": "user", "content": "Reply with the single word connected."}], "You are checking an API connection. Follow the user's short request.")
    answer = ""
    for packet in read_chat_events(response):
        choices = packet.get("choices", [])
        if choices:
            answer += choices[0].get("delta", {}).get("content", "")
    response.close()
    if not answer.strip():
        raise ValueError("Groq connected but returned no answer content.")
    print(f"Groq connected: {config.CHAT_MODEL}; streamed answer received.")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(str(error))
        raise SystemExit(1)
