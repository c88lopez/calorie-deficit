# db/

Drizzle ORM (Object-Relational Mapping) schema and migrations for the Neon
Postgres database (provisioned through the Vercel Marketplace).

- `schema.ts` — the source of truth for all tables
- `migrations/` — generated SQL (Structured Query Language), one file per change

## Workflow

1. Edit `schema.ts`
2. `npm run db:generate` — writes a new migration file
3. Review the generated SQL in the diff (it's part of the PR)
4. `npm run db:migrate` — applies pending migrations to `DATABASE_URL`

CI (Continuous Integration) runs `npm run db:check` to catch inconsistent or
conflicting migration files. `npm run db:studio` opens a local data browser.

## Conventions

- Every per-user table has `user_id` (the auth provider's id) and an index on
  `(user_id, day)` — all hot reads are "this user's day"
- `food_cache` is the only shared table (USDA seed + API cache + custom foods)
- Day columns store the user's local calendar day (see `lib/dates.ts`), never
  the server's
