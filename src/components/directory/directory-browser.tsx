"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Arrow, BAND_TILE, VerifiedPill } from "@/components/ui";
import type { Directory } from "@/lib/data";

/**
 * The categories, then every business. Picking a category narrows the list and puts it in
 * the address (#legal), so the home page's category chips open the page already filtered.
 */
export function DirectoryBrowser({ directory }: { directory: Directory }) {
  const { businesses, categories } = directory;
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    const fromHash = () => {
      const slug = window.location.hash.slice(1);
      setPicked(categories.some((c) => c.slug === slug) ? slug : null);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [categories]);

  function pick(slug: string | null) {
    setPicked(slug);
    history.replaceState(null, "", slug ? `#${slug}` : window.location.pathname);
  }

  const shown = picked ? businesses.filter((b) => b.category === picked) : businesses;
  const pickedName = categories.find((c) => c.slug === picked)?.name;

  return (
    <>
      <section aria-labelledby="cats-h" className="bg-sand">
        <div className="mx-auto max-w-[1200px] px-4 py-10 md:px-8 md:py-12">
          <h2 id="cats-h" className="font-serif text-title font-semibold">
            Categories
          </h2>
          <p className="mt-1 text-[15px] text-slate">
            Pick a category to see only those businesses.
          </p>
          <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            <li>
              <Tile on={picked === null} onClick={() => pick(null)} name="All categories" count={businesses.length} />
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Tile on={picked === c.slug} onClick={() => pick(c.slug)} name={c.name} count={c.count} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="biz-h" className="bg-cream">
        <div className="mx-auto max-w-[1200px] px-4 pb-18 pt-10 md:px-8 md:pt-12">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <h2 id="biz-h" className="font-serif text-title font-semibold">
              {pickedName ?? "All businesses"}
            </h2>
            <p aria-live="polite" className="text-[15px] text-slate">
              {shown.length} {shown.length === 1 ? "business" : "businesses"}
              {shown.length > 1 && ", A to Z"}
              {picked && (
                <>
                  {" · "}
                  <button type="button" onClick={() => pick(null)} className="cursor-pointer font-semibold text-orange underline underline-offset-3 hover:text-orange-dark">
                    Show all
                  </button>
                </>
              )}
            </p>
          </div>
          {shown.length === 0 ? (
            <p className="mt-5 rounded-card border-[1.5px] border-dashed border-line-strong bg-white px-6 py-8 text-center text-[15px]">
              No businesses listed under {pickedName} yet.{" "}
              <button type="button" onClick={() => pick(null)} className="cursor-pointer font-semibold text-orange underline underline-offset-3 hover:text-orange-dark">
                See all businesses
              </button>
            </p>
          ) : (
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((b) => (
                <li key={b.slug}>
                  <Link href={`/b/${b.slug}`} className="flex h-full flex-col rounded-card border-[1.5px] border-line bg-white px-5 py-4.5 text-forest no-underline shadow-[0_6px_18px_rgb(18_48_42/0.06)] hover:border-forest hover:text-forest">
                    <span className="flex items-start gap-3.5">
                      <span aria-hidden="true" className={`grid size-12 flex-none place-items-center rounded-2xl font-serif text-2xl font-semibold ${BAND_TILE[b.band]}`}>
                        {b.name.charAt(0)}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-serif text-xl font-semibold leading-tight">{b.name}</span>
                        <span className="mt-1 block text-sm text-slate">{b.categoryName}</span>
                      </span>
                    </span>
                    <span className="mt-3 block text-sm">
                      {b.building} · {b.place}
                    </span>
                    <span className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-3 text-sm">
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        {b.verified ? <VerifiedPill /> : <span className="text-[13px] text-slate">Not yet claimed</span>}
                        <span className={`font-medium ${b.open ? "text-success" : "text-slate"}`}>{b.label}</span>
                      </span>
                      <span className="flex-none font-semibold text-orange">
                        View <Arrow />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}

function Tile({ on, onClick, name, count }: { on: boolean; onClick: () => void; name: string; count: number }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`flex min-h-18 w-full cursor-pointer flex-col justify-center rounded-2xl border-[1.5px] px-4 py-3 text-left ${
        on ? "border-forest bg-forest text-cream" : count === 0 ? "border-line border-dashed bg-transparent text-slate hover:border-forest" : "border-line-strong bg-white text-forest hover:border-forest"
      }`}
    >
      <span className="text-[15px] font-semibold leading-snug">{name}</span>
      <span className={`mt-0.5 text-[13px] ${on ? "text-mist" : "text-slate"}`}>
        {count} {count === 1 ? "business" : "businesses"}
      </span>
    </button>
  );
}
