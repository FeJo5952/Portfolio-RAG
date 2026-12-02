"use client";
import { useEffect, useRef, useState } from "react";
import { Markdown } from "./markdown";
import { Dictation } from "./dictation";
type ChatMessage = { role: "user" | "assistant"; content: string };
type PublicSource = { id: string; title: string; category: string; section: string; excerpt: string };

type Message = ChatMessage & { sources?: PublicSource[]; error?: string };
const suggestions = [
  { label: "Experience", question: "What has Felix worked on?" },
  { label: "Projects", question: "Tell me about the projects Felix has built." },
  { label: "Open source", question: "Tell me about his open-source contributions." },
  { label: "Python & ML", question: "How has Felix used Python and machine learning?" },
];

function SourceList({ sources }: { sources: PublicSource[] }) {
  const notes = new Map<string, { source: PublicSource; labels: string[] }>();
  sources.forEach((source, index) => {
    const existing = notes.get(source.id);
    const label = `S${index + 1}`;
    if (existing) existing.labels.push(label);
    else notes.set(source.id, { source, labels: [label] });
  });
  return <details className="sources"><summary>Read the sources <span>{notes.size}</span></summary>
    {Array.from(notes.values()).map(({ source, labels }) =>
      <a className="source-link" href={`/sources/${source.id}`} key={source.id} target="_blank" rel="noopener noreferrer">
        <span>{labels.join(", ")}</span><div><strong>{source.title}</strong></div><span aria-hidden="true">↗</span>
      </a>)}
  </details>;
}

