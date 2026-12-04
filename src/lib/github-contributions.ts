export type ContributionIntensity = 0 | 1 | 2 | 3 | 4;

export interface ContributionDay {
  date: string;
  contributionCount: number;
  intensity: ContributionIntensity;
}

export interface ContributionWeek {
  contributionDays: ContributionDay[];
}

export interface ContributionsData {
  username: string;
  totalContributions: number;
  fromDate: string;
  toDate: string;
  lastUpdated: string;
  weeks: ContributionWeek[];
  days: ContributionDay[];
}

export type ContributionsErrorCode =
  | "not-configured"
  | "invalid-token"
  | "rate-limited"
  | "not-found"
  | "unavailable";

export type ContributionsResult =
  | { ok: true; data: ContributionsData }
  | { ok: false; error: ContributionsErrorCode };

type ContributionLevel =
  | "NONE"
  | "FIRST_QUARTILE"
  | "SECOND_QUARTILE"
  | "THIRD_QUARTILE"
  | "FOURTH_QUARTILE";

interface GitHubContributionDay {
  date: string;
  contributionCount: number;
  contributionLevel: ContributionLevel;
}

interface GitHubContributionWeek {
  contributionDays: GitHubContributionDay[];
}

interface GitHubResponse {
  data?: {
    user?: {
      login: string;
      contributionsCollection?: {
        contributionCalendar?: {
          totalContributions: number;
          weeks: GitHubContributionWeek[];
        };
      };
    } | null;
  };
  errors?: Array<{ message?: string }>;
}

const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";
const DAY_IN_MS = 86_400_000;
const DAY_RANGE = 365;
const REVALIDATE_SECONDS = 86_400;
const REQUEST_TIMEOUT_MS = 10_000;

const CONTRIBUTIONS_QUERY = `
  query Contributions($username: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $username) {
      login
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              contributionLevel
            }
          }
        }
      }
    }
  }
`;

const LEVEL_INTENSITY: Record<ContributionLevel, ContributionIntensity> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

export function countToIntensity(count: number): ContributionIntensity {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 10) return 3;
  return 4;
}

function toIntensity(
  count: number,
  level: ContributionLevel | undefined,
): ContributionIntensity {
  if (level && Object.prototype.hasOwnProperty.call(LEVEL_INTENSITY, level)) {
    return LEVEL_INTENSITY[level];
  }
  return countToIntensity(count);
}

function statusError(response: Response): ContributionsErrorCode {
  const remaining = response.headers.get("x-ratelimit-remaining");
  if (remaining === "0" || response.status === 429) return "rate-limited";
  if (response.status === 401 || response.status === 403) return "invalid-token";
  return "unavailable";
}

function graphQLError(
  errors: GitHubResponse["errors"],
): ContributionsErrorCode | null {
  if (!errors || errors.length === 0) return null;
  const message = errors
    .map((entry) => entry.message ?? "")
    .join(" ")
    .toLowerCase();
  if (
    message.includes("bad credentials") ||
    message.includes("unauthorized") ||
    message.includes("requires authentication")
  ) {
    return "invalid-token";
  }
  if (message.includes("could not resolve to a user")) return "not-found";
  return "unavailable";
}

function lastUpdatedFrom(response: Response): string {
  const header = response.headers.get("date");
  if (header) {
    const parsed = new Date(header);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return new Date().toISOString();
}

export async function getContributions(): Promise<ContributionsResult> {
  const token = process.env.GITHUB_TOKEN;
  const username = process.env.GITHUB_USERNAME;

  if (!token || !username) return { ok: false, error: "not-configured" };

  const now = new Date();
  const from = new Date(now.getTime() - DAY_RANGE * DAY_IN_MS).toISOString();
  const to = now.toISOString();

  let response: Response;
  try {
    response = await fetch(GITHUB_GRAPHQL_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      body: JSON.stringify({
        query: CONTRIBUTIONS_QUERY,
        variables: { username, from, to },
      }),
      cache: "force-cache",
      next: {
        revalidate: REVALIDATE_SECONDS,
        tags: ["github-contributions", `github-contributions:${username}`],
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    return { ok: false, error: "unavailable" };
  }

  if (!response.ok) return { ok: false, error: statusError(response) };

  let payload: GitHubResponse;
  try {
    payload = (await response.json()) as GitHubResponse;
  } catch {
    return { ok: false, error: "unavailable" };
  }

  const queryError = graphQLError(payload.errors);
  if (queryError) return { ok: false, error: queryError };

  const user = payload.data?.user;
  if (!user) return { ok: false, error: "not-found" };

  const calendar = user.contributionsCollection?.contributionCalendar;
  if (!calendar || !Array.isArray(calendar.weeks)) {
    return { ok: false, error: "unavailable" };
  }

  const weeks: ContributionWeek[] = calendar.weeks.map((week) => ({
    contributionDays: week.contributionDays.map((day) => ({
      date: day.date,
      contributionCount: day.contributionCount,
      intensity: toIntensity(day.contributionCount, day.contributionLevel),
    })),
  }));

  const days = weeks.flatMap((week) => week.contributionDays);
  const totalContributions =
    typeof calendar.totalContributions === "number"
      ? calendar.totalContributions
      : days.reduce((total, day) => total + day.contributionCount, 0);

  return {
    ok: true,
    data: {
      username: user.login || username,
      totalContributions,
      fromDate: from,
      toDate: to,
      lastUpdated: lastUpdatedFrom(response),
      weeks,
      days,
    },
  };
}
