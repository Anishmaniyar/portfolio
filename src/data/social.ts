/*
 * Centralized social profile data for the Connect row.
 *
 * TODO: fill in your real profile URLs and handles.
 * Nothing here is displayed until you add it — no usernames,
 * follower counts, or stats are invented.
 */

export interface SocialProfile {
  id: "github" | "x" | "linkedin" | "leetcode";
  label: string;
  /** Full profile URL. Replace "#" once known. */
  href: string;
  /** Shown under your name in the hover card. Leave "" until known. */
  handle: string;
  /** Card display name override. Defaults to "Anish" when omitted. */
  name?: string;
  /** Static description. GitHub prefers its live bio, falling back to this. */
  description: string;
  /** Optional second line in the hover card. Leave unset until known. */
  meta?: string;
  /** Brand color shown on icon hover. White for monochrome marks. */
  brand: string;
}

export const GITHUB_HREF = "https://github.com/Anishmaniyar";
export const X_HREF = "https://x.com/Anishdotcom";
export const LINKEDIN_HREF = "https://www.linkedin.com/in/anish-maniyar/";
export const LEETCODE_HREF = "https://leetcode.com/u/isagi_yoichi11026/";

export const SOCIAL_PROFILES: SocialProfile[] = [
  {
    id: "github",
    label: "GitHub",
    href: GITHUB_HREF,
    handle: "Anishmaniyar",
    description: "Projects, experiments, and code.",
    brand: "#FFFFFF",
  },
  {
    id: "x",
    label: "X",
    href: X_HREF,
    handle: "@Anishdotcom",
    description: "Building in public and sharing what I'm learning.",
    brand: "#FFFFFF",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: LINKEDIN_HREF,
    handle: "Anish Maniyar",
    name: "Anish Maniyar",
    description: "Backend engineering and my professional journey.",
    brand: "#0A66C2",
  },
  {
    id: "leetcode",
    label: "LeetCode",
    href: LEETCODE_HREF,
    handle: "isagi_yoichi11026",
    description: "Data structures, algorithms, and problem solving.",
    brand: "#FFA116",
  },
];

/** Public Google Drive copy of the resume. */
export const RESUME_HREF =
  "https://drive.google.com/file/d/1jpaRZZ1HOn596KAzKwJz4hORfzspBxqR/view?usp=sharing";

/** Contact email used by the About line's email icon. */
export const CONTACT_EMAIL = "anishmaniyar4@gmail.com";

/** Medium profile URL used by the About line's Medium logo. */
export const MEDIUM_HREF = "https://medium.com/@anishmaniyar4";
