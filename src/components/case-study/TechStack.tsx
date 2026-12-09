"use client";

import type { CSSProperties } from "react";
import { play } from "cuelume";
import type { TechId } from "../../data/projects";
import { TECH_LABELS } from "../../data/projects";
import { TECH_BRANDS } from "../../data/skills";
import { BRAND_PATHS } from "../brand-icons";

/*
 * Technology stack as one horizontal icon row. Reuses the official
 * brand silhouettes from the Skills section, keeps them monochrome by
 * default, and reveals the brand color plus a tooltip on hover/focus.
 * A subtle synthesized cue plays on pointer-enter/focus/click; no
 * audio files or icon dependencies are added.
 */

const CUE_GAP_MS = 180;
let lastCue = 0;

function playCue() {
  if (typeof window === "undefined") return;
  const now = Date.now();
  if (now - lastCue < CUE_GAP_MS) return;
  lastCue = now;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    if (window.localStorage.getItem("sound-muted") === "1") return;
  } catch {
    /* storage unavailable — play anyway */
  }
  play("select", { emphasis: "subtle" });
}

export default function TechStack({ ids }: { ids: TechId[] }) {
  if (ids.length === 0) return null;

  return (
    <ul className="cs-tech" aria-label="Technology stack">
      {ids.map((id) => {
        const label = TECH_LABELS[id];
        return (
          <li
            key={id}
            className="cs-tech-item"
            tabIndex={0}
            aria-label={label}
            data-tip={label}
            style={{ "--brand": TECH_BRANDS[id] } as CSSProperties}
            onMouseEnter={playCue}
            onFocus={playCue}
            onClick={playCue}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                playCue();
              }
            }}
          >
            <svg
              width={18}
              height={18}
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              focusable="false"
            >
              <path d={BRAND_PATHS[id]} />
            </svg>
          </li>
        );
      })}
    </ul>
  );
}
