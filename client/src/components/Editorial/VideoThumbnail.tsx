"use client";
import { useState } from "react";
import Image from "next/image";
import type { VideoItem } from "@/sanity/editorial-types";
import { urlFor } from "@/sanity/url";
import { youtubeThumbnailUrls } from "@/util/youtube";
import styles from "./watch.module.css";

function ThumbnailImage({
  video,
  sources,
  decorative,
  sizes,
}: {
  video: VideoItem;
  sources: string[];
  decorative: boolean;
  sizes: string;
}) {
  const [index, setIndex] = useState(0);
  const src = sources[index];
  const advance = () => setIndex((n) => n + 1);
  if (!src)
    return (
      <span
        className={styles.thumbnailFallback}
        role={decorative ? undefined : "img"}
        aria-hidden={decorative || undefined}
        aria-label={
          decorative ? undefined : `Thumbnail unavailable for ${video.title}`
        }
      />
    );
  const hotspot = video.thumbnail?.hotspot;
  return (
    <Image
      src={src}
      fill
      sizes={sizes}
      alt={
        decorative ? "" : video.thumbnail?.alt || `Thumbnail for ${video.title}`
      }
      className={styles.thumbnailImage}
      style={
        hotspot
          ? {
              objectPosition: `${(hotspot.x ?? 0.5) * 100}% ${(hotspot.y ?? 0.5) * 100}%`,
            }
          : undefined
      }
      onError={advance}
      onLoad={(event) => {
        if (
          src.startsWith("https://i.ytimg.com/") &&
          event.currentTarget.naturalWidth <= 120
        )
          advance();
      }}
    />
  );
}
export default function VideoThumbnail({
  video,
  decorative = false,
  sizes = "100vw",
}: {
  video: VideoItem;
  decorative?: boolean;
  sizes?: string;
}) {
  let upload: string | undefined;
  if (video.thumbnail) {
    try {
      upload = urlFor(video.thumbnail)?.width(1600).auto("format").url();
    } catch {
      /* Malformed legacy asset: use the safe YouTube fallback. */
    }
  }
  const sources = [
    ...(upload ? [upload] : []),
    ...youtubeThumbnailUrls(video.youtubeId),
  ];
  return (
    <ThumbnailImage
      key={sources.join("|")}
      video={video}
      sources={sources}
      decorative={decorative}
      sizes={sizes}
    />
  );
}
