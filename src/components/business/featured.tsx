import Image from "next/image";
import Link from "next/link";
import type { MembersHome } from "@/lib/data";

/** The paid spot on the members' home: one graphic ad, and the whole ad is the link. Marked Ad so members can tell it from the rest of the page. */
export function FeaturedAd({ ad }: { ad: MembersHome["ad"] }) {
  if (!ad) return null;
  return (
    <section aria-labelledby="ft-h">
      <div className="mb-2 flex items-center justify-between gap-3 px-1">
        <h2 id="ft-h" className="text-[13px] font-semibold text-slate">
          Featured business
        </h2>
        <span className="rounded bg-butter px-1.5 py-0.5 text-xs font-semibold text-ochre">Ad</span>
      </div>
      <Link href={ad.href} className="group block overflow-hidden rounded-card bg-forest text-cream no-underline hover:text-cream">
        <div className="relative h-56">
          <div className="absolute inset-0 overflow-hidden">
            <Image src={ad.photo.src} alt={ad.photo.alt} fill sizes="(min-width: 1024px) 360px, 100vw" className="object-cover object-bottom transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
          </div>
          <p className="absolute -bottom-9 right-5 grid size-26 -rotate-6 place-content-center rounded-full bg-mustard text-center text-forest">
            <span className="font-serif text-title font-semibold leading-none">{ad.offer.big}</span>
            <span className="mx-auto mt-1 max-w-16 text-xs font-semibold leading-tight">{ad.offer.small}</span>
          </p>
        </div>
        <div className="px-6 pb-6 pt-5">
          <p className="pr-28 text-sm font-semibold text-mustard">{ad.name}</p>
          <p className="mt-5 font-serif text-title font-semibold">{ad.headline}</p>
          <p className="mt-2.5 text-sm leading-relaxed text-mist">{ad.pitch}</p>
          <span className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-full bg-orange px-5 text-[15px] font-semibold text-white group-hover:bg-orange-dark">
            {ad.cta} <span aria-hidden="true">→</span>
          </span>
          <p className="mt-3.5 text-center text-[13px] text-mist">{ad.place}</p>
        </div>
      </Link>
      <p className="mt-2.5 px-1 text-[13px] leading-normal text-slate">Want your business here? Ask Grandthum management about this spot.</p>
    </section>
  );
}
