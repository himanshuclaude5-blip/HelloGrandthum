import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Board, Directory, MemberEvents } from "@/components/business/home-client";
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
    d.summary.inquiries > 0 && { href: "/business/your-business", text: `${d.summary.inquiries} new ${d.summary.inquiries === 1 ? "inquiry" : "inquiries"}`, dot: true },
    d.summary.booking && { href: "/business/bookings", text: d.summary.booking, dot: false },
    d.summary.passed > 0 && { href: "/business/hiring", text: `${d.summary.passed} ${d.summary.passed === 1 ? "candidate" : "candidates"} passed to you`, dot: false },
  ].filter(Boolean) as { href: string; text: string; dot: boolean }[];

  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-18 pt-8 md:px-8 md:pt-9">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <Eyebrow className="text-orange">{d.today}</Eyebrow>
          <h1 className="mt-2 font-serif text-title-lg font-semibold tracking-[-0.01em] md:text-display-sm">
            {greeting(d.hour)}, {me.shortName}
          </h1>
        </div>
        {chips.length > 0 && (
          <ul aria-label="For you today" className="flex flex-wrap gap-2.5">
            {chips.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-line-strong bg-white px-4 text-sm text-forest no-underline hover:border-forest hover:text-forest">
                  {c.dot && <span aria-hidden="true" className="size-2 rounded-full bg-orange" />}
                  <span className={c.dot ? "font-semibold" : ""}>{c.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <section aria-labelledby="nt-h" className="mt-7">
        <h2 id="nt-h">
          <Eyebrow className="text-slate">Building notices</Eyebrow>
        </h2>
        <ul className="mt-3 grid gap-4 md:grid-cols-2">
          {d.notices.map((n) => (
            <li key={n.title} className="dk rounded-card border-l-8 border-mustard bg-forest px-6 py-5.5 text-cream">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-mustard px-2.5 py-0.5 text-xs font-semibold text-forest">Official</span>
                {n.pinned && <span className="rounded-full bg-forest-2 px-2.5 py-0.5 text-xs font-semibold text-cream">Pinned</span>}
                <span className="text-[13px] text-mist">
                  {n.postedBy} · {n.posted}
                </span>
              </div>
              <p className="mt-3 font-serif text-[21px] font-semibold leading-snug">{n.title}</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-mist">{n.body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-2.5 text-sm">
          <Link href="/#happening">All notices ({d.noticeCount})</Link>
        </p>
      </section>

      <div className="mt-9 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Board posts={d.posts} me={me} />
        <aside className="grid gap-5">
          <MemberEvents events={d.events} />
          <Directory members={d.directory} total={d.memberCount} />
          <section aria-labelledby="dg-h" className="rounded-card border-[1.5px] border-line-strong bg-sand px-6 py-5.5">
            <h2 id="dg-h" className="text-base font-semibold">
              How we tell you
            </h2>
            <dl className="mt-2.5 grid grid-cols-[auto_1fr] gap-x-3.5 gap-y-1.5 text-sm leading-normal">
              <dt className="text-slate">Official notices</dt>
              <dd className="font-semibold">Straight away, on WhatsApp</dd>
              <dt className="text-slate">Everything else</dt>
              <dd className="font-semibold">Daily digest at 9 am</dd>
            </dl>
            <p className="mt-3 text-sm text-slate">You can change this once notifications are connected.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
