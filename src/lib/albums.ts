import { cacheLife } from "next/cache";
import { AlbumModel, type Album } from "./album";
import { connectDb } from "./db";

// Plain objects only: cached results must be serializable (no ObjectIds).
const projection = { _id: 0, __v: 0 } as const;

export async function getAlbums(): Promise<Album[]> {
  "use cache";
  cacheLife("hours");
  await connectDb();
  return AlbumModel.find({}, projection).sort({ artist: 1, year: 1 }).lean();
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
