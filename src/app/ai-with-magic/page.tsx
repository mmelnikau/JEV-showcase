import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { MagicModal } from "@/components/MagicModal";
import { PersonaSelect } from "@/components/PersonaSelect";
import { RecordCover } from "@/components/RecordCover";
import type { Album } from "@/lib/album";
import { getAlbums, getBestSellers } from "@/lib/albums";
import { rankAlbums, type RankedAlbum } from "@/lib/jev";
import { PERSONAS, parsePersona, type PersonaId } from "@/lib/personas";

export const metadata: Metadata = {
  title: "AI with magic — JEVinyl",
};

const gridSizes = "(min-width: 1024px) 260px, (min-width: 640px) 30vw, 45vw";

const personaOptions = Object.entries(PERSONAS).map(([value, { label }]) => ({ value, label }));

/** Jev's ranking for one persona, cached so Jev is asked at most once an hour per persona. */
async function getRanking(persona: PersonaId): Promise<RankedAlbum[]> {
  "use cache";
  cacheLife("hours");
  return rankAlbums(PERSONAS[persona].profile, await getAlbums());
}

export default async function AiWithMagicPage({ searchParams }: PageProps<"/ai-with-magic">) {
  const bestSellers = await getBestSellers();

  return (
    <>
      <MagicModal />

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

      <section>
        <Suspense fallback={<CatalogHeading />}>
          <PersonaHeader searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<p className="py-20 text-center text-foreground/60">Jev is sorting the records…</p>}>
          <RankedCatalog searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}

function CatalogHeading({ children }: { children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">Picked for you</h1>
        <p className="mt-1 text-foreground/60">
          Newest first. Pick a shopper and Jev re-sorts every record for them.
        </p>
      </div>
      {children}
    </div>
  );
}

async function PersonaHeader({ searchParams }: Pick<PageProps<"/ai-with-magic">, "searchParams">) {
  const persona = parsePersona((await searchParams).persona);
  const heading = (
    <CatalogHeading>
      <PersonaSelect value={persona} options={personaOptions} />
    </CatalogHeading>
  );
  if (!persona) return heading;
  const { profile } = PERSONAS[persona];

  return (
    <>
      {heading}

      <dl className="mb-10 grid gap-x-8 gap-y-3 rounded-lg border border-foreground/10 bg-surface/80 p-5 text-sm sm:grid-cols-[auto_1fr]">
        <dt className="text-foreground/60">Name</dt>
        <dd>
          {profile.name}, {profile.age}, {profile.gender}
        </dd>
        <dt className="text-foreground/60">About</dt>
        <dd>{profile.bio}</dd>
        <dt className="text-foreground/60">Likes</dt>
        <dd className="flex flex-wrap gap-2">
          {profile.likes.map((like) => (
            <span key={like} className="rounded-full bg-foreground/10 px-2.5 py-0.5">
              {like}
            </span>
          ))}
        </dd>
      </dl>
    </>
  );
}

async function RankedCatalog({ searchParams }: Pick<PageProps<"/ai-with-magic">, "searchParams">) {
  const persona = parsePersona((await searchParams).persona);

  let ranked: RankedAlbum[] | null = null;
  if (persona) {
    try {
      ranked = await getRanking(persona);
    } catch (err) {
      console.error("Jev ranking failed, showing the default order", err);
    }
  }
  // No persona (or Jev failed): newest first, like the homepage's "Date added".
  const items = ranked ?? (await getAlbums("added")).map((album) => ({ album, fit: null }));

  return (
    <>
      {persona && !ranked && (
        <p role="status" className="mb-6 rounded-md bg-foreground/10 px-4 py-2 text-sm">
          Jev is unavailable right now, so the records are in the default order.
        </p>
      )}
      <ul className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
        {items.map(({ album, fit }) => (
          <li key={album.slug}>
            <AlbumCard album={album} fit={fit} />
          </li>
        ))}
      </ul>
    </>
  );
}

function AlbumCard({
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
