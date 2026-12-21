"use client";

import { useActionState, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { sendLeasingInquiry, type LeasingState } from "@/app/leasing/actions";
import { checkLeasing, SIZES, SPACE_KINDS, type LeasingErrors, type LeasingField } from "@/lib/leasing";

type Kind = (typeof SPACE_KINDS)[number];
/** A vacant unit the inquiry is about, from the floor page. */
type Unit = { label: string; place: string; area?: number; kind: Kind };

/**
 * A button that opens the leasing inquiry popup. It goes to the Grandthum leasing team,
 * not to a business. Used on the home page's Spaces card and on vacant units in Explore.
 */
export function LeasingInquiry({ className, children, unit }: { className: string; children: ReactNode; unit?: Unit }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // A new key on every close gives the next opening a fresh, empty form.
  const [round, setRound] = useState(0);
  const id = useId();

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} className={`cursor-pointer ${className}`}>
        {children}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-h`}
        onClose={() => setRound((r) => r + 1)}
        onClick={(e) => {
          // A click on the dimmed backdrop lands on the dialog itself: close it.
          if (e.target === dialog.current) dialog.current.close();
        }}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[520px] overflow-y-auto rounded-card bg-white p-0 text-forest shadow-[0_18px_48px_rgb(18_48_42/0.28)] backdrop:bg-forest/55"
      >
        <LeasingForm key={round} id={id} unit={unit} onClose={() => dialog.current?.close()} />
      </dialog>
    </>
  );
}

const ORDER: LeasingField[] = ["name", "phone", "agree"];
const SUMMARY: Record<LeasingField, string> = {
  name: "Enter your name",
  phone: "Enter a 10-digit mobile number",
  agree: "Tick the box to share your details",
};

function LeasingForm({ id, unit, onClose }: { id: string; unit?: Unit; onClose: () => void }) {
  const [state, action, pending] = useActionState<LeasingState, FormData>(sendLeasingInquiry, { status: "idle" });
  const [kind, setKind] = useState<Kind>(unit?.kind ?? "Office");
  const [size, setSize] = useState<string>(SIZES[SIZES.length - 1]);
  const [values, setValues] = useState({ name: "", phone: "", agree: false });
  const [clientErrors, setClientErrors] = useState<LeasingErrors | null>(null);
  const summary = useRef<HTMLDivElement>(null);
  const done = useRef<HTMLButtonElement>(null);

  const errors: LeasingErrors = clientErrors ?? (state.status === "error" ? state.errors : {});
  const errorList = ORDER.filter((f) => errors[f]);
  const fid = (f: string) => `${id}-${f}`;

  useEffect(() => {
    if (state.status === "error") summary.current?.focus();
    if (state.status === "sent") done.current?.focus();
  }, [state]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const found = checkLeasing(values);
    if (Object.keys(found).length) {
      e.preventDefault();
      setClientErrors(found);
      requestAnimationFrame(() => summary.current?.focus());
    } else {
      setClientErrors(null);
    }
  }

  function set<K extends keyof typeof values>(k: K, v: (typeof values)[K]) {
    setValues((s) => ({ ...s, [k]: v }));
    // Clear a field's error as soon as it's fixed.
    if (clientErrors?.[k]) {
      const next = { ...clientErrors };
      delete next[k];
      setClientErrors(next);
    }
  }

  const field = "mt-1.5 block w-full rounded-xl border-[1.5px] bg-white px-3.5 text-base placeholder:text-slate/70";
  const bad = (f: LeasingField) => (errors[f] ? "border-orange shadow-[0_0_0_2px_#F2A27C]" : "border-line-strong");
  const err = (f: LeasingField) =>
    errors[f] ? (
      <p id={`${fid(f)}-error`} className="mt-1.5 text-sm font-semibold text-orange-dark">
        {errors[f]}
      </p>
    ) : null;
  const choice = (on: boolean) =>
    `inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] px-4 text-sm ${
      on ? "border-forest bg-forest font-semibold text-cream" : "border-line-strong bg-white text-forest hover:border-forest"
    }`;

  const header = (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 id={`${id}-h`} className="font-serif text-title-sm font-semibold">
          Leasing inquiry
        </h2>
        <p className="mt-1 text-sm text-slate">
          {unit
            ? `About ${unit.label}, ${unit.place}${unit.area ? ` · ${unit.area.toLocaleString("en-IN")} sq ft` : ""}`
            : "Tell us what you\u2019re looking for. Grandthum\u2019s leasing team calls you back."}
        </p>
      </div>
      <button type="button" onClick={onClose} aria-label="Close" className="-mr-2.5 -mt-1 grid size-11 flex-none cursor-pointer place-items-center rounded-full text-slate hover:bg-sand hover:text-forest">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  );

  if (state.status === "sent") {
    return (
      <div className="px-5 pb-6 pt-4.5 sm:px-6">
        {header}
        <div role="status" className="mt-4 rounded-2xl bg-leaf p-4.5">
          <p className="text-[17px] font-semibold text-success">Inquiry sent</p>
          <p className="mt-1.5 text-[15px] leading-normal">
            Grandthum&rsquo;s leasing team will call you within one working day. Your reference is {state.reference}.
          </p>
        </div>
        <button ref={done} type="button" onClick={onClose} className="mt-4 inline-flex min-h-12 cursor-pointer items-center rounded-full bg-forest px-6 font-semibold text-cream hover:bg-forest-2">
          Done
        </button>
      </div>
    );
  }

  return (
    <form action={action} onSubmit={onSubmit} noValidate className="px-5 pb-5.5 pt-4.5 sm:px-6">
      {header}
      {unit && <input type="hidden" name="unit" value={unit.label} />}

      {errorList.length > 0 && (
        <div ref={summary} tabIndex={-1} role="alert" className="mt-4 rounded-xl border-l-6 border-orange bg-cream px-4 py-3.5">
          <p className="font-semibold">{errorList.length === 1 ? "There is 1 thing to fix" : `There are ${errorList.length} things to fix`}</p>
          <ul className="mt-1.5 list-disc pl-4.5 text-sm leading-relaxed">
            {errorList.map((f) => (
              <li key={f}>
                <a href={`#${fid(f)}`}>{SUMMARY[f]}</a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!unit && (
        <>
          <fieldset className="mt-4">
            <legend className="text-sm font-semibold">Looking for</legend>
            <input type="hidden" name="kind" value={kind} />
            <div className="mt-1.5 flex flex-wrap gap-2">
              {SPACE_KINDS.map((k) => (
                <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={choice(kind === k)}>
                  {k === "Office" ? "An office" : "A shop"}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-3.5">
            <legend className="text-sm font-semibold">Size</legend>
            <input type="hidden" name="size" value={size} />
            <div className="mt-1.5 flex flex-wrap gap-2">
              {SIZES.map((s) => (
                <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)} className={choice(size === s)}>
                  {s}
                </button>
              ))}
            </div>
          </fieldset>
        </>
      )}

      <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor={fid("name")} className="block text-sm font-semibold">
            Your name
          </label>
          <input
            id={fid("name")}
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? `${fid("name")}-error` : undefined}
            className={`${field} ${bad("name")} min-h-12`}
          />
          {err("name")}
        </div>
        <div>
          <label htmlFor={fid("phone")} className="block text-sm font-semibold">
            Mobile number
          </label>
          <input
            id={fid("phone")}
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="10 digits"
            value={values.phone}
            onChange={(e) => set("phone", e.target.value)}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? `${fid("phone")}-error` : undefined}
            className={`${field} ${bad("phone")} min-h-12`}
          />
          {err("phone")}
        </div>
      </div>

      <label htmlFor={fid("company")} className="mt-3.5 block text-sm font-semibold">
        Company <span className="font-normal text-slate">(optional)</span>
      </label>
      <input id={fid("company")} name="company" autoComplete="organization" maxLength={120} className={`${field} min-h-12 border-line-strong`} />

      <label htmlFor={fid("message")} className="mt-3.5 block text-sm font-semibold">
        Anything else <span className="font-normal text-slate">(optional)</span>
      </label>
      <textarea
        id={fid("message")}
        name="message"
        rows={2}
        maxLength={1000}
        placeholder="Like: when you want to move in, or how many people will work there"
        className={`${field} resize-y border-line-strong py-2.5`}
      />

      <label className="mt-3.5 flex cursor-pointer items-start gap-2.5 text-sm leading-snug">
        <input
          id={fid("agree")}
          name="agree"
          type="checkbox"
          checked={values.agree}
          onChange={(e) => set("agree", e.target.checked)}
          aria-invalid={!!errors.agree}
          aria-describedby={errors.agree ? `${fid("agree")}-error` : undefined}
          className="m-0 size-5.5 flex-none accent-forest"
        />
        <span>I agree to share my name and number with Grandthum&rsquo;s leasing team.</span>
      </label>
      {err("agree")}

      <div className="mt-4.5 flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-slate">They&rsquo;ll call within one working day.</span>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 cursor-pointer items-center rounded-full bg-orange px-6 font-semibold text-white hover:bg-orange-dark disabled:cursor-wait disabled:opacity-80"
        >
          {pending ? "Sending\u2026" : "Send inquiry"}
        </button>
      </div>
    </form>
  );
}
