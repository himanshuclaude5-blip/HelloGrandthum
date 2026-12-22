import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Board, BoardProvider, Directory, MemberEvents, NewPost } from "@/components/business/home-client";
import { FeaturedAd } from "@/components/business/featured";
import { PagePlaceholder } from "@/components/business/placeholder";
import { Eyebrow } from "@/components/ui";
import { getMembersHome } from "@/lib/data";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Members\u2019 home" };

export default function MembersHomePage() {
  return (
    <Suspense fallback={<PagePlaceholder label="Loading the members\u2019 home" />}>
      <Home />
    </Suspense>
  );
}

const greeting = (h: number) => (h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");

async function Home() {
  const { business: me } = await requireMember();
  const d = await getMembersHome(me.slug);

  const chips = [
    d.summary.passed > 0 && { href: "/business/hiring", text: `${d.summary.passed} ${d.summary.passed === 1 ? "candidate" : "candidates"} passed to you` },
  ].filter(Boolean) as { href: string; text: string }[];
  const n = d.summary.inquiries;
  const na = d.summary.applicants;

  return (
    <BoardProvider posts={d.posts} calendar={d.calendar} me={me}>
      <div className="mx-auto max-w-[1200px] px-4 pb-18 pt-8 md:px-8 md:pt-9">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <Eyebrow className="text-orange">{d.today}</Eyebrow>
            <h1 className="mt-2 font-serif text-title-lg font-semibold tracking-[-0.01em] md:text-display-sm">
              {greeting(d.hour)}, {me.shortName}
            </h1>
          </div>
          <NewPost />
        </div>
        {(n > 0 || na > 0 || chips.length > 0) && (
          <ul aria-label="For you today" className="mt-4 flex flex-wrap items-center gap-2.5">
            {n > 0 && (
              <li>
                <Link href="/business/your-business/inquiries" className="group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-orange py-1.5 pl-1.5 pr-5 text-[15px] font-semibold text-white no-underline shadow-[0_6px_16px_rgb(180_70_26/0.28)] hover:bg-orange-dark hover:text-white">
                  <span className="grid size-9 place-items-center rounded-full bg-white font-serif text-lg text-orange tabular-nums">{n}</span>
                  New {n === 1 ? "inquiry" : "inquiries"} waiting
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">→</span>
                </Link>
              </li>
            )}
            {na > 0 && (
              <li>
                <Link href="/business/your-business/applicants" className="group inline-flex min-h-12 items-center gap-2.5 rounded-full border-[1.5px] border-forest bg-white py-1 pl-1.5 pr-5 text-[15px] font-semibold text-forest no-underline hover:bg-sand hover:text-forest">
                  <span className="grid size-9 place-items-center rounded-full bg-forest font-serif text-lg text-cream tabular-nums">{na}</span>
                  New {na === 1 ? "applicant" : "applicants"}
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">→</span>
                </Link>
              </li>
            )}
            {chips.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-line-strong bg-white px-4 text-sm text-forest no-underline hover:border-forest hover:text-forest">
                  {c.text}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-9 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <Board />
          <aside className="grid gap-5">
            <MemberEvents events={d.events} />
            <Directory members={d.directory} total={d.memberCount} />
            <FeaturedAd ad={d.ad} />
          </aside>
        </div>
      </div>
    </BoardProvider>
  );
}
