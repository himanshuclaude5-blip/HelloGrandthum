"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { saveProfile, type ProfileState } from "@/app/business/(members)/your-business/actions";
import { BAND_TILE } from "@/components/ui";
import type { ProfileDraft } from "@/lib/data";
import { checkProfile, DAYS, LIMITS, PRIMARY_BUTTONS, SERVICE_SLOTS, type DayKey, type ProfileErrors, type ProfileValues } from "@/lib/profile-edit";

const input = "mt-1.5 block min-h-12 w-full rounded-xl border-[1.5px] border-line-strong bg-white px-3.5 text-base placeholder:text-slate/70 aria-[invalid=true]:border-orange-dark";
const card = "rounded-card border-[1.5px] border-line-strong bg-white px-6 py-5.5";

function initial(d: ProfileDraft): ProfileValues {
  return {
    tagline: d.tagline,
    about: d.about,
    phone: d.phone,
    whatsapp: d.whatsapp,
    email: d.email,
    primary: d.primary,
    hours: Object.fromEntries(
      DAYS.map(([k]) => {
        const span = d.hours[k]?.[0];
        return [k, span ? { open: true, from: span[0], to: span[1] } : { open: false, from: "10:00", to: "19:00" }];
      }),
    ) as ProfileValues["hours"],
    services: Array.from({ length: SERVICE_SLOTS }, (_, i) => d.services[i] ?? { title: "", body: "" }),
  };
}

/** Error keys in the order the fields appear, for the summary and for focus. */
const ORDER = ["form", "tagline", "about", "phone", "email", ...DAYS.map(([d]) => `hours-${d}`), ...Array.from({ length: SERVICE_SLOTS }, (_, i) => `service-${i}`), "primary"];
const target = (k: string) => (k.startsWith("hours-") ? `from-${k.slice(6)}` : k.startsWith("service-") ? `s-title-${k.slice(8)}` : k);

