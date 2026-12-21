import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AccessCard } from "@/components/business/access-card";
import { Rings } from "@/components/explore/rings";
import { Eyebrow } from "@/components/ui";
import { getClaimList } from "@/lib/data";

export const metadata: Metadata = {
  title: "For Businesses: sign in or register",
  description:
    "The members-only network for the offices and shops at Grandthum: building notices, room bookings, shared hiring, your listing and its insights.",
  alternates: { canonical: "/business" },
};

const Check = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-mustard)" strokeWidth="3" strokeLinecap="round" className="flex-none">
    <path d="m5 12 5 5 9-10" />
  </svg>
);

const FEATURES: { title: string; body: string; icon: ReactNode }[] = [
  { title: "Building notices", body: "Lift servicing, power and water shutdowns, fire drills and parking changes. Pinned, and never lost in chat.", icon: <path d="M4 10v4h3l6 4V6L7 10H4zM17 9a4 4 0 0 1 0 6" /> },
  { title: "Asks and offers", body: "Find a CA, a caterer or a courier next door. Share deals for neighbours, spare furniture and lost keys.", icon: <path d="M7 7h11l-3-3M17 17H6l3 3" /> },
  { title: "Room booking", body: "Book the shared meeting rooms, terrace and event hall. See what\u2019s free and get a reminder before you start.", icon: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></> },
  { title: "Shared hiring", body: "Post jobs, internships and part-time roles. Pass a good candidate you couldn\u2019t hire to a business that can.", icon: <><circle cx="9" cy="8" r="3.5" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 11h6M19 8v6" /></> },
  { title: "Your listing and inquiries", body: "Edit your public profile, hours, photos, offers and jobs. Read every inquiry visitors send you.", icon: <path d="M4 6h16v10H8l-4 4z" /> },
  { title: "Insights", body: "How many people viewed your profile, tapped Call or WhatsApp, and sent an inquiry, month by month.", icon: <path d="M5 20V12M12 20V5M19 20v-9" /> },
];

const STEPS = [
  { title: "Find your listing", body: "Search by name or unit. If you\u2019re not listed, add your business in a minute." },
  { title: "Show you\u2019re in the unit", body: "Upload your rent agreement or GST certificate. We check it within 2 working days, then delete the file." },
  { title: "Invite your team", body: "Staff can post and book rooms. Only the owner edits the listing and sees insights." },
];

export default async function BusinessAccessPage() {
  const claimList = await getClaimList();
  return (
    <>
      <section aria-labelledby="fb-h" className="dk relative overflow-hidden bg-forest text-cream">
        <Rings className="absolute -bottom-55 -left-42 size-115" />
        <div className="relative mx-auto grid max-w-[1200px] items-center gap-10 px-4 pb-14 pt-10 md:px-8 md:pb-20 md:pt-16 lg:grid-cols-[minmax(0,1fr)_540px] lg:gap-16">
          <div className="min-w-0">
            <Eyebrow className="text-mustard">For the businesses of Grandthum</Eyebrow>
            <h1 id="fb-h" className="mt-3.5 font-serif text-display-sm font-semibold tracking-[-0.015em] md:text-display">
              Sign in, or register <br className="hidden sm:inline" />
              your <em className="font-medium text-mustard">business.</em>
            </h1>
            <p className="mt-5 max-w-[480px] text-lg leading-relaxed text-mist md:text-[19px]">
              The members-only network for the offices and shops in IT Towers 1, 2, 3 and the Retail Spaces.
            </p>
            <ul className="mt-7 grid gap-3 text-base">
              <li className="flex items-center gap-2.5"><Check />Free for every business in the building</li>
              <li className="flex items-center gap-2.5"><Check />Every member is checked against a unit</li>
              <li className="flex items-center gap-2.5"><Check />Nothing members post is public</li>
            </ul>
            <a href="#get" className="mt-8 hidden items-center gap-2 text-[15px] font-semibold text-cream underline-offset-4 lg:inline-flex">
              See what members get
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M12 5v14M6 13l6 6 6-6" />
              </svg>
            </a>
          </div>
          <AccessCard claimList={claimList} />
        </div>
      </section>

      <section id="get" aria-labelledby="get-h" className="mx-auto max-w-[1200px] px-4 pb-6 pt-16 md:px-8 md:pt-18">
        <Eyebrow className="text-orange">What members get</Eyebrow>
        <h2 id="get-h" className="mt-2 max-w-[640px] font-serif text-title-lg font-semibold">
          Everything a building WhatsApp group can&rsquo;t keep organised
        </h2>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <li key={f.title} className="rounded-card border-[1.5px] border-line-strong bg-white p-6.5 shadow-[0_6px_18px_rgb(18_48_42/0.08)]">
              <span aria-hidden="true" className="grid size-12 place-items-center rounded-[14px] bg-forest">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-mustard)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  {f.icon}
                </svg>
              </span>
              <h3 className="mt-4.5 font-serif text-title-sm font-semibold">{f.title}</h3>
              <p className="mt-2 text-base leading-relaxed text-slate">{f.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="join-h" className="mx-auto max-w-[1200px] px-4 pb-6 pt-14 md:px-8">
        <Eyebrow className="text-orange">How registering works</Eyebrow>
        <h2 id="join-h" className="mt-2 font-serif text-title-lg font-semibold">
          Three steps, about five minutes
        </h2>
        <ol className="mt-7 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-card border-[1.5px] border-line-strong bg-white px-6.5 py-6 shadow-[0_6px_18px_rgb(18_48_42/0.08)]">
              <span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-mustard font-serif text-[22px] font-semibold">
                {i + 1}
              </span>
              <p className="mt-4 text-lg font-semibold">{s.title}</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-slate">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="priv-h" className="mx-auto max-w-[1200px] px-4 pb-16 pt-8 md:px-8">
        <div className="grid gap-8 rounded-card border-[1.5px] border-line-strong bg-sand p-8 md:grid-cols-3">
          <div>
            <Eyebrow className="text-orange">Private by default</Eyebrow>
            <h2 id="priv-h" className="mt-2 font-serif text-[26px] font-semibold leading-tight">
              What the public sees, and what stays inside
            </h2>
          </div>
          <div>
            <p className="flex items-center gap-2 text-[15px] font-semibold">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="12" cy="12" r="3" />
                <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
              </svg>
              Public on HelloGrandthum
            </p>
            <ul className="mt-2.5 list-disc pl-4.5 text-[15px] leading-loose">
              <li>Your listing, hours and photos</li>
              <li>Offers and jobs you mark as public</li>
              <li>Events you open to visitors</li>
            </ul>
          </div>
          <div>
            <p className="flex items-center gap-2 text-[15px] font-semibold">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              Members only
            </p>
            <ul className="mt-2.5 list-disc pl-4.5 text-[15px] leading-loose">
              <li>Notices, asks and offers, replies</li>
              <li>Room bookings and candidates passed on</li>
              <li>Your inquiries and insights (owner only)</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href="#sign-in" className="inline-flex min-h-12 items-center rounded-full bg-orange px-5.5 font-semibold text-white no-underline hover:bg-orange-dark hover:text-white">
            Sign in
          </a>
          <a href="#register" className="inline-flex min-h-12 items-center rounded-full border-[1.5px] border-forest px-5.5 font-semibold text-forest no-underline hover:bg-sand hover:text-forest">
            Register your business
          </a>
        </div>
      </section>
    </>
  );
}
