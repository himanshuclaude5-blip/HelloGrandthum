// The only place pages get data from. Returns sample data until the database is
// connected; when it is, replace the internals of these functions, not their callers.
import "server-only";
import { cacheLife } from "next/cache";
import { hoursSummary, openStatus, weekHours } from "@/lib/hours";
import { PLAN_UNITS, planId, routeTo, unitLabel } from "@/lib/floor-plan";
import * as sample from "@/lib/sample-data";
import { profiles } from "@/lib/sample-profiles";
import { sampleResume } from "@/lib/sample-resume";
import * as members from "@/lib/members-sample";
import type { Band, TowerSlug } from "@/lib/sample-data";

import type { JobTypeKey } from "@/lib/labels";

export type OfficeCard = {
  slug: string;
  name: string;
  category: string;
  place: string; // "Floor 5, Unit C-510"
  tower: string; // "IT Tower 3"
  band: Band;
  open: boolean;
  status: string;
};

export type ShopCard = {
  slug: string;
  name: string;
  category: string;
  floor: string; // "Ground floor"
  open: boolean;
  status: string;
  photo: { src: string; alt: string };
};

export type NoticeItem = {
  title: string;
  body: string;
  type: string;
  pinned: boolean;
  postedBy: string;
  posted: string; // "19 Dec"
};

export type EventItem = { title: string; month: string; day: string; time: string; location: string; startsAt: string };
export type OfferItem = { title: string; business: string; businessSlug: string; ends: string };
export type JobItem = {
  id: string;
  title: string;
  business: string;
  businessSlug: string;
  initial: string;
  band: Band;
  tower: TowerSlug;
  place: string;
  type: JobTypeKey;
  workPattern: string;
  pay: string;
  applyBy: string;
};

const towerName = (slug: TowerSlug) => sample.towers.find((t) => t.slug === slug)!.name;
const categoryName = (slug: string) => sample.categories.find((c) => c.slug === slug)!.name;
const floorLabel = (tower: TowerSlug, n: number) =>
  tower === "retail" ? ["Ground floor", "First floor", "Second floor"][n] : `Floor ${n}`;

const dateFmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...opts }).format(new Date(iso));

