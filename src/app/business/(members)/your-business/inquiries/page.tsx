import type { Metadata } from "next";
import { Suspense } from "react";
import { InquiryInbox } from "@/components/business/inquiry-inbox";
import { PagePlaceholder } from "@/components/business/placeholder";
import { getInquiries } from "@/lib/data";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Inquiries" };

export default function InquiriesPage() {
  return (
    <Suspense fallback={<PagePlaceholder label="Loading your inquiries" />}>
      <Inquiries />
    </Suspense>
  );
}

// Owners and staff both see inquiries: whoever is at the desk can reply.
async function Inquiries() {
  await requireMember();
  const inbox = await getInquiries();
  return <InquiryInbox inbox={inbox} />;
}
