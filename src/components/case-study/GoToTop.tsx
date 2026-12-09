"use client";

/*
 * Small scroll-to-top control for the case-study footer. Respects
 * reduced-motion preferences and relies on Cuelume's delegated tap cue.
 */
export default function GoToTop() {
  function scrollToTop() {
    if (typeof window === "undefined") return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <button
      type="button"
      className="cs-top"
      aria-label="Back to top"
      title="Back to top"
      data-cuelume-tap=""
      data-cuelume-emphasis="subtle"
      onClick={scrollToTop}
    >
      <svg
        width={16}
        height={16}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M12 19V5" />
        <path d="M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
