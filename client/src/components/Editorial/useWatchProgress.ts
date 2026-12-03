"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import {
  advanceWatchProgress,
  reconcileWatchProgress,
  watchSelection,
} from "@/util/watch-progress";

const reducedSnapshot = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const hiddenSnapshot = () =>
  typeof document !== "undefined" && document.visibilityState === "hidden";
const serverSnapshot = () => false;
function subscribeReduced(notify: () => void) {
  const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  media?.addEventListener("change", notify);
  return () => media?.removeEventListener("change", notify);
}
function subscribeHidden(notify: () => void) {
  document.addEventListener("visibilitychange", notify);
  return () => document.removeEventListener("visibilitychange", notify);
}
type PauseReason = "hover" | "focus" | "modal";

export function useWatchProgress(ids: readonly string[]) {
  const key = ids.join("\0");
  const [clock, setClock] = useState(() => ({
    ids: [...ids],
    key,
    position: 0,
  }));
  let position = clock.position;
  if (clock.key !== key) {
    position = reconcileWatchProgress(clock.ids, ids, clock.position);
    setClock({ ids: [...ids], key, position });
  }
  const [intent, setIntent] = useState<"play" | "pause" | null>(null);
  const [reasons, setReasons] = useState<Partial<Record<PauseReason, boolean>>>(
    {},
  );
  const reduced = useSyncExternalStore(
    subscribeReduced,
    reducedSnapshot,
    serverSnapshot,
  );
  const hidden = useSyncExternalStore(
    subscribeHidden,
    hiddenSnapshot,
    serverSnapshot,
  );
  const userPaused = intent === "pause" || (reduced && intent !== "play");
  const paused = userPaused || hidden || Object.values(reasons).some(Boolean);
  const count = ids.length;
  useEffect(() => {
    if (paused || count < 2) return;
    let previous: number | null = null;
    let frame = 0;
    const tick = (now: number) => {
      if (document.visibilityState === "hidden") previous = null;
      else {
        if (previous !== null) {
          const delta = now - previous;
          setClock((value) => ({
            ...value,
            position: advanceWatchProgress(value.position, delta, count),
          }));
        }
        previous = now;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paused, count, key]);
  const setPauseReason = useCallback(
    (reason: PauseReason, value: boolean) =>
      setReasons((previous) =>
        previous[reason] === value
          ? previous
          : { ...previous, [reason]: value },
      ),
    [],
  );
  const select = useCallback(
    (index: number) => {
      if (!Number.isInteger(index) || count === 0) return;
      setClock((value) => ({
        ...value,
        position: ((index % count) + count) % count,
      }));
    },
    [count],
  );
  const selectedIndex = watchSelection(position, count);
  return {
    position,
    selectedIndex,
    currentId: ids[selectedIndex] ?? null,
    paused,
    userPaused,
    reduced,
    setPauseReason,
    select,
    step: (delta: number) => select(selectedIndex + delta),
    toggleUserPause: () => setIntent(userPaused ? "play" : "pause"),
  };
}
