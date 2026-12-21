import type { Metadata } from "next";
import Link from "next/link";
import { Rings } from "@/components/explore/rings";
import { AtGrandthum, Eyebrow } from "@/components/ui";
import { calendarHref } from "@/lib/calendar";
import { getHappening } from "@/lib/data";
import { NOTICE_TYPE_LABEL } from "@/lib/labels";

export const metadata: Metadata = {
  title: "Happening at Grandthum: notices, events and offers",
  description: "Notices from Grandthum management, upcoming events on campus and offers from the businesses in IT Towers 1, 2, 3 and Retail Spaces.",
  alternates: { canonical: "/happening" },
};

/** Notices, events and offers on one page. The home page's "All notices", "All events" and "All offers" links land on its sections. */
export default async function HappeningPage() {
  const { notices, events, offers } = await getHappening();
  const jumps = [
    { id: "notices", label: "Notices", count: notices.length },
    { id: "events", label: "Events", count: events.length },
    { id: "offers", label: "Offers", count: offers.length },
  ];

  return (
    <>
      <section aria-labelledby="happening-page-h" className="dk relative overflow-hidden bg-forest text-cream">
        <Rings className="-right-20 -top-22" />
        <div className="relative mx-auto max-w-[1200px] px-4 py-12 md:px-8 md:py-14">
          <Eyebrow className="text-mustard">Notices · Events · Offers</Eyebrow>
          <h1 id="happening-page-h" className="mt-2 font-serif text-display-sm font-semibold tracking-[-0.01em] md:text-display">
            <AtGrandthum name="Happening" atClass="text-mustard" />
          </h1>
          <p className="mt-3 max-w-[600px] text-lg leading-normal text-mist">
            News from Grandthum management, what&rsquo;s on around campus, and offers from the businesses here.
          </p>
          <nav aria-label="On this page" className="mt-7">
            <ul className="flex flex-wrap gap-2.5">
              {jumps.map((j) => (
                <li key={j.id}>
                  <a
                    href={`#${j.id}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-sage px-4.5 text-[15px] font-medium text-cream no-underline hover:border-mustard hover:bg-cream/8 hover:text-cream"
                  >
                    {j.label}
                    <span className="text-mist">{j.count}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <section id="notices" aria-labelledby="notices-h" className="scroll-mt-4 bg-sand">
        <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-8 md:py-14">
          <Eyebrow className="text-slate">From Grandthum management</Eyebrow>
          <h2 id="notices-h" className="mt-2 font-serif text-title-lg font-semibold">
            Notices
          </h2>
          {notices.length === 0 ? (
            <p className="mt-6 rounded-card bg-white p-6 text-slate">No notices right now. Check back later.</p>
          ) : (
            <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {notices.map((n) =>
                n.pinned ? (
                  <li key={n.title} className="dk rounded-card bg-forest p-6 text-cream md:col-span-full md:p-8">
                    <p className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-mustard px-3 py-1 text-xs font-semibold text-forest">Pinned</span>
                      <span className="rounded-full border-[1.5px] border-sage px-3 py-1 text-xs font-medium">{NOTICE_TYPE_LABEL[n.type]}</span>
                    </p>
                    <h3 className="mt-3 font-serif text-title font-semibold">{n.title}</h3>
                    <p className="mt-2 max-w-[720px] text-base leading-normal text-mist">{n.body}</p>
                    <p className="mt-3 text-sm text-mist">
                      Posted {n.posted} · {n.postedBy}
                    </p>
                  </li>
                ) : (
                  <li key={n.title} className="rounded-card bg-white p-6">
                    <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold">{NOTICE_TYPE_LABEL[n.type]}</span>
                    <h3 className="mt-3 text-lg font-semibold leading-snug">{n.title}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-slate">{n.body}</p>
                    <p className="mt-3 text-sm text-slate">
                      Posted {n.posted} · {n.postedBy}
                    </p>
                  </li>
                ),
              )}
            </ul>
          )}
        </div>
      </section>

      <div className="bg-white">
        <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] gap-5 px-4 pb-18 pt-12 md:px-8 md:pt-14">
          <section id="events" aria-labelledby="events-h" className="scroll-mt-4 rounded-card bg-cream p-6 md:p-8">
            <h2 id="events-h" className="font-serif text-title font-semibold">
              Events
            </h2>
            <p className="mt-1 text-sm text-slate">Open to everyone on campus unless it says otherwise.</p>
            {events.length === 0 ? (
              <p className="mt-4 text-slate">No upcoming events.</p>
            ) : (
              <ul className="mt-3">
                {events.map((e) => (
                  <li key={e.title} className="flex items-center gap-4 border-b border-line py-4 last:border-b-0">
                    <span className="w-14 flex-none rounded-xl bg-sand py-2 text-center">
                      <span className="block font-mono text-xs text-slate">{e.month}</span>
                      <span className="block font-serif text-title-sm font-semibold">{e.day}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-semibold">{e.title}</span>
                      <span className="text-sm text-slate">
                        {e.time} · {e.location}
                      </span>
                    </span>
                    <a href={calendarHref(e)} target="_blank" rel="noopener" className="whitespace-nowrap py-3 text-sm font-semibold">
                      Add to calendar<span className="sr-only">: {e.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section id="offers" aria-labelledby="offers-h" className="scroll-mt-4 rounded-card bg-cream p-6 md:p-8">
            <h2 id="offers-h" className="font-serif text-title font-semibold">
              Offers
            </h2>
            <p className="mt-1 text-sm text-slate">From verified businesses at Grandthum.</p>
            {offers.length === 0 ? (
              <p className="mt-4 text-slate">No running offers.</p>
            ) : (
              <ul className="mt-3">
                {offers.map((o) => (
                  <li key={o.title} className="flex items-center gap-4 border-b border-line py-4 last:border-b-0">
                    <span aria-hidden="true" className="grid size-14 flex-none place-items-center rounded-xl bg-mustard font-serif text-title-sm font-semibold">
                      %
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-semibold">{o.title}</span>
                      <span className="text-sm text-slate">
                        <Link href={`/b/${o.businessSlug}`}>{o.business}</Link> · ends {o.ends}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
