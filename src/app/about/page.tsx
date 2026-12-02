import type { Metadata } from "next";
import Image from "next/image";
import parentofLogo from "../parentof-icon.png";
import deloitteLogo from "../deloitte-icon.png";
export const metadata: Metadata = { title: "About — Felix John" };

const projects = [
  {
    file: "Projects/Portfolio RAG.md", category: "Retrieval & language models",
    url: "https://github.com/FeJo5952/Portfolio-RAG",
    title: "Personal and portfolio RAG assistants",
    description: "Two source-grounded assistants: a local question-answering system over my Obsidian vault, and this public recruiter-facing portfolio. The local app combines semantic search, BM25, a PostgreSQL catalog, and Streamlit; the portfolio uses a versioned in-memory hybrid index.",
    tags: ["Python", "Next.js", "Ollama", "ChromaDB", "BM25"],
  },
  {
    file: "Projects/Premier League Elo.md", category: "Data analysis & visualization",
    url: "https://github.com/FeJo5952/Premier-League_Elo-Ratings",
    title: "Premier League Elo analysis",
    description: "My first substantial Python project. It combines football data analysis with a team rating system and interactive dashboard. Working through match data and presenting the results helped me get comfortable with Python and sparked my interest in data analysis.",
    tags: ["pandas", "Plotly", "Streamlit"],
  },
];

function SectionIcon({ kind }: { kind: "education" | "interests" | "rag" | "football" | "contribution" | "skills" }) {
  const paths = {
    education: <><path d="m3 9 9-5 9 5-9 5-9-5Z"/><path d="M6 11v5c3 3 9 3 12 0v-5M21 9v6"/></>,
    interests: <><path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9Z"/></>,
    rag: <><path d="M6 4h9l3 3v13H6z"/><path d="M14 4v4h4M9 12h6M9 15h6"/><circle cx="16.5" cy="17.5" r="2.5"/><path d="m18.5 19.5 2 2"/></>,
    football: <><circle cx="12" cy="12" r="8"/><path d="m12 8-3 2 1 4h4l1-4-3-2ZM12 4v4M4.5 10l4.5 1M19.5 10 15 11M7 18l3-4M17 18l-3-4"/></>,
    contribution: <><circle cx="7" cy="6" r="2"/><circle cx="17" cy="6" r="2"/><circle cx="7" cy="18" r="2"/><path d="M7 8v8M17 8v2a4 4 0 0 1-4 4h-2a4 4 0 0 0-4 4"/></>,
    skills: <><path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/></>,
  };
  return <span className="section-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{paths[kind]}</svg></span>;
}

