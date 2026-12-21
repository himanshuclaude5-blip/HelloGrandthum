// Profile edit checks, shared by the form (in the browser) and the server action.
import { cleanPhone } from "@/lib/inquiry";

export const DAYS = [
  ["mon", "Monday"],
  ["tue", "Tuesday"],
  ["wed", "Wednesday"],
  ["thu", "Thursday"],
  ["fri", "Friday"],
  ["sat", "Saturday"],
  ["sun", "Sunday"],
] as const;
export type DayKey = (typeof DAYS)[number][0];

export const LIMITS = { tagline: 120, about: 600, serviceTitle: 60, serviceBody: 140 } as const;
export const PRIMARY_BUTTONS = ["Request a quote", "Book an appointment", "Send a message"] as const;
export const SERVICE_SLOTS = 3;

export type DayHours = { open: boolean; from: string; to: string };
export type ProfileValues = {
  tagline: string;
  about: string;
  phone: string;
  whatsapp: boolean;
  email: string;
  primary: string;
  hours: Record<DayKey, DayHours>;
  services: { title: string; body: string }[];
};

/** Field keys in the order they appear on the form; hours and services carry their day or slot. */
export type ProfileErrors = Record<string, string>;

export function checkProfile(v: ProfileValues): ProfileErrors {
  const e: ProfileErrors = {};
  if (!v.tagline.trim()) e.tagline = "Write one line about what you do.";
  else if (v.tagline.length > LIMITS.tagline) e.tagline = `Keep the tagline to ${LIMITS.tagline} characters.`;
  if (v.about.length > LIMITS.about) e.about = `Keep this to ${LIMITS.about} characters.`;
  if (!cleanPhone(v.phone)) e.phone = "Enter a 10-digit mobile number, like 98100 24510.";
  if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = "Enter an email address like name@business.com, or leave it empty.";
  for (const [d, name] of DAYS) {
    const h = v.hours[d];
    if (!h.open) continue;
    if (!h.from || !h.to) e[`hours-${d}`] = `Enter opening and closing times for ${name}.`;
    else if (h.to <= h.from) e[`hours-${d}`] = `${name}: closing time must be after opening time.`;
  }
  v.services.forEach((s, i) => {
    if (s.body.trim() && !s.title.trim()) e[`service-${i}`] = `Service ${i + 1}: add a name, or clear the description.`;
    else if (s.title.length > LIMITS.serviceTitle || s.body.length > LIMITS.serviceBody)
      e[`service-${i}`] = `Service ${i + 1}: keep the name to ${LIMITS.serviceTitle} and the description to ${LIMITS.serviceBody} characters.`;
  });
  if (!PRIMARY_BUTTONS.includes(v.primary as (typeof PRIMARY_BUTTONS)[number])) e.primary = "Choose the main button.";
  return e;
}

/** The form's fields, read back into values. */
export function readProfile(f: FormData): ProfileValues {
  const s = (k: string) => String(f.get(k) ?? "");
  return {
    tagline: s("tagline"),
    about: s("about"),
    phone: s("phone"),
    whatsapp: f.get("whatsapp") === "on",
    email: s("email"),
    primary: s("primary"),
    hours: Object.fromEntries(DAYS.map(([d]) => [d, { open: f.get(`open-${d}`) === "on", from: s(`from-${d}`), to: s(`to-${d}`) }])) as Record<DayKey, DayHours>,
    services: Array.from({ length: SERVICE_SLOTS }, (_, i) => ({ title: s(`s-title-${i}`), body: s(`s-body-${i}`) })),
  };
}
