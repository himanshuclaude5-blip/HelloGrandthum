// The only place pages get data from. Returns sample data until the database is
// connected; when it is, replace the internals of these functions, not their callers.
import "server-only";
import { cacheLife } from "next/cache";
import { hoursSummary, openStatus } from "@/lib/hours";
import { PLAN_UNITS, unitLabel } from "@/lib/floor-plan";
import * as sample from "@/lib/sample-data";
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
export type OfferItem = { title: string; business: string; ends: string };
export type JobItem = {
  title: string;
  business: string;
  businessSlug: string;
  initial: string;
  band: Band;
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
  const withStatus = sample.businesses.map((b) => ({ ...b, ...openStatus(b.hours, now) }));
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
    ends: dateFmt(o.endsOn, { day: "numeric", month: "short" }),
  }));

  const jobs: JobItem[] = sample.jobs.map((j) => {
    const b = bySlug.get(j.business)!;
    return {
      title: j.title,
      business: b.name,
      businessSlug: b.slug,
      initial: b.name.charAt(0),
      band: b.band,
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
    towers: sample.towers.map((t) => ({ slug: t.slug, name: t.name })),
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