/** Everything the home page shows. Cached for a few minutes so open status stays current. */
export async function getHomeData() {
  "use cache";
  cacheLife("minutes");

  const now = new Date();
  // Unclaimed directory entries have a profile page but are not promoted on the home page.
  const withStatus = sample.businesses
    .filter((b) => profiles[b.slug]?.claimed !== false)
    .map((b) => ({ ...b, ...openStatus(b.hours, now) }));
  const bySlug = new Map(withStatus.map((b) => [b.slug, b]));

  const offices: OfficeCard[] = withStatus
    .filter((b) => b.tower !== "retail")
    .map((b) => ({
      slug: b.slug,
      name: b.name,
      category: categoryName(b.category),
      place: `Floor ${b.floor}, Unit ${b.unit}`,
      tower: towerName(b.tower),
      band: b.band,
      open: b.open,
      status: b.label,
    }));

  const shops: ShopCard[] = withStatus
    .filter((b) => b.tower === "retail" && b.photo)
    .map((b) => ({
      slug: b.slug,
      name: b.name,
      category: categoryName(b.category),
      floor: floorLabel(b.tower, b.floor),
      open: b.open,
      status: b.label,
      photo: b.photo!,
    }));

  const notices: NoticeItem[] = sample.notices.map((n) => ({
    ...n,
    posted: dateFmt(n.publishAt, { day: "numeric", month: "short" }),
  }));

  const events: EventItem[] = sample.events.map((e) => ({
    title: e.title,
    startsAt: e.startsAt,
    month: dateFmt(e.startsAt, { month: "short" }).toUpperCase(),
    day: dateFmt(e.startsAt, { day: "2-digit" }),
    time: dateFmt(e.startsAt, { hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase(),
    location: e.location,
  }));

  const offers: OfferItem[] = sample.offers.map((o) => ({
    title: o.title,
    business: bySlug.get(o.business)!.name,
    businessSlug: o.business,
    ends: dateFmt(o.endsOn, { day: "numeric", month: "short" }),
  }));

  const jobs: JobItem[] = sample.jobs.map((j, i) => {
    const b = bySlug.get(j.business)!;
    return {
      id: `j${i}`,
      title: j.title,
      business: b.name,
      businessSlug: b.slug,
      initial: b.name.charAt(0),
      band: b.band,
      tower: b.tower,
      place:
        b.tower === "retail"
          ? `Retail Spaces, ${floorLabel(b.tower, b.floor)}`
          : `${towerName(b.tower)}, Floor ${b.floor}`,
      type: j.type,
      workPattern: j.workPattern,
      pay: j.pay ?? "Salary not listed",
      applyBy: dateFmt(j.applyBy, { day: "numeric", month: "short" }),
    };
  });

  const areas = sample.spaces.map((s) => s.areaSqFt);
  const spaces = {
    vacant: sample.spaces.length,
    buildings: sample.towers.length,
    minArea: Math.min(...areas),
    maxArea: Math.max(...areas),
  };

  return {
    stats: {
      verified: withStatus.length,
      openNow: withStatus.filter((b) => b.open).length,
      buildings: sample.towers.length,
    },
    towers: sample.towers.map((t) => ({
      slug: t.slug,
      name: t.name,
      blurb: t.blurb,
      href: `/explore/${t.slug}`,
      listed: withStatus.filter((b) => b.tower === t.slug).length,
    })),
    categories: sample.homeCategories.map((slug) => ({ slug, name: categoryName(slug) })),
    offices,
    shops,
    notices,
    events,
    offers,
    jobs,
    spaces,
  };
}

export type HomeData = Awaited<ReturnType<typeof getHomeData>>;

/** The combined Happening page: every notice (pinned first), event and running offer. */
/** Every business in the directory, A to Z, and every category, empty ones included. */
export async function getDirectory() {
  "use cache";
  cacheLife("minutes");
  const now = new Date();
  const businesses = sample.businesses
    .map((b) => ({
      slug: b.slug,
      name: b.name,
      category: b.category as string,
      categoryName: categoryName(b.category),
      building: b.tower === "retail" ? "Retail Spaces" : towerName(b.tower),
      place: `${floorLabel(b.tower, b.floor)} · ${b.unit}`,
      band: b.band,
      verified: profiles[b.slug]?.claimed !== false,
      ...openStatus(b.hours, now),
    }))
    .sort((x, y) => x.name.localeCompare(y.name));
  const categories = sample.categories
    .map((c) => ({ slug: c.slug as string, name: c.name, count: businesses.filter((b) => b.category === c.slug).length }));
  return { businesses, categories };
}
export type Directory = Awaited<ReturnType<typeof getDirectory>>;

export async function getHappening() {
  "use cache";
  cacheLife("minutes");
  const { notices, events, offers } = await getHomeData();
  return { notices: [...notices].sort((a, b) => Number(b.pinned) - Number(a.pinned)), events, offers };
}

/** Every open role on campus, and the buildings to filter them by. */
export async function getJobs() {
  "use cache";
  cacheLife("minutes");
  const { jobs } = await getHomeData();
  return { jobs, towers: sample.towers.map((t) => ({ slug: t.slug, name: t.name })) };
}

// ---------- Explore ----------

export type UnitKind = "listed" | "occupied" | "vacant" | "reserved";

export type ExploreUnit = {
  label: string; // "B-406", "G-04"
  planId: string | null; // "06" on the IT tower plan; null in Retail Spaces
  kind: UnitKind;
  business?: { slug: string; name: string; category: string; band: Band; open: boolean; status: string; hours: string };
  areaSqFt?: number;
};

export type ExploreTower = { slug: TowerSlug; name: string; retail: boolean; letter: string; floorCount: number };

const RETAIL_FLOOR_PARAM = ["g", "1", "2"];

/** URL segment for a floor: "4" in the IT towers, "g" for the Retail ground floor. */
export const floorParam = (tower: TowerSlug, n: number) => (tower === "retail" ? RETAIL_FLOOR_PARAM[n] : String(n));

export const floorHref = (tower: TowerSlug, n: number, unit?: string) =>
  `/explore/${tower}/${floorParam(tower, n)}${unit ? `?unit=${encodeURIComponent(unit)}` : ""}`;

function floorsOf(tower: TowerSlug) {
  const t = sample.towers.find((x) => x.slug === tower)!;
  return t.type === "retail" ? [0, 1, 2] : Array.from({ length: t.floorCount }, (_, i) => i + 1);
}

/** Every building and floor, for static pages. */
export function allFloors() {
  return sample.towers.flatMap((t) => floorsOf(t.slug).map((n) => ({ building: t.slug, floor: floorParam(t.slug, n) })));
}

function towerInfo(slug: TowerSlug): ExploreTower {
  const t = sample.towers.find((x) => x.slug === slug)!;
  return { slug, name: t.name, retail: t.type === "retail", letter: t.letter, floorCount: t.floorCount };
}

/** Floors with listed businesses and with vacant units, per building. */
function floorMarks(tower: TowerSlug) {
  return {
    listed: new Set<number>(sample.businesses.filter((b) => b.tower === tower).map((b) => b.floor)),
    vacant: new Set<number>(sample.spaces.filter((s) => s.tower === tower).map((s) => s.floor)),
  };
}

function unitsOn(tower: TowerSlug, floor: number, now: Date): ExploreUnit[] {
  const t = towerInfo(tower);
  const biz = sample.businesses.filter((b) => b.tower === tower && b.floor === floor);
  const vac = sample.spaces.filter((s) => s.tower === tower && s.floor === floor);
  const res = sample.reserved.filter((r) => r.tower === tower && r.floor === floor);

  const describe = (label: string, id: string | null): ExploreUnit | null => {
    const b = biz.find((x) => x.unit === label);
    if (b) {
      const st = openStatus(b.hours, now);
      return {
        label,
        planId: id,
        kind: "listed",
        business: { slug: b.slug, name: b.name, category: categoryName(b.category), band: b.band, open: st.open, status: st.label, hours: hoursSummary(b.hours) },
      };
    }
    const v = vac.find((x) => x.unit === label);
    if (v) return { label, planId: id, kind: "vacant", areaSqFt: v.areaSqFt };
    if (res.some((x) => x.unit === label)) return { label, planId: id, kind: "reserved" };
    return id ? { label, planId: id, kind: "occupied" } : null;
  };

  if (t.retail) {
    const labels = [...biz.map((b) => b.unit), ...vac.map((v) => v.unit)];
    return labels.map((l) => describe(l, null)!).sort((a, b) => a.label.localeCompare(b.label, "en", { numeric: true }));
  }
  return PLAN_UNITS.map((u) => describe(unitLabel(t.letter, floor, u.id), u.id)!);
}

/** Everything the Explore campus page shows. */
export async function getExploreData() {
  "use cache";
  cacheLife("minutes");
  const now = new Date();

  const buildings = sample.towers.map((t) => {
    const marks = floorMarks(t.slug);
    const biz = sample.businesses.filter((b) => b.tower === t.slug);
    const first = Math.min(...marks.listed, ...marks.vacant);
    return {
      slug: t.slug,
      name: t.name,
      retail: t.type === "retail",
      sub: t.type === "retail" ? "Ground, first and second floor" : `${t.floorCount} floors · ${PLAN_UNITS.length} units a floor · Lifts 10 to 17`,
      href: floorHref(t.slug, Number.isFinite(first) ? first : t.type === "retail" ? 0 : 1),
      floors: floorsOf(t.slug)
        .reverse()
        .map((n) => ({ n, listed: marks.listed.has(n), vacant: marks.vacant.has(n) })),
      listed: biz.length,
      open: biz.filter((b) => openStatus(b.hours, now).open).length,
      vacant: sample.spaces.filter((s) => s.tower === t.slug).length,
    };
  });

  const places = [
    ...sample.businesses.map((b) => ({
      key: b.slug,
      name: b.name,
      meta: `${categoryName(b.category)} · ${towerName(b.tower)} · ${floorLabel(b.tower, b.floor)} · ${b.tower === "retail" ? "" : "Unit "}${b.unit}`,
      tower: b.tower,
      initial: b.name.charAt(0),
      band: b.band as Band | "vacant",
      href: floorHref(b.tower, b.floor, b.unit),
    })),
    ...sample.spaces.map((s) => ({
      key: `space-${s.unit}`,
      name: `Vacant unit ${s.unit}`,
      meta: `Vacant · ${s.areaSqFt.toLocaleString("en-IN")} sq ft · ${towerName(s.tower)} · ${floorLabel(s.tower, s.floor)}`,
      tower: s.tower as TowerSlug,
      initial: "+",
      band: "vacant" as const,
      href: floorHref(s.tower, s.floor, s.unit),
    })),
  ];

  return { buildings, places, towers: sample.towers.map((t) => ({ slug: t.slug, name: t.name })) };
}

export type ExploreData = Awaited<ReturnType<typeof getExploreData>>;
export type SearchPlace = ExploreData["places"][number];

/** One floor of one building, or null if there is no such floor. */
export async function getFloorData(building: string, floor: string) {
  "use cache";
  cacheLife("minutes");

  const t = sample.towers.find((x) => x.slug === building);
  if (!t) return null;
  const n = floorsOf(t.slug).find((f) => floorParam(t.slug, f) === floor);
  if (n === undefined) return null;

  const units = unitsOn(t.slug, n, new Date());
  const marks = floorMarks(t.slug);
  return {
    tower: towerInfo(t.slug),
    floor: n,
    floorName: floorLabel(t.slug, n),
    units,
    towers: sample.towers.map((x) => {
      const m = floorMarks(x.slug);
      const first = Math.min(...m.listed, ...m.vacant);
      return { slug: x.slug, name: x.name, href: floorHref(x.slug, Number.isFinite(first) ? first : x.type === "retail" ? 0 : 1) };
    }),
    floors: floorsOf(t.slug).map((f) => ({
      label: t.type === "retail" ? RETAIL_FLOOR_PARAM[f].toUpperCase() : String(f),
      name: floorLabel(t.slug, f),
      href: floorHref(t.slug, f),
      listed: marks.listed.has(f),
      vacant: marks.vacant.has(f),
    })),
  };
}

export type FloorData = NonNullable<Awaited<ReturnType<typeof getFloorData>>>;

// ---------- Business profile ----------

const monthFmt = (ym: string) => dateFmt(`${ym}-15T12:00:00+05:30`, { month: "short", year: "numeric" });

/** Every business with a profile page, for static pages. */
export function allProfileSlugs() {
  return sample.businesses.map((b) => ({ slug: b.slug }));
}

/** Everything a business profile shows, or null if there is no such business. */
export async function getProfile(slug: string) {
  "use cache";
  cacheLife("minutes");

  const b = sample.businesses.find((x) => x.slug === slug);
  if (!b) return null;
  const p = profiles[b.slug] ?? { claimed: false, phone: "" };
  const now = new Date();
  const t = towerInfo(b.tower);
  const floorName = floorLabel(b.tower, b.floor);
  const status = openStatus(b.hours, now);
  const hasHours = Object.keys(b.hours).length > 0;

  // Directions and the small plan, matching the Explore floor page word for word.
  const id = t.retail ? null : planId(b.unit, t.letter, b.floor);
  const geo = id ? PLAN_UNITS.find((u) => u.id === id)! : null;
  const route = geo ? routeTo(geo, b.unit) : null;
  const steps = route
    ? [
        `Enter ${t.name} at the main lobby and take a passenger lift (10 to 17) to floor ${b.floor}.`,
        `Leave the lift lobby by the ${route.corridor} corridor.`,
        route.lastStep,
      ]
    : [
        "Enter Retail Spaces from the plaza.",
        b.floor === 0 ? "Stay on the ground floor." : `Take the lift or stairs to the ${floorName.toLowerCase()}.`,
        `Look for unit ${b.unit}.`,
      ];

  // Up to three neighbours: listed businesses first, then vacant and reserved units.
  const rank = { listed: 0, vacant: 1, reserved: 2, occupied: 3 } as const;
  const near = unitsOn(b.tower, b.floor, now)
    .filter((u) => u.label !== b.unit && u.kind !== "occupied")
    .sort((x, y) => rank[x.kind] - rank[y.kind])
    .slice(0, 3)
    .map((u) => ({
      label: u.label,
      kind: u.kind,
      title: u.business ? u.business.name : u.kind === "vacant" ? `${u.label} is vacant` : `${u.label} is reserved`,
      meta: u.business
        ? `${u.business.category} · ${u.label}`
        : u.kind === "vacant"
          ? `${u.areaSqFt?.toLocaleString("en-IN")} sq ft · see it on the plan`
          : "Taken, opening soon",
      href: u.business ? `/b/${u.business.slug}` : floorHref(b.tower, b.floor, u.label),
    }));

  const topics = [...new Set([...(p.topics ?? []).slice(0, 1), ...(p.services ?? []).map((v) => v.title), ...(p.topics ?? []).slice(1)])];
  const [emailUser, emailDomain] = p.email ? p.email.split("@") : [];

  return {
    slug: b.slug,
    name: b.name,
    initial: b.name.charAt(0),
    band: b.band,
    category: categoryName(b.category),
    tower: { slug: t.slug, name: t.name, retail: t.retail },
    floor: b.floor,
    floorName,
    floorHref: floorHref(b.tower, b.floor),
    unit: b.unit,
    unitHref: floorHref(b.tower, b.floor, b.unit),
    address: `${t.retail ? "" : "Unit "}${b.unit}, ${floorName}, ${t.name}, Grandthum, Greater Noida West, Uttar Pradesh`,
    claimed: p.claimed,
    tagline: p.tagline ?? null,
    about: p.about ?? `${b.name} is in unit ${b.unit} on ${t.retail ? `the ${floorName.toLowerCase()}` : `floor ${b.floor}`} of ${t.name}. The business hasn\u2019t added a description yet.`,
    status,
    hoursLine: hasHours ? hoursSummary(b.hours) : null,
    week: hasHours ? weekHours(b.hours, now) : null,
    rawHours: b.hours,
    verified: p.verifiedOn ? `Business verified · ${monthFmt(p.verifiedOn)}` : null,
    verifyNote: p.verifiedOn
      ? `Grandthum checked this business${p.credentials?.length ? "\u2019s registration" : ""} and its unit in ${t.name} in ${monthFmt(p.verifiedOn)}.`
      : "Listed from the campus directory. Grandthum hasn\u2019t verified this business yet.",
    reply: p.replyHours ? `Usually replies within ${p.replyHours} hours` : null,
    photo: p.photo ?? b.photo ?? null,
    stats: p.stats ?? null,
    credentials: p.credentials?.map((c) => ({ ...c, checked: `Checked · ${monthFmt(c.checkedOn)}` })) ?? null,
    services: p.services ?? null,
    work: p.work ?? null,
    offers: sample.offers
      .filter((o) => o.business === b.slug)
      .map((o) => ({ title: o.title, ends: `Ends ${dateFmt(o.endsOn, { day: "numeric", month: "short" })}` })),
    jobs: sample.jobs
      .filter((j) => j.business === b.slug)
      .map((j) => ({
        title: j.title,
        meta: [j.workPattern, j.pay ?? "Pay not listed", `Apply by ${dateFmt(j.applyBy, { day: "numeric", month: "short" })}`].join(" · "),
      })),
    contact: {
      phone: p.phone || null,
      tel: p.phone ? `tel:${p.phone.replace(/\s/g, "")}` : null,
      whatsapp: p.phone && p.whatsapp ? `https://wa.me/${p.phone.replace(/\D/g, "")}` : null,
      email: emailUser ? { user: emailUser, domain: emailDomain } : null,
    },
    primary: p.primary ?? "Send an inquiry",
    topics: topics.length ? topics : ["General question"],
    plan: geo && route ? { unit: geo, segments: route.segments } : null,
    steps,
    near,
  };
}

export type Profile = NonNullable<Awaited<ReturnType<typeof getProfile>>>;

// ---------- For Businesses: members' area ----------

const shortTower = (slug: TowerSlug) => (slug === "retail" ? "Retail Spaces" : towerName(slug));

/** A business as members see it everywhere: name, tile and where it is. */
function memberCard(slug: string) {
  const b = sample.businesses.find((x) => x.slug === slug)!;
  return {
    slug: b.slug,
    name: b.name,
    initial: b.name.charAt(0),
    band: b.band,
    unit: b.unit,
    place: `${shortTower(b.tower)} · ${b.unit}`,
    category: categoryName(b.category),
    tower: b.tower,
  };
}
export type MemberCard = ReturnType<typeof memberCard>;

/** The signed-in business, for the members' bar. Null if the business isn't a member. */
export async function getMemberBusiness(slug: string) {
  "use cache";
  if (!members.memberSlugs.includes(slug)) return null;
  const card = memberCard(slug);
  return { ...card, shortName: card.name.replace(/ (Interiors|IT Solutions|and Associates|Services|Advisors)$/, "") };
}
export type MemberBusiness = NonNullable<Awaited<ReturnType<typeof getMemberBusiness>>>;

/** Every listed business, for "Register your business": members can't be claimed again. */
export async function getClaimList() {
  "use cache";
  return sample.businesses.map((b) => {
    const c = memberCard(b.slug);
    return { ...c, meta: `${c.category} · ${c.place}`, member: members.memberSlugs.includes(b.slug) };
  });
}
export type ClaimItem = Awaited<ReturnType<typeof getClaimList>>[number];

/** Who to contact about a post on the members' board. Only signed-in members are sent this. */
function postContact(slug: string, title: string) {
  const p = profiles[slug];
  const text = encodeURIComponent(`Hello, I saw your post on HelloGrandthum: ${title}`);
  return {
    ...(members.contactPeople[slug] ?? { name: "", role: "" }),
    phone: p?.phone.replace(/^\+91\s?/, "") ?? "",
    tel: p?.phone ? `tel:${p.phone.replace(/\s/g, "")}` : null,
    whatsapp: p?.phone && p.whatsapp ? `https://wa.me/${p.phone.replace(/\D/g, "")}?text=${text}` : null,
    email: p?.email ?? null,
    mailto: p?.email ? `mailto:${p.email}?subject=${encodeURIComponent(title)}` : null,
  };
}

/** The date in Noida, as 2026-12-22. */
const dayKey = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
const daysBefore = (from: Date, n: number) => new Date(from.getTime() - n * 86_400_000);

/** The days a post on the board can be from: the last BOARD_DAYS days, in weeks from Monday. Days outside them are null. */
function boardCalendar(now: Date) {
  const days = Array.from({ length: members.BOARD_DAYS }, (_, i) => {
    const at = daysBefore(now, members.BOARD_DAYS - 1 - i).toISOString();
    const date = dateFmt(at, { day: "numeric" });
    return {
      key: dayKey(at),
      date,
      /** Shown on the first day and on the 1st, so it's clear where the month changes. */
      month: i === 0 || date === "1" ? dateFmt(at, { month: "short" }) : "",
      label: dateFmt(at, { weekday: "long", day: "numeric", month: "long" }),
      today: i === members.BOARD_DAYS - 1,
    };
  });
  const lead = (new Date(`${days[0].key}T00:00:00Z`).getUTCDay() + 6) % 7;
  const cells = [...Array<null>(lead).fill(null), ...days];
  while (cells.length % 7) cells.push(null);
  const short = (n: number) => dateFmt(daysBefore(now, n).toISOString(), { day: "numeric", month: "short" });
  return {
    range: `${short(members.BOARD_DAYS - 1)} to ${short(0)}`,
    days: members.BOARD_DAYS,
    today: days[days.length - 1].key,
    weeks: Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7)),
  };
}

