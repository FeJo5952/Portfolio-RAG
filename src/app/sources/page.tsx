import Link from "next/link";
import { PublicNotes } from "@/components/public-notes";
export default async function Sources({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category = "all" } = await searchParams;
  return <main className="reading-page"><Link className="back-link" href="/">← Back to the portfolio</Link><span className="eyebrow">THE KNOWLEDGE COLLECTION</span><h1>Notes behind the answers.</h1><p className="reading-intro">First-person notes on my background, experience, projects, and learning.</p>
    <nav className="filters" aria-label="Filter notes">{["all", "profile", "experience", "project", "contribution", "learning"].map((item) => <Link key={item} className={category === item ? "active" : ""} href={item === "all" ? "/sources" : `/sources?category=${item}`}>{item}</Link>)}</nav>
    <PublicNotes category={category} /></main>;
}
