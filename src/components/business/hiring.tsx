"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent, type Ref } from "react";
import type { HiringData, MemberBusiness } from "@/lib/data";
import { JOB_TYPE_LABEL, type JobTypeKey } from "@/lib/labels";
import { BAND_TILE } from "@/components/ui";

const TYPE_TAG: Record<JobTypeKey, string> = {
  full_time: "bg-sky text-navy",
  part_time: "bg-butter text-ochre",
  internship: "bg-leaf text-success",
};
const AREAS = ["Tower 1", "Tower 2", "Tower 3", "Retail"] as const;

const chip = (on: boolean) =>
  `inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] px-4 text-[15px] ${
    on ? "border-forest bg-forest font-semibold text-cream" : "border-line-strong bg-white text-forest hover:border-forest"
  }`;

/** Openings, candidates passed to you, and the form to pass one on. */
export function Hiring({ d, me }: { d: HiringData; me: MemberBusiness }) {
  const [type, setType] = useState<JobTypeKey | "all">("all");
  const [area, setArea] = useState<string>("all");
  const [to, setTo] = useState<string>("any");
  const form = useRef<HTMLElement>(null);

  const shown = d.jobs.filter((j) => (type === "all" || j.type === type) && (area === "all" || j.area === area));

  function referTo(slug: string) {
    setTo(slug);
    form.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => document.getElementById("rf-name")?.focus({ preventScroll: true }), 300);
  }

  return (
    <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <section aria-labelledby="op-h" className="min-w-0">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="op-h" className="font-serif text-[30px] font-semibold leading-tight">
            Openings
          </h2>
          <span aria-live="polite" className="text-sm text-slate">
            {shown.length} {shown.length === 1 ? "opening" : "openings"}
          </span>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-7 gap-y-3">
          <div role="group" aria-label="Type of work" className="flex flex-wrap gap-2">
            {(["all", "full_time", "part_time", "internship"] as const).map((t) => (
              <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)} className={chip(type === t)}>
                {t === "all" ? "All" : JOB_TYPE_LABEL[t]}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Building" className="flex flex-wrap gap-2">
            {["all", ...AREAS].map((a) => (
              <button key={a} type="button" aria-pressed={area === a} onClick={() => setArea(a)} className={chip(area === a)}>
                {a === "all" ? "All buildings" : a}
              </button>
            ))}
          </div>
        </div>

        {shown.length === 0 ? (
          <p className="mt-4.5 rounded-card border-[1.5px] border-dashed border-line-strong px-6 py-8 text-center text-[15px]">
            No openings match.{" "}
            <button
              type="button"
              onClick={() => {
                setType("all");
                setArea("all");
              }}
              className="cursor-pointer font-semibold text-orange underline underline-offset-3"
            >
              Show all openings
            </button>
          </p>
        ) : (
          <ul className="mt-4.5 grid gap-3.5">
            {shown.map((j) => (
              <li
                key={j.id}
                className={`rounded-card border-[1.5px] px-5 py-5.5 sm:px-6 ${j.mine ? "border-mustard bg-[color-mix(in_srgb,var(--color-mustard)_8%,white)]" : "border-line-strong bg-white shadow-[0_6px_18px_rgb(18_48_42/0.08)]"}`}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span aria-hidden="true" className={`grid size-10 flex-none place-items-center rounded-xl font-serif text-xl font-semibold ${BAND_TILE[j.by.band]}`}>
                    {j.by.initial}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold">{j.by.name}</p>
                    <p className="text-[13px] text-slate">
                      {j.by.place}
                      {j.posted ? ` · ${j.posted}` : ""}
                    </p>
                  </div>
                  {j.mine && <span className="rounded-full bg-mustard px-2.5 py-1 text-xs font-semibold text-forest">Your opening</span>}
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${TYPE_TAG[j.type]}`}>{JOB_TYPE_LABEL[j.type]}</span>
                </div>
                <p className="mt-3.5 font-serif text-[22px] font-semibold leading-snug">{j.title}</p>
                <div className="mt-2.5 flex flex-wrap gap-x-4.5 gap-y-1 text-sm">
                  <span className="font-semibold">{j.pay}</span>
                  <span className="text-slate">{j.hours || j.pattern}</span>
                  <span className="text-slate">Apply by {j.applyBy}</span>
                  <span className="text-slate">{j.isPublic ? "Also on the public Jobs page" : "Members only"}</span>
                </div>
                <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                  {j.mine ? (
                    <>
                      <Link href={`/business/your-business/applicants#${j.id}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-orange px-4.5 text-sm font-semibold text-white no-underline hover:bg-orange-dark hover:text-white">
                        {j.applicants === 0 ? "No applicants yet" : `See ${j.applicants} ${j.applicants === 1 ? "applicant" : "applicants"}`} <span aria-hidden="true">→</span>
                      </Link>
                      <span className="inline-flex min-h-10 items-center rounded-full border-[1.5px] border-line-strong px-4 text-sm text-slate" aria-disabled="true">
                        Editing comes with the owner dashboard
                      </span>
                      {j.referrals > 0 && <span className="text-sm font-semibold">{j.referrals} candidates passed on</span>}
                    </>
                  ) : (
                    <button type="button" onClick={() => referTo(j.by.slug)} className="inline-flex min-h-10 cursor-pointer items-center rounded-full border-[1.5px] border-forest px-4 text-sm font-semibold hover:bg-sand">
                      Refer someone
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <aside className="grid gap-5">
        <PassedToYou passed={d.passed} />
        <ReferForm ref={form} to={to} setTo={setTo} businesses={d.businesses} me={me} />
      </aside>
    </div>
  );
}

function PassedToYou({ passed }: { passed: HiringData["passed"] }) {
  const [state, setState] = useState<Record<string, "open" | "contact" | "passed">>({});
  return (
    <section aria-labelledby="pt-h" className="rounded-card border-[1.5px] border-forest bg-white px-6 py-5.5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="pt-h" className="font-serif text-title-sm font-semibold">
          Passed to you
        </h2>
        {passed.length > 0 && <span className="rounded-full bg-orange px-2.5 py-0.5 text-xs font-semibold text-white">{passed.length} new</span>}
      </div>
      {passed.length === 0 ? (
        <p className="mt-3 text-[15px] text-slate">When a neighbour passes a candidate to you, they&rsquo;ll appear here.</p>
      ) : (
        passed.map((c) => {
          const s = state[c.id] ?? "open";
          return (
            <div key={c.id} className="mt-3.5 border-t border-line pt-3.5">
              <p className="text-[17px] font-semibold">{c.name}</p>
              <p className="text-sm text-slate">For: {c.forRole}</p>
              <figure className="mt-3 rounded-[14px] bg-sand px-3.5 py-3">
                <blockquote className="text-sm leading-normal">&ldquo;{c.note}&rdquo;</blockquote>
                <figcaption className="mt-1.5 text-[13px] text-slate">
                  {c.from.name} · {c.from.unit} · {c.on}
                </figcaption>
              </figure>
              <p className="mt-2.5 flex items-center gap-1.5 text-[13px] font-semibold text-success">
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="m5 12 5 5 9-10" /></svg>
                {c.name} agreed to share these details
              </p>
              {s === "open" && (
                <div className="mt-3.5 flex flex-wrap gap-2.5">
                  <button type="button" onClick={() => setState({ ...state, [c.id]: "contact" })} className="inline-flex min-h-10 cursor-pointer items-center rounded-full bg-orange px-4 text-sm font-semibold text-white hover:bg-orange-dark">
                    See contact details
                  </button>
                  <button type="button" onClick={() => setState({ ...state, [c.id]: "passed" })} className="inline-flex min-h-10 cursor-pointer items-center rounded-full border-[1.5px] border-forest px-4 text-sm font-semibold hover:bg-sand">
                    Not right now
                  </button>
                </div>
              )}
              {s === "contact" && (
                <p role="status" className="mt-3.5 text-sm leading-normal">
                  <strong>Mobile:</strong> <a href={`tel:+91${c.phone.replace(/\s/g, "")}`}>{c.phone}</a>
                  <br />
                  <span className="text-slate">{c.from.name} will see that you got in touch.</span>
                </p>
              )}
              {s === "passed" && (
                <p role="status" className="mt-3.5 text-sm">
                  Done. {c.from.name} won&rsquo;t be told why.{" "}
                  <button type="button" onClick={() => setState({ ...state, [c.id]: "open" })} className="cursor-pointer font-semibold text-orange underline underline-offset-3">
                    Undo
                  </button>
                </p>
              )}
            </div>
          );
        })
      )}
    </section>
  );
}

function ReferForm({
  ref,
  to,
  setTo,
  businesses,
  me,
}: {
  ref: Ref<HTMLElement>;
  to: string;
  setTo: (s: string) => void;
  businesses: HiringData["businesses"];
  me: MemberBusiness;
}) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(false);
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState<{ name: string; to: string } | null>(null);
  const summary = useRef<HTMLDivElement>(null);

  const nameErr = tried && !name.trim();
  const consentErr = tried && !consent;
  const n = Number(nameErr) + Number(consentErr);
  const toName = to === "any" ? null : businesses.find((b) => b.slug === to)?.name ?? null;

  function send(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !consent) {
      setTried(true);
      setTimeout(() => summary.current?.focus());
      return;
    }
    // TODO when the database is connected: save the referral, notify the business, and
    // keep the candidate's details only as long as the candidate agreed to.
    setSent({ name: name.trim(), to: toName ?? "the hiring board" });
  }

  const field = (bad: boolean) => `mt-1.5 block min-h-12 w-full rounded-xl border-[1.5px] bg-white px-3.5 text-base text-forest ${bad ? "border-orange shadow-[0_0_0_2px_#F2A27C]" : "border-white"}`;

  return (
    <section ref={ref} id="refer" aria-labelledby="rf-h" className="dk scroll-mt-6 rounded-card bg-forest px-6 py-6 text-cream">
      <h2 id="rf-h" className="font-serif text-2xl font-semibold">
        Pass on a candidate
      </h2>
      <p className="mt-1.5 text-sm leading-normal text-mist">Interviewed someone good you can&rsquo;t hire? Send them to a neighbour who can.</p>
      {sent ? (
        <div role="status" className="mt-4 rounded-2xl bg-success p-4.5">
          <p className="text-[17px] font-semibold">Sent</p>
          <p className="mt-1.5 text-[15px] leading-normal">
            {sent.name} has been passed to {sent.to}. We&rsquo;ll tell you if they get in touch.
          </p>
          <button
            type="button"
            onClick={() => {
              setSent(null);
              setName("");
              setRole("");
              setNote("");
              setConsent(false);
              setTried(false);
              setTo("any");
            }}
            className="mt-3 inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-cream px-4.5 font-semibold"
          >
            Pass on someone else
          </button>
        </div>
      ) : (
        <form onSubmit={send} noValidate>
          {n > 0 && (
            <div ref={summary} tabIndex={-1} role="alert" className="mt-4 rounded-xl border-l-6 border-orange bg-cream px-4 py-3 text-forest focus:outline-none">
              <p className="font-semibold">{n === 1 ? "There is 1 thing to fix" : "There are 2 things to fix"}</p>
              <ul className="mt-1 list-disc pl-4.5 text-sm leading-relaxed">
                {nameErr && <li><a href="#rf-name">Enter the candidate&rsquo;s name</a></li>}
                {consentErr && <li><a href="#rf-consent">Confirm the candidate agreed</a></li>}
              </ul>
            </div>
          )}

          <label htmlFor="rf-to" className="mt-4 block text-sm font-semibold">
            Send to
          </label>
          <select id="rf-to" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1.5 block min-h-12 w-full cursor-pointer rounded-xl border-[1.5px] border-white bg-white px-3 text-base text-forest">
            <option value="any">Any business with a matching opening</option>
            {businesses.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>

          <label htmlFor="rf-name" className="mt-3.5 block text-sm font-semibold">
            Candidate&rsquo;s name
          </label>
          <input id="rf-name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={nameErr} aria-describedby={nameErr ? "rf-name-error" : undefined} className={field(nameErr)} />
          {nameErr && <p id="rf-name-error" className="mt-1.5 text-sm text-[#F7C3A8]">Enter the candidate&rsquo;s name.</p>}

          <label htmlFor="rf-role" className="mt-3.5 block text-sm font-semibold">
            Role they&rsquo;d suit <span className="font-normal text-mist">(optional)</span>
          </label>
          <input id="rf-role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Like: front desk, accounts" className={`${field(false)} placeholder:text-slate/70`} />

          <label htmlFor="rf-note" className="mt-3.5 block text-sm font-semibold">
            Why they&rsquo;d be good <span className="font-normal text-mist">(optional)</span>
          </label>
          <textarea id="rf-note" rows={3} maxLength={600} value={note} onChange={(e) => setNote(e.target.value)} className={`${field(false)} resize-y py-2.5`} />

          <label className={`mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border-[1.5px] p-3 text-sm leading-snug ${consentErr ? "border-[#F2A27C]" : "border-forest-2"}`}>
            <input
              id="rf-consent"
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              aria-invalid={consentErr}
              aria-describedby={consentErr ? "rf-consent-error" : undefined}
              className="m-0 size-5.5 flex-none accent-mustard"
            />
            <span>The candidate agreed that I can share their name and contact details with {toName ?? "this business"}.</span>
          </label>
          {consentErr && <p id="rf-consent-error" className="mt-1.5 text-sm text-[#F7C3A8]">Ask the candidate first. We only pass on people who have agreed.</p>}

          <p className="mt-3 text-[13px] text-mist">Sent from {me.name}. CVs can be attached once uploads are connected.</p>
          <button type="submit" className="mt-4 inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-orange px-5.5 font-semibold text-white hover:bg-orange-dark">
            Send
          </button>
        </form>
      )}
      <p className="mt-4 text-[13px] text-mist">
        Looking for public openings? See <Link href="/#jobs" className="text-mustard">Jobs@Grandthum</Link>.
      </p>
    </section>
  );
}
