# Accounts Design

Extends [the Kanbun design](2026-12-22-kanbun-design.md). Replaces its "Access" section and its
single-user assumption; everything else still applies. **[call]** marks a decision made by the
author rather than stated by the owner.

## Intent

Several people use one Kanbun. Each registers, logs in, and sees only their own boards. The
project remains a place to practise modular clean architecture.

## Goals

- Register with a username, a password and an invite code.
- Boards, columns and cards are visible and editable only by the board's owner.
- Logging out ends the session on the server.

## Non-goals

Sharing boards, roles, an admin screen, email, social login, changing a username, deleting an
account, and self-service password reset.

## Anti-goals

- A route that works without checking ownership.
- Revealing that someone else's board exists.

## Approaches considered

| Approach | Trade-off |
|---|---|
| **Session table (chosen)** | Real logout and a full module to practise on; one more query per request |
| User ID in a signed cookie | No storage; a copied cookie works until it expires |
| Better Auth or similar | Least code; its routes and tables bypass the contracts and `@Endpoint` |

## Data

| Table | Columns |
|---|---|
| `User` | `id`, `username` (unique), `passwordHash`, `createdAt` |
| `Session` | `tokenHash` (key), `userId`, `expiresAt` |
| `LoginAttempts` | `key` (key), `failures`, `lockedUntil` |
| `Board` | adds `ownerId`, required, indexed |

Deleting a user cascades to sessions and boards. No board exists in any environment, so `ownerId`
is required from the start. If boards do exist, the migration fails and changes nothing.

## Rules

- **Username:** 3 to 30 characters of `a-z`, `0-9`, `_` and `-`. Input is lowercased. **[call]**
- **Password:** 10 to 200 characters, hashed with Node's `scrypt` and a random salt per user.
  The hash stores its parameters so they can be raised later. **[call]**
- **Invite code:** `INVITE_CODE`, at least 16 characters, reusable, compared in constant time.
  It is checked before the username, so only an invited person can learn a username is taken.
- **Session:** a random 32-byte token in the existing `HttpOnly`, `Lax` cookie. The database keeps
  only its SHA-256 hash. It lasts 30 days and is not extended. Logging in removes that user's
  expired sessions. **[call]**
- **Login failure:** an unknown username and a wrong password give the same message and do the
  same hashing work.
- **Attempts:** five failures in a row lock that username for 15 minutes; success resets the
  count. Wrong invite codes share one counter for the whole site. Each attempt is counted before
  the password is checked, so parallel guesses cannot pass the limit. Failures are stored
  even though the request fails, so counting stays outside the request's transaction. Locked
  requests return 429.

Known cost of the limits: a stranger can lock a known username, or registration, for 15 minutes
at a time. Existing sessions keep working. This is accepted for a small invited group. **[call]**

## API

| Route | Input | Result |
|---|---|---|
| `POST /users` | username, password, invite code | the user; logs them in |
| `POST /session` | username, password | the user |
| `GET /session` | | the current user, or 401 |
| `DELETE /session` | | ends the session, also when it has already expired |

The user response is `{ id, username }`. Existing routes keep their shapes. New errors: username
taken (409), wrong invite code (401), wrong username or password (401), too many attempts (429).
The web client redirects to `/login` on 401 only for requests other than login and registration.

## Ownership

- `SessionGuard` finds the session's user and attaches it to the request. `@CurrentUser()`, in
  `shared/http`, passes it to a controller method.
- Every board and card use case takes `ownerId`. Every `BoardRepository` lookup requires it, so
  forgetting it does not compile. `Board` stores its owner.
- `Column` and `Card` do not store an owner. The card module reaches a card only through the board
  module's `BoardColumns`, which checks the owner.
- Another person's board, column or card returns the same 404 as a missing one.
- `board` and `card` do not import `auth`. They know only an owner ID.
- Writes queue per user instead of globally: the advisory lock key is derived from the user ID.
  A request touches only its own user's boards, and takes one lock, so it cannot deadlock.

## Web

- `/login` gains username. `/register` has username, password and invite code. They link to each
  other. A server error appears beside the form and keeps what was typed.
- The board list shows the username next to "Log out".
- Logging in, registering and logging out clear cached data, so the next person on the same browser
  never sees the previous person's boards.

## Password reset

`pnpm --filter api reset-password <username>` runs on the owner's machine against `DATABASE_URL`.
It prints a new random password, ends that user's sessions and clears their lock. Users cannot
change a password themselves yet, so the printed one stays valid until the next reset. **[call]**

## Deployment

`INVITE_CODE` replaces `APP_PASSWORD` and `SESSION_SECRET`, with a different value in Preview. The
Thai guide, `.env.example` files and README are updated. The guide explains the reset command.

## Testing

- Domain and use cases: username and password rules, lock and unlock, wrong invite code.
- API, against PostgreSQL: with two users, every board, column and card route returns 404 for the
  other's data and changes nothing, including moving a card into the other's column. Also a revoked
  token after logout, parallel wrong passwords, and simultaneous registration of one username.
- Web: register and login forms, and cache clearing on logout.
- Browser: register, create a board, log out, register a second person, see no boards.

## Done when

- Two people can register and use separate boards, and the ownership tests pass on every route.
- `pnpm check` and `pnpm test:browser` pass.

## Left to the builder

File names, exact copy, `scrypt` parameters (at least OWASP's current minimum), and form layout
within the existing visual style.
