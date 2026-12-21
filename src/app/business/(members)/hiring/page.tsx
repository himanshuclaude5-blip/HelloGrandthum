import type { Metadata } from "next";
import { Suspense } from "react";
import { Hiring } from "@/components/business/hiring";
import { PagePlaceholder } from "@/components/business/placeholder";
import { Eyebrow } from "@/components/ui";
import { getHiring } from "@/lib/data";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Hiring in the building" };

export default function HiringPage() {
  return (
    <Suspense fallback={<PagePlaceholder label="Loading hiring" />}>
      <HiringContent />
    </Suspense>
  );
}

async function HiringContent() {
  const { business: me } = await requireMember();
  const d = await getHiring(me.slug);
  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-18 pt-8 md:px-8 md:pt-9">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <Eyebrow className="text-orange">Shared hiring</Eyebrow>
          <h1 className="mt-2 font-serif text-title-lg font-semibold tracking-[-0.01em] md:text-display-sm">Hiring in the building</h1>
          <p className="mt-2.5 max-w-[620px] text-[17px] text-slate">
            Openings from members, and good candidates passed on by neighbours who couldn&rsquo;t take them on.
          </p>
        </div>
        <a href="#refer" className="inline-flex min-h-12 items-center rounded-full border-[1.5px] border-forest px-5.5 font-semibold text-forest no-underline hover:bg-sand hover:text-forest">
          Pass on a candidate
        </a>
      </div>
      <Hiring d={d} me={me} />
    </div>
  );
}
