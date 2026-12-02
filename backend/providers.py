"""Simple calls to Gemini embeddings and Groq chat/transcription APIs."""

import json
import math
import requests

from . import config


class ProviderError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status


def embed(text, task, title=None):
    if not config.GEMINI_KEY:
        raise ProviderError(503, "The embedding service has not been connected yet.")
    body = {
        "model": "models/" + config.EMBED_MODEL,
        "content": {"parts": [{"text": text}]},
        "taskType": task,
        "outputDimensionality": config.EMBED_DIMENSIONS,
    }
    if task == "RETRIEVAL_DOCUMENT" and title:
        body["title"] = title
    try:
        response = requests.post(
            f"{config.GEMINI_URL}/models/{config.EMBED_MODEL}:embedContent",
            headers={"x-goog-api-key": config.GEMINI_KEY}, json=body,
            timeout=config.PROVIDER_TIMEOUT_SECONDS,
        )
    except requests.RequestException as error:
        raise ProviderError(503, "The embedding service could not complete the request.") from error
    if not response.ok:
        message = "The embedding service is temporarily rate limited. Please wait a little and try again." if response.status_code == 429 else "The embedding service couldn't complete the request. Please try again shortly."
        raise ProviderError(response.status_code, message)
    values = response.json().get("embedding", {}).get("values", [])
    if len(values) != config.EMBED_DIMENSIONS:
        raise ProviderError(502, "The embedding service returned an unexpected vector.")
    length = math.sqrt(sum(value * value for value in values))
    if not length or any(not math.isfinite(value) for value in values):
        raise ProviderError(502, "The embedding service returned an invalid vector.")
    return [value / length for value in values]


def chat_request(messages, system):
    if not config.GROQ_KEY:
        raise ProviderError(503, "The answer service has not been connected yet.")
    body = {
        "model": config.CHAT_MODEL,
        "messages": [{"role": "system", "content": system}, *messages],
        "stream": True,
        "stream_options": {"include_usage": True},
        "temperature": 0.2,
        "reasoning_effort": config.REASONING_EFFORT,
        "max_completion_tokens": config.MAX_COMPLETION_TOKENS,
    }
    try:
        response = requests.post(
            config.GROQ_URL + "/chat/completions",
            headers={"Authorization": f"Bearer {config.GROQ_KEY}"}, json=body,
            stream=True, timeout=config.PROVIDER_TIMEOUT_SECONDS,
        )
    except requests.RequestException as error:
        raise ProviderError(503, "The answer service could not complete the request.") from error
    if not response.ok:
        message = "The answer service is temporarily rate limited. Please wait a little and try again." if response.status_code == 429 else "The answer service couldn't complete the request. Please try again shortly."
        status = response.status_code
        response.close()
        raise ProviderError(status, message)
    response.encoding = "utf-8"
    return response


def transcribe(audio, filename, content_type):
    if not config.GROQ_KEY:
        raise ProviderError(503, "Voice input has not been connected yet.")
    try:
        response = requests.post(
            config.GROQ_URL + "/audio/transcriptions",
            headers={"Authorization": f"Bearer {config.GROQ_KEY}"},
            files={"file": (filename, audio, content_type)},
            data={"model": config.TRANSCRIPTION_MODEL, "response_format": "verbose_json", "temperature": "0"},
            timeout=config.PROVIDER_TIMEOUT_SECONDS,
        )
    except requests.RequestException as error:
        raise ProviderError(503, "The voice service couldn't transcribe this recording. Please try again or type your question.") from error
    if not response.ok:
        message = "The voice service's allowance is temporarily exhausted. Please type your question or try again later." if response.status_code == 429 else "The voice service couldn't transcribe this recording. Please try again or type your question."
        raise ProviderError(response.status_code, message)
    result = response.json()
    if result.get("duration", 0) > 65:
        raise ProviderError(400, "Please keep your spoken question under one minute.")
    text = result.get("text", "").strip()
    segments = result.get("segments", [])
    if not text or (segments and all(segment.get("no_speech_prob", 0) > 0.8 for segment in segments)):
        raise ProviderError(422, "No clear speech was recognized. Please try again or type your question.")
    if len(text) > config.MAX_QUESTION_CHARS:
        raise ProviderError(400, "The transcript is too long. Please record a shorter question.")
    return text


def read_chat_events(response):
    for line in response.iter_lines(decode_unicode=True):
        if not line or not line.startswith("data:"):
            continue
        payload = line[5:].strip()
        if payload == "[DONE]":
            break
        try:
            yield json.loads(payload)
        except json.JSONDecodeError:
            continue
