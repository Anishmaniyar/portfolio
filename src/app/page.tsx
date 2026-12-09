import AvatarStack from "../components/AvatarStack";
import ContributionsSection from "../components/ContributionsSection";
import QuoteSection from "../components/QuoteSection";
import SearchButton from "../components/SearchButton";
import SkillsSection from "../components/SkillsSection";
import SiteFooter from "../components/SiteFooter";
import Sky from "../components/Sky";
import SkyThemeToggle from "../components/SkyThemeToggle";
import ThemeToggle from "../components/ThemeToggle";
import WorkSection from "../components/WorkSection";
import WritingSection from "../components/WritingSection";
import {
  CONTACT_EMAIL,
  GITHUB_HREF,
  LINKEDIN_HREF,
  MEDIUM_HREF,
  RESUME_HREF,
  X_HREF,
} from "../data/social";

function VerifiedBadge() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      fillRule="evenodd"
      aria-hidden="true"
      className="verified-badge shrink-0"
    >
      <path d="m23 12-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z" />
    </svg>
  );
}

function MediumIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="0.8"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75S24 8.83 24 12z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.9 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M14.2 10.2 23 0h-2.1l-7.6 8.8L7.3 0H.3l9.2 13.3L.3 24h2l8-9.3 6.4 9.3h7l-9.5-13.8Zm-2.8 3.3-.9-1.3L3 1.6h3.2l6 8.5.9 1.3 7.8 11h-3.2z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.4 20.5h-3.5V15c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9v5.6H9.4V9h3.4v1.6h.1c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5v6.3zM5.3 7.4a2.1 2.1 0 1 1 0-4.1 2.1 2.1 0 0 1 0 4.1Zm1.8 13H3.6V9h3.5v11.4ZM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z" />
    </svg>
  );
}

function ResumeIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8M16 13H8M16 17H8" />
    </svg>
  );
}

export default function Home() {
  const githubUsername = process.env.GITHUB_USERNAME ?? null;

  return (
    <div className="relative isolate flex min-h-screen flex-col items-center bg-background">
      <Sky />
      <main className="page relative z-10 flex w-full flex-1 flex-col px-6 mt-15">
        <div className="pb-16">
          <header id="top" className="flex flex-wrap items-center gap-4">
            <AvatarStack />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h1>Anish</h1>
                <VerifiedBadge />
              </div>
              <div className="text-muted mt-1">Backend Engg</div>
            </div>
            <SearchButton />
            <div className="header-controls">
              <SkyThemeToggle />
              <ThemeToggle />
            </div>
          </header>

          <section
            id="about"
            aria-label="About"
            className="about-section scroll-mt-24"
          >
            <div className="about-text">
              <p>
                FAFO builder. I learn by building things, breaking them, and
                understanding why they broke.
              </p>
              <p>
                Interested in system design, distributed systems, and the
                engineering behind reliable software.
              </p>
              <p>
                Reach me via{" "}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  aria-label={`Email ${CONTACT_EMAIL}`}
                  className="about-link"
                  data-cuelume-tap=""
                  data-cuelume-hover=""
                  data-cuelume-emphasis="subtle"
                >
                  <MailIcon />
                </a>{" "}
                · See my code on{" "}
                <a
                  href={GITHUB_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="See my code on GitHub"
                  className="about-link"
                  data-cuelume-tap=""
                  data-cuelume-hover=""
                  data-cuelume-emphasis="subtle"
                >
                  <GitHubIcon />
                </a>
                .
              </p>
              <p>
                Read my blogs on{" "}
                <a
                  href={MEDIUM_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Read my blogs on Medium"
                  className="about-link"
                  data-cuelume-tap=""
                  data-cuelume-hover=""
                  data-cuelume-emphasis="subtle"
                >
                  <MediumIcon />
                </a>{" "}
                · Find me on{" "}
                <a
                  href={X_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Find me on X"
                  className="about-link"
                  data-cuelume-tap=""
                  data-cuelume-hover=""
                  data-cuelume-emphasis="subtle"
                >
                  <XIcon />
                </a>{" "}
                and{" "}
                <a
                  href={LINKEDIN_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Find me on LinkedIn"
                  className="about-link"
                  data-cuelume-tap=""
                  data-cuelume-hover=""
                  data-cuelume-emphasis="subtle"
                >
                  <LinkedInIcon />
                </a>{" "}
                · grab my
                <a
                  href={RESUME_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open my resume"
                  className="about-link"
                  data-cuelume-tap=""
                  data-cuelume-hover=""
                  data-cuelume-emphasis="subtle"
                >
                  <ResumeIcon /> Resume
                </a>
                .
              </p>
            </div>
          </section>

          <WorkSection />

          <SkillsSection />

          <WritingSection />

          <ContributionsSection username={githubUsername} />

          <QuoteSection />
        </div>
        <SiteFooter />
      </main>
    </div>
  );
}
