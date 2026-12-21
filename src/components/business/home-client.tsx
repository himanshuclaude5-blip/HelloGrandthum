"use client";

import Link from "next/link";
import { createContext, useContext, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { MemberBusiness, MembersHome } from "@/lib/data";
import type { PostKind } from "@/lib/members-sample";
import { BAND_TILE } from "@/components/ui";

const KINDS: { id: PostKind; label: string; tag: string; action: string; hint: string; done: string }[] = [
  { id: "need", label: "Need", tag: "bg-peach text-orange-dark", action: "I can help", hint: "What do you need? Like: a caterer for 30 people on Friday", done: "They\u2019ll see you can help" },
  { id: "offer", label: "Offer", tag: "bg-leaf text-success", action: "I\u2019m interested", hint: "What are you offering? Like: 10% off for members", done: "They\u2019ll see you\u2019re interested" },
  { id: "free", label: "Give", tag: "bg-butter text-ochre", action: "I\u2019d like it", hint: "What are you giving away? Like: a spare printer", done: "They\u2019ll see you\u2019d like it" },
  { id: "lost", label: "Lost and found", tag: "bg-sky text-navy", action: "It\u2019s mine", hint: "What did you lose or find, and where?", done: "They\u2019ll get in touch" },
];
const kind = (id: PostKind) => KINDS.find((k) => k.id === id)!;

const chip = (on: boolean) =>
  `inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] px-4 text-[15px] ${
    on ? "border-forest bg-forest font-semibold text-cream" : "border-line-strong bg-white text-forest hover:border-forest"
  }`;

type Post = MembersHome["posts"][number];
type Filter = PostKind | "all";

type BoardState = { posts: Post[]; filter: Filter; setFilter: (f: Filter) => void; status: string; add: (p: Post) => void; me: MemberBusiness };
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
export function BoardProvider({ posts: initial, me, children }: { posts: Post[]; me: MemberBusiness; children: ReactNode }) {
  const [posts, setPosts] = useState(initial);
  const [filter, setFilter] = useState<Filter>("all");
  const [status, setStatus] = useState("");
  const add = (p: Post) => {
    setPosts((all) => [p, ...all]);
    setFilter("all");
    setStatus("Posted. It\u2019s at the top of the board for 7 days.");
  };
  return <BoardContext value={{ posts, filter, setFilter, status, add, me }}>{children}</BoardContext>;
}

/** The New post button, and the small form it opens in a dialog. */
export function NewPost() {
  const { add, me } = useBoard();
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
    // TODO when the database is connected: save the post, expire it after 7 days, notify the digest.
    add({ id: `new-${Date.now()}`, kind: k, business: me.slug, ago: "Just now", title: title.trim(), body: body.trim(), replies: "No replies yet", daysLeft: 7, by: me, mine: true });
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

/** Asks and offers: filter, answer and report. New posts come from the New post button. */
export function Board() {
  const { posts, filter, setFilter, status } = useBoard();
  const [answered, setAnswered] = useState<Set<string>>(new Set());
  const [reported, setReported] = useState<Set<string>>(new Set());

  const shown = posts.filter((p) => filter === "all" || p.kind === filter);
  const add = (set: Set<string>, id: string) => new Set(set).add(id);

  return (
    <section aria-labelledby="bd-h">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="bd-h" className="font-serif text-[30px] font-semibold leading-tight">
          Asks and offers
        </h2>
        <span className="text-sm text-slate">Posts leave the board after 7 days</span>
      </div>

      <p role="status" className="mt-3 text-sm font-semibold text-success empty:hidden">
        {status}
      </p>

      <div role="group" aria-label="Filter the board" className="mt-4 flex flex-wrap gap-2">
        {(["all", ...KINDS.map((x) => x.id)] as const).map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={chip(filter === f)}>
            {f === "all" ? "All" : kind(f).label}
            <span className="opacity-75">{f === "all" ? posts.length : posts.filter((p) => p.kind === f).length}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="mt-4 rounded-card border-[1.5px] border-dashed border-line-strong px-6 py-8 text-center text-[15px] text-slate">
          Nothing here this week. Use New post to add one.
        </p>
      ) : (
        <ul className="mt-4 grid gap-3.5">
          {shown.map((p) => {
            const x = kind(p.kind);
            return (
              <li key={p.id} className="rounded-card border-[1.5px] border-line-strong bg-white px-5 py-5 shadow-[0_6px_18px_rgb(18_48_42/0.08)] sm:px-5.5">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className={`grid size-10 flex-none place-items-center rounded-xl font-serif text-xl font-semibold ${BAND_TILE[p.by.band]}`}>
                    {p.by.initial}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold">{p.by.name}</p>
                    <p className="text-[13px] text-slate">
                      {p.by.place} · {p.ago}
                    </p>
                  </div>
                  <span className={`flex-none rounded-full px-2.5 py-1 text-xs font-semibold ${x.tag}`}>{x.label}</span>
                </div>
                <p className="mt-3.5 text-lg font-semibold leading-snug">{p.title}</p>
                {p.body && <p className="mt-1.5 text-[15px] leading-relaxed text-slate">{p.body}</p>}
                <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2">
                  {p.mine ? (
                    <span className="text-sm font-semibold">Your post</span>
                  ) : answered.has(p.id) ? (
                    <span role="status" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-success">
                      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="m5 12 5 5 9-10" /></svg>
                      {x.done}
                    </span>
                  ) : (
                    <button type="button" onClick={() => setAnswered(add(answered, p.id))} className="inline-flex min-h-10 cursor-pointer items-center rounded-full border-[1.5px] border-forest px-4 text-sm font-semibold hover:bg-sand">
                      {x.action}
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
              </li>
            );
          })}
        </ul>
      )}
    </section>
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
