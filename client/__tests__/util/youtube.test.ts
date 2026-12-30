import {
  youtubeEmbedUrl,
  youtubeThumbnailUrls,
  formatVideoDuration,
} from "@/util/youtube";

it("only builds allowlisted media URLs from an exact YouTube ID", () => {
  expect(youtubeEmbedUrl("M7lc1UVf-VE")).toBe(
    "https://www.youtube-nocookie.com/embed/M7lc1UVf-VE?autoplay=1&playsinline=1&rel=0",
  );
  expect(youtubeThumbnailUrls("M7lc1UVf-VE")).toEqual([
    "https://i.ytimg.com/vi/M7lc1UVf-VE/hqdefault.jpg",
    "https://i.ytimg.com/vi/M7lc1UVf-VE/mqdefault.jpg",
  ]);
  for (const id of ["../../evil", "https://evil.test", "M7lc1UVf-VE?x"]) {
    expect(youtubeEmbedUrl(id)).toBeNull();
    expect(youtubeThumbnailUrls(id)).toEqual([]);
  }
});
it("formats only known finite integer durations in the designed h:mm:ss form", () => {
  expect(formatVideoDuration(2119)).toBe("0:35:19");
  expect(formatVideoDuration(3661)).toBe("1:01:01");
  expect(formatVideoDuration(0)).toBe("0:00:00");
  for (const n of [null, -1, 1.5, Infinity, NaN])
    expect(formatVideoDuration(n)).toBeNull();
});