export function Chat() {
  const [chatReady, setChatReady] = useState(false);
  const [questionLimit, setQuestionLimit] = useState(1000);
  const [historyLimit, setHistoryLimit] = useState(6);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [retryConversation, setRetryConversation] = useState<ChatMessage[] | null>(null);
  const [dictating, setDictating] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("");
  const abort = useRef<AbortController | null>(null);
  const bottom = useRef<HTMLDivElement | null>(null);
  useEffect(() => { if (messages.length) bottom.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [messages]);
  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    fetch("/api/status").then((response) => response.json()).then((status: { chat?: boolean; questionLimit?: number; historyLimit?: number }) => {
      setChatReady(!!status.chat);
      if (status.questionLimit) setQuestionLimit(status.questionLimit);
      if (status.historyLimit) setHistoryLimit(status.historyLimit);
    }).catch(() => setChatReady(false));
  }, []);

  async function ask(question: string, retry = false) {
    if (busy || dictating || !question.trim() || Array.from(question).length > questionLimit) return;
    const conversation = retry && retryConversation ? retryConversation : [...messages.filter((m) => !!m.content && !m.error).map(({ role, content }) => ({ role, content })).slice(-historyLimit),
      { role: "user" as const, content: question.trim() }];
    setMessages((current) => retry
      ? [...current.slice(0, -1), { role: "assistant", content: "" }]
      : [...current, { role: "user", content: question.trim() }, { role: "assistant", content: "" }]);
    setRetryConversation(conversation);
    if (!retry) setInput("");
    setError(""); setBusy(true);
    abort.current = new AbortController();
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversation }), signal: abort.current.signal });
      if (!response.ok) {
        let message = "Ditto is unavailable right now. Please try again shortly.";
        if (response.headers.get("content-type")?.includes("application/json")) {
          try {
            const data = await response.json() as { error?: unknown };
            if (typeof data.error === "string" && data.error.trim()) message = data.error;
          } catch { /* Keep the friendly message if the server response is invalid. */ }
        }
        throw new Error(message);
      }
      if (!response.body) throw new Error("The answer couldn't be loaded.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let pending = "";
      let completed = false;
      try {
        while (true) {
          const { done, value } = await reader.read();
          pending += done ? decoder.decode() : decoder.decode(value, { stream: true });
          const lines = pending.split(/\r?\n/); pending = lines.pop() || "";
          if (done && pending) lines.push(pending);
          for (const line of lines) {
            if (!line.startsWith("data:")) continue;
            let data: { type: string; text?: string; sources?: PublicSource[]; message?: string };
            try { data = JSON.parse(line.slice(5).trim()); }
            catch { throw new Error("Ditto's response was interrupted. Please try again."); }
            if (data.type === "error") throw new Error(data.message || "The answer was interrupted.");
            if (data.type === "done") completed = true;
            if (data.type === "sources" || data.type === "delta") {
              setMessages((current) => current.map((message, i) => i === current.length - 1
                ? { ...message, ...(data.sources ? { sources: data.sources } : {}), content: message.content + (data.text || "") } : message));
            }
          }
          if (done) break;
        }
        if (!completed) throw new Error("The answer was interrupted. Please try again.");
        setRetryConversation(null);
      } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
    } catch (caught) {
      const message = caught instanceof Error && caught.name === "AbortError" ? "Response stopped." : caught instanceof TypeError ? "Couldn't connect to Ditto. Please check your connection and try again." : caught instanceof Error ? caught.message : "Something went wrong. Please try again.";
      setError(message);
      setMessages((current) => current.map((item, i) => i === current.length - 1 ? { ...item, error: message } : item));
    } finally { setBusy(false); abort.current = null; }
  }

  return <section className="chat-panel" data-empty={!messages.length} id="ask" aria-label="Felix's AI assistant">
    {!!messages.length && <div className="chat-controls"><button className="icon-button new-chat" aria-label="New chat" title="New chat" disabled={busy || dictating} onClick={() => { setMessages([]); setInput(""); setError(""); setRetryConversation(null); }}>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7M15.5 3.5a2.12 2.12 0 0 1 3 3L11 14l-4 1 1-4 7.5-7.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <span className="icon-tooltip" aria-hidden="true">New chat</span>
    </button></div>}
    <div className="conversation" role="log" aria-live="polite" aria-relevant="additions text">
      <div className="chat-welcome">
        <h1>  Hi, I am <span className="accent">Ditto</span><span className="greeting-dots" aria-hidden="true">....</span></h1>
        <p>Felix’s personal AI assistant. I'm here to guide you about his work, projects, and interests.</p>
      </div>
      {messages.map((message, i) => <div className={`message ${message.role}`} key={i}>
        <span className="message-label">{message.role === "user" ? "You" : "Ditto"}</span>
        {message.content ? <Markdown text={message.content} sources={message.sources} /> : !message.error && <span className="thinking">Looking through the notes<span>…</span></span>}
        {!!message.sources?.length && <SourceList sources={message.sources} />}
      </div>)}
      <div ref={bottom} />
    </div>
    {error && <div className="chat-error" role="alert"><span>{error}</span>{retryConversation && <button type="button" disabled={busy || dictating} onClick={() => ask(retryConversation[retryConversation.length - 1].content, true)}>Retry</button>}</div>}
    <form className="composer" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
      <label className="sr-only" htmlFor="question">Ask about Felix's work</label>
      <textarea id="question" rows={1} value={input} onChange={(e) => setInput(e.target.value)} placeholder="What would you like to know about Felix?" disabled={busy || dictating} aria-invalid={Array.from(input).length > questionLimit} aria-describedby={Array.from(input).length > questionLimit ? "question-limit" : undefined}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(input); } }} />
      <div className="composer-bottom"><span role="status" id="question-limit">{Array.from(input).length > questionLimit ? `Please keep your question to ${questionLimit} characters or fewer.` : voiceStatus || (busy ? "Reading the notes…" : "Answers with sources")}</span><div className="composer-actions">
        {chatReady && <Dictation disabled={busy} onTranscript={(text) => { setInput((current) => `${current}${current.trim() ? " " : ""}${text}`); setError(""); }}
          onStatus={(status, active) => { setVoiceStatus(status); setDictating(active); }} onError={setError} />}
        {busy
        ? <button type="button" className="send" onClick={() => abort.current?.abort()}>Stop</button>
        : <button className="send" type="submit" disabled={!input.trim() || dictating || Array.from(input).length > questionLimit} aria-label="Send message"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></button>}</div></div>
    </form>
    {!messages.length && <div className="suggestions" aria-label="Suggested questions">{suggestions.map(({ label, question }) => <button key={label} disabled={busy || dictating} onClick={() => ask(question)}>{label}<span aria-hidden="true">↗</span></button>)}</div>}
  </section>;
}
