import "server-only";
import { TypeSafeClient, noul } from "@typesafe-ai/sdk";
import type { Album } from "./album";

let client: TypeSafeClient | undefined;

/** Whether a Jev API key is configured. Without one the app still works, minus AI sorting. */
export function hasJevKey() {
  return Boolean(process.env.TYPESAFE_API_KEY?.trim());
}

/**
 * Shared Jev (TypeSafe AI) client. Reads TYPESAFE_API_KEY and TYPESAFE_DEFAULT_MODEL.
 * Created on first use, because the constructor throws when the key is missing.
 */
export function getJev() {
  client ??= new TypeSafeClient();
  return client;
}

/** Who Jev is choosing records for. Sent to Jev as the request's state. */
export type Profile = {
  name: string;
  age: number;
  gender: string;
  bio: string;
  likes: string[];
};

export type RankedAlbum = { album: Album; /** Jev's probability (0–1) that this person buys it. */ fit: number };

/**
 * Orders albums by how likely this person is to buy each one.
 * One yes/no question per album, all in a single request (200 albums ≈ 7k input tokens).
 */
export async function rankAlbums(profile: Profile, albums: Album[]): Promise<RankedAlbum[]> {
  const questions = Object.fromEntries(
    albums.map((a) => [
      a.slug,
      noul(`Would this person buy "${a.title}" by ${a.artist} (${a.year}, ${a.genre}) on vinyl?`),
    ]),
  );
  const { answers } = await getJev().systemOne({ state: profile, questions });

  return albums
    .map((album) => ({ album, fit: answers[album.slug].noul }))
    .sort((a, b) => b.fit - a.fit);
}
