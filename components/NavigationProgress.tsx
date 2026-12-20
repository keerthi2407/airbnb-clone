"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [showSlowPill, setShowSlowPill] = useState(false);
  const slowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const failSafeRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (slowTimerRef.current) clearTimeout(slowTimerRef.current);
    if (failSafeRef.current) clearTimeout(failSafeRef.current);
    slowTimerRef.current = null;
    failSafeRef.current = null;
  };

  useEffect(() => {
    clearTimers();
    setIsLoading(false);
    setShowSlowPill(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    const startLoading = () => {
      clearTimers();
      setIsLoading(true);
      slowTimerRef.current = setTimeout(() => setShowSlowPill(true), 450);
      failSafeRef.current = setTimeout(() => {
        setIsLoading(false);
        setShowSlowPill(false);
      }, 12000);
    };

    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        anchor.target === "_blank"
      ) {
        return;
      }
      try {
        const nextUrl = new URL(href, window.location.origin);
        if (
          nextUrl.origin === window.location.origin &&
          nextUrl.pathname + nextUrl.search !==
            window.location.pathname + window.location.search
        ) {
          startLoading();
        }
      } catch {
        // Ignore invalid URLs
      }
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      clearTimers();
    };
  }, []);

  if (!isLoading) return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-1 overflow-hidden bg-powder/60"
      >
        <div className="h-full w-1/2 animate-pulse rounded-r-full bg-gradient-to-r from-[#7B92C9] via-[#9388CB] to-[#A77BCA]" />
      </div>
      {showSlowPill && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full border border-silver bg-pearl/95 backdrop-blur-sm px-4 py-1.5 shadow-sm"
        >
          <span className="h-3.5 w-3.5 rounded-full border-2 border-[#7B92C9] border-t-[#A77BCA] animate-spin" />
          <span className="text-xs font-semibold bg-gradient-to-r from-[#7B92C9] to-[#A77BCA] bg-clip-text text-transparent">
            Loading page...
          </span>
        </div>
      )}
    </>
  );
}
