import { getApplicantResume } from "@/lib/data";
import { getSignedInMember } from "@/lib/session";

/**
 * An applicant's resume, only for the business the application was sent to.
 * Anyone else gets "not found", so a link that leaks opens nothing.
 * TODO when storage is connected: redirect to a short-lived signed link to the private file.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const [{ id }, member] = await Promise.all([params, getSignedInMember()]);
  const resume = member && (await getApplicantResume(member.business.slug, id));
  if (!resume) return new Response("Resume not found.", { status: 404, headers: { "Cache-Control": "no-store" } });

  const how = new URL(request.url).searchParams.has("download") ? "attachment" : "inline";
  return new Response(resume.body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${how}; filename="${resume.fileName}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}
