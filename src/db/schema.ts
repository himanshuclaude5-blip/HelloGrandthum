// HelloGrandthum data model, from the architecture doc.
// Tower > Floor > Unit is the backbone: businesses, spaces and Find on building hang off a Unit.
import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  date,
  jsonb,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () =>
  timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

export const towerType = pgEnum("tower_type", ["it", "retail"]);
export const unitStatus = pgEnum("unit_status", ["occupied", "vacant", "reserved"]);
export const businessStatus = pgEnum("business_status", [
  "draft",
  "pending",
  "verified",
  "rejected",
  "expired",
]);
export const categoryKind = pgEnum("category_kind", ["office", "retail", "both"]);
export const bandColour = pgEnum("band_colour", ["mustard", "forest", "forest2", "orange"]);
export const userRole = pgEnum("user_role", [
  "job_seeker",
  "owner",
  "campus_admin",
  "super_admin",
]);
export const reviewStatus = pgEnum("review_status", ["pending", "approved", "rejected"]);
export const publishStatus = pgEnum("publish_status", ["draft", "pending", "live", "expired", "removed"]);
export const inquiryStatus = pgEnum("inquiry_status", ["new", "replied", "closed", "spam"]);
export const bookingStatus = pgEnum("booking_status", ["requested", "confirmed", "cancelled", "done"]);
export const jobType = pgEnum("job_type", ["full_time", "part_time", "internship"]);
export const applicationStatus = pgEnum("application_status", ["new", "shortlisted", "rejected"]);
export const noticeType = pgEnum("notice_type", [
  "maintenance",
  "parking",
  "security",
  "community",
  "general",
]);
export const postType = pgEnum("post_type", ["request", "offer"]);

// ---------- People ----------

export const users = pgTable("users", {
  id: id(),
  // Matches auth.users.id in Supabase Auth.
  authId: uuid("auth_id").unique(),
  phone: text("phone").unique(),
  email: text("email").unique(),
  name: text("name"),
  role: userRole("role").notNull().default("owner"),
  active: boolean("active").notNull().default(true),
  createdAt: createdAt(),
});

// ---------- Building ----------

