import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Insights } from "@/components/business/insights";
import { PagePlaceholder } from "@/components/business/placeholder";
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

async function YourBusiness() {
  const { business: me, role } = await requireMember();
  const d = role === "owner" ? await getMemberInsights() : null;

  return (
    <>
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
                    <li key={q.id} className="border-t border-forest-2 py-3">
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
              <Link href="/business/your-business/inquiries" className="mt-1 inline-flex min-h-11 items-center gap-1 text-[15px] font-semibold">
                See all inquiries <span aria-hidden="true">→</span>
              </Link>
              <p className="mt-1 text-[13px] text-mist">You reply in {d.replyHours} hours on average. Your profile shows this.</p>
            </section>
          </aside>
        </div>
      )}
    </>
  );
}
