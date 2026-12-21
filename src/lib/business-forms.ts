// Checks for the For Businesses forms, shared by the browser and the server actions.
import { cleanPhone } from "@/lib/inquiry";

export type SignInErrors = Partial<Record<"phone" | "code", string>>;

export function checkPhone(phone: string): SignInErrors {
  return cleanPhone(phone) ? {} : { phone: "Enter a 10-digit mobile number, like 98100 24510." };
}

export function checkSignIn(phone: string, code: string): SignInErrors {
  const errors = checkPhone(phone);
  if (!/^\d{6}$/.test(code.replace(/\s/g, ""))) errors.code = "Enter the 6 digits from the message.";
  return errors;
}

export type ClaimField = "name" | "phone" | "proof";
export type ClaimErrors = Partial<Record<ClaimField | "business", string>>;

export const PROOF_KINDS = ["Rent agreement", "GST certificate"] as const;
export const PROOF_MAX_BYTES = 4 * 1024 * 1024; // Vercel takes request bodies up to 4.5 MB
const PROOF_TYPES = /^(image\/(jpeg|png|webp|heic)|application\/pdf)$/;

/** file: null when nothing is attached. */
export function checkClaim(v: { name: string; phone: string; file: { size: number; type: string } | null }): ClaimErrors {
  const errors: ClaimErrors = {};
  if (!v.name.trim()) errors.name = "Enter your name.";
  if (!cleanPhone(v.phone)) errors.phone = "Enter a 10-digit mobile number, like 98100 24510.";
  if (!v.file || v.file.size === 0) errors.proof = "Attach a photo or PDF that shows the unit number.";
  else if (!PROOF_TYPES.test(v.file.type)) errors.proof = "Attach a photo (JPG or PNG) or a PDF.";
  else if (v.file.size > PROOF_MAX_BYTES) errors.proof = "That file is over 4 MB. Attach a smaller photo or PDF.";
  return errors;
}

/** "98xxx xx510" */
export function maskPhone(phone: string) {
  const d = cleanPhone(phone) ?? phone.replace(/\D/g, "");
  return d.length === 10 ? `${d.slice(0, 2)}xxx xx${d.slice(7)}` : d;
}
