/*
 * Centralized project data for the Work section.
 *
 * Sources (all grounded, nothing invented):
 * - Repos: github.com/Anishmaniyar/{Zolt,Ascend,Cruor,Snap,Ley,Curb}.
 * - Zolt tech: README/package.json (TypeScript, Express, PostgreSQL via
 *   pg, Redis, BullMQ, Zod; Redis runs via Docker Compose). No Prisma.
 * - Ascend tech: README (plain JS API, Express 5, PostgreSQL, Prisma 7,
 *   Next.js 15 + React web app, Zod, Docker stack).
 * - Cruor tech: README (TypeScript, Express, PostgreSQL, Prisma,
 *   Next.js client). Docker status is documented as unclear, so it is
 *   not listed.
 * - Snap tech: docs/PROJECT.md + package.json (TypeScript, Express 5,
 *   PostgreSQL 17, Prisma 7, Zod, Docker Compose). The console is
 *   documented as plain HTML/CSS/ES modules, not React/Next.
 * - Ley tech: README (TypeScript, Node, Express 5, Zod, Vitest).
 * - Curb tech: README/package.json/docs (TypeScript, Express 5, Redis,
 *   Docker Compose).
 * - CacheFlow: listed in the portfolio but has no public repository or
 *   design document, so it carries no tech claims.
 *
 * To edit or add a project, change this file only — no component
 * changes needed. `href` is the primary "View more" destination:
 * the live site when one exists, otherwise the repository.
 */

export type TechId =
  | "typescript"
  | "javascript"
  | "nodejs"
  | "express"
  | "postgresql"
  | "redis"
  | "bullmq"
  | "prisma"
  | "react"
  | "nextjs"
  | "docker"
  | "zod"
  | "vitest"
  | "githubactions"
  | "render"
  | "pino"
  | "prometheus"
  | "grafana"
  | "vercel";

export const TECH_LABELS: Record<TechId, string> = {
  typescript: "TypeScript",
  javascript: "JavaScript",
  nodejs: "Node.js",
  express: "Express",
  postgresql: "PostgreSQL",
  redis: "Redis",
  bullmq: "BullMQ",
  prisma: "Prisma",
  react: "React",
  nextjs: "Next.js",
  docker: "Docker",
  zod: "Zod",
  vitest: "Vitest",
  githubactions: "GitHub Actions",
  render: "Render",
  pino: "Pino",
  prometheus: "Prometheus",
  grafana: "Grafana",
  vercel: "Vercel",
};

export type ProjectCategory =
  | "backend"
  | "full-stack"
  | "distributed-systems";

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  backend: "Backend",
  "full-stack": "Full Stack",
  "distributed-systems": "Distributed Systems",
};

export interface Project {
  id: "zolt" | "ascend" | "cruor" | "snap" | "ley" | "curb" | "cacheflow";
  name: string;
  /** Short factual description (repo description, name prefix trimmed). */
  description: string;
  /** Primary "View more" destination: live site if one exists, else repo. */
  href: string;
  /** Repository URL (kept so the link target is easy to switch). */
  repo?: string;
  /** Live site URL, when one exists. */
  live?: string;
  /** Technologies actually used (subset shown as icons, no names). */
  tech: TechId[];
  /** Shown on the homepage Work section; all projects appear on /work. */
  featured?: boolean;
  /** Primary category used for filter pills under the Work heading. */
  category: ProjectCategory;
  /** 3‑4 short tags describing engineering capabilities (grounded in case‑study data). */
  highlights: string[];
}

export const PROJECTS: Project[] = [
  {
    id: "zolt",
    name: "Zolt",
    description: "Durable job scheduling on PostgreSQL.",
    href: "/work/zolt",
    featured: true,
    repo: "https://github.com/Anishmaniyar/Zolt",
    tech: [
      "typescript",
      "nodejs",
      "express",
      "postgresql",
      "redis",
      "bullmq",
      "zod",
      "docker",
    ],
    category: "distributed-systems",
    highlights: ["Durable Job Scheduling","Claim Before Queue","Separate Job + Execution Records","Closed Handler Registry"],
  },
  {
    id: "ascend",
    name: "Ascend",
    description: "Aptitude practice, sessions, and derived results.",
    href: "/work/ascend",
    featured: true,
    repo: "https://github.com/Anishmaniyar/Ascend",
    live: "https://ascend-aptitude.vercel.app",
    tech: [
      "javascript",
      "nodejs",
      "express",
      "postgresql",
      "prisma",
      "react",
      "nextjs",
      "zod",
      "docker",
    ],
    category: "full-stack",
    highlights: ["Derived Performance","Atomic Sheet Creation","Request Correlation and Metrics"],
  },
  {
    id: "cruor",
    name: "Cruor",
    description: "Blood donation, traceability, and hospital inventory.",
    href: "/work/cruor",
    featured: true,
    repo: "https://github.com/Anishmaniyar/Cruor",
    live: "https://cruor-drop.vercel.app/",
    tech: [
      "typescript",
      "nodejs",
      "express",
      "postgresql",
      "prisma",
      "react",
      "nextjs",
    ],
    category: "full-stack",
    highlights: ["Atomic Donation Transactions","Transactional Outbox Events","Role-Based Access & Sessions","Unit-Level Traceability"],
  },
  {
    id: "snap",
    name: "Snap",
    description: "Production grade URL Shortner.",
    href: "/work/snap",
    repo: "https://github.com/Anishmaniyar/Snap",
    tech: [
      "typescript",
      "nodejs",
      "express",
      "postgresql",
      "prisma",
      "docker",
      "zod",
    ],
    category: "backend",
    highlights: ["Collision‑safe Short Code Generation","Correct Redirect Semantics","Soft Delete with Honest Trade‑offs"],
  },
  {
    id: "ley",
    name: "Ley",
    description: "Event Streaming Engine.",
    href: "/work/ley",
    repo: "https://github.com/Anishmaniyar/Ley",
    tech: ["typescript", "nodejs", "express", "zod", "vitest"],
    category: "distributed-systems",
    highlights: ["Append‑only Log + Offset Polling","Retry with Backoff, Jitter & Dead‑Letter","Shared Mutex Ordering","Graceful Shutdown"],
  },
  {
    id: "curb",
    name: "Curb",
    description: "Production grade rate limiter system.",
    href: "/work/curb",
    repo: "https://github.com/Anishmaniyar/Curb",
    tech: ["typescript", "nodejs", "express", "redis", "docker"],
    category: "backend",
    highlights: ["Distributed Rate Limiting","Token Bucket","Atomic Operations","API Protection"],
  },
  {
    id: "cacheflow",
    name: "CacheFlow",
    description: "Production grade caching system.",
    href: "/work/cacheflow",
    tech: [],
    category: "distributed-systems",
    highlights: ["Distributed Caching System"],
  },
];

/** Featured projects shown on the homepage Work section, in data order. */
export function getFeaturedProjects(): Project[] {
  return PROJECTS.filter((project) => project.featured);
}

/** Look up a project by its slug (the `id` field). */
export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.id === slug);
}

/**
 * Two-digit project number derived from the shared project order so the
 * homepage, /work, and detail pages cannot disagree about numbering.
 */
export function getProjectNumber(slug: string): string {
  const index = PROJECTS.findIndex((project) => project.id === slug);
  return index === -1 ? "" : String(index + 1).padStart(2, "0");
}
