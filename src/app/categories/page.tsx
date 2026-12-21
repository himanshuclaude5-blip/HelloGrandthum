import type { Metadata } from "next";
import { DirectoryBrowser } from "@/components/directory/directory-browser";
import { Rings } from "@/components/explore/rings";
import { AtGrandthum, Eyebrow } from "@/components/ui";
import { getDirectory } from "@/lib/data";

export const metadata: Metadata = {
  title: "All businesses by category",
  description: "Every office, studio and shop in IT Towers 1, 2, 3 and Retail Spaces, Grandthum, by category.",
  alternates: { canonical: "/categories" },
};

export default async function CategoriesPage() {
  const directory = await getDirectory();
  return (
    <>
      <section aria-labelledby="dir-page-h" className="dk relative overflow-hidden bg-forest text-cream">
        <Rings className="-right-20 -top-22" />
        <div className="relative mx-auto max-w-[1200px] px-4 py-12 md:px-8 md:py-14">
          <Eyebrow className="text-mustard">The campus directory · IT Towers 1, 2, 3 and Retail Spaces</Eyebrow>
          <h1 id="dir-page-h" className="mt-2 font-serif text-display-sm font-semibold tracking-[-0.01em] md:text-display">
            <AtGrandthum name="Businesses" atClass="text-mustard" />
          </h1>
          <p className="mt-3 max-w-[560px] text-lg leading-normal text-mist">
            Every office, studio and shop on campus, {directory.businesses.length} in all, sorted by category.
          </p>
        </div>
      </section>
      <DirectoryBrowser directory={directory} />
    </>
  );
}
