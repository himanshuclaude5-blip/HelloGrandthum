"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { claimBusiness, signIn, type ClaimState, type SignInState } from "@/app/business/actions";
import { checkClaim, checkPhone, checkSignIn, maskPhone, PROOF_KINDS, type ClaimErrors, type ClaimField, type SignInErrors } from "@/lib/business-forms";
import type { ClaimItem } from "@/lib/data";
import { BAND_TILE } from "@/components/ui";

type Tab = "signin" | "register";
const TABS: { id: Tab; label: string; hash: string }[] = [
  { id: "signin", label: "Sign in", hash: "#sign-in" },
  { id: "register", label: "Register your business", hash: "#register" },
];

const field =
  "block w-full min-h-14 rounded-2xl border-[1.5px] bg-white px-4 text-lg text-forest placeholder:text-slate/70";
const ok = "border-line-strong";
const bad = "border-orange shadow-[0_0_0_2px_#F2A27C]";
const errText = "mt-2 text-sm font-semibold text-orange-dark";
const goBtn =
  "mt-4.5 inline-flex min-h-14 w-full cursor-pointer items-center justify-center rounded-full bg-orange px-6 text-[17px] font-semibold text-white hover:bg-orange-dark disabled:cursor-wait disabled:opacity-80";
const linkBtn = "cursor-pointer font-semibold text-orange underline underline-offset-3 hover:text-orange-dark";

