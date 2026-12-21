"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState, type CSSProperties } from "react";
import { LeasingInquiry } from "@/components/leasing-inquiry";
import { BAND_TILE } from "@/components/ui";
import { Rings } from "@/components/explore/rings";
import type { ExploreUnit, FloorData } from "@/lib/data";
import { CORRIDOR, PLAN_AREAS, PLAN_UNITS, routeTo, toPercent } from "@/lib/floor-plan";

type View = "map" | "list";

const STATUS: Record<ExploreUnit["kind"], string> = {
  listed: "Listed",
  occupied: "Occupied, not listed",
  vacant: "Vacant",
  reserved: "Reserved",
};

/** Reads ?unit= so a search result or a shared link opens with that unit selected. */
export function FloorExplorerFromUrl({ data }: { data: FloorData }) {
  const unit = useSearchParams().get("unit");
  return <FloorExplorer data={data} initialUnit={unit} />;
}

export function FloorExplorer({ data, initialUnit = null }: { data: FloorData; initialUnit?: string | null }) {
  const { tower, floor, floorName, units } = data;
  const [selLabel, setSelLabel] = useState<string | null>(
    initialUnit && units.some((u) => u.label === initialUnit) ? initialUnit : null,
  );
  const [view, setView] = useState<View>("map");
  const detailsRef = useRef<HTMLDivElement>(null);

  const effectiveView: View = tower.retail ? "list" : view;
  const sel = units.find((u) => u.label === selLabel) ?? null;
  const listed = units.filter((u) => u.kind === "listed").length;
  const vacant = units.filter((u) => u.kind === "vacant").length;

  const select = (label: string | null) => {
    setSelLabel(label);
    const url = new URL(window.location.href);
    if (label) url.searchParams.set("unit", label);
    else url.searchParams.delete("unit");
    window.history.replaceState(null, "", url);
    // Below xl the details sit below the plan: bring them into view.
    if (label && window.matchMedia("(max-width: 1279px)").matches) {
      requestAnimationFrame(() => detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
    }
  };

  return (
    <>
      <div className="dk relative overflow-hidden bg-forest text-cream">
        <Rings className="-right-18 -top-28" />
        <div className="relative mx-auto max-w-[1376px] px-4 py-7 md:px-8">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-mist">
              <li>
                <Link href="/explore" className="text-mist underline hover:text-white">
                  Explore
                </Link>
              </li>
              <li aria-hidden="true">›</li>
              <li>{tower.name}</li>
              <li aria-hidden="true">›</li>
              <li aria-current="page">{floorName}</li>
            </ol>
          </nav>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <div className="min-w-0">
            <h1 className="mt-2.5 font-serif text-[36px] font-semibold leading-[1.1] md:text-display-sm">
              {tower.name} · <em className="font-medium text-mustard">{floorName}</em>
            </h1>
            <p className="mt-1.5 text-base text-mist">
              {tower.retail ? `${units.length} listed ${units.length === 1 ? "unit" : "units"}` : `${units.length} units`} · {listed} listed · {vacant} vacant
            </p>
            </div>
            {/* A quiet search for anything on campus; results open on Explore. */}
            <form role="search" action="/explore" className="w-full sm:w-[300px]">
              <label htmlFor="floor-q" className="sr-only">
                Search businesses and units on campus
              </label>
              <div className="flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-forest-2 bg-cream/7 pl-4 pr-1 has-[input:focus-visible]:border-mustard">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-mist)" strokeWidth="2" strokeLinecap="round" className="flex-none">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  id="floor-q"
                  name="q"
                  type="search"
                  placeholder="Find a business or unit"
                  className="min-w-0 flex-1 bg-transparent py-2 text-sm text-cream placeholder:text-mist/80 focus:outline-none"
                />
                <button type="submit" className="min-h-9 flex-none cursor-pointer rounded-full px-3.5 text-sm font-semibold text-mustard hover:bg-cream/10">
                  Search
                </button>
              </div>
            </form>
          </div>

          <div className="mt-5 flex flex-col gap-3 rounded-[20px] border border-forest-2 bg-cream/7 px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
              <nav aria-label="Building" className="flex flex-wrap items-center gap-2">
                <span className="w-16 text-sm text-mist">Building</span>
                {data.towers.map((t) => {
                  const on = t.slug === tower.slug;
                  return (
                    <Link
                      key={t.slug}
                      href={t.href}
                      aria-current={on ? "page" : undefined}
                      className={`inline-flex min-h-11 items-center rounded-full border-[1.5px] px-4 text-sm no-underline ${
                        on ? "border-mustard bg-mustard font-semibold text-forest hover:text-forest" : "border-sage text-cream hover:bg-cream/10 hover:text-cream"
                      }`}
                    >
                      {t.name}
                    </Link>
                  );
                })}
              </nav>
              {!tower.retail && (
                <div role="group" aria-label="View" className="inline-flex rounded-full bg-cream/10 p-1">
                  {(["map", "list"] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={view === v}
                      onClick={() => setView(v)}
                      className={`min-h-10 cursor-pointer rounded-full px-4.5 text-sm font-semibold ${
                        view === v ? "bg-mustard text-forest" : "text-cream hover:bg-cream/10"
                      }`}
                    >
                      {v === "map" ? "Map" : "List"}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <nav aria-label="Floor" className="flex items-start gap-1.5">
              <span className="flex min-h-11 w-16 flex-none items-center text-sm text-mist">Floor</span>
              {/* Tall towers wrap onto more rows; the rows line up under the first button. */}
              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                {data.floors.map((f) => {
                  const on = f.name === floorName;
                  const note = [f.listed && "has listed businesses", f.vacant && "has a vacant unit"].filter(Boolean).join(", ");
                  return (
                    <Link
                      key={f.href}
                      href={f.href}
                      aria-current={on ? "page" : undefined}
                      aria-label={note ? `${f.name}, ${note}` : f.name}
                      className={`relative grid size-11 place-items-center rounded-[10px] border-[1.5px] text-[15px] no-underline ${
                        on ? "border-mustard bg-mustard font-semibold text-forest hover:text-forest" : "border-forest-2 bg-cream/6 text-cream hover:bg-cream/12 hover:text-cream"
                      }`}
                    >
                      {f.label}
                      {f.listed ? (
                        <span aria-hidden="true" className={`absolute right-1 top-1 size-1.75 rounded-full ${on ? "bg-forest" : "bg-mustard"}`} />
                      ) : f.vacant ? (
                        <span aria-hidden="true" className={`absolute right-0.75 top-0.75 size-2 rounded-full border-[1.5px] border-dashed ${on ? "border-forest" : "border-cream"}`} />
                      ) : null}
                    </Link>
                  );
                })}
                <span className="ml-2 inline-flex flex-wrap gap-3.5 text-[13px] text-mist">
                  <span className="inline-flex items-center gap-1.5">
                    <span aria-hidden="true" className="size-2 rounded-full bg-mustard" />
                    Listed businesses
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span aria-hidden="true" className="size-2.25 rounded-full border-[1.5px] border-dashed border-cream" />
                    Vacant unit
                  </span>
                </span>
              </div>
            </nav>
          </div>
        </div>
      </div>

      {/* From xl up the plan takes at most 75% of the width and the unit card sits on its right. */}
      <div className="mx-auto grid max-w-[1376px] items-start gap-5 px-4 pb-18 pt-6 md:px-8 xl:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <section
            aria-label={`${effectiveView === "map" ? "Floor plan" : "Units"} of ${tower.name}, ${floorName}`}
            className="rounded-card border-[1.5px] border-line-strong bg-white p-4 shadow-[0_6px_18px_rgb(18_48_42/0.08)] md:p-5"
          >
            {effectiveView === "map" ? (
              <FloorMap units={units} sel={sel} onSelect={select} />
            ) : (
              <UnitList units={units} sel={sel} onSelect={select} retail={tower.retail} floorName={floorName} />
            )}
          </section>
          <div className="hidden xl:block">
            <Highlights units={units} onSelect={select} />
          </div>
        </div>

        <div ref={detailsRef} aria-live="polite" className="@container min-w-0 scroll-mt-4 xl:sticky xl:top-4">
          {sel ? (
            <Details unit={sel} towerName={tower.name} floor={floor} floorName={floorName} retail={tower.retail} onClear={() => select(null)} />
          ) : (
            <div className="rounded-card border-[1.5px] border-dashed border-sage bg-white px-6 py-7 text-center">
              <svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-slate)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="mx-auto">
                <path d="M12 21s-7-6.3-7-11.5A7 7 0 0 1 19 9.5C19 14.7 12 21 12 21z" />
                <circle cx="12" cy="9.5" r="2.5" />
              </svg>
              <h2 className="mt-2.5 font-serif text-title-sm font-semibold">Select a unit</h2>
              <p className="mt-1.5 text-[15px] leading-normal text-slate">See who is there, when it is open and the way from the lifts.</p>
            </div>
          )}
        </div>

        <div className="xl:hidden">
          <Highlights units={units} onSelect={select} />
        </div>
      </div>
    </>
  );
}

// ---------- Map ----------

const TILE_LOOK: Record<ExploreUnit["kind"], string> = {
  listed: "border-[1.5px] border-forest",
  occupied: "border border-line-strong bg-unit text-slate",
  vacant: "border-2 border-dashed border-slate bg-white text-forest",
  reserved: "border-[1.5px] border-bronze bg-[repeating-linear-gradient(135deg,var(--color-cream)_0_8px,var(--color-hatch)_8px_10px)] text-forest",
};

function FloorMap({ units, sel, onSelect }: { units: ExploreUnit[]; sel: ExploreUnit | null; onSelect: (l: string) => void }) {
  const byId = new Map(units.map((u) => [u.planId, u]));
  const selGeo = sel?.planId ? PLAN_UNITS.find((p) => p.id === sel.planId) : undefined;
  const route = selGeo && sel ? routeTo(selGeo, sel.label) : null;

  return (
    <>
      <p className="mb-3 text-sm text-slate lg:hidden">Scroll sideways to see the whole floor.</p>
      <div className="overflow-x-auto pb-1">
        <div className="relative aspect-[1265/630] w-full min-w-[880px] overflow-hidden xl:min-w-0 rounded-[50%] border-3 border-forest bg-white">
          <div aria-hidden="true" className="absolute bg-sand" style={toPercent(CORRIDOR.x1, CORRIDOR.y1, CORRIDOR.x2, CORRIDOR.y2)} />

          {PLAN_AREAS.map((a, i) => {
            const narrow = a.x2 - a.x1 < 70;
            const tone = a.kind === "lobby" ? (route ? "bg-mustard" : "bg-sand-2") : a.kind === "lift" ? "bg-mist" : "bg-core";
            return (
              <div key={i} aria-hidden="true" className={`absolute grid place-items-center border border-white p-0.5 text-center ${tone}`} style={toPercent(a.x1, a.y1, a.x2, a.y2)}>
                <span className={`leading-[1.15] text-forest ${narrow ? "text-[9px] [writing-mode:vertical-rl] rotate-180" : "text-[11px]"} ${a.kind === "service" ? "font-medium" : "font-semibold"}`}>
                  {a.label}
                </span>
              </div>
            );
          })}

          {route?.segments.map((s, i) => {
            const horizontal = s.y1 === s.y2;
            const box = toPercent(s.x1, s.y1, s.x2, s.y2);
            return (
              <span
                key={i}
                aria-hidden="true"
                className={`absolute z-20 ${horizontal ? "-translate-y-1/2 border-t-3" : "-translate-x-1/2 border-l-3"} border-dashed border-orange`}
                style={horizontal ? { left: box.left, top: box.top, width: box.width } : { left: box.left, top: box.top, height: box.height }}
              />
            );
          })}

          {PLAN_UNITS.map((p) => {
            const u = byId.get(p.id);
            if (!u) return null;
            return <UnitTile key={p.id} unit={u} geo={p} selected={sel?.label === u.label} onSelect={onSelect} />;
          })}
        </div>
      </div>
      <Legend />
    </>
  );
}

function UnitTile({
  unit: u,
  geo,
  selected,
  onSelect,
}: {
  unit: ExploreUnit;
  geo: (typeof PLAN_UNITS)[number];
  selected: boolean;
  onSelect: (l: string) => void;
}) {
  const { side, id } = geo;
  const wide = side === "left" || side === "right" || id === "35" || id === "02";
  // Labels sit near the corridor, inside the oval.
  const vertical = side === "top" || id === "21" ? "items-end" : side === "bottom" || id === "17" ? "items-start" : "items-center";
  const pad = side === "top" ? "pb-2.5" : side === "bottom" ? "pt-2.5" : side === "left" ? "py-2.5 pr-3.5" : "p-0.5";
  const layout = wide
    ? `flex-row ${vertical} ${side === "left" ? "justify-end" : "justify-center"}`
    : `flex-col items-center ${side === "top" ? "justify-end" : side === "bottom" ? "justify-start" : "justify-center"}`;
  const look = selected
    ? "z-30 border-[1.5px] border-forest bg-forest text-cream shadow-[inset_0_0_0_3px_var(--color-mustard)]"
    : `z-10 ${TILE_LOOK[u.kind]} ${u.kind === "listed" && u.business ? BAND_TILE[u.business.band] : ""}`;
  const name =
    u.kind === "listed" && u.business
      ? `${u.business.name}, ${u.business.category}, listed`
      : u.kind === "vacant"
        ? `vacant, ${u.areaSqFt?.toLocaleString("en-IN")} square feet`
        : STATUS[u.kind].toLowerCase();

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`${u.label}, ${name}`}
      onClick={() => onSelect(u.label)}
      className={`absolute flex cursor-pointer gap-1.5 hover:brightness-95 focus-visible:z-40 focus-visible:outline-orange focus-visible:-outline-offset-3 ${layout} ${pad} ${look}`}
      style={toPercent(geo.x1, geo.y1, geo.x2, geo.y2) as CSSProperties}
    >
      {(u.kind === "listed" || u.kind === "vacant") && (
        <span aria-hidden="true" className="font-serif text-lg font-semibold leading-none">
          {u.kind === "listed" ? u.business?.name.charAt(0) : "+"}
        </span>
      )}
      <span className="whitespace-nowrap font-mono text-[11px] leading-[1.1]">{id}</span>
    </button>
  );
}

function Legend() {
  const swatch = "size-4 rounded";
  return (
    <div className="mt-4.5 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[13px] text-slate">
      <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className={`${swatch} bg-forest shadow-[inset_0_0_0_2px_var(--color-mustard)]`} />Selected</span>
      <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className={`${swatch} border-[1.5px] border-forest bg-mustard`} />Listed on Grandthum</span>
      <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className={`${swatch} border border-line-strong bg-unit`} />Occupied, not listed</span>
      <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className={`${swatch} border-2 border-dashed border-slate bg-white`} />Vacant, open for leasing</span>
      <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className={`${swatch} border-[1.5px] border-bronze bg-[repeating-linear-gradient(135deg,var(--color-cream)_0_4px,var(--color-hatch)_4px_6px)]`} />Reserved</span>
      <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className={`${swatch} bg-core`} />Lifts, stairs, services</span>
      <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="w-4.5 border-t-3 border-dashed border-orange" />Your route from the lifts</span>
      <span className="italic lg:ml-auto">Typical IT tower floor, from the Tower B plan. Not to scale.</span>
    </div>
  );
}

// ---------- List ----------

function UnitList({
  units,
  sel,
  onSelect,
  retail,
  floorName,
}: {
  units: ExploreUnit[];
  sel: ExploreUnit | null;
  onSelect: (l: string) => void;
  retail: boolean;
  floorName: string;
}) {
  const ordered = [...units].sort((a, b) => a.label.localeCompare(b.label, "en", { numeric: true }));
  return (
    <>
      {retail && (
        <p className="mb-3 rounded-xl bg-sand px-4 py-3 text-[15px]">The Retail Spaces floor plan is still to come, so this floor is shown as a list.</p>
      )}
      <h2 className="mb-2 font-serif text-title-sm font-semibold">All units on {floorName.toLowerCase()}</h2>
      {ordered.length === 0 ? (
        <p className="text-[15px] text-slate">No units listed on this floor yet.</p>
      ) : (
        <ul className="columns-[2_320px] gap-x-8">
          {ordered.map((u) => {
            const on = sel?.label === u.label;
            return (
              <li key={u.label} className="break-inside-avoid border-t border-line">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => onSelect(u.label)}
                  className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[10px] px-2 py-1.5 text-left text-forest hover:bg-sand ${on ? "bg-sand" : ""}`}
                >
                  <span className="w-18 font-mono text-sm">{u.label}</span>
                  <span className="flex-1 text-[15px]">
                    {u.business?.name ??
                      (u.kind === "vacant" ? `Vacant · ${u.areaSqFt?.toLocaleString("en-IN")} sq ft` : u.kind === "reserved" ? "Reserved · opening soon" : "Occupied, not listed")}
                  </span>
                  <span className="text-[13px] text-slate">{on ? "Selected" : STATUS[u.kind]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

// ---------- Details and highlights ----------

function Details({
  unit: u,
  towerName,
  floor,
  floorName,
  retail,
  onClear,
}: {
  unit: ExploreUnit;
  towerName: string;
  floor: number;
  floorName: string;
  retail: boolean;
  onClear: () => void;
}) {
  const geo = u.planId ? PLAN_UNITS.find((p) => p.id === u.planId) : undefined;
  const route = geo ? routeTo(geo, u.label) : null;
  const steps = route
    ? [
        `Enter ${towerName} at the main lobby and take a passenger lift (10 to 17) to floor ${floor}.`,
        `Leave the lift lobby by the ${route.corridor} corridor, as drawn on the plan.`,
        route.lastStep,
      ]
    : [
        "Enter Retail Spaces from the plaza.",
        floor === 0 ? "Stay on the ground floor." : `Take the lift or stairs to the ${floorName.toLowerCase()}.`,
        `Look for unit ${u.label}.`,
      ];
  const b = u.business;
  const title = b?.name ?? (u.kind === "vacant" ? "Vacant unit" : u.kind === "reserved" ? "Reserved unit" : "Occupied unit");
  const meta = b
    ? b.category
    : u.kind === "vacant"
      ? `${u.areaSqFt?.toLocaleString("en-IN")} sq ft · available to lease`
      : u.kind === "reserved"
        ? "Taken, opening soon"
        : "This business is not on Grandthum yet";
  const pill = "inline-flex min-h-12 items-center rounded-full px-5.5 font-semibold no-underline";

  return (
    <div className="dk flex flex-col gap-x-8 gap-y-5 rounded-card bg-forest px-6 py-6 text-cream @[600px]:flex-row @[600px]:px-7">
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-mustard">
            Unit {u.label} · {floorName}
          </p>
          <button type="button" onClick={onClear} className="min-h-11 cursor-pointer px-1 text-sm text-mist underline hover:text-white">
            Clear
          </button>
        </div>
        <div className="mt-1.5 flex items-center gap-3.5">
          <span
            aria-hidden="true"
            className={`grid size-13 flex-none place-items-center rounded-[14px] font-semibold ${
              b ? `${BAND_TILE[b.band]} font-serif text-2xl shadow-[inset_0_0_0_1.5px_rgb(250_243_232/0.35)]` : "bg-forest-2 font-mono text-[13px] text-cream"
            }`}
          >
            {b ? b.name.charAt(0) : u.planId ?? u.label}
          </span>
          <div>
            <h2 className="font-serif text-[26px] font-semibold leading-[1.15]">{title}</h2>
            <p className="mt-1 text-[15px] text-mist">{meta}</p>
          </div>
        </div>
        {b && (
          <p className="mt-3.5 flex flex-wrap items-center gap-2 text-[15px]">
            <span aria-hidden="true" className={`size-2.25 rounded-full ${b.open ? "bg-mint" : "border-[1.5px] border-mist"}`} />
            <span className="font-semibold">{b.status}</span>
            <span className="text-mist">· {b.hours}</span>
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-2.5">
          {b && (
            <>
              <Link href={`/b/${b.slug}`} className={`${pill} bg-orange text-white hover:bg-orange-dark hover:text-white`}>
                View profile
              </Link>
              <Link href={`/b/${b.slug}#inquire`} className={`${pill} border-[1.5px] border-cream text-cream hover:bg-cream/10 hover:text-cream`}>
                Inquire
              </Link>
            </>
          )}
          {u.kind === "vacant" && (
            <LeasingInquiry
              unit={{ label: u.label, place: `${towerName}, ${floorName}`, area: u.areaSqFt, kind: retail ? "Shop" : "Office" }}
              className={`${pill} bg-orange text-white hover:bg-orange-dark`}
            >
              Leasing inquiry
            </LeasingInquiry>
          )}
          {u.kind === "occupied" && (
            <Link href="/business" className={`${pill} border-[1.5px] border-cream text-cream hover:bg-cream/10 hover:text-cream`}>
              Is this your business? List it
            </Link>
          )}
        </div>
      </div>
      <div className="min-w-0 flex-1 border-t border-forest-2 pt-5 @[600px]:border-l @[600px]:border-t-0 @[600px]:pl-7 @[600px]:pt-0">
        <h3 className="text-sm font-semibold text-mustard">How to get there</h3>
        <ol className="mt-3 flex flex-col gap-3">
          {steps.map((s, i) => (
            <li key={i} className="flex items-start gap-3 text-[15px] leading-[1.45]">
              <span aria-hidden="true" className="grid size-6 flex-none place-items-center rounded-full bg-forest-2 font-mono text-xs text-mustard">
                {i + 1}
              </span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
        {retail ? null : <p className="mt-3 text-[13px] text-mist">{"Lifts 10 to 17 serve every floor. The service lift is for goods."}</p>}
      </div>
    </div>
  );
}

function Highlights({ units, onSelect }: { units: ExploreUnit[]; onSelect: (l: string) => void }) {
  const items = units.filter((u) => u.kind !== "occupied");
  return (
    <div className="min-w-0 rounded-card border-[1.5px] border-line-strong bg-white p-5 shadow-[0_6px_18px_rgb(18_48_42/0.08)]">
      <h2 className="font-serif text-xl font-semibold">Worth knowing on this floor</h2>
      {items.length ? (
        <ul className="mt-2.5">
          {items.map((u) => (
            <li key={u.label} className="border-t border-line">
              <button
                type="button"
                onClick={() => onSelect(u.label)}
                className="flex min-h-13 w-full cursor-pointer items-center gap-3 rounded-[10px] px-1.5 py-2 text-left text-forest hover:bg-sand"
              >
                <span className="w-16 font-mono text-[13px]">{u.label}</span>
                <span className="flex-1">
                  <span className="block text-[15px] font-semibold">{u.business?.name ?? (u.kind === "vacant" ? "Vacant unit" : "Reserved")}</span>
                  <span className="text-[13px] text-slate">
                    {u.business
                      ? `${u.business.open ? "Open now" : "Closed"} · ${u.business.category}`
                      : u.kind === "vacant"
                        ? `${u.areaSqFt?.toLocaleString("en-IN")} sq ft · for lease`
                        : "Opening soon"}
                  </span>
                </span>
                <span aria-hidden="true" className="text-orange">
                  →
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-[15px] leading-normal text-slate">No listed businesses or vacant units on this floor yet.</p>
      )}
    </div>
  );
}
