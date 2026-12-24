# Kanbun design

Status: approved. Items marked **[call]** were chosen by Claude and are open to change.

## Intent

A single-user Kanban board built to practise software architecture: modular clean
architecture, end-to-end shared types, and code that reads like human language.
Non-commercial, deployed on Vercel Hobby.

## Goals

- Changing an API schema makes every mismatched use in Next.js fail type-checking.
- Controllers and use cases are short and readable without explanatory comments.
- Business rules can be tested without NestJS, Prisma or a database.
- Web and API deploy as two Vercel projects from one repository.

## Non-goals (v1)

User accounts, board members, permissions, real-time updates, attachments, labels, due dates.

## Anti-goals

- A decorator that hides business rules.
- Prisma types reaching the web app or the domain.
- Layers or helpers that exist only to satisfy a pattern.

## Approaches considered

| Decision | Options | Picked |
|---|---|---|
| Shared types | Own Zod contracts + `@Endpoint`; oRPC; OpenAPI codegen | Own Zod contracts: teaches the mechanism, few dependencies. Cost: we maintain the shared code |
| Deployment | One project with Vercel Services (Beta); two projects | Two projects: no Beta dependency. Cost: deploys are not atomic |

## Stack

- pnpm workspaces and Turborepo **[call]**
- Next.js 16, NestJS 12, Zod 4: latest stable at scaffold time
- `prisma`, `@prisma/client` and `@prisma/adapter-pg` pinned to 7.10.1. The npm `latest`
  tag for `prisma` is an 8.0 release candidate, so never install it untagged
- PostgreSQL: Docker locally, Neon in production **[call]**
- Tailwind, shadcn/ui, dnd-kit, TanStack Query **[call]**
- Apps are scaffolded with `create-next-app`, `nest new` and `prisma init`
- Pin one Node version supported by Vercel in `engines`; keep the TypeScript version each CLI installs

## Structure

```
apps/
  web/src/
    app/                    routing only
    features/{board,card,auth}/   ui, hooks
    shared/                 api client, ui primitives
  api/
    prisma/                 schema, migrations
    prisma.config.ts
    src/
      modules/{board,card,auth}/
        domain/             entities, rules, errors, repository interfaces
        application/        use cases
        infrastructure/     Prisma repositories, mappers
        presentation/       controllers, response mappers
        <name>.module.ts
      shared/               Prisma service, config, @Endpoint, error filter
packages/
  contracts/                route definitions and Zod schemas
  tsconfig/
docker-compose.yml
```

`auth` has only the layers it needs.

### Dependency rules (enforced by ESLint)

- `presentation -> application -> domain`; `infrastructure` implements `domain` interfaces.
- `domain` imports neither NestJS, Prisma, Zod nor contracts.
- `application` imports neither Prisma nor contracts. It may use Nest's `@Injectable`/`@Inject` **[call]**.
- Contracts are imported only by `presentation`, `shared` and the web app.
- Modules use only what another module exports, never its repositories.

## Domain

- **Board**: id, name, ordered columns. Owns adding, renaming, reordering and removing columns.
- **Column**: id, name, optional card limit.
- **Card**: id, column id, title, description, position.
- **ColumnCards** (card module): the ordered cards of one column plus its limit. Owns add,
  remove, reorder and the limit rule.

Rules:

- Names and titles are non-empty after trimming.
- Adding or moving a card into a full column throws `ColumnIsFullError`. Reordering within it is allowed.
- Lowering a limit below the current card count is allowed; it only blocks new arrivals **[call]**.
- A card cannot move to a column on another board.
- Positions are consecutive integers from 0. A move saves both columns in one transaction **[call]**.
- Deleting a board or column also deletes its cards through a database cascade; the UI confirms first **[call]**.

The board module exports a `BoardColumns` service returning a column's id, board id and
limit. The card module depends on it; the board module never depends on cards.

## API

All paths are prefixed with `/api`.

