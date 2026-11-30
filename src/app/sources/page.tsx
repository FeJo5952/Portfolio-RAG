import Link from "next/link";
import { loadIndex } from "@/lib/index-store";
export const dynamic = "force-dynamic";
export default async function Sources({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const sources = loadIndex().sources.filter((source) => !category || source.category === category);
  return <main className="reading-page"><Link className="back-link" href="/">← Back to the portfolio</Link><span className="eyebrow">THE KNOWLEDGE COLLECTION</span><h1>Notes behind the answers.</h1><p className="reading-intro">Professional summaries, project evidence, and technical learning. Each note keeps its scope and limitations with the facts.</p>
    <nav className="filters" aria-label="Filter notes">{["all", "profile", "experience", "project", "contribution", "learning"].map((item) => <Link key={item} className={(category || "all") === item ? "active" : ""} href={item === "all" ? "/sources" : `/sources?category=${item}`}>{item}</Link>)}</nav>
    <div className="note-list">{sources.map((source) => <Link key={source.id} href={`/sources/${source.id}`}><span className="tiny-label">{source.category}</span><h2>{source.title}</h2><p>Reviewed {source.updated}<span aria-hidden="true"> ↗</span></p></Link>)}</div></main>;
}
