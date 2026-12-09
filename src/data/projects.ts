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
  | "vitest";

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
  },
  {
    id: "ascend",
    name: "Ascend",
    description: "Backend-first aptitude practice, sessions, and derived results.",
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
  },
  {
    id: "cruor",
    name: "Cruor",
    description: "Blood donation, traceability, and hospital inventory.",
    href: "/work/cruor",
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
    featured: true,
  },
  {
    id: "snap",
    name: "Snap",
    description: "URL shortener with JWT auth and an operator console.",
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
  },
  {
    id: "ley",
    name: "Ley",
    description: "Single-node event broker with consumer-owned retries.",
    href: "/work/ley",
    repo: "https://github.com/Anishmaniyar/Ley",
    tech: ["typescript", "nodejs", "express", "zod", "vitest"],
  },
  {
    id: "curb",
    name: "Curb",
    description: "Atomic Redis rate-limit algorithms and a distributed V1 design.",
    href: "/work/curb",
    repo: "https://github.com/Anishmaniyar/Curb",
    tech: ["typescript", "nodejs", "express", "redis", "docker"],
  },
  {
    id: "cacheflow",
    name: "CacheFlow",
    description: "Distributed caching system — source not yet published.",
    href: "/work/cacheflow",
    tech: [],
  },
];
