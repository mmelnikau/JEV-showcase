"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";

/** Personality dropdown for /ai that keeps the choice in the URL (?persona=…). No persona: value "". */
export function PersonaSelect({
  value,
  options,
}: {
  value: string | null;
  options: { value: string; label: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  return (
    <label className="flex items-center gap-2 text-sm text-foreground/60">
      {pending ? "Jev is sorting…" : "Shopping as"}
      <select
        value={value ?? ""}
        disabled={pending}
        onChange={(e) => {
          const persona = e.target.value;
          startTransition(() => {
            router.replace(persona ? `${pathname}?persona=${persona}` : pathname, { scroll: false });
          });
        }}
        className="rounded-md border border-foreground/15 bg-surface px-3 py-1.5 text-foreground focus:border-foreground/40 focus:outline-none disabled:opacity-60"
      >
        <option value="">Nobody (newest first)</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
