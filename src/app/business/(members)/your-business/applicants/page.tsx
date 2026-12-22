import type { Metadata } from "next";
import { Suspense } from "react";
import { Applicants } from "@/components/business/applicants";
import { PagePlaceholder } from "@/components/business/placeholder";
import { getApplicants } from "@/lib/data";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Applicants" };

export default function ApplicantsPage() {
  return (
    <Suspense fallback={<PagePlaceholder label="Loading your applicants" />}>
      <Content />
    </Suspense>
  );
}

// Only applications sent to the signed-in business are ever read here.
async function Content() {
  const { business: me } = await requireMember();
  return <Applicants jobs={await getApplicants(me.slug)} />;
}
