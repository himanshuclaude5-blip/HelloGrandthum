"use client";

import { useActionState, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { sendApplication, type ApplyState } from "@/app/jobs/actions";
import { checkApplication, RESUME_ACCEPT, RESUME_KEEP_DAYS, type ApplyErrors, type ApplyField } from "@/lib/apply";
import type { JobItem } from "@/lib/data";

/** The Apply button on a job, and the form it opens. The application goes only to the business that posted the job. */
export function Apply({ job }: { job: JobItem }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // A new key on every close gives the next opening a fresh, empty form.
  const [round, setRound] = useState(0);
  const id = useId();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Apply for ${job.title} at ${job.business}`}
        onClick={() => dialog.current?.showModal()}
        className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-orange px-5 text-sm font-semibold text-white hover:bg-orange-dark"
      >
        Apply
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-h`}
        onClose={() => setRound((r) => r + 1)}
        onClick={(e) => {
          // A click on the dimmed backdrop lands on the dialog itself: close it.
          if (e.target === dialog.current) dialog.current.close();
        }}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[520px] overflow-y-auto rounded-card bg-white p-0 text-forest shadow-[0_18px_48px_rgb(18_48_42/0.28)] backdrop:bg-forest/55"
      >
        <ApplyForm key={round} id={id} job={job} onClose={() => dialog.current?.close()} />
      </dialog>
    </>
  );
}

const ORDER: ApplyField[] = ["name", "phone", "email", "resume", "agree"];
const SUMMARY: Record<ApplyField, string> = {
  name: "Enter your name",
  phone: "Enter a 10-digit mobile number",
  email: "Check your email address",
  resume: "Attach your resume, a PDF or Word file up to 4 MB",
  agree: "Tick the box to share your details",
};

const fileSize = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

