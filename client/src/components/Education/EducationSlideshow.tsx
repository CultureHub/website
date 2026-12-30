"use client";

import { useState, useEffect, useRef } from "react";
import SanityImage from "@/components/SanityImage";
import type { EducationSlide } from "@/sanity/education-data";

export function EducationSlideshow({
  slides,
  label,
}: {
  slides: EducationSlide[];
  label: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const touch = useRef<{ clientX: number; clientY: number } | null>(null);
  const count = slides.length;
  const current = index < count ? index : 0;
  const slide = slides[current];

  useEffect(() => {
    if (count < 2) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pauseForMotion = () => {
      if (motion.matches) setPaused(true);
    };
    pauseForMotion();
    motion.addEventListener("change", pauseForMotion);
    return () => motion.removeEventListener("change", pauseForMotion);
  }, [count]);

  useEffect(() => {
    if (count < 2 || paused || hover || focus) return;
    let timer: number;
    const schedule = () => {
      window.clearTimeout(timer);
      if (!document.hidden)
        timer = window.setTimeout(() => setIndex((current + 1) % count), 5000);
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [current, count, paused, hover, focus]);

  if (!slide) return null;
  return (
    <section
      aria-label={label}
      aria-roledescription="slideshow"
      className="relative mx-auto w-full max-w-[1318px] bg-ch-midnite text-white font-brook text-center pb-6"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onTouchStart={(e) => {
        touch.current = e.touches[0];
      }}
      onTouchEnd={(e) => {
        const start = touch.current;
        touch.current = null;
        if (!start || count < 2) return;
        const end = e.changedTouches[0];
        const dx = start.clientX - end.clientX;
        if (
          Math.abs(dx) > 40 &&
          Math.abs(dx) > Math.abs(start.clientY - end.clientY)
        )
          setIndex((current + (dx > 0 ? 1 : -1) + count) % count);
      }}
    >
      <figure>
        <SanityImage
          image={slide.image}
          cropTo={[2636, 1318]}
          className="aspect-[2/1] w-full object-cover"
        />
        <figcaption className="mt-6 px-4 text-xs leading-[14px] italic text-[#b4b4b4]">
          {slide.caption}
          {slide.image.credits && ` ${slide.image.credits}`}
        </figcaption>
      </figure>
      {count > 1 && (
        <div className="mt-6 relative flex justify-center items-center px-12">
          <div
            role="group"
            aria-label="Choose slide"
            className="flex flex-wrap justify-center text-2xl leading-none"
            onFocus={() => setFocus(true)}
            onBlur={() => setFocus(false)}
          >
            {slides.map((item, i) => (
              <button
                key={item._key}
                aria-label={`Slide ${i + 1}`}
                aria-current={current === i}
                className={`cursor-pointer min-w-9 md:min-w-7 min-h-10 md:min-h-[29px] ${current === i ? "[font-feature-settings:'ss03']" : "[font-feature-settings:'ss02']"}`}
                onClick={() => setIndex(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button
            aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            className="absolute right-2 size-10 cursor-pointer grid place-items-center"
            onClick={() => setPaused(!paused)}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              width="14"
              fill="currentColor"
            >
              <path
                d={paused ? "M3 1v14l12-7Z" : "M3 1h3v14H3zM10 1h3v14h-3z"}
              />
            </svg>
          </button>
        </div>
      )}
    </section>
  );
}
