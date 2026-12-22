"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const BASE = "/business/your-business";
const TABS = [
  { label: "Profile", href: `${BASE}/profile` },
  { label: "Inquiries", href: `${BASE}/inquiries` },
  { label: "Applicants", href: `${BASE}/applicants` },
  { label: "Offers and jobs" },
  { label: "Insights", href: BASE },
  { label: "Team" },
] as const;

/** Edit profile and View your public page, top right of every Your business page. */
export function YourBusinessActions({ slug }: { slug: string }) {
  const path = usePathname();
  return (
    <div className="flex flex-wrap gap-2.5">
      {path !== `${BASE}/profile` && (
        <Link href={`${BASE}/profile`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-orange px-4.5 text-sm font-semibold text-white no-underline hover:bg-orange-dark hover:text-white">
          <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 fill-none stroke-current stroke-[1.8]">
            <path d="M13.5 3.5l3 3L7 16H4v-3z" strokeLinejoin="round" />
          </svg>
          Edit profile
        </Link>
      )}
      <Link href={`/b/${slug}`} className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-forest px-4.5 text-sm font-semibold text-forest no-underline hover:bg-sand hover:text-forest">
        View your public page
      </Link>
    </div>
  );
}

/** The Your business tabs. Offers and jobs, and Team come with the owner dashboard (build phase 3). */
export function YourBusinessNav({ inquiries, applicants }: { inquiries: number; applicants: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Your business" className="mt-6 overflow-x-auto border-b-[1.5px] border-line-strong [scrollbar-width:none]">
      <ul className="flex gap-1">
        {TABS.map((t) => {
          const unread = t.label === "Inquiries" ? inquiries : t.label === "Applicants" ? applicants : 0;
          const badge = unread > 0 && (
            <span className="rounded-full bg-orange px-2 py-0.5 text-xs font-semibold text-white">{unread} new</span>
          );
          if (!("href" in t))
            return (
              <li key={t.label} className="flex-none">
                <span aria-disabled="true" className="inline-flex min-h-12 cursor-default items-center gap-2 px-4 text-[15px] text-slate">
                  {t.label}
                  <span className="rounded-full bg-sand px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide">Soon</span>
                </span>
              </li>
            );
          const on = path === t.href;
          return (
            <li key={t.label} className="flex-none">
              <Link
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={`inline-flex min-h-12 items-center gap-2 px-4 text-[15px] no-underline ${
                  on ? "font-semibold text-forest shadow-[inset_0_-3px_0_var(--color-orange)]" : "text-slate hover:text-forest"
                }`}
              >
                {t.label}
                {badge}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
