import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Rings } from "@/components/explore/rings";
import { AskLink, EmailButton, InquiryForm, SectionNav, ShareButton } from "@/components/profile/profile-client";
import { BAND_TILE } from "@/components/ui";
import { CORRIDOR, PLAN_AREAS, PLAN_UNITS } from "@/lib/floor-plan";
import type { Profile } from "@/lib/data";

const pill = "inline-flex min-h-12 items-center gap-2 rounded-full px-5.5 font-semibold no-underline";
const card = "rounded-card border-[1.5px] border-line-strong bg-white shadow-[0_6px_18px_rgb(18_48_42/0.08)]";
const h2 = "font-serif text-[28px] font-semibold leading-[1.15] md:text-[30px]";

function Check() {
  return (
    <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="m5 12 5 5 9-10" />
    </svg>
  );
}

function Section({ id, label, className = "", children }: { id: string; label: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`${card} @container scroll-mt-16 p-6 md:p-7 ${className}`}>
      <h2 id={`${id}-h`} className={h2}>
        {label}
      </h2>
      {children}
    </section>
  );
}

export function ProfileView({ p }: { p: Profile }) {
  const sections = [
    { id: "overview", label: "Overview" },
    ...(p.services ? [{ id: "services", label: "Services" }] : []),
    ...(p.work ? [{ id: "work", label: "Work" }] : []),
    ...(p.offers.length ? [{ id: "offers", label: "Offers" }] : []),
    ...(p.jobs.length ? [{ id: "jobs", label: "Jobs" }] : []),
    { id: "contact", label: "Contact" },
    ...(p.week ? [{ id: "hours", label: "Hours" }] : []),
  ];
  const primaryTopic = p.topics[0];

  return (
    <div>
      <Hero p={p} />

      {!p.claimed && (
        <div className="bg-mustard">
          <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 md:px-8">
            <p className="text-base leading-normal">
              <strong>This listing comes from the campus directory.</strong> The business hasn&rsquo;t claimed it yet, so its hours, photos and messages
              aren&rsquo;t set up.
            </p>
            <Link href={`/business?claim=${p.slug}`} className={`${pill} min-h-11 bg-forest text-[15px] text-cream hover:bg-forest-2 hover:text-cream`}>
              Is this your business? Claim it
            </Link>
          </div>
        </div>
      )}

      <SectionNav sections={sections} />

      <div className="mx-auto grid max-w-[1200px] items-start gap-6 px-4 pb-18 pt-7 md:px-8 min-[900px]:grid-cols-[minmax(0,1fr)_320px] lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          <section id="overview" aria-labelledby="overview-h" className={`${card} @container scroll-mt-16 p-6 md:p-7`}>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-slate">About</p>
            <h2 id="overview-h" className={`${h2} mt-2`}>
              About {p.name}
            </h2>
            <p className="mt-3 max-w-[68ch] text-base leading-relaxed text-forest/90">{p.about}</p>

            {p.stats && (
              <>
                <dl className="mt-5 grid grid-cols-2 gap-2.5 @xl:grid-cols-4">
                  {p.stats.map(([k, v]) => (
                    <div key={k} className="rounded-[14px] bg-sand px-4 py-3.5">
                      <dt className="text-[13px] text-slate">{k}</dt>
                      <dd className="mt-1 font-serif text-[22px] font-semibold">{v}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-2.5 text-[13px] text-slate">These figures are stated by the business. Grandthum checks only the items marked &ldquo;Checked&rdquo;.</p>
              </>
            )}

            {p.credentials && (
              <>
                <h3 className="mt-6 text-base font-semibold">Registrations and accreditations</h3>
                <ul className="mt-2.5 flex flex-col gap-2.5">
                  {p.credentials.map((c) => (
                    <li key={c.title} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[14px] border border-line px-4 py-3.5">
                      <span>
                        <span className="block text-[15px] font-semibold">{c.title}</span>
                        <span className="text-[13px] text-slate">{c.meta}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1.25 text-[13px] font-semibold text-success">
                        <Check />
                        {c.checked}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <p className="mt-5 border-t border-line pt-4 text-sm text-slate">
              {p.verifyNote} Something wrong? <Link href={`/report?listing=${p.slug}`}>Report this listing</Link>
            </p>
          </section>

          {p.services && (
            <Section id="services" label="Services and packages">
              <ul className="mt-4.5 grid gap-3 @xl:grid-cols-3">
                {p.services.map((v) => (
                  <li key={v.title} className="flex flex-col gap-2 rounded-[18px] border-[1.5px] border-line bg-cream p-4.5">
                    <span className="self-start rounded-full bg-sand-2 px-2.5 py-0.75 text-[13px]">{v.tag}</span>
                    <h3 className="font-serif text-xl font-semibold leading-tight">{v.title}</h3>
                    <p className="text-sm leading-normal text-slate">{v.body}</p>
                    {p.claimed && (
                      <AskLink topic={v.title} className="mt-auto pt-1.5 text-[15px] font-semibold">
                        Ask about this <span aria-hidden="true">→</span>
                        <span className="sr-only">: {v.title}</span>
                      </AskLink>
                    )}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {p.work && (
            <Section id="work" label="Recent work">
              <ul className="mt-4.5 grid gap-3 @xl:grid-cols-3">
                {p.work.map((w) => (
                  <li key={w.src}>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-sand">
                      <Image src={w.src} alt={w.alt} fill sizes="(min-width: 1024px) 240px, (min-width: 640px) 30vw, 100vw" className="object-cover" />
                    </div>
                    <p className="mt-2 text-sm">{w.caption}</p>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {(p.offers.length > 0 || p.jobs.length > 0) && (
            <div className="flex flex-wrap gap-6">
              {p.offers.length > 0 && (
                <Section id="offers" label="Offers" className="flex-[1_1_300px] !p-6">
                  {p.offers.map((o) => (
                    <div key={o.title}>
                      <div className="mt-3.5 flex gap-3.5">
                        <span aria-hidden="true" className="grid size-11 flex-none place-items-center rounded-xl bg-mustard font-semibold">
                          %
                        </span>
                        <div>
                          <p className="text-base font-semibold">{o.title}</p>
                          <p className="mt-1 text-sm text-slate">{o.ends}</p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        {p.claimed && (
                          <AskLink topic={primaryTopic} className={`${pill} min-h-11 bg-forest text-[15px] text-cream hover:bg-forest-2 hover:text-cream`}>
                            Claim this offer
                          </AskLink>
                        )}
                        <ShareButton title={`${o.title} at ${p.name}`} />
                      </div>
                    </div>
                  ))}
                </Section>
              )}
              {p.jobs.length > 0 && (
                <Section id="jobs" label="Jobs" className="flex-[1_1_300px] !p-6">
                  {p.jobs.map((j) => (
                    <div key={j.title}>
                      <p className="mt-3.5 text-base font-semibold">{j.title}</p>
                      <p className="mt-1 text-sm text-slate">{j.meta}</p>
                      <Link href="/jobs" className={`${pill} mt-4 min-h-11 border-[1.5px] border-forest text-[15px] text-forest hover:bg-sand hover:text-forest`}>
                        See job details <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  ))}
                </Section>
              )}
            </div>
          )}

          <Section id="contact" label="Contact">
            <div className="mt-4.5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              <div>
                <p className="text-[13px] text-slate">Phone</p>
                {p.contact.phone ? (
                  <>
                    <p className="mt-1.5 text-lg font-semibold">
                      <a href={p.contact.tel!}>{p.contact.phone}</a>
                    </p>
                    {p.contact.whatsapp && (
                      <p className="mt-1 text-sm">
                        <a href={p.contact.whatsapp}>Message on WhatsApp</a>
                      </p>
                    )}
                  </>
                ) : (
                  <p className="mt-1.5 text-[15px] text-slate">Not listed</p>
                )}
              </div>
              <div>
                <p className="text-[13px] text-slate">Email</p>
                {p.contact.email ? (
                  <>
                    <EmailButton user={p.contact.email.user} domain={p.contact.email.domain} label={`Email ${p.name}`} />
                    <p className="mt-1.5 text-[13px] text-slate">Opens your mail app. The address isn&rsquo;t shown on the page.</p>
                  </>
                ) : (
                  <p className="mt-1.5 text-[15px] text-slate">Not listed</p>
                )}
              </div>
              <div>
                <p className="text-[13px] text-slate">Address</p>
                <p className="mt-1.5 text-base leading-normal">{p.address}</p>
              </div>
              <div>
                <p className="text-[13px] text-slate">Hours</p>
                <p className="mt-1.5 text-base leading-normal">{p.hoursLine ?? "Not listed yet"}</p>
              </div>
            </div>
          </Section>

          {p.near.length > 0 && (
            <section aria-labelledby="near-h" className="@container">
              <h2 id="near-h" className="font-serif text-2xl font-semibold">
                Also on {p.floorName.toLowerCase()}
              </h2>
              <ul className="mt-3.5 grid gap-3 @xl:grid-cols-3">
                {p.near.map((n) => (
                  <li key={n.label}>
                    <Link
                      href={n.href}
                      className={`block h-full rounded-2xl px-4 py-3.5 text-forest no-underline hover:border-forest hover:text-forest ${
                        n.kind === "listed"
                          ? "border-[1.5px] border-line-strong bg-white"
                          : n.kind === "vacant"
                            ? "border-[1.5px] border-dashed border-slate bg-white"
                            : "border-[1.5px] border-bronze bg-[repeating-linear-gradient(135deg,var(--color-cream)_0_8px,var(--color-hatch)_8px_10px)]"
                      }`}
                    >
                      <span className="block text-[15px] font-semibold">{n.title}</span>
                      <span className="text-[13px] text-slate">{n.meta}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside aria-label="Location and inquiry" className="flex min-w-0 flex-col gap-5">
          <FindIt p={p} />
          {p.claimed ? (
            <InquiryForm business={p.slug} name={p.name} topics={p.topics} reply={p.reply} />
          ) : (
            <section id="inquire" aria-labelledby="noinq-h" className="scroll-mt-16 rounded-card border-[1.5px] border-dashed border-line-strong bg-white p-5.5">
              <h2 id="noinq-h" className="font-serif text-[22px] font-semibold">
                Messages aren&rsquo;t set up
              </h2>
              <p className="mt-2 text-[15px] leading-normal text-slate">
                This business hasn&rsquo;t claimed its listing, so it can&rsquo;t receive inquiries here yet.
                {p.contact.phone ? " You can still call them." : ""}
              </p>
              <Link href={`/business?claim=${p.slug}`} className={`${pill} mt-3.5 min-h-11 bg-forest text-[15px] text-cream hover:bg-forest-2 hover:text-cream`}>
                Is this your business? Claim it
              </Link>
            </section>
          )}
        </aside>

        {/* Last on the page at every width: after both columns, and after the inquiry form on a phone. */}
        {p.week && (
          <Section id="hours" label="Opening hours" className="col-span-full w-full max-w-[480px]">
            <table className="mt-3.5 w-full border-collapse text-base">
              <caption className="sr-only">Opening hours this week</caption>
              <tbody>
                {p.week.map((w) => (
                  <tr key={w.day} className={w.today ? "bg-sand font-semibold" : "border-t border-line first:border-t-0"}>
                    <th scope="row" className="px-3 py-2.5 text-left font-[inherit]">
                      {w.day}
                    </th>
                    <td className="px-3 py-2.5">{w.hours}</td>
                    <td className="px-3 py-2.5 text-right text-[13px]">{w.today ? (p.status.open ? "Today · open now" : "Today") : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>
        )}
      </div>

      <MobileBar p={p} />
    </div>
  );
}

function Hero({ p }: { p: Profile }) {
  const outline = `${pill} min-h-11 border-[1.5px] border-cream px-4.5 text-[15px] text-cream hover:bg-cream/10 hover:text-cream`;
  return (
    <section aria-labelledby="biz-h" className="dk relative overflow-hidden bg-forest text-cream">
      <Rings className="-right-24 -top-32" />
      <div className="relative mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-12 gap-y-8 px-4 pb-11 pt-7 md:px-8">
        <div className="min-w-0 flex-[3_1_520px]">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap gap-2 text-sm text-mist">
              <li>
                <Link href="/explore" className="text-mist hover:text-white">
                  Explore
                </Link>
              </li>
              <li aria-hidden="true">›</li>
              <li>
                <Link href={p.floorHref} className="text-mist hover:text-white">
                  {p.tower.name}
                </Link>
              </li>
              <li aria-hidden="true">›</li>
              <li>
                <Link href={p.unitHref} className="text-mist hover:text-white">
                  {p.floorName}
                </Link>
              </li>
              <li aria-hidden="true">›</li>
              <li aria-current="page">{p.name}</li>
            </ol>
          </nav>
          <p className="mt-5.5 font-mono text-xs uppercase tracking-[0.14em] text-mustard">
            {p.category} · {p.tower.name} · {p.floorName} · {p.tower.retail ? "" : "Unit "}
            {p.unit}
          </p>
          <div className="mt-2.5 flex items-center gap-4.5">
            <span aria-hidden="true" className={`grid size-16 flex-none place-items-center rounded-[18px] font-serif text-[32px] font-semibold ${p.claimed ? BAND_TILE[p.band] : "bg-cream text-forest"}`}>
              {p.initial}
            </span>
            <h1 id="biz-h" className="font-serif text-[38px] font-semibold leading-[1.05] tracking-[-0.01em] md:text-display">
              {p.name}
            </h1>
          </div>
          {p.tagline && <p className="mt-3.5 max-w-[560px] text-lg leading-normal text-mist">{p.tagline}</p>}

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2.5 text-[15px]">
            <span className="inline-flex flex-wrap items-center gap-2">
              <span aria-hidden="true" className={`size-2.25 rounded-full ${p.status.open ? "bg-mint" : "border-[1.5px] border-mist"}`} />
              <span className="font-semibold">{p.status.label}</span>
              {p.hoursLine && <span className="text-mist">· {p.hoursLine}</span>}
            </span>
            {p.verified && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-mustard px-3 py-1 text-[13px] font-semibold text-forest">
                <Check />
                {p.verified}
              </span>
            )}
            {p.reply && <span className="text-mist">{p.reply}</span>}
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            {p.claimed ? (
              <AskLink topic={p.topics[0]} className={`${pill} bg-orange text-white hover:bg-orange-dark hover:text-white`}>
                {p.primary}
              </AskLink>
            ) : (
              p.contact.tel && (
                <a href={p.contact.tel} className={`${pill} bg-orange text-white hover:bg-orange-dark hover:text-white`}>
                  Call {p.contact.phone}
                </a>
              )
            )}
            {p.claimed && p.contact.tel && (
              <a href={p.contact.tel} className={outline}>
                Call
              </a>
            )}
            {p.contact.whatsapp && (
              <a href={p.contact.whatsapp} className={outline}>
                WhatsApp
              </a>
            )}
            <a href="#find-it" className={outline}>
              How to get there
            </a>
          </div>
        </div>

        <div className="min-w-0 flex-[2_1_300px]">
          {p.photo ? (
            <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-forest-2 bg-forest-2">
              <Image src={p.photo.src} alt={p.photo.alt} fill priority sizes="(min-width: 1024px) 440px, 100vw" className="object-cover" />
            </div>
          ) : (
            <div className="grid aspect-[4/3] place-items-center rounded-card bg-forest-2 p-6 text-center">
              <div>
                <span aria-hidden="true" className="inline-grid size-24 place-items-center rounded-[28px] bg-cream font-serif text-5xl font-semibold text-forest">
                  {p.initial}
                </span>
                <p className="mt-3.5 text-sm text-mist">No photos yet</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Where it is: a crop of the floor plan with the unit and the walk from the lifts. */
function FindIt({ p }: { p: Profile }) {
  return (
    <section id="find-it" aria-labelledby="find-h" className={`${card} scroll-mt-16 p-5`}>
      <p className="font-mono text-xs uppercase tracking-[0.14em] text-slate">Find it</p>
      <h2 id="find-h" className="mt-1.5 font-serif text-[22px] font-semibold">
        {p.tower.name} · {p.floorName} · {p.unit}
      </h2>
      {p.plan && (
        <>
          <svg role="img" aria-label={`Floor plan of ${p.tower.name}, ${p.floorName}, with unit ${p.unit} and the way from the lift lobby`} viewBox="25 75 1265 630" className="mt-3 block h-auto w-full">
            <defs>
              <clipPath id="find-oval">
                <ellipse cx="657.5" cy="390" rx="631" ry="314" />
              </clipPath>
            </defs>
            <g clipPath="url(#find-oval)">
              <rect x="0" y="0" width="1320" height="760" className="fill-unit" />
              {PLAN_UNITS.map((u) => (
                <rect key={u.id} x={u.x1} y={u.y1} width={u.x2 - u.x1} height={u.y2 - u.y1} className="fill-unit stroke-line-strong" strokeWidth="3" />
              ))}
              <path
                fillRule="evenodd"
                className="fill-sand-2"
                d={`M${CORRIDOR.x1} ${CORRIDOR.y1}H${CORRIDOR.x2}V${CORRIDOR.y2}H${CORRIDOR.x1}Z M268 297H1030V483H268Z`}
              />
              {PLAN_AREAS.map((a, i) => (
                <rect key={i} x={a.x1} y={a.y1} width={a.x2 - a.x1} height={a.y2 - a.y1} className={a.kind === "lobby" ? "fill-mustard" : "fill-core stroke-line-strong"} strokeWidth="3" />
              ))}
              {p.plan.segments.map((s, i) => (
                <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} className="stroke-orange" strokeWidth="9" strokeDasharray="20 14" strokeLinecap="round" />
              ))}
              <rect x={p.plan.unit.x1} y={p.plan.unit.y1} width={p.plan.unit.x2 - p.plan.unit.x1} height={p.plan.unit.y2 - p.plan.unit.y1} className="fill-forest stroke-mustard" strokeWidth="10" />
            </g>
            <ellipse cx="657.5" cy="390" rx="631" ry="314" fill="none" className="stroke-forest" strokeWidth="8" />
          </svg>
          <p className="mt-1.5 flex gap-3.5 text-[13px] text-slate">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 bg-forest outline-2 outline-mustard" />
              {p.unit}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 bg-mustard" />
              Lift lobby
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="h-0.75 w-3.5 bg-orange" />
              Your route
            </span>
          </p>
        </>
      )}
      <ol className="mt-3.5 flex flex-col gap-2.5">
        {p.steps.map((s, i) => (
          <li key={i} className="flex gap-2.5 text-sm leading-[1.45]">
            <span aria-hidden="true" className="grid size-5.5 flex-none place-items-center rounded-full bg-forest font-mono text-[11px] text-mustard">
              {i + 1}
            </span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
      <Link href={p.unitHref} className="mt-3.5 inline-block text-[15px] font-semibold">
        Open on the floor plan <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}

/** Phones: the main actions stay in reach at the bottom of the screen. */
function MobileBar({ p }: { p: Profile }) {
  const item = "grid min-h-12 place-items-center whitespace-nowrap rounded-full px-4 text-[15px] font-semibold no-underline";
  const outline = `${item} border-[1.5px] border-cream text-cream hover:text-cream`;
  return (
    <div data-mobile-bar role="region" aria-label={`Contact ${p.name}`} className="dk fixed inset-x-0 bottom-0 z-30 flex gap-2 bg-forest px-3 pb-[max(14px,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-10px_30px_rgb(10_30_25/0.3)] md:hidden">
      {p.claimed && (
        <AskLink topic={p.topics[0]} className={`${item} min-w-0 flex-1 bg-orange text-white hover:text-white`}>
          {p.primary.length > 16 ? "Inquire" : p.primary}
        </AskLink>
      )}
      {p.contact.tel && (
        <a href={p.contact.tel} className={p.claimed ? `${outline} flex-none` : `${item} flex-1 bg-orange text-white hover:text-white`}>
          Call
        </a>
      )}
      {p.contact.whatsapp && (
        <a href={p.contact.whatsapp} className={`${outline} ${p.claimed ? "flex-none" : "flex-1"}`}>
          WhatsApp
        </a>
      )}
    </div>
  );
}
