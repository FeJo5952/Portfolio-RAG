"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  disabled: boolean;
  onTranscript: (text: string) => void;
  onStatus: (status: string, active: boolean) => void;
  onError: (message: string) => void;
};

export function Dictation({ disabled, onTranscript, onStatus, onError }: Props) {
  const [phase, setPhase] = useState<"idle" | "permission" | "recording" | "transcribing">("idle");
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const upload = useRef<AbortController | null>(null);
  const mounted = useRef(false);
  const [voiceLevel, setVoiceLevel] = useState(0);
  const analyser = useRef<AnalyserNode | null>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const animationFrame = useRef<number | null>(null);

  function release() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    if (animationFrame.current !== null) cancelAnimationFrame(animationFrame.current);
    animationFrame.current = null;
    analyser.current?.disconnect(); analyser.current = null;
    void audioContext.current?.close(); audioContext.current = null;
    setVoiceLevel(0);
  }

  function watchVoiceLevel(media: MediaStream) {
    try {
      const context = new AudioContext();
      const meter = context.createAnalyser();
      meter.fftSize = 256;
      context.createMediaStreamSource(media).connect(meter);
      const samples = new Uint8Array(meter.fftSize);
      audioContext.current = context; analyser.current = meter;
      const sample = () => {
        if (!mounted.current || !analyser.current) return;
        meter.getByteTimeDomainData(samples);
        const rms = Math.sqrt(samples.reduce((sum, value) => sum + (value - 128) ** 2, 0) / samples.length) / 128;
        setVoiceLevel(rms < .035 ? 0 : Math.min(1, (rms - .035) * 2.8));
        animationFrame.current = requestAnimationFrame(sample);
      };
      void context.resume().then(sample).catch(() => {});
    } catch { /* Recording continues when a browser cannot expose level metering. */ }
  }

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (recorder.current) {
        recorder.current.onstop = null;
        recorder.current.onerror = null;
        if (recorder.current.state !== "inactive") recorder.current.stop();
      }
      release();
      upload.current?.abort();
    };
  }, []);

  function finish() {
    if (!mounted.current) return;
    setPhase("idle");
    onStatus("", false);
  }

  async function start() {
    if (phase !== "idle" || disabled) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      onError("Microphone recording isn't available in this browser. You can still type your question.");
      return;
    }
    setPhase("permission");
    onError("");
    onStatus("Allow microphone access to dictate a question.", true);
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) { media.getTracks().forEach((track) => track.stop()); return; }
      stream.current = media;
      watchVoiceLevel(media);
      const mimeType = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"]
        .find((type) => MediaRecorder.isTypeSupported(type));
      if (!mimeType) throw new Error("This browser can't record a supported audio format. Please type your question.");
      const recording = new MediaRecorder(media, { mimeType, audioBitsPerSecond: 64000 });
      recorder.current = recording;
      const parts: Blob[] = [];
      let bytes = 0;
      let tooLarge = false;
      const started = Date.now();
      recording.ondataavailable = ({ data }) => {
        bytes += data.size;
        if (bytes > 3_000_000) { tooLarge = true; if (recording.state !== "inactive") recording.stop(); }
        else if (data.size) parts.push(data);
      };
      recording.onerror = () => {
        recording.onstop = null;
        release();
        onError("Recording was interrupted. Please try again or type your question.");
        finish();
      };
      recording.onstop = async () => {
        release();
        if (!mounted.current) return;
        if (tooLarge || !bytes || Date.now() - started < 700) {
          onError(tooLarge ? "The recording is too large. Please record a shorter question." : "The recording was too short. Please try again.");
          finish();
          return;
        }
        setPhase("transcribing");
        onStatus("Transcribing your question…", true);
        upload.current = new AbortController();
        try {
          const form = new FormData();
          const extension = mimeType.includes("mp4") ? "mp4" : mimeType.includes("ogg") ? "ogg" : "webm";
          form.append("audio", new Blob(parts, { type: mimeType }), `question.${extension}`);
          const response = await fetch("/api/transcribe", { method: "POST", body: form,
            signal: AbortSignal.any([upload.current.signal, AbortSignal.timeout(45000)]) });
          const result = await response.json() as { text?: string; error?: string };
          if (!response.ok || !result.text?.trim()) throw new Error(result.error || "No speech was recognized. Please try again.");
          if (mounted.current) onTranscript(result.text.trim());
        } catch (error) {
          if (mounted.current) onError(error instanceof Error ? error.message : "Transcription is unavailable. Please type your question.");
        } finally { upload.current = null; finish(); }
      };
      recording.start(1000);
      timer.current = setTimeout(() => { if (recording.state !== "inactive") recording.stop(); }, 60000);
      setPhase("recording");
      onStatus("Recording · tap stop to transcribe (up to 60s).", true);
    } catch (error) {
      release();
      if (mounted.current) {
        onError(error instanceof DOMException && ["NotAllowedError", "PermissionDeniedError"].includes(error.name)
          ? "Microphone access was denied. Enable it in your browser or type your question."
          : error instanceof Error ? error.message : "The microphone couldn't be opened. Please type your question.");
        finish();
      }
    }
  }

  const recording = phase === "recording";
  return <button type="button" className={`icon-button microphone ${recording ? "is-recording" : ""}`}
    style={{ "--voice-level": voiceLevel } as React.CSSProperties} data-voice-active={voiceLevel > 0}
    disabled={disabled || phase === "permission" || phase === "transcribing"}
    aria-label={recording ? "Stop recording and transcribe" : "Dictate a question"}
    title={recording ? "Stop recording and transcribe" : "Dictate a question · audio is sent to Groq"}
    onClick={() => recording ? recorder.current?.stop() : void start()}>
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {recording ? <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" /> : <>
        <rect x="9" y="3" width="6" height="12" rx="3" stroke="currentColor" strokeWidth="1.7" />
        <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </>}
    </svg>
  </button>;
}
