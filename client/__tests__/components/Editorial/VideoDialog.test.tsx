import { StrictMode } from "react";
import { act, render, screen } from "@testing-library/react";
import VideoDialog from "@/components/Editorial/VideoDialog";
import { makeVideo } from "../../fixtures/watch";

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
