// Leasing inquiry checks shared by the popup (in the browser) and the server action.
import { cleanPhone } from "@/lib/inquiry";

export const SPACE_KINDS = ["Office", "Shop"] as const;
export const SIZES = ["Under 500 sq ft", "500 to 1,500 sq ft", "1,500 to 4,000 sq ft", "4,000+ sq ft", "Not sure yet"] as const;

export type LeasingField = "name" | "phone" | "agree";
export type LeasingErrors = Partial<Record<LeasingField, string>>;

/** Errors in the order the fields appear on the form. */
export function checkLeasing(v: { name: string; phone: string; agree: boolean }): LeasingErrors {
  const errors: LeasingErrors = {};
  if (!v.name.trim()) errors.name = "Enter your name.";
  if (!cleanPhone(v.phone)) errors.phone = "Enter a 10-digit mobile number, like 98100 24510.";
  if (!v.agree) errors.agree = "Tick the box so the leasing team can call you.";
  return errors;
}
