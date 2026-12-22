"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { MemberBusiness, MembersHome } from "@/lib/data";
import type { PostKind } from "@/lib/members-sample";
import { BAND_TILE } from "@/components/ui";

const KINDS: { id: PostKind; label: string; tag: string; action: string; hint: string; close: string; closed: string }[] = [
  { id: "need", label: "Need", tag: "bg-peach text-orange-dark", action: "I can help", hint: "What do you need? Like: a caterer for 30 people on Friday", close: "Mark as sorted", closed: "Marked as sorted" },
  { id: "offer", label: "Offer", tag: "bg-leaf text-success", action: "I\u2019m interested", hint: "What are you offering? Like: 10% off for members", close: "End this offer", closed: "Offer ended" },
  { id: "free", label: "Give", tag: "bg-butter text-ochre", action: "I\u2019d like it", hint: "What are you giving away? Like: a spare printer", close: "Mark as given away", closed: "Marked as given away" },
  { id: "lost", label: "Lost and found", tag: "bg-sky text-navy", action: "It\u2019s mine", hint: "What did you lose or find, and where?", close: "Mark as returned", closed: "Marked as returned" },
];
/** How each type looks on the board: its colours (the same as in New post) and icon. */
const LOOK: Record<PostKind, { border: string; solid: string; icon: ReactNode }> = {
  need: { border: "border-orange-dark/35", solid: "bg-orange-dark", icon: <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l4.5 4.5" /> },
  offer: { border: "border-success/35", solid: "bg-success", icon: <path d="M3.5 12.5v-9h9l8 8-9 9-8-8ZM8 8h.01" /> },
  free: { border: "border-ochre/35", solid: "bg-ochre", icon: <path d="M4 12v8.5h16V12M3 7.5h18V12H3V7.5ZM12 7.5v13M12 7.5C7 7.5 6.5 3.5 9 3.5S12 7.5 12 7.5s.5-4 3-4 2 4-3 4" /> },
  lost: { border: "border-navy/35", solid: "bg-navy", icon: <path d="M8 11a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM11.5 12.5 20 4M16 8l3 3" /> },
};
const kind = (id: PostKind) => KINDS.find((k) => k.id === id)!;

const chip = (f: Filter, on: boolean) => {
  const look =
    f === "all"
      ? on ? "border-forest bg-forest text-cream" : "border-line-strong bg-white text-forest hover:border-forest"
      : on ? `border-transparent text-white ${LOOK[f].solid}` : `${kind(f).tag} ${LOOK[f].border} hover:border-current`;
  return `inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] px-4 text-[15px] font-semibold ${look}`;
};

/** How many posts the board shows before "Show older posts". */
const FIRST_POSTS = 6;

type Post = MembersHome["posts"][number];
type Filter = PostKind | "all";

type Calendar = MembersHome["calendar"];
type BoardState = { posts: Post[]; closed: { post: Post; at: number } | null; restored: string | null; close: (p: Post) => void; undo: () => void; calendar: Calendar; day: string | null; setDay: (d: string | null) => void; filter: Filter; setFilter: (f: Filter) => void; status: string; add: (p: Post) => void; me: MemberBusiness };
const BoardContext = createContext<BoardState | null>(null);

function useBoard() {
  const board = useContext(BoardContext);
  if (!board) throw new Error("Wrap the members\u2019 home in <BoardProvider>.");
  return board;
}

/**
 * Holds the board's posts, so the New post button beside the greeting and the board below share them.
 * Posts are kept on this page only until the database is connected.
 */
export function BoardProvider({ posts: initial, calendar, me, children }: { posts: Post[]; calendar: Calendar; me: MemberBusiness; children: ReactNode }) {
  const [posts, setPosts] = useState(initial);
  // The post its owner has just taken down. It keeps its place in the list, as a line with Undo.
  const [closed, setClosed] = useState<{ post: Post; at: number } | null>(null);
  const [restored, setRestored] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [day, setDay] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  // TODO when the database is connected: close the post on the server, only for the business that posted it.
  const close = (p: Post) => {
    setClosed({ post: p, at: posts.indexOf(p) });
    setPosts(posts.filter((x) => x.id !== p.id));
    setRestored(null);
    setStatus("");
  };
  const undo = () => {
    if (!closed) return;
    setPosts([...posts.slice(0, closed.at), closed.post, ...posts.slice(closed.at)]);
    setRestored(closed.post.id);
    setClosed(null);
  };
  const add = (p: Post) => {
    setClosed(null);
    setPosts((all) => [p, ...all]);
    setFilter("all");
    setDay(null);
    setStatus(`Posted. It\u2019ll stay on the board for ${calendar.days} days.`);
  };
  return <BoardContext value={{ posts, closed, restored, close, undo, calendar, day, setDay, filter, setFilter, status, add, me }}>{children}</BoardContext>;
}

/** The New post button, and the small form it opens in a dialog. */
export function NewPost() {
  const { add, me, calendar } = useBoard();
  const dialog = useRef<HTMLDialogElement>(null);
  const [k, setK] = useState<PostKind>("need");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tried, setTried] = useState(false);
  const err = tried && !title.trim();

  function reset() {
    setK("need");
    setTitle("");
    setBody("");
    setTried(false);
  }

  function post(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setTried(true);
      document.getElementById("p-title")?.focus();
      return;
    }
    // TODO when the database is connected: save the post, expire it after 30 days, notify the digest.
    add({ id: `new-${Date.now()}`, kind: k, business: me.slug, daysAgo: 0, ago: "Just now", day: calendar.today, title: title.trim(), body: body.trim(), replies: "No replies yet", daysLeft: calendar.days, by: me, mine: true, contact: null });
    dialog.current?.close();
  }

  return (
    <>
      <div className="ml-auto flex flex-col items-end gap-1">
        <button
          type="button"
          aria-haspopup="dialog"
          aria-describedby="np-desc"
          onClick={() => dialog.current?.showModal()}
          className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-orange px-5.5 font-semibold text-white hover:bg-orange-dark"
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          New post
        </button>
        <p id="np-desc" className="text-right text-[13px] text-slate">
          Need, offer, give or lost and found
        </p>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby="np-h"
        onClose={reset}
        onClick={(e) => {
          // A click on the dimmed backdrop lands on the dialog itself: close it.
          if (e.target === dialog.current) dialog.current.close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-[480px] rounded-card bg-white p-0 text-forest shadow-[0_18px_48px_rgb(18_48_42/0.28)] backdrop:bg-forest/55"
      >
        <form onSubmit={post} noValidate className="px-5 pb-5.5 pt-4.5 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <h2 id="np-h" className="font-serif text-title-sm font-semibold">
              New post
            </h2>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="-mr-2.5 grid size-11 cursor-pointer place-items-center rounded-full text-slate hover:bg-sand hover:text-forest">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <fieldset className="mt-2">
            <legend className="sr-only">Type of post</legend>
            <div className="flex flex-wrap gap-2">
              {KINDS.map((x) => (
                <label
                  key={x.id}
                  className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] px-3.5 text-sm has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest ${
                    k === x.id ? `${x.tag} border-current font-semibold` : "border-line-strong bg-white text-slate hover:border-forest"
                  }`}
                >
                  <input type="radio" name="kind" value={x.id} checked={k === x.id} onChange={() => setK(x.id)} className="sr-only" />
                  {x.label}
                </label>
              ))}
            </div>
          </fieldset>
          <label htmlFor="p-title" className="mt-4 block text-sm font-semibold">
            {k === "lost" ? "What happened" : "Title"}
          </label>
          <input
            id="p-title"
            value={title}
            maxLength={120}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={kind(k).hint}
            aria-invalid={err}
            aria-describedby={err ? "p-title-error" : undefined}
            className={`mt-1.5 block min-h-12 w-full rounded-xl border-[1.5px] bg-white px-3.5 text-base placeholder:text-slate/70 ${err ? "border-orange shadow-[0_0_0_2px_#F2A27C]" : "border-line-strong"}`}
          />
          {err && (
            <p id="p-title-error" className="mt-1.5 text-sm font-semibold text-orange-dark">
              Write a short title so neighbours know what it&rsquo;s about.
            </p>
          )}
          <label htmlFor="p-body" className="mt-3.5 block text-sm font-semibold">
            Details <span className="font-normal text-slate">(optional)</span>
          </label>
          <textarea id="p-body" rows={3} maxLength={600} value={body} onChange={(e) => setBody(e.target.value)} className="mt-1.5 block w-full resize-y rounded-xl border-[1.5px] border-line-strong bg-white px-3.5 py-2.5 text-base" />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-slate">
              Posts as {me.name} · {me.unit}
            </span>
            <button type="submit" className="inline-flex min-h-12 cursor-pointer items-center rounded-full bg-orange px-6 font-semibold text-white hover:bg-orange-dark">
              Post
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

/** Asks and offers, newest first, each card in its type's colour: filter, answer and report. New posts come from the New post button. */
export function Board() {
  const { posts, closed, restored, close, undo, calendar, day, setDay, filter, setFilter, status } = useBoard();
  const [older, setOlder] = useState(false);
  const [opened, setOpened] = useState<Set<string>>(new Set());
  const [reported, setReported] = useState<Set<string>>(new Set());

  // One list, newest first. The colours tell the types apart.
  const onDay = posts.filter((p) => !day || p.day === day);
  const matching = onDay.filter((p) => filter === "all" || p.kind === filter);
  // The whole month is a long list, so the older posts wait behind a button.
  const shown = older || matching.length <= FIRST_POSTS + 2 ? matching : matching.slice(0, FIRST_POSTS);
  const rows: Post[] = [...shown];
  if (closed && (!day || closed.post.day === day) && (filter === "all" || closed.post.kind === filter)) {
    rows.splice(shown.filter((p) => posts.indexOf(p) < closed.at).length, 0, closed.post);
  }
  const dayLabel = calendar.weeks.flat().find((d) => d && d.key === day)?.label;
  const add = (set: Set<string>, id: string) => new Set(set).add(id);
  const toggle = (id: string) =>
    setOpened((all) => {
      const next = new Set(all);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <section aria-labelledby="bd-h">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 id="bd-h" className="font-serif text-[30px] font-semibold leading-tight">
            Asks and offers
          </h2>
          <p className="mt-1 text-sm text-slate">Posts stay up for {calendar.days} days</p>
        </div>
        <BoardCalendar />
      </div>
      <div role="group" aria-label="Filter the board" className="mt-4 flex flex-wrap gap-2">
        {(["all", ...KINDS.map((x) => x.id)] as const).map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={chip(f, filter === f)}>
            {f === "all" ? "All" : kind(f).label}
            <span className="font-normal tabular-nums">{f === "all" ? onDay.length : onDay.filter((p) => p.kind === f).length}</span>
          </button>
        ))}
      </div>

      <p role="status" className="mt-4 text-sm font-semibold text-success empty:hidden">
        {status}
      </p>

      <div aria-live="polite">
        {day && (
          <p className="mt-4 flex flex-wrap items-center gap-x-4 text-[15px]">
            <span>
              Posted on <span className="font-semibold">{dayLabel}</span>
            </span>
            <button type="button" onClick={() => setDay(null)} className="min-h-11 cursor-pointer text-sm font-semibold text-orange underline underline-offset-3 hover:text-orange-dark">
              Show all {calendar.days} days
            </button>
          </p>
        )}
      </div>

      {rows.length === 0 ? (
        <p className="mt-4 rounded-card border-[1.5px] border-dashed border-line-strong px-6 py-8 text-center text-[15px] text-slate">
          {day ? "No posts of this type on this day." : `Nothing here in the last ${calendar.days} days. Use New post to add one.`}
        </p>
      ) : (
        <ul className="mt-4 grid gap-3.5">
          {rows.map((p) => {
            const x = { ...kind(p.kind), ...LOOK[p.kind] };
            if (p.id === closed?.post.id) {
              return (
                <li key={`${p.id}-closed`} className={`flex flex-wrap items-center gap-x-4 gap-y-1 rounded-card border-[1.5px] border-dashed bg-white px-5 py-3 sm:px-5.5 ${x.border}`}>
                  <p id="closed-note" role="status" className="min-w-0 flex-1 basis-56 text-[15px]">
                    <span className="font-semibold">{x.closed}.</span> &ldquo;{p.title}&rdquo; is off the board.
                  </p>
                  <button type="button" autoFocus aria-describedby="closed-note" onClick={undo} className="min-h-11 cursor-pointer text-sm font-semibold text-orange underline underline-offset-3 hover:text-orange-dark">
                    Undo
                  </button>
                </li>
              );
            }
            return (
              <li key={p.id} className={`overflow-hidden rounded-card border-[1.5px] bg-white shadow-[0_6px_18px_rgb(18_48_42/0.08)] ${x.border}`}>
                <div className={`flex items-center gap-3 px-5 py-3 sm:px-5.5 ${x.tag}`}>
                  <span aria-hidden="true" className={`grid size-10 flex-none place-items-center rounded-xl font-serif text-xl font-semibold ${BAND_TILE[p.by.band]}`}>
                    {p.by.initial}
                  </span>
                  <div className="min-w-0 flex-1 text-forest">
                    <p className="text-[15px] font-semibold">{p.by.name}</p>
                    <p className="text-[13px]">
                      {p.by.place} · {p.ago}
                    </p>
                  </div>
                  <span className={`inline-flex flex-none items-center gap-1.5 rounded-full py-1 pl-2 pr-2.5 text-xs font-semibold text-white ${x.solid}`}>
                    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      {x.icon}
                    </svg>
                    {x.label}
                  </span>
                </div>
                <div className="px-5 pb-4.5 pt-4 sm:px-5.5">
                  <p className="text-lg font-semibold leading-snug">{p.title}</p>
                  {p.body && <p className="mt-1.5 text-[15px] leading-relaxed text-slate">{p.body}</p>}
                  <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2">
                    {p.mine ? (
                      <>
                        <button type="button" autoFocus={restored === p.id} aria-label={`${x.close}: ${p.title}`} onClick={() => close(p)} className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] border-forest px-4 text-sm font-semibold hover:bg-sand">
                          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m5 12 5 5 9-10" />
                          </svg>
                          {x.close}
                        </button>
                        <span className="text-sm font-semibold">Your post</span>
                      </>
                    ) : (
                      <button
                        type="button"
                        aria-expanded={opened.has(p.id)}
                        aria-controls={`contact-${p.id}`}
                        onClick={() => toggle(p.id)}
                        className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] border-forest px-4 text-sm font-semibold ${opened.has(p.id) ? "bg-forest text-cream" : "hover:bg-sand"}`}
                      >
                        {x.action}
                        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={opened.has(p.id) ? "rotate-180" : ""}>
                          <path d="m5 9 7 7 7-7" />
                        </svg>
                      </button>
                    )}
                    {p.replies && <span className="text-sm text-slate">{p.replies}</span>}
                    <span className="ml-auto text-[13px] text-slate">{p.daysLeft} {p.daysLeft === 1 ? "day" : "days"} left</span>
                    {!p.mine &&
                      (reported.has(p.id) ? (
                        <span role="status" className="text-[13px] text-slate">Reported. We&rsquo;ll take a look.</span>
                      ) : (
                        <button type="button" onClick={() => setReported(add(reported, p.id))} aria-label={`Report the post: ${p.title}`} className="min-h-10 cursor-pointer text-[13px] text-slate underline underline-offset-3 hover:text-forest">
                          Report
                        </button>
                      ))}
                  </div>
                  {p.contact && (
                    <div id={`contact-${p.id}`} hidden={!opened.has(p.id)}>
                      <PostContact contact={p.contact} business={`${p.by.name}, ${p.by.unit}`} tint={x.tag} />
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {shown.length < matching.length && (
        <button type="button" onClick={() => setOlder(true)} className="mt-4 inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full border-[1.5px] border-forest px-5 text-[15px] font-semibold hover:bg-sand">
          Show {matching.length - shown.length} older posts
        </button>
      )}
    </section>
  );
}

/** Who posted it and how to reach them, opened by the card's button. */
function PostContact({ contact: c, business, tint }: { contact: NonNullable<Post["contact"]>; business: string; tint: string }) {
  const link = "inline-flex min-h-11 items-center rounded-full border-[1.5px] px-4 text-sm font-semibold no-underline";
  const plain = `${link} border-forest bg-white text-forest hover:bg-sand hover:text-forest`;
  return (
    <div className={`mt-4 rounded-2xl px-4 py-4 ${tint}`}>
      <div className="text-forest">
        <p className="text-base font-semibold">{c.name || business}</p>
        {c.name && (
          <p className="text-[13px]">
            {c.role} · {business}
          </p>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {c.tel && (
          <a href={c.tel} className={`${link} border-orange bg-orange text-white hover:border-orange-dark hover:bg-orange-dark hover:text-white`}>
            Call {c.phone}
          </a>
        )}
        {c.whatsapp && (
          <a href={c.whatsapp} target="_blank" rel="noreferrer" className={plain}>
            WhatsApp<span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
        {c.mailto && (
          <a href={c.mailto} className={`${plain} max-w-full break-all`}>
            {c.email}
          </a>
        )}
      </div>
    </div>
  );
}

/** A small button that opens the last 30 days, with a dot for each post in its type's colour. Picking a day shows only that day's posts. */
function BoardCalendar() {
  const { posts, calendar, day, setDay, filter } = useBoard();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  function close() {
    setOpen(false);
    button.current?.focus();
  }

  return (
    <div
      ref={box}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) close();
      }}
      onBlur={(e) => {
        // Tabbing out of the calendar closes it.
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      className="relative flex-none"
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="bd-cal"
        onClick={() => setOpen(!open)}
        className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] px-4 text-sm font-semibold ${day ? "border-forest bg-forest text-cream" : "border-line-strong bg-white hover:border-forest"}`}
      >
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 6h16v14H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4" />
        </svg>
        By date
      </button>
      <div id="bd-cal" hidden={!open} className="absolute right-0 top-full z-20 mt-2 w-[296px] rounded-card border-[1.5px] border-line-strong bg-white px-2 pb-2 pt-3 shadow-[0_18px_48px_rgb(18_48_42/0.28)]">
        <table className="w-full table-fixed border-collapse text-center">
          <caption className="px-2 pb-2 text-left">
            <span className="flex items-baseline justify-between gap-2">
              <span className="font-serif text-lg font-semibold">Last {calendar.days} days</span>
              <span className="text-[13px] text-slate">{calendar.range}</span>
            </span>
          </caption>
          <thead>
            <tr>
              {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => (
                <th key={d} scope="col" abbr={d} className="pb-1 text-xs font-semibold text-slate">
                  {d.slice(0, 2)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {calendar.weeks.map((week, w) => (
              <tr key={w}>
                {week.map((d, i) => {
                  if (!d) return <td key={i} />;
                  const on = d.key === day;
                  const found = posts.filter((p) => p.day === d.key && (filter === "all" || p.kind === filter));
                  const face = (
                    <>
                      <span className="text-[13px] leading-none tabular-nums">
                        {d.date}
                        {d.month && <span className="text-[11px]"> {d.month}</span>}
                      </span>
                      <span aria-hidden="true" className="flex h-1.5 gap-0.5">
                        {found.slice(0, 4).map((p) => (
                          <span key={p.id} className={`size-1.5 rounded-full ${on ? "bg-cream" : LOOK[p.kind].solid}`} />
                        ))}
                      </span>
                    </>
                  );
                  const cell = `flex h-11 w-full flex-col items-center justify-center gap-1.5 rounded-xl border-[1.5px] whitespace-nowrap ${d.today && !on ? "border-forest" : "border-transparent"}`;
                  return (
                    <td key={d.key} aria-current={d.today ? "date" : undefined} className="p-px">
                      {found.length > 0 || on ? (
                        <button
                          type="button"
                          aria-pressed={on}
                          aria-label={`${d.label}, ${found.length} ${found.length === 1 ? "post" : "posts"}`}
                          onClick={() => {
                            setDay(on ? null : d.key);
                            close();
                          }}
                          className={`${cell} cursor-pointer font-semibold ${on ? "bg-forest text-cream" : "bg-sand hover:border-forest"}`}
                        >
                          {face}
                        </button>
                      ) : (
                        <span className={`${cell} text-slate`}>{face}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Members' events with an RSVP. */
export function MemberEvents({ events }: { events: MembersHome["events"] }) {
  const [going, setGoing] = useState<Record<string, boolean>>(() => Object.fromEntries(events.map((e) => [e.id, e.mine])));
  return (
    <section aria-labelledby="ev-h" className="rounded-card border-[1.5px] border-line-strong bg-white px-6 py-5.5">
      <h2 id="ev-h" className="font-serif text-title-sm font-semibold">
        Members&rsquo; events
      </h2>
      {events.length === 0 ? (
        <p className="mt-3 text-[15px] text-slate">No events planned yet.</p>
      ) : (
        <ul className="mt-1">
          {events.map((e) => {
            const on = going[e.id];
            return (
              <li key={e.id} className="flex gap-3.5 border-t border-line py-3.5 first:border-t-0 first:pt-2.5 last:pb-0">
                <span aria-hidden="true" className="w-13 flex-none rounded-[14px] bg-sand py-1.5 text-center">
                  <span className="block text-xs font-semibold text-orange">{e.weekday}</span>
                  <span className="block font-serif text-[22px] font-semibold leading-tight">{e.day}</span>
                </span>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold leading-snug">{e.title}</p>
                  <p className="mt-0.5 text-[13px] text-slate">
                    {e.when} · {e.place}
                  </p>
                  <div className="mt-2 flex items-center gap-2.5">
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setGoing({ ...going, [e.id]: !on })}
                      className={`inline-flex min-h-10 cursor-pointer items-center rounded-full border-[1.5px] px-3.5 text-sm font-semibold ${on ? "border-success bg-success text-white" : "border-forest bg-white text-forest hover:bg-sand"}`}
                    >
                      {on ? "\u2713 Going" : "I\u2019ll go"}
                    </button>
                    <span className="text-[13px] text-slate">{e.going + (on && !e.mine ? 1 : 0) - (!on && e.mine ? 1 : 0)} going</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** Search the members by name, service or unit. */
export function Directory({ members, total }: { members: MembersHome["directory"]; total: number }) {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const found = query ? members.filter((m) => `${m.name} ${m.category} ${m.unit} ${m.keywords}`.toLowerCase().includes(query)) : members.slice(0, 4);
  return (
    <section aria-labelledby="dir-h" className="rounded-card border-[1.5px] border-line-strong bg-white px-6 py-5.5">
      <div className="flex items-baseline justify-between">
        <h2 id="dir-h" className="font-serif text-title-sm font-semibold">
          Directory
        </h2>
        <span className="text-[13px] text-slate">{total} members</span>
      </div>
      <label htmlFor="dir-q" className="mt-3 block text-sm font-semibold">
        Find a business in the building
      </label>
      <input id="dir-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, service or unit" className="mt-1.5 block min-h-12 w-full rounded-xl border-[1.5px] border-line-strong bg-white px-3.5 text-base placeholder:text-slate/70" />
      <p aria-live="polite" className="mt-3 text-[13px] text-slate">
        {query ? `${found.length} ${found.length === 1 ? "match" : "matches"}` : "Recently joined"}
      </p>
      {found.length === 0 ? (
        <p className="mt-2 text-sm">No member matches &ldquo;{q.trim()}&rdquo;. Try a service, like &ldquo;courier&rdquo;.</p>
      ) : (
        <ul className="mt-1.5">
          {found.map((m) => (
            <li key={m.slug} className="flex items-center gap-3 border-t border-line py-2.5">
              <span aria-hidden="true" className={`grid size-10 flex-none place-items-center rounded-xl font-serif text-xl font-semibold ${BAND_TILE[m.band]}`}>
                {m.initial}
              </span>
              <div className="min-w-0">
                <Link href={`/b/${m.slug}`} className="text-[15px] font-semibold text-forest">
                  {m.name}
                </Link>
                <p className="text-[13px] text-slate">
                  {m.category} · {m.unit}
                  {m.joined ? " · joined this week" : ""}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
