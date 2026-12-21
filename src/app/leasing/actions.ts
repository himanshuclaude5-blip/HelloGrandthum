"use server";

import { checkLeasing, type LeasingErrors } from "@/lib/leasing";

export type LeasingState = { status: "idle" } | { status: "error"; errors: LeasingErrors } | { status: "sent"; reference: string };

/**
 * Checks a leasing inquiry again on the server (the popup checks it first).
 * Until the database is connected nothing is stored or sent: this only returns a reference.
 */
export async function sendLeasingInquiry(_prev: LeasingState, form: FormData): Promise<LeasingState> {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const errors = checkLeasing({ name: get("name"), phone: get("phone"), agree: form.get("agree") === "on" });
  if (Object.keys(errors).length) return { status: "error", errors };

  // TODO when the database is connected: store the inquiry (kind, size, unit, company,
  // message), notify the Grandthum leasing team, and rate-limit by phone number.
  const n = Math.floor(1000 + Math.random() * 9000);
  return { status: "sent", reference: `GTL-${new Date().getFullYear() % 100}-${n}` };
}
