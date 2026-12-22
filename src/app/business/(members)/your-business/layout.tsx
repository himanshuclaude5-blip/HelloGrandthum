import { Suspense, type ReactNode } from "react";
import { PagePlaceholder } from "@/components/business/placeholder";
import { YourBusinessActions, YourBusinessNav } from "@/components/business/your-business-nav";
import { BAND_TILE, Eyebrow } from "@/components/ui";
import { getMembersHome } from "@/lib/data";
import { requireMember } from "@/lib/session";

// The business's name, its two buttons and the tabs, above every Your business page.
export default function YourBusinessLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PagePlaceholder label="Loading your business" />}>
      <Frame>{children}</Frame>
    </Suspense>
  );
}

async function Frame({ children }: { children: ReactNode }) {
  const { business: me } = await requireMember();
  const { summary } = await getMembersHome(me.slug);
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
        <YourBusinessActions slug={me.slug} />
      </div>
      <YourBusinessNav inquiries={summary.inquiries} applicants={summary.applicants} />
      {children}
    </div>
  );
}
