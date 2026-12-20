"use client";

import Link from "next/link";
import { useState } from "react";
import { Eyebrow } from "@/components/ui";
import { TowerSelect } from "@/components/tower-select";
import { CampusArt } from "@/components/home/campus-art";

type Props = {
  stats: { verified: number; openNow: number; buildings: number };
  towers: { slug: string; name: string }[];
};

const chip =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] px-4 text-sm";

export function Hero({ stats, towers }: Props) {
  const [openNow, setOpenNow] = useState(false);
  const [artPaused, setArtPaused] = useState(false);

  return (
    <section className="bg-cream px-3 pt-6 md:px-8">
      <div className="dk relative mx-auto flex max-w-[1376px] flex-wrap items-center gap-12 overflow-x-clip rounded-panel bg-forest px-6 pb-16 pt-14 text-cream md:px-[max(24px,7%)] md:pb-24 md:pt-22 lg:gap-20">
        {/* Clipped separately so the Tower dropdown can open past the panel's bottom edge. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-panel">
          <svg width="280" height="280" viewBox="0 0 280 280" className="absolute -right-18 -top-18 opacity-90">
            {[139, 96, 52].map((r) => (
              <circle key={r} cx="140" cy="140" r={r} fill="none" stroke="var(--color-forest-2)" strokeWidth="2" />
            ))}
          </svg>
        </div>

        <div className="relative min-w-0 flex-[3_1_520px]">
          <Eyebrow className="text-mustard">Grandthum · Greater Noida West</Eyebrow>
          <h1 className="mt-4 font-serif text-[44px] font-normal leading-[1.02] tracking-[-0.02em] md:text-display-lg">
            Hello! <em className="font-medium text-mustard">Grandthum</em>
          </h1>
          <p className="mt-5 max-w-[480px] text-lg leading-normal text-mist">
            Find any business, office, or shop across IT Towers 1 to 3 and Retail Spaces.
          </p>

          <form role="search" action="/explore" className="mt-8">
            <div className="flex max-w-[580px] items-center gap-2 rounded-full bg-white py-2 pl-5 pr-2 outline-offset-3 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-mustard/60">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-slate)" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <label htmlFor="q" className="sr-only">Search businesses, offices, or shops</label>
              <input
                id="q"
                name="q"
                type="search"
                placeholder="Search businesses, offices, or shops"
                className="min-w-0 flex-1 bg-transparent px-1 py-3 text-base text-forest placeholder:text-slate focus:outline-none focus-visible:outline-none"
              />
              <button type="submit" className="cursor-pointer rounded-full bg-orange px-5 py-4 text-base font-semibold text-white hover:bg-orange-dark md:px-7">
                Search
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <TowerSelect
                name="tower"
                label="Tower"
                placeholder="Tower"
                options={towers.map((t) => ({ value: t.slug, label: t.name }))}
              />
              <button
                type="button"
                aria-pressed={openNow}
                onClick={() => setOpenNow((v) => !v)}
                className={`${chip} font-medium outline-offset-3 focus-visible:outline-2 focus-visible:outline-mustard/60 ${openNow ? "border-mustard bg-mustard text-forest" : "border-sage bg-transparent text-cream"}`}
              >
                <span aria-hidden="true" className="size-2 rounded-full bg-mint" />
                Open now
              </button>
              {openNow && <input type="hidden" name="open" value="1" />}
            </div>
          </form>

          <p aria-live="polite" className="mt-5 text-sm text-mist">
            {openNow
              ? `${stats.openNow} verified businesses are open now. Search, or see Retail@Grandthum below.`
              : `${stats.verified} verified businesses · ${stats.buildings} buildings · updated today`}
          </p>
        </div>

        <div className="relative mb-6 mr-6 min-w-0 flex-[2_1_400px]">
          <svg aria-hidden="true" width="128" height="128" viewBox="0 0 128 128" className="absolute -left-10 -top-10">
            <defs>
              <pattern id="hero-dots" width="16" height="16" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="2" fill="var(--color-sage)" />
              </pattern>
            </defs>
            <rect width="128" height="128" fill="url(#hero-dots)" />
          </svg>
          <div aria-hidden="true" className="absolute -bottom-6 -right-6 left-6 top-6 rounded-card border-2 border-mustard" />
          <div className={`relative aspect-square w-full overflow-hidden rounded-card bg-forest ${artPaused ? "art-paused" : ""}`}>
            <CampusArt />
            <button
              type="button"
              onClick={() => setArtPaused((v) => !v)}
              aria-pressed={artPaused}
              aria-label="Pause the campus animation"
              className="absolute right-3 top-3 grid size-11 cursor-pointer place-items-center rounded-full bg-forest/70 text-cream hover:bg-forest motion-reduce:hidden"
            >
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                {artPaused ? <path d="M7 4v16l13-8z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}
              </svg>
            </button>
          </div>
          <Link
            href="/visit"
            className="absolute -left-4 bottom-8 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-forest no-underline shadow-[0_12px_32px_rgb(10_30_25/0.35)]"
          >
            <span aria-hidden="true" className="grid size-10 flex-none place-items-center rounded-xl bg-mustard">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-forest)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 21s-7-6.3-7-11.5A7 7 0 0 1 19 9.5C19 14.7 12 21 12 21z" />
                <circle cx="12" cy="9.5" r="2.5" />
              </svg>
            </span>
            <span>
              <span className="block text-sm font-semibold">Directions and parking</span>
              <span className="text-xs text-slate">Gates, lift banks, visitor entry</span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