/** Everything the members' home shows. */
export async function getMembersHome(viewer: string) {
  "use cache";
  cacheLife("minutes");

  const now = new Date();
  const calendar = boardCalendar(now);
  const posts = members.boardPosts
    .filter((p) => p.daysAgo < members.BOARD_DAYS)
    .map((p, i) => {
      const at = daysBefore(now, p.daysAgo).toISOString();
      const ago = p.ago ?? (p.daysAgo === 1 ? "Yesterday" : p.daysAgo < 7 ? `${p.daysAgo} days ago` : dateFmt(at, { day: "numeric", month: "short" }));
      return { id: `p${i}`, ...p, ago, day: dayKey(at), daysLeft: members.BOARD_DAYS - p.daysAgo, body: p.body ?? "", by: memberCard(p.business), mine: p.business === viewer, contact: p.business === viewer ? null : postContact(p.business, p.title) };
    });

  const events = members.memberEvents.map((e, i) => ({
    id: `e${i}`,
    title: e.title,
    weekday: dateFmt(e.startsAt, { weekday: "short" }).toUpperCase(),
    day: dateFmt(e.startsAt, { day: "numeric" }),
    when: `${dateFmt(e.startsAt, { day: "numeric", month: "short" })}, ${dateFmt(e.startsAt, { hour: "numeric", minute: "2-digit", hour12: true })}`,
    place: e.place,
    going: e.going,
    mine: e.mine,
  }));

  const directory = [...new Set([...members.recentlyJoined, ...members.memberSlugs])]
    .filter((s) => s !== viewer)
    .map((s) => ({ ...memberCard(s), keywords: members.directoryKeywords[s] ?? "", joined: s === members.recentlyJoined[0] }));

  const booked = members.featuredAd;
  const adPhoto = sample.businesses.find((b) => b.slug === booked.business)?.photo;
  const ad = booked.business !== viewer && adPhoto ? { ...booked, ...memberCard(booked.business), photo: adPhoto, href: `/b/${booked.business}` } : null;

  return {
    posts,
    calendar,
    ad,
    events,
    directory,
    memberCount: members.memberSlugs.length,
    today: dateFmt(new Date().toISOString(), { weekday: "long", day: "numeric", month: "long" }),
    hour: Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", hourCycle: "h23" }).format(new Date())),
    summary: {
      inquiries: members.inbox.filter((q) => !q.replied).length,
      passed: members.passedToMe.length,
      applicants: members.applicants.filter((a) => a.business === viewer && a.status === "new").length,
    },
  };
}
export type MembersHome = Awaited<ReturnType<typeof getMembersHome>>;

