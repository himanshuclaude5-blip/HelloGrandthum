import Link from "next/link";
import { Arrow, AtGrandthum, Eyebrow } from "@/components/ui";
import type { NoticeItem } from "@/lib/data";

const TYPE_LABEL: Record<string, string> = {
  maintenance: "Maintenance",
  parking: "Parking",
  security: "Security",
  community: "Community",
  general: "Notice",
};

export function Happening({ notices }: { notices: NoticeItem[] }) {
  const pinned = notices.find((n) => n.pinned);
  const rest = notices.filter((n) => n !== pinned).slice(0, 3);

  return (
    <section id="happening" aria-labelledby="happening-h" className="bg-sand">
      <div className="mx-auto max-w-[1200px] px-4 pb-12 pt-12 md:px-8 md:pb-14 md:pt-18">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow className="text-slate">From Grandthum management</Eyebrow>
            <h2 id="happening-h" className="mt-2 font-serif text-title-lg font-semibold md:text-display-sm">
              <AtGrandthum name="Happening" />
            </h2>
          </div>
          <Link href="/happening" className="text-base font-semibold">
            All notices <Arrow />
          </Link>
        </div>

        {notices.length === 0 ? (
          <p className="mt-8 rounded-2xl bg-white p-6 text-slate">No notices right now. Check back later.</p>
        ) : (
          <div className="mt-8 flex flex-wrap gap-5">
            {pinned && (
              <article className="dk flex min-w-0 flex-[1_1_420px] flex-col gap-3 rounded-card bg-forest p-8 text-cream">
                <p className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-mustard px-3 py-1 text-xs font-semibold text-forest">Pinned</span>
                  <span className="rounded-full border-[1.5px] border-sage px-3 py-1 text-xs font-medium">
                    {TYPE_LABEL[pinned.type]}
                  </span>
                </p>
                <h3 className="mt-2 font-serif text-title font-semibold">{pinned.title}</h3>
                <p className="text-base leading-normal text-mist">{pinned.body}</p>
                <p className="mt-2 text-sm text-mist">
                  Posted {pinned.posted} · {pinned.postedBy}
                </p>
              </article>
            )}
            <ul className="flex min-w-0 flex-[1_1_420px] flex-col gap-3">
              {rest.map((n) => (
                <li key={n.title}>
                  <Link
                    href="/happening"
                    className="flex items-start gap-4 rounded-2xl bg-white px-6 py-5 text-forest no-underline hover:shadow-[0_6px_16px_rgb(18_48_42/0.08)]"
                  >
                    <span className="flex-none rounded-full bg-sand px-3 py-1 text-xs font-semibold">{TYPE_LABEL[n.type]}</span>
                    <span className="flex-1">
                      <span className="block font-semibold">{n.title}</span>
                      <span className="text-sm text-slate">Posted {n.posted}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
