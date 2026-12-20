"use client";

import { useEffect, useRef, type ReactNode } from "react";

const SPEED = 44; // pixels per second
const RESUME_AFTER = 2500; // ms of stillness after a touch, wheel or drag before sliding again

/**
 * An endlessly sliding row that can also be scrolled sideways: trackpad, touch swipe,
 * Shift + mouse wheel, or click-and-drag with a mouse.
 *
 * The list renders twice so the loop is seamless. The copy is hidden from screen readers
 * and its links are skipped by Tab (renderItems gets `copy: true`), but it stays clickable.
 * Sliding stops on hover, on keyboard focus, while the user scrolls, when `paused` is set,
 * and always under prefers-reduced-motion.
 */
export function AutoRow({
  paused,
  reverse = false,
  label,
  renderItems,
}: {
  paused: boolean;
  reverse?: boolean;
  label: string;
  renderItems: (copy: boolean) => ReactNode;
}) {
  const view = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const el = view.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let pos = 0; // fractional scroll position we drive
    let hovering = false;
    let focused = false;
    let lastUser = 0; // time of the last manual scroll
    let drag: { x: number; start: number; moved: boolean } | null = null;
    let last = performance.now();
    let frame = 0;

    const half = () => el.scrollWidth / 2;

    // Keep the position inside the middle so it can loop both ways.
    const wrap = () => {
      const h = half();
      if (h <= 0) return;
      if (el.scrollLeft >= h) el.scrollLeft -= h;
      else if (el.scrollLeft <= 0) el.scrollLeft += h;
    };

    pos = reverse ? half() : 0;
    el.scrollLeft = pos;

    const tick = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      const still =
        pausedRef.current || hovering || focused || drag || reduce.matches || now - lastUser < RESUME_AFTER;
      if (!still) {
        pos += ((reverse ? -1 : 1) * SPEED * dt) / 1000;
        const h = half();
        if (pos >= h) pos -= h;
        if (pos <= 0) pos += h;
        el.scrollLeft = pos;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    // Any scroll we did not make is the user's: adopt it and loop around the ends.
    // (Browsers round scrollLeft, so small differences are our own sub-pixel steps.)
    const onScroll = () => {
      if (Math.abs(el.scrollLeft - pos) <= 2) return;
      lastUser = performance.now();
      wrap();
      pos = el.scrollLeft;
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > 0 || e.shiftKey) lastUser = performance.now();
    };
    const onTouch = () => (lastUser = performance.now());

    // Click and drag with a mouse.
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, start: el.scrollLeft, moved: false };
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 5) {
        drag.moved = true;
        el.setPointerCapture(e.pointerId);
        el.dataset.dragging = "true";
      }
      if (drag.moved) {
        el.scrollLeft = drag.start - dx;
        if (el.scrollLeft <= 0 || el.scrollLeft >= half()) {
          wrap();
          drag.start = el.scrollLeft + dx;
        }
      }
    };
    const onUp = (e: PointerEvent) => {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      lastUser = performance.now();
      delete el.dataset.dragging;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      // A drag is not a click: stop the card link from opening.
      if (moved) {
        const block = (c: MouseEvent) => {
          c.preventDefault();
          c.stopPropagation();
        };
        el.addEventListener("click", block, true);
        setTimeout(() => el.removeEventListener("click", block, true), 0);
      }
    };
    // Stop the browser dragging a link or photo instead of scrolling the row.
    const onDragStart = (e: DragEvent) => e.preventDefault();

    const onEnter = (e: PointerEvent) => e.pointerType === "mouse" && (hovering = true);
    const onLeave = () => (hovering = false);
    const onFocusIn = () => (focused = el.matches(":has(:focus-visible)"));
    const onFocusOut = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node)) focused = false;
    };
    const onResize = () => wrap();

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: true });
    el.addEventListener("touchstart", onTouch, { passive: true });
    el.addEventListener("touchmove", onTouch, { passive: true });
    el.addEventListener("dragstart", onDragStart);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouch);
      el.removeEventListener("touchmove", onTouch);
      el.removeEventListener("dragstart", onDragStart);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("focusin", onFocusIn);
      el.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("resize", onResize);
    };
  }, [reverse]);

  return (
    <div
      ref={view}
      className="auto-row cursor-grab overflow-x-auto py-2 data-[dragging=true]:cursor-grabbing data-[dragging=true]:select-none data-[dragging=true]:[&_a]:pointer-events-none"
    >
      <div className="flex w-max">
        <ul aria-label={label} className="flex gap-6 pr-6">
          {renderItems(false)}
        </ul>
        <ul aria-hidden="true" className="flex gap-6 pr-6">
          {renderItems(true)}
        </ul>
      </div>
    </div>
  );
}

export function PauseButton({
  paused,
  onToggle,
  rowName,
  dark = false,
}: {
  paused: boolean;
  onToggle: () => void;
  rowName: string;
  dark?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] px-4 text-sm font-medium ${
        dark ? "border-cream bg-transparent text-cream" : "border-forest bg-white text-forest"
      }`}
    >
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        {paused ? <path d="M7 4v16l13-8z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}
      </svg>
      {paused ? "Play" : "Pause"}
      <span className="sr-only"> the {rowName} row</span>
    </button>
  );
}
