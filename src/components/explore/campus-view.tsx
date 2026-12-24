import Image from "next/image";
import Link from "next/link";
import type { ExploreData } from "@/lib/data";

// Where each building's button sits on the render, as a share of the photo's width and height.
const PIN: Record<string, { left: string; top: string }> = {
  "it-tower-1": { left: "31%", top: "30%" },
  "it-tower-2": { left: "52%", top: "44%" },
  "it-tower-3": { left: "72%", top: "58%" },
  retail: { left: "36%", top: "75%" },
};

/** The campus render with a button on each building that opens its floor plan. */
export function CampusView({ buildings }: { buildings: ExploreData["buildings"] }) {
  return (
    <div className="relative min-w-0">
      <div aria-hidden="true" className="absolute -bottom-4 -right-4 left-5 top-5 rounded-card border-2 border-mustard" />
      <figure className="relative aspect-[860/645] overflow-hidden rounded-card bg-forest-2">
        <Image
          src="/photos/grandthum-render.webp"
          alt="Grandthum: IT Towers 1 and 2 joined high up by a bridge, IT Tower 3 beside them, and the Retail Spaces around a plaza at the front"
          fill
          priority
          sizes="(min-width: 1200px) 560px, (min-width: 1024px) 48vw, 100vw"
          className="object-cover"
        />
        <figcaption className="absolute bottom-3 left-3 rounded-full bg-forest/80 px-3 py-1 font-mono text-[11px] tracking-[0.06em] text-cream">
          Artist&rsquo;s impression
        </figcaption>
        <ul aria-label="Buildings on the photo">
          {buildings.map((t) => (
            <li key={t.slug} className="absolute -translate-x-1/2 -translate-y-1/2" style={PIN[t.slug]}>
              <Link
                href={t.href}
                aria-label={t.name}
                className="group inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-white/95 px-3 text-[13px] font-semibold text-forest no-underline shadow-[0_6px_16px_rgb(10_30_25/0.35)] transition-colors hover:bg-orange hover:text-white focus-visible:bg-orange focus-visible:text-white sm:min-h-10 sm:gap-2 sm:px-3.5 sm:text-sm"
              >
                <span aria-hidden="true" className="size-2 flex-none rounded-full bg-orange group-hover:bg-white group-focus-visible:bg-white" />
                {/* On a phone the photo is small, so the buttons show the short name; the Pick a building cards have the full one. */}
                <span aria-hidden="true" className="sm:hidden">{t.name.replace(/^IT Tower /, "").replace(/ Spaces$/, "")}</span>
                <span aria-hidden="true" className="hidden sm:inline">{t.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </figure>
    </div>
  );
}
