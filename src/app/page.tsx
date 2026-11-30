import Link from "next/link";
import { Chat } from "@/components/chat";
import { config } from "@/lib/config";
import { loadIndex } from "@/lib/index-store";

export const dynamic = "force-dynamic";
export default function Home() {
  const index = loadIndex();
  const chatReady = config.chatEnabled && !!config.groqKey && !!config.geminiKey && !!index.manifest.embedding;
  const selected = [
    { file: "Projects/Personal Knowledge RAG.md", number: "01", label: "RETRIEVAL & LANGUAGE MODELS", title: "An assistant for my own notes", description: "Local models, hybrid retrieval, a SQL catalog, and evaluations that show where the answers still fall short.", tags: ["Python", "Ollama", "BM25", "PostgreSQL"] },
    { file: "Projects/Workspace Rental ML.md", number: "02", label: "APPLIED MACHINE LEARNING", title: "Predicting workspace price tiers", description: "A tabular classification workflow: preprocessing, model comparisons, and careful validation.", tags: ["scikit-learn", "LightGBM", "XGBoost"] },
    { file: "Projects/Premier League Elo.md", number: "03", label: "DATA ANALYSIS & VISUALIZATION", title: "Football, through an Elo lens", description: "Historical Premier League results turned into team ratings and an interactive dashboard.", tags: ["pandas", "Plotly", "Streamlit"] },
  ];
  const contribution = index.sources.find((s) => s.path === "Contributions/icalendar.md")!;
  return <main>
    <header className="site-header"><Link className="wordmark" href="/" aria-label="Felix John home">fj<span>.</span></Link>
      <nav aria-label="Main navigation"><a href="#work">Selected work</a><Link href="/sources">Notes</Link><a href="https://github.com/FeJo5952" target="_blank" rel="noopener noreferrer">GitHub ↗</a></nav></header>
    <div className="page-grid"><div className="portfolio-column">
      <section className="hero"><div className="eyebrow"><span />DATA · SOFTWARE · APPLIED ML</div><h1>Felix John<span>.</span></h1>
        <p className="hero-lead">An economics background.<br />A growing body of things built.</p>
        <p className="hero-description">I work with Python, SQL, and machine learning to turn analytical questions into working tools. Here’s the work—and the thinking behind it.</p>
        <div className="hero-links"><a href="#work" className="primary-link">Explore the work <span aria-hidden="true">↓</span></a><a href="#ask" className="secondary-link">Ask me through my notes ↗</a></div>
        <div className="background-strip"><div><span className="tiny-label">BACKGROUND</span><p>Economics, Christ University</p></div><div><span className="tiny-label">CONTINUING STUDY</span><p>Data Science, IIT Madras</p></div></div>
      </section>
      <section className="work-section" id="work"><div className="section-title"><h2>Selected work</h2><span>TOOLS, EXPERIMENTS & CONTRIBUTIONS</span></div>
        <div className="project-list">{selected.map((project) => {
          const source = index.sources.find((s) => s.path === project.file)!;
          return <Link className="project" key={project.number} href={`/sources/${source.id}`}><span className="project-number">{project.number}</span><div><span className="tiny-label">{project.label}</span><h3>{project.title}</h3><p>{project.description}</p><div className="tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></div><span className="project-arrow" aria-hidden="true">↗</span></Link>;
        })}</div>
      </section>
      <section className="contribution-block"><span className="tiny-label">WORKING IN AN EXISTING CODEBASE</span><h2>Small changes. Useful fixes.</h2><p>Two merged contributions to Python’s <strong>icalendar</strong> library: a typed enum lookup and a pickle round-trip fix, with regression tests and maintainer review.</p><Link href={`/sources/${contribution.id}`}>Read the contribution notes <span aria-hidden="true">↗</span></Link></section>
      <section className="experience-block"><div className="section-title"><h2>Where I’ve worked</h2></div><div className="experience-row"><strong>Parentof</strong><span>Data analysis, ML pipelines & APIs</span></div><div className="experience-row"><strong>Deloitte</strong><span>CSR analysis & impact valuation</span></div><Link href="/sources?category=experience">Read the experience summaries ↗</Link></section>
      <footer><span>Felix John</span><p>Project evidence, learning notes, and room to keep improving.</p><Link href="/sources">Browse all {index.sources.length} notes ↗</Link></footer>
    </div><aside className="assistant-column"><Chat chatReady={chatReady} questionLimit={config.questionChars} historyLimit={config.historyMessages} /></aside></div>
  </main>;
}
