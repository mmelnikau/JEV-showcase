import "server-only";
import { noul } from "@typesafe-ai/sdk";
import type { Album } from "./album";
import { getJev } from "./jev";

/** The music-magic modal's answers, minus the name (Jev doesn't need it to pick records). */
export type MagicTaste = {
  age: number;
  gender: string;
  /** Empty when the visitor skipped it. */
  genre: string;
  artists: string[];
};

export type MagicRanking = { slug: string; fit: number }[];

/** Validates an untrusted request body. Returns null when it isn't a usable MagicTaste. */
export function parseMagicTaste(value: unknown): MagicTaste | null {
  const v = value as Partial<MagicTaste> | null;
  const shortText = (s: unknown, max: number) => typeof s === "string" && s.length <= max;
  if (
    typeof v?.age !== "number" ||
    !Number.isInteger(v.age) ||
    v.age < 1 ||
    v.age > 120 ||
    !shortText(v.gender, 40) ||
    !shortText(v.genre, 100) ||
    !Array.isArray(v.artists) ||
    v.artists.length > 20 ||
    !v.artists.every((a) => shortText(a, 100))
  ) {
    return null;
  }
  return { age: v.age, gender: v.gender!, genre: v.genre!.trim(), artists: v.artists.map((a) => a.trim()) };
}

/** Orders albums by how likely a visitor with this taste is to buy each one. */
export async function rankAlbumsForTaste(taste: MagicTaste, albums: Album[]): Promise<MagicRanking> {
  const state = {
    age: taste.age,
    gender: taste.gender,
    favouriteGenre: taste.genre || "not given",
    favouriteArtists: taste.artists.length ? taste.artists : "not given",
  };
  const questions = Object.fromEntries(
    albums.map((a) => [
      a.slug,
      noul(`Would this person buy "${a.title}" by ${a.artist} (${a.year}, ${a.genre}) on vinyl?`),
    ]),
  );
  const { answers } = await getJev().systemOne({ state, questions });

  return albums
    .map((a) => ({ slug: a.slug, fit: answers[a.slug].noul }))
    .sort((a, b) => b.fit - a.fit);
}
