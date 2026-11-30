import type { Metadata } from "next";
import Link from "next/link";
import { CustomerName, OrderGreeting } from "@/components/OrderGreeting";
import { RecordCover } from "@/components/RecordCover";
import type { Album } from "@/lib/album";
import { getAlbum, getAlbums } from "@/lib/albums";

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

/**
 * Demo "AI analysis": entirely fake, no AI is called. It names a record this customer would
 * likely buy that our store doesn't stock. The pick and reasons are hand-written (but true);
 * the order and shelf numbers come from the catalog.
 */
const MISSING_RECORD = { title: "Giant Steps", artist: "John Coltrane", year: 1960, label: "Atlantic" };
const FAKE_CONFIDENCE = 0.91;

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
  const shelf = (await getAlbums()).filter((a) => a.genre === GENRE);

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

      <DemoAnalysis order={albums} shelf={shelf} total={total} />
    </div>
  );
}

/** The fake "Jev AI analysis" box under the order: a record we should stock but don't. */
function DemoAnalysis({ order, shelf, total }: { order: Album[]; shelf: Album[]; total: number }) {
  const years = order.map((a) => a.year);
  const [from, to] = [Math.min(...years), Math.max(...years)];
  const artistOnShelf = shelf.filter((a) => a.artist === MISSING_RECORD.artist).length;
  const genre = GENRE.toLowerCase();
  const missing = MISSING_RECORD;

  const steps: { label: string; body: React.ReactNode }[] = [
    {
      label: "Taste",
      body: (
        <>
          <CustomerName fallback="This customer" /> likes {genre}: every record in this order is {genre}, all
          from {from}–{to}, the genre&apos;s golden era.
        </>
      ),
    },
    {
      label: "Order",
      body: (
        <>
          {order.length} records for €{total.toFixed(2)}:{" "}
          {order.map((a, i) => (
            <span key={a.slug}>
              <em>{a.title}</em> ({a.artist})
              {i < order.length - 2 ? ", " : i === order.length - 2 ? " and " : ""}
            </span>
          ))}
          .
        </>
      ),
    },
    {
      label: "Our shelf",
      body: (
        <>
          We stock {shelf.length} {genre} records, but only {artistOnShelf} by {missing.artist}, who plays on two
          of the three records in this order.
        </>
      ),
    },
    {
      label: "Missing in store",
      body: (
        <>
          <em>{missing.title}</em> by {missing.artist} ({missing.year}): the record this customer is most likely
          to buy next, and we don&apos;t have it.
        </>
      ),
    },
  ];

  const reasons: React.ReactNode[] = [
    <>
      <strong className="text-white">Same musician.</strong> {missing.artist} plays tenor sax on{" "}
      <em>Kind of Blue</em> and leads <em>A Love Supreme</em>: two of the three records in this order.
    </>,
    <>
      <strong className="text-white">Same era.</strong> Released in {missing.year}, right between the
      order&apos;s {from}–{to} records, and recorded only weeks after <em>Kind of Blue</em>.
    </>,
    <>
      <strong className="text-white">The missing chapter.</strong> It fills the gap between{" "}
      <em>Kind of Blue</em> and <em>A Love Supreme</em> with a different side of {missing.artist}: fast, dazzling
      chord changes instead of modal calm.
    </>,
    <>
      <strong className="text-white">A gap on our shelf.</strong> It&apos;s one of the best-known jazz records
      ever made, and we have only {artistOnShelf} {missing.artist} title in stock.
    </>,
  ];

  return (
    <section
      aria-labelledby="ai-analysis"
      className="relative mt-8 overflow-hidden rounded-[28px] border border-white/10 bg-[#1b1b1e]/95 p-6 sm:p-8"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-fuchsia-600/15 blur-3xl"
      />

      <div className="relative">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-fuchsia-300 uppercase">
            <span aria-hidden>✦</span> Jev AI analysis
          </span>
          <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white/50 uppercase">
            Demo insight
          </span>
        </div>
        <h2 id="ai-analysis" className="mt-3 text-2xl font-bold tracking-tight">
          What this order tells us
        </h2>

        <ol className="mt-6 space-y-4">
          {steps.map((step, i) => (
            <li
              key={step.label}
              className="grid grid-cols-[1.75rem_1fr] items-start gap-x-3 gap-y-1 text-sm leading-relaxed sm:grid-cols-[1.75rem_9rem_1fr]"
            >
              <span className="grid size-7 place-items-center rounded-full bg-white/5 font-mono text-xs text-white/60 ring-1 ring-white/10">
                {i + 1}
              </span>
              <span className="pt-1 font-semibold text-white">{step.label}</span>
              <p className="col-start-2 text-white/70 sm:col-start-3 sm:pt-1">{step.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-8 grid gap-6 rounded-2xl border border-fuchsia-400/20 bg-gradient-to-br from-fuchsia-600/10 via-transparent to-violet-700/10 p-5 sm:grid-cols-[10rem_1fr] sm:p-6">
          <MissingSleeve title={missing.title} artist={missing.artist} />

          <div>
            <p className="text-[11px] font-bold tracking-wide text-fuchsia-300 uppercase">Top pick we&apos;re missing</p>
            <h3 className="mt-1 text-xl font-bold">{missing.title}</h3>
            <p className="text-sm text-white/60">
              {missing.artist} · {missing.year} · {missing.label}
            </p>

            <div className="mt-4">
              <div className="flex justify-between text-xs text-white/55">
                <span>Likelihood this customer would buy it</span>
                <span className="font-mono text-white">{Math.round(FAKE_CONFIDENCE * 100)}%</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 via-pink-500 to-reply"
                  style={{ width: `${FAKE_CONFIDENCE * 100}%` }}
                />
              </div>
            </div>

            <h4 className="mt-5 text-sm font-semibold text-white">Why?</h4>
            <ul className="mt-2 space-y-2 text-sm leading-relaxed text-white/70">
              {reasons.map((reason, i) => (
                <li key={i} className="flex gap-2">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-reply" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Stand-in sleeve for a record we don't stock (so we have no cover image for it). */
function MissingSleeve({ title, artist }: { title: string; artist: string }) {
  return (
    <div aria-hidden className="relative mx-auto aspect-square w-40 sm:mx-0">
      <div className="absolute inset-y-[4%] right-0 aspect-square h-[92%] rounded-full bg-[repeating-radial-gradient(circle,#111_0_2px,#222_2px_4px)] shadow-lg ring-1 ring-white/15">
        <div className="absolute inset-[34%] rounded-full bg-reply" />
      </div>
      <div className="relative flex aspect-square w-[88%] flex-col justify-between overflow-hidden rounded-sm border border-dashed border-white/25 bg-[#141416] p-3 shadow-xl">
        <span className="self-start rounded-full bg-reply/15 px-2 py-0.5 text-[9px] font-bold tracking-wide text-reply uppercase">
          Not in stock
        </span>
        <div>
          <p className="text-sm leading-tight font-bold text-white">{title}</p>
          <p className="text-[11px] text-white/55">{artist}</p>
        </div>
      </div>
    </div>
  );
}
