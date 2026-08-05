# Calorie Deficit

Mobile-first, multi-user web app to run a real calorie deficit: snap a photo of
your meal and AI (Artificial Intelligence) itemizes it against a daily calorie
budget derived from your TDEE (Total Daily Energy Expenditure), while a smoothed
weight trend verifies the deficit is actually working.

Tracked in Linear: [Calorie Deficit project](https://linear.app/crislo/project/calorie-deficit-f597d9c25041).

## Stack

- Next.js (App Router, TypeScript) on Vercel, mobile-first PWA (Progressive Web App)
- Neon Postgres + Drizzle ORM (Object-Relational Mapping)
- Vercel Blob for meal photos; AI SDK (Software Development Kit) via the Vercel AI Gateway
- USDA (United States Department of Agriculture) FoodData Central for food data

## Deployment

Hosted on Vercel (project `calorie-deficit` under the personal account).
Production: **https://calorie-deficit-rosy.vercel.app** — merges to `main`
deploy there; every PR gets its own preview URL. Environment variables live
in Vercel (`vercel env pull .env.local`), never in git.

## Development

```bash
npm install
npm run dev        # http://localhost:3000
```

Checks (all enforced by CI — Continuous Integration):

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
```

## Workflow

No work without a Linear issue. Every branch uses the branch name Linear
generates for the issue (it contains a `me-<number>` segment); CI rejects
pull requests from branches without one.

## Adding dependencies

After any `npm install <pkg>` on macOS, run `npm run lock:rebuild` before
committing — npm's incremental installs drop Linux-only optional packages
from the lockfile (npm/cli optional-deps bug), which breaks `npm ci` on the
CI runner.
