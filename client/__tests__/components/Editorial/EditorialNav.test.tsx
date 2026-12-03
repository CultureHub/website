import { act, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import EditorialHeader from "@/components/Editorial/EditorialHeader";
import { EditorialNavigationProvider } from "@/components/Editorial/EditorialNavigationProvider";

const nativeAnimate = HTMLElement.prototype.animate;
afterEach(() => {
  HTMLElement.prototype.animate = nativeAnimate;
});
beforeEach(() => {
  window.matchMedia = jest.fn().mockReturnValue({ matches: false });
});

it("settles on Read when Strict Mode replays a newly mounted route's animation effect", () => {
  window.matchMedia = jest.fn().mockReturnValue({ matches: false });
  const frames = new Map<number, FrameRequestCallback>();
  let frameId = 0;
  window.requestAnimationFrame = jest.fn((cb) => {
    frames.set(++frameId, cb);
    return frameId;
  });
  window.cancelAnimationFrame = jest.fn((id) => {
    frames.delete(id);
  });
  const page = (mode: "read" | "watch") => (
    <StrictMode>
      <EditorialNavigationProvider>
        <EditorialHeader key={mode} heading="Editorial" mode={mode} />
      </EditorialNavigationProvider>
    </StrictMode>
  );
  const { rerender } = render(page("watch"));
  rerender(page("read"));
  act(() => {
    [...frames.values()].forEach((cb) => cb(0));
    frames.clear();
  });
  expect(screen.getByRole("link", { name: "Read" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(document.querySelector("[data-editorial-track]")).toHaveStyle({
    transform: "translateX(0px)",
  });
  expect(document.querySelector("[data-editorial-track]")).toHaveAttribute(
    "data-visual-mode",
    "read",
  );
});

it("provides exactly two native Read/Watch links with the current mode marked", () => {
  render(<EditorialHeader heading="Editorial" mode="read" />);
  expect(
    screen.getByRole("heading", { name: "Editorial", level: 1 }),
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Read" })).toHaveAttribute(
    "href",
    "/read",
  );
  expect(screen.getByRole("link", { name: "Read" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(screen.getByRole("link", { name: "Watch" })).toHaveAttribute(
    "href",
    "/watch",
  );
  expect(screen.getAllByRole("link")).toHaveLength(2);
});

it("animates the 116px track in both directions using persistent history, without intercepting modifier clicks", () => {
  const cancel = jest.fn();
  const animate = jest.fn().mockReturnValue({ cancel });
  HTMLElement.prototype.animate = animate;
  const { rerender } = render(
    <EditorialNavigationProvider>
      <EditorialHeader heading="Editorial" mode="read" />
    </EditorialNavigationProvider>,
  );
  rerender(
    <EditorialNavigationProvider>
      <EditorialHeader heading="Editorial" mode="watch" />
    </EditorialNavigationProvider>,
  );
  const track = document.querySelector("[data-editorial-track]") as HTMLElement;
  expect(track.style.transform).toBe("translateX(-116px)");
  expect(animate).toHaveBeenLastCalledWith(
    [{ transform: "translateX(0px)" }, { transform: "translateX(-116px)" }],
    { duration: 300, easing: "ease-in-out" },
  );
  rerender(
    <EditorialNavigationProvider>
      <EditorialHeader heading="Editorial" mode="read" />
    </EditorialNavigationProvider>,
  );
  expect(track.style.transform).toBe("translateX(0px)");
  expect(animate).toHaveBeenLastCalledWith(
    [{ transform: "translateX(-116px)" }, { transform: "translateX(0px)" }],
    { duration: 300, easing: "ease-in-out" },
  );
  expect(cancel).toHaveBeenCalledTimes(1);
  const event = new MouseEvent("click", {
    bubbles: true,
    cancelable: true,
    ctrlKey: true,
  });
  screen.getByRole("link", { name: "Watch" }).dispatchEvent(event);
  expect(event.defaultPrevented).toBe(false);
});

it("restarts route animations on Strict Mode replay and leaves the final route correct if interrupted", () => {
  const cancellations: jest.Mock[] = [];
  const animate = jest.fn().mockImplementation(() => {
    const cancel = jest.fn();
    cancellations.push(cancel);
    return { cancel };
  });
  HTMLElement.prototype.animate = animate;
  const page = (mode: "read" | "watch") => (
    <StrictMode>
      <EditorialNavigationProvider>
        <EditorialHeader key={mode} heading="Editorial" mode={mode} />
      </EditorialNavigationProvider>
    </StrictMode>
  );
  const { rerender } = render(page("read"));
  expect(animate).not.toHaveBeenCalled();
  rerender(page("watch"));
  expect(animate).toHaveBeenCalledTimes(2);
  expect(cancellations[0]).toHaveBeenCalledTimes(1);
  rerender(page("read"));
  expect(animate).toHaveBeenLastCalledWith(
    [{ transform: "translateX(-116px)" }, { transform: "translateX(0px)" }],
    { duration: 300, easing: "ease-in-out" },
  );
  expect(document.querySelector("[data-editorial-track]")).toHaveStyle({
    transform: "translateX(0px)",
  });
  expect(document.querySelector("[data-editorial-track]")).toHaveAttribute(
    "data-visual-mode",
    "read",
  );
});

it("enters Watch directly without a fabricated previous state and disables motion when requested", () => {
  const animate = jest.fn();
  HTMLElement.prototype.animate = animate;
  window.matchMedia = jest.fn((q) => ({
    matches: true,
    media: q,
    onchange: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }));
  const { rerender } = render(
    <EditorialNavigationProvider>
      <EditorialHeader heading="Editorial" mode="watch" />
    </EditorialNavigationProvider>,
  );
  expect(
    (document.querySelector("[data-editorial-track]") as HTMLElement).style
      .transform,
  ).toBe("translateX(-116px)");
  rerender(
    <EditorialNavigationProvider>
      <EditorialHeader heading="Editorial" mode="read" />
    </EditorialNavigationProvider>,
  );
  expect(
    (document.querySelector("[data-editorial-track]") as HTMLElement).style
      .transform,
  ).toBe("translateX(0px)");
  expect(animate).not.toHaveBeenCalled();
});
