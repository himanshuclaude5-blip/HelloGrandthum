// Who is signed in to the members' area. Checked in server code on every request.
// TODO when Supabase Auth is connected: replace the sample cookie with the Supabase
// session, and find the member's business and role from the database.
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getMemberBusiness } from "@/lib/data";

export const SESSION_COOKIE = "gt_member";

export async function getSignedInMember() {
  const slug = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!slug) return null;
  const business = await getMemberBusiness(slug);
  return business ? { business, role: "owner" as const } : null;
}
export type SignedInMember = NonNullable<Awaited<ReturnType<typeof getSignedInMember>>>;

/** The signed-in member, or a redirect to the sign-in card. Every members' page calls this. */
export async function requireMember() {
  const member = await getSignedInMember();
  if (!member) redirect("/business#sign-in");
  return member;
}
