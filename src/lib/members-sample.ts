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

/**
 * Paid spots in the members' Featured Businesses box. Grandthum management books them;
 * a business never sees itself here.
 * TODO when the database is connected: read booked spots with their start and end dates.
 */
// inquire: the button opens the business's inquiry form instead of the top of its profile.
export const featured: { business: string; pitch: string; cta: string; inquire?: boolean }[] = [
  { business: "corner-cafe", pitch: "Office lunch orders for teams of 5 to 50, brought up to your floor. 15% off for members.", cta: "See the menu" },
  { business: "greenleaf-clinic", pitch: "A free first consultation for anyone who works at Grandthum, until 31 January.", cta: "Book a visit", inquire: true },
  { business: "codecraft-it-solutions", pitch: "Websites and apps for small businesses, with a year of support included.", cta: "Ask for a quote", inquire: true },
];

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
  replyHours: 3,
};

/**
 * Inquiries sent to Studio Verve from its profile, newest first. Phone numbers use the
 * 90000 sample range and emails example.com.
 * TODO when the database is connected: read the business's inquiries and store replies.
 */
export type InboxItem = {
  id: string;
  name: string;
  company?: string;
  phone: string;
  email?: string;
  prefers: "WhatsApp" | "Call" | "Email";
  topic: string;
  message: string;
  ago: string;
  replied: boolean;
};
export const inbox: InboxItem[] = [
  { id: "q-1042", name: "Priya Nair", company: "Ledgerline Fintech", phone: "90000 00431", email: "priya@ledgerline.example.com", prefers: "WhatsApp", topic: "Office fit-out", message: "We are moving 40 people to floor 7 of IT Tower 2 in March. We need a layout and a cost range by mid-January. Can we meet this week?", ago: "1 h ago", replied: false },
  { id: "q-1041", name: "Rohit Bansal", phone: "90000 00432", prefers: "Call", topic: "3D concept pack", message: "Opening a small caf\u00e9 in the retail block, about 600 sq ft. Looking for a concept and renders before I sign the lease.", ago: "5 h ago", replied: false },
  { id: "q-1039", name: "Neha Gupta", company: "Bloom Florist", phone: "90000 00433", prefers: "WhatsApp", topic: "Retail fit-out", message: "Need a storefront and display joinery for shop G-11. Budget is flexible for the right design.", ago: "Friday", replied: true },
  { id: "q-1036", name: "Arjun Mehta", company: "Mehta and Associates", phone: "90000 00434", email: "arjun@mehta.example.com", prefers: "Email", topic: "Book a visit to the studio", message: "Would like to see some finished work before we refurbish our meeting room. Any afternoon next week works.", ago: "16 Dec", replied: true },
  { id: "q-1031", name: "Sana Qureshi", phone: "90000 00435", prefers: "WhatsApp", topic: "Something else", message: "Do you take on residential projects too, or only offices and shops?", ago: "12 Dec", replied: true },
];

