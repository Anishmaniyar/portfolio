import Image from "next/image";
import Link from "next/link";
import type { CaseStudy } from "../../data/case-studies";
import { TECH_LABELS } from "../../data/projects";
import ArchitectureDiagram from "./ArchitectureDiagram";
import ProjectActions from "./ProjectActions";

export default function CaseStudyPage({ study }: { study: CaseStudy }) {
  return (
    <article>
      <Link href="/#work" className="cs-back" data-cuelume-navigate="">
        <span aria-hidden="true">←</span> All Projects
      </Link>

      <header className="cs-hero">
        <p className="cs-index">Projects / {study.index}</p>
        <div className="cs-hero-top">
          <div className="cs-hero-main">
            <h1>{study.name}</h1>
            <p className="cs-tagline">{study.tagline}</p>
            <p className="cs-meta">
              {study.primaryLanguage} · {study.category} · {study.domain}
            </p>
          </div>
          {study.repo || study.live ? (
            <ProjectActions repo={study.repo} live={study.live} />
          ) : null}
        </div>
      </header>

      {study.heroImage ? (
        <div className="cs-visual">
          <Image
            src={study.heroImage}
            alt={`${study.name} product screenshot`}
            width={1400}
            height={788}
            priority
          />
        </div>
      ) : null}

      <section aria-labelledby={`${study.slug}-architecture`}>
        <h2 id={`${study.slug}-architecture`}>Architecture</h2>
        <p className="cs-body">{study.flow}</p>
        <ArchitectureDiagram images={study.architectureImages} />
      </section>

      <section aria-labelledby={`${study.slug}-overview`}>
        <h2 id={`${study.slug}-overview`}>Overview</h2>
        <div className="cs-highlight">
          <h3>Problem</h3>
          <p className="cs-body">{study.problem}</p>
        </div>
        <div className="cs-highlight">
          <h3>Solution</h3>
          <p className="cs-body">{study.solution}</p>
        </div>
      </section>

      {study.results && study.results.length > 0 ? (
        <section aria-labelledby={`${study.slug}-results`}>
          <h2 id={`${study.slug}-results`}>Engineering results</h2>
          <div className="cs-results">
            {study.results.map((result) => (
              <div key={result.label} className="cs-result">
                <p className="cs-result-label">{result.label}</p>
                <p className="cs-result-value">{result.value}</p>
                <p className="cs-body">{result.context}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section aria-labelledby={`${study.slug}-highlights`}>
        <h2 id={`${study.slug}-highlights`}>Engineering highlights</h2>
        {study.highlights.map((highlight) => (
          <div key={highlight.title} className="cs-highlight">
            <h3>{highlight.title}</h3>
            <p className="cs-body">{highlight.body}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby={`${study.slug}-how-it-works`}>
        <h2 id={`${study.slug}-how-it-works`}>How it works</h2>
        <ol className="cs-steps">
          {study.diagram.map((node, index) => (
            <li key={node.title} className="cs-step">
              <span className="cs-step-num" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="cs-step-title">{node.title}</h3>
                <p className="cs-step-body">{node.sub}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby={`${study.slug}-decisions`}>
        <h2 id={`${study.slug}-decisions`}>Design decisions</h2>
        {study.decisions.map((decision) => (
          <div key={decision.title} className="cs-highlight">
            <h3>{decision.title}</h3>
            <p className="cs-body">{decision.body}</p>
          </div>
        ))}
      </section>

      {study.challenges ? (
        <section aria-labelledby={`${study.slug}-challenges`}>
          <h2 id={`${study.slug}-challenges`}>Challenges &amp; learnings</h2>
          <p className="cs-body">{study.challenges}</p>
        </section>
      ) : null}

      {study.limitations && study.limitations.length > 0 ? (
        <section aria-labelledby={`${study.slug}-limitations`}>
          <h2 id={`${study.slug}-limitations`}>Known limitations</h2>
          <ul className="cs-list">
            {study.limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby={`${study.slug}-stack`}>
        <h2 id={`${study.slug}-stack`}>Technology stack</h2>
        <div className="cs-stack">
          {study.stack.map((group) => (
            <div key={group.label} className="cs-stack-group">
              <h3>{group.label}</h3>
              <p className="cs-stack-items">
                {group.ids.map((id) => TECH_LABELS[id]).join(" · ")}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="cs-footer">
        <span className="cs-nav">
          <Link href={`/work/${study.next.slug}`} data-cuelume-navigate="">
            Next project: {study.next.name} →
          </Link>
          <Link href="/#work" data-cuelume-navigate="">
            All Projects
          </Link>
        </span>
      </footer>
    </article>
  );
}
