import Link from "next/link";
import { BAND_TILE } from "@/components/ui";
import type { MembersHome } from "@/lib/data";

/** Paid spots on the members' home. Labelled Sponsored so members can tell them from the rest of the page. */
export function FeaturedBusinesses({ businesses }: { businesses: MembersHome["featured"] }) {
  if (businesses.length === 0) return null;
  return (
    <section aria-labelledby="ft-h" className="rounded-card border-[1.5px] border-line-strong bg-white px-6 py-5.5">
      <div className="flex items-center justify-between gap-3">
        <h2 id="ft-h" className="font-serif text-title-sm font-semibold">
          Featured businesses
        </h2>
        <span className="rounded-full bg-butter px-2.5 py-0.5 text-xs font-semibold text-ochre">Sponsored</span>
      </div>
      <ul className="mt-2">
        {businesses.map((b) => (
          <li key={b.slug} className="border-t border-line py-4 first:border-t-0">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className={`grid size-10 flex-none place-items-center rounded-xl font-serif text-xl font-semibold ${BAND_TILE[b.band]}`}>
                {b.initial}
              </span>
              <div className="min-w-0">
                <p className="text-[15px] font-semibold">{b.name}</p>
                <p className="text-[13px] text-slate">
                  {b.category} · {b.place}
                </p>
              </div>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed">{b.pitch}</p>
            <Link href={b.href} aria-label={`${b.cta}: ${b.name}`} className="mt-2 inline-flex min-h-10 items-center gap-1 text-sm font-semibold">
              {b.cta} <span aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-1 border-t border-line pt-3.5 text-[13px] leading-normal text-slate">
        Want your business here? Featured spots are booked through Grandthum management.
      </p>
    </section>
  );
}
