"use client";

import { useEffect, useRef, useState } from "react";
import PacmanOverlay from "@/components/PacmanOverlay";
import {
  CELL_PITCH,
  CELL_SIZE,
  createPacmanGame,
} from "@/lib/pacman-engine";
import type {
  ContributionDay,
  ContributionsData,
  ContributionsErrorCode,
  ContributionWeek,
} from "@/lib/github-contributions";

type FetchResult =
  | { ok: true; data: ContributionsData }
  | { ok: false; error: ContributionsErrorCode };

type ViewState =
  | { status: "loading" }
  | { status: "ready"; data: ContributionsData }
  | { status: "error"; error: ContributionsErrorCode };

const ERROR_MESSAGES: Record<ContributionsErrorCode, string> = {
  "not-configured": "Contribution activity is not configured.",
  "invalid-token": "Contribution activity is temporarily unavailable.",
  "rate-limited": "GitHub rate limit reached — try again later.",
  "not-found": "GitHub user not found.",
  unavailable: "Contribution activity is temporarily unavailable.",
};

const ERROR_CODES: ContributionsErrorCode[] = [
  "not-configured",
  "invalid-token",
  "rate-limited",
  "not-found",
  "unavailable",
];


let cachedResult: FetchResult | null = null;
let inflight: Promise<FetchResult> | null = null;

function isErrorCode(value: unknown): value is ContributionsErrorCode {
  return (
    typeof value === "string" &&
    ERROR_CODES.includes(value as ContributionsErrorCode)
  );
}

function loadContributions(): Promise<FetchResult> {
  if (cachedResult) return Promise.resolve(cachedResult);
  if (!inflight) {
    inflight = fetch("/api/contributions", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          const body = (await response.json().catch(() => ({}))) as {
            error?: unknown;
          };
          return {
            ok: false as const,
            error: isErrorCode(body.error)
              ? body.error
              : ("unavailable" as const),
          };
        }
        const data = (await response.json()) as ContributionsData;
        if (!data || !Array.isArray(data.weeks)) {
          return { ok: false as const, error: "unavailable" as const };
        }
        return { ok: true as const, data };
      })
      .catch(() => ({ ok: false as const, error: "unavailable" as const }))
      .then((result) => {
        cachedResult = result;
        return result;
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

function utcDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

function formatTooltip(day: ContributionDay): string {
  const date = utcDate(day.date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  if (day.contributionCount === 0) return `No contributions on ${date}`;
  const noun = day.contributionCount === 1 ? "contribution" : "contributions";
  return `${day.contributionCount} ${noun} on ${date}`;
}

function formatUpdated(timestamp: string): string {
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) return "recently";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function paddedWeeks(
  weeks: ContributionWeek[],
): Array<Array<ContributionDay | null>> {
  return weeks.map((week) => {
    const row: Array<ContributionDay | null> = Array(7).fill(null);
    for (const day of week.contributionDays) {
      const weekday = utcDate(day.date).getUTCDay();
      if (weekday >= 0 && weekday <= 6) row[weekday] = day;
    }
    return row;
  });
}

function Heatmap({ data }: { data: ContributionsData }) {
  const rootRef = useRef<HTMLDivElement>(null);
  // Always render the complete grid; the SVG scales proportionally
  // to the available width on mobile (no cropped or hidden cells).
  const weeks = paddedWeeks(data.weeks);
  const columns = weeks.length;
  const width = columns * CELL_PITCH - (CELL_PITCH - CELL_SIZE);
  const height = 7 * CELL_PITCH - (CELL_PITCH - CELL_SIZE);

  useEffect(() => {
    if (!rootRef.current) return;
    const engine = createPacmanGame(rootRef.current);
    return () => engine.destroy();
  }, [columns]);

  return (
    <div ref={rootRef} className="gh-activity">
      <svg
        className="gh-grid"
        data-pacman-board
        data-columns={columns}
        viewBox={`0 0 ${width} ${height}`}
        tabIndex={0}
        role="group"
        aria-label="GitHub contributions and Pac-Man game"
      >
        {weeks.flatMap((week, col) =>
          week.map((day, row) =>
            day ? (
              <rect
                key={`${col}-${row}`}
                data-contribution
                data-col={col}
                data-row={row}
                data-level={day.intensity}
                x={col * CELL_PITCH}
                y={row * CELL_PITCH}
                width={CELL_SIZE}
                height={CELL_SIZE}
                rx={2}
                fill={`var(--gh-level-${day.intensity})`}
                className="gh-cell"
              >
                <title>{formatTooltip(day)}</title>
              </rect>
            ) : null,
          ),
        )}
        <PacmanOverlay />
      </svg>

      <div className="gh-footer">
        <div className="gh-meta">
          <span className="gh-meta-count">
            {data.totalContributions.toLocaleString("en-US")} contributions in the last year
          </span>
          <span className="gh-meta-sep" aria-hidden="true">
            ·
          </span>
          <span>Updated {formatUpdated(data.lastUpdated)}</span>
        </div>
        <div className="gh-controls">
          <button type="button" className="gh-control" data-pacman-pause>
            Pause
          </button>
          <button type="button" className="gh-control" data-pacman-play>
            New Game
          </button>
        </div>
      </div>

      <div className="gh-game-controls" data-pacman-controls hidden>
        <span data-pacman-status role="status">
          Use arrow keys or the controls.
        </span>
        <div className="gh-directions">
          <button type="button" className="gh-control" data-pacman-direction="up" aria-label="Move up">↑</button>
          <button type="button" className="gh-control" data-pacman-direction="left" aria-label="Move left">←</button>
          <button type="button" className="gh-control" data-pacman-direction="down" aria-label="Move down">↓</button>
          <button type="button" className="gh-control" data-pacman-direction="right" aria-label="Move right">→</button>
        </div>
      </div>
    </div>
  );
}

export default function ContributionsSection({
  username,
}: {
  username: string | null;
}) {
  const [state, setState] = useState<ViewState>({ status: "loading" });

  useEffect(() => {
    let active = true;
    loadContributions().then((result) => {
      if (!active) return;
      setState(
        result.ok
          ? { status: "ready", data: result.data }
          : { status: "error", error: result.error },
      );
    });
    return () => {
      active = false;
    };
  }, []);

  const displayName = state.status === "ready" ? state.data.username : username;

  return (
    <section
      id="contributions"
      aria-labelledby="contributions-heading"
      className="gh-section scroll-mt-24"
    >
      <div className="gh-head">
        <h2 id="contributions-heading">Contributions</h2>
        {displayName ? (
          <a
            className="gh-username"
            href={`https://github.com/${encodeURIComponent(displayName)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            @{displayName}
          </a>
        ) : null}
      </div>

      {state.status === "ready" ? (
        <Heatmap data={state.data} />
      ) : state.status === "error" ? (
        <p className="gh-fallback">{ERROR_MESSAGES[state.error]}</p>
      ) : (
        <p className="gh-fallback">Loading contributions…</p>
      )}
    </section>
  );
}
