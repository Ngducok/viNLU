"use client";

import { useEffect, useState, type RefObject } from "react";

export function useSeen(ref: RefObject<Element | null>, once = true, threshold = 0.25) {
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const watch = new IntersectionObserver(([entry]) => {
      if (once && !entry.isIntersecting) return;
      setSeen(entry.isIntersecting);
      if (once) watch.disconnect();
    }, { threshold });

    watch.observe(el);
    return () => watch.disconnect();
  }, [ref, once, threshold]);

  return seen;
}

export function quick() {
  return typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
