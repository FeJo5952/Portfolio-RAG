import type { Metadata } from "next";
import Link from "next/link";
import { loadIndex } from "@/lib/index-store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "About — Felix John" };

const projects = [
  {
    file: "Projects/Personal Knowledge RAG.md", category: "Retrieval & language models",
    title: "An assistant for my own notes",
    description: "A local question-answering system over my Obsidian vault. It combines semantic search, BM25, a PostgreSQL catalog, and a Streamlit interface. Small evaluations helped me compare retrieval methods and identify where answer quality still needed work.",
    tags: ["Python", "Ollama", "ChromaDB", "BM25", "PostgreSQL"],
  },
  {
    file: "Projects/Workspace Rental ML.md", category: "Applied machine learning",
    title: "Predicting workspace price tiers",
    description: "An IIT Madras tabular classification project: preparing rental listings, building preprocessing pipelines, engineering features, and comparing models. The work emphasizes macro F1, class-level errors, leakage, and keeping validation results tied to the experiment that produced them.",
    tags: ["scikit-learn", "LightGBM", "XGBoost", "CatBoost"],
  },
  {
    file: "Projects/Premier League Elo.md", category: "Data analysis & visualization",
    title: "Premier League Elo ratings",
    description: "Historical football results turned into team ratings and an interactive dashboard. The views explore ratings across seasons, individual matches, and the largest single-season gains and losses.",
    tags: ["pandas", "Plotly", "Streamlit"],
  },
];

export default function About() {
  const sources = loadIndex().sources;
  const sourceLink = (file: string) => {
    const source = sources.find((item) => item.path === file);
    return source ? `/sources/${source.id}` : "/sources";
  };
  return (
    <main className="about-page">
      <section className="about-intro" aria-labelledby="about-title">
        <div>
          <p className="eyebrow">About</p>
          <h1 id="about-title">Felix John<span className="accent">.</span></h1>
          <p className="about-lead">Working with data.<br />Learning by building.</p>
        </div>
        <div className="about-intro-copy">
          <p>My background is in economics. Over time, my work and interests have moved toward software, data analysis, machine learning, and AI applications.</p>
          <p>I enjoy turning a question into something that works: a data pipeline, an API, a dashboard, or an assistant that can find useful information. I’m particularly interested in understanding the decisions behind a system and improving it through experiments.</p>
          <a className="text-link" href="https://github.com/FeJo5952" target="_blank" rel="noopener noreferrer">Find me on GitHub <span aria-hidden="true">↗</span></a>
        </div>
      </section>
      <section className="about-section" aria-labelledby="background-title">
        <div className="section-heading"><p className="eyebrow">01 / Background</p><h2 id="background-title">Economics, then data science.</h2></div>
        <div className="section-body">
          <p>I completed a BA Economics (Honours) at Christ University, Bengaluru, from 2021 to 2024. Before that, I studied Physics, Chemistry, Mathematics, and Computer Science at Sainik School Kazhakootam.</p>
          <p>I’m currently pursuing the IIT Madras Direct Entry Diploma in Data Science. My coursework and notes cover mathematics, statistics, business data management, machine learning foundations, techniques, and practice.</p>
          <p>Alongside formal study, I build projects and contribute to open source. This portfolio brings together those projects and selected learning notes, with the evidence and limitations available to read.</p>
          <Link className="text-link" href={sourceLink("Profile/Education and skills.md")}>Education and skills <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
      <section className="about-section" aria-labelledby="experience-title">
        <div className="section-heading"><p className="eyebrow">02 / Experience</p><h2 id="experience-title">From analysis to implementation.</h2></div>
        <div className="section-body experience-list">
          <div className="experience-entry">
            <div className="entry-heading"><h3>Parentof</h3><span>Data Analyst</span></div>
            <p>My work grew from analysis, Excel, and Python scripts into ML pipelines, API services, and cloud deployment. The experience includes FastAPI and GCP Cloud Run / Cloud Build service work.</p>
            <p>A recommendation prototype using XGBoost was qualitatively compared with coaches’ expectations. That prototype is separate from the scoring and reporting services deployed on GCP.</p>
            <Link className="text-link" href={sourceLink("Experience/Parentof.md")}>Read the experience summary <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="experience-entry">
            <div className="entry-heading"><h3>Deloitte</h3><span>Analyst</span></div>
            <p>I worked on CSR analysis and impact valuation, using Excel analysis, written reports, and presentations. The experience strengthened my interest in analytical problem solving and helped shape my move toward building practical software and data systems.</p>
            <Link className="text-link" href={sourceLink("Experience/Deloitte.md")}>Read the experience summary <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </section>
      <section className="about-section work-section" id="work" aria-labelledby="work-title">
        <div className="section-heading"><p className="eyebrow">03 / Selected work</p><h2 id="work-title">A few things I’ve built.</h2></div>
        <div className="section-body project-list">
          {projects.map((project, i) => <Link className="project" key={project.file} href={sourceLink(project.file)}>
            <div className="project-topline"><span className="project-number">0{i + 1}</span><span className="tiny-label">{project.category}</span><span className="project-arrow" aria-hidden="true">↗</span></div>
            <h3>{project.title}</h3><p>{project.description}</p>
            <div className="tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
          </Link>)}
        </div>
      </section>
      <section className="about-section" aria-labelledby="contributions-title">
        <div className="section-heading"><p className="eyebrow">04 / Open source</p><h2 id="contributions-title">Working in an existing codebase.</h2></div>
        <div className="section-body">
          <p>I contributed two merged changes to the Python <strong>icalendar</strong> library: a typed, case-insensitive enum lookup and a fix for enum members that failed to round-trip through pickle.</p>
          <p>The work included reproducing behavior, checking history, writing regression tests, working with type hints, and responding to maintainer feedback. The contribution notes also document the use of AI assistance.</p>
          <div className="contribution-links"><a href="https://github.com/collective/icalendar/pull/1933" target="_blank" rel="noopener noreferrer">PR #1933 <span aria-hidden="true">↗</span></a><a href="https://github.com/collective/icalendar/pull/1961" target="_blank" rel="noopener noreferrer">PR #1961 <span aria-hidden="true">↗</span></a></div>
          <Link className="text-link" href={sourceLink("Contributions/icalendar.md")}>The issues, fixes, and review process <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
      <section className="about-section" aria-labelledby="tools-title">
        <div className="section-heading"><p className="eyebrow">05 / Tools & interests</p><h2 id="tools-title">What I work with.</h2></div>
        <div className="section-body">
          <p>These tools appear across my work, projects, and coursework. My experience varies by topic, and I’m continuing to deepen it.</p>
          <dl className="tool-list">
            <div><dt>Analysis</dt><dd>Python, SQL, pandas, NumPy, Excel, Plotly</dd></div>
            <div><dt>Machine learning</dt><dd>scikit-learn, XGBoost, LightGBM, CatBoost</dd></div>
            <div><dt>Applications</dt><dd>FastAPI, Streamlit, GCP Cloud Run, Cloud Build</dd></div>
            <div><dt>Retrieval</dt><dd>Embeddings, BM25, hybrid search, Ollama, ChromaDB</dd></div>
            <div><dt>Engineering</dt><dd>Git, pytest, type hints, mypy, Ruff</dd></div>
          </dl>
          <p>Outside the implementation details, I’m interested in useful personal software, football analytics, statistics, and learning how to make ML and AI systems more reliable.</p>
        </div>
      </section>
    </main>
  );
}
