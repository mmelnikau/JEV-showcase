import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RecordCover } from "@/components/RecordCover";
import type { Album } from "@/lib/album";
import { SortSelect } from "@/components/SortSelect";
import { SORTS, getAlbums, getBestSellers, parseSort } from "@/lib/albums";

export const metadata: Metadata = {
  title: "AI — JEVinyl",
};

const gridSizes = "(min-width: 1024px) 260px, (min-width: 640px) 30vw, 45vw";

const sortOptions = Object.entries(SORTS).map(([value, { label }]) => ({ value, label }));

export default async function AiPage({ searchParams }: PageProps<"/ai">) {
  const bestSellers = await getBestSellers();

  return (
    <>
      {bestSellers.length > 0 && (
        <section
          aria-labelledby="best-sellers"
          className="mb-16 rounded-lg border border-foreground/10 bg-surface/80 p-6 sm:p-8"
        >
          <h2 id="best-sellers" className="text-3xl font-bold tracking-tight">
            Best sellers
          </h2>
          <p className="mt-1 text-foreground/60">The records everyone is taking home.</p>

          <ol className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
            {bestSellers.map((album, i) => (
              <li key={album.slug} className="relative">
                <span
                  aria-hidden
                  className="absolute -top-3 -left-3 z-10 flex size-9 items-center justify-center rounded-full bg-foreground font-mono text-sm font-bold text-background shadow-lg"
                >
                  {i + 1}
                </span>
                <AlbumCard album={album} priority />
              </li>
            ))}
          </ol>
        </section>
      )}

      <Suspense fallback={<CatalogHeading />}>
        <Catalog searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function CatalogHeading({ children }: { children?: React.ReactNode }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <h1 className="text-4xl font-bold tracking-tight">Fresh off the press</h1>
      {children}
    </div>
  );
}

async function Catalog({ searchParams }: Pick<PageProps<"/ai">, "searchParams">) {
  const sort = parseSort((await searchParams).sort);
  const albums = await getAlbums(sort);

  return (
    <section>
      <CatalogHeading>
        <SortSelect value={sort} options={sortOptions} />
      </CatalogHeading>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
        {albums.map((album) => (
          <li key={album.slug}>
            <AlbumCard album={album} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function AlbumCard({
  album,
  priority,
}: {
  album: Album;
  priority?: boolean;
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
    </Link>
  );
}
