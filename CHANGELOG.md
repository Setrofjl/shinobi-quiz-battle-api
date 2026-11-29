# Changelog

Notable project changes, newest first.

## [Week 15] - API documentation and deployment

### Added
- OpenAPI 3 documentation in `src/docs/openapi.yaml`, covering 31 operations with request parameters, examples, success and error responses, reusable schemas, `bearerAuth`, and `hubKey`.
- Public Swagger UI at `/api/v1/docs/` and JSON at `/api/v1/openapi.json`, mounted before authenticated routes.
- `tests/api/docs.api.test.js`, which verifies the OpenAPI document, at least 30 documented operations, and the Swagger UI.
- Full automated suite now has 27 passing tests across 9 suites and 88.41% line coverage.
- README API reference and Render deployment instructions, free-plan notes, and the check badge.
- A `Render` Postman environment template with the target `baseUrl` and empty secret fields.

### Changed
- `sequelize-cli` is a production dependency so Render can run migrations from `start:render`.
- Question-authoring response choices omit the correctness boolean; the editor response retains `correct_index`, and gameplay questions never expose answer correctness.

### Notes
- The configured Render hostname returned HTTP 404 during the health check. This workspace has not provisioned the Blueprint, received the four private environment values, recorded a database expiry date, or run a game against a live Render database. Those steps remain pending in the Render dashboard.

## [Week 14] - Server preparation and automated tests

### Added
- Jest unit tests and Supertest HTTP tests against a separate `<DB_NAME>_test` database.
- `npm test` and `npm run test:coverage`: 24 tests passing, 89.16% line coverage.
- CORS allow-list tests for listed and unlisted origins.
- `start:render` and `render.yaml` for migration, first-admin creation, and server startup without seeders.
- README instructions for running the tests.

### Changed
- `app.js`: added `trust proxy`, Helmet, and origin-restricted CORS.
- `env.js`: supports `DATABASE_URL` with optional SSL via `DB_SSL=true`; test mode targets a separate `_test` database.

### Security
- No secret values are stored in `render.yaml`; `JWT_SECRET` is generated and other secrets are set manually.
- CORS limits which browser origins can read responses; `/results` remains protected by the Hub key.

## [Week 13] - Question bank and gameplay

### Added
- Paginated question-set and question lists with allow-listed sorting, bounded search, eager-loaded questions, nested choices, and transactional writes.
- Cover upload endpoint for PNG/JPEG images up to 1 MB, using server-generated filenames.
- Server-authoritative ten-minute sessions, individual question progress, repeated rounds, and one answer per player/question/round.
- Five-second Reward Rounds (Balloon +10, Chest +25, Bomb -10 Chakra), transactional Chakra updates with a zero floor, and competition-ranked Ninja Ranks.
- Hub results based on the completion rule: seated at game end and answered at least one question.
- Postman Question bank and Play a whole game folders; the collection contains 103 requests.

### Changed
- No Week 7 endpoints were dropped. Session updates start/close games; gameplay progress is server-owned.
- Gameplay question responses omit answer correctness; clients submit IDs only.

## [Week 12] - Accounts, passwords and tokens

### Added
- Password-hash migration and demo-password seeder while retaining the Week 10 demo data.
- bcrypt password hashing, JWT login, registration as PLAYER, authenticated profile, and administrator account/role routes.
- Role and input validation, and user serialization that omits password hashes.

### Changed
- Replaced the temporary `X-Demo-User` identity with `Authorization: Bearer <token>`.

### Security
- Unknown school IDs and wrong passwords return the same 401 error; unauthenticated callers receive 401 and authenticated callers without permission receive 403.

## [Week 11] - CRUD and route protection

### Added
- CRUD routes and request validation for the initial game resources.
- Role-based route guards using the temporary `X-Demo-User` identity.

### Changed
- The temporary identity mechanism was replaced by JWT authentication in Week 12.

## [Week 10] - Database and demo data

### Added
- PostgreSQL/Sequelize models and migrations for accounts, question sets, game sessions, players, questions, and answers.
- Demo seed data for accounts, questions, and a finished game used by the Hub results endpoint.
