"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { BAND_TILE } from "@/components/ui";
import type { SearchPlace } from "@/lib/data";

const CHIPS = ["Health", "Food", "Legal", "IT and Software", "Vacant"];
const MAX_RESULTS = 6;

type Props = { places: SearchPlace[]; towers: { slug: string; name: string }[] };

/** Reads ?q= and ?tower= (the home page search sends them), then searches as you type. */
export function ExploreSearchFromUrl(props: Props) {
  const params = useSearchParams();
  return <ExploreSearch {...props} initialQuery={params.get("q") ?? ""} tower={params.get("tower") ?? ""} />;
}

export function ExploreSearch({
  places,
  towers,
  initialQuery = "",
  tower = "",
}: Props & { initialQuery?: string; tower?: string }) {
  const [q, setQ] = useState(initialQuery);
  const towerName = towers.find((t) => t.slug === tower)?.name;
  const needle = q.trim().toLowerCase();
  const pool = towerName ? places.filter((p) => p.tower === tower) : places;
  const hits = needle
    ? pool.filter((p) => `${p.name} ${p.meta}`.toLowerCase().includes(needle)).slice(0, MAX_RESULTS)
    : [];
  const where = towerName ? ` in ${towerName}` : "";

  return (
    <>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-7 max-w-[720px]">
        <div className="flex items-center gap-2 rounded-full bg-white py-2 pl-5 pr-2 shadow-[0_12px_32px_rgb(0_0_0/0.25)] outline-offset-3 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-mustard/60">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-slate)" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <label htmlFor="explore-q" className="sr-only">
            Find a business, unit or category
          </label>
          <input
            id="explore-q"
            name="q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Find a business, unit or category"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent px-1 py-3 text-base text-forest placeholder:text-slate focus:outline-none focus-visible:outline-none"
          />
          <button type="submit" className="cursor-pointer rounded-full bg-orange px-5 py-4 text-base font-semibold text-white hover:bg-orange-dark md:px-7">
            Search
          </button>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm text-mist">Try</span>
        {CHIPS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setQ(c)}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-sage px-4 text-sm text-cream hover:bg-cream/10"
          >
            {c}
          </button>
        ))}
      </div>

      {needle && (
        <div className="mt-5 max-w-[720px] rounded-card bg-white p-3 text-forest shadow-[0_16px_40px_rgb(0_0_0/0.3)]">
          <p aria-live="polite" className="mx-3 mb-2 mt-1 text-sm text-slate">
            {hits.length === 0
              ? `No matches for “${q.trim()}”${where}`
              : `${hits.length} ${hits.length === 1 ? "match" : "matches"} for “${q.trim()}”${where}`}
          </p>
          {hits.length > 0 ? (
            <ul className="flex flex-col gap-0.5">
              {hits.map((p) => (
                <li key={p.key}>
                  <Link
                    href={p.href}
                    className="flex items-center gap-3.5 rounded-2xl p-3 text-forest no-underline hover:bg-sand hover:text-forest focus-visible:outline-forest"
                  >
                    <span
                      aria-hidden="true"
                      className={`grid size-11 flex-none place-items-center rounded-xl font-serif text-xl font-semibold ${
                        p.band === "vacant" ? "border-[1.5px] border-dashed border-slate bg-white text-slate" : BAND_TILE[p.band]
                      }`}
                    >
                      {p.initial}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-semibold">{p.name}</span>
                      <span className="block text-sm text-slate">{p.meta}</span>
                    </span>
                    <span className="whitespace-nowrap text-sm font-semibold text-orange">
                      Show on plan <span aria-hidden="true">→</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mx-3 mb-3 mt-1 text-base leading-normal">
              Nothing matches yet. Try a category such as “Legal”, or pick a building below.
            </p>
          )}
        </div>
      )}
    </>
  );
}
