import { act, renderHook } from "@testing-library/react";
import { useWatchProgress } from "@/components/Editorial/useWatchProgress";
let frames: Map<number, FrameRequestCallback>, id: number, reduced: boolean;
function tick(time: number) {
  act(() => {
    const jobs = [...frames.values()];
    frames.clear();
    jobs.forEach((job) => job(time));
  });
}
beforeEach(() => {
  frames = new Map();
  id = 0;
  reduced = false;
  window.requestAnimationFrame = jest.fn((cb) => {
    frames.set(++id, cb);
    return id;
  });
  window.cancelAnimationFrame = jest.fn((n) => {
    frames.delete(n);
  });
  window.matchMedia = jest.fn((q) => ({
    matches: reduced,
    media: q,
    onchange: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }));
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    value: "visible",
  });
});
it("uses the same phase for current ID, selection and resize/reorder", () => {
  const { result, rerender, unmount } = renderHook(
    ({ ids }) => useWatchProgress(ids),
    { initialProps: { ids: ["a", "b", "c"] } },
  );
  tick(0);
  tick(7500);
  expect(result.current.currentId).toBe("b");
  expect(result.current.position).toBe(1.25);
  act(() => window.dispatchEvent(new Event("resize")));
  expect(result.current.position).toBe(1.25);
  rerender({ ids: ["c", "a", "b"] });
  expect(result.current.currentId).toBe("b");
  expect(result.current.position).toBe(2.25);
  act(() => result.current.select(0));
  expect(result.current.currentId).toBe("c");
  expect(result.current.position).toBe(0);
  rerender({ ids: ["a"] });
  expect(result.current.currentId).toBe("a");
  expect(frames.size).toBe(0);
  unmount();
  expect(frames.size).toBe(0);
});
it("composes pause reasons without clearing an explicit user pause", () => {
  const { result } = renderHook(() => useWatchProgress(["a", "b"]));
  tick(0);
  tick(3000);
  act(() => {
    result.current.setPauseReason("hover", true);
    result.current.setPauseReason("modal", true);
  });
  expect(frames.size).toBe(0);
  act(() => result.current.setPauseReason("hover", false));
  expect(result.current.paused).toBe(true);
  act(() => result.current.toggleUserPause());
  act(() => result.current.setPauseReason("modal", false));
  expect(result.current.paused).toBe(true);
  act(() => result.current.toggleUserPause());
  tick(100000);
  expect(result.current.position).toBe(0.5);
  tick(103000);
  expect(result.current.currentId).toBe("b");
});
it("discards hidden time and starts reduced-motion users paused until explicit resume", () => {
  const { result, unmount } = renderHook(() => useWatchProgress(["a", "b"]));
  tick(0);
  tick(1000);
  act(() => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "hidden",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  expect(result.current.paused).toBe(true);
  act(() => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "visible",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  tick(900000);
  expect(result.current.position).toBeCloseTo(1 / 6);
  unmount();
  reduced = true;
  const other = renderHook(() => useWatchProgress(["a", "b"]));
  expect(other.result.current.paused).toBe(true);
  expect(frames.size).toBe(0);
  act(() => other.result.current.toggleUserPause());
  expect(other.result.current.paused).toBe(false);
});
