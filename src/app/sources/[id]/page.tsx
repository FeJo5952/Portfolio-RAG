import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/markdown";
import { loadIndex } from "@/lib/index-store";
export const dynamic = "force-dynamic";
export default async function SourcePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const source = loadIndex().sources.find((item) => item.id === id);
  if (!source) notFound();
  return <main className="reading-page"><Link className="back-link" href="/sources">← All portfolio notes</Link><div className="note-meta"><span>{source.category}</span><span>Reviewed {source.updated}</span></div><article><Markdown text={source.text} /></article><div className="reading-footer"><Link href="/#ask">Ask about this work ↗</Link><Link href="/">Back to the portfolio</Link></div></main>;
}