function ApplyForm({ id, job, onClose }: { id: string; job: JobItem; onClose: () => void }) {
  const [state, action, pending] = useActionState<ApplyState, FormData>(sendApplication, { status: "idle" });
  const [values, setValues] = useState({ name: "", phone: "", email: "", note: "", agree: false });
  const [resume, setResume] = useState<File | null>(null);
  const [clientErrors, setClientErrors] = useState<ApplyErrors | null>(null);
  const summary = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLButtonElement>(null);

  const errors: ApplyErrors = clientErrors ?? (state.status === "error" ? state.errors : {});
  const errorList = ORDER.filter((f) => errors[f]);
  const fid = (f: string) => `${id}-${f}`;

  useEffect(() => {
    if (state.status === "error" || state.status === "gone") summary.current?.focus();
    if (state.status === "sent") done.current?.focus();
  }, [state]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const found = checkApplication({ ...values, resume });
    if (Object.keys(found).length) {
      e.preventDefault();
      setClientErrors(found);
      requestAnimationFrame(() => summary.current?.focus());
    } else {
      setClientErrors(null);
    }
  }

  // Clear a field's error as soon as it's changed.
  function clear(f: ApplyField) {
    if (clientErrors?.[f]) {
      const next = { ...clientErrors };
      delete next[f];
      setClientErrors(next);
    }
  }
  function set<K extends keyof typeof values>(k: K, v: (typeof values)[K]) {
    setValues((s) => ({ ...s, [k]: v }));
    if (k !== "note") clear(k as ApplyField);
  }

  const field = "mt-1.5 block w-full rounded-xl border-[1.5px] bg-white px-3.5 text-base placeholder:text-slate/70";
  const bad = (f: ApplyField) => (errors[f] ? "border-orange shadow-[0_0_0_2px_#F2A27C]" : "border-line-strong");
  const described = (f: ApplyField, hint?: string) => [hint, errors[f] && `${fid(f)}-error`].filter(Boolean).join(" ") || undefined;
  const err = (f: ApplyField) =>
    errors[f] ? (
      <p id={`${fid(f)}-error`} className="mt-1.5 text-sm font-semibold text-orange-dark">
        {errors[f]}
      </p>
    ) : null;

  const header = (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 id={`${id}-h`} className="font-serif text-title-sm font-semibold">
          Apply: {job.title}
        </h2>
        <p className="mt-1 text-sm text-slate">
          {job.business} · {job.place} · Apply by {job.applyBy}
        </p>
      </div>
      <button type="button" onClick={onClose} aria-label="Close" className="-mr-2.5 -mt-1 grid size-11 flex-none cursor-pointer place-items-center rounded-full text-slate hover:bg-sand hover:text-forest">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  );

  if (state.status === "sent") {
    return (
      <div className="px-5 pb-6 pt-4.5 sm:px-6">
        {header}
        <div role="status" className="mt-4 rounded-2xl bg-leaf p-4.5">
          <p className="text-[17px] font-semibold text-success">Application sent</p>
          <p className="mt-1.5 text-[15px] leading-normal">
            {job.business} has your details and resume, and will contact you if they&rsquo;d like to meet. Your reference is {state.reference}.
          </p>
        </div>
        <button ref={done} type="button" onClick={onClose} className="mt-4 inline-flex min-h-12 cursor-pointer items-center rounded-full bg-forest px-6 font-semibold text-cream hover:bg-forest-2">
          Done
        </button>
      </div>
    );
  }

  return (
    <form
      action={(form) => {
        // The file box can be emptied by the browser after a failed send, so send the file we kept.
        if (resume) form.set("resume", resume);
        action(form);
      }}
      onSubmit={onSubmit}
      noValidate
      className="px-5 pb-5.5 pt-4.5 sm:px-6"
    >
      {header}
      <input type="hidden" name="job" value={job.id} />

      {(errorList.length > 0 || state.status === "gone") && (
        <div ref={summary} tabIndex={-1} role="alert" className="mt-4 rounded-xl border-l-6 border-orange bg-cream px-4 py-3.5">
          {errorList.length > 0 ? (
            <>
              <p className="font-semibold">{errorList.length === 1 ? "There is 1 thing to fix" : `There are ${errorList.length} things to fix`}</p>
              <ul className="mt-1.5 list-disc pl-4.5 text-sm leading-relaxed">
                {errorList.map((f) => (
                  <li key={f}>
                    <a href={`#${fid(f)}`}>{SUMMARY[f]}</a>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="font-semibold">This job has closed, so your application wasn&rsquo;t sent.</p>
          )}
        </div>
      )}

      <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor={fid("name")} className="block text-sm font-semibold">
            Your name
          </label>
          <input id={fid("name")} name="name" autoComplete="name" maxLength={120} value={values.name} onChange={(e) => set("name", e.target.value)} aria-invalid={!!errors.name} aria-describedby={described("name")} className={`${field} ${bad("name")} min-h-12`} />
          {err("name")}
        </div>
        <div>
          <label htmlFor={fid("phone")} className="block text-sm font-semibold">
            Mobile number
          </label>
          <input id={fid("phone")} name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10 digits" value={values.phone} onChange={(e) => set("phone", e.target.value)} aria-invalid={!!errors.phone} aria-describedby={described("phone")} className={`${field} ${bad("phone")} min-h-12`} />
          {err("phone")}
        </div>
      </div>

      <label htmlFor={fid("email")} className="mt-3.5 block text-sm font-semibold">
        Email <span className="font-normal text-slate">(optional)</span>
      </label>
      <input id={fid("email")} name="email" type="email" autoComplete="email" maxLength={200} value={values.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!errors.email} aria-describedby={described("email")} className={`${field} ${bad("email")} min-h-12`} />
      {err("email")}

      <p className="mt-3.5 text-sm font-semibold">Resume</p>
      <div className="relative">
        <input
          id={fid("resume")}
          name="resume"
          type="file"
          accept={RESUME_ACCEPT}
          aria-label="Attach your resume"
          onChange={(e) => {
            const picked = e.target.files?.[0];
            if (!picked) return;
            setResume(picked);
            clear("resume");
          }}
          aria-invalid={!!errors.resume}
          aria-describedby={described("resume", fid("resume-hint"))}
          className="peer sr-only"
        />
        <label
          htmlFor={fid("resume")}
          className={`mt-1.5 flex min-h-13 cursor-pointer items-center justify-center gap-2.5 rounded-2xl border-[1.5px] px-4 text-[15px] font-semibold peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-forest ${
            errors.resume ? "border-dashed border-orange bg-white text-orange-dark" : resume ? "border-success bg-leaf text-success" : "border-dashed border-bronze bg-white text-forest hover:border-forest"
          }`}
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="flex-none">
            <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
          </svg>
          <span className="min-w-0 truncate">{resume ? resume.name : "Attach your resume"}</span>
          {resume && <span className="flex-none">· {fileSize(resume.size)} · Change</span>}
        </label>
      </div>
      {err("resume")}
      <p id={fid("resume-hint")} className="mt-2 text-[13px] text-slate">
        PDF or Word, up to 4 MB. Only {job.business} can open it, and it&rsquo;s deleted {RESUME_KEEP_DAYS} days after the job closes.
      </p>

      <label htmlFor={fid("note")} className="mt-3.5 block text-sm font-semibold">
        A short note <span className="font-normal text-slate">(optional)</span>
      </label>
      <textarea id={fid("note")} name="note" rows={2} maxLength={600} value={values.note} onChange={(e) => set("note", e.target.value)} placeholder="Like: why this job suits you, or when you can start" className={`${field} resize-y border-line-strong py-2.5`} />

      <label className="mt-3.5 flex cursor-pointer items-start gap-2.5 text-sm leading-snug">
        <input id={fid("agree")} name="agree" type="checkbox" checked={values.agree} onChange={(e) => set("agree", e.target.checked)} aria-invalid={!!errors.agree} aria-describedby={described("agree")} className="m-0 size-5.5 flex-none accent-forest" />
        <span>I agree to share these details and my resume with {job.business} for this job.</span>
      </label>
      {err("agree")}

      <div className="mt-4.5 flex justify-end">
        <button type="submit" disabled={pending} className="inline-flex min-h-12 cursor-pointer items-center rounded-full bg-orange px-6 font-semibold text-white hover:bg-orange-dark disabled:cursor-wait disabled:opacity-80">
          {pending ? "Sending\u2026" : "Send application"}
        </button>
      </div>
    </form>
  );
}
