// Fills an empty database with the SAMPLE data from src/lib/sample-data.ts.
// Run with: npm run db:seed (needs DATABASE_URL in .env.local and migrations applied).
import { config } from "dotenv";
config({ path: ".env.local" });

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as s from "../src/db/schema";
import * as sample from "../src/lib/sample-data";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set in .env.local");
  const client = postgres(url, { prepare: false, max: 1 });
  const db = drizzle(client, { schema: s });

  const existing = await db.select({ id: s.towers.id }).from(s.towers).limit(1);
  if (existing.length) {
    console.log("Database already has towers; seed skipped.");
    await client.end();
    return;
  }

  const towerRows = await db
    .insert(s.towers)
    .values(sample.towers.map((t, i) => ({ ...t, sortOrder: i })))
    .returning();
  const towerId = new Map(towerRows.map((t) => [t.slug, t.id]));

  const categoryRows = await db
    .insert(s.categories)
    .values(sample.categories.map((c, i) => ({ ...c, sortOrder: i })))
    .returning();
  const categoryId = new Map(categoryRows.map((c) => [c.slug, c.id]));

  // Floors and units only where sample businesses or spaces sit.
  const floorKey = (tower: string, n: number) => `${tower}:${n}`;
  const floorId = new Map<string, string>();
  const needed = [
    ...sample.businesses.map((b) => ({ tower: b.tower, floor: b.floor })),
    ...sample.spaces.map((sp) => ({ tower: sp.tower, floor: sp.floor })),
  ];
  for (const { tower, floor } of needed) {
    const key = floorKey(tower, floor);
    if (floorId.has(key)) continue;
    const label =
      tower === "retail" ? ["Ground floor", "First floor", "Second floor"][floor] : `Floor ${floor}`;
    const [row] = await db
      .insert(s.floors)
      .values({ towerId: towerId.get(tower)!, number: floor, label })
      .returning();
    floorId.set(key, row.id);
  }

  for (const b of sample.businesses) {
    const [unit] = await db
      .insert(s.units)
      .values({ floorId: floorId.get(floorKey(b.tower, b.floor))!, label: b.unit, status: "occupied" })
      .returning();
    await db.insert(s.businesses).values({
      slug: b.slug,
      name: b.name,
      unitId: unit.id,
      categoryId: categoryId.get(b.category),
      hours: b.hours,
      bandColour: b.band,
      coverPhotoUrl: b.photo?.src,
      status: "verified",
      verifiedAt: new Date(),
    });
  }

  for (const sp of sample.spaces) {
    const [unit] = await db
      .insert(s.units)
      .values({
        floorId: floorId.get(floorKey(sp.tower, sp.floor))!,
        label: sp.unit,
        areaSqFt: sp.areaSqFt,
        status: "vacant",
      })
      .returning();
    await db.insert(s.spaceListings).values({ unitId: unit.id, areaSqFt: sp.areaSqFt });
  }

  const businessRows = await db.select({ id: s.businesses.id, slug: s.businesses.slug }).from(s.businesses);
  const businessId = new Map(businessRows.map((b) => [b.slug, b.id]));

  await db.insert(s.notices).values(
    sample.notices.map((n) => ({ ...n, publishAt: new Date(n.publishAt) })),
  );
  await db.insert(s.events).values(
    sample.events.map((e) => ({ title: e.title, startsAt: new Date(e.startsAt), location: e.location })),
  );
  await db.insert(s.offers).values(
    sample.offers.map((o) => ({
      businessId: businessId.get(o.business)!,
      title: o.title,
      startsOn: "2026-12-15",
      endsOn: o.endsOn,
      status: "live" as const,
    })),
  );
  await db.insert(s.jobs).values(
    sample.jobs.map((j) => ({
      businessId: businessId.get(j.business)!,
      title: j.title,
      type: j.type,
      workPattern: j.workPattern,
      pay: j.pay,
      applyBy: j.applyBy,
      status: "live" as const,
    })),
  );

  console.log(
    `Seeded ${towerRows.length} towers, ${categoryRows.length} categories, ${sample.businesses.length} businesses, ${sample.spaces.length} spaces.`,
  );
  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