| Method | Path | Purpose |
|---|---|---|
| POST, DELETE | `/session` | Log in, log out |
| GET, POST | `/boards` | List, create |
| GET, PATCH, DELETE | `/boards/:boardId` | Read with columns, rename, delete |
| POST | `/boards/:boardId/columns` | Add column |
| PATCH, DELETE | `/columns/:columnId` | Rename, set limit or position; delete |
| GET | `/boards/:boardId/cards` | List cards |
| POST | `/columns/:columnId/cards` | Create card |
| PATCH, DELETE | `/cards/:cardId` | Edit, delete |
| POST | `/cards/:cardId/move` | Body: `columnId`, `position` |

### Contracts and `@Endpoint`

`defineRoute({ method, path, params, query, body, response })` is the single definition of a route.

```ts
@Endpoint(moveCard)
async move({ params, body }: RouteInput<typeof moveCard>) {
  return toCardResponse(await this.moveCard.execute({ ...params, ...body }))
}
```

`@Endpoint`:

1. registers the HTTP method and path;
2. validates the request and supplies it as the handler's first argument;
3. validates the response and strips undeclared fields;
4. constrains the handler signature, so a wrong input or return type is a compile error.

The web client `api(route, input)` infers input and output from the same definition.
Dates travel as ISO strings.

### Errors

Domain errors carry a stable code. One filter maps them to
`{ code, message, issues? }`: validation 400, no session 401, not found 404, rule violation 409.
A response that breaks its contract is logged and returned as 500 without details.

## Access

Replaced by [the accounts design](2026-12-22-accounts-design.md). Version 1 worked like this:

One password in `APP_PASSWORD`. Login sets a signed, `HttpOnly`, `Secure` (production),
`SameSite=Lax` cookie lasting 30 days, signed with `SESSION_SECRET`. A global guard protects
every route except login, including requests sent straight to the API domain. There is no login
rate limit in v1, so the password must be long and random **[call]**.

## Web

- `/login`, `/` (board list), `/boards/[boardId]` (board).
- The browser calls `/api/*` on the web domain; a Next.js rewrite forwards to `API_URL`.
- Dragging updates the screen immediately and rolls back with a message if the API refuses.
- Dragging also works from the keyboard.

## Readable code rules

1. Use the board's vocabulary: `card.moveTo(column)`, not `updateCardColumnId()`.
2. Rules live in the domain; a use case loads, asks the domain to act, and saves.
3. Split functions where intent differs from mechanics, not by line count.
4. Combine repeated decorators, but never hide a business rule in one.
5. Let types, error names and test sentences explain. Comments only say why.

## Deployment

| | `kanbun-web` | `kanbun-api` |
|---|---|---|
| Root directory | `apps/web` | `apps/api` |
| Environment | `API_URL` | `DATABASE_URL` (pooled), `DIRECT_URL`, `APP_PASSWORD`, `SESSION_SECRET` |

- Builds include `packages/contracts`; the API build also runs `prisma generate`.
- The API build command runs `prisma migrate deploy` after a successful build and before the new
  version goes live. A failed migration stops the deployment.
- API changes stay backward compatible for one release, since the projects deploy separately.
- Preview uses a separate database from production.
- The function region is set close to the database.

**Main risk:** NestJS 12, Prisma 7 and a workspace package have not been tried together on
Vercel. The first milestone deploys one database-backed endpoint end to end before features are built.

## Testing

- Domain and use cases: unit tests with in-memory repositories.
- `@Endpoint`: runtime tests plus type tests proving that mismatches fail to compile.
- API: end-to-end tests against Docker PostgreSQL, including limits and moves.
- Web: one browser test covering login, creating a card and moving it.

## Done when

- Tests, lint and type-check pass from the root with one command each.
- Renaming a response field in `contracts` causes type errors in both apps.
- The deployed site supports login and creating, editing, moving and deleting cards.

## Left to the builder

Visual design, file names within the layers, and shared helper internals.
