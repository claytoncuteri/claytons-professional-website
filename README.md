# claytoncuteri.com

Clayton Cuteri's site: an AI-first "business card" homepage, plus the owner front door at `/ai`.
Next.js (App Router, TypeScript), Tailwind. Every word on every page lives in a plain file under `content/`.

## Acceptance criteria (Phase 1)

Written before the code. These are the finish line; the tests in `tests/` check each one.

1. **When an owner opens `/ai` on a phone (390 x 844)**, the headline, the "What kind of business do you run?" taps and the email field are all visible without scrolling.
2. **When they pick an industry and submit a valid email**, the server route checks it, logs a stub line (no data stored, nothing sent; GoHighLevel is a marked TODO) and sends them to `/ai/check-your-email`. A bad or empty email shows a fix-it message next to the field (on leaving the field and on submit) plus a summary at the top. More than 5 tries a minute from one address get "too many tries" (HTTP 429).
3. **When anyone opens `/` with JavaScript off**, the page says COO, never shows "85%", and the number strip shows real numbers (never "0+"). Old demo pages (`/projects/rag-core`, `/projects/mod-guard`) still work with their original code.
4. **When a content file's `status` is `draft`**, its page returns "not found" in a production build. `/ai/job-card` opens only from a valid signed link (the one the confirmation email will carry).
5. **No `/ai` page links to a political or other-venture site**, and every page's words come from files in `content/`, so a headline, price or button change is a one-line edit in one file.

Phase 1b (when the GoHighLevel trial has Clayton's yes): the form creates a GHL contact with the industry tag, GHL sends the confirmation email, and the job card link inside it is the signed link this site already makes.

## Where the words live

| To change... | Edit |
|---|---|
| Homepage hero, doors, numbers, timeline, experience | `content/home.md` (settings block at the top) |
| Robot photos under the timeline | `content/home.md` -> `timeline_photos:` (files in `public/battlebot/`, EXIF stripped; no photos with other students' faces until they agree) |
| Which hero design shows (A or B) | `content/home.md` -> `hero_variant:` |
| Which headline shows | `content/home.md` -> `headline_pick:` |
| Site colours | `content/site.yaml` -> `theme:` |
| "Latest from LinkedIn" | `content/linkedin.yaml` (one entry per post) |
| `/ai` headline, form labels, button text | `content/ai/home.md` |
| How it works, safety, who's teaching | `content/ai/blocks/*.md` |
| FAQ | `content/ai/faq.md` |
| Check-your-email page and its 5 questions | `content/ai/check-your-email.md` |
| The job card (one per industry) | `content/ai/job-card/<industry>.md` |
| Offers (price, dates, status, button) | `content/ai/sprint.md`, `challenge.md`, `build.md` |
| Privacy page | `content/ai/privacy.md` |

Every file starts with a settings block between `---` lines. `status: draft` hides the page (404) in production; `status: live` shows it.
Timeline items with `confirmed: false` never render in production (used for claims still waiting on proof).

To preview drafts locally: `SHOW_DRAFTS=1 npm run dev` (ignored in production builds).

### Latest from LinkedIn

LinkedIn's API for reading a member's own posts needs partner approval, so this section reads `content/linkedin.yaml`.
When a post goes live, add one entry at the top (date, first line, link). That is the whole update. A scheduled job or an approved API can write this file later without changing the page.

### Pages kept from the old site

These keep their old look and their original code, because the resume and old posts link to them:

| Path | Code |
|---|---|
| `/projects/rag-core`, `/projects/mod-guard` (interactive demos) | `src/app/projects/`, `src/legacy/components/`, `src/legacy/lib/` |
| `/writing/<slug>` (3 articles) | `src/app/writing/[slug]/`, posts in `data/posts.json` (read-only; edit the file and redeploy) |
| `/Clayton_Cuteri_Resume.pdf`, `/api/resume` | `public/`, `src/app/api/resume/` |

`/projects` goes to the homepage's Open source section, and `/projects/modguard` (a typo in the old sitemap) goes to `/projects/mod-guard`.
Their styles are the "Legacy pages" block at the end of `src/app/globals.css`, scoped with the `legacy` class.

Not carried over: the old `/admin` dashboard (contact inbox, post editor, interview study guide) and its `/api/admin/*`, `/api/contact` and `/api/posts` routes.
Its login only checked that a cookie named `admin_session` existed, so anyone could set one and get in. The code is in git history (commit `b86f2f2`) if a fixed version is wanted.

### Colours and headline

`content/site.yaml` -> `theme:` picks the colours for every page (`blue`, `navy`, `greengold`).
`content/home.md` -> `headline_pick:` picks one of the `headline_options` (1, 2 or 3).

## Run it

```
npm ci
cp .env.example .env.local   # then set JOB_CARD_SECRET to a long random string
npm run dev                  # http://localhost:5000
```

Checks: `npm run lint`, `npm run typecheck`, `npm test` (unit + integration), `npm run e2e` (Playwright, builds and starts the site).

## Environment

| Name | Where | What |
|---|---|---|
| `JOB_CARD_SECRET` | server only (Replit Secrets) | Signs job-card links (32+ characters). Without it, /ai shows "Sign-ups open soon" instead of the form. |
| `SITE_URL` | server | e.g. `https://claytoncuteri.com`; used for the allowed form origin and links. Defaults to `https://claytoncuteri.com` in production. |
| `GHL_API_KEY` | server only (Replit Secrets) | GoHighLevel. Sign-ups open only once this is set AND `GHL_READY` in `src/lib/crm.ts` is true (the GHL calls are written). |
| `CRM_OFF` | local only | `1` shows the closed "Sign-ups open soon" mode in `next dev` |
| `SHOW_DRAFTS` | local only | `1` shows drafts in `next dev`; ignored in production |

`ADMIN_PASSWORD` from the old site is no longer used and can be deleted from Replit Secrets.
Nothing secret is ever prefixed `NEXT_PUBLIC_`.

## Deploy (Replit)

This repo is the Replit project behind claytoncuteri.com. `.replit` builds with `npm ci && npm run build` and runs `npm run start` (port 5000) on Node 22.
To go live: merge to `main`, pull in the Replit Git pane, then Deploy / Republish. The site runs without secrets: until `JOB_CARD_SECRET` is set and GoHighLevel is connected, /ai says "Sign-ups open soon" with the contact email.
To roll back: Replit Deployments -> History -> redeploy the previous version (or revert the merge commit and republish).

## Security basics in place

Security headers (CSP, HSTS, nosniff, frame-ancestors none, referrer policy), server-side validation with zod, a same-origin check and a per-IP rate limit on the form routes, a honeypot field, no secrets in client code, and CI with `npm audit` and gitleaks.
The rate limit is in memory: fine for one Replit instance, move it to a shared store if the site ever runs on more than one.
Run the full pre-launch security check (global rules) before the first paid page.
