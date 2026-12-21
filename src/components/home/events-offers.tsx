import Link from "next/link";
import { Arrow } from "@/components/ui";
import type { EventItem, OfferItem } from "@/lib/data";

/** Google Calendar link: works for every visitor without a download. */
function calendarHref(e: EventItem) {
  const start = new Date(e.startsAt);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: `${fmt(start)}/${fmt(end)}`,
    location: `${e.location}, Grandthum, Greater Noida West`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function EventsOffers({ events, offers }: { events: EventItem[]; offers: OfferItem[] }) {
  return (
    <section id="events-offers" aria-labelledby="eo-h" className="bg-white">
      <div className="mx-auto max-w-[1200px] px-4 pb-12 pt-12 md:px-8 md:pb-14 md:pt-18">
        <h2 id="eo-h" className="font-serif text-title-lg font-semibold md:text-display-sm">
          Events and Offers
        </h2>
        <div className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] gap-5">
          <div className="rounded-card bg-cream p-6 md:p-8">
            <div className="flex items-baseline justify-between">
              <h3 id="events" className="font-serif text-title font-semibold">Events</h3>
              <Link href="/events" className="text-sm font-semibold">
                Calendar <Arrow />
              </Link>
            </div>
            {events.length === 0 ? (
              <p className="mt-4 text-slate">No upcoming events.</p>
            ) : (
              <ul className="mt-4">
                {events.map((e) => (
                  <li key={e.title} className="flex items-center gap-4 border-b border-line py-4 last:border-b-0">
                    <span className="w-14 flex-none rounded-xl bg-sand py-2 text-center">
                      <span className="block font-mono text-xs text-slate">{e.month}</span>
                      <span className="block font-serif text-title-sm font-semibold">{e.day}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <Link href="/events" className="block text-base font-semibold text-forest no-underline hover:underline">
                        {e.title}
                      </Link>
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
          </div>

          <div className="rounded-card bg-cream p-6 md:p-8">
            <div className="flex items-baseline justify-between">
              <h3 id="offers" className="font-serif text-title font-semibold">Offers</h3>
              <Link href="/offers" className="text-sm font-semibold">
                All offers <Arrow />
              </Link>
            </div>
            {offers.length === 0 ? (
              <p className="mt-4 text-slate">No running offers.</p>
            ) : (
              <ul className="mt-4">
                {offers.map((o) => (
                  <li key={o.title} className="flex items-center gap-4 border-b border-line py-4 last:border-b-0">
                    <span aria-hidden="true" className="grid size-14 flex-none place-items-center rounded-xl bg-mustard font-serif text-title-sm font-semibold">
                      %
                    </span>
                    <span className="flex-1">
                      <Link href="/offers" className="block text-base font-semibold text-forest no-underline hover:underline">
                        {o.title}
                      </Link>
                      <span className="text-sm text-slate">
                        {o.business} · ends {o.ends}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
