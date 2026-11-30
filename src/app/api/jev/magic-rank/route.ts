import { APIError } from "@typesafe-ai/sdk";
import { getAlbums } from "@/lib/albums";
import { parseMagicTaste, rankAlbumsForTaste } from "@/lib/jev-magic";

/**
 * POST the music-magic answers { age, gender, genre, artists }.
 * Returns every album slug with Jev's fit score (0–1), best first.
 */
export async function POST(request: Request) {
  const taste = parseMagicTaste(await request.json().catch(() => null));
  if (!taste) {
    return Response.json(
      { error: "Expected { age: 1–120, gender, genre, artists: string[] (max 20) }" },
      { status: 400 },
    );
  }

  try {
    return Response.json(await rankAlbumsForTaste(taste, await getAlbums()));
  } catch (err) {
    console.error("Jev magic ranking failed", err);
    // A bad key (401/403) is our configuration problem, not the caller's.
    const status = err instanceof APIError && err.status === 429 ? 429 : 502;
    return Response.json({ error: "Ranking unavailable" }, { status });
  }
}
