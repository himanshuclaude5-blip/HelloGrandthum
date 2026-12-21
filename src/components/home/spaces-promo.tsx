import Link from "next/link";
import { ListBusinessButton } from "@/components/business/access-card";
import { LeasingInquiry } from "@/components/leasing-inquiry";
import { Eyebrow } from "@/components/ui";
import type { ClaimItem } from "@/lib/data";

const STEPS = [
  "A verified profile with its place on the building",
  "Offers and events on the home page",
  "Job posts and applicants in one inbox",
  "A business-to-business marketplace board",
];

// Decorative floor plan: vacant units lit in mustard.
const VACANT = new Set(["0-3", "1-1", "2-4", "3-2"]);

// The range of unit sizes on offer across the campus, as Grandthum quotes it.
const UNIT_SIZES = { from: "250", to: "4,000+" };

export function SpacesPromo({ buildings, claimList }: { buildings: number; claimList: ClaimItem[] }) {
  return (
    <section id="spaces" aria-label="Spaces and listings" className="bg-cream">
      <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(100%,440px),1fr))] gap-6 px-4 pb-16 pt-12 md:px-8 md:pb-22 md:pt-18">
        <div className="dk stripes relative isolate flex min-h-[560px] flex-col gap-4 overflow-hidden rounded-panel bg-forest p-8 text-cream md:p-12">
          <svg aria-hidden="true" viewBox="0 0 376 216" className="absolute -bottom-6 -right-10 -z-10 w-[376px] rotate-[-6deg] opacity-90">
            {Array.from({ length: 4 }, (_, r) =>
              Array.from({ length: 5 }, (_, c) =>
                VACANT.has(`${r}-${c}`) ? (
                  <rect key={`${r}-${c}`} x={8 + c * 72} y={8 + r * 52} width="64" height="44" rx="6" fill="var(--color-mustard)" />
                ) : (
                  <rect key={`${r}-${c}`} x={8 + c * 72} y={8 + r * 52} width="64" height="44" rx="6" fill="none" stroke="var(--color-sage)" strokeOpacity="0.7" strokeWidth="1.5" />
                ),
              ),
            )}
          </svg>
          <Eyebrow className="flex items-center gap-2 text-mustard">
            <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-mustard" />
            Spaces available
          </Eyebrow>
          <h2 className="max-w-[440px] font-serif text-title-lg font-semibold md:text-display-sm">
            Looking for an office or a <em className="font-medium text-mustard">shopfront?</em>
          </h2>
          <p className="max-w-[420px] text-base leading-normal text-mist">
            See floor plans, pick a vacant unit and send a leasing inquiry in one step.
          </p>
          <dl className="mt-2 flex flex-wrap gap-8">
            <div>
              <dt className="text-sm text-mist">Buildings</dt>
              <dd className="mt-1 font-serif text-display-sm font-semibold leading-none">{buildings}</dd>
            </div>
            <div>
              <dt className="text-sm text-mist">Unit sizes</dt>
              <dd className="mt-1 font-serif text-display-sm font-semibold leading-none">
                {UNIT_SIZES.from}
                <span className="text-title-sm">–{UNIT_SIZES.to} sq ft</span>
              </dd>
            </div>
          </dl>
          <div className="mt-auto flex flex-wrap gap-3 pt-4">
            <LeasingInquiry className="inline-flex min-h-12 items-center rounded-full border-[1.5px] border-cream bg-forest px-6 text-base font-medium text-cream hover:bg-cream/10">
              Leasing inquiry
            </LeasingInquiry>
            <Link href="/explore" className="inline-flex min-h-12 items-center rounded-full bg-orange px-6 text-base font-semibold text-white no-underline hover:bg-orange-dark">
              View spaces
            </Link>
          </div>
        </div>

        <div id="business" className="relative flex min-h-[560px] flex-col gap-4 overflow-hidden rounded-panel bg-mustard p-8 text-forest md:p-12">
          <Eyebrow className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-forest" />
            For business owners
          </Eyebrow>
          <h2 className="font-serif text-title-lg font-semibold md:text-display-sm">
            Put your business <em className="whitespace-nowrap font-medium">on the map</em>
          </h2>
          <div aria-hidden="true" className="mb-1 ml-1 mt-2 flex -rotate-2 items-center gap-3 self-start rounded-[20px] bg-white px-5 py-4 shadow-[0_12px_28px_rgb(18_48_42/0.18)]">
            <span className="grid size-11 place-items-center rounded-xl bg-forest font-serif text-title-sm font-semibold text-mustard">Y</span>
            <span className="flex flex-col gap-1">
              <span className="font-serif text-lg font-semibold">Your business here</span>
              <span className="flex items-center gap-2 text-xs font-semibold">
                <span className="rounded-full bg-mustard px-2 py-0.5">✓ Verified</span>
                <span className="text-success">Open now</span>
              </span>
            </span>
          </div>
          <ol className="grid gap-3 text-base font-medium">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-3">
                <span aria-hidden="true" className="grid size-8 flex-none place-items-center rounded-full bg-forest font-mono text-sm font-semibold text-mustard">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
          <div className="mt-auto flex flex-wrap items-center gap-4 pt-4">
            <ListBusinessButton claimList={claimList} className="inline-flex min-h-12 items-center rounded-full bg-forest px-6 text-base font-semibold text-cream hover:text-white">
              List your business
            </ListBusinessButton>
            <Link href="/business#verification" className="text-base font-semibold text-forest underline underline-offset-[3px] hover:text-forest">
              How verification works <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
