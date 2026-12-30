import { render, screen } from "@testing-library/react";
import WatchPage, { metadata } from "@/app/watch/page";
import { getWatchData } from "@/sanity/editorial-data";
import { watchVideos } from "../../fixtures/watch";
jest.mock("@/sanity/editorial-data", () => ({ getWatchData: jest.fn() }));
jest.mock("@/sanity/url", () => ({ urlFor: () => null }));
it("renders the selected Watch videos without a player or duplicate global footer", async () => {
  jest
    .mocked(getWatchData)
    .mockResolvedValue({ heading: "Editorial", videos: watchVideos });
  render(await WatchPage());
  expect(metadata.title).toBe("Watch | CultureHub");
  expect(
    screen.getByRole("heading", { level: 1, name: "Editorial" }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("heading", { name: "Chao Bing" }),
  ).toBeInTheDocument();
  expect(
    screen.getAllByRole("button", { name: /^Select video:/ }),
  ).toHaveLength(3);
  expect(document.querySelector("iframe")).toBeNull();
  expect(screen.queryByRole("contentinfo")).not.toBeInTheDocument();
});
it("does not invent videos when none are published", async () => {
  jest
    .mocked(getWatchData)
    .mockResolvedValue({ heading: "Editorial", videos: [] });
  render(await WatchPage());
  expect(screen.getByText("No videos available yet.")).toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
