import Link from "next/link";
import { PROJECTS } from "../data/projects";
import { ProjectIcon } from "./project-icons";

export default function ProjectList({
  featuredOnly = false,
}: {
  featuredOnly?: boolean;
}) {
  const projects = featuredOnly
    ? PROJECTS.filter((project) => project.featured)
    : PROJECTS;

  return (
    <ul className="work-list">
      {projects.map((project) => (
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
  );
}
