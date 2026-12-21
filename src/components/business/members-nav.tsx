"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/business/home", label: "Home" },
  { href: "/business/your-business", label: "Your business" },
  { href: "/business/hiring", label: "Hiring" },
  { href: "/business/bookings", label: "Bookings" },
] as const;

/** The members' tabs, in the order the owners asked for: Home, Your business, Hiring, Bookings. */
export function MembersNav({ inquiries }: { inquiries: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Members" className="order-last -mx-4 w-[calc(100%+2rem)] overflow-x-auto px-4 [scrollbar-width:none] md:order-none md:mx-0 md:w-auto md:flex-1 md:px-0">
      <ul className="flex gap-7 md:gap-8">
        {TABS.map((t) => {
          const on = path === t.href;
          return (
            <li key={t.href} className="flex-none">
              <Link
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={`inline-flex min-h-13 items-center gap-2 text-[15px] no-underline md:min-h-14 md:text-base ${
                  on ? "font-semibold text-forest shadow-[inset_0_-3px_0_var(--color-orange)]" : "text-slate hover:text-forest"
                }`}
              >
                {t.label}
                {t.href === "/business/your-business" && inquiries > 0 && (
                  <span className="rounded-full bg-orange px-2 py-0.5 text-xs font-semibold text-white">
                    {inquiries}
                    <span className="sr-only"> new {inquiries === 1 ? "inquiry" : "inquiries"}</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
