import type { Metadata } from "next";
import { AlbumCard, MagicCatalog } from "@/components/MagicCatalog";
import { MagicModal } from "@/components/MagicModal";
import { getAlbums, getBestSellers } from "@/lib/albums";

export const metadata: Metadata = {
  title: "AI with magic — JEVinyl",
};

export default async function AiWithMagicPage() {
  const [bestSellers, albums] = await Promise.all([getBestSellers(), getAlbums("added")]);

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

      <MagicCatalog albums={albums} />
    </>
  );
}
