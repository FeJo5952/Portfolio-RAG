"use client";
import { useEffect, useRef, useState } from "react";
import { Markdown } from "./markdown";
import type { ChatMessage, PublicSource } from "@/lib/types";

type Message = ChatMessage & { sources?: PublicSource[]; error?: string };
const suggestions = ["What has Felix worked on?", "Tell me about his open-source contributions.", "How does his RAG project work?", "How has he used XGBoost?"];

export function Chat({ chatReady, questionLimit, historyLimit }: { chatReady: boolean; questionLimit: number; historyLimit: number }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const abort = useRef<AbortController | null>(null);
  const bottom = useRef<HTMLDivElement | null>(null);
  useEffect(() => { if (messages.length) bottom.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [messages]);
  useEffect(() => () => abort.current?.abort(), []);

  async function ask(question: string) {
    if (busy || !question.trim()) return;
    const conversation = [...messages.filter((m) => !!m.content && !m.error).map(({ role, content }) => ({ role, content })).slice(-historyLimit),
      { role: "user" as const, content: question.trim() }];
    setMessages((current) => [...current, { role: "user", content: question.trim() }, { role: "assistant", content: "" }]);
    setInput(""); setError(""); setBusy(true);
    abort.current = new AbortController();
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversation }), signal: abort.current.signal });
      if (!response.ok) {
        const data = await response.json() as { error?: string };
        throw new Error(data.error || "The request couldn't be completed.");
      }
      if (!response.body) throw new Error("The answer couldn't be loaded.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let pending = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          pending += done ? decoder.decode() : decoder.decode(value, { stream: true });
          const lines = pending.split(/\r?\n/); pending = lines.pop() || "";
          if (done && pending) lines.push(pending);
          for (const line of lines) {
            if (!line.startsWith("data:")) continue;
            const data = JSON.parse(line.slice(5).trim()) as { type: string; text?: string; sources?: PublicSource[]; message?: string };
            if (data.type === "error") throw new Error(data.message || "The answer was interrupted.");
            if (data.type === "sources" || data.type === "delta") {
              setMessages((current) => current.map((message, i) => i === current.length - 1
                ? { ...message, ...(data.sources ? { sources: data.sources } : {}), content: message.content + (data.text || "") } : message));
            }
          }
          if (done) break;
        }
      } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
    } catch (caught) {
      const message = caught instanceof Error && caught.name === "AbortError" ? "Response stopped." : caught instanceof Error ? caught.message : "Please try again.";
      setError(message);
      setMessages((current) => current.map((item, i) => i === current.length - 1 ? { ...item, error: message } : item));
    } finally { setBusy(false); abort.current = null; }
  }

  return <section className="chat-panel" id="ask" aria-label="Portfolio assistant">
    <div className="chat-heading"><div><span className="tiny-label">ASK THE PORTFOLIO</span><h2>A little more context.</h2></div>
      <span className="status"><span className="status-dot" />{chatReady ? "AI assistant" : "Search preview"}</span></div>
    <div className="conversation" role="log" aria-live="polite" aria-relevant="additions text">
      {!messages.length && <div className="chat-welcome"><span className="assistant-mark" aria-hidden="true">fj.</span>
        <h3>What would you like to know?</h3><p>Explore the work, the decisions behind it, and the learning along the way.</p>
        <div className="suggestions">{suggestions.map((question) => <button key={question} onClick={() => ask(question)}>{question}<span aria-hidden="true">↗</span></button>)}</div>
        <p className="welcome-note">{chatReady ? "Answers draw on curated notes and link to their sources." : "Browse matching notes while the AI connection is being prepared."}</p>
      </div>}
      {messages.map((message, i) => <div className={`message ${message.role}`} key={i}>
        <span className="message-label">{message.role === "user" ? "YOU" : "PORTFOLIO ASSISTANT"}</span>
        {message.content ? <Markdown text={message.content} sources={message.sources} /> : !message.error && <span className="thinking">Looking through the notes<span>…</span></span>}
        {!!message.sources?.length && <details className="sources"><summary>Read the sources <span>{new Set(message.sources.map((s) => s.id)).size}</span></summary>
          {message.sources.map((source, number) => <a className="source-link" href={`/sources/${source.id}`} key={`${source.id}-${number}`} target="_blank" rel="noopener noreferrer"><span>S{number + 1}</span><div><strong>{source.title}</strong><small>{source.section}</small></div><span aria-hidden="true">↗</span></a>)}
        </details>}
      </div>)}
      <div ref={bottom} />
    </div>
    {error && <div className="chat-error" role="alert">{error}</div>}
    <form className="composer" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
      <label className="sr-only" htmlFor="question">Ask about Felix's work</label>
      <textarea id="question" rows={2} maxLength={questionLimit} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about a project, skill, or experience…" disabled={busy}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(input); } }} />
      <div className="composer-bottom"><span>{busy ? "Reading and responding" : "Follow-up questions welcome"}</span>{busy
        ? <button type="button" className="send" onClick={() => abort.current?.abort()}>Stop</button>
        : <button className="send" type="submit" disabled={!input.trim()}>{chatReady ? "Ask" : "Search"}<span aria-hidden="true">↑</span></button>}</div>
    </form>
    <div className="chat-footnote"><span>Grounded in project & learning notes.</span>{!!messages.length && <button disabled={busy} onClick={() => { setMessages([]); setError(""); }}>Clear conversation</button>}</div>
  </section>;
}