export function ProfileForm({ draft }: { draft: ProfileDraft }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(saveProfile, { status: "idle" });
  const [v, setV] = useState<ProfileValues>(() => initial(draft));
  const [clientErrors, setClientErrors] = useState<ProfileErrors | null>(null);
  // The save result that was showing when the user last edited: a later save clears "unsaved".
  const [editedAt, setEditedAt] = useState<ProfileState | null>(null);
  const dirty = editedAt !== null && (state.status !== "saved" || editedAt === state);
  const [formKey, setFormKey] = useState(0);
  const summary = useRef<HTMLDivElement>(null);
  const saved = useRef<HTMLParagraphElement>(null);

  const errors: ProfileErrors = clientErrors ?? (state.status === "error" ? state.errors : {});
  const list = ORDER.filter((k) => errors[k]);

  useEffect(() => {
    if (state.status === "error") summary.current?.focus();
    if (state.status === "saved") saved.current?.focus();
  }, [state]);

  function update(next: Partial<ProfileValues>) {
    setV((s) => ({ ...s, ...next }));
    setEditedAt(state);
    if (clientErrors) setClientErrors(null);
  }
  const setDay = (d: DayKey, h: Partial<ProfileValues["hours"][DayKey]>) => update({ hours: { ...v.hours, [d]: { ...v.hours[d], ...h } } });
  const setService = (i: number, s: Partial<ProfileValues["services"][number]>) => update({ services: v.services.map((x, j) => (j === i ? { ...x, ...s } : x)) });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const found = checkProfile(v);
    if (Object.keys(found).length) {
      e.preventDefault();
      setClientErrors(found);
      requestAnimationFrame(() => summary.current?.focus());
    } else setClientErrors(null);
  }

  function reset() {
    setV(initial(draft));
    setClientErrors(null);
    setEditedAt(null);
    setFormKey((k) => k + 1);
  }

  const err = (k: string) =>
    errors[k] ? (
      <p id={`${k}-err`} className="mt-1.5 text-sm font-semibold text-orange-dark">
        {errors[k]}
      </p>
    ) : null;
  const a11y = (k: string, hint?: string) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": [errors[k] && `${k}-err`, hint].filter(Boolean).join(" ") || undefined,
  });

  return (
    <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <form key={formKey} action={action} onSubmit={onSubmit} noValidate className="grid min-w-0 gap-5">
        <div>
          <h2 className="font-serif text-title font-semibold">Edit your profile</h2>
          <p className="mt-1 text-[15px] text-slate">What visitors see on your public page. Changes show as soon as you save.</p>
        </div>

        {list.length > 0 && (
          <div ref={summary} tabIndex={-1} role="alert" aria-labelledby="pe-sum-h" className="rounded-card border-[1.5px] border-orange-dark bg-peach px-5 py-4 outline-none focus-visible:ring-2 focus-visible:ring-forest">
            <h3 id="pe-sum-h" className="font-semibold text-orange-dark">
              {list.length === 1 ? "1 thing to fix" : `${list.length} things to fix`} before you save
            </h3>
            <ul className="mt-1.5 list-disc pl-5 text-[15px]">
              {list.map((k) => (
                <li key={k}>
                  {k === "form" ? errors[k] : <a href={`#${target(k)}`}>{errors[k]}</a>}
                </li>
              ))}
            </ul>
          </div>
        )}
        {state.status === "saved" && !dirty && (
          <p ref={saved} tabIndex={-1} role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-card bg-leaf px-5 py-4 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-forest">
            <strong className="text-success">Changes saved at {state.at}.</strong>
            <Link href={`/b/${draft.slug}`} className="font-semibold">
              See your public page <span aria-hidden="true">→</span>
            </Link>
          </p>
        )}

        <Section id="pe-name" title="Name and place">
          <dl className="grid gap-x-6 gap-y-3 text-[15px] sm:grid-cols-3">
            {[
              ["Name", draft.name],
              ["Category", draft.category],
              ["Unit", draft.place],
            ].map(([k, val]) => (
              <div key={k}>
                <dt className="text-[13px] text-slate">{k}</dt>
                <dd className="mt-0.5 font-semibold">{val}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3.5 rounded-xl bg-sand px-4 py-3 text-sm leading-relaxed">
            {draft.verifiedOn ? `Grandthum checked these in ${draft.verifiedOn}. ` : ""}To change them, contact the management office so your listing stays verified.
          </p>
        </Section>

        <Section id="pe-about" title="About your business">
          <Counted label="Tagline" id="tagline" value={v.tagline} max={LIMITS.tagline} hint="One line under your name, in search results and on your page.">
            <input id="tagline" name="tagline" value={v.tagline} onChange={(e) => update({ tagline: e.target.value })} className={input} {...a11y("tagline", "tagline-hint tagline-count")} />
          </Counted>
          {err("tagline")}
          <div className="mt-4.5">
            <Counted label="About" optional id="about" value={v.about} max={LIMITS.about} hint="Who you are, who you work with and what makes you different.">
              <textarea id="about" name="about" rows={5} value={v.about} onChange={(e) => update({ about: e.target.value })} className={`${input} py-3 leading-relaxed`} {...a11y("about", "about-hint about-count")} />
            </Counted>
            {err("about")}
          </div>
        </Section>

        <Section id="pe-contact" title="Contact">
          <div className="grid gap-4.5 sm:grid-cols-2">
            <div>
              <label htmlFor="phone" className="block text-[15px] font-semibold">
                Mobile number
              </label>
              <div className="flex">
                <span aria-hidden="true" className="mt-1.5 inline-flex min-h-12 items-center rounded-l-xl border-[1.5px] border-r-0 border-line-strong bg-sand px-3 text-base">
                  +91
                </span>
                <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel-national" value={v.phone} onChange={(e) => update({ phone: e.target.value })} className={`${input} rounded-l-none`} {...a11y("phone")} />
              </div>
              {err("phone")}
            </div>
            <div>
              <label htmlFor="email" className="block text-[15px] font-semibold">
                Email <span className="font-normal text-slate">(optional)</span>
              </label>
              <input id="email" name="email" type="email" autoComplete="email" value={v.email} onChange={(e) => update({ email: e.target.value })} className={input} {...a11y("email")} />
              {err("email")}
            </div>
          </div>
          <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
            <input type="checkbox" name="whatsapp" checked={v.whatsapp} onChange={(e) => update({ whatsapp: e.target.checked })} className="size-5 flex-none accent-forest" />
            Customers can message this number on WhatsApp
          </label>
        </Section>

        <Section id="pe-hours" title="Opening hours" note="Your page works out Open now from these, in India time.">
          <ul className="grid">
            {DAYS.map(([d, name]) => {
              const h = v.hours[d];
              const k = `hours-${d}`;
              return (
                <li key={d} className="border-t border-line py-2.5 first:border-t-0">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <label className="flex min-h-11 w-36 flex-none cursor-pointer items-center gap-3 text-[15px] font-semibold">
                      <input type="checkbox" name={`open-${d}`} checked={h.open} onChange={(e) => setDay(d, { open: e.target.checked })} className="size-5 flex-none accent-forest" />
                      {name}
                    </label>
                    {h.open ? (
                      <div className="flex items-center gap-2 text-[15px]">
                        <label htmlFor={`from-${d}`} className="sr-only">
                          {name} opens at
                        </label>
                        <input id={`from-${d}`} name={`from-${d}`} type="time" value={h.from} onChange={(e) => setDay(d, { from: e.target.value })} className={`${input} mt-0 w-auto`} {...a11y(k)} />
                        <span aria-hidden="true">to</span>
                        <label htmlFor={`to-${d}`} className="sr-only">
                          {name} closes at
                        </label>
                        <input id={`to-${d}`} name={`to-${d}`} type="time" value={h.to} onChange={(e) => setDay(d, { to: e.target.value })} className={`${input} mt-0 w-auto`} {...a11y(k)} />
                      </div>
                    ) : (
                      <span className="text-[15px] text-slate">Closed</span>
                    )}
                  </div>
                  {err(k)}
                </li>
              );
            })}
          </ul>
        </Section>

        <Section id="pe-services" title="Services" note={`Up to ${SERVICE_SLOTS}. They show on your page and as topics in the inquiry form.`}>
          <ol className="grid gap-4">
            {v.services.map((s, i) => (
              <li key={i} className="rounded-xl border-[1.5px] border-line px-4 py-3.5">
                <label htmlFor={`s-title-${i}`} className="block text-[15px] font-semibold">
                  Service {i + 1} <span className="font-normal text-slate">(optional)</span>
                </label>
                <input id={`s-title-${i}`} name={`s-title-${i}`} value={s.title} placeholder="Name, like Turnkey office fit-out" onChange={(e) => setService(i, { title: e.target.value })} className={input} {...a11y(`service-${i}`)} />
                <label htmlFor={`s-body-${i}`} className="sr-only">
                  Service {i + 1} description
                </label>
                <input id={`s-body-${i}`} name={`s-body-${i}`} value={s.body} placeholder="One line on what it includes" onChange={(e) => setService(i, { body: e.target.value })} className={`${input} mt-2`} {...a11y(`service-${i}`)} />
                {err(`service-${i}`)}
              </li>
            ))}
          </ol>
        </Section>

        <Section id="pe-primary" title="Main button on your page">
          <fieldset aria-describedby={errors.primary ? "primary-err" : undefined}>
            <legend className="sr-only">What visitors are asked to do</legend>
            <div className="flex flex-wrap gap-2.5">
              {PRIMARY_BUTTONS.map((b, i) => (
                <label key={b} className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border-[1.5px] border-line-strong px-4 text-[15px] has-checked:border-forest has-checked:bg-forest has-checked:text-cream has-focus-visible:ring-2 has-focus-visible:ring-forest has-focus-visible:ring-offset-2">
                  <input type="radio" id={i === 0 ? "primary" : undefined} name="primary" value={b} checked={v.primary === b} onChange={() => update({ primary: b })} className="sr-only" />
                  {b}
                </label>
              ))}
            </div>
            {err("primary")}
          </fieldset>
        </Section>

        <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-t-[1.5px] border-line-strong bg-cream/95 px-4 py-3.5 backdrop-blur md:mx-0 md:rounded-card md:border-[1.5px] md:px-5">
          <button type="submit" disabled={pending} className="inline-flex min-h-12 cursor-pointer items-center rounded-full bg-orange px-6 font-semibold text-white hover:bg-orange-dark disabled:cursor-wait disabled:opacity-80">
            {pending ? "Saving\u2026" : "Save changes"}
          </button>
          <button type="button" onClick={reset} disabled={!dirty} className="inline-flex min-h-12 cursor-pointer items-center rounded-full border-[1.5px] border-line-strong px-5 text-[15px] font-semibold text-forest hover:border-forest disabled:cursor-default disabled:opacity-50">
            Undo changes
          </button>
          <span aria-live="polite" className="text-sm text-slate">
            {dirty ? "You have unsaved changes" : ""}
          </span>
        </div>
      </form>

      <aside className="grid gap-5 lg:sticky lg:top-6">
        <section aria-labelledby="pv-h" className={card}>
          <h2 id="pv-h" className="text-[13px] font-semibold uppercase tracking-[0.12em] text-slate">
            Preview
          </h2>
          <div className="mt-3.5 flex items-center gap-3">
            <span aria-hidden="true" className={`grid size-12 flex-none place-items-center rounded-2xl font-serif text-2xl font-semibold ${BAND_TILE[draft.band]}`}>
              {draft.initial}
            </span>
            <div className="min-w-0">
              <p className="font-serif text-xl font-semibold leading-tight">{draft.name}</p>
              <p className="text-[13px] text-slate">
                {draft.category} · {draft.place}
              </p>
            </div>
          </div>
          <p className="mt-3 text-[15px] leading-relaxed">{v.tagline.trim() || <span className="text-slate">Your tagline shows here.</span>}</p>
          {v.services.some((s) => s.title.trim()) && (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {v.services
                .filter((s) => s.title.trim())
                .map((s, i) => (
                  <li key={i} className="rounded-full bg-sand px-2.5 py-1 text-[13px]">
                    {s.title}
                  </li>
                ))}
            </ul>
          )}
          <p aria-hidden="true" className="mt-4 rounded-full bg-orange py-2.5 text-center text-[15px] font-semibold text-white">
            {v.primary}
          </p>
          <p className="mt-2 text-center text-[13px] text-slate">
            +91 {v.phone || "\u2014"}
            {v.whatsapp ? " · WhatsApp" : ""}
          </p>
        </section>
        <p className="px-1 text-[13px] leading-relaxed text-slate">Photos are changed through the management office until photo uploads are ready.</p>
      </aside>
    </div>
  );
}

function Section({ id, title, note, children }: { id: string; title: string; note?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-h`} className={card}>
      <h3 id={`${id}-h`} className="font-serif text-title-sm font-semibold">
        {title}
      </h3>
      {note && <p className="mt-0.5 text-sm text-slate">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Counted({ label, id, value, max, hint, optional, children }: { label: string; id: string; value: string; max: number; hint: string; optional?: boolean; children: ReactNode }) {
  const left = max - value.length;
  return (
    <>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[15px] font-semibold">
          {label} {optional && <span className="font-normal text-slate">(optional)</span>}
        </label>
        <span id={`${id}-count`} className={`text-[13px] tabular-nums ${left < 0 ? "font-semibold text-orange-dark" : "text-slate"}`}>
          {left < 0 ? `${-left} over` : `${left} left`}
        </span>
      </div>
      <p id={`${id}-hint`} className="mt-0.5 text-sm text-slate">
        {hint}
      </p>
      {children}
    </>
  );
}
