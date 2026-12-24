import Image from "next/image";
import Link from "next/link";
import { Eyebrow } from "@/components/ui";
import type { HomeData } from "@/lib/data";

type Props = {
  stats: HomeData["stats"];
  categories: HomeData["categories"];
};

export function Hero({ stats, categories }: Props) {
  return (
    <section className="bg-cream px-3 pt-6 md:px-8">
      {/* On desktop, hero-fit keeps one shape at every window size and zoom level, so the photo is always framed the
          same, and scales the text and buttons with it; --u is one pixel of the full-size design. */}
      <div className="hero-fit dk relative isolate mx-auto max-w-[1376px] overflow-hidden rounded-panel bg-forest px-6 pb-16 pt-14 text-cream md:px-[max(24px,6%)] md:h-[680px] md:py-12">
        {/* The campus behind the text, lined up from the top so the towers are not cut off. The shade is neutral, to keep
            the photo's own colours, and heaviest behind the text, which needs 4.5:1 contrast over the bright sky. */}
        <Image
          src="/photos/grandthum-render.webp"
          alt=""
          fill
          priority
          decoding="sync" // drawn with the page; the default could leave the hero dark after a reload
          sizes="(min-width: 1376px) 1376px, 100vw"
          className="object-cover object-top"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_right,rgb(0_0_0/0.35),rgb(0_0_0/0.57)_calc(25%_-_var(--u,1px)*220),rgb(0_0_0/0.67)_calc(50%_-_var(--u,1px)*440),rgb(0_0_0/0.67)_calc(50%_+_var(--u,1px)*440),rgb(0_0_0/0.57)_calc(75%_+_var(--u,1px)*220),rgb(0_0_0/0.35))]" />

        {/* Equal rows above and below keep the title and search in the middle; when space is tight the top row gives way. */}
        <div className="relative mx-auto max-w-[calc(var(--u,1px)*860)] text-center md:grid md:h-full md:grid-rows-[minmax(0,1fr)_auto_minmax(min-content,1fr)]">
          <div className="md:row-start-2">
            <Eyebrow className="text-mustard">Grandthum · Greater Noida West</Eyebrow>
            <h1 className="mt-4 font-serif text-[44px] font-normal leading-[1.02] tracking-[-0.02em] md:text-display-lg">
              Hello! <em className="font-medium text-mustard">Grandthum</em>
            </h1>
            <p className="mx-auto mt-5 max-w-[480px] text-lg md:mt-4 md:max-w-none leading-normal text-mist">
              Find any business, office, or shop across IT Towers 1 to 3 and Retail Spaces.
            </p>

            <form role="search" action="/explore" className="mt-8 md:mt-6">
              <div className="mx-auto flex max-w-[calc(var(--u,1px)*680)] items-center gap-2 rounded-full bg-white py-2 pl-5 pr-2 outline-offset-3 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-mustard/60">
                <svg aria-hidden="true" className="size-5 flex-none" viewBox="0 0 24 24" fill="none" stroke="var(--color-slate)" strokeWidth="2" strokeLinecap="round">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <label htmlFor="q" className="sr-only">Search businesses, offices, or shops</label>
                <input
                  id="q"
                  name="q"
                  type="search"
                  placeholder="Search businesses, offices, or shops"
                  className="min-w-0 flex-1 bg-transparent px-1 py-3 text-base text-forest placeholder:text-slate focus:outline-none focus-visible:outline-none"
                />
                <button type="submit" className="cursor-pointer rounded-full bg-orange px-5 py-4 text-base font-semibold text-white hover:bg-orange-dark md:px-7">
                  Search
                </button>
              </div>
            </form>
          </div>

          <div className="md:row-start-3">
            <nav aria-labelledby="hero-cats-h" className="mt-10 md:mt-6">
              <div className="flex items-center justify-between gap-4">
                <h2 id="hero-cats-h" className="text-sm font-semibold text-mist">
                  Or browse by category
                </h2>
                <Link href="/categories" className="-my-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-mustard no-underline hover:text-cream">
                  All categories <span aria-hidden="true">→</span>
                </Link>
              </div>
              <ul className="mt-3 flex flex-wrap justify-center gap-2.5">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/categories#${c.slug}`}
                      className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-mist/70 bg-black/25 px-4 text-sm font-medium text-cream no-underline hover:border-mustard hover:bg-cream/8 hover:text-cream"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
        <p className="relative mt-6 text-center text-sm text-mist md:absolute md:bottom-3 md:left-4 md:mt-0 md:rounded-full md:bg-forest/80 md:px-3 md:py-1 md:text-[13px] md:text-cream">
          {stats.verified} verified businesses · {stats.buildings} buildings · updated today
        </p>
        <p className="absolute bottom-3 right-4 rounded-full bg-forest/80 px-3 py-1 font-mono text-[11px] tracking-[0.06em] text-cream">
          Artist&rsquo;s impression
        </p>
      </div>
    </section>
  );
}
