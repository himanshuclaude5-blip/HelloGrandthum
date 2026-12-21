"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Eyebrow } from "@/components/ui";
import type { HomeData } from "@/lib/data";

type Props = {
  stats: HomeData["stats"];
  towers: HomeData["towers"];
  categories: HomeData["categories"];
};

// Where each building's button sits on the render, as a share of the photo's width and height.
const PIN: Record<string, { left: string; top: string }> = {
  "it-tower-1": { left: "31%", top: "30%" },
  "it-tower-2": { left: "52%", top: "44%" },
  "it-tower-3": { left: "72%", top: "58%" },
  retail: { left: "36%", top: "75%" },
};

/** How many category links sit under the search; the rest are in "Browse by category" below. */
const QUICK_CATEGORIES = 6;

export function Hero({ stats, towers, categories }: Props) {
  // The building under the pointer or keyboard focus, lit on the photo and in the cards at once.
  const [active, setActive] = useState<string | null>(null);
  const on = (slug: string) => ({
    onMouseEnter: () => setActive(slug),
    onMouseLeave: () => setActive(null),
    onFocus: () => setActive(slug),
    onBlur: () => setActive(null),
  });

  return (
    <section className="bg-cream px-3 pt-6 md:px-8">
      <div className="dk relative mx-auto flex max-w-[1376px] flex-wrap items-center gap-12 overflow-hidden rounded-panel bg-forest px-6 pb-16 pt-14 text-cream md:px-[max(24px,6%)] md:pb-20 md:pt-18 lg:gap-16">
        <svg aria-hidden="true" width="280" height="280" viewBox="0 0 280 280" className="pointer-events-none absolute -right-18 -top-18 opacity-90">
          {[139, 96, 52].map((r) => (
            <circle key={r} cx="140" cy="140" r={r} fill="none" stroke="var(--color-forest-2)" strokeWidth="2" />
          ))}
        </svg>

        <div className="relative min-w-0 flex-[1_1_440px]">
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
          </form>

          <nav aria-labelledby="hero-cats-h" className="mt-7 max-w-[580px]">
            <h2 id="hero-cats-h" className="text-sm font-semibold text-mist">
              Or browse by category
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2.5">
              {categories.slice(0, QUICK_CATEGORIES).map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/category/${c.slug}`}
                    className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-sage px-4 text-sm font-medium text-cream no-underline hover:border-mustard hover:bg-cream/8 hover:text-cream"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
              <li>
                <a href="#categories" className="inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-semibold text-mustard underline-offset-4 hover:text-mustard">
                  All categories
                  <span aria-hidden="true">→</span>
                </a>
              </li>
            </ul>
          </nav>

          <p className="mt-6 text-sm text-mist">
            {stats.verified} verified businesses · {stats.buildings} buildings · updated today
          </p>
        </div>

        <div className="relative min-w-0 flex-[1_1_440px]">
          <div className="relative">
            <div aria-hidden="true" className="absolute -bottom-4 -right-4 left-5 top-5 rounded-card border-2 border-mustard" />
            <figure className="relative aspect-[860/645] overflow-hidden rounded-card bg-forest-2">
              <Image
                src="/photos/grandthum-render.webp"
                alt="Grandthum: IT Towers 1 and 2 joined high up by a bridge, IT Tower 3 beside them, and the Retail Spaces around a plaza at the front"
                fill
                priority
                sizes="(min-width: 1376px) 600px, (min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
              <figcaption className="absolute bottom-3 left-3 rounded-full bg-forest/80 px-3 py-1 font-mono text-[11px] tracking-[0.06em] text-cream">
                Artist&rsquo;s impression
              </figcaption>
              <ul aria-label="Buildings on the photo">
                {towers.map((t) => {
                  const lit = active === t.slug;
                  return (
                    <li key={t.slug} className="absolute -translate-x-1/2 -translate-y-1/2" style={PIN[t.slug]}>
                      <Link
                        href={t.href}
                        aria-label={t.name}
                        {...on(t.slug)}
                        className={`inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[13px] font-semibold no-underline shadow-[0_6px_16px_rgb(10_30_25/0.35)] transition-colors sm:min-h-10 sm:gap-2 sm:px-3.5 sm:text-sm ${
                          lit ? "bg-orange text-white hover:text-white" : "bg-white/95 text-forest hover:text-forest"
                        }`}
                      >
                        <span aria-hidden="true" className={`size-2 flex-none rounded-full ${lit ? "bg-white" : "bg-orange"}`} />
                        {/* On a phone the photo is small, so the buttons show the short name; the cards below have the full one. */}
                        <span aria-hidden="true" className="sm:hidden">{t.name.replace(/^IT Tower /, "").replace(/ Spaces$/, "")}</span>
                        <span aria-hidden="true" className="hidden sm:inline">{t.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </figure>
          </div>

          <ul aria-label="Buildings" className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {towers.map((t) => {
              const lit = active === t.slug;
              return (
                <li key={t.slug}>
                  <Link
                    href={t.href}
                    {...on(t.slug)}
                    className={`flex min-h-18 items-center justify-between gap-3 rounded-2xl border-[1.5px] px-4.5 py-3.5 no-underline transition-colors ${
                      lit ? "border-orange bg-butter" : "border-line bg-cream hover:border-orange"
                    }`}
                  >
                    <span className="min-w-0">
                      <span className={`block text-[17px] font-semibold leading-tight ${lit ? "text-orange-dark" : "text-forest"}`}>{t.name}</span>
                      <span className="mt-0.5 block text-sm text-slate">{t.blurb}</span>
                    </span>
                    <span className="flex flex-none items-center gap-2 text-forest">
                      <span className="font-mono text-[15px]">
                        {t.listed}
                        <span className="sr-only"> listed {t.listed === 1 ? "business" : "businesses"}</span>
                      </span>
                      <span aria-hidden="true" className="text-lg">→</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
