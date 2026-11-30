"use client";

import { useMagicProfile } from "./useMagicProfile";

/** The visitor's saved name, or `fallback` when we don't know them. */
export function CustomerName({ fallback }: { fallback: string }) {
  const name = useMagicProfile()?.name;
  return name ? <span className="text-reply">{name}</span> : <>{fallback}</>;
}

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
