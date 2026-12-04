import { getContributions, type ContributionsErrorCode } from "@/lib/github-contributions";

const ERROR_STATUS: Record<ContributionsErrorCode, number> = {
  "not-configured": 503,
  "invalid-token": 502,
  "rate-limited": 429,
  "not-found": 404,
  unavailable: 502,
};

export async function GET() {
  const result = await getContributions();

  if (!result.ok) {
    return Response.json(
      { error: result.error },
      {
        status: ERROR_STATUS[result.error],
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  return Response.json(result.data, {
    headers: {
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
