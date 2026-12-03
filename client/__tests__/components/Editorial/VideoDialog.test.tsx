import { StrictMode } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import VideoDialog from "@/components/Editorial/VideoDialog";
import { makeVideo } from "../../fixtures/watch";

it("keeps the video title, external fallback and exit together above the native player", () => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  const onClose = jest.fn();
  render(<VideoDialog video={makeVideo()} onClose={onClose} />);
  const dialog = screen.getByRole("dialog", { name: "Chao Bing" });
  const heading = within(dialog).getByRole("heading", { name: "Chao Bing" });
  expect(
    within(heading).getByRole("link", { name: "Chao Bing" }),
  ).toHaveAttribute("href", "https://www.youtube.com/watch?v=M7lc1UVf-VE");
  expect(within(dialog).getAllByRole("link")).toHaveLength(1);
  expect(dialog.querySelector("iframe")).toHaveAttribute("title", "Chao Bing");
  fireEvent.click(within(dialog).getByRole("button", { name: "Close video" }));
  expect(onClose).toHaveBeenCalledTimes(1);
});

it("ignores a queued cleanup close after the dialog has reopened in Strict Mode", async () => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    queueMicrotask(() => this.dispatchEvent(new Event("close")));
  };
  const onClose = jest.fn();
  render(
    <StrictMode>
      <VideoDialog video={makeVideo()} onClose={onClose} />
    </StrictMode>,
  );
  await act(async () => {});
  expect(screen.getByRole("dialog")).toHaveAttribute("open");
  expect(onClose).not.toHaveBeenCalled();
  act(() => {
    (screen.getByRole("dialog") as HTMLDialogElement).close();
  });
  await act(async () => {});
  expect(onClose).toHaveBeenCalledTimes(1);
});
