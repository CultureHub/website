import {
  advanceWatchProgress,
  watchSelection,
  watchTrackOffset,
  reconcileWatchProgress,
} from "@/util/watch-progress";
it("moves exactly one pitch per six seconds and switches at the playhead boundary", () => {
  expect(advanceWatchProgress(0, 3000, 3)).toBe(0.5);
  expect(advanceWatchProgress(0.5, 3000, 3)).toBe(1);
  expect(watchSelection(0.9999, 3)).toBe(0);
  expect(watchSelection(1, 3)).toBe(1);
  expect(watchTrackOffset(1, 248, 102)).toBe(-146);
  expect(248 + watchTrackOffset(1, 248, 102)).toBe(102);
  expect(advanceWatchProgress(2.5, 3000, 3)).toBe(0);
});
it("guards absent/single items and invalid elapsed time", () => {
  expect(advanceWatchProgress(0, 6000, 0)).toBe(0);
  expect(advanceWatchProgress(0, 6000, 1)).toBe(0);
  expect(advanceWatchProgress(0.5, -100, 3)).toBe(0.5);
  expect(advanceWatchProgress(NaN, Infinity, 3)).toBe(0);
  expect(watchSelection(-1, 3)).toBe(2);
});
it("preserves selected ID and fractional phase on reorder and chooses a valid replacement when removed", () => {
  expect(reconcileWatchProgress(["a", "b", "c"], ["c", "a", "b"], 1.25)).toBe(
    2.25,
  );
  expect(reconcileWatchProgress(["a", "b", "c"], ["a", "c"], 1.25)).toBe(0);
  expect(watchTrackOffset(0.5, 200, 102)).toBe(2);
});
