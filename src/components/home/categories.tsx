import Link from "next/link";
import { Arrow } from "@/components/ui";

export function Categories({ categories }: { categories: { slug: string; name: string }[] }) {
  return (
    <section id="categories" aria-labelledby="categories-h" className="bg-white">
      <div className="mx-auto max-w-[1200px] px-4 pb-12 pt-16 md:px-8 md:pb-14 md:pt-22">
        <h2 id="categories-h" className="font-serif text-title-lg font-semibold md:text-display-sm">
          Browse by category
        </h2>
        <ul className="mt-7 grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/category/${c.slug}`}
                className="flex min-h-11 items-center justify-between rounded-2xl border-[1.5px] border-line p-5 text-base font-medium text-forest no-underline hover:border-forest"
              >
                {c.name} <Arrow />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
