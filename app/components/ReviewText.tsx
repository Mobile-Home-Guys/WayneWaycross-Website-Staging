"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A review's words, cut to two lines with a "Read more" toggle when they run longer.
 * Whether they run longer is measured on the card itself, so a short review that still
 * wraps past two lines at a narrow card gets its toggle too.
 * `hidden` is the ticker's duplicate copy, so its toggle stays out of the tab order.
 */
export default function ReviewText({ text, hidden }: { text: string; hidden?: boolean }) {
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(text.length > 110);
  const ref = useRef<HTMLQuoteElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || open) return;
    const measure = () => setLong(el.scrollHeight > el.clientHeight + 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, text]);

  return (
    <div className="mt-4 flex-1">
      <blockquote
        ref={ref}
        className={`text-[16px] leading-relaxed text-ink-soft ${open ? "" : "line-clamp-2"}`}
      >
        &ldquo;{text}&rdquo;
      </blockquote>
      {(long || open) && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          tabIndex={hidden ? -1 : undefined}
          className="mt-1.5 text-sm font-semibold text-clay underline-offset-4 hover:underline"
        >
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}
