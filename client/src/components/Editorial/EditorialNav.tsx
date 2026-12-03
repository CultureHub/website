"use client";
import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import type { EditorialMode } from "@/sanity/editorial-types";
import { useEditorialNavigationHistory } from "./EditorialNavigationProvider";
import styles from "./editorial.module.css";

export default function EditorialNav({ mode }: { mode: EditorialMode }) {
  const ref = useRef<HTMLDivElement>(null);
  const transition = useRef<{
    to: EditorialMode;
    from: EditorialMode | null;
  } | null>(null);
  const history = useEditorialNavigationHistory();
  const offset = (value: EditorialMode) =>
    `translateX(${value === "watch" ? -116 : 0}px)`;
  useLayoutEffect(() => {
    // Retain the source through Strict Mode setup/cleanup replay. The route's
    // declarative transform stays authoritative; cancellation cannot strand it.
    const previous =
      transition.current?.to === mode
        ? transition.current.from
        : (history?.read() ?? null);
    transition.current = { to: mode, from: previous };
    history?.record(mode);
    const node = ref.current;
    if (
      !node ||
      !node.animate ||
      !previous ||
      previous === mode ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const animation = node.animate(
      [{ transform: offset(previous) }, { transform: offset(mode) }],
      { duration: 300, easing: "ease-in-out" },
    );
    return () => animation.cancel();
  }, [mode, history]);
  return (
    <nav
      aria-label="Editorial"
      className={styles.editorialNav}
      data-mode={mode}
    >
      <div
        ref={ref}
        data-editorial-track
        data-visual-mode={mode}
        className={styles.navTrack}
        aria-hidden="true"
        style={{ transform: offset(mode) }}
      >
        <span className={styles.readCell}>Read</span>
        <span className={styles.watchCell}>Watch</span>
        <span className={styles.outlineCell}>Read</span>
        <span>Watch</span>
      </div>
      <Link
        href="/read"
        aria-current={mode === "read" ? "page" : undefined}
        className={styles.readLink}
      >
        <span className="sr-only">Read</span>
      </Link>
      <Link
        href="/watch"
        aria-current={mode === "watch" ? "page" : undefined}
        className={styles.watchLink}
      >
        <span className="sr-only">Watch</span>
      </Link>
    </nav>
  );
}
