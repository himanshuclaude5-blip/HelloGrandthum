import type { WeeklyHours } from "@/db/schema";

const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export type OpenStatus = { open: boolean; label: string };

/** Day of week (0 = Sunday) and minutes since midnight on the Grandthum campus clock. */
function campusClock(at: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = DAY_NAMES.indexOf(get("weekday"));
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** "19:00" → "7 PM", "09:30" → "9:30 AM" */
export function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m ? `${h12}:${String(m).padStart(2, "0")} ${suffix}` : `${h12} ${suffix}`;
}

/** Open now is always computed from hours, never stored. */
export function openStatus(hours: WeeklyHours | null | undefined, at = new Date()): OpenStatus {
  if (!hours || Object.keys(hours).length === 0) {
    return { open: false, label: "Hours not listed" };
  }
  const { day, minutes } = campusClock(at);
  const today = hours[DAYS[day]] ?? [];

  for (const [start, end] of today) {
    if (minutes >= toMinutes(start) && minutes < toMinutes(end)) {
      return { open: true, label: `Open until ${formatTime(end)}` };
    }
  }
  const laterToday = today.find(([start]) => toMinutes(start) > minutes);
  if (laterToday) {
    return { open: false, label: `Closed · opens ${formatTime(laterToday[0])}` };
  }
  for (let ahead = 1; ahead <= 7; ahead++) {
    const d = (day + ahead) % 7;
    const first = (hours[DAYS[d]] ?? [])[0];
    if (first) {
      const when = ahead === 1 ? "tomorrow" : DAY_NAMES[d];
      return { open: false, label: `Closed · opens ${when} ${formatTime(first[0])}` };
    }
  }
  return { open: false, label: "Closed" };
}
