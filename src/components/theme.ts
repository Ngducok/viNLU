"use client";

import { useSyncExternalStore } from "react";

export type Theme = "dark" | "light";

function subscribe(notify: () => void) {
  const watch = new MutationObserver(notify);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => watch.disconnect();
}

function read(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function useTheme() {
  return useSyncExternalStore(subscribe, read, () => "light" as Theme);
}

export function flip() {
  const next: Theme = read() === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {}
}
