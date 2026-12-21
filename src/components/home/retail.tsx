"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AutoRow, PauseButton } from "@/components/auto-row";
import { Arrow, AtGrandthum, Eyebrow } from "@/components/ui";
import type { ShopCard } from "@/lib/data";

export function Retail({ shops }: { shops: ShopCard[] }) {
  const [paused, setPaused] = useState(false);

  return (
    <section
      id="retail"
      aria-labelledby="retail-h"
      className="dk bg-forest text-cream"
    >
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-end justify-between gap-6 px-4 pb-8 pt-12 md:px-8 md:pt-18">
        <div>
          <Eyebrow className="text-mustard">
            Retail Spaces · Ground to second floor
          </Eyebrow>
          <h2
            id="retail-h"
            className="mt-2 font-serif text-display-sm font-semibold md:text-display"
          >
            <AtGrandthum name="Retail" atClass="text-mustard" />
          </h2>
          <p className="mt-3 max-w-[520px] text-base leading-normal text-mist">
            Shops, clinics and cafés, with live open and closed status.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <PauseButton
            paused={paused}
            onToggle={() => setPaused((p) => !p)}
            rowName="retail"
            dark
          />
          <Link href="/retail" className="text-base font-semibold text-mustard">
            All retail <Arrow />
          </Link>
        </div>
      </div>
      <div className="pb-12 pt-2 md:pb-14">
        <AutoRow
          paused={paused}
          reverse
          label="Retail at Grandthum"
          renderItems={(copy) =>
            shops.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/b/${s.slug}`}
                  tabIndex={copy ? -1 : undefined}
                  className="flex w-[300px] flex-col overflow-hidden rounded-card bg-white text-forest no-underline md:w-[340px]"
                >
                  <Image
                    src={s.photo.src}
                    alt={s.photo.alt}
                    width={340}
                    height={255}
                    sizes="340px"
                    className="aspect-[4/3] w-full bg-forest-2 object-cover"
                  />
                  <span className="flex flex-col gap-1 px-6 pb-6 pt-5">
                    <span className="font-serif text-title-sm font-semibold">
                      {s.name}
                    </span>
                    <span className="text-sm text-slate">
                      {s.category} · {s.floor}
                    </span>
                    <span
                      className={`mt-2 flex items-center gap-2 text-sm font-medium ${s.open ? "text-success" : "text-slate"}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`size-2 rounded-full ${s.open ? "bg-success" : "border-[1.5px] border-slate"}`}
                      />
                      {s.status}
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
