import { APIError } from "@typesafe-ai/sdk";
import { getAlbums } from "@/lib/albums";
import { rankAlbums, type Profile } from "@/lib/jev";

function isProfile(value: unknown): value is Profile {
  const p = value as Profile;
  return (
    typeof p?.name === "string" &&
    typeof p.age === "number" &&
    typeof p.gender === "string" &&
    typeof p.bio === "string" &&
    Array.isArray(p.likes) &&
    p.likes.every((l) => typeof l === "string")
  );
}

/** POST a Profile, get back every album slug ordered by Jev's fit score. */
export async function POST(request: Request) {
  const profile = await request.json().catch(() => null);
  if (!isProfile(profile)) {
    return Response.json(
      { error: "Expected { name, age, gender, bio, likes: string[] }" },
      { status: 400 },
    );
  }

  try {
    const ranked = await rankAlbums(profile, await getAlbums());
    return Response.json(
      ranked.map(({ album, fit }) => ({ slug: album.slug, title: album.title, artist: album.artist, fit })),
    );
  } catch (err) {
    console.error("Jev ranking failed", err);
    // A bad key (401/403) is our configuration problem, not the caller's.
    const status = err instanceof APIError && err.status === 429 ? 429 : 502;
    return Response.json({ error: "Ranking unavailable" }, { status });
  }
}
