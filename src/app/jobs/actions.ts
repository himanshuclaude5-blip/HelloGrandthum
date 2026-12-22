"use server";

import { checkApplication, type ApplyErrors } from "@/lib/apply";
import { getJobs } from "@/lib/data";

export type ApplyState = { status: "idle" } | { status: "error"; errors: ApplyErrors } | { status: "gone" } | { status: "sent"; reference: string };

/**
 * Checks a job application again on the server (the popup checks it first).
 * Until the database is connected nothing is stored or sent: this only returns a reference.
 */
export async function sendApplication(_prev: ApplyState, form: FormData): Promise<ApplyState> {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const file = form.get("resume");
  const errors = checkApplication({
    name: get("name"),
    phone: get("phone"),
    email: get("email"),
    resume: file instanceof File ? file : null,
    agree: form.get("agree") === "on",
  });
  if (Object.keys(errors).length) return { status: "error", errors };

  const { jobs } = await getJobs();
  if (!jobs.some((j) => j.id === get("job"))) return { status: "gone" };

  // TODO when the database and storage are connected: check the file's real type and scan it,
  // keep it in private storage, store the application (job, name, phone, email, note, consent),
  // notify the business, rate-limit by phone number, and delete the resume RESUME_KEEP_DAYS
  // after the job closes.
  const n = Math.floor(1000 + Math.random() * 9000);
  return { status: "sent", reference: `GTJ-${new Date().getFullYear() % 100}-${n}` };
}
