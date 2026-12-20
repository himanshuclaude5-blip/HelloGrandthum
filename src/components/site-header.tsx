import Link from "next/link";
import { LogoMark, LogoWordmark } from "@/components/logo";

// href null: the page is not built yet, so the item shows but does nothing.
const NAV: { href: string | null; label: string }[] = [
  { href: "/#offices", label: "@Grandthum" },
  { href: "/explore", label: "Explore" }, // page not built yet: shows the 404 page
  { href: "/#events-offers", label: "Events & Offers" },
  { href: "/#jobs", label: "Jobs" },
  { href: "/#spaces", label: "Spaces" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-cream">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 md:px-8">
        <Link
          href="/"
          aria-label="HelloGrandthum home"
          className="flex items-center gap-3 no-underline"
        >
          <LogoMark />
          <LogoWordmark />
        </Link>
        <nav
          aria-label="Main"
          className="order-3 flex w-full flex-wrap justify-center gap-x-7 gap-y-2 md:order-none md:w-auto md:flex-1"
        >
          {NAV.map((item) =>
            item.href === null ? (
              <span
                key={item.label}
                aria-disabled="true"
                className="cursor-default py-2 text-base text-forest"
              >
                {item.label}
              </span>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className="py-2 text-base text-forest no-underline hover:text-orange"
              >
                {item.label.startsWith("@") ? (
                  <>
                    <span className="text-orange">@</span>
                    {item.label.slice(1)}
                  </>
                ) : (
                  item.label
                )}
              </Link>
            ),
          )}
        </nav>
        <Link
          href="/business"
          className="ml-auto inline-flex min-h-11 items-center rounded-full border-[1.5px] border-forest px-5 text-sm font-medium text-forest no-underline hover:bg-forest hover:text-cream md:ml-0"
        >
          For businesses
        </Link>
      </div>
    </header>
  );
}
