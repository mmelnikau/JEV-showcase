import { cacheLife } from "next/cache";
import { AlbumModel, type Album } from "./album";
import { connectDb } from "./db";

// Plain objects only: cached results must be serializable (no ObjectIds).
const projection = { _id: 0, __v: 0, createdAt: 0, updatedAt: 0 } as const;

export const SORTS = {
  added: { label: "Date added", order: { createdAt: -1, _id: -1 } },
  release: { label: "Release date", order: { year: -1, title: 1 } },
  name: { label: "Name", order: { title: 1, artist: 1 } },
} as const;

export type Sort = keyof typeof SORTS;

export function parseSort(value: unknown): Sort {
  return typeof value === "string" && Object.hasOwn(SORTS, value) ? (value as Sort) : "added";
}

export async function getAlbums(sort: Sort = "added"): Promise<Album[]> {
  "use cache";
  cacheLife("hours");
  await connectDb();
  return AlbumModel.find({}, projection)
    .sort(SORTS[sort].order)
    // Ignore punctuation, so "(What's the Story)…" sorts under W.
    .collation({ locale: "en", alternate: "shifted" })
    .lean();
}

/** Hand-picked best sellers, in rank order. Replace with real sales data once there is any. */
const BEST_SELLER_SLUGS = [
  "michael-jackson-thriller",
  "ac-dc-back-in-black",
  "pink-floyd-the-dark-side-of-the-moon",
  "fleetwood-mac-rumours",
];

export async function getBestSellers(): Promise<Album[]> {
  "use cache";
  cacheLife("hours");
  await connectDb();
  const albums = await AlbumModel.find(
    { slug: { $in: BEST_SELLER_SLUGS } },
    projection,
  ).lean();
  return BEST_SELLER_SLUGS.flatMap((slug) => albums.find((a) => a.slug === slug) ?? []);
}

export async function getAlbum(slug: string): Promise<Album | null> {
  "use cache";
  cacheLife("hours");
  await connectDb();
  return AlbumModel.findOne({ slug }, projection).lean();
}
