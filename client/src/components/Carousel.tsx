"use client";

import { useCallback, useRef, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";

export interface CarouselProps {
  children: ReactNode;
  itemsPerView?: number;
  showArrows?: boolean;
}

export function Carousel({
  children,
  itemsPerView = 2,
  showArrows = true,
}: CarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const gap = 40;
  const perView = itemsPerView > 0 ? itemsPerView : 2;

  const scrollBy = useCallback(
    (direction: "prev" | "next") => {
      const first = scrollRef.current?.firstElementChild;
      if (!scrollRef.current || !first) return;
      const itemWidth = first.getBoundingClientRect().width + gap;
      const scrollAmount = direction === "prev" ? -itemWidth : itemWidth;
      scrollRef.current.scrollBy({
        left: scrollAmount,
        behavior: "smooth",
      });
    },
    [gap],
  );

  return (
    <div className="flex flex-row items-center">
      {showArrows && (
        <button
          onClick={() => scrollBy("prev")}
          className="absolute left-10 z-10 hidden md:block"
          aria-label="Previous items"
        >
          <Image
            width="15"
            height="26"
            src="/left_arrow.svg"
            alt="Left arrow"
          />
        </button>
      )}

      <div
        ref={scrollRef}
        className="flex flex-col md:flex-row w-full overflow-hidden scroll-smooth"
        style={
          {
            gap: `${gap}px`,
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            "--carousel-item-width": `calc((100% - ${gap * (perView - 1)}px) / ${perView})`,
          } as CSSProperties
        }
      >
        {Array.isArray(children)
          ? children.map((child, index) => (
              <div
                key={index}
                className="w-full md:flex-shrink-0 md:w-[var(--carousel-item-width)]"
              >
                {child}
              </div>
            ))
          : children}
      </div>

      {showArrows && (
        <button
          onClick={() => scrollBy("next")}
          className="absolute right-10 z-10 hidden md:block"
          aria-label="Next items"
        >
          <Image
            width="15"
            height="26"
            src="/right_arrow.svg"
            alt="Right arrow"
          />
        </button>
      )}
    </div>
  );
}
