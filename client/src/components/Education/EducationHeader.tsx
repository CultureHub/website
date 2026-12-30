"use client";
import { useEffect, useRef, useState } from "react";

export function EducationHeader({
  heading,
  introText,
  links,
}: {
  heading: string;
  introText: string;
  links: { id: string; label: string }[];
}) {
  const top = useRef<HTMLDivElement>(null);
  const [sticky, setSticky] = useState(false);
  useEffect(() => {
    if (!top.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setSticky(entry.boundingClientRect.bottom <= 61),
      { rootMargin: "-61px 0px 0px" },
    );
    observer.observe(top.current);
    return () => observer.disconnect();
  }, []);
  const jumps = (
    <nav
      aria-label="Education sections"
      className="relative inline-flex items-center gap-2 sm:gap-4 before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-ch-midnite"
    >
      {links.map(({ id, label }) => (
        <a
          key={id}
          href={`#${id}`}
          className="relative bg-ch-lite border border-ch-midnite rounded-tr-[10px] rounded-bl-[10px] px-1 sm:px-[9px] py-[5px] text-[clamp(12px,3.9vw,20px)] leading-[23px] text-center xl:min-w-[156px] whitespace-nowrap hover:bg-ch-bb"
        >
          {label}
        </a>
      ))}
    </nav>
  );
  return (
    <>
      <header className="relative mx-6 md:mx-16 flex flex-col lg:grid lg:grid-cols-[1fr_1fr] gap-8 lg:gap-20 pt-8 pb-8 lg:pb-11 border-b border-black">
        {/* Pin as the first section reaches the bottom of the compact header. */}
        <div
          ref={top}
          aria-hidden
          className="absolute inset-x-0 top-0 bottom-[var(--education-bar)] pointer-events-none"
        />
        <div className="flex flex-col gap-8 lg:gap-[51px] items-start lg:pl-0.5">
          <h1 className="text-[40px] leading-tight font-bold">{heading}</h1>
          {jumps}
        </div>
        <p className="font-thin text-2xl leading-tight text-black">
          {introText}
        </p>
      </header>
      {sticky && (
        <div className="fixed top-[61px] inset-x-0 z-40 bg-ch-lite border-b px-6 lg:px-16 h-[var(--education-bar)] flex flex-col md:flex-row items-start md:items-center justify-center md:justify-between gap-4 motion-safe:animate-[fade-in_0.15s_ease-in-out]">
          <span className="font-bold text-[40px] leading-tight">{heading}</span>
          {jumps}
        </div>
      )}
    </>
  );
}
