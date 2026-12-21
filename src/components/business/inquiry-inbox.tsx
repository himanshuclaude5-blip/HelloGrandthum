"use client";

import { useState } from "react";
import type { InquiryInbox as Inbox } from "@/lib/data";

const FILTERS = [
  ["all", "All"],
  ["new", "New"],
  ["replied", "Replied"],
] as const;
type Filter = (typeof FILTERS)[number][0];

const digits = (phone: string) => phone.replace(/\D/g, "");

/**
 * Everything sent to the business from its profile, newest first.
 * TODO when the database is connected: store Mark as replied, and the reply time it feeds.
 */
export function InquiryInbox({ inbox }: { inbox: Inbox }) {
  const [replied, setReplied] = useState(() => new Set(inbox.items.filter((q) => q.replied).map((q) => q.id)));
  const [filter, setFilter] = useState<Filter>("all");
  const [status, setStatus] = useState("");

  const count = { all: inbox.items.length, new: inbox.items.length - replied.size, replied: replied.size };
  const shown = inbox.items.filter((q) => filter === "all" || (filter === "replied") === replied.has(q.id));

  function toggle(id: string, name: string) {
    const next = new Set(replied);
    if (next.has(id)) {
      next.delete(id);
      setStatus(`${name}'s inquiry is marked as new.`);
    } else {
      next.add(id);
      setStatus(`${name}'s inquiry is marked as replied.`);
    }
    setReplied(next);
  }

  return (
    <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section aria-labelledby="ib-h" className="min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="ib-h" className="font-serif text-title font-semibold">
              Inquiries
            </h2>
            <p className="mt-1 text-[15px] text-slate">Sent to you from your public page. Each one also reaches you on WhatsApp.</p>
          </div>
          <div role="group" aria-label="Show" className="flex gap-2">
            {FILTERS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] border-line-strong bg-white px-4 text-sm text-forest hover:border-forest aria-pressed:border-forest aria-pressed:bg-forest aria-pressed:text-cream"
              >
                {label} <span className="tabular-nums opacity-80">{count[key]}</span>
              </button>
            ))}
          </div>
        </div>

        <p role="status" className="sr-only">
          {status}
        </p>

        {shown.length === 0 ? (
          <p className="mt-5 rounded-card border-[1.5px] border-dashed border-line-strong bg-white px-6 py-8 text-center text-[15px]">
            {filter === "new" ? "You're all caught up. New inquiries show here first." : filter === "replied" ? "Nothing marked as replied yet." : "No inquiries yet. They'll appear here and on WhatsApp."}
          </p>
        ) : (
          <ul className="mt-5 grid gap-4">
            {shown.map((q) => {
              const done = replied.has(q.id);
              const first = q.name.split(" ")[0];
              return (
                <li key={q.id} className={`rounded-card border-[1.5px] bg-white px-6 py-5 ${done ? "border-line" : "border-forest"}`}>
                  <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                    <div className="min-w-0">
                      <h3 className="flex flex-wrap items-center gap-2 text-[17px] font-semibold">
                        {!done && <span className="rounded-full bg-orange px-2 py-0.5 text-xs font-semibold text-white">New</span>}
                        {q.name}
                      </h3>
                      <p className="mt-1 text-[13px] text-slate">
                        {q.company && <>{q.company} · </>}
                        <span className="rounded-full bg-sand px-2 py-0.5 text-forest">{q.topic}</span> · {q.ago} · prefers {q.prefers === "Call" ? "a call" : q.prefers}
                      </p>
                    </div>
                    {done && <span className="text-sm font-semibold text-success">Replied</span>}
                  </div>
                  <p className="mt-3 max-w-[64ch] text-[15px] leading-relaxed">{q.message}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <a
                      href={`https://wa.me/91${digits(q.phone)}`}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex min-h-11 items-center rounded-full px-4.5 text-sm font-semibold no-underline ${q.prefers === "WhatsApp" && !done ? "bg-orange text-white hover:bg-orange-dark hover:text-white" : "border-[1.5px] border-line-strong text-forest hover:border-forest hover:text-forest"}`}
                    >
                      WhatsApp<span className="sr-only"> {first} (opens WhatsApp)</span>
                    </a>
                    <a
                      href={`tel:+91${digits(q.phone)}`}
                      className={`inline-flex min-h-11 items-center rounded-full px-4.5 text-sm font-semibold no-underline ${q.prefers === "Call" && !done ? "bg-orange text-white hover:bg-orange-dark hover:text-white" : "border-[1.5px] border-line-strong text-forest hover:border-forest hover:text-forest"}`}
                    >
                      Call {q.phone}
                    </a>
                    {q.email && (
                      <a
                        href={`mailto:${q.email}?subject=${encodeURIComponent(`Your inquiry: ${q.topic}`)}`}
                        className={`inline-flex min-h-11 items-center rounded-full px-4.5 text-sm font-semibold no-underline ${q.prefers === "Email" && !done ? "bg-orange text-white hover:bg-orange-dark hover:text-white" : "border-[1.5px] border-line-strong text-forest hover:border-forest hover:text-forest"}`}
                      >
                        Email<span className="sr-only"> {first}</span>
                      </a>
                    )}
                    <button type="button" onClick={() => toggle(q.id, first)} className="ml-auto inline-flex min-h-11 cursor-pointer items-center px-2 text-sm font-semibold text-orange underline underline-offset-3 hover:text-orange-dark">
                      {done ? "Mark as new" : "Mark as replied"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <aside className="grid gap-5">
        <section aria-labelledby="rt-h" className="dk rounded-card bg-forest px-6 py-5.5 text-cream">
          <h2 id="rt-h" className="font-serif text-title-sm font-semibold">
            Your reply time
          </h2>
          <p className="mt-2 font-serif text-[40px] font-semibold leading-none">
            {inbox.replyHours} <span className="text-xl">hours</span>
          </p>
          <p className="mt-2 text-sm leading-relaxed text-mist">On average. Your profile shows this, so a quick reply helps you get picked.</p>
        </section>
        <section aria-labelledby="tp-h" className="rounded-card border-[1.5px] border-line-strong bg-white px-6 py-5.5">
          <h2 id="tp-h" className="font-serif text-title-sm font-semibold">
            Good to know
          </h2>
          <ul className="mt-2.5 grid gap-2.5 text-[15px] leading-relaxed">
            <li>The orange button is how the person asked to be contacted.</li>
            <li>Mark an inquiry as replied once you&rsquo;ve answered, so New only shows what&rsquo;s left.</li>
            <li>Topics come from your services. Change them in Profile.</li>
          </ul>
        </section>
      </aside>
    </div>
  );
}
