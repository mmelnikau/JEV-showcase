"use client";

import { useMagicProfile } from "./useMagicProfile";

const card = "mb-10 rounded-lg border border-foreground/10 bg-surface/80 p-5 text-sm";

/** What the visitor told us in the music-magic modal, read from localStorage. */
export function MagicProfileCard({ id }: { id?: string }) {
  const profile = useMagicProfile();

  if (profile === undefined) return null; // Not read from localStorage yet.

  if (profile === null) {
    return (
      <p role="status" className={`${card} text-foreground/70`}>
        User is unknown — using a default.
      </p>
    );
  }

  const notGiven = <span className="text-foreground/40">Not given</span>;

  return (
    <dl id={id} className={`${card} grid gap-x-8 gap-y-3 sm:grid-cols-[auto_1fr]`}>
      <dt className="text-foreground/60">Name</dt>
      <dd>{profile.name}</dd>
      <dt className="text-foreground/60">Age</dt>
      <dd>{profile.age}</dd>
      <dt className="text-foreground/60">Gender</dt>
      <dd>{profile.gender}</dd>
      <dt className="text-foreground/60">Favourite genre</dt>
      <dd>{profile.genre || notGiven}</dd>
      <dt className="text-foreground/60">Favourite artists</dt>
      <dd className="flex flex-wrap gap-2">
        {profile.artists.length
          ? profile.artists.map((artist) => (
              <span key={artist} className="rounded-full bg-foreground/10 px-2.5 py-0.5">
                {artist}
              </span>
            ))
          : notGiven}
      </dd>
    </dl>
  );
}
