@AGENTS.md

# HelloGrandthum website

The live site for HelloGrandthum: a directory and community platform for the Grandthum campus in Greater Noida West (IT Towers 1, 2, 3 and Retail Spaces). Visitors find businesses, offers, events, jobs and vacant spaces without an account; verified owners manage their listing; campus staff verify and moderate.

## Sources of truth

- Architecture (pages, roles, flows, data model, stack, phases): https://claude.ai/artifact/FkKABpEcb74Cj1oGXYf5p3
- Approved UI design canvas (Home, Profile, Floor, Mobile, Tokens boards): https://claude.ai/artifact/FnSRkDdHazoPdqH9MGmsse
- Shareable home page snapshot: https://claude.ai/artifact/XhMBYjzTUygx21UCRPAGmf

Build what the design shows. When the design and this file disagree, ask.

## Rules

- **Never `git push` without asking the user first and getting a yes, right before that push.** A push agreed before the work was finished doesn't count: show the finished work, ask, and wait. Local commits are fine.
- Claude may be credited as a contributor (the `Co-Authored-By: Claude` line in commits is fine), but is never added as a collaborator on the GitHub repository.
- Never commit secrets. Keys live in `.env.local` (git-ignored); `.env.example` lists the names only.
- Roles are checked in server code on every request, not only hidden in the UI. Every admin decision writes to the audit log.
- Use the design tokens in `src/app/globals.css` (`bg-forest`, `text-orange`, `font-serif`, `text-display`...). No raw hex colours in components.
- Orange (`orange`, #B4461A) is for actions, links and selected states only.
- Accessibility target is WCAG 2.2 AA: 4.5:1 text contrast, visible focus (forest on light, mustard inside `.dk` dark panels), 44 px touch targets, one h1 per page, moving content pausable and still under reduced motion, every form with inline errors, an error summary and a success state.
- Every list and form has empty, loading and error states.
- Section and page names follow the X@Grandthum pattern: Offices@, Retail@, Happening@, Jobs@. The brand is HelloGrandthum; the home headline is "Hello! Grandthum".
- Open now is computed from business hours in Asia/Kolkata, never stored.

## Stack

- Next.js 16 (App Router, TypeScript, `src/`), Tailwind CSS 4. Read `node_modules/next/dist/docs/` before using an API you are unsure of: this version has breaking changes.
- Supabase (Postgres, Auth with phone and email OTP, Storage) in the Mumbai region, project `hohzowholgeaeexbvooc`.
- Drizzle ORM: schema in `src/db/schema.ts`, migrations in `drizzle/`, seed in `scripts/seed.ts`.
- Hosting on Vercel (Mumbai region), deployed from GitHub `himanshuclaude5-blip/HelloGrandthum`.

## Layout

- `src/app/` routes. `src/components/` shared components. `src/components/home/` home sections.
- `src/lib/data.ts` is the only place pages get data from. It returns sample data until the database is connected; swap its internals, not its callers.
- `src/app/business/` For Businesses: `/business` is sign in or register; `(members)/` holds Home, Your business, Hiring and Bookings, gated in server code by `requireMember()` in `src/lib/session.ts`. Until Supabase Auth is connected, sign-in is a sample cookie (any number, any 6 digits) and posts, bookings and referrals are not stored; sample data is in `src/lib/members-sample.ts`. Each TODO marks what to connect.
- `public/photos/` sample shop and office photos (Unsplash licence). Replace with the businesses' own photos before launch.

## Commands

- `npm run dev` start locally on http://localhost:3000
- `npm run build` production build; run before every commit
- `npm run lint`
- `npm run db:generate` / `npm run db:migrate` / `npm run db:seed` once `DATABASE_URL` is set

## Build phases

1. Foundation: tokens, components, schema, seed data. 2. Public site and trust: home, search, category, /offices, /retail, business profile with inquiry, listing wizard, admin verification queue, legal pages. 3. Owner dashboard and offers. 4. Building and spaces. 5. Happening, events and visits. 6. Jobs. 7. Marketplace.
