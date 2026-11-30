"use client";

import { useSyncExternalStore } from "react";
import { MAGIC_CHANGE_EVENT, MAGIC_STORAGE_KEY, type MagicProfile } from "./MagicModal";

function subscribe(onChange: () => void) {
  window.addEventListener(MAGIC_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange); // Saved or cleared in another tab.
  return () => {
    window.removeEventListener(MAGIC_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readRaw() {
  try {
    return localStorage.getItem(MAGIC_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * The visitor's saved music profile.
 * - `undefined`: not read yet (server render and hydration)
 * - `null`: unknown visitor (nothing saved, or they said no)
 */
export function useMagicProfile(): MagicProfile | null | undefined {
  const raw = useSyncExternalStore(subscribe, readRaw, () => undefined);
  if (raw === undefined) return undefined;
  if (!raw) return null;
  try {
    const stored = JSON.parse(raw);
    return stored?.status === "saved" && stored.profile?.name ? (stored.profile as MagicProfile) : null;
  } catch {
    return null;
  }
}