/** Insights for the signed-in business: monthly counts and where views come from. */
export async function getMemberInsights() {
  "use cache";
  const ins = members.insights;
  const monthName = (ym: string, opts: Intl.DateTimeFormatOptions) => dateFmt(`${ym}-15T12:00:00+05:30`, opts);
  const last = ins.months[ins.months.length - 1];
  const prev = ins.months[ins.months.length - 2];
  return {
    months: ins.months.map((m, i) => ({
      short: monthName(m, { month: "short" }) + (i === ins.months.length - 1 ? " (so far)" : ""),
      long: i === ins.months.length - 1 ? `1 to ${ins.soFarDays} ${monthName(m, { month: "long" })}` : monthName(m, { month: "long" }),
    })),
    period: `1 to ${ins.soFarDays} ${monthName(last, { month: "long" })}, compared with 1 to ${ins.soFarDays} ${monthName(prev, { month: "long" })}`,
    prevMonth: monthName(prev, { month: "long" }),
    metrics: Object.entries(ins.metrics).map(([key, m]) => ({ key, ...m })),
    other: ins.other,
    sources: ins.sources,
    topics: ins.topics,
    inquiries: members.inbox.slice(0, 3).map((q) => ({ id: q.id, name: q.name.split(" ")[0], topic: q.topic, excerpt: q.replied ? "Replied" : q.message.length > 48 ? `${q.message.slice(0, 46).trimEnd()}\u2026` : q.message, ago: q.ago, unread: !q.replied })),
    replyHours: ins.replyHours,
  };
}
export type MemberInsights = Awaited<ReturnType<typeof getMemberInsights>>;

