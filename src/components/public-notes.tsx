"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Markdown } from "./markdown";

type NoteSummary = { id: string; title: string; category: string; updated: string };
type Note = NoteSummary & { text: string };

export function PublicNotes({ category = "all" }: { category?: string }) {
  const [notes, setNotes] = useState<NoteSummary[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/notes").then(async (response) => {
      if (!response.ok) throw new Error("The notes are temporarily unavailable.");
      setNotes((await response.json()).sources || []);
    }).catch((reason) => setError(reason instanceof Error ? reason.message : "The notes are temporarily unavailable."));
  }, []);
  const shown = notes.filter((note) => category === "all" || note.category === category);
  return <div className="note-list" aria-live="polite">
    {error && <p role="alert">{error}</p>}
    {shown.map((note) => <Link key={note.id} href={`/sources/${note.id}`}><span className="tiny-label">{note.category}</span><h2>{note.title}</h2><p>Reviewed {note.updated}<span aria-hidden="true"> ↗</span></p></Link>)}
  </div>;
}

export function PublicNote() {
  const params = useParams<{ id: string }>();
  const [note, setNote] = useState<Note | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch(`/api/notes?id=${encodeURIComponent(params.id)}`).then(async (response) => {
      if (!response.ok) throw new Error("That note is not available.");
      setNote(await response.json());
    }).catch((reason) => setError(reason instanceof Error ? reason.message : "That note is not available."));
  }, [params.id]);
  if (error) return <main className="reading-page"><Link className="back-link" href="/sources">← All notes</Link><h1>That note isn’t available.</h1><p>{error}</p></main>;
  if (!note) return <main className="reading-page"><p className="thinking">Loading note…</p></main>;
  return <main className="reading-page"><Link className="back-link" href="/sources">← All notes</Link><div className="note-meta"><span>{note.category}</span><span>Reviewed {note.updated}</span></div><article><Markdown text={note.text} /></article><div className="reading-footer"><Link href="/#ask">Ask Ditto about this work ↗</Link><Link href="/">Back to the portfolio</Link></div></main>;
}
