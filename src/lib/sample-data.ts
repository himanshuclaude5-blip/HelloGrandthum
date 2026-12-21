// SAMPLE DATA, not real businesses. Used by src/lib/data.ts until the database is
// connected, and by scripts/seed.ts to fill a new database. Replace with the campus
// office's real business list, unit list and photos before launch.
import type { WeeklyHours } from "@/db/schema";

export type Band = "mustard" | "forest" | "forest2" | "orange";

// blurb: what the building is mostly known for, under its name on the home page.
// letter: the prefix on unit numbers, as on the Tower B plan ("B-406" = IT Tower 2, floor 4, unit 06).
export const towers = [
  { slug: "it-tower-1", name: "IT Tower 1", type: "it", floorCount: 34, letter: "A", blurb: "Finance and Legal" },
  { slug: "it-tower-2", name: "IT Tower 2", type: "it", floorCount: 30, letter: "B", blurb: "Tech and SaaS" },
  { slug: "it-tower-3", name: "IT Tower 3", type: "it", floorCount: 12, letter: "C", blurb: "Design and Services" },
  { slug: "retail", name: "Retail Spaces", type: "retail", floorCount: 3, letter: "", blurb: "Shops and Clinics" },
] as const;

export type TowerSlug = (typeof towers)[number]["slug"];

export const categories = [
  { slug: "retail-and-shopping", name: "Retail and Shopping", kind: "retail" },
  { slug: "health-and-wellness", name: "Health and Wellness", kind: "both" },
  { slug: "it-and-software", name: "IT and Software", kind: "office" },
  { slug: "accounting-and-tax", name: "Accounting and Tax", kind: "office" },
  { slug: "design-and-interiors", name: "Design and Interiors", kind: "office" },
  { slug: "legal", name: "Legal", kind: "office" },
  { slug: "home-services", name: "Home Services", kind: "office" },
  { slug: "education", name: "Education", kind: "both" },
  { slug: "property", name: "Property", kind: "office" },
  { slug: "food-and-drink", name: "Food and drink", kind: "retail" },
  { slug: "pharmacy", name: "Pharmacy", kind: "retail" },
  { slug: "beauty", name: "Beauty", kind: "retail" },
  { slug: "fashion", name: "Fashion", kind: "retail" },
  { slug: "electronics", name: "Electronics", kind: "retail" },
  { slug: "logistics", name: "Logistics", kind: "office" },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];

/** Categories shown in "Browse by category" on the home page, in order. */
export const homeCategories: CategorySlug[] = [
  "retail-and-shopping",
  "health-and-wellness",
  "it-and-software",
  "accounting-and-tax",
  "design-and-interiors",
  "legal",
  "home-services",
  "education",
  "property",
];

const weekdays = (open: string, close: string, saturday = true): WeeklyHours => {
  const day: [string, string][] = [[open, close]];
  return {
    mon: day,
    tue: day,
    wed: day,
    thu: day,
    fri: day,
    ...(saturday ? { sat: day } : {}),
  };
};
const everyDay = (open: string, close: string): WeeklyHours => ({
  ...weekdays(open, close),
  sun: [[open, close]],
});

export type SampleBusiness = {
  slug: string;
  name: string;
  category: CategorySlug;
  tower: TowerSlug;
  floor: number; // 0 = ground floor
  unit: string; // "C-510" in the IT towers, "G-04" in Retail Spaces
  hours: WeeklyHours;
  band: Band;
  photo?: { src: string; alt: string };
};

