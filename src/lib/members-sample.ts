// SAMPLE DATA for the members' area (For Businesses), not real activity. Used by
// src/lib/data.ts until the database is connected. Building notices and job openings
// come from sample-data.ts so the public pages and the members' pages agree.

/** The business a sample sign-in opens. Real sign-in finds the business from the phone number. */
export const SAMPLE_MEMBER = { business: "studio-verve-interiors", role: "owner" as const, person: "Owner" };

/** Businesses that have an owner on the network. The others can be claimed. */
export const memberSlugs = [
  "studio-verve-interiors",
  "codecraft-it-solutions",
  "mehta-and-associates",
  "kavita-rao-advocate",
  "skyline-property-advisors",
  "quick-fix-services",
  "greenleaf-clinic",
  "corner-cafe",
  "campus-pharmacy",
  "studio-salon",
];

/** Members who joined most recently first, for "Recently joined". */
export const recentlyJoined = ["kavita-rao-advocate", "quick-fix-services", "corner-cafe", "greenleaf-clinic"];

/** What each member offers, so the directory finds "courier" or "ac repair". */
export const directoryKeywords: Record<string, string> = {
  "mehta-and-associates": "ca gst tax accounts audit bookkeeping",
  "kavita-rao-advocate": "lawyer advocate contracts legal",
  "codecraft-it-solutions": "website app software it developer",
  "northline-logistics": "courier delivery logistics shipping",
  "skyline-property-advisors": "office space rent lease property",
  "quick-fix-services": "ac repair electrician plumber maintenance",
  "corner-cafe": "catering lunch coffee food",
  "studio-verve-interiors": "interior design fit-out furniture signage",
  "campus-pharmacy": "medicine pharmacy first aid",
  "studio-salon": "salon hair beauty",
  "greenleaf-clinic": "doctor clinic health",
};

export type PostKind = "need" | "offer" | "free" | "lost";

export const boardPosts: { kind: PostKind; business: string; ago: string; title: string; body?: string; replies: string; daysLeft: number }[] = [
  { kind: "need", business: "mehta-and-associates", ago: "40 min ago", title: "A courier for daily document pickups", body: "Two pickups a day, A-204 to the GST office in Sector 62. Looking for someone already working in the building.", replies: "3 replies", daysLeft: 6 },
  { kind: "offer", business: "corner-cafe", ago: "2 h ago", title: "15% off office lunch orders for members, Monday to Friday", body: "Order by 11:30 am and we deliver to your desk at 1 pm. Show the member code at the counter.", replies: "12 interested", daysLeft: 5 },
  { kind: "free", business: "codecraft-it-solutions", ago: "Yesterday", title: "Six office chairs, free, collect from B-406", body: "Mesh backs, all working. We\u2019re moving to standing desks.", replies: "2 asked", daysLeft: 6 },
  { kind: "lost", business: "campus-pharmacy", ago: "Yesterday", title: "Found: a car key with a blue tag", body: "Left at our counter on Sunday evening. Describe the key ring to collect it.", replies: "", daysLeft: 6 },
  { kind: "need", business: "studio-salon", ago: "2 days ago", title: "A designer for our new price list and window sign", replies: "1 reply", daysLeft: 5 },
  { kind: "offer", business: "quick-fix-services", ago: "3 days ago", title: "Free AC filter check for offices on floor 5 this week", replies: "4 interested", daysLeft: 4 },
];

export const memberEvents = [
  { title: "Members\u2019 breakfast", startsAt: "2026-12-27T09:00:00+05:30", place: "Corner Caf\u00e9, G-01", going: 23, mine: false },
  { title: "GST filing basics, a talk by Mehta and Associates", startsAt: "2027-01-06T17:00:00+05:30", place: "Meeting room B, IT Tower 3", going: 11, mine: true },
];

export const rooms = [
  { id: "room-a", name: "Meeting room A", where: "IT Tower 1 · floor 1", seats: "8 seats", kit: "TV screen" },
  { id: "room-b", name: "Meeting room B", where: "IT Tower 3 · floor 1", seats: "12 seats", kit: "Video calls" },
  { id: "terrace", name: "Terrace", where: "IT Tower 2 · roof", seats: "Up to 40", kit: "Open air" },
  { id: "hall", name: "Event hall", where: "Retail Spaces · floor 2", seats: "Up to 80", kit: "Sound system" },
];

