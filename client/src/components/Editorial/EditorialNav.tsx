"use client";
import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import type { EditorialMode } from "@/sanity/editorial-types";
import { useEditorialNavigationHistory } from "./EditorialNavigationProvider";
import styles from "./editorial.module.css";

export default function EditorialNav({ mode }: { mode: EditorialMode }) {
  const ref = useRef<HTMLDivElement>(null);
  const history = useEditorialNavigationHistory();
  const offset = (value: EditorialMode) =>
    `translateX(${value === "watch" ? -116 : 0}px)`;
  useLayoutEffect(() => {
    const previous = history?.read();
    history?.record(mode);
    const node = ref.current;
    if (
      !node ||
      !previous ||
      previous === mode ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      return;
    node.style.transition = "none";
    node.style.transform = offset(previous);
    node.dataset.visualMode = previous;
    node.getBoundingClientRect();
    const frame = requestAnimationFrame(() => {
      node.style.transition = "";
      node.style.transform = offset(mode);
      node.dataset.visualMode = mode;
    });
    return () => cancelAnimationFrame(frame);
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
