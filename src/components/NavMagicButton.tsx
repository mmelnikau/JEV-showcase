"use client";

import { usePathname } from "next/navigation";
import { MAGIC_OPEN_EVENT } from "./MagicModal";

const LABEL = "JEVinyl - JEV showcase";

/** Plain label shown while the pathname is unknown, and on pages without the magic modal. */
export function NavLabel() {
  return <span className="text-sm text-foreground/60">{LABEL}</span>;
}

/** Navbar label that reopens the music-magic modal on the page that has it. */
export function NavMagicButton() {
  if (usePathname() !== "/ai-with-magic") return <NavLabel />;

  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(MAGIC_OPEN_EVENT))}
      aria-haspopup="dialog"
      className="rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-3.5 py-1.5 text-sm text-fuchsia-100 transition hover:border-fuchsia-400/60 hover:bg-fuchsia-500/20 focus-visible:ring-2 focus-visible:ring-fuchsia-400/50 focus-visible:outline-none"
    >
      <span aria-hidden>✨ </span>
      {LABEL}
    </button>
  );
}
