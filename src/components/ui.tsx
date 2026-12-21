// Small shared pieces used across cards and sections.
import type { ReactNode } from "react";

export function VerifiedPill() {
  return (
    <span className="inline-flex items-center gap-1 self-start rounded-full bg-mustard px-2 py-1 text-xs font-semibold text-forest">
      <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <path d="m5 12 5 5 9-10" />
      </svg>
      Verified
    </span>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`font-mono text-xs uppercase tracking-[0.14em] ${className}`}>{children}</p>
  );
}

/** "Offices" + orange @ + "Grandthum" */
export function AtGrandthum({ name, atClass = "text-orange" }: { name: string; atClass?: string }) {
  // <wbr> lets a narrow phone break the line before "@" instead of overflowing the screen.
  return (
    <>
      {name}
      <wbr />
      <span className={atClass}>@</span>Grandthum
    </>
  );
}

export function Arrow() {
  return <span aria-hidden="true">→</span>;
}

export const BAND_PILL = {
  mustard: "bg-forest text-cream",
  forest: "bg-mustard text-forest",
  forest2: "bg-mustard text-forest",
  orange: "bg-cream text-forest",
} as const;

export const BAND_TILE = {
  mustard: "bg-mustard text-forest",
  forest: "bg-forest text-cream",
  forest2: "bg-forest-2 text-cream",
  orange: "bg-orange text-cream",
} as const;
