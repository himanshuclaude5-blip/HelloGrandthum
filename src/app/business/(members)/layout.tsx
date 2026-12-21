import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { signOut } from "@/app/business/actions";
import { MembersNav } from "@/components/business/members-nav";
import { BAND_TILE } from "@/components/ui";
import { getMembersHome } from "@/lib/data";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Every members' page checks the sign-in on the server before anything is shown.
export default function MembersLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<MembersPlaceholder />}>
      <SignedIn>{children}</SignedIn>
    </Suspense>
  );
}

async function SignedIn({ children }: { children: ReactNode }) {
  const member = await requireMember();
  const b = member.business;
  const { summary } = await getMembersHome(b.slug);

  return (
    <>
      <div className="border-b-[1.5px] border-line-strong bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-8 gap-y-2 px-4 pt-2 md:flex-nowrap md:px-8 md:pt-0">
          <span className="hidden rounded-full bg-forest px-2.5 py-1 font-mono text-xs tracking-[0.1em] text-mustard md:inline">MEMBERS</span>
          <MembersNav inquiries={summary.inquiries} />
          <div className="ml-auto flex items-center gap-3 md:order-none">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className={`grid size-9 flex-none place-items-center rounded-full font-serif text-[17px] font-semibold ${BAND_TILE[b.band]}`}>
                {b.initial}
              </span>
              <p className="leading-tight">
                <span className="block text-sm font-semibold">{b.shortName}</span>
                <span className="block text-xs text-slate">
                  {member.role === "owner" ? "Owner" : "Staff"} · {b.unit}
                </span>
              </p>
            </div>
            <form action={signOut}>
              <button type="submit" className="inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-line-strong px-3.5 text-sm text-forest hover:border-forest">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </div>
      {children}
    </>
  );
}

function MembersPlaceholder() {
  return (
    <div aria-busy="true" aria-label="Loading the members' area">
      <div className="h-14 border-b-[1.5px] border-line-strong bg-white" />
      <div className="mx-auto max-w-[1200px] px-4 py-9 md:px-8">
        <div className="h-4 w-40 rounded bg-sand" />
        <div className="mt-3 h-11 w-96 max-w-full rounded bg-sand" />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="h-36 rounded-card bg-sand" />
          <div className="h-36 rounded-card bg-sand" />
        </div>
      </div>
    </div>
  );
}
