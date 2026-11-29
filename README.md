# Shinobi Quiz Battle API

Live API: https://shinobi-quiz-battle-gipanao-john.onrender.com/api/v1

Backend API for Shinobi Quiz Battle, a tournament game for the SorSU Bulan Campus library. This repository uses Node.js 22, Express 5, PostgreSQL, Sequelize 6, and the Sequelize CLI.

Developer: Gipanao John Lawrenze Fortes (Setrofjl), BSCS 3-1 · Game concept: Group 2.

## Setup

Install Node.js 22 or newer and PostgreSQL. From the repository root:

```powershell
npm install
Copy-Item .env.example .env
```

Edit `.env` with the local PostgreSQL connection values. Do not commit `.env`.

```powershell
npm run db:create       # first setup only
npm run db:migrate
npm run db:seed
npm run db:check
npm run dev
```

The API listens at `http://localhost:3001/api/v1` by default.

> **Warning:** `npm run db:reset` and `npm run check` drop and rebuild the schema of the database configured in `.env`. Use a disposable development database or back up important data first.

## Environment

| Key | Example | Purpose |
|---|---|---|
| `NODE_ENV` | `development` | Application environment. |
| `PORT` | `3001` | HTTP port |
| `DB_HOST` | `127.0.0.1` | PostgreSQL host |
| `DB_PORT` | `5433` | PostgreSQL port |
| `DB_NAME` | `shinobi_quiz_battle` | Database name |
| `DB_USER` | `postgres` | Database user |
| `DB_PASSWORD` | (local password) | PostgreSQL password |
| `HUB_API_KEY` | (private local value) | Required by the Library Game Hub to read results |
| `JWT_SECRET` | (private local value) | Secret used to sign login tokens |
| `JWT_EXPIRES_IN` | `1h` | Login token lifetime |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated allowed browser origins |

## Database scripts

| Command | Purpose |
|---|---|
| `npm run db:create` | Create the configured PostgreSQL database |
| `npm run db:migrate` | Apply pending Sequelize CLI migrations |
| `npm run db:migrate:status` | Show migration status |
| `npm run db:migrate:undo` | Undo the most recent migration |
| `npm run db:seed` | Load demo accounts and the finished demo game |
| `npm run db:seed:undo` | Undo seed data |
| `npm run db:check` | Count rows in each table |
| `npm run db:reset` | **Destructive:** empty schema, migrate, and reload seed data |
| `npm run check` | **Destructive:** rebuilds the configured database and runs the Hub Contract checks |

## Authentication and permissions

### Demo accounts

The seeded accounts share the local demo password configured by the seeder. Do not reuse it outside local development.

| Role | Demo user |
|---|---|
| Host | `24179712` |
| Second host | `24179713` |
| Admin | `24179001` |
| Players | `24179723`, `24179795`, `24179111` |

Log in with `POST /api/v1/auth/login` using a `school_id` and password. Send the returned token on protected requests as `Authorization: Bearer <token>`. Missing or invalid credentials receive `401`; an authenticated account without the required role receives `403`.

Hosts can manage their own question sets and sessions. Admins can manage all question sets and sessions. Any known account can join a session; reading session details and player lists is public by join code.

## API endpoints

Base URL: `http://localhost:3001/api/v1`

| Method | Path | Access | Success |
|---|---|---|---|
| GET | `/health` | Public | 200 |
| GET | `/game-info` | Public | 200 |
| GET | `/results` | `X-Hub-Key` required | 200 |
| POST | `/auth/register` | Public | 201 |
| POST | `/auth/login` | Public | 200 |
| GET | `/auth/me` | Any authenticated user | 200 |
| GET | `/users` | Admin | 200 |
| PATCH | `/users/:id/role` | Admin | 200 |
| GET | `/game-session` | Public (legacy session listing) | 200 |
| GET | `/question-sets` | Host or admin | 200 |
| POST | `/question-sets` | Host or admin | 201 |
| GET | `/question-sets/:id` | Host or admin | 200 |
| PATCH | `/question-sets/:id` | Owner or admin | 200 |
| DELETE | `/question-sets/:id` | Owner or admin | 204 |
| GET | `/question-sets/:id/questions` | Question-set owner | 200 |
| POST | `/question-sets/:id/questions` | Question-set owner | 201 |
| PATCH | `/question-sets/:id/questions/:questionId` | Question-set owner | 200 |
| DELETE | `/question-sets/:id/questions/:questionId` | Question-set owner | 204 |
| PUT | `/question-sets/:id/cover` | Question-set owner or admin | 200 |
| POST | `/sessions` | Host or admin | 201 |
| GET | `/sessions/:code` | Public | 200 |
| PATCH | `/sessions/:code` | Session host or admin | 200 |
| POST | `/sessions/:code/players` | Any known user | 201 new seat; 200 rejoin |
| GET | `/sessions/:code/players` | Public | 200 |

### Question sets

```http
POST /api/v1/question-sets
Authorization: Bearer <hostToken>
Content-Type: application/json
```

