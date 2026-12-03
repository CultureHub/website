const INTERVAL = 6000;
function normalize(position: number, count: number): number {
  if (count < 1 || !Number.isFinite(position)) return 0;
  return ((position % count) + count) % count;
}
export function advanceWatchProgress(
  position: number,
  deltaMs: number,
  count: number,
): number {
  if (count < 2) return 0;
  return normalize(
    normalize(position, count) +
      (Number.isFinite(deltaMs) && deltaMs > 0 ? deltaMs / INTERVAL : 0),
    count,
  );
}
export function watchSelection(position: number, count: number): number {
  return Math.floor(normalize(position, count));
}
export function watchTrackOffset(
  position: number,
  pitch: number,
  playheadX: number,
): number {
  return playheadX - position * pitch;
}
export function reconcileWatchProgress(
  previousIds: readonly string[],
  ids: readonly string[],
  position: number,
): number {
  if (ids.length < 2) return 0;
  const previous = previousIds[watchSelection(position, previousIds.length)];
  const index = ids.indexOf(previous);
  return index < 0
    ? 0
    : index +
        (Number.isFinite(position)
          ? normalize(position, previousIds.length) % 1
          : 0);
}
