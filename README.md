# NA PeopleOS — Organisation Master System

Phase 1 of Noor Arfa's organisation master system: Company → Department →
Division → Unit → Position → Employee, with auth, role-based access and
CRUD for all six masters. See the architecture proposal doc for the full
schema, ERD, access matrix and roadmap.

## Stack

Next.js 16 (App Router) · Prisma 5 · PostgreSQL (production) / SQLite (local
dev) · JWT session cookies (`jose`) · Tailwind CSS.

## Local development

```bash
npm install
cp .env.example .env   # fill in POSTGRES_URL + SESSION_SECRET
npx prisma db push
npm run db:seed
npm run dev
```

Default seeded login: `admin@noorarfa.com` / `Password123!` (change this
before any real use — see `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` below).

## Deploying to Vercel

1. Import this repository in Vercel.
2. **Add a Postgres database**: Project → Storage → Create Database → pick
   Postgres (Prisma Postgres, Neon, or any Postgres integration all work).
   This sets `POSTGRES_URL` (and a few other connection strings) for you
   automatically — you never need to type a connection string in by hand.
   The app reads `POSTGRES_URL` specifically (see `prisma/schema.prisma`),
   not `DATABASE_URL`, because Prisma Postgres's `DATABASE_URL` is an
   Accelerate connection string that needs an extra package we're not using.
3. **Add environment variables** (Project → Settings → Environment
   Variables):
   - `SESSION_SECRET` — any random string, 32+ characters.
   - `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` — optional, overrides the
     seeded Super Admin login. Leave unset to use the defaults above.
4. Deploy. The build runs `prisma db push` and the (idempotent) seed script
   automatically, so the database is ready on first load.
5. Every push to the connected branch redeploys automatically — that's the
   "preview after every change" workflow.

## What's deliberately simplified in Phase 1

- Vacancy on a Position is a manual flag for now; deriving it from
  assignment history is Phase 2.
- Department Head / Division Leader / Unit Leader roles are read-only;
  scoping their edit rights to their own branch of the tree is Phase 2.
- Authority Matrix, Audit Trail, Organisation Chart, Excel import/export are
  later phases per the implementation plan.