/** Everything sent to the signed-in business from its profile. */
export async function getInquiries() {
  "use cache";
  return { items: members.inbox, replyHours: members.insights.replyHours };
}
export type InquiryInbox = Awaited<ReturnType<typeof getInquiries>>;

/** What the owner can change on their profile, filled with what it shows today. */
export async function getProfileDraft(slug: string) {
  "use cache";
  const b = sample.businesses.find((x) => x.slug === slug);
  if (!b) return null;
  const p = profiles[slug];
  return {
    ...memberCard(slug),
    category: categoryName(b.category),
    verifiedOn: p?.verifiedOn ? dateFmt(`${p.verifiedOn}-15T12:00:00+05:30`, { month: "long", year: "numeric" }) : null,
    tagline: p?.tagline ?? "",
    about: p?.about ?? "",
    phone: p?.phone.replace(/^\+91\s?/, "") ?? "",
    whatsapp: p?.whatsapp ?? false,
    email: p?.email ?? "",
    hours: b.hours,
    services: (p?.services ?? []).map((s) => ({ title: s.title, body: s.body })),
    primary: p?.primary ?? "Request a quote",
  };
}
export type ProfileDraft = NonNullable<Awaited<ReturnType<typeof getProfileDraft>>>;

const applicantsFor = (slug: string, jobTitle: string) => members.applicants.filter((a) => a.business === slug && a.jobTitle === jobTitle);

