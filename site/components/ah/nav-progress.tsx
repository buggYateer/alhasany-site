"use client";

/**
 * Thin gold loading bar at the very top: runs while a page opens (links, the logo, a refresh)
 * and fills up when the new page is shown. Other components can start it with NAV_START.
 */
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export const NAV_START = "ah:nav-start";
export const NAV_DONE = "ah:nav-done";
export const navStart = () => dispatchEvent(new Event(NAV_START));

export function NavProgress() {
  // "boot" on first paint so a browser refresh shows the bar too
  const [phase, setPhase] = useState<"boot" | "run" | "done" | "idle">("boot");
  const path = usePathname();
  const first = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const done = () => {
    setPhase((p) => (p === "idle" ? p : "done"));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPhase("idle"), 550);
  };

  // hydrated → the first page is ready
  useEffect(() => {
    const t = setTimeout(done, 120);
    return () => clearTimeout(t);
  }, []);

  // the new page is on screen
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    done();
  }, [path]);

  useEffect(() => {
    const start = () => {
      clearTimeout(timer.current);
      setPhase("run");
      // never hang if the page did not change (same link, cancelled navigation)
      timer.current = setTimeout(done, 8000);
    };
    const onClick = (e: MouseEvent) => {
      // capture phase: runs before <Link> cancels the click to navigate on its own
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || !a.href || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin) return;
      if (u.pathname === location.pathname && u.search === location.search) return; // same page / #hash
      start();
    };
    addEventListener(NAV_START, start);
    addEventListener(NAV_DONE, done);
    document.addEventListener("click", onClick, true);
    return () => {
      removeEventListener(NAV_START, start);
      removeEventListener(NAV_DONE, done);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  return (
    <div className={`nav-prog ${phase}`} aria-hidden="true">
      <i />
    </div>
  );
}
