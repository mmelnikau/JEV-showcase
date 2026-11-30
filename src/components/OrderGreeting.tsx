"use client";

import { useMagicProfile } from "./useMagicProfile";

/** "Congratulations, {name}!" for a known visitor, plain "Congratulations!" otherwise. */
export function OrderGreeting() {
  const name = useMagicProfile()?.name;

  return (
    <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
      Congratulations
      {name && (
        <>
          , <span className="text-reply">{name}</span>
        </>
      )}
      ! <span aria-hidden>🎉</span>
    </h1>
  );
}
