"use client";

import { useActionState, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { sendInquiry, type InquiryState } from "@/app/b/actions";
import { checkInquiry, type InquiryErrors, type InquiryField } from "@/lib/inquiry";

const ASK_EVENT = "gt:ask";

/** A link to the inquiry form that also picks its topic: "Ask about this", "Request a quote". */
export function AskLink({ topic, className, children }: { topic?: string; className?: string; children: ReactNode }) {
  return (
    <a
      href="#inquire"
      className={className}
      onClick={(e) => {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent(ASK_EVENT, { detail: topic }));
      }}
    >
      {children}
    </a>
  );
}

// ---------- Pinned section links ----------

/** Links to the page's sections; the one in view is marked with aria-current. */
export function SectionNav({ sections }: { sections: { id: string; label: string }[] }) {
  const [current, setCurrent] = useState(sections[0]?.id);

  useEffect(() => {
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
        const first = sections.find((s) => seen.get(s.id));
        if (first) setCurrent(first.id);
      },
      { rootMargin: "-72px 0px -55% 0px" },
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [sections]);

  return (
    <nav aria-label="On this page" className="sticky top-0 z-20 border-b border-line bg-white shadow-[0_4px_12px_rgb(18_48_42/0.06)]">
      <ul className="mx-auto flex max-w-[1200px] gap-6 overflow-x-auto px-4 [scrollbar-width:none] md:gap-7 md:px-8">
        {sections.map((s) => {
          const on = s.id === current;
          return (
            <li key={s.id} className="flex-none">
              <a
                href={`#${s.id}`}
                aria-current={on ? "true" : undefined}
                className={`inline-flex min-h-13 items-center text-[15px] no-underline ${
                  on ? "font-semibold text-forest shadow-[inset_0_-3px_0_var(--color-orange)]" : "text-slate hover:text-forest"
                }`}
              >
                {s.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// ---------- Contact helpers ----------

/** The address is put together only when someone asks for it, so it never sits in the page text. */
export function EmailButton({ user, domain, label }: { user: string; domain: string; label: string }) {
  return (
    <button
      type="button"
      onClick={() => (window.location.href = `mailto:${user}@${domain}`)}
      className="mt-1.5 inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-forest px-4.5 text-[15px] font-semibold text-forest hover:bg-sand"
    >
      {label}
    </button>
  );
}

export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        const url = window.location.href.split("#")[0];
        try {
          if (navigator.share) await navigator.share({ title, url });
          else {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
          }
        } catch {
          /* closed the share sheet */
        }
      }}
      className="inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-forest px-4.5 text-[15px] font-semibold text-forest hover:bg-sand"
    >
      <span aria-live="polite">{copied ? "Link copied" : "Share"}</span>
    </button>
  );
}

// ---------- Inquiry form ----------

const WHEN = ["Morning", "Afternoon", "Evening"];
const ORDER: InquiryField[] = ["name", "phone", "message", "agree"];
const FIELD_ID: Record<InquiryField, string> = { name: "inq-name", phone: "inq-phone", message: "inq-message", agree: "inq-agree" };
const SUMMARY_TEXT: Record<InquiryField, string> = {
  name: "Enter your name",
  phone: "Enter a 10-digit mobile number",
  message: "Write a message",
  agree: "Tick the box to share your details",
};

export function InquiryForm({ business, name, topics, reply }: { business: string; name: string; topics: string[]; reply: string | null }) {
  const [state, action, pending] = useActionState<InquiryState, FormData>(sendInquiry, { status: "idle" });
  const [values, setValues] = useState({ name: "", phone: "", message: "", agree: false });
  const [topic, setTopic] = useState(topics[0]);
  const [when, setWhen] = useState(WHEN[0]);
  const [clientErrors, setClientErrors] = useState<InquiryErrors | null>(null);
  const [dismissed, setDismissed] = useState<InquiryState | null>(null);
  const section = useRef<HTMLElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);

  const sent = state.status === "sent" && dismissed !== state ? state : null;
  const errors: InquiryErrors = clientErrors ?? (state.status === "error" && dismissed !== state ? state.errors : {});
  const errorList = ORDER.filter((f) => errors[f]);

  // "Ask about this" and "Request a quote" anywhere on the page land here.
  useEffect(() => {
    const onAsk = (e: Event) => {
      const t = (e as CustomEvent<string | undefined>).detail;
      if (t && topics.includes(t)) setTopic(t);
      section.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      setTimeout(() => nameInput.current?.focus({ preventScroll: true }), 350);
    };
    window.addEventListener(ASK_EVENT, onAsk);
    if (window.location.hash === "#inquire") setTimeout(() => nameInput.current?.focus(), 300);
    return () => window.removeEventListener(ASK_EVENT, onAsk);
  }, [topics]);

  useEffect(() => {
    if (state.status === "error") summary.current?.focus();
  }, [state]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const found = checkInquiry(values);
    if (Object.keys(found).length) {
      e.preventDefault();
      setClientErrors(found);
      requestAnimationFrame(() => summary.current?.focus());
    } else {
      setClientErrors(null);
      setDismissed(null);
    }
  }

  function set<K extends keyof typeof values>(k: K, v: (typeof values)[K]) {
    setValues((s) => ({ ...s, [k]: v }));
    // Clear a field's error as soon as it's fixed.
    if (clientErrors?.[k as InquiryField]) {
      const next = { ...clientErrors };
      delete next[k as InquiryField];
      setClientErrors(next);
    }
  }

  const field =
    "mt-1.5 block w-full rounded-xl border-[1.5px] bg-white px-3.5 py-2.5 text-base text-forest placeholder:text-slate";
  const bad = (f: InquiryField) => (errors[f] ? "border-[#F2A27C] shadow-[0_0_0_2px_#F2A27C]" : "border-white");
  const err = (f: InquiryField) =>
    errors[f] ? (
      <p id={`${FIELD_ID[f]}-error`} className="mt-1.5 text-sm text-[#F7C3A8]">
        {errors[f]}
      </p>
    ) : null;

  return (
    <section ref={section} id="inquire" aria-labelledby="inq-h" className="dk scroll-mt-16 rounded-card bg-forest p-6 text-cream">
      <p className="font-mono text-xs uppercase tracking-[0.14em] text-mustard">Inquiry</p>
      <h2 id="inq-h" className="mt-1.5 font-serif text-[26px] font-semibold leading-tight">
        Ask {name}
      </h2>

      {sent ? (
        <div role="status" className="mt-4 rounded-2xl bg-success p-4.5">
          <p className="text-[17px] font-semibold">Inquiry sent</p>
          <p className="mt-1.5 text-[15px] leading-normal">
            {name} will reply by call or WhatsApp.{reply ? ` They ${reply.replace("Usually replies", "usually reply")}.` : ""} Your reference is {sent.reference}.
          </p>
          <button
            type="button"
            onClick={() => {
              setDismissed(state);
              setValues({ name: "", phone: "", message: "", agree: false });
            }}
            className="mt-3 inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-cream px-4.5 font-semibold"
          >
            Send another
          </button>
        </div>
      ) : (
        <>
          <p className="mt-1.5 text-sm leading-normal text-mist">
            {reply ? `${reply}, by call or WhatsApp.` : "They\u2019ll reply by call or WhatsApp."} Every field is required.
          </p>
          <form action={action} onSubmit={onSubmit} noValidate>
            <input type="hidden" name="business" value={business} />
            {errorList.length > 0 && (
              <div ref={summary} tabIndex={-1} role="alert" className="mt-3.5 rounded-xl border-l-6 border-orange bg-cream px-4 py-3.5 text-forest">
                <p className="font-semibold">{errorList.length === 1 ? "There is 1 thing to fix" : `There are ${errorList.length} things to fix`}</p>
                <ul className="mt-1.5 list-disc pl-4.5 text-sm leading-relaxed">
                  {errorList.map((f) => (
                    <li key={f}>
                      <a href={`#${FIELD_ID[f]}`}>{SUMMARY_TEXT[f]}</a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <label htmlFor="inq-name" className="mt-4 block text-sm font-semibold">
              Your name
            </label>
            <input
              ref={nameInput}
              id="inq-name"
              name="name"
              autoComplete="name"
              value={values.name}
              onChange={(e) => set("name", e.target.value)}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "inq-name-error" : undefined}
              className={`${field} ${bad("name")}`}
            />
            {err("name")}

            <label htmlFor="inq-phone" className="mt-3.5 block text-sm font-semibold">
              Mobile number
            </label>
            <p id="inq-phone-hint" className="mt-0.5 text-[13px] text-mist">
              10 digits. They&rsquo;ll reply by call or WhatsApp.
            </p>
            <input
              id="inq-phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              value={values.phone}
              onChange={(e) => set("phone", e.target.value)}
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? "inq-phone-hint inq-phone-error" : "inq-phone-hint"}
              className={`${field} ${bad("phone")}`}
            />
            {err("phone")}

            <TopicSelect topics={topics} value={topic} onChange={setTopic} />

            <fieldset className="mt-3.5">
              <legend className="text-sm font-semibold">Best time to reach you</legend>
              <input type="hidden" name="when" value={when} />
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                {WHEN.map((w) => (
                  <button
                    key={w}
                    type="button"
                    aria-pressed={w === when}
                    onClick={() => setWhen(w)}
                    className={`min-h-11 cursor-pointer rounded-xl border-[1.5px] text-[15px] ${
                      w === when ? "border-mustard bg-mustard font-semibold text-forest" : "border-sage text-cream hover:border-mist"
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </fieldset>

            <label htmlFor="inq-message" className="mt-3.5 block text-sm font-semibold">
              Message
            </label>
            <textarea
              id="inq-message"
              name="message"
              rows={4}
              maxLength={1000}
              value={values.message}
              onChange={(e) => set("message", e.target.value)}
              aria-invalid={!!errors.message}
              aria-describedby={errors.message ? "inq-message-error" : undefined}
              className={`${field} ${bad("message")} resize-y`}
            />
            {err("message")}

            <label className="mt-3.5 flex cursor-pointer items-start gap-2.5 text-sm leading-snug">
              <input
                id="inq-agree"
                name="agree"
                type="checkbox"
                checked={values.agree}
                onChange={(e) => set("agree", e.target.checked)}
                aria-invalid={!!errors.agree}
                aria-describedby={errors.agree ? "inq-agree-error" : undefined}
                className="m-0 size-5.5 flex-none accent-mustard"
              />
              <span>I agree to share my name, number and message with {name}.</span>
            </label>
            {err("agree")}

            <button
              type="submit"
              disabled={pending}
              className="mt-4.5 inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-orange px-5.5 font-semibold text-white hover:bg-orange-dark disabled:cursor-wait disabled:opacity-80"
            >
              {pending ? "Sending…" : "Send inquiry"}
            </button>
          </form>
        </>
      )}
    </section>
  );
}

/** The topic dropdown, in the site's listbox style (see TowerSelect). */
function TopicSelect({ topics, value, onChange }: { topics: string[]; value: string; onChange: (t: string) => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  function show() {
    setActive(Math.max(0, topics.indexOf(value)));
    setOpen(true);
  }
  function choose(i: number) {
    onChange(topics[i]);
    setOpen(false);
    button.current?.focus();
  }
  function onListKey(e: KeyboardEvent) {
    const moves: Record<string, number> = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: topics.length - 1 };
    if (e.key in moves) {
      e.preventDefault();
      setActive(Math.min(topics.length - 1, Math.max(0, moves[e.key])));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(active);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      button.current?.focus();
    } else if (e.key === "Tab") setOpen(false);
  }

  return (
    <div ref={root} className="relative mt-3.5">
      <input type="hidden" name="topic" value={value} />
      <p id={`${id}-label`} className="text-sm font-semibold">
        Topic
      </p>
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            show();
          }
        }}
        className="mt-1.5 flex min-h-12 w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl bg-white px-3.5 py-2.5 text-left text-base text-forest"
      >
        <span id={`${id}-value`}>{value}</span>
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className={`flex-none transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={`${id}-label`}
          aria-activedescendant={`${id}-${active}`}
          onKeyDown={onListKey}
          className="absolute inset-x-0 top-full z-30 mt-1.5 rounded-2xl border border-line bg-white p-1.5 text-forest shadow-[0_16px_40px_rgb(0_0_0/0.3)] focus:outline-none"
        >
          {topics.map((t, i) => (
            <li
              key={t}
              id={`${id}-${i}`}
              role="option"
              aria-selected={t === value}
              onPointerEnter={() => setActive(i)}
              onClick={() => choose(i)}
              className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 text-[15px] ${i === active ? "bg-sand" : ""} ${t === value ? "font-semibold" : ""}`}
            >
              {t}
              {t === value && (
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-orange)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m5 12 5 5 9-10" />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
