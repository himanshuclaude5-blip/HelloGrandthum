// Inquiry checks shared by the form (in the browser) and the server action.

export type InquiryField = "name" | "phone" | "message" | "agree";
export type InquiryErrors = Partial<Record<InquiryField, string>>;
export type InquiryValues = { name: string; phone: string; message: string; agree: boolean };

/** Ten digits starting 6 to 9, allowing a +91 or 0 prefix and spaces. */
export function cleanPhone(raw: string) {
  const digits = raw.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

/** Errors in the order the fields appear on the form. */
export function checkInquiry(v: InquiryValues): InquiryErrors {
  const errors: InquiryErrors = {};
  if (!v.name.trim()) errors.name = "Enter your name.";
  if (!cleanPhone(v.phone)) errors.phone = "Enter a 10-digit mobile number, like 98100 24510.";
  if (!v.message.trim()) errors.message = "Tell them a little about what you need.";
  else if (v.message.length > 1000) errors.message = "Keep the message under 1,000 characters.";
  if (!v.agree) errors.agree = "Tick the box so we can pass your inquiry on.";
  return errors;
}