```json
{
  "title": "Shinobi Basics",
  "subject": "General Knowledge",
  "hostId": 999
}
```

`hostId` is ignored; the server always assigns the authenticated user's ID. Titles are 3–100 characters. `subject` is required on creation by the existing database schema and is limited to 60 characters by the API. PATCH accepts either field.
The list accepts `page`, `limit`, `sort`, `order`, and `q`; it responds with `{ "data": [], "meta": { "page": 1, "limit": 10, "total": 0, "pages": 0 } }`. `sort` is restricted to `questionSetId`, `title`, or `subject`. A set used by a game cannot be changed or deleted and returns `409 QUESTION_SET_IN_USE`.

Read a set and its nested questions and choices with `GET /question-sets/:id?include=questions`. Add a question with a `choices` array; exactly one item must have `"isCorrect": true`. The server assigns question and choice positions and ignores client-supplied positions. Question writes and choice writes share one database transaction.

Upload one PNG or JPEG as form-data field `cover` to `/question-sets/:id/cover`. Files are limited to 1 MB, saved under a generated server filename, and served from `/uploads`. The response includes the public `cover_url`.

The existing `QuestionSet` migration has a required subject column, a 100-character title column, and no `is_public` or creation-timestamp column. The API therefore does not accept or return `is_public` or `created_at`; the migration was preserved rather than silently changing the existing data model.

Example success response:

```json
{
  "id": 2,
  "title": "Shinobi Basics",
  "subject": "General Knowledge",
  "host_id": 1
}
```

### Sessions and players

Create a session with an existing question set:

```http
POST /api/v1/sessions
Authorization: Bearer <hostToken>
Content-Type: application/json
```

```json
{
  "questionSetId": 1,
  "timeLimit": 600
}
```

The server creates a six-digit join code and starts the session in `WAITING`. To start or close it, send `{"status":"RUNNING"}` or `{"status":"CLOSED"}` to `PATCH /sessions/:code`. Closing records `endTime`, which makes the game available from `/results`.

Join or rejoin:

```http
POST /api/v1/sessions/123456/players
Authorization: Bearer <playerToken>
Content-Type: application/json
```

```json
{ "nickname": "Kushina" }
```

New seats start with score 0 and the schema-required avatar value `default`. A returning account gets its original seat and score. New seats are accepted only in `WAITING` sessions, subject to the 30-player game limit and the one-running-game rule.

### Hub Contract results

```http
GET /api/v1/results
X-Hub-Key: <the configured HUB_API_KEY>
```

Only closed sessions with an end time appear in results. Missing or incorrect Hub keys receive 401.

### Errors

Errors use one response shape:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "nickname must be 2 to 24 characters long",
    "details": [
      { "field": "nickname", "message": "nickname must be 2 to 24 characters long" }
    ]
  }
}
```

Validation errors and malformed JSON return 400; missing identity returns 401; role or ownership violations return 403; missing resources return 404; database constraints and game-state conflicts return 409; unexpected failures return a generic 500 response.

## Postman

Import [`postman/CS313 Week 11.postman_collection.json`](./postman/CS313%20Week%2011.postman_collection.json) into Postman. Set `baseUrl` if needed. The collection covers CRUD, authentication/ownership, invalid JSON, joining/rejoining, status transitions, capacity conflict, duplicate nickname mapping, and results.

The capacity-full request is a manual-precondition case: populate its session with 30 distinct accounts before enabling it. For a fresh demo database, duplicate nickname is exercised with two different seeded players.

## How to run the tests

Configure PostgreSQL and the required values in `.env`, then run:

```powershell
npm test
npm run test:coverage
```

Jest creates and rebuilds a separate database named `<DB_NAME>_test`; the test setup refuses to wipe a database without that suffix. The suite uses seeded demo accounts and runs serially.

## Existing game rules and tables

A player completes a game after answering every question in its question set, whether answers are correct or incorrect. Final score is the player's Chakra total.

Database tables are defined by the Sequelize CLI migrations: `users`, `QuestionSet`, `GameSession`, `Player`, `Question`, `Choice`, `Answer`, `RewardRound`, and `RewardObject`. Sessions and players use the existing camel-case column names; the API maps those names into client-facing JSON.

## Deploying to Render

1. Push this repository to GitHub and open Render's **New > Blueprint** flow.
2. Select the repository and let Render read `render.yaml` to create the web service and PostgreSQL database.
3. Enter values for `HUB_API_KEY`, `CORS_ORIGINS`, `ADMIN_SCHOOL_ID`, and `ADMIN_PASSWORD` when prompted. Keep credentials private; do not put secret values in this file.
4. Deploy. The `start:render` command applies migrations, creates the initial administrator if needed, then starts the API without running seeders.
5. Use the live API base URL above; Swagger UI is available at the docs link above.

The free web service sleeps after 15 minutes without activity and may take time to wake on the next request. The free PostgreSQL database expires 30 days after creation. Uploaded pictures are stored on the service filesystem and disappear when the service restarts.
