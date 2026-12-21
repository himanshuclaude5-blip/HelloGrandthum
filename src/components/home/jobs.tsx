import Link from "next/link";
import { JobBoard } from "@/components/jobs/job-board";
import { Arrow, AtGrandthum, Eyebrow } from "@/components/ui";
import type { JobItem } from "@/lib/data";

export function Jobs({ jobs }: { jobs: JobItem[] }) {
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
          <Link href="/jobs" className="text-base font-semibold">
            All jobs <Arrow />
          </Link>
        </div>

        <JobBoard jobs={jobs} />
        <p className="mt-5 text-sm text-slate">
          Your application goes only to the business that posted the job. Grandthum never shows resumes publicly.
        </p>
      </div>
    </section>
  );
}
