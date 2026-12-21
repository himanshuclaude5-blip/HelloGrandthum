import type { Metadata } from "next";
import { Suspense } from "react";
import { Bookings } from "@/components/business/bookings";
import { PagePlaceholder } from "@/components/business/placeholder";
import { Eyebrow } from "@/components/ui";
import { getBookings } from "@/lib/data";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Book a room" };

export default function BookingsPage() {
  return (
    <Suspense fallback={<PagePlaceholder label="Loading bookings" />}>
      <BookingsContent />
    </Suspense>
  );
}

async function BookingsContent() {
  await requireMember();
  const d = await getBookings();
  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-18 pt-8 md:px-8 md:pt-9">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <Eyebrow className="text-orange">Shared spaces</Eyebrow>
          <h1 className="mt-2 font-serif text-title-lg font-semibold tracking-[-0.01em] md:text-display-sm">Book a room</h1>
          <p className="mt-2.5 text-[17px] text-slate">
            Free for members. Up to {d.rules.maxHours} hours at a time, up to {d.rules.daysAhead} days ahead.
          </p>
        </div>
        <a href="#mine" className="inline-flex min-h-12 items-center gap-2 rounded-full border-[1.5px] border-forest px-5.5 font-semibold text-forest no-underline hover:bg-sand hover:text-forest">
          My bookings
        </a>
      </div>
      <Bookings d={d} />
    </div>
  );
}
