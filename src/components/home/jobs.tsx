"use client";

import Link from "next/link";
import { useState } from "react";
import { Arrow, AtGrandthum, BAND_TILE, Eyebrow } from "@/components/ui";
import type { JobItem } from "@/lib/data";
import { JOB_TYPE_LABEL, type JobTypeKey } from "@/lib/labels";

const FILTERS: ("all" | JobTypeKey)[] = ["all", "full_time", "part_time", "internship"];

const TYPE_TAG: Record<JobTypeKey, string> = {
  full_time: "bg-forest text-cream",
  part_time: "bg-mustard text-forest",
  internship: "border-[1.5px] border-forest bg-cream text-forest",
};

export function Jobs({ jobs }: { jobs: JobItem[] }) {
  const [filter, setFilter] = useState<"all" | JobTypeKey>("all");
  const shown = jobs.filter((j) => filter === "all" || j.type === filter);

  return (
    <section id="jobs" aria-labelledby="jobs-h" className="bg-sand">
      <div className="mx-auto max-w-[1200px] px-4 pb-12 pt-12 md:px-8 md:pb-14 md:pt-18">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow className="text-slate">Hiring on campus · Posted by verified businesses</Eyebrow>
            <h2 id="jobs-h" className="mt-2 font-serif text-title-lg font-semibold md:text-display-sm">
              <AtGrandthum name="Jobs" />
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/jobs" className="text-base font-semibold">
              All jobs <Arrow />
            </Link>
            <Link
              href="/dashboard/jobs/new"
              className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-forest px-5 text-sm font-semibold text-forest no-underline"
            >
              Post a job
            </Link>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Filter by job type" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const on = filter === f;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(f)}
                  className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] px-4 text-sm font-medium ${
                    on ? "border-forest bg-forest text-cream" : "border-sage bg-white text-forest"
                  }`}
                >
                  {f === "all" ? "All" : JOB_TYPE_LABEL[f]}
                </button>
              );
            })}
          </div>
          <p aria-live="polite" className="ml-2 text-sm text-slate">
            {shown.length} {shown.length === 1 ? "open role" : "open roles"}
          </p>
        </div>

        {shown.length === 0 ? (
          <p className="mt-6 rounded-card bg-white p-6 text-slate">No roles of this type right now.</p>
        ) : (
          <ul className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-5">
            {shown.map((j) => (
              <li key={j.title} className="flex flex-col gap-3 rounded-card bg-white p-6">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className={`grid size-11 flex-none place-items-center rounded-xl font-serif text-title-sm font-semibold ${BAND_TILE[j.band]}`}>
                    {j.initial}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{j.business}</span>
                    <span className="text-sm text-slate">{j.place}</span>
                  </span>
                </div>
                <h3 className="mt-1 font-serif text-title-sm font-semibold">{j.title}</h3>
                <p className="flex flex-wrap gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${TYPE_TAG[j.type]}`}>{JOB_TYPE_LABEL[j.type]}</span>
                  <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold">{j.workPattern}</span>
                </p>
                <p className="text-sm text-slate">{j.pay}</p>
                <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
                  <span className="text-sm text-slate">Apply by {j.applyBy}</span>
                  <Link
                    href={`/jobs`}
                    aria-label={`Apply for ${j.title} at ${j.business}`}
                    className="inline-flex min-h-11 items-center rounded-full bg-orange px-5 text-sm font-semibold text-white no-underline hover:bg-orange-dark hover:text-white"
                  >
                    Apply
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-5 text-sm text-slate">
          Your application goes only to the business that posted the job. Grandthum never shows resumes publicly.
        </p>
      </div>
    </section>
  );
}