/** The signed-in business's open jobs, each with the people who applied. */
export async function getApplicants(viewer: string) {
  "use cache";
  return sample.jobs.flatMap((j, i) =>
    j.business !== viewer
      ? []
      : {
          id: `j${i}`,
          title: j.title,
          type: j.type,
          applyBy: dateFmt(j.applyBy, { day: "numeric", month: "short" }),
          applicants: applicantsFor(viewer, j.title).map((a) => ({
            id: a.id,
            name: a.name,
            phone: a.phone,
            email: a.email ?? null,
            note: a.note ?? "",
            ago: a.ago,
            status: a.status,
            fileName: resumeName(a.name),
          })),
        },
  );
}
export type ApplicantJob = Awaited<ReturnType<typeof getApplicants>>[number];

const resumeName = (name: string) => `${name.replace(/[^A-Za-z]+/g, "-")}-resume.pdf`;

/** One applicant's resume, or null unless they applied to this business. Not cached: it's private. */
export async function getApplicantResume(viewer: string, id: string) {
  const a = members.applicants.find((x) => x.id === id && x.business === viewer);
  return a ? { fileName: resumeName(a.name), body: sampleResume(a) } : null;
}

/** Openings from members, and candidates passed on to the signed-in business. */
export async function getHiring(viewer: string) {
  "use cache";
  const jobs = sample.jobs.map((j, i) => {
    const d = members.jobDetails[j.business];
    const by = memberCard(j.business);
    return {
      id: `j${i}`,
      title: j.title,
      type: j.type,
      pay: j.pay ?? "Pay not listed",
      pattern: j.workPattern,
      hours: d?.hours ?? "",
      posted: d?.posted ?? "",
      isPublic: d?.isPublic ?? true,
      referrals: d?.referrals ?? 0,
      // Only the business that posted the job is sent its applicant count.
      applicants: j.business === viewer ? applicantsFor(viewer, j.title).length : 0,
      applyBy: dateFmt(j.applyBy, { day: "numeric", month: "short" }),
      by,
      area: by.tower === "retail" ? "Retail" : by.tower.replace("it-tower-", "Tower "),
      mine: j.business === viewer,
    };
  });
  const passed = members.passedToMe.map((c) => ({ ...c, from: memberCard(c.from), on: dateFmt(c.on, { day: "numeric", month: "short" }) }));
  const businesses = members.memberSlugs.filter((s) => s !== viewer).map((s) => ({ slug: s, name: memberCard(s).name }));
  return { jobs, passed, businesses };
}
export type HiringData = Awaited<ReturnType<typeof getHiring>>;

