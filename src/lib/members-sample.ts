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

/** Who to ask for at each member business. Sample names; phone and email come from the business's profile. */
export const contactPeople: Record<string, { name: string; role: string }> = {
  "studio-verve-interiors": { name: "Ananya Verma", role: "Owner" },
  "codecraft-it-solutions": { name: "Rahul Bansal", role: "Office manager" },
  "mehta-and-associates": { name: "Nikhil Mehta", role: "Partner" },
  "kavita-rao-advocate": { name: "Kavita Rao", role: "Advocate" },
  "skyline-property-advisors": { name: "Sameer Gupta", role: "Leasing manager" },
  "quick-fix-services": { name: "Imran Khan", role: "Service manager" },
  "greenleaf-clinic": { name: "Pooja Sinha", role: "Front desk" },
  "corner-cafe": { name: "Arjun Malik", role: "Manager" },
  "campus-pharmacy": { name: "Deepak Yadav", role: "Pharmacist" },
  "studio-salon": { name: "Neha Kapoor", role: "Owner" },
};

/** A post stays on the board for this many days, counting the day it was posted. */
export const BOARD_DAYS = 30;

/** Newest first. Days count back from today so the sample board never looks empty; `ago` is only for posts from today. */
export const boardPosts: { kind: PostKind; business: string; daysAgo: number; ago?: string; title: string; body?: string; replies: string }[] = [
  { kind: "need", business: "mehta-and-associates", daysAgo: 0, ago: "40 min ago", title: "A courier for daily document pickups", body: "Two pickups a day, A-204 to the GST office in Sector 62. Looking for someone already working in the building.", replies: "3 replies" },
  { kind: "offer", business: "corner-cafe", daysAgo: 0, ago: "2 h ago", title: "15% off office lunch orders for members, Monday to Friday", body: "Order by 11:30 am and we deliver to your desk at 1 pm. Show the member code at the counter.", replies: "12 interested" },
  { kind: "free", business: "codecraft-it-solutions", daysAgo: 1, title: "Six office chairs, free, collect from B-406", body: "Mesh backs, all working. We\u2019re moving to standing desks.", replies: "2 asked" },
  { kind: "lost", business: "campus-pharmacy", daysAgo: 1, title: "Found: a car key with a blue tag", body: "Handed in at our counter. Describe the key ring to collect it.", replies: "" },
  { kind: "need", business: "studio-salon", daysAgo: 2, title: "A designer for our new price list and window sign", replies: "1 reply" },
  { kind: "need", business: "studio-verve-interiors", daysAgo: 2, title: "A carpenter for a two-day fit-out in IT Tower 2", body: "Shelving and one partition. Starts the first week of January.", replies: "2 replies" },
  { kind: "offer", business: "quick-fix-services", daysAgo: 3, title: "Free AC filter check for offices on floor 5", replies: "4 interested" },
  { kind: "offer", business: "greenleaf-clinic", daysAgo: 6, title: "Blood pressure and sugar checks for office teams", body: "We come to your floor. Groups of 10 or more.", replies: "7 interested" },
  { kind: "need", business: "kavita-rao-advocate", daysAgo: 9, title: "A shared printer and scanner near A-302", body: "About 200 pages a month. Happy to split the running cost.", replies: "2 replies" },
  { kind: "free", business: "skyline-property-advisors", daysAgo: 12, title: "Two whiteboards, free to a good office", replies: "5 asked" },
  { kind: "lost", business: "corner-cafe", daysAgo: 15, title: "Found: black umbrella with a wooden handle", replies: "" },
  { kind: "offer", business: "codecraft-it-solutions", daysAgo: 15, title: "A free website check for members", body: "Send us your link and we\u2019ll reply with three things to fix.", replies: "9 interested" },
  { kind: "need", business: "greenleaf-clinic", daysAgo: 19, title: "An electrician for two new power points", replies: "4 replies" },
  { kind: "free", business: "mehta-and-associates", daysAgo: 23, title: "Box files and folders, about 60", replies: "3 asked" },
  { kind: "offer", business: "campus-pharmacy", daysAgo: 27, title: "Free first aid kit refills for member offices", replies: "11 interested" },
];

