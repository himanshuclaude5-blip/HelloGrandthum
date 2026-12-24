import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CampusView } from "@/components/explore/campus-view";
import { ExploreSearch, ExploreSearchFromUrl } from "@/components/explore/explore-search";
import { Rings } from "@/components/explore/rings";
import { Eyebrow } from "@/components/ui";
import { getExploreData, type ExploreData } from "@/lib/data";

export const metadata: Metadata = {
  title: "Explore Grandthum",
  description: "Find a business, a unit or a free space across IT Towers 1, 2, 3 and Retail Spaces, with floor plans and directions from the lifts.",
};

export default async function ExplorePage() {
  const data = await getExploreData();

  return (
    <>
      <section aria-labelledby="explore-h" className="dk relative overflow-hidden bg-forest text-cream">
        <Rings className="-right-20 -top-22" />
        <div className="relative mx-auto grid max-w-[1200px] items-start gap-12 px-4 pb-10 pt-10 md:px-8 lg:grid-cols-2">
          {/* Kept at the top, not centred, so the search does not move while its results open. */}
          <div className="min-w-0 lg:pt-12">
            <Eyebrow className="text-mustard">Explore · Grandthum campus</Eyebrow>
            <h1 id="explore-h" className="mt-2 font-serif text-display-sm font-semibold tracking-[-0.01em] md:text-display">
              Explore <em className="font-medium text-mustard">Grandthum</em>
            </h1>
            <p className="mt-3 max-w-[560px] text-lg leading-normal text-mist">
              Find a business, a unit or a free space across IT Towers 1, 2, 3 and Retail Spaces.
            </p>
            <Suspense fallback={<ExploreSearch places={data.places} towers={data.towers} />}>
              <ExploreSearchFromUrl places={data.places} towers={data.towers} />
            </Suspense>
          </div>
          <CampusView buildings={data.buildings} />
        </div>
      </section>

      <section aria-labelledby="buildings-h">
        <div className="mx-auto max-w-[1200px] px-4 pb-10 pt-8 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="buildings-h" className="font-serif text-title-lg font-semibold">
                Pick a building
              </h2>
              <p className="mt-2 text-base text-slate">Then choose a floor to see who is in each unit and how to get there.</p>
            </div>
            <p className="flex flex-wrap gap-4 text-sm text-slate">
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-2 w-4.5 rounded-xs bg-mustard" />
                Floor with listed businesses
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-2 w-4.5 rounded-xs border-[1.5px] border-dashed border-slate" />
                Floor with a vacant unit
              </span>
            </p>
          </div>

          <ul className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
            {data.buildings.map((b) => (
              <li key={b.slug}>
                <BuildingCard building={b} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="help-h">
        <div className="mx-auto max-w-[1200px] px-4 pb-18 md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-card bg-mustard px-6 py-7 md:px-8">
            <div>
              <h2 id="help-h" className="font-serif text-title-sm font-semibold">
                Visiting for the first time?
              </h2>
              <p className="mt-1.5 text-base">Gates, parking and lifts are on one page. Spot a wrong listing? Tell us.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/visit"
                className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-forest bg-forest px-5 text-sm font-semibold text-cream no-underline hover:bg-forest-2 hover:text-cream"
              >
                Directions and parking
              </Link>
              <Link
                href="/report"
                className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-forest px-5 text-sm font-semibold text-forest no-underline hover:bg-forest hover:text-cream"
              >
                Report a listing
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function BuildingCard({ building: b }: { building: ExploreData["buildings"][number] }) {
  return (
    <Link
      href={b.href}
      aria-label={`${b.name}: ${b.listed} listed businesses, ${b.open} open now, ${b.vacant} vacant ${b.vacant === 1 ? "unit" : "units"}. Open floor plan.`}
      className="group flex h-full flex-col overflow-hidden rounded-card border-[1.5px] border-line-strong bg-white text-forest no-underline shadow-[0_6px_18px_rgb(18_48_42/0.08)] transition-shadow hover:border-forest hover:text-forest hover:shadow-[0_14px_36px_rgb(18_48_42/0.2)]"
    >
      <span aria-hidden="true" className={`flex h-49 items-end justify-center pt-5.5 ${b.retail ? "bg-forest-2" : "bg-forest"}`}>
        <span className={`flex flex-col gap-1 rounded-t-lg bg-cream/6 px-2.5 pt-2.5 ${b.retail ? "w-[78%]" : "w-[44%]"}`}>
          {b.floors.map((f) => (
            <span
              key={f.n}
              className={`block rounded-[3px] ${b.retail ? "h-7.5" : "h-2.25"} ${
                f.listed
                  ? `bg-mustard ${f.vacant ? "outline-[1.5px] outline-offset-2 outline-cream outline-dashed" : ""}`
                  : f.vacant
                    ? "border-[1.5px] border-dashed border-cream"
                    : "bg-cream/24"
              }`}
            />
          ))}
        </span>
      </span>
      <span className="flex flex-1 flex-col gap-1.5 px-5.5 pb-5.5 pt-5">
        <span className="font-serif text-[26px] font-semibold leading-[1.15]">{b.name}</span>
        <span className="text-sm text-slate">{b.sub}</span>
        <span className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3.5">
          <Stat value={b.listed} label="Listed" />
          <Stat value={b.open} label="Open now" tone="text-success" />
          <Stat value={b.vacant} label="Vacant" />
        </span>
        <span className="mt-auto pt-4 text-base font-semibold text-orange group-hover:text-orange-dark">
          Open floor plan <span aria-hidden="true">→</span>
        </span>
      </span>
    </Link>
  );
}

function Stat({ value, label, tone = "" }: { value: number; label: string; tone?: string }) {
  return (
    <span>
      <span className={`block font-serif text-[26px] font-semibold leading-none ${tone}`}>{value}</span>
      <span className="text-xs text-slate">{label}</span>
    </span>
  );
}
