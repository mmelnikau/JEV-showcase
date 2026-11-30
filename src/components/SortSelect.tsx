"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";

/** Sort dropdown that keeps the choice in the URL (?sort=…). */
export function SortSelect({
  value,
  options,
}: {
  value: string;
  options: { value: string; label: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  return (
    <label className="flex items-center gap-2 text-sm text-foreground/60">
      Sort by
      <select
        value={value}
        disabled={pending}
        onChange={(e) => {
          const sort = e.target.value;
          startTransition(() => {
            router.replace(`${pathname}?sort=${sort}`, { scroll: false });
          });
        }}
        className="rounded-md border border-foreground/15 bg-surface px-3 py-1.5 text-foreground focus:border-foreground/40 focus:outline-none disabled:opacity-60"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
