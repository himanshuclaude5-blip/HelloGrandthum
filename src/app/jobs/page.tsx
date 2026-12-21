import type { Metadata } from "next";
import Link from "next/link";
import { Rings } from "@/components/explore/rings";
import { JobBoard } from "@/components/jobs/job-board";
import { AtGrandthum, Eyebrow } from "@/components/ui";
import { getJobs } from "@/lib/data";

export const metadata: Metadata = {
  title: "Jobs at Grandthum",
  description: "Full-time, part-time and internship roles at verified offices and shops in IT Towers 1, 2, 3 and Retail Spaces, Grandthum.",
  alternates: { canonical: "/jobs" },
};

export default async function JobsPage() {
  const { jobs, towers } = await getJobs();

  return (
    <>
      <section aria-labelledby="jobs-page-h" className="dk relative overflow-hidden bg-forest text-cream">
        <Rings className="-right-20 -top-22" />
        <div className="relative mx-auto max-w-[1200px] px-4 py-12 md:px-8 md:py-14">
          <Eyebrow className="text-mustard">Hiring on campus · Posted by verified businesses</Eyebrow>
          <h1 id="jobs-page-h" className="mt-2 font-serif text-display-sm font-semibold tracking-[-0.01em] md:text-display">
            <AtGrandthum name="Jobs" atClass="text-mustard" />
          </h1>
          <p className="mt-3 max-w-[560px] text-lg leading-normal text-mist">
            {jobs.length} open roles at offices and shops across IT Towers 1, 2, 3 and Retail Spaces.
          </p>
        </div>
      </section>

      <section aria-label="Open roles" className="bg-sand">
        <div className="mx-auto max-w-[1200px] px-4 pb-18 pt-4 md:px-8 md:pt-6">
          <JobBoard jobs={jobs} towers={towers} />
          <p className="mt-6 text-sm text-slate">
            Your application goes only to the business that posted the job. Grandthum never shows resumes publicly.
          </p>
          <p className="mt-2 text-sm text-slate">
            Hiring at Grandthum? Owners post jobs from <Link href="/business#sign-in">For Businesses</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
