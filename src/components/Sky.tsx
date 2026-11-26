"use client";

import { useSyncExternalStore } from "react";
import { SKY_HEIGHT } from "@/lib/ascii-sky";
import { AsciiSky } from "@/lib/ascii-sky/react";

type SiteTheme = "dark" | "light";

const THEME_EVENT = "themechange";

function subscribe(onChange: () => void) {
  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getTheme(): SiteTheme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerTheme(): SiteTheme {
  return "dark";
}

export default function Sky() {
  const siteTheme = useSyncExternalStore(subscribe, getTheme, getServerTheme);
  const theme = siteTheme === "dark" ? "dark" : "sunset";

  return (
    <div className="sky" aria-hidden="true">
      <AsciiSky
        theme={theme}
        assets="/ascii-sky/"
        className="sky-frame"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: SKY_HEIGHT,
        }}
      />
    </div>
  );
}