export const businesses: SampleBusiness[] = [
  // Offices: IT Towers 1 to 3
  { slug: "studio-verve-interiors", name: "Studio Verve Interiors", category: "design-and-interiors", tower: "it-tower-3", floor: 5, unit: "C-510", hours: weekdays("10:00", "19:00"), band: "mustard" },
  { slug: "codecraft-it-solutions", name: "CodeCraft IT Solutions", category: "it-and-software", tower: "it-tower-2", floor: 4, unit: "B-406", hours: weekdays("09:30", "19:00", false), band: "forest" },
  { slug: "mehta-and-associates", name: "Mehta and Associates", category: "accounting-and-tax", tower: "it-tower-1", floor: 2, unit: "A-204", hours: weekdays("10:00", "18:00"), band: "orange" },
  { slug: "kavita-rao-advocate", name: "Kavita Rao", category: "legal", tower: "it-tower-1", floor: 3, unit: "A-302", hours: weekdays("10:00", "17:00"), band: "forest2" },
  { slug: "skyline-property-advisors", name: "Skyline Property Advisors", category: "property", tower: "it-tower-2", floor: 6, unit: "B-601", hours: weekdays("10:00", "18:00"), band: "forest" },
  // From the campus directory, not claimed by its owner yet: shows the thin profile.
  { slug: "northline-logistics", name: "Northline Logistics", category: "logistics", tower: "it-tower-2", floor: 4, unit: "B-412", hours: {}, band: "forest2" },
  { slug: "quick-fix-services", name: "Quick Fix Services", category: "home-services", tower: "it-tower-3", floor: 5, unit: "C-504", hours: everyDay("09:00", "20:00"), band: "mustard" },
  // Retail Spaces
  { slug: "sharma-electronics", name: "Sharma Electronics", category: "electronics", tower: "retail", floor: 0, unit: "G-04", hours: everyDay("10:30", "21:00"), band: "orange", photo: { src: "/photos/electronics.jpg", alt: "Shoppers browsing devices at an electronics counter" } },
  { slug: "greenleaf-clinic", name: "GreenLeaf Clinic", category: "health-and-wellness", tower: "retail", floor: 1, unit: "F-02", hours: weekdays("09:00", "20:00"), band: "forest2", photo: { src: "/photos/clinic.jpg", alt: "Clinic reception desk" } },
  { slug: "corner-cafe", name: "Corner Café", category: "food-and-drink", tower: "retail", floor: 0, unit: "G-01", hours: everyDay("08:00", "22:00"), band: "mustard", photo: { src: "/photos/cafe.jpg", alt: "Café counter with a menu board and window seats" } },
  { slug: "campus-pharmacy", name: "Campus Pharmacy", category: "pharmacy", tower: "retail", floor: 0, unit: "G-07", hours: everyDay("08:00", "23:00"), band: "forest", photo: { src: "/photos/pharmacy.jpg", alt: "Blister packs of medicine" } },
  { slug: "studio-salon", name: "Studio Salon", category: "beauty", tower: "retail", floor: 1, unit: "F-05", hours: { tue: [["11:00", "20:00"]], wed: [["11:00", "20:00"]], thu: [["11:00", "20:00"]], fri: [["11:00", "20:00"]], sat: [["10:00", "21:00"]], sun: [["10:00", "21:00"]] }, band: "orange", photo: { src: "/photos/salon.jpg", alt: "Stylist blow-drying a client's hair" } },
  { slug: "style-street", name: "Style Street", category: "fashion", tower: "retail", floor: 2, unit: "S-03", hours: everyDay("11:00", "21:30"), band: "forest2", photo: { src: "/photos/fashion.jpg", alt: "Clothing racks in a boutique" } },
];

/** Vacant units with a space listing. */
export const spaces = [
  { tower: "it-tower-3", floor: 5, unit: "C-503", areaSqFt: 850 },
  { tower: "it-tower-2", floor: 4, unit: "B-403", areaSqFt: 719 },
  { tower: "it-tower-1", floor: 7, unit: "A-710", areaSqFt: 1200 },
  { tower: "retail", floor: 0, unit: "G-09", areaSqFt: 420 },
] as const;

/** Units taken but not open yet. */
export const reserved = [{ tower: "it-tower-3", floor: 5, unit: "C-505" }] as const;

export const notices = [
  { title: "Lift bank B in IT Tower 3 closed for servicing", body: "From 22 to 24 December, lift bank B is closed for servicing. Use lift bank A beside the main lobby.", type: "maintenance", pinned: true, postedBy: "Grandthum facilities desk", publishAt: "2026-12-19" },
  { title: "Visitor parking moves to basement 2", body: "From 26 December, visitor cars park in basement 2. Basement 1 is for tenants.", type: "parking", pinned: false, postedBy: "Grandthum facilities desk", publishAt: "2026-12-18" },
  { title: "New visitor entry passes from 1 January", body: "Visitors collect a QR entry pass at the tower reception.", type: "security", pinned: false, postedBy: "Grandthum security", publishAt: "2026-12-16" },
  { title: "Weekend market in the retail plaza", body: "Local food, crafts and music every Saturday in January.", type: "community", pinned: false, postedBy: "Grandthum management", publishAt: "2026-12-15" },
] as const;

export const events = [
  { title: "Winter weekend market", startsAt: "2027-01-02T16:00:00+05:30", location: "Retail plaza" },
  { title: "Startup founders meetup", startsAt: "2027-01-08T18:30:00+05:30", location: "IT Tower 2 lobby" },
  { title: "Free health check camp", startsAt: "2027-01-16T10:00:00+05:30", location: "GreenLeaf Clinic, Retail First floor" },
] as const;

export const offers = [
  { business: "sharma-electronics", title: "TV exchange bonus", endsOn: "2027-01-15" },
  { business: "greenleaf-clinic", title: "Free first consultation", endsOn: "2027-01-31" },
  { business: "studio-verve-interiors", title: "Free 3D concept pack", endsOn: "2027-01-20" },
] as const;

export const jobs = [
  { business: "studio-verve-interiors", title: "Junior interior designer", type: "full_time", workPattern: "On site", pay: "₹25,000 to ₹35,000 a month", applyBy: "2027-01-20" },
  { business: "codecraft-it-solutions", title: "Frontend developer (React)", type: "full_time", workPattern: "Hybrid", pay: "₹6 to ₹9 LPA", applyBy: "2027-01-25" },
  { business: "sharma-electronics", title: "Store sales associate", type: "full_time", workPattern: "On site", pay: null, applyBy: "2027-01-15" },
  { business: "greenleaf-clinic", title: "Front desk coordinator", type: "part_time", workPattern: "Evening shifts", pay: "₹12,000 a month", applyBy: "2027-01-18" },
  { business: "mehta-and-associates", title: "Accounts and tax intern", type: "internship", workPattern: "6 months", pay: "Stipend ₹8,000 a month", applyBy: "2027-01-31" },
  { business: "corner-cafe", title: "Barista", type: "part_time", workPattern: "Weekends", pay: "₹120 an hour", applyBy: "2027-01-10" },
] as const;