export default function About() {
  return (
    <main className="about-page">
      <section className="about-intro" aria-labelledby="about-title">
        <div className="about-name-row">
          <h1 id="about-title">Hi, I'm Felix John<span className="accent">.</span></h1>
          <a className="resume-link" href="https://drive.google.com/file/d/1tu847yYp_X7SnOcKzrN2p5CG7xVhMFw7/view?usp=drive_link" target="_blank" rel="noopener noreferrer" title="Open my resume in Google Drive to view or download it">Download Resume <span aria-hidden="true">↗</span></a>
        </div>
        <div className="about-intro-copy">
          <p>I’m a 23-year-old economics graduate based in Bengaluru. I’ve always been interested in finance, mathematics, and statistics, especially how they can help us understand and solve problems in everyday life.</p>
          <p>As I was in the final year of my degree between 2023 to 2024, I began seeing AI become part of everyday life. Tools like ChatGPT was quite new and it changed how I thought about learning and building things. I could explore an unfamiliar idea, understand how something worked, and start turning a question into a working solution. It made me curious about what I could build myself.</p>
          <p>That curiosity drew me toward data science and machine learning. I wanted to understand the ideas and algorithms behind these systems and learn how to use them to make useful products. What motivates me is the chance to build something that I couldn't have done before and that makes a task easier or has a positive impact on someone’s life.</p>
          <p>I enjoy building things I can use myself, contributing to projects, and learning as I go. Each project gives me a reason to understand something new, try it out, and improve it. That’s how I want to keep growing: by building, asking questions (shamelessly), and putting what I learn into practice.</p>
          <div className="about-contact" aria-label="Contact and profiles">
            <a className="text-link" href="mailto:felixjohn5952@gmail.com">Email <span aria-hidden="true">↗</span></a>
            <a className="text-link" href="https://www.linkedin.com/in/felixjohn5952/" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
            <a className="text-link" href="https://github.com/FeJo5952" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </section>
      <hr className="about-divider" />
      <section className="about-section" aria-labelledby="background-title">
        <div className="section-heading"><p className="eyebrow">01 / Background</p><h2 id="background-title">Economics, then data science.</h2></div>
        <div className="section-cards">
        <div className="section-body">
          <div className="card-heading"><SectionIcon kind="education" /><h3>Education &amp; background</h3></div>
          <p>I completed a BA Economics (Honours) at Christ University, Bengaluru, from 2021 to 2024. Before that, I studied Physics, Chemistry, Mathematics, and Computer Science at Sainik School Kazhakootam.</p>
          <p>I’m currently pursuing the IIT Madras Diploma in Data Science, expected to finish around May 2027. Relevant coursework includes mathematics, statistics, business data management, machine learning foundations, techniques, and practice.</p>
          <p>My economics degree gave me a foundation in economic analysis.</p>
        </div>
        <div className="section-body">
          <div className="card-heading"><SectionIcon kind="interests" /><h3>Beyond study</h3></div>
          <p>I’m 23 and based in Bengaluru. Outside work and study, I play football and sometimes guitar.</p>
          <p>Alongside formal study, I build projects and contribute to open source. This portfolio brings together those projects and selected learning notes, with the evidence and limitations available to read.</p>
        </div>
        </div>
      </section>
      <section className="about-section" aria-labelledby="experience-title">
        <div className="section-heading"><p className="eyebrow">02 / Experience</p><h2 id="experience-title">From analysis to implementation.</h2></div>
        <div className="section-cards">
          <div className="section-body experience-entry">
            <div className="entry-heading">
              <div className="company-identity"><div className="company-logo"><Image src={parentofLogo} alt="" width={40} height={40} /></div><div><h3>Parentof</h3><span className="experience-role">Data Analyst</span></div></div>
              <p className="experience-dates"><time dateTime="2025-08">Aug 2025</time> – Present</p>
            </div>
            <p>My work grew from analysis, Excel, and Python scripts into ML pipelines, API services, and cloud deployment. The experience includes FastAPI and GCP Cloud Run / Cloud Build service work.</p>
            <p>I also worked on an XGBoost recommendation system that was deployed and qualitatively evaluated against coaches’ expectations.</p>
          </div>
          <div className="section-body experience-entry">
            <div className="entry-heading">
              <div className="company-identity"><div className="company-logo"><Image src={deloitteLogo} alt="" width={40} height={40} /></div><div><h3>Deloitte</h3><span className="experience-role">Analyst</span></div></div>
              <p className="experience-dates"><time dateTime="2024-08">Aug 2024</time> – <time dateTime="2025-07">Jul 2025</time></p>
            </div>
          <p>I evaluated the impact of CSR projects through Excel and data analysis: where funding had gone, which areas showed success, and whether a project met its aims. I brought the findings together in a final report for the client.</p>
          </div>
        </div>
      </section>
      <section className="about-section work-section" id="work" aria-labelledby="work-title">
        <div className="section-heading"><p className="eyebrow">03 / Selected work</p><h2 id="work-title">A few things I’ve built.</h2></div>
        <div className="section-cards">
          {projects.map((project, i) => <article className="section-body project" key={project.file}>
            <div className="card-heading"><SectionIcon kind={i === 0 ? "rag" : "football"} /><div><span className="tiny-label">{project.category}</span><h3><a href={project.url} target="_blank" rel="noopener noreferrer">{project.title}<span className="project-arrow" aria-hidden="true"> ↗</span></a></h3></div></div><p>{project.description}</p>
            <div className="tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
          </article>)}
        </div>
      </section>
      <section className="about-section" aria-labelledby="contributions-title">
        <div className="section-heading"><p className="eyebrow">04 / Open source</p><h2 id="contributions-title">Working in an existing codebase.</h2></div>
        <div className="section-cards">
            <article className="section-body project">
              <div className="card-heading"><SectionIcon kind="contribution" /><div><span className="tiny-label">Python icalendar, Merged</span><h3><a href="https://github.com/collective/icalendar/pull/1933" target="_blank" rel="noopener noreferrer">PR #1933 <span className="project-arrow" aria-hidden="true">↗</span></a></h3></div></div>
              <p>I added a case-insensitive enum lookup with a configurable default, type hints, tests, and documentation.</p>
              <a className="text-link" href="https://github.com/collective/icalendar/issues/1921" target="_blank" rel="noopener noreferrer">Issue #1921 <span aria-hidden="true">↗</span></a>
            </article>
            <article className="section-body project">
              <div className="card-heading"><SectionIcon kind="contribution" /><div><span className="tiny-label">Python icalendar, Merged</span><h3><a href="https://github.com/collective/icalendar/pull/1961" target="_blank" rel="noopener noreferrer">PR #1961 <span className="project-arrow" aria-hidden="true">↗</span></a></h3></div></div>
              <p>I fixed enum members failing to round-trip through pickle when their names differed from their values, and added regression tests.</p>
              <a className="text-link" href="https://github.com/collective/icalendar/issues/1960" target="_blank" rel="noopener noreferrer">Issue #1960 <span aria-hidden="true">↗</span></a>
            </article>
        </div>
      </section>
      <section className="about-section" aria-labelledby="tools-title">
        <div className="section-heading"><p className="eyebrow">05 / Tools & interests</p><h2 id="tools-title">What I work with.</h2></div>
        <div className="section-body">
          <div className="card-heading"><SectionIcon kind="skills" /><h3>Technical skills</h3></div>
          <p>These tools appear across my work, projects, and coursework. My experience varies by topic, and I’m continuing to deepen it.</p>
          <dl className="tool-list">
            <div><dt>Analysis</dt><dd className="tags">{["Python", "SQL", "pandas", "NumPy", "seaborn", "Excel", "Plotly"].map((tool) => <span key={tool}>{tool}</span>)}</dd></div>
            <div><dt>Machine learning</dt><dd className="tags">{["scikit-learn", "XGBoost", "LightGBM", "CatBoost"].map((tool) => <span key={tool}>{tool}</span>)}</dd></div>
            <div><dt>Applications</dt><dd className="tags">{["FastAPI", "Streamlit", "GCP Cloud Run", "Cloud Build"].map((tool) => <span key={tool}>{tool}</span>)}</dd></div>
            <div><dt>Retrieval</dt><dd className="tags">{["Embeddings", "BM25", "hybrid search", "Ollama", "ChromaDB"].map((tool) => <span key={tool}>{tool}</span>)}</dd></div>
            <div><dt>Engineering</dt><dd className="tags">{["Git", "FastAPI", "Next.js"].map((tool) => <span key={tool}>{tool}</span>)}</dd></div>
          </dl>
          <p>I’m interested in building machine-learning systems and AI products, understanding how algorithms work, and growing toward my ambition of becoming a top machine-learning or AI engineer.</p>
        </div>
      </section>
    </main>
  );
}
