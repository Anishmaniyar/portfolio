import Link from "next/link";
import { PROJECTS } from "../data/projects";
import { ProjectIcon } from "./project-icons";

export default function WorkSection() {
  return (
    <section id="work" aria-labelledby="work-heading">
      <h2 id="work-heading">Work</h2>
      <ul className="work-list">
        {PROJECTS.map((project) => (
          <li key={project.id}>
            <Link
              href={project.href}
              className="work-row"
              aria-label={`Open ${project.name} case study`}
              data-cuelume-navigate=""
              data-cuelume-hover=""
              data-cuelume-emphasis="subtle"
            >
              <span className="work-identity">
                <span className="work-logo" aria-hidden="true">
                  <ProjectIcon id={project.id} />
                </span>
                <span className="work-name">{project.name}</span>
              </span>
              <span className="work-desc" title={project.description}>
                {project.description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
