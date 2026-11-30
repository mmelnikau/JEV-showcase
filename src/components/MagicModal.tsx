"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

/** What the visitor tells us in the modal, kept in their browser's localStorage. */
export type MagicProfile = {
  name: string;
  age: number;
  gender: string;
  /** Empty when the visitor skipped it. */
  genre: string;
  artists: string[];
  savedAt: string;
};

/** localStorage key: { status: "saved", profile } or { status: "dismissed" }. */
export const MAGIC_STORAGE_KEY = "jevinyl.magic";

/** Window event that reopens the modal (sent by the navbar button). */
export const MAGIC_OPEN_EVENT = "jevinyl:open-magic";

/** localStorage key for Jev's ranking of the saved profile: { key, ranking, rankedAt }. Expires after a day; cleared on logout. */
export const MAGIC_RANKING_KEY = "jevinyl.magicRanking";

/** Window event sent after the stored value changes in this tab. */
export const MAGIC_CHANGE_EVENT = "jevinyl:magic-changed";

type Stored = { status: "saved"; profile: MagicProfile } | { status: "dismissed" };

const GENDERS = ["Woman", "Man", "Non-binary", "Prefer not to say"];

const labelClass = "mb-1.5 block text-[13px] font-semibold text-white";
const inputClass =
  "h-[34px] w-full rounded-lg border border-white/10 bg-black/35 px-3 text-[13px] text-white transition placeholder:text-white/30 hover:border-white/20 focus:border-fuchsia-400/60 focus:ring-2 focus:ring-fuchsia-500/20 focus:outline-none";

function readStored(): Stored | null {
  try {
    const raw = localStorage.getItem(MAGIC_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Stored) : null;
  } catch {
    return null;
  }
}

/** Log out: forget everything the visitor told us, as if they had never visited. */
export function forgetMagic() {
  try {
    localStorage.removeItem(MAGIC_STORAGE_KEY);
    localStorage.removeItem(MAGIC_RANKING_KEY);
    window.dispatchEvent(new Event(MAGIC_CHANGE_EVENT));
  } catch {}
}

function remember(value: Stored) {
  try {
    localStorage.setItem(MAGIC_STORAGE_KEY, JSON.stringify(value));
    window.dispatchEvent(new Event(MAGIC_CHANGE_EVENT));
  } catch {
    // Storage blocked (private mode, disabled site data): the modal just shows again next time.
  }
}

/**
 * Music-profile modal. Opens by itself only on a first visit (nothing stored yet);
 * after that only via MAGIC_OPEN_EVENT, pre-filled with the saved profile.
 */
