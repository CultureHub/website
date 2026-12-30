import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { EducationSlideshow } from "@/components/Education/EducationSlideshow";
const slides = (label: string) =>
  [1, 2].map((n) => ({
    _key: `${n}`,
    caption: `${label} ${n}`,
    image: { alt: "", credits: null, asset: null, crop: null, hotspot: null },
  }));
const tick = () => act(() => jest.advanceTimersByTime(5000));
let reduced = false;
beforeEach(() => {
  jest.useFakeTimers();
  reduced = false;
  window.matchMedia = jest.fn().mockImplementation(() => ({
    matches: reduced,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));
});
afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});
it("keeps explicit pause through temporary pauses and advances the other deck", () => {
  render(
    <>
      <EducationSlideshow label="CoLab" slides={slides("Course")} />
      <EducationSlideshow label="Workshops" slides={slides("Workshop")} />
    </>,
  );
  const region = screen.getByRole("region", { name: "CoLab" });
  const a = within(region);
  fireEvent.click(a.getByRole("button", { name: "Pause slideshow" }));
  fireEvent.mouseEnter(region);
  fireEvent.mouseLeave(region);
  fireEvent.focus(a.getByRole("button", { name: "Slide 1" }));
  fireEvent.blur(a.getByRole("button", { name: "Slide 1" }));
  const hidden = jest.spyOn(document, "hidden", "get").mockReturnValue(true);
  fireEvent(document, new Event("visibilitychange"));
  tick();
  expect(screen.getByText("Workshop 1")).toBeVisible();
  hidden.mockReturnValue(false);
  fireEvent(document, new Event("visibilitychange"));
  tick();
  expect(a.getByText("Course 1")).toBeVisible();
  expect(screen.getByText("Workshop 2")).toBeVisible();
  fireEvent.click(a.getByRole("button", { name: "Play slideshow" }));
  tick();
  expect(screen.getByText("Course 2")).toBeVisible();
  expect(screen.getByText("Workshop 1")).toBeVisible();
});
it("starts paused for reduced motion but accepts navigation and swipe", () => {
  reduced = true;
  const { unmount } = render(
    <EducationSlideshow label="Gallery" slides={slides("Photo")} />,
  );
  tick();
  expect(screen.getByText("Photo 1")).toBeVisible();
  const button = screen.getByRole("button", { name: "Slide 2" });
  fireEvent.click(button);
  expect(button).toHaveAttribute("aria-current", "true");
  const region = screen.getByRole("region");
  fireEvent.touchStart(region, { touches: [{ clientX: 100, clientY: 0 }] });
  fireEvent.touchEnd(region, { changedTouches: [{ clientX: 10, clientY: 2 }] });
  expect(screen.getByText("Photo 1")).toBeVisible();
  unmount();
  expect(jest.getTimerCount()).toBe(0);
});
it("hides empty decks and omits controls on a still", () => {
  const { rerender } = render(<EducationSlideshow label="Still" slides={[]} />);
  expect(screen.queryByRole("region")).toBeNull();
  rerender(
    <EducationSlideshow label="Still" slides={slides("Only").slice(0, 1)} />,
  );
  expect(screen.getByText("Only 1")).toBeVisible();
  expect(screen.queryByRole("button")).toBeNull();
});
