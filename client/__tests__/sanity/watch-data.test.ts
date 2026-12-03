import { getWatchData } from "@/sanity/editorial-data";
import { client } from "@/sanity/client";
jest.mock("@/sanity/client", () => ({ client: { fetch: jest.fn() } }));
jest.mock("next-sanity", () => ({ defineQuery: (q: string) => q }));
const fetch = client.fetch as unknown as jest.Mock;
const video = (id: string) => ({
  _id: id,
  title: `Video ${id}`,
  youtubeId: "M7lc1UVf-VE",
  description: null,
  durationSeconds: null,
  thumbnail: null,
});
beforeEach(() => fetch.mockReset());
it("uses only valid published selected references in their curated order", async () => {
  fetch.mockResolvedValue({
    heading: "Editorial",
    videos: [
      video("b"),
      null,
      video("a"),
      video("b"),
      video("drafts.c"),
      { ...video("bad"), youtubeId: "url" },
      { ...video("blank"), title: " " },
    ],
  });
  const data = await getWatchData();
  expect(data.videos.map((v) => v._id)).toEqual(["b", "a"]);
  expect(data.videos[0].description).toBe("");
  expect(fetch.mock.calls[0][2]).toMatchObject({
    perspective: "published",
    next: { revalidate: 30 },
  });
  expect(fetch.mock.calls[0][0]).toContain("videos[]->");
});
it("returns an honest empty state without a singleton", async () => {
  fetch.mockResolvedValue(null);
  expect(await getWatchData()).toEqual({ heading: "Editorial", videos: [] });
});
