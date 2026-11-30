"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { MAGIC_OPEN_EVENT, forgetMagic } from "./MagicModal";
import { useMagicProfile } from "./useMagicProfile";

const LABEL = "JEVinyl - JEV showcase";

/** Plain label shown while the pathname is unknown, and on pages without the magic modal. */
export function NavLabel() {
  return <span className="text-sm text-foreground/60">{LABEL}</span>;
}

/** Navbar label on the magic page: greets a known visitor, otherwise a button that opens the modal. */
export function NavMagicButton() {
  const onMagicPage = usePathname() === "/ai-with-magic";
  const name = useMagicProfile()?.name;

  if (!onMagicPage) return <NavLabel />;
  if (name) return <UserMenu name={name} />;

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

/** "Hello, {name}!" that opens a small menu with Log out. */
function UserMenu({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        className="flex items-center gap-1 rounded-md text-sm font-semibold text-white transition hover:opacity-85 focus-visible:ring-2 focus-visible:ring-reply/60 focus-visible:outline-none"
      >
        <span>
          Hello, <span className="text-reply">{name}</span>!
        </span>
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className={`size-3.5 opacity-60 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          className="absolute top-full right-0 z-50 mt-2 min-w-40 rounded-xl border border-white/10 bg-[#1b1b1e] p-1 shadow-[0_16px_40px_-12px_rgba(0,0,0,.8)]"
        >
          <button
            type="button"
            role="menuitem"
            autoFocus
            onClick={() => {
              setOpen(false);
              forgetMagic();
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-white/80 transition hover:bg-white/5 hover:text-white focus-visible:bg-white/5 focus-visible:outline-none"
          >
            <svg viewBox="0 0 24 24" aria-hidden className="size-4 opacity-70" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
