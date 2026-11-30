import type { Metadata } from "next";
import Link from "next/link";
import { OrderGreeting } from "@/components/OrderGreeting";
import { RecordCover } from "@/components/RecordCover";
import type { Album } from "@/lib/album";
import { getAlbum } from "@/lib/albums";

export const metadata: Metadata = {
  title: "Order confirmed — JEVinyl",
};

/** The fake order: three jazz classics from the catalog. */
const GENRE = "Jazz";
const ORDER_SLUGS = [
  "miles-davis-kind-of-blue",
  "john-coltrane-a-love-supreme",
  "dave-brubeck-quartet-time-out",
];
const ORDER_NUMBER = "JEV-2026-04217";

/** Confetti in the brand colours: [left %, delay s, duration s, colour, rotation]. */
const CONFETTI: [number, number, number, string, number][] = [
  [6, 0, 3.4, "bg-reply", 12], [14, 0.6, 2.9, "bg-fuchsia-400", -20], [22, 1.2, 3.8, "bg-amber-300", 40],
  [31, 0.3, 3.1, "bg-violet-400", -8], [39, 1.6, 3.6, "bg-reply", 25], [47, 0.9, 2.8, "bg-white", -35],
  [55, 0.2, 3.9, "bg-fuchsia-400", 18], [63, 1.4, 3.2, "bg-amber-300", -15], [71, 0.5, 3.5, "bg-reply", 30],
  [79, 1.9, 3, "bg-violet-400", -28], [87, 0.8, 3.7, "bg-white", 10], [94, 1.1, 3.3, "bg-fuchsia-400", -40],
];

export default async function ThankYouPage() {
  const albums = (await Promise.all(ORDER_SLUGS.map((slug) => getAlbum(slug)))).filter(
    (a): a is Album => a !== null,
  );
  const total = albums.reduce((sum, a) => sum + a.price, 0);

  return (
    <div className="relative mx-auto max-w-3xl">
      <style>{`
        @keyframes jev-confetti {
          0% { transform: translateY(-20px) rotate(var(--r)); opacity: 0; }
          10% { opacity: 1; }
          100% { transform: translateY(420px) rotate(calc(var(--r) + 360deg)); opacity: 0; }
        }
      `}</style>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-6 h-[420px] overflow-hidden motion-reduce:hidden">
        {CONFETTI.map(([left, delay, duration, colour, rotation], i) => (
          <span
            key={i}
            className={`absolute top-0 h-3 w-1.5 rounded-sm ${colour}`}
            style={{
              left: `${left}%`,
              ["--r" as string]: `${rotation}deg`,
              animation: `jev-confetti ${duration}s ease-in ${delay}s 2 both`,
            }}
          />
        ))}
      </div>

      <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#1b1b1e]/95 p-6 text-center shadow-[0_30px_80px_-20px_rgba(230,42,79,.35)] sm:p-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(230,42,79,.22),transparent_70%)]"
        />

        <div className="relative">
          <div className="flex justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-fuchsia-300 uppercase">
              <span aria-hidden>✦</span> Order confirmed
            </span>
            <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white/50 uppercase">
              Demo order
            </span>
          </div>

          <div className="mt-5">
            <OrderGreeting />
          </div>
          <p className="mx-auto mt-3 max-w-md text-white/65">
            Your three {GENRE.toLowerCase()} records are being packed with care. Time to clear some space
            on the shelf and warm up the turntable.
          </p>

          <ul className="mt-10 grid grid-cols-3 gap-4 text-left sm:gap-8">
            {albums.map((album, i) => (
              <li key={album.slug}>
                <Link href={`/records/${album.slug}`} className="block">
                  <RecordCover album={album} sizes="(min-width: 640px) 200px, 30vw" priority={i === 0} />
                  <p className="mt-3 truncate text-sm font-medium">{album.title}</p>
                  <p className="truncate text-xs text-white/55">
                    {album.artist} · {album.year}
                  </p>
                </Link>
              </li>
            ))}
          </ul>

          <dl className="mx-auto mt-10 grid max-w-md grid-cols-2 gap-y-2 border-t border-white/10 pt-6 text-left text-sm">
            <dt className="text-white/55">Order number</dt>
            <dd className="text-right font-mono">{ORDER_NUMBER}</dd>
            <dt className="text-white/55">Genre</dt>
            <dd className="text-right">{GENRE}</dd>
            <dt className="text-white/55">Records</dt>
            <dd className="text-right">{albums.length} vinyls</dd>
            <dt className="text-white/55">Shipping</dt>
            <dd className="text-right">Free</dd>
            <dt className="text-white/55">Estimated delivery</dt>
            <dd className="text-right">3–5 working days</dd>
            <dt className="mt-2 border-t border-white/10 pt-3 font-semibold">Total</dt>
            <dd className="mt-2 border-t border-white/10 pt-3 text-right font-mono font-semibold">
              €{total.toFixed(2)}
            </dd>
          </dl>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link
              href="/ai-with-magic"
              className="rounded-lg bg-gradient-to-r from-fuchsia-600 via-pink-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-6px_rgba(219,39,119,.6)] transition hover:brightness-110"
            >
              Keep digging ✨
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
