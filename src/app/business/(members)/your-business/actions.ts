"use server";

import { checkProfile, readProfile, type ProfileErrors } from "@/lib/profile-edit";
import { requireMember } from "@/lib/session";

export type ProfileState = { status: "idle" } | { status: "error"; errors: ProfileErrors } | { status: "saved"; at: string };

/** Saves the owner's profile changes. Only the owner may change the profile. */
export async function saveProfile(_prev: ProfileState, form: FormData): Promise<ProfileState> {
  const { role } = await requireMember();
  if (role !== "owner") return { status: "error", errors: { form: "Only the owner can change the profile." } };
  const values = readProfile(form);
  const errors = checkProfile(values);
  if (Object.keys(errors).length) return { status: "error", errors };
  // TODO when the database is connected: update the business row and its services, and
  // send changes to the name-bearing fields for Grandthum to check again.
  const at = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" }).format(new Date());
  return { status: "saved", at };
}
