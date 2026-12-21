import Link from "next/link";
import { LogoMark, LogoWordmark } from "@/components/logo";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/campus", label: "Campus view" },
      { href: "/happening#offers", label: "Offers" },
      { href: "/happening#events", label: "Events" },
      { href: "/jobs", label: "Jobs" },
    ],
  },
  {
    title: "Businesses",
    links: [
      { href: "/business#register", label: "List your business" },
      { href: "/business/marketplace", label: "Marketplace" },
      { href: "/#spaces", label: "Spaces" },
      { href: "/business#sign-in", label: "Owner login" },
    ],
  },
  {
    title: "Visit",
    links: [
      { href: "/visit", label: "Parking and entry" },
      { href: "/visit#helpdesk", label: "Helpdesk" },
      { href: "/report", label: "Report a listing" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="dk bg-forest text-cream">
      <div className="mx-auto flex max-w-[1200px] flex-wrap gap-12 px-4 pb-8 pt-16 md:px-8">
        <div className="flex-[2_1_280px]">
          <p className="flex items-center gap-3">
            <LogoMark variant="dark" />
            <LogoWordmark variant="dark" />
          </p>
          <p className="mt-3 max-w-80 text-base leading-normal text-mist">
            Offices, studios, and storefronts across IT Towers 1, 2, 3 and Retail Spaces.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title} className="flex flex-[1_1_140px] flex-col gap-3 text-sm">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-mustard">{col.title}</span>
            {col.links.map((l) => (
              <Link key={l.label} href={l.href} className="py-1 text-mist no-underline">
                {l.label}
              </Link>
            ))}
          </nav>
        ))}
      </div>
      <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-3 border-t border-forest-2 px-4 pb-8 pt-5 text-sm text-mist md:px-8">
        <span>© 2026 Grandthum. All rights reserved.</span>
        <span>
          <Link href="/privacy" className="text-mist">Privacy</Link> · <Link href="/terms" className="text-mist">Terms</Link>
        </span>
      </div>
    </footer>
  );
}
