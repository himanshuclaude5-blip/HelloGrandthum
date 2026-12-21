import type { EventItem } from "@/lib/data";

/** Google Calendar link: works for every visitor without a download. Events are taken as 2 hours long. */
export function calendarHref(e: Pick<EventItem, "title" | "startsAt" | "location">) {
  const start = new Date(e.startsAt);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: `${fmt(start)}/${fmt(end)}`,
    location: `${e.location}, Grandthum, Greater Noida West`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}
