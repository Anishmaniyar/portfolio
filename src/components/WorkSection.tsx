import Link from "next/link";
import { getFeaturedProjects } from "../data/projects";
import ProjectList from "./ProjectList";

export default function WorkSection() {
  return (
    <section id="work" aria-labelledby="work-heading">
      <div className="work-head">
        <h2 id="work-heading">Work</h2>
        <Link
          href="/work"
          className="see-more"
          data-cuelume-navigate=""
          data-cuelume-hover=""
          data-cuelume-emphasis="subtle"
        >
          View all projects <span aria-hidden="true">→</span>
        </Link>
      </div>
      <ProjectList projects={getFeaturedProjects()} />
    </section>
  );
}
