import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Insights } from "@/components/business/insights";
import { PagePlaceholder } from "@/components/business/placeholder";
import { BAND_TILE, Eyebrow } from "@/components/ui";
import { getMemberInsights } from "@/lib/data";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Your business" };

export default function YourBusinessPage() {
  return (
    <Suspense fallback={<PagePlaceholder label="Loading your business" />}>
      <YourBusiness />
    </Suspense>
  );
}

// Listing, inquiries, offers and jobs, and team come with the owner dashboard (build phase 3).
const SECTIONS = ["Listing", "Inquiries", "Offers and jobs", "Insights", "Team"] as const;

async function YourBusiness() {
  const { business: me, role } = await requireMember();
  const owner = role === "owner";
  const d = owner ? await getMemberInsights() : null;
  const unread = d ? d.inquiries.filter((q) => q.unread).length : 0;

  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-18 pt-8 md:px-8 md:pt-9">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="flex items-center gap-4.5">
          <span aria-hidden="true" className={`grid size-16 flex-none place-items-center rounded-[20px] font-serif text-[32px] font-semibold ${BAND_TILE[me.band]}`}>
            {me.initial}
          </span>
          <div>
            <Eyebrow className="text-orange">Your business · {me.place}</Eyebrow>
            <h1 className="mt-1.5 font-serif text-title-lg font-semibold tracking-[-0.01em] md:text-[40px] md:leading-[1.05]">{me.name}</h1>
          </div>
        </div>
        <Link href={`/b/${me.slug}`} className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-forest px-4.5 text-sm font-semibold text-forest no-underline hover:bg-sand hover:text-forest">
          View your public page
        </Link>
      </div>

      <nav aria-label="Your business" className="mt-6 overflow-x-auto border-b-[1.5px] border-line-strong [scrollbar-width:none]">
        <ul className="flex gap-1">
          {SECTIONS.map((s) =>
            s === "Insights" ? (
              <li key={s} className="flex-none">
                <span aria-current="page" className="inline-flex min-h-12 items-center px-4 text-[15px] font-semibold shadow-[inset_0_-3px_0_var(--color-orange)]">
                  {s}
                </span>
              </li>
            ) : (
              <li key={s} className="flex-none">
                <span aria-disabled="true" className="inline-flex min-h-12 cursor-default items-center gap-2 px-4 text-[15px] text-slate">
                  {s}
                  {s === "Inquiries" && unread > 0 && <span className="rounded-full bg-orange px-2 py-0.5 text-xs font-semibold text-white">{unread} new</span>}
                  <span className="rounded-full bg-sand px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide">Soon</span>
                </span>
              </li>
            ),
          )}
        </ul>
      </nav>

      {!d ? (
        <p className="mt-8 rounded-card bg-sand px-6 py-5 text-base">Only the owner of {me.name} can see insights. Ask them if you need the numbers.</p>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="grid min-w-0 gap-7">
            <Insights d={d} />
          </div>
          <aside className="grid gap-5 lg:mt-7">
            <section aria-labelledby="src-h" className="rounded-card border-[1.5px] border-line-strong bg-white px-6 py-5.5">
              <h2 id="src-h" className="font-serif text-title-sm font-semibold">
                How people found you
              </h2>
              <p className="mt-1 text-[13px] text-slate">Profile views this month</p>
              <ul className="mt-3.5 grid gap-3">
                {d.sources.map((s) => (
                  <li key={s.label}>
                    <div className="flex justify-between text-sm">
                      <span>{s.label}</span>
                      <span className="font-semibold tabular-nums">{s.pct}%</span>
                    </div>
                    <div aria-hidden="true" className="mt-1.5 h-2.5 rounded-full bg-sand">
                      <div className="h-2.5 rounded-full bg-forest" style={{ width: `${s.pct}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="tq-h" className="rounded-card border-[1.5px] border-line-strong bg-white px-6 py-5.5">
              <h2 id="tq-h" className="font-serif text-title-sm font-semibold">
                What people ask about
              </h2>
              <p className="mt-1 text-[13px] text-slate">Topics picked in inquiries, last 6 months</p>
              <ol className="mt-3">
                {d.topics.map((t) => (
                  <li key={t.label} className="flex justify-between border-t border-line py-2.5 text-[15px]">
                    <span>{t.label}</span>
                    <strong className="tabular-nums">{t.count}</strong>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="iq-h" className="dk rounded-card bg-forest px-6 py-5.5 text-cream">
              <h2 id="iq-h" className="font-serif text-title-sm font-semibold">
                Latest inquiries
              </h2>
              {d.inquiries.length === 0 ? (
                <p className="mt-3 text-[15px] text-mist">No inquiries yet. They&rsquo;ll appear here and on WhatsApp.</p>
              ) : (
                <ul className="mt-3">
                  {d.inquiries.map((q) => (
                    <li key={q.name + q.ago} className="border-t border-forest-2 py-3">
                      <p className="flex items-center gap-2 text-[15px] font-semibold">
                        {q.unread && (
                          <span className="size-2 flex-none rounded-full bg-mustard">
                            <span className="sr-only">New: </span>
                          </span>
                        )}
                        {q.name} · {q.topic}
                      </p>
                      <p className="mt-0.5 text-sm text-mist">
                        {q.unread ? `\u201c${q.excerpt}\u201d` : q.excerpt} · {q.ago}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-2 text-[13px] text-mist">You reply in {d.replyHours} hours on average. Your profile shows this.</p>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
