"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Album } from "@/lib/album";
import type { MagicRanking } from "@/lib/jev-magic";
import { RecordCover } from "./RecordCover";
import { MAGIC_RANKING_KEY } from "./MagicModal";
import { MagicProfileCard } from "./MagicProfileCard";
import { useMagicProfile } from "./useMagicProfile";

const gridSizes = "(min-width: 1024px) 260px, (min-width: 640px) 30vw, 45vw";

type Result = { key: string; ranking: MagicRanking } | { key: string; failed: true };

/** A saved ranking is re-requested from Jev after this long, so catalog changes get picked up. */
const RANKING_MAX_AGE_MS = 24 * 60 * 60 * 1000;

type CachedRanking = { key: string; ranking: MagicRanking; rankedAt: number };

/**
 * The saved ranking for this profile, or null when there is none, it is older than a day,
 * or the catalog now has records it doesn't cover (new arrivals get ranked straight away).
 */
function readCachedRanking(key: string, albums: Album[]): MagicRanking | null {
  try {
    const cached: CachedRanking | null = JSON.parse(localStorage.getItem(MAGIC_RANKING_KEY) ?? "null");
    if (cached?.key !== key || !Array.isArray(cached.ranking) || typeof cached.rankedAt !== "number") return null;
    const age = Date.now() - cached.rankedAt;
    if (age < 0 || age > RANKING_MAX_AGE_MS) return null;
    const ranked = new Set(cached.ranking.map((r) => r.slug));
    return albums.every((a) => ranked.has(a.slug)) ? cached.ranking : null;
  } catch {
    return null;
  }
}

function cacheRanking(key: string, ranking: MagicRanking) {
  try {
    const value: CachedRanking = { key, ranking, rankedAt: Date.now() };
    localStorage.setItem(MAGIC_RANKING_KEY, JSON.stringify(value));
  } catch {}
}

/**
 * The record grid on /ai-with-magic: newest first for unknown visitors,
 * sorted by Jev (/api/jev/magic-rank) for visitors who filled in the modal.
 */
export function MagicCatalog({ albums }: { albums: Album[] }) {
  const profile = useMagicProfile();

  // What Jev ranks on. The name stays in the browser. Also the cache key.
  const key = profile
    ? JSON.stringify({
        age: profile.age,
        gender: profile.gender,
        genre: profile.genre ?? "",
        artists: profile.artists ?? [],
      })
    : null;

  const [result, setResult] = useState<Result | null>(null);
  const cached = useMemo(() => (key ? readCachedRanking(key, albums) : null), [key, albums]);
  const current: Result | null =
    key && result?.key === key ? result : key && cached ? { key, ranking: cached } : null;
  const hasResult = current !== null;

  useEffect(() => {
    if (!key || hasResult) return;
    const controller = new AbortController();
    fetch("/api/jev/magic-rank", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: key,
      signal: controller.signal,
    })
      .then((res) => (res.ok ? (res.json() as Promise<MagicRanking>) : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((ranking) => {
        cacheRanking(key, ranking);
        setResult({ key, ranking });
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error("Jev magic ranking failed, showing newest first", err);
        setResult({ key, failed: true });
      });
    return () => controller.abort();
  }, [key, hasResult]);

  const ranking = current && "ranking" in current ? current.ranking : null;
  const items = useMemo(() => {
    if (!ranking) return albums.map((album) => ({ album, fit: null as number | null }));
    const bySlug = new Map(albums.map((a) => [a.slug, a]));
    const ranked = ranking.flatMap(({ slug, fit }) => {
      const album = bySlug.get(slug);
      return album ? [{ album, fit: fit as number | null }] : [];
    });
    const rankedSlugs = new Set(ranking.map((r) => r.slug));
    return [...ranked, ...albums.filter((a) => !rankedSlugs.has(a.slug)).map((album) => ({ album, fit: null }))];
  }, [albums, ranking]);

  const sorting = profile && !current;
  const failed = current !== null && "failed" in current;

  return (
    <section>
      <div className="mb-6">
        <h1 className="text-4xl font-bold tracking-tight">Picked for you</h1>
        <p className="mt-1 text-foreground/60" role="status">
          {sorting ? (
            <span className="animate-pulse">✨ Jev is sorting the records for {profile.name}…</span>
          ) : ranking && profile ? (
            <>Sorted by Jev for {profile.name}.</>
          ) : (
            "Newest first."
          )}
        </p>
      </div>

      <MagicProfileCard />

      {failed && (
        <p role="status" className="mb-6 rounded-md bg-foreground/10 px-4 py-2 text-sm">
          Jev is unavailable right now, so the records are newest first.
        </p>
      )}

      <ul
        className={`grid grid-cols-2 gap-x-6 gap-y-10 transition-opacity sm:grid-cols-3 lg:grid-cols-4 ${sorting ? "opacity-60" : ""}`}
      >
        {items.map(({ album, fit }) => (
          <li key={album.slug}>
            <AlbumCard album={album} fit={fit} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AlbumCard({
  album,
  priority,
  fit,
}: {
  album: Album;
  priority?: boolean;
  /** Jev's 0–1 fit score, shown as a match percentage. */
  fit?: number | null;
}) {
  return (
    <Link href={`/records/${album.slug}`} className="block">
      <RecordCover album={album} sizes={gridSizes} priority={priority} />
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-medium">{album.title}</p>
          <p className="truncate text-sm text-foreground/60">
            {album.artist} · {album.year}
          </p>
        </div>
        <p className="shrink-0 font-mono text-sm">€{album.price.toFixed(2)}</p>
      </div>
      {fit != null && (
        <p className="mt-1 font-mono text-xs text-foreground/60">{Math.round(fit * 100)}% match</p>
      )}
    </Link>
  );
}
