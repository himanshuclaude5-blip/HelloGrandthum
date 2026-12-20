"use client";

import Link from "next/link";
import { useState } from "react";
import { AutoRow, PauseButton } from "@/components/auto-row";
import {
  Arrow,
  AtGrandthum,
  BAND_PILL,
  Eyebrow,
  VerifiedPill,
} from "@/components/ui";
import type { OfficeCard } from "@/lib/data";

export function Offices({ offices }: { offices: OfficeCard[] }) {
  const [paused, setPaused] = useState(false);

  return (
    <section id="offices" aria-labelledby="offices-h" className="bg-cream">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-end justify-between gap-6 px-4 pb-8 pt-16 md:px-8 md:pt-22">
        <div>
          <Eyebrow className="text-slate">
            IT Towers 1 to 3 · {offices.length} verified offices
          </Eyebrow>
          <h2
            id="offices-h"
            className="mt-2 font-serif text-display-sm font-semibold md:text-display"
          >
            <AtGrandthum name="Offices" />
          </h2>
          <p className="mt-3 max-w-[520px] text-base leading-normal text-slate">
            Firms, studios and agencies working on campus. Hover to stop the row,
            or scroll and drag it sideways to browse.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <PauseButton
            paused={paused}
            onToggle={() => setPaused((p) => !p)}
            rowName="offices"
          />
          <Link href="/offices" className="text-base font-semibold">
            All offices <Arrow />
          </Link>
        </div>
      </div>
      <div className="pb-16 pt-2 md:pb-22">
        <AutoRow
          paused={paused}
          label="Offices at Grandthum"
          renderItems={(copy) =>
            offices.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/b/${o.slug}`}
                  tabIndex={copy ? -1 : undefined}
                  className="flex w-[300px] flex-col overflow-hidden rounded-card border border-line bg-white text-forest no-underline shadow-[0_8px_24px_rgb(18_48_42/0.08)] md:w-[320px]"
                >
                  <span
                    className={`band band-${o.band} flex h-34 items-start justify-between p-5`}
                  >
                    <span className="grid size-16 place-items-center rounded-2xl bg-white font-serif text-title-lg font-semibold text-forest shadow-[0_6px_16px_rgb(0_0_0/0.18)]">
                      {o.name.charAt(0)}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${BAND_PILL[o.band]}`}
                    >
                      {o.tower}
                    </span>
                  </span>
                  <span className="flex flex-col gap-2 px-6 pb-6 pt-5">
                    <VerifiedPill />
                    <span className="font-serif text-title-sm font-semibold">
                      {o.name}
                    </span>
                    <span className="text-sm text-slate">
                      {o.category} · {o.place}
                    </span>
                    <span className="mt-2 flex items-start justify-between gap-3 border-t border-line pt-3 text-sm">
                      <span
                        className={`font-medium ${o.open ? "text-success" : "text-slate"}`}
                      >
                        {o.status}
                      </span>
                      <span className="flex-none font-semibold text-orange">
                        View <Arrow />
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            ))
          }
        />
      </div>
    </section>
  );
}
