import { PROJECTS } from "../data/projects";
import {
  CONTACT_EMAIL,
  MEDIUM_HREF,
  RESUME_HREF,
  SOCIAL_PROFILES,
} from "../data/social";
import { WRITING_POSTS } from "../data/writing";

export const COMMAND_CATEGORIES = [
  "PAGES",
  "PROJECTS",
  "WRITING",
  "ELSEWHERE",
  "ACTIONS",
] as const;

export type CommandCategory = (typeof COMMAND_CATEGORIES)[number];

export type CommandAction = "copy-email" | "toggle-theme" | "send-email";

export type CommandIcon =
  | "home"
  | "work"
  | "writing"
  | "resume"
  | "project"
  | "link"
  | "copy"
  | "mail"
  | "theme"
  | "send";

export interface CommandItem {
  id: string;
  title: string;
  category: CommandCategory;
  description?: string;
  keywords: string[];
  href?: string;
  external?: boolean;
  action?: CommandAction;
  badge?: string;
  icon: CommandIcon;
}

export function buildCommands(): CommandItem[] {
  const items: CommandItem[] = [
    {
      id: "page-home",
      title: "Home",
      category: "PAGES",
      description: "Back to the homepage",
      keywords: ["home", "index", "start", "top"],
      href: "/",
      icon: "home",
    },
    {
      id: "page-projects",
      title: "Projects",
      category: "PAGES",
      description: "The work section",
      keywords: ["projects", "work", "portfolio"],
      href: "/#work",
      icon: "work",
    },
    {
      id: "page-writing",
      title: "Writing",
      category: "PAGES",
      description: "All published articles",
      keywords: ["writing", "blogs", "articles", "posts"],
      href: "/blogs",
      icon: "writing",
    },
    {
      id: "page-resume",
      title: "Resume",
      category: "PAGES",
      description: "Public resume",
      keywords: ["resume", "cv", "pdf", "download"],
      href: RESUME_HREF,
      external: true,
      badge: "PDF",
      icon: "resume",
    },
  ];

  for (const project of PROJECTS) {
    items.push({
      id: `project-${project.id}`,
      title: project.name,
      category: "PROJECTS",
      description: project.description,
      keywords: [project.id, "project", "work", ...project.tech],
      href: project.href,
      icon: "project",
    });
  }

  for (const post of WRITING_POSTS) {
    items.push({
      id: `writing-${post.id}`,
      title: post.title,
      category: "WRITING",
      description: post.date ?? "Article",
      keywords: [
        "writing",
        "article",
        "blog",
        "medium",
        ...(post.readingTime ? [post.readingTime] : []),
      ],
      href: post.href,
      external: true,
      icon: "writing",
    });
  }

  for (const profile of SOCIAL_PROFILES) {
    items.push({
      id: `social-${profile.id}`,
      title: profile.label,
      category: "ELSEWHERE",
      description: profile.handle,
      keywords: [profile.label, profile.handle, "social", "profile"],
      href: profile.href,
      external: true,
      icon: "link",
    });
  }

  if (MEDIUM_HREF) {
    items.push({
      id: "social-medium",
      title: "Medium",
      category: "ELSEWHERE",
      description: "Articles on Medium",
      keywords: ["medium", "writing", "articles"],
      href: MEDIUM_HREF,
      external: true,
      icon: "writing",
    });
  }

  items.push(
    {
      id: "action-copy-email",
      title: "Copy email address",
      category: "ACTIONS",
      description: CONTACT_EMAIL,
      keywords: ["copy", "email", "mail", "clipboard", CONTACT_EMAIL],
      action: "copy-email",
      icon: "copy",
    },
    {
      id: "action-toggle-theme",
      title: "Toggle light/dark theme",
      category: "ACTIONS",
      description: "Switch between dark and light mode",
      keywords: ["theme", "dark", "light", "mode", "appearance"],
      action: "toggle-theme",
      icon: "theme",
    },
    {
      id: "action-send-email",
      title: "Send an email",
      category: "ACTIONS",
      description: CONTACT_EMAIL,
      keywords: ["send", "email", "mail", "contact", "compose"],
      action: "send-email",
      icon: "send",
    },
  );

  return items;
}
