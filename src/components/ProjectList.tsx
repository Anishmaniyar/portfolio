"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CATEGORY_LABELS,
  PROJECTS,
  type Project,
  type ProjectCategory,
} from "../data/projects";
import { ProjectIcon } from "./project-icons";

type Filter = "all" | ProjectCategory;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "backend", label: CATEGORY_LABELS.backend },
  { value: "full-stack", label: CATEGORY_LABELS["full-stack"] },
  {
    value: "distributed-systems",
    label: CATEGORY_LABELS["distributed-systems"],
  },
];

/**
 * Project rows shared by the homepage preview and the /work discovery
 * page. Rows stay intentionally minimal (logo, name, description);
 * engineering tags live only on individual project pages. Category
 * filter pills are opt-in so they appear only on /work.
 */
export default function ProjectList({
  showFilters = false,
  projects = PROJECTS,
}: {
  showFilters?: boolean;
  projects?: Project[];
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const visibleProjects =
    filter === "all"
      ? projects
      : projects.filter((project) => project.category === filter);

  return (
    <>
      {showFilters ? (
        <div
          className="work-filters"
          role="group"
          aria-label="Filter projects by category"
        >
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`work-filter work-filter--${item.value}${
                filter === item.value ? " work-filter--active" : ""
              }`}
              data-category={item.value}
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}

      <ul className="work-list">
        {visibleProjects.map((project) => (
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
    </>
  );
}