export const memberEvents = [
  { title: "Members\u2019 breakfast", startsAt: "2026-12-27T09:00:00+05:30", place: "Corner Caf\u00e9, G-01", going: 23, mine: false },
  { title: "GST filing basics, a talk by Mehta and Associates", startsAt: "2027-01-06T17:00:00+05:30", place: "Meeting room B, IT Tower 3", going: 11, mine: true },
];

/**
 * The paid ad on the members' home, one at a time. Grandthum management books it;
 * a business never sees its own ad.
 * TODO when the database is connected: read the booked ad with its start and end dates and artwork.
 */
export const featuredAd = {
  business: "corner-cafe",
  headline: "Team lunch, brought up to your floor",
  pitch: "Office orders for 5 to 50 people.",
  offer: { big: "15%", small: "off for members" },
  cta: "See the menu",
};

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

/**
 * People who applied to a business's job, newest first. Names are made up, phone numbers use
 * the 90000 sample range and emails example.com. The resume text becomes a sample PDF.
 * TODO when the database is connected: read the business's applications and store the sorting.
 */
export type SampleApplicant = {
  id: string;
  business: string;
  jobTitle: string;
  name: string;
  phone: string;
  email?: string;
  note?: string;
  ago: string;
  status: "new" | "shortlisted" | "rejected";
  resume: { about: string; experience: string[]; education: string[]; skills: string };
};
export const applicants: SampleApplicant[] = [
  {
    id: "a-207", business: "studio-verve-interiors", jobTitle: "Junior interior designer", name: "Ishita Malhotra", phone: "90000 00521", email: "ishita@mail.example.com", ago: "3 h ago", status: "new",
    note: "I live in Gaur City, ten minutes away, and can start from the second week of January. My portfolio has two office projects.",
    resume: { about: "Interior designer with one year of studio experience in office and retail projects.", experience: ["Junior designer, a Noida studio, 2025 to 2026: drawings and site visits for four office fit-outs.", "Intern, retail design firm, 2025: material boards and 3D views."], education: ["B.Des Interior Design, 2025"], skills: "AutoCAD, SketchUp, V-Ray, material selection, site measurement" },
  },
  {
    id: "a-206", business: "studio-verve-interiors", jobTitle: "Junior interior designer", name: "Karan Bhatia", phone: "90000 00522", ago: "yesterday", status: "new",
    resume: { about: "Recent interior design graduate looking for a first full-time role.", experience: ["Final-year project: a 1,200 sq ft co-working space, from concept to working drawings.", "Summer intern, furniture workshop, 2025."], education: ["Diploma in Interior Design, 2026"], skills: "AutoCAD, SketchUp, hand sketching, furniture detailing" },
  },
  {
    id: "a-204", business: "studio-verve-interiors", jobTitle: "Junior interior designer", name: "Ritu Chauhan", phone: "90000 00523", email: "ritu@mail.example.com", ago: "3 days ago", status: "shortlisted",
    note: "I have handled shop fit-outs on site, including vendor follow-up. Happy to come in for a trial day.",
    resume: { about: "Designer with two years in retail interiors and hands-on site coordination.", experience: ["Designer, retail fit-out company, 2024 to 2026: nine shop interiors across Delhi NCR.", "Site assistant, 2024: measurements, vendor follow-up and snag lists."], education: ["B.Sc Interior Design, 2024"], skills: "AutoCAD, 3ds Max, BOQs, vendor coordination, site supervision" },
  },
  {
    id: "a-203", business: "studio-verve-interiors", jobTitle: "Junior interior designer", name: "Mohit Saini", phone: "90000 00524", email: "mohit@mail.example.com", ago: "4 days ago", status: "rejected",
    note: "My background is in print design and I would like to move into interiors.",
    resume: { about: "Graphic designer with three years in print, moving into interior design.", experience: ["Graphic designer, print house, 2023 to 2026: brochures, signage and packaging."], education: ["B.A. Applied Arts, 2023"], skills: "Illustrator, Photoshop, InDesign, basic SketchUp" },
  },
];
