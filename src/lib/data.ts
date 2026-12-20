// The only place pages get data from. Returns sample data until the database is
// connected; when it is, replace the internals of these functions, not their callers.
import "server-only";
import { cacheLife } from "next/cache";
import { openStatus } from "@/lib/hours";
import * as sample from "@/lib/sample-data";
import type { Band, TowerSlug } from "@/lib/sample-data";

import type { JobTypeKey } from "@/lib/labels";

export type OfficeCard = {
  slug: string;
  name: string;
  category: string;
  place: string; // "Suite 510"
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
