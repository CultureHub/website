import { act, fireEvent, render, screen } from "@testing-library/react";
import WatchExplorer from "@/components/Editorial/WatchExplorer";
import { makeVideo, watchVideos } from "../../fixtures/watch";
jest.mock("@/sanity/url", () => ({ urlFor: () => null }));
afterEach(() => jest.restoreAllMocks());
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
});
it("renders exactly one accessible selector per real video and selects/steps with synchronized metadata", () => {
  render(<WatchExplorer videos={watchVideos} />);
  expect(
    screen.getAllByRole("button", { name: /^Select video:/ }),
  ).toHaveLength(3);
  expect(
    screen.getByRole("heading", { name: "Chao Bing" }),
  ).toBeInTheDocument();
  expect(screen.getByText("0:35:19")).toBeInTheDocument();
  expect(document.querySelector("iframe")).toBeNull();
  fireEvent.click(
    screen.getByRole("button", { name: "Select video: Shared spaces" }),
  );
  expect(
    screen.getByRole("heading", { name: "Shared spaces" }),
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Next video" }));
  expect(
    screen.getByRole("heading", { name: "Chao Bing" }),
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Previous video" }));
  expect(
    screen.getByRole("heading", { name: "Shared spaces" }),
  ).toBeInTheDocument();
});
it("shuffles to another video without resuming automatic selection", () => {
  render(<WatchExplorer videos={watchVideos} />);
  fireEvent.click(
    screen.getByRole("button", { name: "Pause automatic selection" }),
  );
  const shuffle = screen.getByRole("button", { name: "Shuffle videos" });
  const random = jest.spyOn(Math, "random").mockReturnValue(0.99);
  fireEvent.click(shuffle);
  expect(
    screen.getByRole("heading", { name: "Shared spaces" }),
  ).toBeInTheDocument();
  random.mockReturnValue(0);
  fireEvent.click(shuffle);
  expect(
    screen.getByRole("heading", { name: "Chao Bing" }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "Resume automatic selection" }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(document.querySelector("iframe")).toBeNull();
});
it("mounts playback only on activation, freezes the chosen video, then tears it down", () => {
  const { rerender, unmount } = render(<WatchExplorer videos={watchVideos} />);
  fireEvent.click(screen.getByRole("button", { name: "Play Chao Bing" }));
  expect(screen.getByRole("dialog", { name: "Chao Bing" })).toBeInTheDocument();
  expect(document.querySelector("iframe")).toHaveAttribute(
    "src",
    "https://www.youtube-nocookie.com/embed/M7lc1UVf-VE?autoplay=1&playsinline=1&rel=0",
  );
  expect(document.body.style.overflow).toBe("hidden");
  rerender(<WatchExplorer videos={[watchVideos[1]]} />);
  expect(document.querySelector("iframe")).toHaveAttribute(
    "title",
    "Chao Bing",
  );
  fireEvent.click(screen.getByRole("button", { name: "Close video" }));
  expect(document.querySelector("iframe")).toBeNull();
  expect(document.body.style.overflow).toBe("");
  fireEvent.click(
    screen.getByRole("button", { name: "Play Remote performances" }),
  );
  unmount();
  expect(document.querySelector("iframe")).toBeNull();
  expect(document.body.style.overflow).toBe("");
});
it("dismisses through Escape/cancel and the backdrop", () => {
  render(<WatchExplorer videos={watchVideos} />);
  fireEvent.click(screen.getByRole("button", { name: "Play Chao Bing" }));
  fireEvent(
    screen.getByRole("dialog"),
    new Event("cancel", { bubbles: true, cancelable: true }),
  );
  expect(document.querySelector("iframe")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Play Chao Bing" }));
  fireEvent.click(screen.getByRole("dialog"), { clientX: -10, clientY: -10 });
  expect(document.querySelector("iframe")).toBeNull();
});
it("keeps the same frozen player when refreshed selections become empty", () => {
  const { rerender } = render(<WatchExplorer videos={watchVideos} />);
  fireEvent.click(screen.getByRole("button", { name: "Play Chao Bing" }));
  const player = document.querySelector("iframe");
  rerender(<WatchExplorer videos={[]} />);
  expect(screen.getByText("No videos available yet.")).toBeInTheDocument();
  expect(screen.getByRole("dialog", { name: "Chao Bing" })).toBeInTheDocument();
  expect(document.querySelector("iframe")).toBe(player);
  expect(document.body.style.overflow).toBe("hidden");
  rerender(<WatchExplorer videos={[watchVideos[1]]} />);
  expect(document.querySelector("iframe")).toBe(player);
  fireEvent.click(screen.getByRole("button", { name: "Close video" }));
  expect(document.querySelector("iframe")).toBeNull();
  expect(document.body.style.overflow).toBe("");
});
it("keeps zero/one-video pages honest without automatic-motion controls", () => {
  const { rerender } = render(<WatchExplorer videos={[]} />);
  expect(screen.getByText("No videos available yet.")).toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  rerender(<WatchExplorer videos={[makeVideo()]} />);
  expect(
    screen.getByRole("button", { name: "Play Chao Bing" }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Next video" }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Shuffle videos" }),
  ).not.toBeInTheDocument();
});

it("brings a keyboard-focused thumbnail under the playhead and supports a touch swipe", () => {
  render(<WatchExplorer videos={watchVideos} />);
  fireEvent.focus(
    screen.getByRole("button", { name: "Select video: Remote performances" }),
  );
  expect(
    screen.getByRole("heading", { name: "Remote performances" }),
  ).toBeInTheDocument();
  const strip = screen.getByLabelText("Video selection");
  const start = new MouseEvent("pointerdown", { bubbles: true, clientX: 300 });
  Object.defineProperty(start, "pointerType", { value: "touch" });
  const end = new MouseEvent("pointerup", { bubbles: true, clientX: 100 });
  Object.defineProperty(end, "pointerType", { value: "touch" });
  fireEvent(strip, start);
  fireEvent(strip, end);
  fireEvent.click(
    screen.getByRole("button", { name: "Select video: Chao Bing" }),
  );
  expect(
    screen.getByRole("heading", { name: "Shared spaces" }),
  ).toBeInTheDocument();
});

it.each(["strip", "play", "preview"])(
  "pauses only the %s hover target, not surrounding metadata, and preserves user pause",
  (target) => {
    const frames = new Map<number, FrameRequestCallback>();
    let frameId = 0;
    jest.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      frames.set(++frameId, cb);
      return frameId;
    });
    jest.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
      frames.delete(id);
    });
    const tick = (now: number) =>
      act(() => {
        const callbacks = [...frames.values()];
        frames.clear();
        callbacks.forEach((cb) => cb(now));
      });
    render(<WatchExplorer videos={watchVideos} />);
    const position = () =>
      Number(
        document.querySelector<HTMLElement>("[data-watch-position]")!.dataset
          .watchPosition,
      );
    const description = screen.getByText(watchVideos[0].description);
    fireEvent.mouseEnter(description);
    tick(0);
    tick(3000);
    expect(position()).toBe(0.5);
    fireEvent.mouseLeave(description);
    const area =
      target === "strip"
        ? screen.getByLabelText("Video selection")
        : screen.getByRole("button", {
            name:
              target === "play" ? "Play Chao Bing" : "Open video: Chao Bing",
          });
    fireEvent.mouseEnter(area);
    tick(6000);
    tick(9000);
    expect(position()).toBe(0.5);
    fireEvent.mouseLeave(area);
    tick(12000);
    tick(15000);
    expect(position()).toBe(1);
    fireEvent.click(
      screen.getByRole("button", { name: "Pause automatic selection" }),
    );
    fireEvent.mouseEnter(area);
    fireEvent.mouseLeave(area);
    tick(18000);
    tick(21000);
    expect(position()).toBe(1);
    expect(
      screen.getByRole("button", { name: "Resume automatic selection" }),
    ).toBeInTheDocument();
  },
);
