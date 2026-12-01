import { config } from "./config";
import { ProviderError } from "./providers";

export const MAX_AUDIO_BYTES = 3_000_000;
const extensions: Record<string, string> = {
  "audio/webm": "webm", "audio/mp4": "mp4", "audio/ogg": "ogg",
  "audio/wav": "wav", "audio/x-wav": "wav", "audio/mpeg": "mp3",
};

export function audioExtension(file: File): string {
  if (!file.size) throw new ProviderError(400, "The recording is empty. Please try again.");
  if (file.size > MAX_AUDIO_BYTES) throw new ProviderError(413, "Please record a shorter question (maximum 3 MB).");
  const extension = extensions[file.type.split(";")[0].toLowerCase()];
  if (!extension) throw new ProviderError(415, "Unsupported recording format. Please type your question or use another browser.");
  return extension;
}

export async function transcribe(file: File, signal?: AbortSignal): Promise<string> {
  const extension = audioExtension(file);
  if (!config.groqKey) throw new ProviderError(503, "Voice input has not been connected yet.");
  const form = new FormData();
  form.append("file", file, `question.${extension}`);
  form.append("model", config.transcriptionModel);
  form.append("response_format", "verbose_json");
  form.append("temperature", "0");
  const response = await fetch(`${config.groqUrl}/audio/transcriptions`, {
    method: "POST", headers: { Authorization: `Bearer ${config.groqKey}` }, body: form,
    signal: signal ? AbortSignal.any([AbortSignal.timeout(config.timeoutMs), signal]) : AbortSignal.timeout(config.timeoutMs),
  });
  if (!response.ok) throw new ProviderError(response.status === 429 ? 429 : 503, response.status === 429
    ? "The voice service's allowance is temporarily exhausted. Please type your question or try again later."
    : "The voice service couldn't transcribe this recording. Please try again or type your question.");
  const data = await response.json() as { text?: string; duration?: number; segments?: { no_speech_prob?: number }[] };
  if (data.duration && data.duration > 65) throw new ProviderError(400, "Please keep your spoken question under one minute.");
  if (typeof data.text !== "string" || !data.text.trim() || (data.segments?.length && data.segments.every((segment) => (segment.no_speech_prob ?? 0) > .8))) {
    throw new ProviderError(422, "No clear speech was recognized. Please try again or type your question.");
  }
  if (data.text.trim().length > config.questionChars) throw new ProviderError(400, "The transcript is too long. Please record a shorter question.");
  return data.text.trim();
}
