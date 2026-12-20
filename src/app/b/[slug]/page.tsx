import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProfileView } from "@/components/profile/profile-view";
import { allProfileSlugs, getProfile, type Profile } from "@/lib/data";
import { siteUrl } from "@/lib/site";

export function generateStaticParams() {
  return allProfileSlugs();
}

export async function generateMetadata({ params }: PageProps<"/b/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProfile(slug);
  if (!p) return {};
  const description = p.tagline ?? `${p.category} in ${p.tower.name}, ${p.floorName}, unit ${p.unit}, at Grandthum, Greater Noida West.`;
  return {
    title: p.name,
    description,
    alternates: { canonical: `/b/${p.slug}` },
    // The link preview shows the business's own photo when it has one.
    openGraph: { title: p.name, description, type: "website", ...(p.photo ? { images: [{ url: p.photo.src, alt: p.photo.alt }] } : {}) },
    ...(p.claimed ? {} : { robots: { index: false } }),
  };
}

// The URL is read inside Suspense so moving between profiles stays instant.
export default function BusinessPage({ params }: PageProps<"/b/[slug]">) {
  return (
    <Suspense fallback={<ProfilePlaceholder />}>
      <Business params={params} />
    </Suspense>
  );
}

async function Business({ params }: { params: PageProps<"/b/[slug]">["params"] }) {
  const { slug } = await params;
  const p = await getProfile(slug);
  if (!p) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(p) }} />
      <ProfileView p={p} />
    </>
  );
}

const DAY_CODES = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" } as const;

/** Structured data, so search engines can show the address, hours and phone. */
function jsonLd(p: Profile) {
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: p.name,
    description: p.tagline ?? undefined,
    url: `${siteUrl}/b/${p.slug}`,
    image: p.photo ? `${siteUrl}${p.photo.src}` : undefined,
    telephone: p.contact.phone ?? undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${p.unit}, ${p.floorName}, ${p.tower.name}, Grandthum`,
      addressLocality: "Greater Noida West",
      addressRegion: "Uttar Pradesh",
      addressCountry: "IN",
    },
    openingHoursSpecification: Object.entries(p.rawHours).flatMap(([d, spans]) =>
      (spans ?? []).map(([opens, closes]) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: DAY_CODES[d as keyof typeof DAY_CODES],
        opens,
        closes,
      })),
    ),
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function ProfilePlaceholder() {
  return (
    <div aria-busy="true" aria-label="Loading business profile">
      <div className="bg-forest">
        <div className="mx-auto flex h-[420px] max-w-[1200px] gap-12 px-4 py-7 md:px-8">
          <div className="flex-[3]">
            <div className="h-4 w-64 rounded bg-cream/10" />
            <div className="mt-8 h-14 w-96 max-w-full rounded bg-cream/10" />
            <div className="mt-5 h-5 w-80 max-w-full rounded bg-cream/10" />
          </div>
          <div className="hidden aspect-[4/3] flex-[2] rounded-card bg-cream/7 md:block" />
        </div>
      </div>
      <div className="h-13 border-b border-line bg-white" />
    </div>
  );
}
