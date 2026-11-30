"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight } from "./Icons";

/** Thumbnails shown before "Show all": two rows on a laptop, three on a phone. */
const FIRST = 12;

/**
 * Main photo with previous/next arrows and a count, then a thumbnail grid. A home with dozens
 * of photos shows the first dozen and a "+N" tile that opens the rest, so the page doesn't
 * turn into a wall of thumbnails. Every photo is self-hosted.
 */
export default function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const [all, setAll] = useState(false);
  const n = images.length;
  const go = (d: number) => setActive((i) => (i + d + n) % n);
  /* The tile for the photo on screen stays visible even when the grid is folded. */
  const folded = !all && n > FIRST + 1;
  const shown = folded ? images.slice(0, FIRST - 1) : images;

  return (
    <div>
      <div
        className="group relative aspect-[4/3] overflow-hidden border border-line bg-band"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(-1);
          if (e.key === "ArrowRight") go(1);
        }}
      >
        <Image
          key={images[active]}
          src={images[active]}
          alt={`${alt} (photo ${active + 1} of ${n})`}
          fill
          preload={active === 0}
          sizes="(min-width: 1024px) 720px, 100vw"
          className="object-cover"
        />
        {n > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous photo"
              className="absolute top-1/2 left-3 grid h-11 w-11 -translate-y-1/2 place-items-center bg-ink/70 text-white transition-colors hover:bg-clay"
            >
              <ArrowRight className="h-5 w-5 rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next photo"
              className="absolute top-1/2 right-3 grid h-11 w-11 -translate-y-1/2 place-items-center bg-ink/70 text-white transition-colors hover:bg-clay"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
            <p className="spec absolute right-3 bottom-3 bg-ink/75 px-2.5 py-1 text-[13px] tracking-[0.08em] text-white">
              {active + 1} / {n}
            </p>
          </>
        )}
      </div>
      {n > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6" aria-label="More photos">
          {shown.map((src, i) => (
            <li key={src}>
              <Thumb src={src} i={i} active={active} onPick={setActive} />
            </li>
          ))}
          {folded && (
            <>
              {active >= FIRST - 1 && (
                <li>
                  <Thumb src={images[active]} i={active} active={active} onPick={setActive} />
                </li>
              )}
              <li>
                <button
                  type="button"
                  onClick={() => setAll(true)}
                  className="spec relative grid aspect-[4/3] w-full place-items-center overflow-hidden border-2 border-transparent bg-ink text-white transition-colors hover:border-clay"
                  aria-label={`Show all ${n} photos`}
                >
                  <Image src={images[FIRST - 1]} alt="" fill sizes="120px" className="object-cover opacity-35" />
                  <span className="relative text-center text-[15px] leading-tight tracking-[0.06em] uppercase">
                    +{n - (FIRST - 1)}
                    <span className="block text-[11px] tracking-[0.1em] text-white/80">photos</span>
                  </span>
                </button>
              </li>
            </>
          )}
        </ul>
      )}
    </div>
  );
}

function Thumb({ src, i, active, onPick }: { src: string; i: number; active: number; onPick: (i: number) => void }) {
  return (
    <button
      type="button"
      onClick={() => onPick(i)}
      aria-label={`Show photo ${i + 1}`}
      aria-pressed={i === active}
      className={`relative block aspect-[4/3] w-full overflow-hidden border-2 transition-colors ${
        i === active ? "border-clay" : "border-transparent hover:border-clay/40"
      }`}
    >
      <Image src={src} alt="" fill sizes="120px" className="object-cover" />
    </button>
  );
}