export function MagicModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [initial, setInitial] = useState<MagicProfile | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [artists, setArtists] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const ids = useId();

  useEffect(() => {
    if (!readStored()) dialogRef.current?.showModal();

    function reopen() {
      const stored = readStored();
      const profile = stored?.status === "saved" ? stored.profile : null;
      setInitial(profile);
      setArtists(profile?.artists ?? []);
      setDraft("");
      setFormKey((k) => k + 1); // Remount the form so it shows the saved values.
      dialogRef.current?.showModal();
    }
    window.addEventListener(MAGIC_OPEN_EVENT, reopen);
    return () => window.removeEventListener(MAGIC_OPEN_EVENT, reopen);
  }, []);

  /** Closing without saving. Rejects only if nothing was saved before; a saved profile is kept. */
  function dismiss() {
    if (readStored()?.status !== "saved") remember({ status: "dismissed" });
    dialogRef.current?.close();
  }

  function addArtist(value: string) {
    const artist = value.replace(/,/g, " ").trim();
    if (artist && !artists.some((a) => a.toLowerCase() === artist.toLowerCase())) {
      setArtists([...artists, artist]);
    }
    setDraft("");
  }

  function onArtistKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addArtist(draft);
    } else if (e.key === "Backspace" && !draft && artists.length) {
      setArtists(artists.slice(0, -1));
    }
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const leftover = draft.trim();
    remember({
      status: "saved",
      profile: {
        name: String(data.get("name")).trim(),
        age: Number(data.get("age")),
        gender: String(data.get("gender")),
        genre: String(data.get("genre") ?? "").trim(),
        artists: leftover && !artists.includes(leftover) ? [...artists, leftover] : artists,
        savedAt: new Date().toISOString(),
      },
    });
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${ids}-title`}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
      className={[
        "m-auto w-[calc(100%-2rem)] max-w-[31.5rem] overflow-visible bg-transparent p-0 font-sans text-white",
        // Open/close: fade and lift.
        "opacity-0 transition-all transition-discrete duration-300 ease-out",
        "open:translate-y-0 open:scale-100 open:opacity-100",
        "not-open:translate-y-3 not-open:scale-[.98]",
        "starting:open:translate-y-3 starting:open:scale-[.98] starting:open:opacity-0",
        // Backdrop: near-black with a purple glow behind the card.
        "backdrop:bg-[radial-gradient(35%_40%_at_28%_22%,rgba(120,35,150,.42),transparent_70%),radial-gradient(30%_35%_at_76%_82%,rgba(110,40,170,.32),transparent_70%),linear-gradient(rgba(8,8,11,.94),rgba(8,8,11,.94))] backdrop:backdrop-blur-sm",
        "backdrop:opacity-0 backdrop:transition-all backdrop:transition-discrete backdrop:duration-300",
        "open:backdrop:opacity-100 starting:open:backdrop:opacity-0",
      ].join(" ")}
    >
      <div className="relative max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[28px] border border-white/10 bg-[#1b1b1e]/95 shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)]">
        {/* The site's silk background showing through the right half. */}
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-1/2 overflow-hidden rounded-r-[28px]">
          <div className="absolute inset-0 bg-white/[0.03]" />
          <Image
            src="/bg-right.png"
            alt=""
            fill
            sizes="300px"
            className="object-cover object-right opacity-25 [mask-image:linear-gradient(to_right,transparent,black_40%)]"
          />
        </div>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Close"
          className="absolute top-5 right-5 z-10 grid size-[30px] place-items-center rounded-full border border-white/15 bg-white/5 text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M7 7l10 10M17 7L7 17" strokeLinecap="round" />
          </svg>
        </button>

        <form key={formKey} onSubmit={onSubmit} className="relative px-6 pt-8 pb-6 sm:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-fuchsia-300 uppercase">
            <span aria-hidden>✦</span> Personalized curation
          </span>

          <h2 id={`${ids}-title`} className="mt-2.5 text-xl font-bold tracking-tight sm:text-2xl">
            Do you want some music magic? <span aria-hidden>✨</span>
          </h2>
          <p className="mt-1 text-[13px] text-white/65">
            Tell us a little about you and we&apos;ll line up records you&apos;ll love.
          </p>

          <div className="mt-5 grid grid-cols-[1fr_6rem] gap-3 sm:grid-cols-[1fr_8.5rem]">
            <div>
              <label htmlFor={`${ids}-name`} className={labelClass}>
                Name
              </label>
              <input
                id={`${ids}-name`}
                name="name"
                required
                autoFocus
                autoComplete="given-name"
                defaultValue={initial?.name}
                placeholder="Your first name"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor={`${ids}-age`} className={labelClass}>
                Age
              </label>
              <input
                id={`${ids}-age`}
                name="age"
                type="number"
                required
                min={1}
                max={120}
                inputMode="numeric"
                defaultValue={initial?.age}
                placeholder="30"
                className={inputClass}
              />
            </div>
          </div>

          <fieldset className="mt-4">
            <legend className={labelClass}>Gender</legend>
            <div className="grid grid-cols-2 items-start gap-2 sm:grid-cols-4">
              {GENDERS.map((g, i) => (
                <label key={g} className="cursor-pointer">
                  <input
                    type="radio"
                    name="gender"
                    value={g}
                    required={i === 0}
                    defaultChecked={initial?.gender === g}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-[31px] items-center justify-center rounded-lg border border-white/10 bg-black/35 px-2 py-1.5 text-center text-[13px] leading-tight font-medium text-white/85 transition hover:border-white/25 peer-checked:border-pink-400/70 peer-checked:bg-gradient-to-br peer-checked:from-fuchsia-600/40 peer-checked:via-pink-600/25 peer-checked:to-purple-700/40 peer-checked:text-white peer-checked:shadow-[0_0_18px_-2px_rgba(217,70,239,.55)] peer-focus-visible:ring-2 peer-focus-visible:ring-fuchsia-400/50">
                    {g}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-4">
            <label htmlFor={`${ids}-genre`} className={labelClass}>
              Favourite genre <span className="text-xs font-normal text-white/50">(optional)</span>
            </label>
            <input
              id={`${ids}-genre`}
              name="genre"
              defaultValue={initial?.genre}
              placeholder="e.g. Jazz, 90s hip hop, synth-pop"
              className={inputClass}
            />
          </div>

          <div className="mt-4">
            <label htmlFor={`${ids}-artists`} className={labelClass}>
              Favourite artists <span className="text-xs font-normal text-white/50">(optional)</span>
            </label>
            <input
              id={`${ids}-artists`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onArtistKey}
              onBlur={() => draft.trim() && addArtist(draft)}
              placeholder="e.g. Nirvana, Adele"
              className={inputClass}
            />
            <div className="mt-2 flex flex-wrap items-start justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[11px] text-white/55">
                <svg viewBox="0 0 24 24" className="size-3 shrink-0" fill="none" stroke="currentColor" strokeWidth={2}>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 11v5M12 8h.01" strokeLinecap="round" />
                </svg>
                Press Enter or a comma after each artist.
              </p>
              {artists.length > 0 && (
                <ul className="flex flex-wrap justify-end gap-1.5" aria-label="Added artists">
                  {artists.map((a) => (
                    <li
                      key={a}
                      className="flex items-center gap-1 rounded-md border border-white/10 bg-white/5 py-0.5 pr-1 pl-2 font-mono text-[11px] text-white/80"
                    >
                      {a}
                      <button
                        type="button"
                        onClick={() => setArtists(artists.filter((x) => x !== a))}
                        aria-label={`Remove ${a}`}
                        className="rounded px-0.5 text-white/50 hover:text-white"
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-3 border-t border-white/10 pt-4">
            <p className="flex items-center gap-1.5 text-[11px] text-white/55">
              <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth={2}>
                <rect x="5" y="11" width="14" height="9" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              Saved only in this browser.
            </p>
            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={dismiss}
                className="rounded-lg px-3 py-2 text-[13px] font-semibold text-white/75 transition hover:bg-white/5 hover:text-white"
              >
                No thanks
              </button>
              <button
                type="submit"
                className="rounded-lg bg-gradient-to-r from-fuchsia-600 via-pink-600 to-violet-600 px-4 py-2 text-[13px] font-semibold whitespace-nowrap text-white shadow-[0_8px_24px_-6px_rgba(219,39,119,.6)] transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-fuchsia-300 focus-visible:outline-none active:scale-[.98]"
              >
                Make some magic <span aria-hidden>✨</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </dialog>
  );
}
