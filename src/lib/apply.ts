// Job application checks shared by the popup (in the browser) and the server action.
import { cleanPhone } from "@/lib/inquiry";

/**
 * Whether Apply opens the application form. Applications aren't stored yet, so on the live site
 * Apply goes to the business's contact details instead, and the form shows only with `npm run dev`.
 * TODO when the database and storage are connected: remove this, so the form shows everywhere.
 */
export const APPLICATIONS_OPEN = process.env.NODE_ENV === "development";

export type ApplyField = "name" | "phone" | "email" | "resume" | "agree";
export type ApplyErrors = Partial<Record<ApplyField, string>>;

export const RESUME_MAX_BYTES = 4 * 1024 * 1024; // Vercel takes request bodies up to 4.5 MB
export const RESUME_KEEP_DAYS = 90;
export const RESUME_ACCEPT = ".pdf,.doc,.docx";

/** Errors in the order the fields appear on the form. resume: null when nothing is attached. */
export function checkApplication(v: { name: string; phone: string; email: string; resume: { name: string; size: number } | null; agree: boolean }): ApplyErrors {
  const errors: ApplyErrors = {};
  if (!v.name.trim()) errors.name = "Enter your name.";
  if (!cleanPhone(v.phone)) errors.phone = "Enter a 10-digit mobile number, like 98100 24510.";
  if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) errors.email = "Check the email address, like name@example.com.";
  if (!v.resume || v.resume.size === 0) errors.resume = "Attach your resume.";
  // Checked by name: browsers don't always report a type for Word files.
  else if (!/\.(pdf|docx?)$/i.test(v.resume.name)) errors.resume = "Attach a PDF or Word file.";
  else if (v.resume.size > RESUME_MAX_BYTES) errors.resume = "That file is over 4 MB. Attach a smaller one.";
  if (!v.agree) errors.agree = "Tick the box so we can send your application.";
  return errors;
}
