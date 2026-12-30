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
  const top = useRef<HTMLElement>(null);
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
      className="flex flex-wrap lg:flex-nowrap gap-4 items-center"
    >
      {links.map(({ id, label }) => (
        <a
          key={id}
          href={`#${id}`}
          className="relative bg-ch-lite border border-ch-midnite rounded-tr-[10px] rounded-bl-[10px] px-[9px] py-[5px] text-xl leading-[23px] text-center md:min-w-[156px] lg:max-xl:min-w-max lg:whitespace-nowrap hover:bg-ch-bb lg:not-first:before:absolute lg:not-first:before:top-1/2 lg:not-first:before:-left-[17px] lg:not-first:before:w-4 lg:not-first:before:border-t"
        >
          {label}
        </a>
      ))}
    </nav>
  );
  return (
    <>
      <header
        ref={top}
        className="mx-6 md:mx-16 flex flex-col lg:grid lg:grid-cols-[1fr_1fr] gap-8 lg:gap-20 pt-8 pb-8 lg:pb-11 border-b border-black"
      >
        <div className="flex flex-col gap-8 lg:gap-[51px] items-start lg:pl-0.5">
          <h1 className="text-[40px] leading-tight font-bold">{heading}</h1>
          {jumps}
        </div>
        <p className="font-thin text-2xl leading-tight text-black">
          {introText}
        </p>
      </header>
      {sticky && (
        <div className="hidden lg:flex fixed top-[61px] inset-x-0 z-40 bg-ch-lite border-b px-16 h-[76px] items-center justify-between">
          <span className="font-bold text-[40px]">{heading}</span>
          {jumps}
        </div>
      )}
    </>
  );
}
