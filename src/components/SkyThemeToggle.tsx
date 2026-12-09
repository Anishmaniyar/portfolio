"use client";

import { useSyncExternalStore, type ComponentType } from "react";
import {
  applySkyTheme,
  getServerSkyTheme,
  getSkyTheme,
  subscribeSkyTheme,
  type SkyThemeName,
} from "../lib/sky-theme";

function OceanIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 7c1.6 0 1.6 2 3.2 2S6.8 7 8.4 7s1.6 2 3.2 2S13.2 7 14.8 7s1.6 2 3.2 2S19.6 7 21.2 7" />
      <path d="M2 13c1.6 0 1.6 2 3.2 2S6.8 13 8.4 13s1.6 2 3.2 2S13.2 13 14.8 13s1.6 2 3.2 2S19.6 13 21.2 13" />
      <path d="M2 19c1.6 0 1.6 2 3.2 2S6.8 19 8.4 19s1.6 2 3.2 2S13.2 19 14.8 19s1.6 2 3.2 2S19.6 19 21.2 19" />
    </svg>
  );
}

function SunsetIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v2M5 6l1.4 1.4M19 6l-1.4 1.4M3 13h2M19 13h2" />
      <path d="M7 13a5 5 0 0 1 10 0" />
      <path d="M3 18h18M6 21h12" />
    </svg>
  );
}

function AutumnIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 4C11 4 5 8 5 15a5 5 0 0 0 5 5c7 0 10-6 10-16z" />
      <path d="M4 21c3.2-6.2 7.2-10.2 12-12.4" />
    </svg>
  );
}

const THEME_BUTTONS = [
  { id: "ocean", label: "Ocean", Icon: OceanIcon },
  { id: "sunset", label: "Sunset", Icon: SunsetIcon },
  { id: "autumn", label: "Autumn", Icon: AutumnIcon },
] as const satisfies readonly {
  id: SkyThemeName;
  label: string;
  Icon: ComponentType;
}[];

export default function SkyThemeToggle() {
  const selected = useSyncExternalStore(
    subscribeSkyTheme,
    getSkyTheme,
    getServerSkyTheme,
  );

  return (
    <div className="sky-theme-toggle" role="group" aria-label="ASCII sky theme">
      {THEME_BUTTONS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          className="sky-theme-button"
          onClick={() => applySkyTheme(id)}
          aria-label={`${label} sky theme`}
          aria-pressed={selected === id}
          data-active={selected === id ? "" : undefined}
          data-tip={`${label} sky`}
          data-cuelume-tap=""
          data-cuelume-emphasis="subtle"
        >
          <Icon />
        </button>
      ))}
    </div>
  );
}
