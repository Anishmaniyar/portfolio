"use client";

import { useEffect, useState } from "react";
import PacmanOverlay from "@/components/PacmanOverlay";
import { usePacmanGame } from "@/hooks/usePacmanGame";
import { cn } from "@/lib/utils";
import type {
  ContributionDay,
  ContributionsData,
  ContributionsErrorCode,
  ContributionIntensity,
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

const COMPACT_QUERY = "(max-width: 639px)";
const COMPACT_WEEKS = 24;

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

function tooltipClasses(weekIndex: number, dayIndex: number, total: number) {
  return {
    "gh-tip-below": dayIndex <= 1,
    "gh-tip-start": weekIndex <= 1,
    "gh-tip-end": weekIndex >= total - 2,
  };
}

function useCompactWeeks(): boolean {
  const [compact, setCompact] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia(COMPACT_QUERY).matches,
  );

  useEffect(() => {
    const query = window.matchMedia(COMPACT_QUERY);
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return compact;
}

function Heatmap({ data }: { data: ContributionsData }) {
  const compact = useCompactWeeks();
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const allWeeks = paddedWeeks(data.weeks);
  const weeks = compact ? allWeeks.slice(-COMPACT_WEEKS) : allWeeks;
  const {
    playfieldRef,
    pacmanRef,
    spriteRef,
    paused,
    startManualGame,
    togglePause,
  } = usePacmanGame(weeks.length);

  return (
    <>
      <div className="gh-grid-wrap">
        <div
          ref={playfieldRef}
          className="gh-playfield"
          role="group"
          tabIndex={-1}
          aria-label="GitHub contribution heatmap with Pac-Man"
        >
          <div className="gh-calendar">
            <div className="gh-weeks">
              {weeks.map((week, weekIndex) => (
                <div key={weekIndex} className="gh-week">
                  {week.map((day, dayIndex) => {
                    const key = `${weekIndex}-${dayIndex}`;
                    return day ? (
                      <button
                        key={key}
                        type="button"
                        className={cn(
                          "gh-cell",
                          `gh-level-${day.intensity as ContributionIntensity}`,
                          tooltipClasses(weekIndex, dayIndex, weeks.length),
                        )}
                        data-tip={formatTooltip(day)}
                        data-tip-active={activeKey === key ? "" : undefined}
                        aria-label={formatTooltip(day)}
                        onClick={() =>
                          setActiveKey((current) =>
                            current === key ? null : key,
                          )
                        }
                        onBlur={() => setActiveKey(null)}
                      />
                    ) : (
                      <span
                        key={key}
                        className="gh-cell gh-cell-empty"
                        aria-hidden="true"
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <PacmanOverlay pacmanRef={pacmanRef} spriteRef={spriteRef} />
        </div>
      </div>

      <div className="gh-controls">
        <button
          type="button"
          className="gh-control"
          onClick={togglePause}
          aria-label={paused ? "Resume Pac-Man" : "Pause Pac-Man"}
        >
          {paused ? "Resume" : "Pause"}
        </button>
        <button type="button" className="gh-control" onClick={startManualGame}>
          New Game
        </button>
      </div>

      <div className="gh-meta">
        <span className="gh-meta-count">
          {data.totalContributions.toLocaleString("en-US")} contributions in the last year
        </span>
        <span className="gh-meta-sep" aria-hidden="true">
          ·
        </span>
        <span>Updated {formatUpdated(data.lastUpdated)}</span>
      </div>
    </>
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
