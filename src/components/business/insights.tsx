"use client";

import { useState } from "react";
import type { MemberInsights } from "@/lib/data";

const tab = (on: boolean) =>
  `min-h-9 cursor-pointer rounded-full px-3.5 text-sm ${on ? "bg-forest font-semibold text-cream" : "text-slate hover:text-forest"}`;

/** The four headline numbers; picking one charts it below. */
export function Insights({ d }: { d: MemberInsights }) {
  const [metric, setMetric] = useState(d.metrics[0].key);
  const [month, setMonth] = useState(d.months.length - 1);
  const [view, setView] = useState<"chart" | "table">("chart");
  const m = d.metrics.find((x) => x.key === metric)!;
  const last = d.months.length - 1;

  const step = Math.max(...m.data) > 200 ? 100 : Math.max(...m.data) > 30 ? 10 : 5;
  const top = Math.ceil(Math.max(...m.data) / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  const pct = (v: number) => (v / top) * 100;

  const detail =
    month === last
      ? `${m.data[last]} ${m.noun} from ${d.months[last].long}, against ${m.sameDaysLastMonth} in the same days of ${d.prevMonth}.`
      : `${m.data[month]} ${m.noun} in ${d.months[month].long}${
          month > 0 ? `, ${m.data[month] >= m.data[month - 1] ? "up" : "down"} ${Math.abs(m.data[month] - m.data[month - 1])} on ${d.months[month - 1].long}` : ""
        }.`;

  return (
    <>
      <section aria-labelledby="km-h" className="mt-7">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="km-h" className="font-serif text-[30px] font-semibold leading-tight">
            This month so far
          </h2>
          <p className="text-sm text-slate">{d.period}</p>
        </div>
        <div role="group" aria-label="Number to chart" className="mt-4 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {d.metrics.map((x) => {
            const on = x.key === metric;
            const now = x.data[last];
            const diff = now - x.sameDaysLastMonth;
            const p = Math.round((diff / x.sameDaysLastMonth) * 100);
            const text = Math.abs(p) >= 10 ? `${p > 0 ? "+" : "\u2212"}${Math.abs(p)}%` : `${diff > 0 ? "+" : diff < 0 ? "\u2212" : ""}${Math.abs(diff)}`;
            const up = diff >= 0;
            return (
              <button
                key={x.key}
                type="button"
                aria-pressed={on}
                onClick={() => setMetric(x.key)}
                className={`cursor-pointer rounded-[20px] border-[1.5px] px-5 py-4.5 text-left ${
                  on ? "border-forest bg-forest text-cream shadow-[0_10px_24px_rgb(18_48_42/0.22)]" : "border-line-strong bg-white text-forest hover:border-forest"
                }`}
              >
                <span className="block text-sm font-semibold">{x.label}</span>
                <span className="mt-2 block font-serif text-[44px] font-semibold leading-none">{now}</span>
                <span
                  className={`mt-2.5 inline-block rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${
                    up ? (on ? "bg-forest-2 text-leaf" : "bg-leaf text-success") : on ? "bg-forest-2 text-peach" : "bg-peach text-orange-dark"
                  }`}
                >
                  <span aria-hidden="true">{up ? "\u2191" : "\u2193"}</span> {text} vs {d.prevMonth}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2.5 text-[13px] text-slate">
          Also: {d.other.email} taps on Email and {d.other.directions} taps on Directions this month. Visits from your own team don&rsquo;t count.
        </p>
      </section>

      <section aria-labelledby="ch-h" className="rounded-card border-[1.5px] border-line-strong bg-white px-5 py-6 shadow-[0_6px_18px_rgb(18_48_42/0.08)] sm:px-6.5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="ch-h" className="font-serif text-title-sm font-semibold">
            {m.label}, last 6 months
          </h2>
          <div role="group" aria-label="Show as" className="inline-flex rounded-full border-[1.5px] border-line-strong p-0.5">
            <button type="button" aria-pressed={view === "chart"} onClick={() => setView("chart")} className={tab(view === "chart")}>
              Chart
            </button>
            <button type="button" aria-pressed={view === "table"} onClick={() => setView("table")} className={tab(view === "table")}>
              Table
            </button>
          </div>
        </div>

        {view === "chart" ? (
          <>
            <div className="mt-5.5 grid grid-cols-[40px_minmax(0,1fr)] gap-2">
              <div aria-hidden="true" className="relative h-65 font-mono text-xs text-slate">
                {ticks.map((t) => (
                  <span key={t} className="absolute right-0" style={{ bottom: `calc(${pct(t)}% - 8px)` }}>
                    {t}
                  </span>
                ))}
              </div>
              <div className="relative h-65">
                {ticks.slice(1).map((t) => (
                  <span key={t} aria-hidden="true" className="absolute inset-x-0 border-t border-dashed border-line" style={{ bottom: `${pct(t)}%` }} />
                ))}
                <div className="absolute inset-0 grid grid-cols-6 items-end gap-0.5">
                  {m.data.map((v, i) => {
                    const on = i === month;
                    return (
                      <button
                        key={i}
                        type="button"
                        aria-pressed={on}
                        aria-label={`${d.months[i].long}: ${v} ${m.noun}`}
                        onClick={() => setMonth(i)}
                        className="group flex h-full cursor-pointer flex-col items-center justify-end"
                      >
                        <span className={`mb-1.5 text-[13px] font-semibold tabular-nums ${on || i === last ? "" : "invisible group-hover:visible"}`}>{v}</span>
                        <span
                          className={`block w-[min(56px,70%)] rounded-t ${i === last ? "bg-[repeating-linear-gradient(135deg,var(--color-forest-2)_0_5px,var(--color-forest)_5px_10px)]" : "bg-forest"} ${
                            on ? "shadow-[0_0_0_2px_white,0_0_0_4px_var(--color-orange)]" : "opacity-80 group-hover:opacity-100"
                          }`}
                          style={{ height: `${pct(v)}%` }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
              <span />
              <div aria-hidden="true" className="grid grid-cols-6 gap-0.5 border-t-[1.5px] border-forest pt-2 text-center text-[13px]">
                {d.months.map((mo, i) => (
                  <span key={mo.short} className={i === month ? "font-semibold" : "text-slate"}>
                    {mo.short}
                  </span>
                ))}
              </div>
            </div>
            <p role="status" className="mt-4.5 rounded-[14px] bg-sand px-4 py-3 text-[15px] leading-normal">
              {detail}
            </p>
          </>
        ) : (
          <div className="mt-4.5 overflow-x-auto">
            <table className="w-full border-collapse text-[15px] tabular-nums">
              <caption className="pb-2 text-left text-[13px] text-slate">Monthly totals. {d.months[last].long} is the month so far.</caption>
              <thead>
                <tr className="text-right">
                  <th scope="col" className="border-b-[1.5px] border-forest px-2 py-2.5 text-left">
                    Month
                  </th>
                  {d.metrics.map((x) => (
                    <th key={x.key} scope="col" className="border-b-[1.5px] border-forest px-2 py-2.5">
                      {x.label.replace("Taps on ", "")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {d.months.map((mo, i) => (
                  <tr key={mo.long} className="text-right">
                    <th scope="row" className="border-b border-line px-2 py-2.5 text-left font-medium">
                      {mo.long}
                    </th>
                    {d.metrics.map((x) => (
                      <td key={x.key} className="border-b border-line px-2 py-2.5">
                        {x.data[i]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
