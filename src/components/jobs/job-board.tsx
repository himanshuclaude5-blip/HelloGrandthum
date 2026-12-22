"use client";

import Link from "next/link";
import { useState } from "react";
import { Apply } from "@/components/jobs/apply";
import { BAND_TILE } from "@/components/ui";
import { APPLICATIONS_OPEN } from "@/lib/apply";
import type { JobItem } from "@/lib/data";
import type { TowerSlug } from "@/lib/sample-data";
import { JOB_TYPE_LABEL, type JobTypeKey } from "@/lib/labels";

const TYPES: ("all" | JobTypeKey)[] = ["all", "full_time", "part_time", "internship"];

const TYPE_TAG: Record<JobTypeKey, string> = {
  full_time: "bg-forest text-cream",
  part_time: "bg-mustard text-forest",
  internship: "border-[1.5px] border-forest bg-cream text-forest",
};

const chip = (on: boolean) =>
  `inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] px-4 text-sm font-medium ${
    on ? "border-forest bg-forest text-cream" : "border-sage bg-white text-forest hover:border-forest"
  }`;

/**
 * Open roles with a job type filter, and a building filter when towers are given.
 * Used by Jobs@Grandthum on the home page and by the /jobs page.
 */
export function JobBoard({ jobs, towers }: { jobs: JobItem[]; towers?: { slug: TowerSlug; name: string }[] }) {
  const [type, setType] = useState<"all" | JobTypeKey>("all");
  const [tower, setTower] = useState<"all" | TowerSlug>("all");
  const shown = jobs.filter((j) => (type === "all" || j.type === type) && (tower === "all" || j.tower === tower));

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div role="group" aria-label="Filter by job type" className="flex flex-wrap gap-2">
          {TYPES.map((f) => (
            <button key={f} type="button" aria-pressed={type === f} onClick={() => setType(f)} className={chip(type === f)}>
              {f === "all" ? "All" : JOB_TYPE_LABEL[f]}
            </button>
          ))}
        </div>
        {towers && (
          <div role="group" aria-label="Filter by building" className="flex flex-wrap gap-2">
            {[{ slug: "all" as const, name: "All buildings" }, ...towers].map((t) => (
              <button key={t.slug} type="button" aria-pressed={tower === t.slug} onClick={() => setTower(t.slug)} className={chip(tower === t.slug)}>
                {t.name}
              </button>
            ))}
          </div>
        )}
        <p aria-live="polite" className="text-sm text-slate">
          {shown.length} {shown.length === 1 ? "open role" : "open roles"}
        </p>
      </div>

      {shown.length === 0 ? (
        <p className="mt-6 rounded-card bg-white p-6 text-slate">No roles like this right now. Try another filter.</p>
      ) : (
        <ul className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-5">
          {shown.map((j) => (
            <li key={j.id} className="flex flex-col gap-3 rounded-card bg-white p-6">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className={`grid size-11 flex-none place-items-center rounded-xl font-serif text-title-sm font-semibold ${BAND_TILE[j.band]}`}>
                  {j.initial}
                </span>
                <span className="min-w-0">
                  <Link href={`/b/${j.businessSlug}`} className="block text-sm font-semibold text-forest no-underline hover:underline">
                    {j.business}
                  </Link>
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
                {APPLICATIONS_OPEN ? (
                  <Apply job={j} />
                ) : (
                  <Link
                    href={`/b/${j.businessSlug}#contact`}
                    aria-label={`Apply for ${j.title} at ${j.business}`}
                    className="inline-flex min-h-11 items-center rounded-full bg-orange px-5 text-sm font-semibold text-white no-underline hover:bg-orange-dark hover:text-white"
                  >
                    Apply
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
