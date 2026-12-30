"use client";

import { useRef, useState, type PointerEvent } from "react";
import SanityImage from "@/components/SanityImage";
import type { Pillar } from "@/sanity/education-data";
import styles from "./PillarGallery.module.css";

export function PillarGallery({ pillars }: { pillars: Pillar[] }) {
  const [selected, setSelected] = useState(pillars[0]?._key);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const active = pillars.find((p) => p._key === selected) ?? pillars[0];
  if (!active) return null;
  if (pillars.length === 1)
    return (
      <figure>
        <SanityImage image={active.image} />
        <figcaption>{active.label}</figcaption>
      </figure>
    );

  function hover(e: PointerEvent, key: string) {
    if (e.pointerType === "touch") return;
    // Width transitions can fire enter events under a stationary pointer.
    const { clientX: x, clientY: y } = e;
    if (pointer.current && x === pointer.current.x && y === pointer.current.y)
      return;
    pointer.current = { x, y };
    setSelected(key);
  }
  return (
    <div className="grid gap-6 text-center">
      <div className="font-brook text-[32px] leading-none flex justify-center">
        {pillars.map(({ _key }, i) => (
          <button
            key={_key}
            className={styles.number}
            aria-current={active._key === _key}
            aria-label={`Pillar ${i + 1}`}
            onClick={() => setSelected(_key)}
            onFocus={() => setSelected(_key)}
            onPointerEnter={(e) => hover(e, _key)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div
        className={styles.strip}
        onPointerLeave={() => {
          pointer.current = null;
        }}
      >
        {pillars.map(({ _key, image, label }) => (
          <button
            key={_key}
            className={styles.panel}
            aria-label={label}
            aria-pressed={active._key === _key}
            onPointerEnter={(e) => hover(e, _key)}
            onPointerMove={(e) => hover(e, _key)}
            onClick={() => setSelected(_key)}
            onFocus={() => setSelected(_key)}
          >
            <SanityImage image={image} maxWidth={1440} />
          </button>
        ))}
      </div>
      <p className="flex items-center justify-center gap-5 text-2xl font-bold tracking-[-0.03em]">
        <span className="font-brook font-normal text-[32px] leading-[38px] [font-feature-settings:'ss03']">
          {pillars.indexOf(active) + 1}
        </span>
        {active.label}
      </p>
    </div>
  );
}