export const towers = pgTable("towers", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  type: towerType("type").notNull(),
  floorCount: integer("floor_count").notNull(),
  imageUrl: text("image_url"),
  svgShape: text("svg_shape"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const floors = pgTable(
  "floors",
  {
    id: id(),
    towerId: uuid("tower_id").notNull().references(() => towers.id, { onDelete: "cascade" }),
    number: integer("number").notNull(),
    label: text("label").notNull(), // "Ground floor", "Floor 5"
    planSvg: text("plan_svg"),
  },
  (t) => [uniqueIndex("floors_tower_number").on(t.towerId, t.number)],
);

export const units = pgTable(
  "units",
  {
    id: id(),
    floorId: uuid("floor_id").notNull().references(() => floors.id, { onDelete: "cascade" }),
    label: text("label").notNull(), // "510"
    areaSqFt: integer("area_sq_ft"),
    status: unitStatus("status").notNull().default("vacant"),
    gridX: integer("grid_x"),
    gridY: integer("grid_y"),
  },
  (t) => [uniqueIndex("units_floor_label").on(t.floorId, t.label)],
);

// ---------- Businesses ----------

export const categories = pgTable("categories", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  icon: text("icon"),
  kind: categoryKind("kind").notNull().default("both"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export type WeeklyHours = Partial<
  Record<"mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun", [string, string][]>
>; // e.g. { mon: [["10:00", "19:00"]] }, times in Asia/Kolkata

export const businesses = pgTable(
  "businesses",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    unitId: uuid("unit_id").references(() => units.id, { onDelete: "set null" }),
    ownerId: uuid("owner_id").references(() => users.id, { onDelete: "set null" }),
    categoryId: uuid("category_id").references(() => categories.id),
    description: text("description"),
    foundedYear: integer("founded_year"),
    teamSize: text("team_size"),
    hours: jsonb("hours").$type<WeeklyHours>(),
    phone: text("phone"),
    whatsapp: text("whatsapp"),
    email: text("email"),
    website: text("website"),
    socials: jsonb("socials").$type<Record<string, string>>(),
    coverPhotoUrl: text("cover_photo_url"),
    bandColour: bandColour("band_colour").notNull().default("forest"),
    status: businessStatus("status").notNull().default("draft"),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    verifiedBy: uuid("verified_by").references(() => users.id),
    verifiedUntil: timestamp("verified_until", { withTimezone: true }),
    medianReplyMinutes: integer("median_reply_minutes"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("businesses_status").on(t.status), index("businesses_category").on(t.categoryId)],
);

export const credentials = pgTable("credentials", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // GST, Udyam, shop licence, professional body
  issuer: text("issuer"),
  idNumber: text("id_number"),
  sinceYear: integer("since_year"),
  proofPath: text("proof_path"), // private storage path
  verifiedBy: uuid("verified_by").references(() => users.id),
  verifiedOn: timestamp("verified_on", { withTimezone: true }),
});

export const services = pgTable("services", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  tag: text("tag"),
  priceFrom: integer("price_from"),
  priceUnit: text("price_unit"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const photos = pgTable("photos", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  alt: text("alt").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const verificationRequests = pgTable("verification_requests", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  documents: jsonb("documents").$type<{ type: string; path: string }[]>().notNull(),
  status: reviewStatus("status").notNull().default("pending"),
  reviewerId: uuid("reviewer_id").references(() => users.id),
  reason: text("reason"),
  decidedOn: timestamp("decided_on", { withTimezone: true }),
  createdAt: createdAt(),
});

// ---------- Contact ----------

export const spaceListings = pgTable("space_listings", {
  id: id(),
  unitId: uuid("unit_id").notNull().references(() => units.id, { onDelete: "cascade" }),
  areaSqFt: integer("area_sq_ft"),
  availableFrom: date("available_from"),
  floorPlanUrl: text("floor_plan_url"),
  leasingContact: text("leasing_contact"),
  status: publishStatus("status").notNull().default("live"),
});

export const inquiries = pgTable("inquiries", {
  id: id(),
  businessId: uuid("business_id").references(() => businesses.id, { onDelete: "cascade" }),
  spaceListingId: uuid("space_listing_id").references(() => spaceListings.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  topic: text("topic"),
  bestTime: text("best_time"),
  message: text("message"),
  consent: boolean("consent").notNull(),
  status: inquiryStatus("status").notNull().default("new"),
  repliedAt: timestamp("replied_at", { withTimezone: true }),
  createdAt: createdAt(),
});

export const bookings = pgTable("bookings", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  visitorName: text("visitor_name").notNull(),
  phone: text("phone").notNull(),
  slotStart: timestamp("slot_start", { withTimezone: true }).notNull(),
  slotEnd: timestamp("slot_end", { withTimezone: true }).notNull(),
  status: bookingStatus("status").notNull().default("requested"),
  createdAt: createdAt(),
});

// ---------- Campus life ----------

export const offers = pgTable("offers", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  terms: text("terms"),
  imageUrl: text("image_url"),
  startsOn: date("starts_on").notNull(),
  endsOn: date("ends_on").notNull(),
  status: publishStatus("status").notNull().default("pending"),
  createdAt: createdAt(),
});

export const events = pgTable("events", {
  id: id(),
  title: text("title").notNull(),
  description: text("description"),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  location: text("location"),
  towerId: uuid("tower_id").references(() => towers.id),
  createdBy: uuid("created_by").references(() => users.id),
  status: publishStatus("status").notNull().default("live"),
});

export const notices = pgTable("notices", {
  id: id(),
  title: text("title").notNull(),
  body: text("body"),
  type: noticeType("type").notNull().default("general"),
  pinned: boolean("pinned").notNull().default(false),
  postedBy: text("posted_by"), // "Grandthum facilities desk"
  publishAt: timestamp("publish_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdBy: uuid("created_by").references(() => users.id),
});

// ---------- Jobs ----------

export const jobs = pgTable("jobs", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  type: jobType("type").notNull(),
  workPattern: text("work_pattern"), // On site, Hybrid, Evening shifts
  pay: text("pay"), // optional, shown as written
  description: text("description"),
  applyBy: date("apply_by").notNull(),
  status: publishStatus("status").notNull().default("pending"),
  createdAt: createdAt(),
});

export const jobSeekers = pgTable("job_seekers", {
  id: id(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  contact: text("contact").notNull(),
  resumePath: text("resume_path"),
  alerts: jsonb("alerts").$type<{ categories?: string[]; types?: string[] }>(),
});

export const applications = pgTable("applications", {
  id: id(),
  jobId: uuid("job_id").notNull().references(() => jobs.id, { onDelete: "cascade" }),
  jobSeekerId: uuid("job_seeker_id").references(() => jobSeekers.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  resumePath: text("resume_path").notNull(), // private storage
  consent: boolean("consent").notNull(),
  status: applicationStatus("status").notNull().default("new"),
  createdAt: createdAt(),
});

// ---------- Marketplace ----------

export const marketplacePosts = pgTable("marketplace_posts", {
  id: id(),
  businessId: uuid("business_id").notNull().references(() => businesses.id, { onDelete: "cascade" }),
  type: postType("type").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  categoryId: uuid("category_id").references(() => categories.id),
  expiresOn: date("expires_on"),
  status: publishStatus("status").notNull().default("pending"),
  createdAt: createdAt(),
});

// ---------- Audit ----------

export const auditLog = pgTable("audit_log", {
  id: id(),
  actorId: uuid("actor_id").references(() => users.id),
  action: text("action").notNull(), // "business.verify", "offer.remove"
  targetType: text("target_type").notNull(),
  targetId: uuid("target_id"),
  detail: jsonb("detail"),
  at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
});
