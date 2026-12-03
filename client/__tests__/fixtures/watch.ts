import type { VideoItem } from "@/sanity/editorial-types";
export const makeVideo = (overrides: Partial<VideoItem> = {}): VideoItem => ({
  _id: "a",
  title: "Chao Bing",
  youtubeId: "M7lc1UVf-VE",
  description:
    "A live reading, performance and un-launch party by CultureHub Resident Artist Jackie Liu.",
  durationSeconds: 2119,
  thumbnail: null,
  ...overrides,
});
export const watchVideos = [
  makeVideo(),
  makeVideo({
    _id: "b",
    title: "Remote performances",
    youtubeId: "aqz-KE-bpKQ",
  }),
  makeVideo({ _id: "c", title: "Shared spaces", youtubeId: "ScMzIvxBSi4" }),
];
