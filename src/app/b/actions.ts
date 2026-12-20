"use server";

import { getProfile } from "@/lib/data";
import { checkInquiry, type InquiryErrors } from "@/lib/inquiry";

export type InquiryState =
  | { status: "idle" }
  | { status: "error"; errors: InquiryErrors }
  | { status: "sent"; reference: string };

/**
 * Checks an inquiry again on the server (the browser checks it first).
 * Until the database is connected nothing is stored or sent: this only returns a reference.
 */
export async function sendInquiry(_prev: InquiryState, form: FormData): Promise<InquiryState> {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const profile = await getProfile(get("business"));
  if (!profile || !profile.claimed) {
    return { status: "error", errors: { message: "This business can't receive inquiries here yet." } };
  }

  const errors = checkInquiry({ name: get("name"), phone: get("phone"), message: get("message"), agree: form.get("agree") === "on" });
  if (Object.keys(errors).length) return { status: "error", errors };

  // TODO when the database is connected: store the inquiry with its topic and best
  // time, notify the owner, and rate-limit by phone number.
  const n = Math.floor(1000 + Math.random() * 9000);
  return { status: "sent", reference: `GT-${new Date().getFullYear() % 100}-${n}` };
}
