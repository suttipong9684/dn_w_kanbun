# Kanbun

A Kanban board, with separate boards for each user, for practising modular clean architecture, with request and
response types shared between NestJS and Next.js.

Next.js 16, NestJS 12, Prisma 7, PostgreSQL, Zod, pnpm workspaces and Turborepo.

## Run it

Requires Node.js 26, pnpm and Docker.

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
docker compose up -d --wait
pnpm --filter api exec prisma migrate deploy
pnpm dev
```

Open <http://localhost:3000> and create an account with `INVITE_CODE` from
`apps/api/.env`.

| Command | What it does |
|---|---|
| `pnpm check` | Lint, type-check, unit tests, API tests and build |
| `pnpm --filter api reset-password <username>` | Gives a user a new random password and prints it |
| `pnpm test:browser` | Browser tests; first run `pnpm --filter web exec playwright install chromium` |

Tests use their own database, `kanbun_test`.

## Structure

```
apps/web          Next.js: app/ is routing, features/ is behaviour, shared/ is reused
apps/api          NestJS: one folder per module in src/modules
packages/contracts  The API's routes, requests and responses
```

Each API module has the same layers:

```
presentation  ->  application  ->  domain  <-  infrastructure
controllers       use cases        rules       Prisma
```

- `domain` knows no framework, database or contract.
- Contracts stop at `presentation`; Prisma stops at `infrastructure`.
- A module uses only what another module exports.
- `auth` knows users; `board` and `card` know only an `ownerId`, which every lookup requires.

`pnpm lint` fails when an import breaks these rules (`apps/api/.oxlintrc.json`).

## Add an endpoint

1. Describe it in `packages/contracts/src` with `defineRoute`.
2. Write a use case in the module's `application` folder. Rules go in `domain`.
3. Add a controller method with `@Endpoint(route)`. It validates the request and the response,
   and does not compile unless the method matches the contract.
4. Take the signed-in person with `@CurrentUser()` and pass `user.id` on as `ownerId`.
5. Call `api(route, request)` from the web app. The types come from the same contract.

## Deploy

See the [deployment guide](docs/deployment.md) (Thai).
