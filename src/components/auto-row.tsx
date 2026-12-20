"use client";

import type { ReactNode } from "react";

/**
 * An endlessly sliding row. The list renders twice so the loop is seamless; the copy
 * is hidden from screen readers and keyboard (inert). It pauses on hover, on focus,
 * and when `paused` is set, and stands still under prefers-reduced-motion.
 */
export function AutoRow({
  paused,
  reverse = false,
  label,
  children,
}: {
  paused: boolean;
  reverse?: boolean;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className={`marquee ${reverse ? "marquee-reverse" : ""}`} data-paused={paused}>
      <div className="marquee-view overflow-hidden py-2">
        <div className="marquee-track flex w-max">
          <ul aria-label={label} className="flex gap-6 pr-6">
            {children}
          </ul>
          <ul aria-hidden="true" inert className="flex gap-6 pr-6">
            {children}
          </ul>
        </div>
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
