# commands — verified local workflow

Run commands from the repository root. The available scripts are defined in [`../package.json`](../package.json).

## Install and start

```bash
npm install --legacy-peer-deps
cp .env.example .env.local
psql "$DATABASE_URL" -c "CREATE EXTENSION IF NOT EXISTS pgcrypto; CREATE EXTENSION IF NOT EXISTS citext;"
npm run db:push
npm run dev
```

`--legacy-peer-deps` is required. Fill `.env.local` with real values without exposing them. Local development serves at `http://localhost:3000`.

Database initialization and `db:push` require the approval described in [`rules.md`](rules.md#approval-gates).

## Application checks and lifecycle

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
```

No test script exists in `package.json`; the test command is **UNKNOWN** and must not be invented.

## Database and operations

```bash
npm run db:generate
npm run db:migrate
npm run db:push
npm run db:studio
npm run seed
npm run pages:deploy
```

These commands cover Drizzle generation, migration, schema push, Studio, seed data, and the production Cloudflare Pages deployment. Apply the approval gates in [`rules.md`](rules.md#approval-gates) before running them.
