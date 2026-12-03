import { isYoutubeId } from "../../../shared/editorial/content";
export function youtubeEmbedUrl(id: string): string | null {
  return isYoutubeId(id)
    ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`
    : null;
}
export function youtubeThumbnailUrls(id: string): string[] {
  return isYoutubeId(id)
    ? ["hqdefault", "mqdefault"].map(
        (size) => `https://i.ytimg.com/vi/${id}/${size}.jpg`,
      )
    : [];
}
export function formatVideoDuration(seconds: number | null): string | null {
  if (seconds === null || !Number.isInteger(seconds) || seconds < 0)
    return null;
  return `${Math.floor(seconds / 3600)}:${String(Math.floor(seconds / 60) % 60).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}
