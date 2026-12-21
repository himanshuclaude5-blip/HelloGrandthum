"use client";

import { useState } from "react";
import type { BookingsData } from "@/lib/data";

type Booking = { room: string; day: number; start: number; hours: number };

const hourLabel = (h: number) => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? "am" : "pm"}`;
const span = (start: number, hours: number) => `${hourLabel(start)} to ${hourLabel(start + hours)}`;

/** Pick a room, a day and a start time; bookings are kept on this page until the database is connected. */
export function Bookings({ d }: { d: BookingsData }) {
  const { rules } = d;
  const hours = Array.from({ length: rules.lastHour - rules.firstHour }, (_, i) => rules.firstHour + i);
  const [room, setRoom] = useState(0);
  const [day, setDay] = useState(0);
  const [start, setStart] = useState<number | null>(null);
  const [len, setLen] = useState(1);
  const [remind, setRemind] = useState(true);
  const [mine, setMine] = useState<Booking[]>(d.mine);
  const [done, setDone] = useState<Booking | null>(null);
  const [removed, setRemoved] = useState<Booking | null>(null);

  const r = d.rooms[room];
  const taken = d.taken[room][day] as Record<string, string>;
  const mineAt = (h: number, rid = r.id, dd = day) => mine.some((b) => b.room === rid && b.day === dd && h >= b.start && h < b.start + b.hours);
  const past = (h: number, dd = day) => dd === 0 && h + 1 <= d.nowHour;

  let clash = "";
  if (start !== null) {
    for (let k = 0; k < len; k++) {
      const h = start + k;
      if (h >= rules.lastHour) {
        clash = `The room closes at ${hourLabel(rules.lastHour)}. Pick a shorter time or start earlier.`;
        break;
      }
      if (taken[h]) {
        clash = `That runs into a booking at ${hourLabel(h)}. Pick a shorter time or another slot.`;
        break;
      }
      if (mineAt(h)) {
        clash = `You already have this room at ${hourLabel(h)}.`;
        break;
      }
    }
  }
  const weekLeft = Math.max(0, rules.perWeek - mine.length);
  if (!clash && start !== null && weekLeft === 0) clash = `You\u2019ve used this week\u2019s ${rules.perWeek} bookings. Cancel one to book another.`;
  const ready = start !== null && !clash;

  const freeHours = (ri: number) => {
    const t = d.taken[ri][day] as Record<string, string>;
    return hours.filter((h) => !t[h] && !past(h) && !mineAt(h, d.rooms[ri].id)).length;
  };

  function book() {
    if (!ready || start === null) return;
    // TODO when the database is connected: save the booking (checking the clash again on the
    // server, inside a transaction) and schedule the WhatsApp reminder.
    const b = { room: r.id, day, start, hours: len };
    setMine([...mine, b]);
    setDone(b);
    setRemoved(null);
  }

  const card = (on: boolean) =>
    `rounded-[20px] border-[1.5px] px-5 py-4.5 text-left cursor-pointer ${on ? "border-forest bg-forest text-cream shadow-[0_10px_24px_rgb(18_48_42/0.22)]" : "border-line-strong bg-white text-forest hover:border-forest"}`;

  return (
    <>
      <section aria-labelledby="rm-h" className="mt-7">
        <h2 id="rm-h" className="font-mono text-xs uppercase tracking-[0.14em] text-slate">
          1 · Pick a space
        </h2>
        <div role="group" aria-labelledby="rm-h" className="mt-3 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {d.rooms.map((x, i) => {
            const on = i === room;
            return (
              <button
                key={x.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setRoom(i);
                  setStart(null);
                  setDone(null);
                }}
                className={card(on)}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="font-serif text-xl font-semibold">{x.name}</span>
                  <span aria-hidden="true" className={`size-3.5 flex-none rounded-full ${on ? "bg-mustard" : "border-2 border-line-strong"}`} />
                </span>
                <span className="mt-1 block text-sm opacity-85">{x.where}</span>
                <span className="mt-3 flex flex-wrap gap-1.5">
                  {[x.seats, x.kit].map((t) => (
                    <span key={t} className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${on ? "bg-forest-2 text-cream" : "bg-sand text-forest"}`}>
                      {t}
                    </span>
                  ))}
                </span>
                <span className="mt-3 block text-[13px] font-semibold">
                  {freeHours(i)} free hours {day === 0 ? "today" : `on ${d.days[day].brief}`}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-labelledby="tm-h" className="rounded-card border-[1.5px] border-line-strong bg-white px-5 py-6 sm:px-6.5">
          <h2 id="tm-h" className="font-mono text-xs uppercase tracking-[0.14em] text-slate">
            2 · Pick a day and a start time
          </h2>
          <div role="group" aria-label="Day" className="mt-3.5 grid grid-cols-7 gap-1.5 sm:gap-2">
            {d.days.map((x, i) => (
              <button
                key={x.long}
                type="button"
                aria-pressed={i === day}
                aria-label={x.long}
                onClick={() => {
                  setDay(i);
                  setStart(null);
                  setDone(null);
                }}
                className={`min-h-15 cursor-pointer rounded-[14px] border-[1.5px] ${i === day ? "border-forest bg-forest text-cream" : "border-line-strong bg-white hover:border-forest"}`}
              >
                <span className="block text-[11px] font-semibold tracking-wide sm:text-xs">{x.short}</span>
                <span className="block font-serif text-xl font-semibold leading-tight sm:text-[22px]">{x.num}</span>
              </button>
            ))}
          </div>

          <div aria-hidden="true" className="mt-5.5 flex flex-wrap gap-4.5 text-[13px]">
            <span className="inline-flex items-center gap-1.5"><span className="size-4 rounded-[5px] border-[1.5px] border-line-strong bg-white" />Free</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-4 rounded-[5px] border-[1.5px] border-line-strong bg-[repeating-linear-gradient(135deg,var(--color-line)_0_4px,var(--color-sand)_4px_8px)]" />Booked</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-4 rounded-[5px] bg-mustard" />Yours</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-4 rounded-[5px] bg-orange" />Selected</span>
          </div>

          <ul aria-label={`${r.name}, ${d.days[day].long}`} className="mt-3.5 grid gap-1.5">
            {hours.map((h) => {
              const b = taken[h];
              const m = mineAt(h);
              const p = past(h);
              const sel = start !== null && !clash && h >= start && h < start + len;
              const first = start === h;
              let label = "Free";
              let cls = "border-line-strong bg-white text-slate hover:border-forest cursor-pointer";
              if (p) {
                label = "Past";
                cls = "border-dashed border-line-strong bg-cream text-slate cursor-not-allowed";
              } else if (m) {
                label = "Your booking";
                cls = "border-mustard bg-mustard font-semibold text-forest cursor-default";
              } else if (b) {
                label = `Booked · ${b}`;
                cls = "border-line-strong bg-[repeating-linear-gradient(135deg,var(--color-line)_0_6px,var(--color-sand)_6px_12px)] text-slate cursor-not-allowed";
              } else if (sel) {
                label = first ? `Your new booking · ${span(start!, len)}` : "";
                cls = "border-orange bg-orange font-semibold text-white cursor-pointer";
              } else if (first && clash) {
                label = "Starts here";
                cls = "border-2 border-orange bg-white font-semibold text-orange-dark cursor-pointer";
              }
              return (
                <li key={h} className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[76px_minmax(0,1fr)]">
                  <span className="font-mono text-[13px] text-slate">{hourLabel(h)}</span>
                  <button
                    type="button"
                    disabled={!!(b || m || p)}
                    aria-pressed={first}
                    aria-label={`${hourLabel(h)}: ${p ? "past" : m ? "your booking" : b ? `booked by ${b}` : first ? "selected start" : "free"}`}
                    onClick={() => {
                      setStart(h);
                      setDone(null);
                    }}
                    className={`min-h-11 w-full truncate rounded-xl border-[1.5px] px-4 text-left text-sm ${cls}`}
                  >
                    {label || "\u00a0"}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="grid gap-5">
          <section aria-labelledby="sm-h" className="dk rounded-card bg-forest px-6 py-6 text-cream">
            <h2 id="sm-h" className="font-mono text-xs uppercase tracking-[0.14em] text-mustard">
              3 · Confirm
            </h2>
            {done ? (
              <div role="status">
                <p className="mt-3 flex items-center gap-2.5 font-serif text-[26px] font-semibold">
                  <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--color-mustard)" strokeWidth="3" strokeLinecap="round"><path d="m5 12 5 5 9-10" /></svg>
                  Booked
                </p>
                <p className="mt-2 text-base leading-normal">
                  {d.rooms.find((x) => x.id === done.room)!.name}, {d.days[done.day].brief}, {span(done.start, done.hours)}.
                  {remind ? " We\u2019ll remind you on WhatsApp 30 minutes before." : ""}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDone(null);
                    setStart(null);
                  }}
                  className="mt-4.5 inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-cream px-4.5 font-semibold"
                >
                  Book another
                </button>
              </div>
            ) : (
              <>
                <p className="mt-3 font-serif text-2xl font-semibold">{r.name}</p>
                <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[15px]">
                  <dt className="text-mist">Where</dt>
                  <dd>{r.where}</dd>
                  <dt className="text-mist">Day</dt>
                  <dd>{d.days[day].long}{day === 0 ? " (today)" : ""}</dd>
                  <dt className="text-mist">Time</dt>
                  <dd className="font-semibold">{start === null ? "Pick a start time" : span(start, len)}</dd>
                </dl>
                <fieldset className="mt-4.5">
                  <legend className="text-sm font-semibold">How long</legend>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {Array.from({ length: rules.maxHours }, (_, i) => i + 1).map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={n === len}
                        onClick={() => setLen(n)}
                        className={`min-h-11 cursor-pointer rounded-xl border-[1.5px] text-sm ${n === len ? "border-mustard bg-mustard font-semibold text-forest" : "border-sage text-cream hover:border-mist"}`}
                      >
                        {n} {n === 1 ? "hour" : "hours"}
                      </button>
                    ))}
                  </div>
                </fieldset>
                {clash && (
                  <p role="alert" className="mt-3.5 rounded-xl bg-peach px-3.5 py-3 text-sm font-semibold leading-snug text-orange-dark">
                    {clash}
                  </p>
                )}
                <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-sm leading-snug text-mist">
                  <input type="checkbox" checked={remind} onChange={(e) => setRemind(e.target.checked)} className="m-0 size-5 flex-none accent-mustard" />
                  Remind me on WhatsApp 30 minutes before
                </label>
                <button
                  type="button"
                  onClick={book}
                  aria-disabled={!ready}
                  className={`mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 font-semibold ${ready ? "cursor-pointer bg-orange text-white hover:bg-orange-dark" : "cursor-not-allowed bg-forest-2 text-mist"}`}
                >
                  {ready ? `Book ${r.name}` : start === null ? "Pick a start time first" : "Change the time to book"}
                </button>
                <p className="mt-2.5 text-[13px] text-mist">
                  Cancel up to {rules.cancelBeforeMinutes} minutes before. Up to {rules.maxHours} hours at a time, {rules.daysAhead} days ahead.
                </p>
              </>
            )}
          </section>

          <section id="mine" aria-labelledby="mn-h" className="scroll-mt-6 rounded-card border-[1.5px] border-line-strong bg-white px-6 py-5.5">
            <h2 id="mn-h" className="font-serif text-title-sm font-semibold">
              My bookings
            </h2>
            {mine.length === 0 ? (
              <p className="mt-2.5 text-[15px] text-slate">Nothing booked.</p>
            ) : (
              <ul className="mt-2">
                {mine.map((b, i) => {
                  const name = d.rooms.find((x) => x.id === b.room)!.name;
                  return (
                    <li key={`${b.room}-${b.day}-${b.start}`} className="flex items-center gap-3 border-t border-line py-3 first:border-t-0">
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] font-semibold">{name}</p>
                        <p className="text-[13px] text-slate">
                          {d.days[b.day].brief}, {span(b.start, b.hours)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setMine(mine.filter((_, j) => j !== i));
                          setRemoved(b);
                          setDone(null);
                        }}
                        aria-label={`Cancel ${name}, ${d.days[b.day].brief}`}
                        className="min-h-10 cursor-pointer text-sm font-semibold text-orange underline underline-offset-3 hover:text-orange-dark"
                      >
                        Cancel
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            {removed && (
              <p role="status" className="mt-2.5 text-sm">
                Booking cancelled.{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMine([...mine, removed]);
                    setRemoved(null);
                  }}
                  className="cursor-pointer font-semibold text-orange underline underline-offset-3"
                >
                  Undo
                </button>
              </p>
            )}
            <p className="mt-3 text-[13px] text-slate">
              You can make {weekLeft} more {weekLeft === 1 ? "booking" : "bookings"} this week ({rules.perWeek} a week per business).
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
