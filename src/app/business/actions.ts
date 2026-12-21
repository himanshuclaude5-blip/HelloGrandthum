"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { checkClaim, checkSignIn, maskPhone, type ClaimErrors, type SignInErrors } from "@/lib/business-forms";
import { getClaimList } from "@/lib/data";
import { SAMPLE_MEMBER } from "@/lib/members-sample";
import { SESSION_COOKIE } from "@/lib/session";

export type SignInState = { status: "idle" } | { status: "error"; errors: SignInErrors };

/**
 * Signs a member in with their mobile number and the code sent to it.
 * Until Supabase phone sign-in is connected no code is sent: any 6 digits sign in
 * to the sample business, so the members' pages can be tried out.
 */
export async function signIn(_prev: SignInState, form: FormData): Promise<SignInState> {
  const phone = String(form.get("phone") ?? "");
  const code = String(form.get("code") ?? "");
  const errors = checkSignIn(phone, code);
  if (Object.keys(errors).length) return { status: "error", errors };

  // TODO when Supabase Auth is connected: verify the code with supabase.auth.verifyOtp
  // and look up the business this number owns or works for.
  (await cookies()).set(SESSION_COOKIE, SAMPLE_MEMBER.business, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/business/home");
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/business");
}

export type ClaimState =
  | { status: "idle" }
  | { status: "error"; errors: ClaimErrors }
  | { status: "sent"; business: string; unit: string; phone: string };

/**
 * Checks a claim on a listing: the person, their number and a document showing the unit.
 * Until the database and storage are connected nothing is kept, the file included.
 */
export async function claimBusiness(_prev: ClaimState, form: FormData): Promise<ClaimState> {
  const slug = String(form.get("business") ?? "");
  const listing = (await getClaimList()).find((b) => b.slug === slug);
  if (!listing) return { status: "error", errors: { business: "Pick your business from the search results." } };
  if (listing.member) return { status: "error", errors: { business: `${listing.name} already has an owner on the network.` } };

  const file = form.get("proof");
  const proof = file instanceof File && file.size > 0 ? { size: file.size, type: file.type } : null;
  const name = String(form.get("name") ?? "");
  const phone = String(form.get("phone") ?? "");
  const errors = checkClaim({ name, phone, file: proof });
  if (Object.keys(errors).length) return { status: "error", errors };

  // TODO when the database and storage are connected: save the claim to the admin
  // verification queue, keep the document privately until it is checked, then delete it.
  return { status: "sent", business: listing.name, unit: listing.unit, phone: maskPhone(phone) };
}
