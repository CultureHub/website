"use client";
import { useEffect, useRef, useState } from "react";
import type { VideoItem } from "@/sanity/editorial-types";
import { formatVideoDuration } from "@/util/youtube";
import { watchTrackOffset } from "@/util/watch-progress";
import { useWatchProgress } from "./useWatchProgress";
import VideoThumbnail from "./VideoThumbnail";
import VideoDialog from "./VideoDialog";
import styles from "./watch.module.css";

export default function WatchExplorer({ videos }: { videos: VideoItem[] }) {
  const clock = useWatchProgress(videos.map((v) => v._id));
  const strip = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  const swipe = useRef<number | null>(null);
  const didSwipe = useRef(false);
  const [geometry, setGeometry] = useState({ width: 1440, pitch: 248 });
  const [playing, setPlaying] = useState<VideoItem | null>(null);
  const count = videos.length;
  useEffect(() => {
    const node = strip.current;
    if (!node) return;
    const measure = () => {
      const width = node.clientWidth || window.innerWidth;
      const pitch = first.current?.getBoundingClientRect().width || 248;
      setGeometry((previous) =>
        previous.width === width && previous.pitch === pitch
          ? previous
          : { width, pitch },
      );
    };
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(measure)
        : null;
    observer?.observe(node);
    window.addEventListener("resize", measure);
    measure();
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [count]);
  const video = videos[clock.selectedIndex];
  const copies =
    count > 1 ? Math.ceil(geometry.width / (count * geometry.pitch)) + 3 : 1;
  const offset =
    watchTrackOffset(clock.position, geometry.pitch, 102) -
    (count > 1 ? count * geometry.pitch : 0);
  const play = () => {
    if (!video) return;
    setPlaying({ ...video });
    clock.setPauseReason("modal", true);
  };
  const close = () => {
    setPlaying(null);
    clock.setPauseReason("modal", false);
  };
  const duration = formatVideoDuration(video?.durationSeconds ?? null);
  return (
    <section
      className={styles.explorer}
      aria-label="Watch videos"
      onFocusCapture={() => clock.setPauseReason("focus", true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          clock.setPauseReason("focus", false);
      }}
    >
      {video ? (
        <>
          <div
            ref={strip}
            className={styles.strip}
            aria-label="Video selection"
            onMouseEnter={() => clock.setPauseReason("hover", true)}
            onMouseLeave={() => clock.setPauseReason("hover", false)}
            onClickCapture={(event) => {
              if (didSwipe.current) {
                event.preventDefault();
                event.stopPropagation();
                didSwipe.current = false;
              }
            }}
            onClick={(event) => {
              if (!(event.target instanceof Element)) return;
              const item =
                event.target.closest<HTMLElement>("[data-video-index]");
              if (item && strip.current?.contains(item))
                clock.select(Number(item.dataset.videoIndex));
            }}
            onPointerDown={(event) => {
              didSwipe.current = false;
              if (event.pointerType === "touch") swipe.current = event.clientX;
            }}
            onPointerUp={(event) => {
              if (swipe.current === null) return;
              const delta = event.clientX - swipe.current;
              swipe.current = null;
              if (Math.abs(delta) > 40) {
                didSwipe.current = true;
                clock.step(delta < 0 ? 1 : -1);
              }
            }}
            onPointerCancel={() => {
              swipe.current = null;
            }}
          >
            <div
              className={styles.track}
              style={{ transform: `translate3d(${offset}px,0,0)` }}
              data-watch-position={clock.position}
            >
              {Array.from({ length: copies }, (_, copy) =>
                videos.map((item, index) => {
                  const accessible = copy === (count > 1 ? 1 : 0);
                  if (!accessible)
                    return (
                      <div
                        key={`${copy}:${item._id}`}
                        aria-hidden="true"
                        data-video-index={index}
                        className={styles.thumbnailButton}
                        data-selected={index === clock.selectedIndex}
                      >
                        <VideoThumbnail video={item} decorative sizes="248px" />
                        {index !== clock.selectedIndex && (
                          <span className={styles.thumbnailTint} />
                        )}
                      </div>
                    );
                  return (
                    <button
                      key={`${copy}:${item._id}`}
                      ref={accessible && index === 0 ? first : undefined}
                      type="button"
                      className={styles.thumbnailButton}
                      aria-label={`Select video: ${item.title}`}
                      aria-hidden={!accessible || undefined}
                      tabIndex={accessible ? 0 : -1}
                      aria-pressed={
                        accessible ? index === clock.selectedIndex : undefined
                      }
                      data-selected={index === clock.selectedIndex}
                      onFocus={() => clock.select(index)}
                      onClick={() => clock.select(index)}
                    >
                      <VideoThumbnail video={item} decorative sizes="248px" />
                      {index !== clock.selectedIndex && (
                        <span className={styles.thumbnailTint} />
                      )}
                    </button>
                  );
                }),
              )}
            </div>
            <span className={styles.playhead} aria-hidden="true" />
            {count > 1 && (
              <div className={styles.stripControls}>
                <button
                  type="button"
                  onClick={clock.toggleUserPause}
                  aria-label={
                    clock.userPaused
                      ? "Resume automatic selection"
                      : "Pause automatic selection"
                  }
                  aria-pressed={clock.userPaused}
                >
                  {clock.userPaused ? (
                    <span className={styles.resumeIcon} aria-hidden="true" />
                  ) : (
                    <span className={styles.pauseIcon} aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  aria-label="Previous video"
                  onClick={() => clock.step(-1)}
                >
                  ←
                </button>
                <button
                  type="button"
                  aria-label="Next video"
                  onClick={() => clock.step(1)}
                >
                  →
                </button>
                <button
                  type="button"
                  aria-label="Shuffle videos"
                  title="Shuffle videos"
                  onClick={() =>
                    clock.step(1 + Math.floor(Math.random() * (count - 1)))
                  }
                >
                  <svg
                    aria-hidden="true"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2c2 0 3.5-1.3 5-3.2M14 9.2C15.5 7.3 17 6 19 6h2m-3-3 3 3-3 3" />
                  </svg>
                </button>
              </div>
            )}
          </div>
          <div className={styles.metadata}>
            <div className={styles.titlebar}>
              <div className={styles.titleGroup}>
                <button
                  type="button"
                  className={styles.playButton}
                  aria-label={`Play ${video.title}`}
                  onMouseEnter={() => clock.setPauseReason("hover", true)}
                  onMouseLeave={() => clock.setPauseReason("hover", false)}
                  onClick={play}
                >
                  <span aria-hidden="true" />
                </button>
                <h2>{video.title}</h2>
              </div>
              {duration && <span className={styles.duration}>{duration}</span>}
            </div>
            {video.description && (
              <p className={styles.description}>{video.description}</p>
            )}
          </div>
          <button
            type="button"
            className={styles.largePreview}
            aria-label={`Open video: ${video.title}`}
            onMouseEnter={() => clock.setPauseReason("hover", true)}
            onMouseLeave={() => clock.setPauseReason("hover", false)}
            onClick={play}
          >
            <VideoThumbnail video={video} decorative />
            {video.thumbnail?.credits && (
              <span className={styles.credits}>{video.thumbnail.credits}</span>
            )}
          </button>
        </>
      ) : (
        <p className={styles.empty}>No videos available yet.</p>
      )}
      {playing && <VideoDialog video={playing} onClose={close} />}
    </section>
  );
}