/** The sign in / register card at the top of /business. #sign-in and #register pick the tab. */
export function AccessCard({ claimList }: { claimList: ClaimItem[] }) {
  const [tab, setTab] = useState<Tab>("signin");
  const [claim, setClaim] = useState<string | null>(null);
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ signin: null, register: null });

  useEffect(() => {
    // The URL picks the tab: #sign-in, #register, or ?claim=<slug> from a profile's
    // "Is this your business? Claim it" link, which opens the claim form.
    const fromUrl = () => {
      const slug = new URLSearchParams(window.location.search).get("claim");
      const claimable = slug && claimList.some((b) => b.slug === slug) ? slug : null;
      const byHash = TABS.find((x) => x.hash === window.location.hash);
      const t = byHash ?? (claimable ? TABS[1] : undefined);
      if (!t) return;
      setClaim(byHash ? null : claimable);
      setTab(t.id);
      // #sign-in and #register aren't elements, so bring the card into view by hand.
      if (window.location.hash) document.getElementById("access")?.scrollIntoView({ block: "start" });
    };
    fromUrl();
    window.addEventListener("hashchange", fromUrl);
    return () => window.removeEventListener("hashchange", fromUrl);
  }, [claimList]);

  function onTabKey(e: KeyboardEvent) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const next = tab === "signin" ? "register" : "signin";
    setTab(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div id="access" className="scroll-mt-6 overflow-hidden rounded-[28px] bg-white text-forest shadow-[0_24px_60px_rgb(0_0_0/0.35)]">
      <div role="tablist" aria-label="Sign in or register" className="grid grid-cols-2 gap-1.5 bg-sand p-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls="access-panel"
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            onKeyDown={onTabKey}
            className={`min-h-13 cursor-pointer rounded-[22px] px-3 text-[15px] sm:text-base ${
              tab === t.id ? "bg-white font-semibold text-forest shadow-[0_2px_8px_rgb(18_48_42/0.12)]" : "text-slate hover:text-forest"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id="access-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="px-5 pb-8 pt-7 sm:px-8.5">
        {tab === "signin" ? <SignIn onRegister={() => setTab("register")} /> : <Register claimList={claimList} initial={claim} onSignIn={() => setTab("signin")} />}
      </div>
    </div>
  );
}

/**
 * "List your business" on the home page: the same register steps as /business, in a popup.
 * Sign in from inside it goes to the sign-in card on /business.
 */
export function ListBusinessButton({ claimList, className, children }: { claimList: ClaimItem[]; className: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // A new key on every close gives the next opening a fresh search.
  const [round, setRound] = useState(0);
  const router = useRouter();

  function open() {
    dialog.current?.showModal();
    dialog.current?.querySelector<HTMLInputElement>("#rg-q")?.focus();
  }

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={open} className={`cursor-pointer ${className}`}>
        {children}
      </button>
      <dialog
        ref={dialog}
        aria-label="Register your business"
        onClose={() => setRound((r) => r + 1)}
        onClick={(e) => {
          // A click on the dimmed backdrop lands on the dialog itself: close it.
          if (e.target === dialog.current) dialog.current.close();
        }}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[520px] overflow-y-auto rounded-card bg-white p-0 text-forest shadow-[0_18px_48px_rgb(18_48_42/0.28)] backdrop:bg-forest/55"
      >
        <div className="relative px-5 pb-7 pt-6 sm:px-7 [&_h2]:pr-10">
          <Register
            key={round}
            claimList={claimList}
            initial={null}
            onSignIn={() => {
              dialog.current?.close();
              router.push("/business#sign-in");
            }}
          />
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Close"
            className="absolute right-3 top-4 grid size-11 cursor-pointer place-items-center rounded-full text-slate hover:bg-sand hover:text-forest sm:right-4"
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      </dialog>
    </>
  );
}

function Heading({ children, focusKey }: { children: ReactNode; focusKey?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  useEffect(() => {
    // Move focus to the new step's heading, but not when the card first appears.
    if (first.current) {
      first.current = false;
      return;
    }
    ref.current?.focus();
  }, [focusKey]);
  return (
    <h2 ref={ref} tabIndex={-1} className="font-serif text-title font-semibold focus:outline-none">
      {children}
    </h2>
  );
}

// ---------- Sign in ----------

function SignIn({ onRegister }: { onRegister: () => void }) {
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [shown, setShown] = useState<SignInErrors>({});
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, { status: "idle" });
  const [seen, setSeen] = useState(state);
  if (state !== seen) {
    setSeen(state);
    if (state.status === "error") {
      setShown(state.errors);
      if (state.errors.phone) setStep("phone");
    }
  }

  function sendCode(e: FormEvent) {
    e.preventDefault();
    const errors = checkPhone(phone);
    setShown(errors);
    if (!errors.phone) {
      setCode("");
      setStep("code");
    }
  }

  function submitCode(e: FormEvent) {
    const errors = checkSignIn(phone, code);
    if (Object.keys(errors).length) {
      e.preventDefault();
      setShown(errors);
    }
  }

  if (step === "phone") {
    return (
      <form onSubmit={sendCode} noValidate>
        <Heading focusKey="phone">Welcome back</Heading>
        <p className="mt-1.5 text-base leading-normal text-slate">Use the mobile number you joined with. We&rsquo;ll send you a 6-digit code.</p>
        <label htmlFor="si-phone" className="mt-5.5 block text-[15px] font-semibold">
          Mobile number
        </label>
        <div className="mt-2 flex gap-2">
          <span aria-hidden="true" className="grid min-h-14 flex-none place-items-center rounded-2xl bg-sand px-4 text-lg font-semibold">
            +91
          </span>
          <input
            id="si-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="98100 24510"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            aria-invalid={!!shown.phone}
            aria-describedby={shown.phone ? "si-phone-error" : undefined}
            className={`${field} ${shown.phone ? bad : ok}`}
          />
        </div>
        {shown.phone && (
          <p id="si-phone-error" className={errText}>
            {shown.phone}
          </p>
        )}
        <button type="submit" className={goBtn}>
          Send code
        </button>
        <p className="mt-3.5 rounded-xl bg-sand px-3.5 py-2.5 text-[13px] leading-normal text-slate">
          Preview: sign-in isn&rsquo;t connected yet, so no message is sent. Any 10-digit number and any 6 digits open the sample members&rsquo; area.
        </p>
        <div className="mt-5.5 grid gap-2 border-t border-line pt-4.5 text-[15px]">
          <p>
            New here?{" "}
            <button type="button" onClick={onRegister} className={linkBtn}>
              Register your business
            </button>
          </p>
          <p className="text-slate">Work for a member business? Ask the owner to invite you.</p>
        </div>
      </form>
    );
  }

  return (
    <form action={action} onSubmit={submitCode} noValidate>
      <input type="hidden" name="phone" value={phone} />
      <Heading focusKey="code">Enter your code</Heading>
      <p className="mt-1.5 text-base leading-normal text-slate">
        We sent it to <strong className="text-forest">+91 {maskPhone(phone)}</strong>.{" "}
        <button
          type="button"
          onClick={() => {
            setShown({});
            setStep("phone");
          }}
          className={linkBtn}
        >
          Change number
        </button>
      </p>
      <label htmlFor="si-code" className="mt-5.5 block text-[15px] font-semibold">
        6-digit code
      </label>
      <input
        id="si-code"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={7}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        aria-invalid={!!shown.code}
        aria-describedby={shown.code ? "si-code-error" : undefined}
        className={`${field} ${shown.code ? bad : ok} mt-2 font-mono text-2xl tracking-[0.4em]`}
      />
      {shown.code && (
        <p id="si-code-error" className={errText}>
          {shown.code}
        </p>
      )}
      <button type="submit" disabled={pending} className={goBtn}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="mt-3.5 text-center text-sm text-slate">Didn&rsquo;t get it? Check the number, then send a new code.</p>
    </form>
  );
}

// ---------- Register ----------

const CLAIM_FIELD_ID: Record<ClaimField, string> = { name: "rg-name", phone: "rg-phone", proof: "rg-proof" };
const CLAIM_SUMMARY: Record<ClaimField, string> = { name: "Enter your name", phone: "Enter your mobile number", proof: "Attach your document" };

function Register({ claimList, initial, onSignIn }: { claimList: ClaimItem[]; initial: string | null; onSignIn: () => void }) {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<ClaimItem | null>(() => claimList.find((b) => b.slug === initial) ?? null);
  const [state, action, pending] = useActionState<ClaimState, FormData>(claimBusiness, { status: "idle" });
  const [dismissed, setDismissed] = useState<ClaimState | null>(null);

  if (state.status === "sent" && state !== dismissed) {
    return (
      <div role="status">
        <Heading focusKey="sent">
          <span className="inline-flex items-center gap-2.5">
            <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="3" strokeLinecap="round">
              <path d="m5 12 5 5 9-10" />
            </svg>
            Sent for checking
          </span>
        </Heading>
        <p className="mt-2.5 text-base leading-relaxed">
          We&rsquo;ll check that {state.business} is in {state.unit} within 2 working days and message you on WhatsApp. Then you can sign in with +91 {state.phone}.
        </p>
        <ol className="mt-4.5 list-decimal pl-5 text-[15px] leading-loose text-slate">
          <li className="font-semibold text-forest">Details sent</li>
          <li>We check your document</li>
          <li>You sign in and invite your team</li>
        </ol>
        <button
          type="button"
          onClick={() => {
            setDismissed(state);
            setPicked(null);
            setQ("");
          }}
          className={`${linkBtn} mt-4 text-[15px]`}
        >
          Register another business
        </button>
      </div>
    );
  }

  if (picked?.member) {
    return (
      <div>
        <button type="button" onClick={() => setPicked(null)} className="cursor-pointer text-[15px] text-slate underline underline-offset-3 hover:text-forest">
          ← Back to search
        </button>
        <div className="mt-3.5">
          <Heading focusKey="taken">{picked.name} is already a member</Heading>
        </div>
        <p className="mt-2 text-base leading-relaxed text-slate">
          Its owner has signed it up. If you work there, ask them to invite you from Your business. If you think this is wrong, tell us and we&rsquo;ll look into it.
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button type="button" onClick={onSignIn} className="inline-flex min-h-12 cursor-pointer items-center rounded-full bg-orange px-5.5 font-semibold text-white hover:bg-orange-dark">
            I&rsquo;m the owner: sign in
          </button>
          <a href={`/report?listing=${picked.slug}`} className="inline-flex min-h-12 items-center rounded-full border-[1.5px] border-forest px-5.5 font-semibold text-forest no-underline hover:bg-sand">
            Report a problem
          </a>
        </div>
      </div>
    );
  }

  if (picked) {
    return <ClaimForm key={picked.slug} picked={picked} state={state} action={action} pending={pending} onBack={() => setPicked(null)} />;
  }

  const query = q.trim().toLowerCase();
  const found = query ? claimList.filter((b) => `${b.name} ${b.meta}`.toLowerCase().includes(query)) : [];
  return (
    <div>
      <Heading focusKey="find">Register your business</Heading>
      <p className="mt-1.5 text-base leading-normal text-slate">Most businesses in the building are already in the directory. Find yours to claim it.</p>
      <label htmlFor="rg-q" className="mt-5.5 block text-[15px] font-semibold">
        Business name or unit
      </label>
      <input
        id="rg-q"
        type="search"
        autoComplete="organization"
        placeholder="Like Northline, or B-412"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-describedby="rg-q-count"
        className={`${field} ${ok} mt-2`}
      />
      <p id="rg-q-count" aria-live="polite" className="mt-3.5 text-[13px] text-slate">
        {!query
          ? "Start typing to see matches"
          : found.length
            ? `${found.length} ${found.length === 1 ? "match" : "matches"}`
            : `No match for \u201c${q.trim()}\u201d. Check the spelling, or add your business.`}
      </p>
      {found.length > 0 && (
        <ul className="mt-1.5 grid gap-2">
          {found.slice(0, 6).map((b) => (
            <li key={b.slug}>
              <button
                type="button"
                onClick={() => setPicked(b)}
                className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] border-line-strong bg-white px-3.5 py-2.5 text-left hover:border-forest"
              >
                <span aria-hidden="true" className={`grid size-10 flex-none place-items-center rounded-xl font-serif text-xl font-semibold ${BAND_TILE[b.band]}`}>
                  {b.initial}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold">{b.name}</span>
                  <span className="block text-[13px] text-slate">{b.meta}</span>
                </span>
                <span className={`flex-none rounded-full px-3 py-1.5 text-[13px] font-semibold ${b.member ? "bg-sand text-slate" : "bg-orange text-white"}`}>
                  {b.member ? "Already a member" : "Claim"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4.5 grid gap-2 border-t border-line pt-4 text-[15px]">
        <p>
          Not listed?{" "}
          <a href="/list" className="font-semibold">
            Add your business
          </a>
        </p>
        <p>
          Already a member?{" "}
          <button type="button" onClick={onSignIn} className={linkBtn}>
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}

function ClaimForm({
  picked,
  state,
  action,
  pending,
  onBack,
}: {
  picked: ClaimItem;
  state: ClaimState;
  action: (form: FormData) => void;
  pending: boolean;
  onBack: () => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [proofKind, setProofKind] = useState<string>(PROOF_KINDS[0]);
  const [file, setFile] = useState<File | null>(null);
  const [shown, setShown] = useState<ClaimErrors>({});
  const [seen, setSeen] = useState(state);
  const summary = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  if (state !== seen) {
    setSeen(state);
    if (state.status === "error") {
      setShown(state.errors);
      setFile(null); // the form reset after the server answered, which empties the file input
    }
  }
  const list = (Object.keys(CLAIM_FIELD_ID) as ClaimField[]).filter((f) => shown[f]);

  useEffect(() => {
    if (list.length || shown.business) summary.current?.focus();
  }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps

  function onSubmit(e: FormEvent) {
    const errors = checkClaim({ name, phone, file: file ? { size: file.size, type: file.type } : null });
    if (Object.keys(errors).length) {
      e.preventDefault();
      setShown(errors);
    }
  }

  const desc = (f: ClaimField, hint?: string) => [hint, shown[f] ? `${CLAIM_FIELD_ID[f]}-error` : null].filter(Boolean).join(" ") || undefined;
  const sizeText = file ? `${(file.size / 1024 / 1024).toFixed(file.size > 1024 * 1024 ? 1 : 2)} MB` : "";

  return (
    <form action={action} onSubmit={onSubmit} noValidate>
      <input type="hidden" name="business" value={picked.slug} />
      <button type="button" onClick={onBack} className="cursor-pointer text-[15px] text-slate underline underline-offset-3 hover:text-forest">
        ← Back to search
      </button>
      <div className="mt-3.5 flex items-center gap-3 rounded-2xl bg-sand px-3.5 py-3">
        <span aria-hidden="true" className={`grid size-10 flex-none place-items-center rounded-xl font-serif text-xl font-semibold ${BAND_TILE[picked.band]}`}>
          {picked.initial}
        </span>
        <div>
          <Heading focusKey="claim">
            <span className="block font-sans text-base font-semibold">Claim {picked.name}</span>
          </Heading>
          <p className="text-[13px] text-slate">{picked.meta}</p>
        </div>
      </div>

      {(list.length > 0 || shown.business) && (
        <div ref={summary} tabIndex={-1} role="alert" className="mt-4 rounded-xl border-l-6 border-orange bg-peach px-4 py-3 text-orange-dark focus:outline-none">
          {shown.business ? (
            <p className="font-semibold">{shown.business}</p>
          ) : (
            <>
              <p className="font-semibold">{list.length === 1 ? "There is 1 thing to fix" : `There are ${list.length} things to fix`}</p>
              <ul className="mt-1 list-disc pl-4.5 text-sm leading-relaxed">
                {list.map((f) => (
                  <li key={f}>
                    <a href={`#${CLAIM_FIELD_ID[f]}`} className="text-orange-dark">
                      {CLAIM_SUMMARY[f]}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      <label htmlFor="rg-name" className="mt-4.5 block text-sm font-semibold">
        Your name
      </label>
      <input
        id="rg-name"
        name="name"
        autoComplete="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        aria-invalid={!!shown.name}
        aria-describedby={desc("name")}
        className={`${field} ${shown.name ? bad : ok} mt-1.5 min-h-12 text-base`}
      />
      {shown.name && (
        <p id="rg-name-error" className={errText}>
          {shown.name}
        </p>
      )}

      <label htmlFor="rg-phone" className="mt-3.5 block text-sm font-semibold">
        Mobile number
      </label>
      <p id="rg-phone-hint" className="mt-0.5 text-[13px] text-slate">
        You&rsquo;ll sign in with this number.
      </p>
      <input
        id="rg-phone"
        name="phone"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        aria-invalid={!!shown.phone}
        aria-describedby={desc("phone", "rg-phone-hint")}
        className={`${field} ${shown.phone ? bad : ok} mt-1.5 min-h-12 text-base`}
      />
      {shown.phone && (
        <p id="rg-phone-error" className={errText}>
          {shown.phone}
        </p>
      )}

      <fieldset className="mt-3.5">
        <legend className="text-sm font-semibold">Proof you&rsquo;re in {picked.unit}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {PROOF_KINDS.map((k) => (
            <label
              key={k}
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] px-4 text-sm has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest ${
                proofKind === k ? "border-forest bg-forest font-semibold text-cream" : "border-line-strong bg-white text-forest"
              }`}
            >
              <input type="radio" name="proofKind" value={k} checked={proofKind === k} onChange={() => setProofKind(k)} className="sr-only" />
              {k}
            </label>
          ))}
        </div>
      </fieldset>

      <input
        ref={fileInput}
        id="rg-proof"
        name="proof"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        aria-invalid={!!shown.proof}
        aria-describedby={desc("proof", "rg-proof-hint")}
        className="sr-only"
      />
      <label
        htmlFor="rg-proof"
        className={`mt-2.5 flex min-h-13 cursor-pointer items-center justify-center gap-2.5 rounded-2xl border-[1.5px] px-4 text-[15px] font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest ${
          file ? "border-success bg-leaf text-success" : shown.proof ? "border-dashed border-orange bg-white text-orange-dark" : "border-dashed border-bronze bg-white text-forest"
        }`}
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
        </svg>
        <span className="min-w-0 truncate">{file ? `${file.name} · ${sizeText} · Change` : `Attach your ${proofKind.toLowerCase()}`}</span>
      </label>
      {shown.proof && (
        <p id="rg-proof-error" className={errText}>
          {shown.proof}
        </p>
      )}
      <p id="rg-proof-hint" className="mt-2 text-[13px] text-slate">
        A photo or PDF up to 4 MB that shows {picked.unit}. We check it within 2 working days, then delete it.
      </p>

      <button type="submit" disabled={pending} className={goBtn}>
        {pending ? "Sending…" : "Send for checking"}
      </button>
    </form>
  );
}
