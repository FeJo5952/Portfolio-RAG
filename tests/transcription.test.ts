import assert from "node:assert/strict";
import test from "node:test";
import { config } from "../src/lib/config";
import { audioExtension, MAX_AUDIO_BYTES, transcribe } from "../src/lib/transcription";
import { POST } from "../src/app/api/transcribe/route";

const recording = () => new File([new Uint8Array(100)], "question.webm", { type: "audio/webm;codecs=opus" });

test("recordings must be nonempty, within the upload limit, and in a supported audio format", () => {
  assert.equal(audioExtension(recording()), "webm");
  assert.throws(() => audioExtension(new File([], "empty.webm", { type: "audio/webm" })), /empty/);
  assert.throws(() => audioExtension(new File(["text"], "text.webm", { type: "text/plain" })), /Unsupported/);
  assert.throws(() => audioExtension(new File([new Uint8Array(MAX_AUDIO_BYTES + 1)], "large.webm", { type: "audio/webm" })), /shorter/);
});

test("transcription posts multipart audio server-side and returns only the trimmed transcript", async (t) => {
  const key = config.groqKey;
  config.groqKey = "test-key";
  t.after(() => { config.groqKey = key; });
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.equal(url, `${config.groqUrl}/audio/transcriptions`);
    assert.equal(new Headers(init.headers).get("authorization"), "Bearer test-key");
    const form = init.body as FormData;
    assert.equal(form.get("model"), config.transcriptionModel);
    assert.equal((form.get("file") as File).size, 100);
    return Response.json({ text: "  What has Felix built?  ", duration: 3, segments: [{ no_speech_prob: .01 }] });
  });
  assert.equal(await transcribe(recording()), "What has Felix built?");
});

test("silence, overlong audio, and exhausted provider allowance produce actionable errors", async (t) => {
  const key = config.groqKey;
  config.groqKey = "test-key";
  t.after(() => { config.groqKey = key; });
  const mock = t.mock.method(globalThis, "fetch", async () => Response.json({ text: "Invented words", segments: [{ no_speech_prob: .98 }] }));
  await assert.rejects(transcribe(recording()), /No clear speech/);
  mock.mock.mockImplementation(async () => Response.json({ text: "Long recording", duration: 80 }));
  await assert.rejects(transcribe(recording()), /one minute/);
  mock.mock.mockImplementation(async () => Response.json({}, { status: 429 }));
  await assert.rejects(transcribe(recording()), /allowance/);
});

test("the route rejects foreign origins and enforces the streamed body limit without Content-Length", async () => {
  const request = new Request("http://localhost/api/transcribe", { method: "POST", headers: { origin: "https://elsewhere.example" } });
  assert.equal((await POST(request)).status, 403);
  const key = config.groqKey, enabled = config.chatEnabled;
  config.groqKey = "test-key"; config.chatEnabled = true;
  try {
    const oversized = new Request("http://localhost/api/transcribe", { method: "POST",
      headers: { "content-type": "multipart/form-data; boundary=test", "x-forwarded-for": "upload-limit-test" },
      body: new Uint8Array(MAX_AUDIO_BYTES + 20001) });
    assert.equal((await POST(oversized)).status, 413);
  } finally { config.groqKey = key; config.chatEnabled = enabled; }
});

test("the route handles multipart input and caps repeated transcription calls", async (t) => {
  const key = config.groqKey, enabled = config.chatEnabled;
  config.groqKey = "test-key"; config.chatEnabled = true;
  t.after(() => { config.groqKey = key; config.chatEnabled = enabled; });
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () => { calls++; return Response.json({ text: "Tell me about Felix." }); });
  for (let i = 0; i < config.requestsPerMinute + 1; i++) {
    const form = new FormData(); form.append("audio", recording());
    const response = await POST(new Request("http://localhost/api/transcribe", { method: "POST", body: form,
      headers: { origin: "http://localhost", "x-forwarded-for": "transcription-test" } }));
    assert.equal(response.status, i < config.requestsPerMinute ? 200 : 429);
    if (response.ok) assert.deepEqual(await response.json(), { text: "Tell me about Felix." });
  }
  assert.equal(calls, config.requestsPerMinute);
});
