"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { RESUME_KEEP_DAYS } from "@/lib/apply";
import type { ApplicantJob } from "@/lib/data";
import { JOB_TYPE_LABEL } from "@/lib/labels";

type Applicant = ApplicantJob["applicants"][number];
type Status = Applicant["status"];

const FILTERS = [
  ["all", "All"],
  ["new", "New"],
  ["shortlisted", "Shortlisted"],
  ["rejected", "Not a fit"],
] as const;
type Filter = (typeof FILTERS)[number][0];

const RESUME = (id: string) => `/business/your-business/applicants/${id}/resume`;
const outline = "inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-line-strong bg-white px-4.5 text-sm font-semibold text-forest no-underline hover:border-forest hover:text-forest";

/**
 * People who applied to the business's jobs, newest first under each job.
 * TODO when the database is connected: store Shortlist and Not a fit.
 */
export function Applicants({ jobs }: { jobs: ApplicantJob[] }) {
  const everyone = jobs.flatMap((j) => j.applicants);
  const [status, setStatus] = useState<Record<string, Status>>(() => Object.fromEntries(everyone.map((a) => [a.id, a.status])));
  const [filter, setFilter] = useState<Filter>("all");
  const [said, setSaid] = useState("");
  const [viewing, setViewing] = useState<Applicant | null>(null);
  const viewer = useRef<HTMLDialogElement>(null);

  const count = (f: Filter) => everyone.filter((a) => f === "all" || status[a.id] === f).length;

  function mark(a: Applicant, to: "shortlisted" | "rejected") {
    // Pressing the same button again puts the applicant back to New.
    const next: Status = status[a.id] === to ? "new" : to;
    setStatus({ ...status, [a.id]: next });
    setSaid(`${a.name} is ${next === "new" ? "back in New" : next === "shortlisted" ? "shortlisted" : "marked as not a fit"}.`);
  }

  function view(a: Applicant) {
    setViewing(a);
    viewer.current?.showModal();
  }

  return (
    <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section aria-labelledby="ap-h" className="min-w-0">
        <h2 id="ap-h" className="font-serif text-title font-semibold">
          Applicants
        </h2>
        <p className="mt-1 text-[15px] text-slate">People who applied to your jobs on Jobs@Grandthum.</p>

        <p role="status" className="sr-only">
          {said}
        </p>

        {jobs.length === 0 ? (
          <p className="mt-5 rounded-card border-[1.5px] border-dashed border-line-strong bg-white px-6 py-8 text-center text-[15px]">
            You have no open jobs right now. When you post one, applicants appear here.
          </p>
        ) : (
          <>
            {everyone.length > 0 && (
              <div role="group" aria-label="Show" className="mt-4 flex flex-wrap gap-2">
                {FILTERS.map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={filter === key}
                    onClick={() => setFilter(key)}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] border-line-strong bg-white px-4 text-sm text-forest hover:border-forest aria-pressed:border-forest aria-pressed:bg-forest aria-pressed:text-cream"
                  >
                    {label} <span className="tabular-nums opacity-80">{count(key)}</span>
                  </button>
                ))}
              </div>
            )}
            {jobs.map((j) => {
              const shown = j.applicants.filter((a) => filter === "all" || status[a.id] === filter);
              return (
                <section key={j.id} id={j.id} aria-labelledby={`${j.id}-h`} className="mt-7 scroll-mt-6">
                  <h3 id={`${j.id}-h`} className="font-serif text-title-sm font-semibold">
                    {j.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-slate">
                    {JOB_TYPE_LABEL[j.type]} · Apply by {j.applyBy} · {j.applicants.length} {j.applicants.length === 1 ? "applicant" : "applicants"}
                  </p>
                  {shown.length === 0 ? (
                    <p className="mt-3.5 rounded-card border-[1.5px] border-dashed border-line-strong bg-white px-6 py-8 text-center text-[15px]">
                      {j.applicants.length === 0 ? "No one has applied yet." : filter === "new" ? "You\u2019ve looked at everyone. New applicants show here first." : "No applicants marked like this yet."}
                    </p>
                  ) : (
                    <ul className="mt-3.5 grid gap-4">
                      {shown.map((a) => (
                        <ApplicantCard key={a.id} a={a} job={j.title} status={status[a.id]} onMark={(to) => mark(a, to)} onView={() => view(a)} />
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </>
        )}
      </section>

      <aside className="grid gap-5">
        <section aria-labelledby="pr-h" className="dk rounded-card bg-forest px-6 py-5.5 text-cream">
          <h2 id="pr-h" className="font-serif text-title-sm font-semibold">
            Resumes are private
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-mist">
            Only your business can open them. They&rsquo;re deleted {RESUME_KEEP_DAYS} days after the job closes, so download any you need to keep.
          </p>
        </section>
        <section aria-labelledby="gk-h" className="rounded-card border-[1.5px] border-line-strong bg-white px-6 py-5.5">
          <h2 id="gk-h" className="font-serif text-title-sm font-semibold">
            Good to know
          </h2>
          <ul className="mt-2.5 grid gap-2.5 text-[15px] leading-relaxed">
            <li>Applicants aren&rsquo;t told when you shortlist them or mark them as not a fit.</li>
            <li>
              Met someone good you can&rsquo;t hire? <Link href="/business/hiring#refer">Pass them on</Link> to a neighbour, if they agree.
            </li>
          </ul>
        </section>
      </aside>

      <dialog
        ref={viewer}
        aria-labelledby="rv-h"
        onClose={() => setViewing(null)}
        onClick={(e) => {
          if (e.target === viewer.current) viewer.current.close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-[860px] rounded-card bg-white p-0 text-forest shadow-[0_18px_48px_rgb(18_48_42/0.28)] backdrop:bg-forest/55"
      >
        {viewing && <ResumeViewer a={viewing} onClose={() => viewer.current?.close()} />}
      </dialog>
    </div>
  );
}

function ApplicantCard({ a, job, status, onMark, onView }: { a: Applicant; job: string; status: Status; onMark: (to: "shortlisted" | "rejected") => void; onView: () => void }) {
  const first = a.name.split(" ")[0];
  const digits = a.phone.replace(/\D/g, "");
  const mark = (on: boolean, look: string) => `inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] px-4 text-sm font-semibold ${on ? look : "border-line-strong bg-white hover:border-forest"}`;
  const tick = (
    <svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="m5 12 5 5 9-10" />
    </svg>
  );
  return (
    <li className={`rounded-card border-[1.5px] bg-white px-5 py-5 sm:px-6 ${status === "new" ? "border-forest" : "border-line-strong"}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h4 className="flex flex-wrap items-center gap-2 text-[17px] font-semibold">
            {status === "new" && <span className="rounded-full bg-orange px-2 py-0.5 text-xs font-semibold text-white">New</span>}
            {a.name}
          </h4>
          <p className="mt-1 text-[13px] text-slate">
            Applied {a.ago}
          </p>
        </div>
        <div role="group" aria-label={`Sort ${a.name}`} className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={status === "shortlisted"} onClick={() => onMark("shortlisted")} className={mark(status === "shortlisted", "border-success bg-leaf text-success")}>
            {status === "shortlisted" && tick}
            {status === "shortlisted" ? "Shortlisted" : "Shortlist"}
          </button>
          <button type="button" aria-pressed={status === "rejected"} onClick={() => onMark("rejected")} className={mark(status === "rejected", "border-slate bg-sand text-forest")}>
            {status === "rejected" && tick}
            Not a fit
          </button>
        </div>
      </div>
      {a.note && <p className="mt-3 max-w-[64ch] text-[15px] leading-relaxed">{a.note}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button type="button" aria-haspopup="dialog" onClick={onView} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-orange px-4.5 text-sm font-semibold text-white hover:bg-orange-dark">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />
          </svg>
          View resume<span className="sr-only">: {a.name}</span>
        </button>
        <a href={`tel:+91${digits}`} className={outline}>
          Call {a.phone}
        </a>
        <a href={`https://wa.me/91${digits}?text=${encodeURIComponent(`Hello ${first}, thank you for applying for ${job}.`)}`} target="_blank" rel="noreferrer" className={outline}>
          WhatsApp<span className="sr-only"> {first} (opens WhatsApp)</span>
        </a>
        {a.email && (
          <a href={`mailto:${a.email}?subject=${encodeURIComponent(`Your application: ${job}`)}`} className={outline}>
            Email<span className="sr-only"> {first}</span>
          </a>
        )}
      </div>
    </li>
  );
}

/** The resume on the page where the browser can show PDFs; otherwise buttons to open or download it. */
function ResumeViewer({ a, onClose }: { a: Applicant; onClose: () => void }) {
  // Only rendered after a click, so the browser is always there to ask. Phones usually can't show a PDF inside a page.
  const canShow = a.fileName.endsWith(".pdf") && navigator.pdfViewerEnabled;
  return (
    <div className="px-5 pb-5 pt-4.5 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 id="rv-h" className="font-serif text-title-sm font-semibold">
            {a.name}&rsquo;s resume
          </h2>
          <p className="mt-1 break-all text-sm text-slate">{a.fileName}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="-mr-2.5 -mt-1 grid size-11 flex-none cursor-pointer place-items-center rounded-full text-slate hover:bg-sand hover:text-forest">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      {canShow ? (
        <iframe src={`${RESUME(a.id)}#toolbar=0&navpanes=0`} title={`${a.name}\u2019s resume`} className="mt-4 h-[min(68dvh,820px)] w-full rounded-xl border-[1.5px] border-line-strong bg-sand" />
      ) : (
        <p className="mt-4 rounded-xl bg-sand px-4 py-5 text-[15px]">This browser can&rsquo;t show the resume here. Open it in a new tab or download it.</p>
      )}
      <div className="mt-4 flex flex-wrap gap-2.5">
        <a href={`${RESUME(a.id)}?download`} download={a.fileName} className="inline-flex min-h-11 items-center rounded-full bg-orange px-5 text-sm font-semibold text-white no-underline hover:bg-orange-dark hover:text-white">
          Download
        </a>
        <a href={RESUME(a.id)} target="_blank" rel="noreferrer" className={outline}>
          Open in a new tab
        </a>
      </div>
    </div>
  );
}
