import Link from "next/link";
import type { CaseStudy } from "../../data/case-studies";
import { getCaseStudyNeighbors } from "../../data/case-studies";
import {
  getProject,
  getProjectNumber,
} from "../../data/projects";
import { ProjectIcon } from "../project-icons";
import ArchitectureDiagram from "./ArchitectureDiagram";
import GoToTop from "./GoToTop";
import ProjectActions from "./ProjectActions";
import TechStack from "./TechStack";

/*
 * Editorial case-study layout. One vertical column, numbered sections,
 * and no dashboard chrome. The project mark sits next to the name; the
 * GitHub/live actions stay aligned to the right of the hero.
 */

function sectionId(study: CaseStudy, name: string) {
  return `${study.slug}-${name}`;
}

export default function CaseStudyPage({ study }: { study: CaseStudy }) {
  const { prev, next } = getCaseStudyNeighbors(study.slug);
  const project = getProject(study.slug);
  const number = getProjectNumber(study.slug);
  const name = project?.name ?? study.name;
  const repo = project?.repo ?? study.repo;
  const live = project?.live ?? study.live;
  const tags = project?.highlights ?? [];
  const hasArchitecture =
    study.architecture.intro.length > 0 ||
    Boolean(study.architecture.images?.length);

  return (
    <article className="cs">
      <Link href="/work" className="cs-back" data-cuelume-navigate="">
        <span aria-hidden="true">←</span> View all projects
      </Link>

      <header className="cs-hero">
        <p className="cs-index">Project / {number}</p>
        <div className="cs-title-row">
          <span className="cs-logo" aria-hidden="true">
            <ProjectIcon id={study.slug} />
          </span>
          <h1>{name}</h1>
          {repo || live ? <ProjectActions repo={repo} live={live} /> : null}
        </div>
        {tags.length > 0 ? (
          <ul className="cs-tags" aria-label="Engineering focus">
            {tags.map((tag) => (
              <li key={tag} className="cs-tag">
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
        <p className="cs-summary">{study.summary}</p>
      </header>

      {study.unavailable ? (
        <section aria-labelledby={sectionId(study, "unavailable")}>
          <h2 id={sectionId(study, "unavailable")}>
            {study.unavailable.title}
          </h2>
          <p className="cs-body">{study.unavailable.body}</p>
        </section>
      ) : (
        <>
          {study.snapshot.length > 0 ? (
            <section>
              <ul className="cs-snapshot">
                {study.snapshot.map((fact) => (
                  <li key={fact.label} className="cs-snapshot-item">
                    {fact.icon ? (
                      <span className="cs-snapshot-icon" aria-hidden="true">
                        {fact.icon}
                      </span>
                    ) : null}
                    <p className="cs-snapshot-value">{fact.value}</p>
                    <p className="cs-snapshot-label">{fact.label}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {hasArchitecture ? (
            <section aria-labelledby={sectionId(study, "architecture")}>
              <h2 id={sectionId(study, "architecture")}>Architecture</h2>
              {study.architecture.intro.map((paragraph, index) => (
                <p key={`${study.slug}-arch-${index}`} className="cs-body">
                  {paragraph}
                </p>
              ))}
              <ArchitectureDiagram images={study.architecture.images} />
            </section>
          ) : null}

          {study.video || study.videoPlaceholder ? (
            <section aria-labelledby={sectionId(study, "video")}>
              <h2 id={sectionId(study, "video")}>Live demo</h2>
              {study.video ? (
                <>
                  <div className="cs-video-wrap">
                    <video
                      src={study.video.src}
                      controls
                      className="cs-video"
                    />
                  </div>
                  {study.video.caption && (
                    <p className="cs-body">{study.video.caption}</p>
                  )}
                </>
              ) : (
                <p className="cs-body">Coming soon.</p>
              )}
            </section>
          ) : null}

          {study.problemApproach.length > 0 ? (
            <section aria-labelledby={sectionId(study, "problem-approach")}>
              <h2 id={sectionId(study, "problem-approach")}>
                Problem &amp; approach
              </h2>
              {study.problemApproach.map((paragraph, index) => (
                <p key={`${study.slug}-approach-${index}`} className="cs-body">
                  {paragraph}
                </p>
              ))}
            </section>
          ) : null}

          {study.howItWorks.length > 0 ? (
            <section aria-labelledby={sectionId(study, "how-it-works")}>
              <h2 id={sectionId(study, "how-it-works")}>How it works</h2>
              <ol className="cs-stages">
                {study.howItWorks.map((stage, index) => (
                  <li key={stage.title} className="cs-stage">
                    <div className="cs-stage-head">
                      <span className="cs-stage-num" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3>{stage.title}</h3>
                    </div>
                    <p className="cs-stage-desc">{stage.description}</p>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {study.highlights.length > 0 ? (
            <section aria-labelledby={sectionId(study, "highlights")}>
              <h2 id={sectionId(study, "highlights")}>
                Engineering highlights
              </h2>
              <div className="cs-highlights">
                {study.highlights.map((highlight) => (
                  <article key={highlight.title} className="cs-highlight">
                    <h3>{highlight.title}</h3>
                    <p className="cs-highlight-desc">{highlight.description}</p>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {study.decisions.length > 0 ? (
            <section aria-labelledby={sectionId(study, "decisions")}>
              <h2 id={sectionId(study, "decisions")}>Design decisions</h2>
              <div className="cs-decisions">
                {study.decisions.map((decision) => (
                  <article key={decision.title} className="cs-decision">
                    <h3>{decision.title}</h3>
                    {decision.reasoning ? (
                      <p className="cs-decision-line">
                        <span className="cs-decision-label">Why -</span>{" "}
                        {decision.reasoning}
                      </p>
                    ) : null}
                    {decision.outcome ? (
                      <p className="cs-decision-line">
                        <span className="cs-decision-label">Impact -</span>{" "}
                        {decision.outcome}
                      </p>
                    ) : null}
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {study.limitations.length > 0 ? (
            <section aria-labelledby={sectionId(study, "limitations")}>
              <h2 id={sectionId(study, "limitations")}>
                Known limitations
              </h2>
              <ul className="cs-list">
                {study.limitations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {study.tech.length > 0 ? (
            <section aria-labelledby={sectionId(study, "stack")}>
              <h2 id={sectionId(study, "stack")}>Technology stack</h2>
              <TechStack ids={study.tech} />
            </section>
          ) : null}
        </>
      )}

      <footer className="cs-footer">
        <nav className="cs-pager" aria-label="Project navigation">
          <Link
            href={`/work/${prev.slug}`}
            className="cs-pager-link cs-pager-prev"
            data-cuelume-navigate=""
          >
            <span className="cs-pager-dir">← Previous</span>
            <span className="cs-pager-name">{prev.name}</span>
          </Link>
          <Link
            href="/work"
            className="cs-pager-all"
            data-cuelume-navigate=""
          >
            All projects
          </Link>
          <Link
            href={`/work/${next.slug}`}
            className="cs-pager-link cs-pager-next"
            data-cuelume-navigate=""
          >
            <span className="cs-pager-dir">Next →</span>
            <span className="cs-pager-name">{next.name}</span>
          </Link>
        </nav>
        <GoToTop />
      </footer>
    </article>
  );
}
