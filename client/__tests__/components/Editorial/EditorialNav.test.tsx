import { act, render, screen } from "@testing-library/react";
import EditorialHeader from "@/components/Editorial/EditorialHeader";
import { EditorialNavigationProvider } from "@/components/Editorial/EditorialNavigationProvider";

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
  const frames: FrameRequestCallback[] = [];
  window.requestAnimationFrame = jest.fn((cb) => {
    frames.push(cb);
    return frames.length;
  });
  window.cancelAnimationFrame = jest.fn();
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
  expect(track.style.transform).toBe("translateX(0px)");
  act(() => {
    frames.splice(0).forEach((cb) => cb(0));
  });
  expect(track.style.transform).toBe("translateX(-116px)");
  rerender(
    <EditorialNavigationProvider>
      <EditorialHeader heading="Editorial" mode="read" />
    </EditorialNavigationProvider>,
  );
  expect(track.style.transform).toBe("translateX(-116px)");
  act(() => {
    frames.splice(0).forEach((cb) => cb(0));
  });
  expect(track.style.transform).toBe("translateX(0px)");
  const event = new MouseEvent("click", {
    bubbles: true,
    cancelable: true,
    ctrlKey: true,
  });
  screen.getByRole("link", { name: "Watch" }).dispatchEvent(event);
  expect(event.defaultPrevented).toBe(false);
});

it("enters Watch directly without a fabricated previous state and disables motion when requested", () => {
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
});