export const BOOKING_RULES = { firstHour: 9, lastHour: 19, maxHours: 3, daysAhead: 14, perWeek: 4, cancelBeforeMinutes: 60 };

/** The signed-in business's bookings: day 0 is today. */
export const myBookings = [
  { room: "room-a", day: 0, start: 15, hours: 1 },
  { room: "terrace", day: 4, start: 17, hours: 2 },
];

const bookers = ["codecraft-it-solutions", "mehta-and-associates", "skyline-property-advisors", "kavita-rao-advocate", "corner-cafe", "studio-salon"];

/** Other members' bookings, made up from the room and the day so every day looks different. */
export function sampleTaken(roomIndex: number, day: number) {
  const taken: Record<number, string> = {};
  const seed = roomIndex * 7 + day;
  ([[11, 2], [14, 1], [16, 1], [10, 1], [17, 2]] as const).forEach(([h, n], i) => {
    if ((seed + i) % 3 !== 0) for (let k = 0; k < n; k++) taken[h + k] = bookers[(seed + i) % bookers.length];
  });
  if (roomIndex === 0 && day === 0) {
    delete taken[13];
    delete taken[14];
    taken[16] = "codecraft-it-solutions";
  }
  return taken;
}

export const jobDetails: Record<string, { hours: string; posted: string; isPublic: boolean; referrals?: number }> = {
  "studio-verve-interiors": { hours: "Mon to Sat, 10 am to 7 pm", posted: "Posted 5 days ago", isPublic: true, referrals: 2 },
  "codecraft-it-solutions": { hours: "Mon to Fri, hybrid", posted: "Posted a week ago", isPublic: true },
  "sharma-electronics": { hours: "6 days a week, shifts", posted: "Posted 4 days ago", isPublic: true },
  "greenleaf-clinic": { hours: "4 pm to 8 pm", posted: "Posted 2 days ago", isPublic: true },
  "mehta-and-associates": { hours: "6 months from January", posted: "Posted 2 days ago", isPublic: false },
  "corner-cafe": { hours: "Saturdays and Sundays", posted: "Posted today", isPublic: true },
};

export const passedToMe = [
  {
    id: "c1",
    name: "Aman K.",
    forRole: "Junior interior designer",
    from: "skyline-property-advisors",
    note: "Strong portfolio and very good with clients. We had no design opening, so we thought of you.",
    on: "2026-12-18",
    phone: "90000 00112",
  },
];

/** Monthly numbers for the signed-in business. The last month is the month so far. */
export const insights = {
  months: ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"],
  soFarDays: 21,
  metrics: {
    views: { label: "Profile views", noun: "profile views", data: [210, 245, 268, 301, 349, 286], sameDaysLastMonth: 242 },
    calls: { label: "Taps on Call", noun: "taps on Call", data: [18, 22, 25, 29, 35, 26], sameDaysLastMonth: 24 },
    whatsapp: { label: "Taps on WhatsApp", noun: "taps on WhatsApp", data: [21, 26, 31, 38, 43, 36], sameDaysLastMonth: 30 },
    inquiries: { label: "Inquiries", noun: "inquiries", data: [6, 9, 8, 12, 16, 11], sameDaysLastMonth: 12 },
  },
  other: { email: 9, directions: 31 },
  sources: [
    { label: "Search on HelloGrandthum", pct: 46 },
    { label: "Explore floor view", pct: 28 },
    { label: "Home page", pct: 15 },
    { label: "Links shared on WhatsApp", pct: 11 },
  ],
  topics: [
    { label: "Office fit-out", count: 27 },
    { label: "3D concept pack", count: 16 },
    { label: "Retail fit-out", count: 14 },
    { label: "Something else", count: 8 },
  ],
  inquiries: [
    { name: "Priya", topic: "Office fit-out", excerpt: "40 seats on floor 7, need a layout by January\u2026", ago: "1 h ago", unread: true },
    { name: "Rohit", topic: "3D concept pack", excerpt: "For a caf\u00e9 in the retail block\u2026", ago: "5 h ago", unread: true },
    { name: "Neha", topic: "Retail fit-out", excerpt: "Replied", ago: "Friday", unread: false },
  ],
  replyHours: 3,
};
