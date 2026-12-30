"use client";
import { useEffect, useId, useRef } from "react";
import type { VideoItem } from "@/sanity/editorial-types";
import { youtubeEmbedUrl } from "@/util/youtube";
import styles from "./watch.module.css";

export default function VideoDialog({
  video,
  onClose,
}: {
  video: VideoItem;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const src = youtubeEmbedUrl(video.youtubeId);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const previous =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  if (!src) return null;
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={styles.dialog}
      onClose={(event) => {
        // A cleanup close can arrive after Strict Mode has reopened the dialog.
        if (!event.currentTarget.open) onClose();
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const b = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < b.left ||
          event.clientX > b.right ||
          event.clientY < b.top ||
          event.clientY > b.bottom
        )
          onClose();
      }}
    >
      <div className={styles.dialogHeading}>
        <div className={styles.dialogTitle}>
          <span className={styles.dialogPlayIcon} aria-hidden="true" />
          <h2 id={titleId}>
            <a
              href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
              target="_blank"
              rel="noopener noreferrer"
              title="Watch on YouTube"
            >
              {video.title}
            </a>
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close video"
          autoFocus
        >
          ×
        </button>
      </div>
      <div className={styles.player}>
        <iframe
          title={video.title}
          src={src}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </dialog>
  );
}
