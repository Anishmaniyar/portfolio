"use client";

import { useSyncExternalStore } from "react";
import { AsciiSky } from "@/lib/ascii-sky/react";
import { getServerTheme, getTheme, subscribeTheme } from "../lib/theme";
import {
  getServerSkyTheme,
  getSkyTheme,
  subscribeSkyTheme,
} from "../lib/sky-theme";

export default function Sky() {
  const appearance = useSyncExternalStore(subscribeTheme, getTheme, getServerTheme);
  const skyTheme = useSyncExternalStore(
    subscribeSkyTheme,
    getSkyTheme,
    getServerSkyTheme,
  );

  return (
    <div className="sky" aria-hidden="true">
      <AsciiSky
        appearance={appearance}
        skyTheme={skyTheme}
        assets="/ascii-sky/"
        className="sky-frame"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
        }}
      />
    </div>
  );
}
