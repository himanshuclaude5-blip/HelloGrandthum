import type { Metadata } from "next";
import { Suspense } from "react";
import { PagePlaceholder } from "@/components/business/placeholder";
import { ProfileForm } from "@/components/business/profile-form";
import { getProfileDraft } from "@/lib/data";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Edit your profile" };

export default function EditProfilePage() {
  return (
    <Suspense fallback={<PagePlaceholder label="Loading your profile" />}>
      <EditProfile />
    </Suspense>
  );
}

async function EditProfile() {
  const { business: me, role } = await requireMember();
  if (role !== "owner") return <p className="mt-8 rounded-card bg-sand px-6 py-5 text-base">Only the owner of {me.name} can change the profile. Ask them if something on it is wrong.</p>;
  const draft = await getProfileDraft(me.slug);
  if (!draft) return <p className="mt-8 rounded-card bg-sand px-6 py-5 text-base">We couldn&rsquo;t load your profile. Refresh the page, or try again in a minute.</p>;
  return <ProfileForm draft={draft} />;
}
